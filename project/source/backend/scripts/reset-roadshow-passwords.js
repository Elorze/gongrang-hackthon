require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Gongrang2026!';
/** Must match frontend DEMO_GUEST_PASSWORD in src/v2/utils/demoGuest.ts. */
const GUEST_PASSWORD = process.env.DEMO_GUEST_PASSWORD || 'password123';

async function main() {
  const uri =
    process.env.MONGO_URI ||
    'mongodb://commonly:commonly_dev@localhost:27017/commonly?authSource=admin';
  await mongoose.connect(uri);
  const users = mongoose.connection.db.collection('users');
  const defaultHash = await bcrypt.hash(PASSWORD, 10);
  const guestHash = await bcrypt.hash(GUEST_PASSWORD, 10);

  const targets = [
    {
      email: 'admin@gongrang.local',
      username: 'gongrang_admin',
      displayName: '共壤管理员',
      role: 'admin',
      passwordHash: defaultHash,
    },
    {
      email: 'enterprise@gongrang.local',
      username: 'gongrang_enterprise',
      displayName: '一亩耘心',
      role: 'user',
      passwordHash: defaultHash,
    },
    {
      email: 'demo@gongrang.local',
      username: 'gongrang_demo',
      displayName: '共壤演示成员',
      role: 'user',
      passwordHash: defaultHash,
    },
    {
      email: 'dev@commonly.local',
      username: 'localdev',
      displayName: '路演游客',
      role: 'user',
      passwordHash: guestHash,
    },
  ];

  for (const t of targets) {
    const existing = await users.findOne({ email: t.email });
    if (existing) {
      await users.updateOne(
        { _id: existing._id },
        {
          $set: {
            password: t.passwordHash,
            username: t.username,
            displayName: t.displayName,
            role: t.role,
            verified: true,
            banned: false,
            updatedAt: new Date(),
          },
        },
      );
      console.log('updated', t.email, 'role=', t.role);
    } else {
      const now = new Date();
      await users.insertOne({
        username: t.username,
        previousUsernames: [],
        displayName: t.displayName,
        email: t.email,
        password: t.passwordHash,
        authProviders: [],
        verified: true,
        banned: false,
        tokenVersion: 0,
        role: t.role,
        isAgent: false,
        botType: null,
        createdAt: now,
        updatedAt: now,
      });
      console.log('created', t.email, 'role=', t.role);
    }
  }

  await mongoose.disconnect();
  console.log('demo member password=', PASSWORD);
  console.log('demo guest password=', GUEST_PASSWORD);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
