/**
 * CLI helper to create an admin user in MySQL without hardcoding credentials.
 * Usage: ADMIN_USER=admin ADMIN_EMAIL=admin@example.com ADMIN_PASS=secret node scripts/create-admin.js
 */
require('dotenv').config();
const { createAdminUser } = require('../services/authService');
const { closePool } = require('../config/db');

async function main() {
  const username = process.env.ADMIN_USER;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASS;

  if (!username || !email || !password) {
    console.error('Usage: ADMIN_USER=... ADMIN_EMAIL=... ADMIN_PASS=... node scripts/create-admin.js');
    process.exit(1);
  }

  const user = await createAdminUser(username, email, password, 'admin');
  console.log(`Created admin user: ${user.username} (id=${user.id})`);
  await closePool();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
