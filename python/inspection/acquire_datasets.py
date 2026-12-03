"""
Reproducible Dataset Acquisition Script for VisionScope (Phase 2).

Downloads accessible public research datasets into datasets/raw/ without
modifying original data, and stores source/license metadata in datasets/metadata/.
"""

import json
import os
from datetime import datetime, timezone
from pathlib import Path

import requests
from ucimlrepo import fetch_ucirepo

ROOT_DIR = Path(__file__).resolve().parents[2]
RAW_DIR = ROOT_DIR / "datasets" / "raw"
META_DIR = ROOT_DIR / "datasets" / "metadata"


def ensure_dirs() -> None:
    for sub in ["uci_refractive_errors", "kaggle_myopia_study", "harvard_dataverse"]:
        (RAW_DIR / sub).mkdir(parents=True, exist_ok=True)
    (ROOT_DIR / "datasets" / "processed").mkdir(parents=True, exist_ok=True)
    META_DIR.mkdir(parents=True, exist_ok=True)


def acquire_uci_refractive_errors() -> dict:
    """Attempt to acquire UCI Refractive Errors (ID 568) and verify file availability."""
    out_dir = RAW_DIR / "uci_refractive_errors"
    raw_csv = out_dir / "refractive_errors_raw.csv"
    meta_json = META_DIR / "uci_refractive_errors_meta.json"

    api_url = "https://archive.ics.uci.edu/api/dataset?id=568"
    zip_url = "https://archive.ics.uci.edu/static/public/568/refractive+errors.zip"

    try:
        api_resp = requests.get(api_url, timeout=60)
        api_resp.raise_for_status()
        api_data = api_resp.json().get("data", {})
    except Exception as exc:
        api_data = {"error": str(exc)}

    # Check if UCI static archive is downloadable
    zip_status = None
    try:
        zip_head = requests.head(zip_url, timeout=30, allow_redirects=True)
        zip_status = zip_head.status_code
    except Exception:
        zip_head = None

    uciml_error = None
    if zip_status == 200:
        zip_resp = requests.get(zip_url, timeout=60)
        zip_resp.raise_for_status()
        (out_dir / "refractive+errors.zip").write_bytes(zip_resp.content)
        status = "downloaded"
    else:
        try:
            dataset = fetch_ucirepo(id=568)
            dataset.data.original.to_csv(raw_csv, index=False)
            status = "downloaded"
        except Exception as exc:
            uciml_error = str(exc)
            status = "unavailable_file_missing"

    meta = {
        "dataset_key": "uci_refractive_errors",
        "name": api_data.get("name", "Refractive errors"),
        "uci_id": 568,
        "source_url": "https://archive.ics.uci.edu/dataset/568/refractive+errors",
        "doi": api_data.get("dataset_doi", "10.24432/C59C8H"),
        "license": api_data.get("license") or "Not specified in UCI API (page shows 0 Bytes / missing archive)",
        "access_method": "UCI static archive / ucimlrepo.fetch_ucirepo(id=568)",
        "access_status": status,
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "zip_http_status": zip_status,
        "data_url_in_api": api_data.get("data_url"),
        "ucimlrepo_error": uciml_error,
        "reported_num_instances": api_data.get("num_instances", 467),
        "reported_num_features": api_data.get("num_features", 79),
        "abstract": api_data.get("abstract"),
        "raw_files": [],
    }
    meta_json.write_text(json.dumps(meta, indent=2, default=str), encoding="utf-8")
    return meta


def acquire_harvard_dataverse() -> dict:
    """Download Harvard Dataverse dataset (DOI: 10.7910/DVN/VRJXIG) via Dataverse API."""
    out_dir = RAW_DIR / "harvard_dataverse"
    meta_json = META_DIR / "harvard_dataverse_meta.json"
    persistent_id = "doi:10.7910/DVN/VRJXIG"
    api_url = f"https://dataverse.harvard.edu/api/datasets/:persistentId/?persistentId={persistent_id}"

    headers = {"User-Agent": "Mozilla/5.0 (compatible; VisionScope-Academic-Research/1.0)", "Accept": "application/json"}
    resp = requests.get(api_url, headers=headers, timeout=60)
    resp.raise_for_status()
    payload = resp.json()
    latest = payload.get("data", {}).get("latestVersion", {})
    files = latest.get("files", [])

    downloaded_files = []
    for entry in files:
        df_info = entry.get("dataFile", {})
        file_id = df_info.get("id")
        filename = df_info.get("filename")
        if not file_id or not filename:
            continue
        file_url = f"https://dataverse.harvard.edu/api/access/datafile/{file_id}"
        target_path = out_dir / filename
        r = requests.get(file_url, headers=headers, timeout=120)
        r.raise_for_status()
        target_path.write_bytes(r.content)
        downloaded_files.append(
            {
                "filename": filename,
                "file_id": file_id,
                "size_bytes": len(r.content),
                "content_type": df_info.get("contentType"),
                "md5": df_info.get("md5"),
                "relative_path": str(target_path.relative_to(ROOT_DIR)),
            }
        )

    meta = {
        "dataset_key": "harvard_dataverse",
        "name": "Impact of various types of near work and time spent outdoors at different times of day on visual acuity and refractive error among Chinese school-going children",
        "persistent_id": persistent_id,
        "source_url": "https://doi.org/10.7910/DVN/VRJXIG",
        "license": latest.get("license", {}).get("name", "CC0 1.0"),
        "access_method": "Harvard Dataverse REST API (/api/access/datafile/<id>)",
        "access_status": "downloaded",
        "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
        "raw_files": downloaded_files,
    }
    meta_json.write_text(json.dumps(meta, indent=2, default=str), encoding="utf-8")
    return meta


def check_kaggle_myopia_study() -> dict:
    """Check if Kaggle Myopia Study raw CSV exists locally; do not fabricate or bypass auth."""
    out_dir = RAW_DIR / "kaggle_myopia_study"
    meta_json = META_DIR / "kaggle_myopia_study_meta.json"
    existing_csvs = sorted(p for p in out_dir.glob("*.csv"))
    has_kaggle_creds = (Path.home() / ".kaggle" / "kaggle.json").exists() or (
        bool(os.environ.get("KAGGLE_USERNAME")) and bool(os.environ.get("KAGGLE_KEY"))
    )

    if existing_csvs:
        status = "available_local"
    elif has_kaggle_creds:
        status = "credentials_present_not_downloaded"
    else:
        status = "auth_required_not_downloaded"

    meta = {
        "dataset_key": "kaggle_myopia_study",
        "name": "Myopia Study (OLSM subset)",
        "source_url": "https://www.kaggle.com/datasets/mscgeorges/myopia-study",
        "license": "Requires verification on Kaggle dataset page (derived from OLSM study)",
        "access_method": "Kaggle API (kaggle datasets download -d mscgeorges/myopia-study) or manual download",
        "access_status": status,
        "checked_at_utc": datetime.now(timezone.utc).isoformat(),
        "raw_files": [str(p.relative_to(ROOT_DIR)) for p in existing_csvs],
        "note": "Kaggle requires user authentication (~/.kaggle/kaggle.json or KAGGLE_USERNAME/KAGGLE_KEY) or manual download.",
    }
    meta_json.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    return meta


def main() -> None:
    ensure_dirs()
    results = []
    results.append(acquire_uci_refractive_errors())
    results.append(acquire_harvard_dataverse())
    results.append(check_kaggle_myopia_study())
    for item in results:
        print(f"[{item['dataset_key']}] status={item['access_status']}")


if __name__ == "__main__":
    main()
