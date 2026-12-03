# Docker Setup Guide

VisionScope includes a minimal two-service `docker-compose.yml`:
1. **`db` (`mysql:8.0`)** — Persistent volume `mysql_data`, automatic initialization from `database/schema.sql` and `database/seed.sql`, and `mysqladmin ping` healthcheck.
2. **`app` (Node.js 22 Alpine)** — Builds Tailwind CSS, starts Express on port `3000`, waits for `db` healthcheck, and exposes `/health`.

---

## Commands

### 1. Prepare `.env`
```bash
cp .env.example .env
# Edit .env to set MYSQL_ROOT_PASSWORD and DB_PASSWORD
```

### 2. Build & Start
```bash
docker compose up --build -d
```

### 3. Check Status & Logs
```bash
docker compose ps
docker compose logs -f app
curl http://localhost:3000/health
```

### 4. Stop Services
```bash
docker compose down
```
To reset the database volume completely (destroys local DB data):
```bash
docker compose down -v
```
