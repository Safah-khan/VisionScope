# Research Survey Module

## 1. Purpose & Research Alignment
The VisionScope Research Survey collects voluntary, anonymous responses aligned with the project's validated research questions (`docs/research-questions.md`):
- **RQ1:** Daily screen time vs. self-reported eye strain (`daily_screen_hours`, `eye_strain_frequency`, `screen_break_habit`)
- **RQ2:** Daily outdoor daylight exposure (`daily_outdoor_hours`)
- **RQ3:** Parental & sibling refractive history (`parental_myopia_history`, `sibling_vision_history`)
- **RQ4:** Age-group comparisons (`age_group`)
- **RQ5:** Near-work reading/study habits (`daily_near_work_hours`)

> **Strict Separation:** Live web survey responses (`survey_responses` + `survey_response_answers`) are stored independently from the 9-response Google Form pilot (`pilot_survey_responses`) and external datasets (Harvard Dataverse).

---

## 2. Multi-Section User Flow (`GET /survey`)
1. **Introduction, Purpose & Privacy Notice** — Explains voluntary participation, non-diagnostic scope, and zero PII collection.
2. **Age Group & Informed Consent** — Age-group selection with dynamic guardian-consent workflow for `under_13` and `13_17`.
3. **Vision & Ocular Comfort** (`vision` section)
4. **Screen Time, Near-Work, Outdoor & Sleep Habits** (`lifestyle` section)
5. **Family History & Background** (`family_history` section)
6. **Review Answers & Submit** — Full summary with Previous/Next navigation, draft preservation in `sessionStorage`, and final confirmation with reference UUID.

---

## 3. Database Changes (`database/migrations/002_survey_module.sql`)
- Added `survey_sections` table (`id`, `section_code`, `title`, `description`, `display_order`, `is_active`).
- Added `section_id` foreign key to `survey_questions`.
- Added `is_under_18`, `is_under_13`, `guardian_consent_given`, `submission_token` (`UNIQUE`), and `is_approved_for_export` to `survey_responses`.
- Added `survey_consent_records` table linked via `response_id` FK (`ON DELETE CASCADE`).
