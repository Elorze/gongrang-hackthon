/**
 * Semi OAuth2 Authorization Code + PKCE (hola / Bai aligned).
 * Production issuer: https://api.semi.im
 *
 * GET  /api/auth/semi/available  → 204 when configured
 * GET  /api/auth/semi/login      → 302 to Semi authorize
 * GET  /api/auth/semi/callback   → exchange code, mint one-time code, 302 frontend
 * POST /api/auth/semi/exchange   → { token, user, next } (same shape as login)
 */
import crypto from 'crypto';
import type { Request, Response } from 'express';
import { resolveCommunitySemiIdentity } from '../services/communitySemiIdentityService';
import { upsertSemiOauthBinding } from '../services/ricePayoutService';

const EXCHANGE_TTL_MS = 2 * 60 * 1000;
const PKCE_TTL_MS = 10 * 60 * 1000;

type PkceRow = { state: string; verifier: string; expires: number; next: string; linkUserId?: string };
type ExchangeRow = { token: string; user: unknown; next: string; verified: boolean; expires: number };

const pkceByState = new Map<string, PkceRow>();
const exchangeByCode = new Map<string, ExchangeRow>();

const base64url = (buf: Buffer): string =>
  buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

const sha256Base64url = (input: string): string =>
  base64url(crypto.createHash('sha256').update(input).digest());

const randomBase64url = (bytes: number): string => base64url(crypto.randomBytes(bytes));

const identityKeyForSub = (sub: string): string =>
  crypto.createHash('sha256').update(`semi-oauth-v1:${sub}`).digest('hex');

const configured = (): boolean =>
  Boolean(
    process.env.SEMI_CLIENT_ID
    && process.env.SEMI_CLIENT_SECRET
    && process.env.REDIRECT_URI
    && (process.env.SEMI_BACKEND_URL || process.env.SEMI_BACKEND_BASE_URL),
  );

const frontendUrl = (): string =>
  (process.env.FRONTEND_URL || 'http://localhost:3063').split(',')[0].trim().replace(/\/$/, '');
const semiBackend = (): string =>
  (process.env.SEMI_BACKEND_URL || process.env.SEMI_BACKEND_BASE_URL || 'https://api.semi.im').replace(/\/$/, '');
const semiFrontend = (): string =>
  (process.env.SEMI_FRONTEND_URL || 'https://www.semi.im').replace(/\/$/, '');
const authorizeUrl = (): string =>
  process.env.SEMI_AUTHORIZE_URL
  || `${semiFrontend()}/oauth/authorize`;

const sweep = () => {
  const now = Date.now();
  for (const [k, row] of pkceByState) if (row.expires <= now) pkceByState.delete(k);
  for (const [k, row] of exchangeByCode) if (row.expires <= now) exchangeByCode.delete(k);
};

const pkceCookie = (state: string, verifier: string) => {
  const payload = Buffer.from(JSON.stringify({ state, verifier }), 'utf8').toString('base64url');
  return `cm_semi_pkce=${payload}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600`;
};

const clearPkceCookie = () => 'cm_semi_pkce=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0';

const readPkceCookie = (req: Request): { state: string; verifier: string } | null => {
  const raw = String(req.headers.cookie || '')
    .split(';')
    .map((p) => p.trim())
    .find((p) => p.startsWith('cm_semi_pkce='));
  if (!raw) return null;
  try {
    const json = Buffer.from(raw.slice('cm_semi_pkce='.length), 'base64url').toString('utf8');
    const parsed = JSON.parse(json);
    if (typeof parsed?.state === 'string' && typeof parsed?.verifier === 'string') return parsed;
  } catch { /* ignore */ }
  return null;
};

export const semiOauthAvailable = (_req: Request, res: Response) => {
  if (!configured()) return res.status(404).end();
  return res.status(204).end();
};

export const semiOauthLogin = (req: Request, res: Response) => {
  if (!configured()) return res.status(503).send('Semi OAuth is not configured');
  sweep();
  if (pkceByState.size >= 200) return res.status(429).send('Too many login attempts');

  const clientId = process.env.SEMI_CLIENT_ID!;
  const redirectUri = process.env.REDIRECT_URI!;
  const scope = process.env.SEMI_OAUTH_SCOPES || 'openid profile';
  const nextRaw = typeof req.query.next === 'string' ? req.query.next : '/v2';
  const next = nextRaw.startsWith('/v2') ? nextRaw : '/v2';

  const state = randomBase64url(16);
  const verifier = randomBase64url(32);
  const challenge = sha256Base64url(verifier);
  pkceByState.set(state, { state, verifier, next, expires: Date.now() + PKCE_TTL_MS });

  const authz = new URL(authorizeUrl());
  authz.searchParams.set('response_type', 'code');
  authz.searchParams.set('client_id', clientId);
  authz.searchParams.set('redirect_uri', redirectUri);
  authz.searchParams.set('scope', scope);
  authz.searchParams.set('state', state);
  authz.searchParams.set('code_challenge', challenge);
  authz.searchParams.set('code_challenge_method', 'S256');

  res.setHeader('Set-Cookie', pkceCookie(state, verifier));
  return res.redirect(302, authz.toString());
};

