-- Seed survey sections & research-aligned questions (Phase 4)
-- Grounded in docs/research-questions.md & docs/data-dictionary.md (non-diagnostic)

USE visionscope;

INSERT INTO survey_sections (section_code, title, description, display_order, is_active) VALUES
('vision', 'Vision & Ocular Comfort', 'Questions about corrective eyewear, diagnosed refractive status (if known), and visual comfort.', 1, 1),
('lifestyle', 'Screen Time, Near-Work, Outdoor & Sleep Habits', 'Daily habits relevant to RQ1 (screen time & eye strain), RQ2 (outdoor time), and RQ5 (near-work).', 2, 1),
('family_history', 'Family History & Background', 'Parental or sibling history of refractive conditions relevant to RQ3.', 3, 1)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  description = VALUES(description),
  display_order = VALUES(display_order);

INSERT INTO survey_questions (section_id, question_code, question_text, question_type, options_json, display_order, is_required, is_active) VALUES
(
  (SELECT id FROM survey_sections WHERE section_code = 'vision'),
  'uses_corrective_lenses',
  'Do you currently wear eyeglasses or contact lenses?',
  'single_choice',
  JSON_ARRAY('Yes, eyeglasses', 'Yes, contact lenses', 'Yes, both', 'No', 'Prefer not to say'),
  1, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'vision'),
  'known_vision_condition',
  'Have you ever been told by an eye-care professional that you have any of the following? (Select all that apply)',
  'multi_choice',
  JSON_ARRAY('Myopia (Nearsightedness)', 'Hyperopia (Farsightedness)', 'Astigmatism', 'Presbyopia', 'None / No known condition', 'Unsure'),
  2, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'vision'),
  'eye_strain_frequency',
  'How often do you experience eye strain, dryness, or visual fatigue after prolonged reading or screen use?',
  'single_choice',
  JSON_ARRAY('Never', 'Rarely', 'Sometimes', 'Often', 'Always'),
  3, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'lifestyle'),
  'daily_screen_hours',
  'On an average day, how many total hours do you spend looking at digital screens (computer, smartphone, tablet, TV)?',
  'single_choice',
  JSON_ARRAY('Less than 2 hours', '2 to 4 hours', '4 to 6 hours', '6 to 8 hours', 'More than 8 hours'),
  4, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'lifestyle'),
  'daily_near_work_hours',
  'On an average day, how much time do you spend on non-screen near-work (reading books, studying, writing)?',
  'single_choice',
  JSON_ARRAY('Less than 1 hour', '1 to 2 hours', '2 to 4 hours', 'More than 4 hours'),
  5, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'lifestyle'),
  'daily_outdoor_hours',
  'On an average day, how much time do you spend outdoors in natural daylight?',
  'single_choice',
  JSON_ARRAY('Less than 30 minutes', '30 to 60 minutes', '1 to 2 hours', 'More than 2 hours'),
  6, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'lifestyle'),
  'average_sleep_hours',
  'How many hours of sleep do you typically get per night?',
  'single_choice',
  JSON_ARRAY('Less than 6 hours', '6 to 7 hours', '7 to 8 hours', 'More than 8 hours'),
  7, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'lifestyle'),
  'screen_break_habit',
  'Do you take regular visual breaks during continuous screen or study sessions?',
  'single_choice',
  JSON_ARRAY('Yes, regularly (every 20-30 min)', 'Occasionally', 'Rarely or never'),
  8, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'family_history'),
  'parental_myopia_history',
  'Does either of your biological parents wear glasses for nearsightedness (myopia) or have a known refractive condition?',
  'single_choice',
  JSON_ARRAY('Neither parent', 'One parent', 'Both parents', 'Unsure'),
  9, 1, 1
),
(
  (SELECT id FROM survey_sections WHERE section_code = 'family_history'),
  'sibling_vision_history',
  'Do any of your siblings use corrective lenses for refractive conditions?',
  'single_choice',
  JSON_ARRAY('No', 'Yes', 'Not applicable / No siblings', 'Unsure'),
  10, 1, 1
)
ON DUPLICATE KEY UPDATE
  section_id = VALUES(section_id),
  question_text = VALUES(question_text),
  question_type = VALUES(question_type),
  options_json = VALUES(options_json),
  display_order = VALUES(display_order);
