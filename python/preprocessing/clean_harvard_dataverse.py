"""
Reproducible Cleaning & Preprocessing Pipeline for Harvard Dataverse (Guan et al., 2019).

Rules enforced:
- Raw file datasets/raw/harvard_dataverse/SILI_Neil_myopic.tab is NEVER modified.
- Missing values are NEVER filled with invented observations.
- Outliers (e.g., SE1 == 99.875) are flagged, not silently deleted.
- Outputs:
  - Cleaned CSV -> datasets/processed/harvard_dataverse_clean.csv
  - Processing Report -> datasets/metadata/processing_harvard_dataverse.json
"""

from pathlib import Path
import numpy as np
import pandas as pd

from python.utils.io_helpers import (
    META_DIR,
    PROCESSED_DIR,
    RAW_DIR,
    ROOT_DIR,
    normalize_column_name,
    utc_now_iso,
    validate_expected_columns,
    write_json,
)

PROCESSING_VERSION = "1.0.0"

EXPECTED_COLUMNS = [
    "studentid",
    "schid",
    "grade",
    "age",
    "male",
    "bboarding",
    "dadedu",
    "momedu",
    "pamigrant",
    "wealth",
    "wealthgroup",
    "gansu",
    "logmar1",
    "logmar2",
    "logmarL",
    "logmarR",
    "logmarM",
    "ruva",
    "ruva_se",
    "failscreening",
    "SE1",
    "SE2",
    "computerD",
    "phoneD",
    "tvD",
    "studyD",
    "outdoorD",
    "computerA",
    "phoneA",
    "tvA",
    "studyA",
    "outdoorA",
    "b_outdoor",
    "n_outdoor",
    "a_outdoor",
]

ANALYSIS_SUBSET_COLUMNS = [
    "studentid",
    "schid",
    "gansu",
    "grade",
    "age",
    "male",
    "bboarding",
    "dadedu",
    "momedu",
    "pamigrant",
    "wealth",
    "wealthgroup",
    "logmar1",
    "logmar2",
    "logmarl",
    "logmarr",
    "logmarm",
    "ruva",
    "ruva_se",
    "failscreening",
    "se1",
    "se2",
    "computerd",
    "phoned",
    "tvd",
    "studyd",
    "outdoord",
    "computera",
    "phonea",
    "tva",
    "studya",
    "outdoora",
    "b_outdoor",
    "n_outdoor",
    "a_outdoor",
]


def assign_age_band(age_val: float) -> str | float:
    if pd.isna(age_val):
        return np.nan
    if age_val <= 9:
        return "<=9"
    if age_val == 10:
        return "10"
    if age_val == 11:
        return "11"
    return ">=12"


