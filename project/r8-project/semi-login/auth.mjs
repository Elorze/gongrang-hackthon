import {createLocalJWKSet, jwtVerify} from 'jose';
import {timingSafeEqual} from 'node:crypto';

export const ISSUER = 'https://api.semi.im';
export const REDIRECT = 'http://localhost:4000/callback';
export function equalSecret(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x,y);
}
export async function verifyIdentity(token, jwks, {clientId, nonce}) {
  if (typeof token !== 'string' || !Array.isArray(jwks?.keys) || !jwks.keys.length) throw new Error('Identity rejected');
  const {payload} = await jwtVerify(token, createLocalJWKSet(jwks), {
    issuer:ISSUER, audience:clientId, algorithms:['RS256'],
    requiredClaims:['iss','aud','sub','iat','exp','nonce'], clockTolerance:0,
  });
  if (typeof payload.sub !== 'string' || !payload.sub.trim() || !equalSecret(payload.nonce,nonce) ||
      (payload.azp !== undefined && payload.azp !== clientId) ||
      (Array.isArray(payload.aud) && payload.aud.length > 1 && payload.azp !== clientId) ||
      typeof payload.iat !== 'number' || payload.iat > Math.floor(Date.now()/1000)+30) throw new Error('Identity rejected');
  return payload;
}

export function parseRegistration(text) {
  const ids = text.match(/\bsemi_[a-fA-F0-9]{32}\b/g) ?? [];
  const secrets = text.match(/(?<![A-Za-z0-9])[a-fA-F0-9]{64}(?![A-Za-z0-9])/g) ?? [];
  if (!/Client ID/i.test(text) || !/Client Secret/i.test(text) || ids.length !== 1 || secrets.length !== 1) throw new Error('Invalid registration');
  return {clientId: ids[0], clientSecret: secrets[0]};
}
