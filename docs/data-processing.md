# Data Processing Pipeline (`python/preprocessing/`)

## 1. Processed Datasets
- **Harvard Dataverse (`SILI_Neil_myopic.tab`)**:
  - Raw path (immutable): `datasets/raw/harvard_dataverse/SILI_Neil_myopic.tab` (`19,934 × 78`)
  - Cleaned output (gitignored): `datasets/processed/harvard_dataverse_clean.csv` (`19,934 × 37`)
  - Processing report: `datasets/metadata/processing_harvard_dataverse.json`
- **UCI Refractive Errors (ID 568):** Unavailable (`HTTP 404` / `0 Bytes`). Not fabricated or processed.
- **Kaggle Myopia Study:** Auth required; awaiting user credentials or manual CSV placement.
- **Pilot Survey (9 Google Form responses):** Checked via `python/preprocessing/pilot_survey_pipeline.py`; currently `status = "missing_input"` awaiting user CSV export.

## 2. Cleaning Rules Applied
1. **Column Normalization:** Normalized column names to lowercase `snake_case`.
2. **Type Validation:** Explicit numeric coercion (`pd.to_numeric(..., errors="coerce")`); `0` invalid coercions occurred.
3. **Missing Values:** Preserved as `NaN` (`SE1`/`SE2` missing in `76.63%`, `age` missing in `0.09%`, `n_outdoor` missing in `4.29%`, `a_outdoor` missing in `4.31%`). No invented imputation.
4. **Outlier Flagging:** Flagged `1` clinically implausible spherical equivalent value (`SE1 = 99.875`) in `se_outlier_flag` without deleting the row.
5. **Derived Categories:** Added `age_band` (`<=9`, `10`, `11`, `>=12`) preserving `NaN` for `18` missing ages.
