-- Migration 002: Research Survey Module (Sections, Consent Records, Guardian Consent, Duplicate Guard)
USE visionscope;

-- 1. Normalized survey sections
CREATE TABLE IF NOT EXISTS survey_sections (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  section_code VARCHAR(48) NOT NULL,
  title VARCHAR(128) NOT NULL,
  description VARCHAR(500) NULL,
  display_order INT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_survey_sections_code (section_code),
  INDEX idx_survey_sections_order (is_active, display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Extend survey_questions with section_id
ALTER TABLE survey_questions
  ADD COLUMN IF NOT EXISTS section_id INT UNSIGNED NULL AFTER id,
  ADD INDEX idx_survey_questions_section (section_id, is_active, display_order),
  ADD CONSTRAINT fk_questions_section
    FOREIGN KEY (section_id) REFERENCES survey_sections(id) ON DELETE SET NULL;

-- 3. Extend survey_responses with underage/guardian consent flags, duplicate-guard token, and export flag
ALTER TABLE survey_responses
  ADD COLUMN IF NOT EXISTS is_under_18 TINYINT(1) NOT NULL DEFAULT 0 AFTER age_group,
  ADD COLUMN IF NOT EXISTS is_under_13 TINYINT(1) NOT NULL DEFAULT 0 AFTER is_under_18,
  ADD COLUMN IF NOT EXISTS guardian_consent_given TINYINT(1) NOT NULL DEFAULT 0 AFTER is_under_13,
  ADD COLUMN IF NOT EXISTS submission_token CHAR(64) NULL AFTER guardian_consent_given,
  ADD COLUMN IF NOT EXISTS is_approved_for_export TINYINT(1) NOT NULL DEFAULT 1 AFTER submission_token,
  ADD UNIQUE KEY uq_survey_submission_token (submission_token);

-- 4. Dedicated consent records table (separated from personal identifiers)
CREATE TABLE IF NOT EXISTS survey_consent_records (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  response_id BIGINT UNSIGNED NOT NULL,
  participant_consent TINYINT(1) NOT NULL,
  guardian_consent TINYINT(1) NOT NULL DEFAULT 0,
  age_group VARCHAR(32) NOT NULL,
  consent_version VARCHAR(32) NOT NULL DEFAULT 'v1.0',
  consented_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_consent_response (response_id),
  CONSTRAINT fk_consent_response
    FOREIGN KEY (response_id) REFERENCES survey_responses(id) ON DELETE CASCADE,
  CONSTRAINT chk_consent_participant CHECK (participant_consent = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
