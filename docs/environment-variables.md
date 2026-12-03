# Environment Variables

All secrets and environment-specific settings live in `.env` (gitignored). Use `.env.example` as the template.

| Variable | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | No | `3000` | HTTP port for Express server |
| `APP_NAME` | No | `VisionScope` | Display name in server logs |
| `DB_HOST` | Yes | `127.0.0.1` | MySQL host (`db` inside Docker Compose) |
| `DB_PORT` | No | `3306` | MySQL port |
| `DB_NAME` | Yes | `visionscope` | MySQL database name |
| `DB_USER` | Yes | — | MySQL user |
| `DB_PASSWORD` | Yes | — | MySQL user password |
| `DB_CONNECTION_LIMIT` | No | `10` | `mysql2` connection pool size |
| `MYSQL_ROOT_PASSWORD` | Docker only | — | Root password for MySQL container |
| `SESSION_SECRET` | Phase 11 | — | Express session signing secret |
| `LLM_API_KEY` | Phase 9 | `""` | Optional API key for educational AI assistant |
| `LLM_MODEL` | Phase 9 | `""` | Optional LLM model identifier |
