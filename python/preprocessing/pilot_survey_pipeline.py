"""
Separate Pilot Survey Integration Interface (9 Google Form Responses).

Rules enforced:
- Never merge pilot survey responses with external research datasets.
- Never fabricate missing CSV data.
- If the exported CSV is not present, report missing_input clearly.
"""

from pathlib import Path
import pandas as pd

from python.utils.io_helpers import META_DIR, RAW_DIR, utc_now_iso, write_json

EXPECTED_PILOT_COLUMNS = [
    "age_group",
    "daily_screen_hours",
    "daily_outdoor_hours",
    "reported_eye_strain",
    "corrective_lenses",
    "family_history",
]


def inspect_pilot_survey(
    pilot_dir: Path = RAW_DIR / "pilot_survey",
    report_path: Path = META_DIR / "pilot_survey_status.json",
) -> dict:
    pilot_dir.mkdir(parents=True, exist_ok=True)
    csv_files = sorted(pilot_dir.glob("*.csv"))

    if not csv_files:
        payload = {
            "dataset_key": "pilot_survey_google_form",
            "status": "missing_input",
            "sample_size": 0,
            "is_representative": False,
            "exploratory_only": True,
            "message": "Pilot survey CSV has not been provided yet. Place the exported Google Form CSV in datasets/raw/pilot_survey/.",
            "expected_columns": EXPECTED_PILOT_COLUMNS,
            "checked_at_utc": utc_now_iso(),
        }
        write_json(report_path, payload)
        return payload

    df = pd.read_csv(csv_files[0])
    payload = {
        "dataset_key": "pilot_survey_google_form",
        "status": "available",
        "file": csv_files[0].name,
        "sample_size": int(df.shape[0]),
        "columns": [str(c) for c in df.columns],
        "is_representative": False,
        "exploratory_only": True,
        "disclaimer": "Small convenience pilot sample; not representative of the general population.",
        "checked_at_utc": utc_now_iso(),
    }
    write_json(report_path, payload)
    return payload


if __name__ == "__main__":
    res = inspect_pilot_survey()
    print(f"[PILOT SURVEY] status={res['status']}, n={res['sample_size']}")