def clean_harvard_dataframe(df_raw: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """Validate, normalize, and flag anomalies on the raw Harvard Dataverse DataFrame."""
    missing_req = validate_expected_columns(list(df_raw.columns), EXPECTED_COLUMNS)
    if missing_req:
        raise ValueError(f"Missing expected columns in raw dataset: {missing_req}")

    orig_rows, orig_cols = df_raw.shape
    duplicate_rows = int(df_raw.duplicated().sum())
    duplicate_student_ids = int(df_raw["studentid"].duplicated().sum())

    # Normalize column names on a copy (raw df untouched)
    df = df_raw.copy()
    df.columns = [normalize_column_name(c) for c in df.columns]

    # Select well-defined analysis columns (dropping garbled text columns from clean export, documented below)
    df_clean = df[ANALYSIS_SUBSET_COLUMNS].copy()

    # Coerce numeric types explicitly without inventing values
    numeric_cols = [c for c in ANALYSIS_SUBSET_COLUMNS]
    invalid_coercions = {}
    for col in numeric_cols:
        before_na = int(df_clean[col].isna().sum())
        df_clean[col] = pd.to_numeric(df_clean[col], errors="coerce")
        after_na = int(df_clean[col].isna().sum())
        if after_na > before_na:
            invalid_coercions[col] = after_na - before_na

    # Flag clinically implausible SE1/SE2 values (e.g. SE1 == 99.875) without deleting rows
    se1_outlier_mask = df_clean["se1"].notna() & ((df_clean["se1"] < -25.0) | (df_clean["se1"] > 20.0))
    se2_outlier_mask = df_clean["se2"].notna() & ((df_clean["se2"] < -25.0) | (df_clean["se2"] > 20.0))
    df_clean["se_outlier_flag"] = (se1_outlier_mask | se2_outlier_mask).astype(int)

    # Derived age band for age-group comparison (preserves NaN where age is missing)
    df_clean["age_band"] = df_clean["age"].apply(assign_age_band)

    missing_summary = {
        col: {
            "missing_count": int(df_clean[col].isna().sum()),
            "missing_pct": round(float(df_clean[col].isna().mean() * 100), 2),
        }
        for col in df_clean.columns
    }

    report = {
        "dataset_key": "harvard_dataverse_sili",
        "dataset_name": "Near Work, Outdoor Time & Visual Acuity in School-Going Children (Guan et al., 2019)",
        "source_url": "https://doi.org/10.7910/DVN/VRJXIG",
        "license": "CC0 1.0",
        "processing_version": PROCESSING_VERSION,
        "processed_at_utc": utc_now_iso(),
        "original_rows": int(orig_rows),
        "original_columns": int(orig_cols),
        "processed_rows": int(df_clean.shape[0]),
        "processed_columns": int(df_clean.shape[1]),
        "removed_rows": 0,
        "duplicate_rows_detected": duplicate_rows,
        "duplicate_student_ids": duplicate_student_ids,
        "invalid_numeric_coercions": invalid_coercions,
        "se_outliers_flagged": int(df_clean["se_outlier_flag"].sum()),
        "missing_value_handling": "Preserved as NaN; no imputation or row deletion applied.",
        "dropped_columns_note": "Excluded 5 garbled-encoding administrative text columns (province, prefecture, county, town, schname) and secondary subset/redundant flags; raw file remains unmodified.",
        "missing_summary": missing_summary,
        "limitations": [
            "Cross-sectional observational survey of Grade 4-5 children in rural/northwest China (93.6% aged 9-12).",
            "SE1/SE2 missing in 76.63% of rows (measured selectively on a subset).",
            "No eye-strain symptom column and no parental myopia history column.",
        ],
    }

    return df_clean, report


def run_pipeline(
    raw_path: Path = RAW_DIR / "harvard_dataverse" / "SILI_Neil_myopic.tab",
    out_csv: Path = PROCESSED_DIR / "harvard_dataverse_clean.csv",
    report_path: Path = META_DIR / "processing_harvard_dataverse.json",
) -> dict:
    if not raw_path.exists():
        raise FileNotFoundError(f"Raw dataset not found: {raw_path}")

    df_raw = pd.read_csv(raw_path, sep="\t", low_memory=False)
    df_clean, report = clean_harvard_dataframe(df_raw)

    out_csv.parent.mkdir(parents=True, exist_ok=True)
    df_clean.to_csv(out_csv, index=False)

    report["raw_file_path"] = str(raw_path.relative_to(ROOT_DIR)) if raw_path.is_relative_to(ROOT_DIR) else str(raw_path)
    report["processed_file_path"] = str(out_csv.relative_to(ROOT_DIR)) if out_csv.is_relative_to(ROOT_DIR) else str(out_csv)

    write_json(report_path, report)
    return report


if __name__ == "__main__":
    res = run_pipeline()
    print(
        f"[PROCESSED] {res['dataset_key']}: "
        f"{res['original_rows']}x{res['original_columns']} -> {res['processed_rows']}x{res['processed_columns']}, "
        f"outliers_flagged={res['se_outliers_flagged']}"
    )
