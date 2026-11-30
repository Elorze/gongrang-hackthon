require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Gongrang2026!';

async function main() {
  const uri =
    process.env.MONGO_URI ||
    'mongodb://commonly:commonly_dev@localhost:27017/commonly?authSource=admin';
  await mongoose.connect(uri);
  const users = mongoose.connection.db.collection('users');
  const hash = await bcrypt.hash(PASSWORD, 10);

  const targets = [
    {
      email: 'admin@gongrang.local',
      username: 'gongrang_admin',
      displayName: '共壤管理员',
      role: 'admin',
    },
    {
      email: 'enterprise@gongrang.local',
      username: 'gongrang_enterprise',
      displayName: '一亩耘心',
      role: 'user',
    },
  ];

  for (const t of targets) {
    const existing = await users.findOne({ email: t.email });
    if (existing) {
      await users.updateOne(
        { _id: existing._id },
        {
          $set: {
            password: hash,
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
        password: hash,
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
  console.log('password=', PASSWORD);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
