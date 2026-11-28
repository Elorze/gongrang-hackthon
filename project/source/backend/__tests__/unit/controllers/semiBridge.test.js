const express = require('express');
const request = require('supertest');
const crypto = require('crypto');

test('browser-bound Semi backend attestation exchanges exactly once; untrusted subjects never authenticate', async () => {
  const module = require('../../../controllers/semiBridge');
  expect(typeof module.createSemiBridge).toBe('function');
  let clock = 1000;
  const identities = [];
  const app = express(); app.use(express.json());
  app.use(module.createSemiBridge({ secret: 'a'.repeat(64), now: () => clock,
    resolveIdentity: async key => { identities.push(key); return { token: 'fixture-session', next: '/v2/pods/test' }; },
  }));
  const post = (path, body, headers = {}) => request(app).post(path).set('Host','localhost:5000').set(headers).send(body);
  expect((await request(app).get('/available').set('Host','localhost:5000')).status).toBe(204);
  const guestClick = { Host:'localhost:5000', Referer:'http://127.0.0.1:3196/',
    'Sec-Fetch-Site':'cross-site', 'Sec-Fetch-Mode':'navigate', 'Sec-Fetch-Dest':'document', 'Sec-Fetch-User':'?1' };
  for (const overrides of [{Referer:'https://evil.invalid/'}, {'Sec-Fetch-Dest':'iframe'},
    {'Sec-Fetch-Mode':'cors'}, {'Sec-Fetch-User':'?0'}, {Referer:''}]) {
    expect((await request(app).get('/start').set({...guestClick,...overrides})).status).toBe(403);
  }
  expect((await request(app).get('/start').set(guestClick)).status).toBe(302);
  const begin = async () => {
    const r = await request(app).get('/start?intent=garden-claim&next=https://evil.invalid').set('Host','localhost:5000');
    expect(r.status).toBe(302);
    const state = new URL(r.headers.location).searchParams.get('bridge');
    const cookie = r.headers['set-cookie'][0].split(';')[0];
    return { state, cookie, nonce: cookie.split('=')[1] };
  };
  expect((await post('/exchange',{sub:'forged'},{Origin:'http://localhost:3000'})).status).toBe(401);
  const tx = await begin();
  const attestation = {state:tx.state,provider:'semi',issuer:'https://api.semi.im',sub:'fixture-sub'};
  const internal = {'X-Semi-Bridge-Key':'a'.repeat(64)};
  expect((await post('/attest',attestation)).status).toBe(401);
  expect((await post('/bind',{state:tx.state,nonce:'b'.repeat(64)},internal)).status).toBe(401);
  expect((await post('/bind',tx,internal)).status).toBe(204);
  expect((await post('/attest',{...attestation,provider:'google'},internal)).status).toBe(400);
  expect((await post('/attest',{...attestation,issuer:'https://evil.invalid'},internal)).status).toBe(400);
  expect((await post('/attest',attestation,internal)).status).toBe(204);
  expect((await post('/attest',attestation,internal)).status).toBe(401);
  expect((await post('/exchange',{}, {Cookie:tx.cookie,Origin:'https://evil.invalid'})).status).toBe(403);
  expect((await post('/exchange',{}, {Cookie:'cm-semi='+ 'b'.repeat(64),Origin:'http://localhost:3000'})).status).toBe(401);
  const ok = await post('/exchange',{}, {Cookie:tx.cookie,Origin:'http://localhost:3000'});
  expect(ok.status).toBe(200);
  expect(ok.body.intent).toBe('garden-claim');
  expect(ok.body.next).toBe('/v2/pods/test');
  expect(identities).toEqual([crypto.createHash('sha256').update(JSON.stringify(['semi','https://api.semi.im','fixture-sub'])).digest('hex')]);
  expect((await post('/exchange',{}, {Cookie:tx.cookie,Origin:'http://localhost:3000'})).status).toBe(401);
  const expired = await begin();
  await post('/bind',expired,internal);
  await post('/attest',{...attestation,state:expired.state},internal);
  clock += 61000;
  expect((await post('/exchange',{}, {Cookie:expired.cookie,Origin:'http://localhost:3000'})).status).toBe(401);
  expect(identities).toHaveLength(1);
});
