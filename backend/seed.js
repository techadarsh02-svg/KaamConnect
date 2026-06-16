/**
 * Run this script ONCE to create the admin user and seed demo data.
 * Usage: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName: String, email: { type: String, unique: true }, password: String,
  phone: { type: String, unique: true }, role: String, status: { type: String, default: 'active' },
  preferredLanguage: { type: String, default: 'english' },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const DEMO_USERS = [
  { fullName: 'Admin KaamConnect', email: 'admin@kaamconnect.com', password: 'admin123', phone: '9000000001', role: 'admin' },
  { fullName: 'Ravi Sharma (Demo Hirer)', email: 'hirer@test.com', password: 'test123', phone: '9000000002', role: 'hirer' },
  { fullName: 'Suresh Kumar (Demo Worker)', email: 'worker@test.com', password: 'test123', phone: '9000000003', role: 'labor' },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    for (const u of DEMO_USERS) {
      const exists = await User.findOne({ email: u.email });
      if (exists) { console.log(`⚠️  User already exists: ${u.email}`); continue; }
      const hashed = await bcrypt.hash(u.password, 12);
      await User.create({ ...u, password: hashed });
      console.log(`✅ Created: ${u.role} → ${u.email} / ${u.password}`);
    }

    console.log('\n🎉 Seed complete! Demo accounts:');
    console.log('  Admin:  admin@kaamconnect.com / admin123');
    console.log('  Hirer:  hirer@test.com / test123');
    console.log('  Worker: worker@test.com / test123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
