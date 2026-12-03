-- VisionScope Safe Demonstration Seed Data (Phase 3)
-- Contains ONLY verified dataset metadata and non-clinical educational placeholders.
-- Does NOT contain fabricated survey responses, fake ML accuracy scores, or hardcoded admin passwords.

USE visionscope;

INSERT INTO datasets (
  dataset_key, name, source_url, doi_or_identifier, license,
  access_status, raw_file_path, processed_file_path, row_count, column_count, notes
) VALUES
(
  'harvard_dataverse_sili',
  'Near Work, Outdoor Time & Visual Acuity in School-Going Children (Guan et al., 2019)',
  'https://doi.org/10.7910/DVN/VRJXIG',
  'doi:10.7910/DVN/VRJXIG',
  'CC0 1.0',
  'downloaded',
  'datasets/raw/harvard_dataverse/SILI_Neil_myopic.tab',
  NULL,
  19934,
  78,
  'Verified student-level file. 0 duplicate rows. SE1/SE2 missing in 76.63% of rows.'
),
(
  'uci_refractive_errors',
  'UCI Refractive Errors Dataset',
  'https://archive.ics.uci.edu/dataset/568/refractive+errors',
  '10.24432/C59C8H',
  'Not specified (archive missing)',
  'unavailable_file_missing',
  NULL,
  NULL,
  NULL,
  NULL,
  'UCI static archive returned HTTP 404 (0 Bytes); ucimlrepo import unavailable.'
),
(
  'kaggle_myopia_study',
  'Kaggle Myopia Study (OLSM Subset)',
  'https://www.kaggle.com/datasets/mscgeorges/myopia-study',
  'mscgeorges/myopia-study',
  'See Kaggle dataset page',
  'auth_required',
  NULL,
  NULL,
  NULL,
  NULL,
  'Requires Kaggle API credentials or manual CSV download into datasets/raw/kaggle_myopia_study/.'
)
ON DUPLICATE KEY UPDATE
  access_status = VALUES(access_status),
  row_count = VALUES(row_count),
  column_count = VALUES(column_count),
  notes = VALUES(notes);

INSERT INTO educational_content (slug, category, title, summary, body_markdown, is_published) VALUES
(
  'myopia-overview',
  'vision_condition',
  'Myopia (Nearsightedness)',
  'A common refractive condition where distant objects appear blurred while near objects remain clearer.',
  'Myopia occurs when the eye focuses incoming light slightly in front of the retina rather than directly on it. Research studies examine genetic factors alongside near-work duration and outdoor light exposure. This summary is educational and not a medical diagnosis.',
  1
),
(
  'hyperopia-overview',
  'vision_condition',
  'Hyperopia (Farsightedness)',
  'A refractive condition where focusing on nearby objects requires extra accommodative effort.',
  'Hyperopia occurs when light focuses behind the retina. Mild cases may cause eye fatigue during prolonged reading. Consult a qualified eye-care professional for any clinical assessment.',
  1
),
(
  'astigmatism-overview',
  'vision_condition',
  'Astigmatism',
  'An imperfection in corneal or lens curvature that can cause blurred or distorted vision at any distance.',
  'Astigmatism arises when the cornea or lens has asymmetric curvature, preventing light from focusing at a single point on the retina.',
  1
),
(
  'presbyopia-overview',
  'vision_condition',
  'Presbyopia',
  'An age-related gradual reduction in the eye lens flexibility, typically noticed after age 40.',
  'Presbyopia reduces the ability to focus on close-up text and small print as the natural lens becomes less flexible over time.',
  1
),
(
  'screen-time-and-eye-comfort',
  'lifestyle_habit',
  'Screen Time & Visual Comfort',
  'Understanding digital eye strain, blink rate reduction, and practical break habits.',
  'Extended screen sessions can reduce blink frequency and increase visual fatigue. Structured breaks (such as the 20-20-20 guideline) and ergonomic lighting are commonly discussed in vision-health awareness.',
  1
),
(
  'outdoor-activity-research',
  'lifestyle_habit',
  'Outdoor Activity & Daylight Exposure',
  'Why epidemiology studies measure time spent outdoors in school-aged cohorts.',
  'Large-scale observational studies, including the Guan et al. (2019) dataset analyzed in this platform, examine how midday and after-school outdoor time relates to visual acuity outcomes.',
  1
)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  summary = VALUES(summary),
  body_markdown = VALUES(body_markdown);
