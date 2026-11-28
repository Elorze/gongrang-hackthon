const express = require('express');
const request = require('supertest');
const { createSemiBridge } = require('../../../controllers/semiBridge');
test('configurable staging bridge binds exact host/origin and keeps one-time browser binding', async () => {
 const app=express(); app.use(express.json());
 app.use(createSemiBridge({ secret:'a'.repeat(64),
  host:'127.0.0.1:14340', frontendOrigin:'http://127.0.0.1:14341', loginUrl:'http://127.0.0.1:14342/login',
  resolveIdentity:async()=>({token:'fixture-only',next:'/v2'}) }));
 const begin=await request(app).get('/start').set('Host','127.0.0.1:14340');
 expect(begin.status).toBe(302);
 expect(new URL(begin.headers.location).origin).toBe('http://127.0.0.1:14342');
 expect((await request(app).get('/start').set('Host','localhost:5000')).status).toBe(403);
 const state=new URL(begin.headers.location).searchParams.get('bridge');
 const cookie=begin.headers['set-cookie'][0].split(';')[0]; const nonce=cookie.split('=')[1];
 const post=(p,b,h={})=>request(app).post(p).set('Host','127.0.0.1:14340').set(h).send(b);
 const internal={'X-Semi-Bridge-Key':'a'.repeat(64)};
 expect((await post('/bind',{state,nonce},internal)).status).toBe(204);
 expect((await post('/attest',{state,provider:'semi',issuer:'https://api.semi.im',sub:'fixture'},internal)).status).toBe(204);
 expect((await post('/exchange',{}, {Cookie:cookie,Origin:'http://localhost:3000'})).status).toBe(403);
 expect((await post('/exchange',{}, {Cookie:cookie,Origin:'http://127.0.0.1:14341'})).status).toBe(200);
 expect((await post('/exchange',{}, {Cookie:cookie,Origin:'http://127.0.0.1:14341'})).status).toBe(401);
});
test('public bridge refuses HTTP provider hop and requires secure same-origin deployment',()=>{
 expect(()=>createSemiBridge({secret:'a'.repeat(64),host:'community.example',frontendOrigin:'https://community.example',loginUrl:'http://127.0.0.1:14342/login',resolveIdentity:async()=>({})})).toThrow();
});
