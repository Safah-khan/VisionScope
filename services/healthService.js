const { testConnection } = require('../config/db');

async function getHealthStatus() {
  const dbStatus = await testConnection();
  return {
    status: dbStatus.ok ? 'ok' : 'degraded',
    service: 'VisionScope',
    timestamp: new Date().toISOString(),
    database: dbStatus,
  };
}

module.exports = {
  getHealthStatus,
};
