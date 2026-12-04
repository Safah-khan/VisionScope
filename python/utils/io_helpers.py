"""I/O, validation, and normalization helpers for VisionScope Python modules."""

import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT_DIR / "datasets" / "raw"
PROCESSED_DIR = ROOT_DIR / "datasets" / "processed"
META_DIR = ROOT_DIR / "datasets" / "metadata"


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def normalize_column_name(name: str) -> str:
    """Normalize a column name to lowercase snake_case without altering meaning."""
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "_", str(name).strip())
    return cleaned.strip("_").lower()


def validate_expected_columns(columns: list[str], required: list[str]) -> list[str]:
    """Return list of missing required columns."""
    col_set = set(columns)
    return [c for c in required if c not in col_set]


def write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))
