# Dataset Inspection Report

Generated from `python/inspection/inspect_datasets.py` (`RANDOM_SEED = 42`) and saved in `datasets/metadata/inspection_summary.json`.

---

## 1. Inspected Files Overview

Only **Dataset C (Harvard Dataverse)** was downloadable without missing-file or authentication blockers. Both raw `.tab` files were inspected without modification.

| File | Granularity | Rows | Columns | Duplicate Rows | Missing Cells | Missing % |
|---|---|---:|---:|---:|---:|---:|
| `SILI_Neil_myopic.tab` | Student-level (1 row per student) | 19,934 | 78 | 0 | 260,424 | 16.75% |
| `SILI_Neil_myopic - for GEE.tab` | Eye-level (2 rows per student: `eye=1, 2`) | 39,868 | 71 | 0 | 480,980 | 16.99% |

> **Note:** Dataset A (UCI Refractive Errors) could not be downloaded (`HTTP 404` / `0 Bytes`), and Dataset B (Kaggle Myopia Study) requires Kaggle authentication. Neither is included in the metrics below.

---

## 2. Student-Level File: `SILI_Neil_myopic.tab` (19,934 × 78)

### Population & Collection Context
- **Population:** Grade 4 (`9,842`, 49.4%) and Grade 5 (`10,092`, 50.6%) school-going children across `252` schools (`schid`) in rural/northwest China (`gansu=1`: 10,309; `gansu=0`: 9,625).
- **Age Distribution:** Range `7.0` to `18.0` years (mean `10.56`, std `1.15`, median `10.0`, IQR `10.0–11.0`; `18` missing = `0.09%`). Primary concentration is ages `9–12` (`18,656` students, 93.6%).
- **Sex (`male`):** `1` (Male) = `10,386` (52.10%), `0` (Female) = `9,548` (47.90%), `0` missing.

### Key Outcome / Target Variables
| Variable | Type | Missing | Distribution / Stats | Notes |
|---|---|---:|---|---|
| `ruva` | `float64` (binary 0/1) | 0 (0.0%) | `0.0`: 14,995 (75.22%), `1.0`: 4,939 (24.78%) | Reduced uncorrected visual acuity |
| `failscreening` | `float64` (binary 0/1) | 0 (0.0%) | `0.0`: 14,995 (75.22%), `1.0`: 4,939 (24.78%) | Identical distribution to `ruva` |
| `ruva_se` | `float64` (binary 0/1) | 0 (0.0%) | `0.0`: 16,327 (81.91%), `1.0`: 3,607 (18.09%) | Reduced VA + refractive error indicator |
| `logmarM` | `float64` (continuous) | 0 (0.0%) | Mean `0.1722`, std `0.2397`, min `-0.199`, median `0.0969`, max `1.6021` | Mean LogMAR visual acuity across eyes |
| `SE1`, `SE2` | `float64` (continuous) | 15,275 (**76.63%**) | `SE1` mean `-0.7585` (max `99.875` outlier); `SE2` mean `-1.3935` | Spherical Equivalent measured only on subset (`n=4,659`) |

### Key Behavioral & Lifestyle Variables (0% or <5% Missing)
- **Digital Screen & Near-Work (0% missing):**
  - `computerD` (`1`: 4,456 / 22.35%), `phoneD` (`1`: 6,784 / 34.03%), `tvD` (`1`: 17,734 / 88.96%), `studyD` (`1`: 19,274 / 96.69%), plus intensity variants (`computer`, `phone`, `tv`, `study`, `computerA`, `phoneA`, `tvA`, `studyA`).
- **Outdoor Activity:**
  - `outdoorD` (`1`: 18,182 / 91.21%, 0% missing), `outdoor` (`1`: 5,815 / 29.17%, 0% missing), `outdoorA` (`0/1/2`, 0% missing).
  - Time-of-day outdoor variables: `b_outdoor` (before school, 0% missing), `n_outdoor` (midday/noon, `855` missing = 4.29%), `a_outdoor` (after school, `860` missing = 4.31%).

### Data Quality Issues Observed
1. **Text Encoding:** Geographic/school text columns (`province`, `prefecture`, `county`, `town`, `schname`) render as replacement characters (``) under default UTF-8 decoding (likely GBK/GB18030 in original Stata export). Numeric IDs (`schid`, `gansu`) are unaffected.
2. **Structural Missingness (`76.6%–84.6%`):** `SE1`, `SE2`, `elogmar*`, `eva*`, and `cva*` were only collected for a subset of students (primarily those failing initial screening). Using `SE1`/`SE2` without accounting for selection bias would distort findings.
3. **Sentinel / Outlier Value:** `SE1` has `max = 99.875`, which is clinically implausible as a diopter measurement and must be inspected/filtered before any numeric SE analysis.
4. **Missing Predictors:** No eye-strain symptom column and no parental myopia (`MOMMY`/`DADMY`) column exist in this dataset.

---

## 3. Eye-Level File: `SILI_Neil_myopic - for GEE.tab` (39,868 × 71)
- Contains `2` rows per `studentid` (`eye = 1` and `eye = 2`; `19,934` each).
- `SE` is missing in `32,188` rows (`80.74%`).
- Suitable for eye-level GEE clustering analyses, **not** naive row-independent ML (splitting eye-level rows randomly across train/test would cause severe student-level data leakage).
