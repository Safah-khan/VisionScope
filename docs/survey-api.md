# Survey & Admin API Reference

## Public Survey Endpoints

### `GET /survey`
Renders the multi-section survey page (`views/pages/survey.ejs`) with active `survey_sections`, `survey_questions`, and a 64-char hex `submission_token`.

### `POST /api/survey/submit`
Validates and stores a survey response transactionally (`survey_responses`, `survey_consent_records`, `survey_response_answers`).

**Request JSON:**
```json
{
  "consent_given": true,
  "guardian_consent_given": false,
  "age_group": "18_24",
  "submission_token": "<64-char-hex>",
  "answers": {
    "1": "Yes, eyeglasses",
    "2": ["Myopia (Nearsightedness)"]
  }
}
```

**Responses:**
- `201 Created`: `{ "ok": true, "message": "...", "responseUuid": "...", "submittedAt": "..." }`
- `400 Bad Request`: Missing consent, missing guardian consent for `<18`, invalid `age_group`, unexpected fields, invalid question ID, missing required answer, or invalid option.
- `409 Conflict`: Duplicate `submission_token`.
- `500 / 503`: Database or server error via centralized error handler.

---

## Protected Admin Endpoints (`requireAdmin` session middleware)
Unauthenticated requests redirect to `/admin/login` (`302`) for HTML routes or return `401 Unauthorized` for JSON requests.

- `GET /admin/login` & `POST /admin/login` — Session-based login using `bcryptjs` password verification against `admin_users`.
- `POST /admin/logout` — Destroys session and clears `visionscope.sid`.
- `GET /admin/survey` — Total response count, configured questions, and paginated response browser.
- `GET /admin/survey/responses/:id` — Individual response metadata, consent record, and answers.
- `POST /admin/survey/questions` — Create a new survey question.
- `POST /admin/survey/questions/:id` — Update an existing question.
- `POST /admin/survey/questions/:id/toggle` — Enable or disable a question.
- `GET /admin/survey/export.csv` — Download approved (`is_approved_for_export = 1`) responses as RFC-4180 CSV with formula-injection neutralization.
