# Analysis & Dashboard API (`routes/analysisRoutes.js`)

## Public Endpoints
- `GET /dashboard` — Renders `views/pages/dashboard.ejs` using precomputed metadata JSON (`datasets/metadata/processing_harvard_dataverse.json`, `statistical_results.json`, `pilot_survey_status.json`). Never executes Python on page load.
- `GET /api/analysis/summary` — Returns `{ hasData, processing, statistics, pilotSurvey }`.

## Protected Admin Endpoint (`requireAdmin`)
- `POST /api/admin/analysis/run` — Accepts `{ "datasetKey": "harvard_dataverse_sili", "analysisType": "preprocess" | "statistics" | "pilot_check" }`.
  - Validates identifiers against strict allowlists (`400` on invalid input).
  - Executes Python via `execFile` with argument arrays (`shell: false`, 30s timeout).
  - Validates generated JSON output and logs run metadata in `analysis_runs` when MySQL is available.
  - Returns `504` on timeout and `500` on Python execution failure without leaking filesystem paths or stack traces.
