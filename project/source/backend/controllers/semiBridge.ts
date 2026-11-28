import express from 'express';
import crypto from 'crypto';

type Options = { secret: string; now?: () => number; resolveIdentity: (key: string) => Promise<any>;
  host?: string; frontendOrigin?: string; loginUrl?: string };
type Attempt = { state: string; nonceHash: string; expires: number; bound: boolean; intent?: string; identityKey?: string };
const hash = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
const valid = (s: unknown): s is string => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
const equal = (a: unknown, b: string) => valid(a) && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Opt-in, single-process, loopback-only bridge. No redirect or identity input from the browser is trusted. */
export function createSemiBridge({ secret, now = Date.now, resolveIdentity,
  host = 'localhost:5000', frontendOrigin = 'http://localhost:3000', loginUrl = 'http://localhost:4000/login' }: Options) {
  if (!valid(secret)) throw new Error('Invalid bridge configuration');
  const front = new URL(frontendOrigin); const login = new URL(loginUrl);
  const local = (url: URL) => url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (front.origin !== frontendOrigin || front.username || front.password || login.username || login.password || login.search || login.hash
    || (front.protocol !== 'https:' && !local(front))
    || (local(front) ? !local(login) : login.origin !== front.origin)
    || (local(front) ? !/^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(host) : host !== front.host)) {
    throw new Error('Invalid bridge origins');
  }
  const router = express.Router();
  const attempts = new Map<string, Attempt>();
  const cookieOptions = { httpOnly: true, sameSite: 'lax' as const, secure: front.protocol === 'https:', path: '/' };
  router.use((req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    if (req.get('host') !== host || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '')) {
      res.status(403).json({ error: 'Loopback only' }); return;
    }
    for (const [id, row] of attempts) if (row.expires <= now()) attempts.delete(id);
    next();
  });
  const signedRequests = new Map<string, number>();
  const internal: express.RequestHandler = (req, res, next) => {
    const stamp = req.get('x-semi-bridge-timestamp');
    const requestId = req.get('x-semi-bridge-request');
    const signature = req.get('x-semi-bridge-signature');
    const path = '/api/auth/semi' + req.path;
    for (const [id, until] of signedRequests) if (until <= now()) signedRequests.delete(id);
    if (req.get('origin') !== undefined || req.method !== 'POST' || !['/bind', '/attest'].includes(req.path)
      || req.originalUrl !== path || !stamp || !/^[0-9]{13}$/.test(stamp)
      || Math.abs(now() - Number(stamp)) > 30000 || !valid(requestId) || !valid(signature)
      || signedRequests.has(requestId) || signedRequests.size >= 1000) { res.status(401).end(); return; }
    const wire = JSON.stringify(req.body);
    const expected = crypto.createHmac('sha256', secret)
      .update(['POST', path, frontendOrigin, stamp, requestId, wire].join('\n')).digest('hex');
    if (!equal(signature, expected)) { res.status(401).end(); return; }
    signedRequests.set(requestId, now() + 60001);
    next();
  };
  // Readiness must not allocate a transaction or issue cookies.
  router.get('/available', (_req, res) => { res.status(204).end(); });
  router.get('/start', (req, res) => {
    // The public reader also runs on the numeric loopback alias, a different browser site.
    const guestClick = req.get('referer') === 'http://127.0.0.1:3196/' &&
      req.get('sec-fetch-mode') === 'navigate' && req.get('sec-fetch-dest') === 'document' &&
      req.get('sec-fetch-user') === '?1';
    if (req.get('sec-fetch-site') === 'cross-site' && !guestClick) { res.status(403).end(); return; }
    if (attempts.size >= 100) { res.status(429).end(); return; }
    const state = crypto.randomBytes(32).toString('hex');
    const nonce = crypto.randomBytes(32).toString('hex');
    const hint = req.query.intent;
    const intent = hint === 'garden-reply' || hint === 'garden-claim' ? hint : undefined;
    attempts.set(state, { state, intent, nonceHash: hash(nonce), expires: now() + 600000, bound: false });
    res.cookie('cm-semi', nonce, { ...cookieOptions, maxAge: 600000 });
    const destination = new URL(loginUrl); destination.searchParams.set('bridge', state);
    res.redirect(destination.href);
  });
  router.post('/bind', internal, (req, res) => {
    const row = valid(req.body?.state) && attempts.get(req.body.state);
    if (!row || row.bound || !valid(req.body?.nonce) || !equal(hash(req.body.nonce), row.nonceHash)) { res.status(401).end(); return; }
    row.bound = true;
    res.status(204).end();
  });
  router.post('/attest', internal, (req, res) => {
    const { state, provider, issuer, sub } = req.body || {};
    if (provider !== 'semi' || issuer !== 'https://api.semi.im' || typeof sub !== 'string' || !sub.trim() || sub.length > 1024) { res.status(400).end(); return; }
    const row = valid(state) && attempts.get(state);
    if (!row || !row.bound || row.identityKey) { res.status(401).end(); return; }
    row.identityKey = hash(JSON.stringify([provider, issuer, sub]));
    row.expires = Math.min(row.expires, now() + 60000);
    res.status(204).end();
  });
  router.post('/exchange', async (req, res) => {
    if (req.get('origin') !== frontendOrigin) { res.status(403).end(); return; }
    const cookies = String(req.headers.cookie || '').split(';').map(s => s.trim()).filter(s => s.startsWith('cm-semi='));
    const nonce = cookies.length === 1 ? cookies[0].slice(8) : '';
    const row = valid(nonce) && [...attempts.values()].find(r => equal(hash(nonce), r.nonceHash));
    if (!row || !row.identityKey) { res.status(401).end(); return; }
    // Consume before asynchronous account work; errors also burn this attempt.
    attempts.delete(row.state);
    res.clearCookie('cm-semi', cookieOptions);
    try { res.json({ ...await resolveIdentity(row.identityKey), intent: row.intent }); }
    catch { res.status(403).json({ error: 'Semi sign-in refused' }); }
  });
  return router;
}
