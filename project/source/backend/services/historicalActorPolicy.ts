/** Historical authors preserve attribution, never confer authentication or ownership. */
export const HISTORICAL_ACTOR = 'unclaimed-import-v1' as const;
export const isHistoricalActor = (row: { historicalActor?: unknown } | null | undefined): boolean =>
  row?.historicalActor !== undefined && row?.historicalActor !== null;
export const assertAuthenticatingActor = (row: { historicalActor?: unknown } | null | undefined): void => {
  if (isHistoricalActor(row)) throw new Error('Historical author cannot authenticate, enroll, run or be claimed');
};

/** Database-backed gate for ledger references, including delegated children. */
export const assertNoHistoricalActorIds = async (...ids: unknown[]): Promise<void> => {
  const present = ids.filter(Boolean);
  if (!present.length) return;
  // Lazy imports avoid User/schema initialization cycles.
  const User = require('../models/User');
  if (await User.exists({ _id: { $in: present }, historicalActor: { $exists: true } })) {
    throw new Error('Historical author cannot own or receive credentials');
  }
};

/** Reserve a historical handle against a new runtime, not just a new login. */
export const assertHistoricalIdentityNotClaimed = async (agentName: string, instanceId = 'default'): Promise<void> => {
  const User = require('../models/User');
  const identity = require('./agentIdentityService');
  const username = identity.buildAgentUsername(identity.resolveAgentType(agentName), instanceId);
  if (await User.exists({ historicalActor: { $exists: true }, $or: [
    { username }, { 'botMetadata.agentName': agentName, 'botMetadata.instanceId': instanceId },
  ] })) throw new Error('Historical author handle cannot be enrolled, run or claimed');
};
