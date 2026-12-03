const app = require('./app');
const config = require('./config/env');
const { testConnection } = require('./config/db');

async function startServer() {
  const dbStatus = await testConnection();
  if (!dbStatus.ok) {
    console.warn(`[WARN] Starting server without active MySQL connection: ${dbStatus.message}`);
  } else {
    console.log('[OK] MySQL connection verified.');
  }

  app.listen(config.port, () => {
    console.log(`[OK] ${config.appName} listening on http://localhost:${config.port} (${config.nodeEnv})`);
  });
}

startServer();
