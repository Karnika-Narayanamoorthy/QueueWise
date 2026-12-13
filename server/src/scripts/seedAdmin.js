/**
 * seedAdmin.js
 * Creates one admin account from environment variables (or safe defaults).
 * Run once:  npm run seed:admin  (from the server/ directory)
 *
 * Safe to re-run — it skips creation if the email already exists.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('../models/User');

const MONGO_URI    = process.env.MONGO_URI    || 'mongodb://localhost:27017/queuewise';
const ADMIN_NAME   = process.env.ADMIN_NAME   || 'Admin';
const ADMIN_EMAIL  = process.env.ADMIN_EMAIL  || 'admin@queuewise.local';
const ADMIN_PASS   = process.env.ADMIN_PASS   || 'Admin1234!';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('[seed] Connected to MongoDB');

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    console.log(`[seed] Admin already exists: ${ADMIN_EMAIL} (role: ${existing.role})`);
    // Ensure role is admin even if account was previously registered as user
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      console.log('[seed] Role updated to admin');
    }
  } else {
    await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASS, role: 'admin' });
    console.log(`[seed] Admin account created: ${ADMIN_EMAIL}`);
  }

  await mongoose.disconnect();
  console.log('[seed] Done');
}

seed().catch((err) => {
  console.error('[seed] Error:', err.message);
  process.exit(1);
});
