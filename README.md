# VisionScope

An academic MCA-level **Vision Health Awareness and Research Analytics Platform** built with Node.js, Express, EJS, Tailwind CSS, MySQL, and Python (Pandas, NumPy, SciPy, Scikit-learn).

> **Disclaimer:** VisionScope is an educational and exploratory research platform. It is **not** a medical diagnosis tool and does not replace an eye-care professional.

---

## Quick Start (Docker Compose)

1. Create `.env` from `.env.example` and set secure local values:
   ```bash
   cp .env.example .env
   ```
2. Start MySQL and the Node.js application:
   ```bash
   docker compose up --build -d
   ```
3. Verify health:
   ```bash
   curl http://localhost:3000/health
   ```
4. Stop services:
   ```bash
   docker compose down
   ```

---

## Local Development (Without Docker)

1. Install Node.js dependencies:
   ```bash
   npm install
   ```
2. Build CSS and start the development server (with CSS watcher):
   ```bash
   npm run build:css
   npm run dev
   ```
3. Run tests:
   ```bash
   npm test
   ```

---

## Documentation
- [Project Setup](docs/project-setup.md)
- [Database Design](docs/database-design.md)
- [Environment Variables](docs/environment-variables.md)
- [Docker Setup](docs/docker-setup.md)
- [Requirements](docs/REQUIREMENTS.md) & [Architecture](docs/ARCHITECTURE.md)
- [Dataset Sources](docs/dataset-sources.md) & [Inspection Report](docs/dataset-inspection-report.md)
