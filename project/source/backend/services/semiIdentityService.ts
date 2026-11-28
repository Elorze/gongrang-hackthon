import crypto from 'crypto';
import { assertAuthenticatingActor } from './historicalActorPolicy';
import User from '../models/User';
import Pod from '../models/Pod';
import { issueSessionToken } from './sessionTokenService';
import { isInstanceAccessRestricted } from './instanceAccessPolicy';
import { mirrorMemberAdded, mirrorUser } from './pgMirrorWrite';

export async function resolveSemiIdentity(key: string, podId: string) {
  if (!/^[a-f0-9]{64}$/.test(key) || !/^[a-f0-9]{24}$/.test(podId) || isInstanceAccessRestricted()) throw new Error('Refused');
  // This opt-in spike must never provision membership into a personal workspace.
  const scope = { _id: podId, name: 'Semi → Commonly 隔离测试空间', description: 'semi-bridge-isolated-test-v1', type: 'chat', joinPolicy: 'invite-only', publicRead: false, communityListed: false };
  const pod = await Pod.findOne(scope);
  if (!pod) throw new Error('Isolated test space required');
  let user: any = await User.findOne({ semiIdentityKey: key }).select('+semiIdentityKey');
  if (!user) {
    // New identity only. No name/email lookup; the unique index arbitrates races.
    try {
      user = await User.create({ username: `semi-${crypto.randomBytes(12).toString('hex')}`, semiIdentityKey: key,
        verified: false, role: 'user', isBot: false, entitlements: { cloudAgents: false, pro: false },
        digestPreferences: { enabled: false }, emailPreferences: { dailyDigest: false, needsYou: false } });
    } catch (error: any) {
      if (error?.code !== 11000) throw error;
      user = await User.findOne({ semiIdentityKey: key }).select('+semiIdentityKey');
    }
  }
  assertAuthenticatingActor(user);
  if (!user || user.banned || user.accountDeletionRequestedAt || user.isBot || user.role !== 'user' || String(pod.createdBy) === String(user._id)) throw new Error('Account refused');
  const joined = await Pod.updateOne(scope, { $addToSet: { members: user._id } });
  if (joined.matchedCount !== 1) throw new Error('Space changed');
  if (!await mirrorUser(user) || !await mirrorMemberAdded(podId, String(user._id))) throw new Error('Mirror unavailable');
  return { token: issueSessionToken(user, undefined, undefined, Math.floor(Date.now() / 1000)),
    user: { id: String(user._id), username: user.username, role: user.role }, verified: false, next: `/v2/pods/${podId}` };
}
