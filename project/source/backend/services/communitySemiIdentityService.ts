import crypto from 'crypto';
import { assertAuthenticatingActor } from './historicalActorPolicy';
import User from '../models/User';
import { issueSessionToken } from './sessionTokenService';
import { isInstanceAccessRestricted } from './instanceAccessPolicy';
import { mirrorUser } from './pgMirrorWrite';

/** Full-instance login, not the old single-pod spike. No role or membership is inferred. */
export async function resolveCommunitySemiIdentity(key: string) {
  if (!process.env.PG_HOST || !/^[a-f0-9]{64}$/.test(key) || isInstanceAccessRestricted()) throw new Error('Identity refused');
  let user: any = await User.findOne({ semiIdentityKey: key });
  if (!user) {
    try {
      user = await User.create({ username: `semi-${crypto.randomBytes(12).toString('hex')}`, semiIdentityKey: key,
        verified: false, role: 'user', isBot: false, entitlements: { cloudAgents: false, pro: false },
        digestPreferences: { enabled: false }, emailPreferences: { dailyDigest: false, needsYou: false } });
    } catch (error: any) {
      if (error?.code !== 11000) throw error;
      user = await User.findOne({ semiIdentityKey: key });
    }
  }
  assertAuthenticatingActor(user);
  if (!user || user.banned || user.accountDeletionRequestedAt || user.isBot || user.historicalActor != null) throw new Error('Account refused');
  if (!await mirrorUser(user)) throw new Error('PostgreSQL mirror unavailable');
  const token = issueSessionToken(user, undefined, undefined, Math.floor(Date.now() / 1000));
  if (!token) throw new Error('Session refused');
  return { token,
    user: { id: String(user._id), username: user.username, role: user.role }, verified: false, next: '/v2' };
}
