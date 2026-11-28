// Safety tripwire, not a simulated vendor/model. Unexpected I/O fails closed.
const net = require('net');
const cp = require('child_process');
if (process.env.CAPABILITIES_ISOLATED !== 'true'
    || process.env.PG_DATABASE !== 'capability_test'
    || !/^mongodb:\/\/127\.0\.0\.1:\d+\/capability_test$/.test(process.env.MONGO_URI || '')) {
  throw new Error('Use scripts/run-backend-capabilities.py; isolated databases required');
}
const blocked = [];
const listeners = new Set();
const listen = net.Server.prototype.listen;
net.Server.prototype.listen = function loopbackListen(...args) {
  const [options, callback] = net._normalizeArgs(args);
  if (options.path || options.fd || (options.host && !['127.0.0.1', 'localhost', '::1'].includes(options.host))) {
    blocked.push('non-loopback-listener');
    throw new Error('Only loopback test HTTP listeners are permitted');
  }
  listeners.add(this);
  this.once('close', () => listeners.delete(this));
  // Supertest reads address() synchronously. listen({host}) uses async DNS,
  // even for an IP, so bind the test-only TCP handle before handing it over.
  const handle = net._createServerHandle('127.0.0.1', Number(options.port || 0), 4);
  if (typeof handle === 'number') throw new Error(`Loopback bind failed: ${handle}`);
  return listen.call(this, handle, callback);
};
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function guardedConnect(...args) {
  const normalized = net._normalizeArgs(args)[0];
  const host = normalized.host || 'localhost';
  if (normalized.path || !['127.0.0.1', 'localhost', '::1'].includes(host)) {
    blocked.push(`network:${host}`);
    throw new Error('Non-loopback network forbidden in capability tests');
  }
  return connect.apply(this, args);
};
const processMethods = ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork'];
const originalProcessMethods = Object.fromEntries(processMethods.map((method) => [method, cp[method]]));
for (const method of processMethods) {
  cp[method] = () => {
    blocked.push(`child_process:${method}`);
    throw new Error('Agent/shell subprocesses forbidden in capability tests');
  };
}
afterAll(async () => {
  await new Promise((resolve) => setImmediate(resolve));
  try {
    expect(blocked).toEqual([]);
    expect([...listeners].filter((server) => server.listening)).toEqual([]);
  } finally {
    // Node builtins outlive Jest's per-file module registry; avoid wrapper stacks.
    net.Server.prototype.listen = listen;
    net.Socket.prototype.connect = connect;
    for (const method of processMethods) cp[method] = originalProcessMethods[method];
  }
});
