const bcrypt = require('bcryptjs');
const { query } = require('../config/db');

async function authenticateAdmin(username, password) {
  if (!username || !password) return null;
  const rows = await query(
    `SELECT id, username, email, password_hash, role
     FROM admin_users
     WHERE username = ? AND is_active = 1
     LIMIT 1`,
    [username.trim()]
  );
  if (rows.length === 0) return null;
  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return null;
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
  };
}

async function createAdminUser(username, email, plainPassword, role = 'admin') {
  const hash = await bcrypt.hash(plainPassword, 12);
  const result = await query(
    `INSERT INTO admin_users (username, email, password_hash, role, is_active)
     VALUES (?, ?, ?, ?, 1)`,
    [username.trim(), email.trim(), hash, role]
  );
  return { id: result.insertId, username: username.trim(), email: email.trim(), role };
}

module.exports = {
  authenticateAdmin,
  createAdminUser,
};