export const semiOauthLinkStart = (req: Request, res: Response) => {
  if (!configured()) return res.status(503).json({ error: 'Semi OAuth is not configured' });
  const userId = (req as Request & { userId?: string }).userId;
  if (!userId) return res.status(401).json({ error: '请先登录共壤账号' });
  sweep();
  if (pkceByState.size >= 200) return res.status(429).json({ error: 'Too many OAuth attempts' });

  const clientId = process.env.SEMI_CLIENT_ID!;
  const redirectUri = process.env.REDIRECT_URI!;
  const scope = process.env.SEMI_OAUTH_SCOPES || 'openid profile';
  const nextRaw = typeof req.body?.next === 'string' ? req.body.next : '/v2/me';
  const next = nextRaw.startsWith('/v2') ? nextRaw : '/v2/me';

  const state = randomBase64url(16);
  const verifier = randomBase64url(32);
  const challenge = sha256Base64url(verifier);
  pkceByState.set(state, { state, verifier, next, linkUserId: userId, expires: Date.now() + PKCE_TTL_MS });

  const authz = new URL(authorizeUrl());
  authz.searchParams.set('response_type', 'code');
  authz.searchParams.set('client_id', clientId);
  authz.searchParams.set('redirect_uri', redirectUri);
  authz.searchParams.set('scope', scope);
  authz.searchParams.set('state', state);
  authz.searchParams.set('code_challenge', challenge);
  authz.searchParams.set('code_challenge_method', 'S256');

  res.setHeader('Set-Cookie', pkceCookie(state, verifier));
  return res.json({ authorizeUrl: authz.toString() });
};

export const semiOauthCallback = async (req: Request, res: Response) => {
  const fail = (msg: string) => {
    res.setHeader('Set-Cookie', clearPkceCookie());
    return res.redirect(`${frontendUrl()}/v2/login?oauthError=semi_failed&detail=${encodeURIComponent(msg.slice(0, 80))}`);
  };

  try {
    if (!configured()) return fail('not_configured');
    sweep();

    const { code, state, error } = req.query as { code?: string; state?: string; error?: string };
    if (error) return fail(String(error));
    if (!code || !state) return fail('missing_code_or_state');

    const cookie = readPkceCookie(req);
    const row = pkceByState.get(String(state));
    pkceByState.delete(String(state));
    if (!row || !cookie || cookie.state !== row.state || cookie.verifier !== row.verifier) {
      return fail('state_mismatch');
    }
    if (row.expires <= Date.now()) return fail('expired');

    const tokenUrl = new URL('/oauth/token', `${semiBackend()}/`);
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code: String(code),
      redirect_uri: process.env.REDIRECT_URI!,
      client_id: process.env.SEMI_CLIENT_ID!,
      client_secret: process.env.SEMI_CLIENT_SECRET!,
      code_verifier: row.verifier,
    });
    const tokenRes = await fetch(tokenUrl.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body,
    });
    if (!tokenRes.ok) {
      const raw = await tokenRes.text().catch(() => '');
      console.error('[semi-oauth] token exchange failed', tokenRes.status, raw.slice(0, 300));
      return fail('token_exchange');
    }
    const tokenData: any = await tokenRes.json();
    const accessToken = tokenData.access_token as string | undefined;
    if (!accessToken) return fail('no_access_token');

    const userinfoRes = await fetch(new URL('/oauth/userinfo', `${semiBackend()}/`).toString(), {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
    });
    if (!userinfoRes.ok) {
      const raw = await userinfoRes.text().catch(() => '');
      console.error('[semi-oauth] userinfo failed', userinfoRes.status, raw.slice(0, 300));
      return fail('userinfo');
    }
    const userinfo: any = await userinfoRes.json();
    const sub = String(userinfo.sub || '');
    if (!sub) return fail('missing_sub');

    const semiClaims = {
      sub,
      handle: userinfo.handle ? String(userinfo.handle) : null,
      phone: userinfo.phone ? String(userinfo.phone) : null,
      phoneVerified: Boolean(userinfo.phone_verified ?? Boolean(userinfo.phone)),
      email: userinfo.email ? String(userinfo.email) : null,
      emailVerified: Boolean(userinfo.email_verified ?? Boolean(userinfo.email)),
    };

    if (row.linkUserId) {
      await upsertSemiOauthBinding(row.linkUserId, semiClaims);
      res.setHeader('Set-Cookie', clearPkceCookie());
      const targetPath = row.next || '/v2/me';
      const sep = targetPath.includes('?') ? '&' : '?';
      return res.redirect(`${frontendUrl()}${targetPath}${sep}semiLinked=1`);
    }

    const session = await resolveCommunitySemiIdentity(identityKeyForSub(sub));
    const userId = String((session.user as { id?: string; _id?: string })?.id || (session.user as { _id?: string })?._id || '');
    if (userId) {
      await upsertSemiOauthBinding(userId, semiClaims).catch((e) => {
        console.error('[semi-oauth] failed to save user_rice_bindings:', e?.message || e);
      });
    }
    const exchangeCode = crypto.randomBytes(24).toString('hex');
    exchangeByCode.set(exchangeCode, {
      token: session.token,
      user: session.user,
      verified: session.verified,
      next: row.next || session.next || '/v2',
      expires: Date.now() + EXCHANGE_TTL_MS,
    });

    res.setHeader('Set-Cookie', clearPkceCookie());
    const dest = new URLSearchParams({ code: exchangeCode, next: row.next || '/v2' });
    return res.redirect(`${frontendUrl()}/v2/semi/complete?${dest.toString()}`);
  } catch (err: any) {
    console.error('[semi-oauth] callback error', err?.message || err);
    return fail('server_error');
  }
};

export const semiOauthExchange = (req: Request, res: Response) => {
  sweep();
  const code = String(req.body?.code || '');
  if (!code) return res.status(400).json({ error: 'Missing exchange code.' });
  const row = exchangeByCode.get(code);
  if (!row || row.expires <= Date.now()) {
    exchangeByCode.delete(code);
    return res.status(400).json({ error: 'Invalid or expired exchange code.' });
  }
  exchangeByCode.delete(code);
  return res.json({
    token: row.token,
    user: row.user,
    verified: row.verified,
    next: row.next,
  });
};

export const isSemiOauthConfigured = configured;
