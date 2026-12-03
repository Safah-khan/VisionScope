-- VisionScope Normalized MySQL Schema (Phase 3)
-- Engine: InnoDB | Charset: utf8mb4

CREATE DATABASE IF NOT EXISTS visionscope
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE visionscope;

-- 1. Admin users (for Phase 11 authentication)
CREATE TABLE IF NOT EXISTS admin_users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'researcher') NOT NULL DEFAULT 'admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_admin_users_username (username),
  UNIQUE KEY uq_admin_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. External & internal dataset metadata (raw data stays on disk, never in MySQL)
CREATE TABLE IF NOT EXISTS datasets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dataset_key VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  source_url VARCHAR(512) NULL,
  doi_or_identifier VARCHAR(128) NULL,
  license VARCHAR(128) NULL,
  access_status ENUM('downloaded', 'unavailable_file_missing', 'auth_required', 'pending') NOT NULL DEFAULT 'pending',
  raw_file_path VARCHAR(512) NULL,
  processed_file_path VARCHAR(512) NULL,
  row_count INT UNSIGNED NULL,
  column_count INT UNSIGNED NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_datasets_key (dataset_key),
  INDEX idx_datasets_status (access_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Survey sections (normalized grouping for multi-step survey)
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

-- 4. Survey questions (configurable for Module 4)
CREATE TABLE IF NOT EXISTS survey_questions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  section_id INT UNSIGNED NULL,
  question_code VARCHAR(64) NOT NULL,
  question_text VARCHAR(500) NOT NULL,
  question_type ENUM('single_choice', 'multi_choice', 'numeric', 'scale', 'text') NOT NULL,
  options_json JSON NULL,
  display_order INT UNSIGNED NOT NULL DEFAULT 0,
  is_required TINYINT(1) NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_survey_questions_code (question_code),
  INDEX idx_survey_questions_active_order (is_active, display_order),
  INDEX idx_survey_questions_section (section_id, is_active, display_order),
  CONSTRAINT fk_questions_section
    FOREIGN KEY (section_id) REFERENCES survey_sections(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Live web research survey responses (with explicit consent & duplicate guard)
CREATE TABLE IF NOT EXISTS survey_responses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  response_uuid CHAR(36) NOT NULL,
  consent_given TINYINT(1) NOT NULL,
  consent_version VARCHAR(32) NOT NULL DEFAULT 'v1.0',
  age_group VARCHAR(32) NULL,
  is_under_18 TINYINT(1) NOT NULL DEFAULT 0,
  is_under_13 TINYINT(1) NOT NULL DEFAULT 0,
  guardian_consent_given TINYINT(1) NOT NULL DEFAULT 0,
  submission_token CHAR(64) NULL,
  is_approved_for_export TINYINT(1) NOT NULL DEFAULT 1,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_survey_responses_uuid (response_uuid),
  UNIQUE KEY uq_survey_submission_token (submission_token),
  INDEX idx_survey_responses_submitted (submitted_at),
  CONSTRAINT chk_survey_consent CHECK (consent_given IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Dedicated consent records table (separated from personal identifiers)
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

-- 7. Normalized survey answers
CREATE TABLE IF NOT EXISTS survey_response_answers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  response_id BIGINT UNSIGNED NOT NULL,
  question_id INT UNSIGNED NOT NULL,
  answer_value TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_response_question (response_id, question_id),
  INDEX idx_answers_question (question_id),
  CONSTRAINT fk_answers_response
    FOREIGN KEY (response_id) REFERENCES survey_responses(id) ON DELETE CASCADE,
  CONSTRAINT fk_answers_question
    FOREIGN KEY (question_id) REFERENCES survey_questions(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Separate table for Google Form pilot survey (9 responses; never merged with public datasets)
CREATE TABLE IF NOT EXISTS pilot_survey_responses (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pilot_code VARCHAR(32) NOT NULL,
  age_group VARCHAR(32) NULL,
  daily_screen_hours VARCHAR(64) NULL,
  daily_outdoor_hours VARCHAR(64) NULL,
  reported_eye_strain VARCHAR(64) NULL,
  corrective_lenses VARCHAR(64) NULL,
  family_history VARCHAR(64) NULL,
  raw_payload_json JSON NULL,
  imported_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_pilot_code (pilot_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Statistical analysis runs (metadata + output file references)
CREATE TABLE IF NOT EXISTS analysis_runs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dataset_id INT UNSIGNED NOT NULL,
  run_name VARCHAR(128) NOT NULL,
  script_path VARCHAR(255) NOT NULL,
  summary_json_path VARCHAR(255) NULL,
  figure_paths_json JSON NULL,
  status ENUM('pending', 'completed', 'failed') NOT NULL DEFAULT 'pending',
  executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_analysis_dataset_status (dataset_id, status),
  CONSTRAINT fk_analysis_dataset
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Machine learning experiments metadata & evaluation metrics
CREATE TABLE IF NOT EXISTS ml_experiments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  dataset_id INT UNSIGNED NOT NULL,
  experiment_name VARCHAR(128) NOT NULL,
  algorithm VARCHAR(64) NOT NULL,
  target_variable VARCHAR(64) NULL,
  sample_size INT UNSIGNED NULL,
  train_size INT UNSIGNED NULL,
  test_size INT UNSIGNED NULL,
  metrics_json JSON NULL,
  limitations TEXT NULL,
  executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ml_dataset_algo (dataset_id, algorithm),
  CONSTRAINT fk_ml_dataset
    FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Educational content for Vision Education & Lifestyle Awareness modules
CREATE TABLE IF NOT EXISTS educational_content (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(96) NOT NULL,
  category ENUM('vision_condition', 'lifestyle_habit', 'research_note') NOT NULL,
  title VARCHAR(255) NOT NULL,
  summary VARCHAR(500) NOT NULL,
  body_markdown TEXT NOT NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_educational_slug (slug),
  INDEX idx_educational_category_pub (category, is_published)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Exportable research reports metadata
CREATE TABLE IF NOT EXISTS research_reports (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  report_key VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  summary TEXT NULL,
  file_path VARCHAR(512) NULL,
  generated_by INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_reports_key (report_key),
  CONSTRAINT fk_reports_admin
    FOREIGN KEY (generated_by) REFERENCES admin_users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
