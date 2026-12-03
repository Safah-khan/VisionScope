# Project Setup Guide

## Prerequisites
- **Node.js** `>= 20` (tested on `v26.3.1`) and **npm**
- **Python** `3.11+` (tested on `3.15.2`) with `.venv` for data inspection/analysis
- **MySQL 8.0** (local or via Docker Compose)
- **Docker & Docker Compose** (optional, recommended for reproducible DB + app setup)

---

## 1. Environment Configuration
Copy `.env.example` to `.env` and fill in your local database passwords and session secret:
```bash
cp .env.example .env
```
Never commit `.env` to Git.

---

## 2. Node.js & Tailwind CSS Setup
```bash
npm install
npm run build:css
```

### Available npm Scripts
| Script | Purpose |
|---|---|
| `npm start` | Start Express server (`node server.js`) |
| `npm run dev` | Run Tailwind CSS watcher + Nodemon server concurrently |
| `npm run build:css` | Compile and minify `public/css/input.css` → `public/css/tailwind.css` |
| `npm run test:node` | Run Node.js foundation tests (`tests/*.test.js`) |
| `npm run test:python` | Run Python unit tests (`tests/test_*.py`) |
| `npm test` | Run both Node.js and Python test suites |
| `npm run analysis` | Run dataset inspection script (`.venv/bin/python`) |

---

## 3. Python Virtual Environment Setup
```bash
python3 -m venv .venv
.venv/bin/pip install pandas numpy scipy scikit-learn ucimlrepo requests
```
