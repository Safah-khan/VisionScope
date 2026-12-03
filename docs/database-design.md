# Database Design (`visionscope`)

The MySQL schema is defined in `database/schema.sql` using `InnoDB` and `utf8mb4_unicode_ci`. Safe demonstration metadata is in `database/seed.sql`.

---

## Design Principles
1. **No Raw Research Datasets in MySQL:** External datasets (such as Harvard Dataverse's 19,934-row `.tab` file) remain immutable on disk under `datasets/raw/`, while `datasets` stores metadata and file references.
2. **Strict Survey Separation:** Live web submissions (`survey_responses` + `survey_response_answers`) and the 9-response Google Form pilot (`pilot_survey_responses`) are stored in separate tables.
3. **Prepared Statements Only:** All queries via `config/db.js` use `mysql2/promise` `pool.execute(sql, params)`.

---

## Tables Overview

| Table | Purpose | Key Constraints / Indexes |
|---|---|---|
| `admin_users` | Admin accounts (auth implemented in Phase 11) | `UNIQUE(username)`, `UNIQUE(email)` |
| `datasets` | External & pilot dataset metadata | `UNIQUE(dataset_key)`, `INDEX(access_status)` |
| `survey_questions` | Configurable survey questions | `UNIQUE(question_code)`, `INDEX(is_active, display_order)` |
| `survey_responses` | Consent-tracked live survey submissions | `UNIQUE(response_uuid)`, `CHECK(consent_given IN (0, 1))` |
| `survey_response_answers` | Normalized per-question answers | `UNIQUE(response_id, question_id)`, FK cascade on response |
| `pilot_survey_responses` | Isolated 9-response Google Form pilot data | `UNIQUE(pilot_code)` |
| `analysis_runs` | Python statistical run metadata & output paths | FK `dataset_id -> datasets(id)` |
| `ml_experiments` | ML experiment metrics & limitations | FK `dataset_id -> datasets(id)` |
| `educational_content` | Vision & lifestyle educational articles | `UNIQUE(slug)`, `INDEX(category, is_published)` |
| `research_reports` | Exportable report metadata | `UNIQUE(report_key)`, FK `generated_by -> admin_users(id)` |

---

## Manual Initialization (Local MySQL)
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```
When using Docker Compose, `database/schema.sql` and `database/seed.sql` are automatically mounted into `/docker-entrypoint-initdb.d/` on first volume creation.
