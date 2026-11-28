const User = require('../../../models/User');

test('Semi-only identity needs neither fabricated email nor password and stays unverified/user', async () => {
  const user = new User({ username: 'semi-test', semiIdentityKey: 'a'.repeat(64) });
  await expect(user.validate()).resolves.toBeUndefined();
  expect(user.email).toBeUndefined();
  expect(user.password).toBeUndefined();
  expect(user.verified).toBe(false);
  expect(user.role).toBe('user');
  expect(user.entitlements.cloudAgents).toBe(false);
});
test('ordinary registration still requires email and password', () => {
  const error = new User({ username: 'ordinary' }).validateSync();
  expect(error.errors.email).toBeDefined();
  expect(error.errors.password).toBeDefined();
});
test('identity and email uniqueness have storage backstops', () => {
  const indexes = User.schema.indexes();
  expect(indexes.some(([key, options]) => key.semiIdentityKey === 1 && options.unique)).toBe(true);
  expect(indexes.some(([key, options]) => key.email === 1 && options.unique && options.partialFilterExpression)).toBe(true);
});
