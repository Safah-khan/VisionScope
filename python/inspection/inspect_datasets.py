"""
Reproducible Dataset Inspection Script for VisionScope (Phase 2).

Reads raw datasets from datasets/raw/ (without modifying them) using Pandas and NumPy,
inspects shape, schema, missingness, duplicates, unique values, distributions, and
numerical summaries, and writes a structured inspection report to datasets/metadata/inspection_summary.json.
"""

import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd

RANDOM_SEED = 42
ROOT_DIR = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT_DIR / "datasets" / "raw"
META_DIR = ROOT_DIR / "datasets" / "metadata"


def load_dataframe(file_path: Path) -> pd.DataFrame:
    """Load a raw tabular dataset based on its file extension."""
    suffix = file_path.suffix.lower()
    if suffix in {".tab", ".tsv"}:
        return pd.read_csv(file_path, sep="\t", low_memory=False)
    if suffix == ".csv":
        return pd.read_csv(file_path, low_memory=False)
    raise ValueError(f"Unsupported file format: {file_path}")


def inspect_dataframe(df: pd.DataFrame, dataset_key: str, file_path: Path) -> dict:
    """Compute comprehensive inspection metrics for a DataFrame."""
    np.random.seed(RANDOM_SEED)
    n_rows, n_cols = df.shape
    duplicate_rows = int(df.duplicated().sum())

    columns_info = []
    for col in df.columns:
        series = df[col]
        missing_count = int(series.isna().sum())
        missing_pct = round((missing_count / n_rows) * 100, 2) if n_rows > 0 else 0.0
        nunique = int(series.nunique(dropna=True))

        col_entry = {
            "name": str(col),
            "dtype": str(series.dtype),
            "missing_count": missing_count,
            "missing_pct": missing_pct,
            "unique_count": nunique,
        }

        if pd.api.types.is_numeric_dtype(series):
            non_null = series.dropna()
            if len(non_null) > 0:
                col_entry["numeric_stats"] = {
                    "count": int(len(non_null)),
                    "mean": round(float(non_null.mean()), 4),
                    "std": round(float(non_null.std()), 4) if len(non_null) > 1 else 0.0,
                    "min": round(float(non_null.min()), 4),
                    "p25": round(float(non_null.quantile(0.25)), 4),
                    "median": round(float(non_null.median()), 4),
                    "p75": round(float(non_null.quantile(0.75)), 4),
                    "max": round(float(non_null.max()), 4),
                }

        if nunique <= 15:
            vc = series.value_counts(dropna=False).head(15)
            col_entry["value_counts"] = {
                ("NaN" if pd.isna(k) else str(k)): int(v) for k, v in vc.items()
            }

        columns_info.append(col_entry)

    total_cells = int(n_rows * n_cols)
    total_missing = int(df.isna().sum().sum())

    return {
        "dataset_key": dataset_key,
        "file": str(file_path.relative_to(ROOT_DIR)) if file_path.is_relative_to(ROOT_DIR) else str(file_path),
        "rows": int(n_rows),
        "columns": int(n_cols),
        "duplicate_rows": duplicate_rows,
        "total_missing_cells": total_missing,
        "total_missing_pct": round((total_missing / total_cells) * 100, 2) if total_cells > 0 else 0.0,
        "column_names": [str(c) for c in df.columns],
        "columns_detail": columns_info,
    }


def discover_raw_files(raw_dir: Path = RAW_DIR) -> list[tuple[str, Path]]:
    """Discover all raw tabular files under datasets/raw/<dataset_key>/."""
    discovered = []
    if not raw_dir.exists():
        return discovered
    for sub in sorted(raw_dir.iterdir()):
        if not sub.is_dir():
            continue
        for f in sorted(sub.iterdir()):
            if f.is_file() and f.suffix.lower() in {".csv", ".tab", ".tsv"}:
                discovered.append((sub.name, f))
    return discovered


def main() -> None:
    META_DIR.mkdir(parents=True, exist_ok=True)
    discovered = discover_raw_files()
    inspections = []

    for dataset_key, file_path in discovered:
        df = load_dataframe(file_path)
        report = inspect_dataframe(df, dataset_key, file_path)
        inspections.append(report)
        print(
            f"[INSPECTED] {report['file']}: "
            f"rows={report['rows']}, cols={report['columns']}, "
            f"duplicates={report['duplicate_rows']}, "
            f"missing_cells={report['total_missing_cells']} ({report['total_missing_pct']}%)"
        )

    summary = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "random_seed": RANDOM_SEED,
        "datasets_inspected": len(inspections),
        "inspections": inspections,
    }
    out_path = META_DIR / "inspection_summary.json"
    out_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(f"Saved inspection summary to {out_path.relative_to(ROOT_DIR)}")


if __name__ == "__main__":
    main()
