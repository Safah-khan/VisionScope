const mysql = require('mysql2/promise');
const config = require('./env');

let pool = null;

function validateDbConfig(dbConfig = config.db) {
  const missing = [];
  if (!dbConfig.host) missing.push('DB_HOST');
  if (!dbConfig.database) missing.push('DB_NAME');
  if (!dbConfig.user) missing.push('DB_USER');
  if (!dbConfig.password) missing.push('DB_PASSWORD');
  return missing;
}

function getPool() {
  if (pool) return pool;
  const missing = validateDbConfig();
  if (missing.length > 0) {
    const err = new Error(`Missing required database environment variables: ${missing.join(', ')}`);
    err.code = 'DB_CONFIG_INVALID';
    throw err;
  }
  pool = mysql.createPool({
    host: config.db.host,
    port: config.db.port,
    database: config.db.database,
    user: config.db.user,
    password: config.db.password,
    connectionLimit: config.db.connectionLimit,
    waitForConnections: true,
    queueLimit: 0,
    namedPlaceholders: false,
    allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== 'false',
  });
  return pool;
}

async function query(sql, params = []) {
  const activePool = getPool();
  const [rows] = await activePool.execute(sql, params);
  return rows;
}

async function testConnection() {
  try {
    const activePool = getPool();
    await activePool.execute('SELECT 1 AS ok');
    return { ok: true, message: 'MySQL connection healthy' };
  } catch (err) {
    return {
      ok: false,
      code: err.code || 'DB_CONNECTION_ERROR',
      message: formatDbError(err),
    };
  }
}

function formatDbError(err) {
  if (err.code === 'DB_CONFIG_INVALID') return err.message;
  if (err.code === 'ECONNREFUSED') {
    return `Unable to reach MySQL at ${config.db.host}:${config.db.port}. Ensure MySQL or Docker Compose is running.`;
  }
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    return 'MySQL authentication failed. Verify DB_USER and DB_PASSWORD in your environment.';
  }
  if (err.code === 'ER_BAD_DB_ERROR') {
    return `MySQL database "${config.db.database}" does not exist. Run database/schema.sql first.`;
  }
  return err.message || 'Unknown database error';
}

async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

module.exports = {
  getPool,
  query,
  testConnection,
  validateDbConfig,
  formatDbError,
  closePool,
};
