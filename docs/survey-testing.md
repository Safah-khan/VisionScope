# Survey Module Testing Guide

## Automated Tests (`npm test`)
`tests/survey.test.js` verifies:
1. Rejection when participant consent is missing (`400`).
2. Rejection when `under_13` or `13_17` lacks guardian consent (`400`).
3. Rejection of invalid `age_group` and unexpected request fields (`400`).
4. Server-side validation of required questions, option whitelists, and invalid/inactive question IDs.
5. Transactional persistence (`survey_responses`, `survey_consent_records`, `survey_response_answers`) and `409 Conflict` duplicate-submission handling.
6. Admin route protection (`302` redirect / `401` JSON) and CSV formula-injection escaping.

## End-to-End Docker / MySQL Verification
1. Start services: `docker compose up --build -d`
2. Create an admin user (never hardcoded):
   ```bash
   docker compose exec app sh -c 'ADMIN_USER=admin ADMIN_EMAIL=admin@visionscope.local ADMIN_PASS=StrongLocalPass123 node scripts/create-admin.js'
   ```
3. Visit `http://localhost:3000/survey` (or configured `APP_HOST_PORT`), complete all 6 steps, and verify confirmation UUID.
4. Visit `http://localhost:3000/admin/login`, sign in, inspect responses, toggle a question, and download `/admin/survey/export.csv`.
