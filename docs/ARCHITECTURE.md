# VisionScope — Architecture & Phase Plan

## 1. System Architecture

VisionScope uses a clean, modular **Monolithic MVC + Python Analytics** architecture suitable for an academic MCA research platform:

```text
Browser (EJS + Tailwind CSS + Vanilla JS + Chart.js)
        │
        ▼
Express.js Server (routes → middleware → controllers → services)
   ├──► MySQL Database (mysql2 prepared statements)
   │      ├── survey_responses & pilot_survey_responses
   │      ├── datasets & analysis_runs
   │      ├── ml_experiments
   │      ├── educational_content
   │      └── admin_users
   ├──► Python Analytics Engine (child_process / CLI scripts)
   │      ├── preprocessing/ (cleaning, missing values, exports)
   │      ├── analysis/      (descriptive stats, SciPy tests, Matplotlib figures)
   │      ├── models/        (Scikit-learn training, CV, metrics JSON)
   │      └── reports/       (structured summary generation)
   └──► Optional LLM API (AI Educational Assistant service, env-keyed)
```

### Key Architectural Decisions
1. **EJS Server-Side Rendering + Vanilla JS:** Keeps the stack simple, fast, and aligned with the fixed stack without SPA framework overhead.
2. **Database Separation:** Public research dataset summaries/experiments, live web survey responses, and the 9-response Google Form pilot survey are stored in distinct tables/datasets so they are never conflated.
3. **Python Bridge:** Heavy statistical tests (SciPy) and ML experiments (Scikit-learn) run in Python scripts that output structured JSON/PNG artifacts, which Node/Express serves to the dashboard and admin panel.
4. **Docker Compose:** Orchestrates `app` (Node.js + Python runtime) and `db` (MySQL 8) for reproducible local development.

---

## 2. Planned Folder Structure

```text
VisionScope/
├── public/
│   ├── css/
│   ├── js/
│   └── images/
├── views/
│   ├── layouts/
│   ├── partials/
│   ├── pages/
│   └── admin/
├── routes/
├── controllers/
├── services/
├── middleware/
├── config/
├── database/
├── python/
│   ├── preprocessing/
│   ├── analysis/
│   ├── models/
│   └── reports/
├── datasets/
│   ├── raw/          (gitignored, unmodified originals)
│   └── processed/    (gitignored, cleaned outputs)
├── tests/
├── docs/
├── sql/
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── .gitignore
├── app.js
└── package.json
```

---

## 3. Verified Dataset Sources (Pre-Inspection Status)

| Dataset | Source URL / DOI | License | Access Status |
|---|---|---|---|
| **Dataset A: UCI Refractive Errors** | `https://archive.ics.uci.edu/dataset/568/refractive+errors` | CC BY 4.0 | Accessible (HTTP 200 via UCI API / `ucimlrepo` ID `568`) |
| **Dataset B: Kaggle Myopia Study** | `https://www.kaggle.com/datasets/mscgeorges/myopia-study` | See Kaggle page (OLSM subset) | Requires Kaggle API credentials (`~/.kaggle/kaggle.json`) or manual download |
| **Dataset C: Harvard Dataverse** | `https://doi.org/10.7910/DVN/VRJXIG` | CC0 1.0 | Accessible (`SILI_Neil_myopic.tab`, `SILI_Neil_myopic - for GEE.tab` via Dataverse API) |
| **Pilot Survey** | Existing Google Form (9 responses) | Project-owned | To be imported separately as pilot data |

---

## 4. Development Phase Plan (12 Phases)

| Phase | Scope | Key Deliverables |
|---|---|---|
| **Phase 1** | Skill inspection, research & requirements | Installed skills verified, datasets verified, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `.gitignore`, initial commit |
| **Phase 2** | Dataset acquisition & inspection | Download available raw datasets, inspect schemas/missingness/targets, `docs/DATASETS.md` |
| **Phase 3** | Project setup & tooling | `package.json`, `.env.example`, Tailwind CSS setup, Express skeleton, `concurrently` scripts |
| **Phase 4** | MySQL schema & integration | `sql/schema.sql`, seed scripts, `config/db.js` (`mysql2`), DB connection tests |
| **Phase 5** | Frontend & EJS pages | Layouts, partials, Home, Vision Education, Lifestyle Awareness (guided by UI/UX Pro Max & Impeccable) |
| **Phase 6** | Express backend & survey module | Survey form, input validation, consent handling, MySQL persistence, route tests |
| **Phase 7** | Python preprocessing & statistics | Cleaning scripts, descriptive stats, group comparisons, SciPy tests, Matplotlib figures |
| **Phase 8** | ML experiments & evaluation | Baseline + candidate models (LogReg, DT, RF, K-Means), CV, metrics, limitations doc |
| **Phase 9** | AI educational assistant | Express service + chat UI, strict non-diagnostic system prompt, uncertainty handling |
| **Phase 10** | Research dashboard integration | Interactive Chart.js dashboards, dataset selector, filters, independent Pilot Survey section |
| **Phase 11** | Admin panel & reporting | Auth (`bcrypt` + sessions), survey/dataset/content management, exportable research reports |
| **Phase 12** | Testing, Docker & final docs | Integration tests, `Dockerfile`, `docker-compose.yml`, security review, final `README.md` |
