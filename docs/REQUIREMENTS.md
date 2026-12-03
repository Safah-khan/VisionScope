# VisionScope — Project Requirements Document

## 1. Project Overview
**VisionScope** is an academic MCA-level **Vision Health Awareness and Analytics Platform** designed as a complete, explainable, and testable research application.

> **Disclaimer & Scope Boundary:** VisionScope is an educational and exploratory research platform. It is **not** a medical diagnosis tool, does not provide clinical advice, and cannot replace an eye-care professional.

---

## 2. Fixed Technology Stack
| Layer | Technologies |
|---|---|
| **Frontend** | HTML5, Tailwind CSS, Vanilla JavaScript, EJS templates |
| **Backend** | Node.js, Express.js (JavaScript) |
| **Database** | MySQL (`mysql2` with parameterized / prepared statements) |
| **Data Analysis** | Python 3, Pandas, NumPy, SciPy |
| **Visualization** | Chart.js (web dashboards), Matplotlib (Python-generated research figures) |
| **Machine Learning** | Scikit-learn (classification & clustering experiments) |
| **AI Assistant** | Optional educational research assistant via LLM API (env-based API keys) |
| **Dev & Deployment** | npm, concurrently, Docker, Docker Compose, Git & GitHub |

---

## 3. Functional Modules
1. **Public Home Page** — Project introduction, research objectives, navigation, and research highlights.
2. **Vision Education** — Educational content covering Myopia, Hyperopia, Astigmatism, Presbyopia, and general vision health.
3. **Lifestyle Awareness** — Evidence-informed awareness on screen time, reading habits, outdoor activity, sleep, and eye comfort.
4. **Research Survey** — Voluntary participation form with simple questions, input validation, explicit consent handling, and MySQL persistence.
5. **Dataset Management** — Dataset listing, source attribution, license metadata, status tracking, and preprocessing documentation.
6. **Statistical Analysis** — Descriptive statistics, group comparisons, correlation analysis, and statistical test results.
7. **Machine Learning Experiments** — Candidate models (Logistic Regression, Decision Tree, Random Forest, K-Means) selected only after dataset inspection, with baseline comparisons, proper validation, metrics, and limitations.
8. **AI Educational Assistant** — Answers general educational vision questions and explains platform terminology/research without diagnosing users or predicting personal disease risk.
9. **Research Dashboard** — Interactive Chart.js visualizations (vision condition distribution, lifestyle statistics, age-group comparisons, family-history patterns, eye-strain statistics) with filters, dataset selection, and an **independent Pilot Survey (9 Google Form responses) section**.
10. **Admin Panel** — Authenticated admin area (`bcrypt`/hashed passwords, secure sessions) for managing survey responses, datasets, educational content, analysis results, and exports.
11. **Research Reports** — Structured, exportable reports covering dataset descriptions, methodology, statistical findings, ML evaluation, and limitations.

---

## 4. Data & Research Integrity Rules
- **Real Sources Only:** No fabricated datasets, rows, labels, or metrics.
- **Strict Separation:** Public research datasets (UCI Refractive Errors, Kaggle Myopia Study, Harvard Dataverse) and the 9-response Google Form pilot survey must remain independently traceable and never silently merged.
- **Raw vs. Processed:** Raw datasets (`datasets/raw/`) remain unmodified; cleaned outputs are stored separately (`datasets/processed/`).
- **ML Honesty:** No claims of medical validation or causal proof from observational associations; small/imbalanced datasets are framed as exploratory research.

---

## 5. Non-Functional & Security Requirements
- Server-side and client-side input validation.
- Parameterized MySQL queries (`mysql2` prepared statements) to prevent SQL injection.
- Hashed admin passwords and protected admin routes via session middleware.
- Secrets and API keys stored strictly in `.env` (never committed).
- Personal survey responses never exposed on public endpoints.
- Automated tests for database operations, Express routes, and Python analysis scripts.
