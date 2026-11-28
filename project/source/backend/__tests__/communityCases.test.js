const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { createApp } = require('../server');
const approved = path.resolve(__dirname, '../../../../discovery/three-agent-cases/approved');
let app; let server; let port;
function request(url, method = 'GET', headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({host: '127.0.0.1', port, path: url, method, headers}, res => {
      const chunks = []; res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks)}));
    }); req.on('error', reject); req.end();
  });
}
beforeAll(async () => { app = createApp(); server = app.locals.httpServer; await new Promise(r => server.listen(0, '127.0.0.1', r)); port = server.address().port; });
afterAll(async () => { await new Promise(r => app.locals.socketServer.close(r)); });
test('native mount returns exact approved consumer content, explicit absent native refs', async () => {
  const res = await request('/api/community/cases'); expect(res.status).toBe(200);
  const expected = JSON.parse(fs.readFileSync(path.join(approved, 'public-cases.json')));
  expected.cases.forEach(c => { c.nativeContextRef = null; c.nativeTaskRef = null; });
  expect(JSON.parse(res.body)).toEqual(expected);
});
test('MP4 ranges support bounded, open and suffix reads; HEAD ignores Range; invalid is 416', async () => {
  const url = '/api/community/cases/assets/hypit-guava-15s.mp4';
  const bytes = fs.readFileSync(path.join(approved, 'assets/hypit-guava-15s.mp4'));
  for (const [range, start, end] of [['bytes=10-29', 10, 29], ['bytes=2520190-', 2520190, bytes.length - 1], ['bytes=-11', bytes.length - 11, bytes.length - 1], ['bytes=2520190-9999999', 2520190, bytes.length - 1]]) {
    const res = await request(url, 'GET', {Range: range}); expect(res.status).toBe(206);
    expect(res.body).toEqual(bytes.subarray(start, end + 1));
    expect(res.headers['content-range']).toBe(`bytes ${start}-${end}/${bytes.length}`);
    expect(res.headers['accept-ranges']).toBe('bytes');
  }
  for (const range of ['bytes=99999999-', 'bytes=20-10', 'bytes=-0', 'bytes=0-1,3-4', 'bytes=nope', 'items=0-1', 'bytes=9007199254740993-']) {
    const res = await request(url, 'GET', {Range: range}); expect(res.status).toBe(416);
    expect(res.headers['content-range']).toBe(`bytes */${bytes.length}`); expect(res.body.length).toBe(0);
  }
  const head = await request(url, 'HEAD', {Range: 'bytes=10-20'});
  expect(head.status).toBe(200); expect(Number(head.headers['content-length'])).toBe(bytes.length); expect(head.body.length).toBe(0);
});
test('noncanonical encoding and traversal never reach even an approved leaf', async () => {
  for (const name of ['%73tanley-guava-copy.txt', '%2e%2e%2fpublic-cases.json', '..%5cstanley-guava-copy.txt', '%252e%252e%252fprivate-source-map.json', '%00.txt', '%', '../public-cases.json', 'private-source-map.json', 'public-cases.json', 'toString', 'constructor', 'gamma-guava-api.png/extra']) {
    const res = await request('/api/community/cases/assets/' + name); expect(res.status).toBe(404);
    expect(res.body.includes(Buffer.from('private-source-map'))).toBe(false);
  }
});
test('case scope is read-only and never grants private native access', async () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    expect((await request('/api/community/cases', method)).status).toBe(405);
    expect((await request('/api/community/cases/assets/stanley-guava-copy.txt', method)).status).toBe(405);
  }
  await request('/api/community/cases');
  for (const route of ['/api/pods', '/api/messages/507f1f77bcf86cd799439011', '/api/artifacts?podId=507f1f77bcf86cd799439011', '/api/v1/tasks/507f1f77bcf86cd799439011']) {
    expect([401, 403]).toContain((await request(route)).status);
  }
  const res = await request('/api/community/cases', 'GET', {Origin: 'https://unapproved.example.invalid'});
  expect(res.status).toBe(403);
});
test('fixed leaf symlink, symlink directory and wrong-byte substitution fail closed', async () => {
  const dir = path.resolve(__dirname, '../public/data/community-cases/assets');
  const leaf = path.join(dir, 'stanley-guava-copy.txt'); const backup = leaf + '.test-backup';
  fs.renameSync(leaf, backup);
  try {
    fs.symlinkSync(backup, leaf);
    expect((await request('/api/community/cases/assets/stanley-guava-copy.txt')).status).toBe(404);
    fs.unlinkSync(leaf); fs.writeFileSync(leaf, 'not approved');
    expect((await request('/api/community/cases/assets/stanley-guava-copy.txt')).status).toBe(404);
  } finally { fs.rmSync(leaf, {force:true}); fs.renameSync(backup, leaf); }
  const moved = dir + '.test-backup'; fs.renameSync(dir, moved);
  try {
    fs.symlinkSync(moved, dir, 'dir');
    expect((await request('/api/community/cases/assets/stanley-guava-copy.txt')).status).toBe(404);
  } finally { fs.unlinkSync(dir); fs.renameSync(moved, dir); }
});
test('metadata substitution cannot expose an unapproved JSON or follow a symlink', async () => {
  const leaf = path.resolve(__dirname, '../public/data/community-cases/public-cases.json'); const backup = leaf + '.test-backup';
  fs.renameSync(leaf, backup);
  try {
    fs.symlinkSync(backup, leaf); expect((await request('/api/community/cases')).status).toBe(503);
    fs.unlinkSync(leaf); fs.writeFileSync(leaf, '{"private":"must not publish"}');
    const res = await request('/api/community/cases'); expect(res.status).toBe(503); expect(res.body.toString()).not.toContain('private');
  } finally { fs.rmSync(leaf, {force:true}); fs.renameSync(backup, leaf); }
});
const originals = ['stanley-guava-copy.txt', 'gamma-guava-api.png', 'gamma-guava-revision.png', 'hypit-guava-15s.mp4', 'hypit-guava-poster.jpg'];
const mimes = ['text/plain; charset=utf-8', 'image/png', 'image/png', 'video/mp4', 'image/jpeg'];
test.each(originals)('native asset %s preserves approved bytes, type, HEAD and download', async file => {
  const url = '/api/community/cases/assets/' + file;
  const source = fs.readFileSync(path.join(approved, 'assets', file));
  const res = await request(url); expect(res.status).toBe(200); expect(res.body.equals(source)).toBe(true);
  expect(res.headers['content-type']).toBe(mimes[originals.indexOf(file)]);
  expect(res.headers['x-content-type-options']).toBe('nosniff');
  expect(res.headers['content-security-policy']).toContain("default-src 'none'");
  const download = await request(url + '?download=1');
  expect(download.headers['content-disposition']).toBe('attachment; filename="' + file + '"');
  expect(download.body.equals(source)).toBe(true);
  const head = await request(url, 'HEAD'); expect(head.status).toBe(200);
  expect(head.body.length).toBe(0); expect(Number(head.headers['content-length'])).toBe(source.length);
});
