# Dataset Sources & Acquisition Log

This document records the verification, licensing, and acquisition status of all external research datasets evaluated in Phase 2, plus the integration plan for the project's pilot survey.

---

## 1. Summary Table

| Dataset | Source URL / DOI | License | Access Status | Local Raw Path |
|---|---|---|---|---|
| **Dataset A — UCI Refractive Errors** | https://archive.ics.uci.edu/dataset/568/refractive+errors (`doi:10.24432/C59C8H`) | Not specified in UCI API (archive missing) | **Unavailable** (`HTTP 404` on static zip; `ucimlrepo` raises `DatasetNotFoundError`) | None |
| **Dataset B — Kaggle Myopia Study** | https://www.kaggle.com/datasets/mscgeorges/myopia-study | See Kaggle dataset page (derived from OLSM study) | **Auth Required** (no `~/.kaggle/kaggle.json` or `KAGGLE_USERNAME`/`KAGGLE_KEY` configured) | `datasets/raw/kaggle_myopia_study/` (empty) |
| **Dataset C — Harvard Dataverse (Guan et al., 2019)** | https://doi.org/10.7910/DVN/VRJXIG | **CC0 1.0** (Public Domain Dedication) | **Downloaded & Verified** | `datasets/raw/harvard_dataverse/` |
| **Pilot Survey (Google Form)** | Project-owned Google Form (9 responses) | Project-owned | **Pending User CSV Export** (kept strictly separate) | Not yet imported |

---

## 2. Detailed Source Verification

### Dataset A — UCI Refractive Errors (ID: 568)
- **Original Name:** Refractive errors
- **Source URL:** https://archive.ics.uci.edu/dataset/568/refractive+errors
- **DOI:** `10.24432/C59C8H`
- **Reported Size in UCI Metadata:** 467 instances, 79 features (lifestyle, genetics, medical history, demographics).
- **Acquisition Verification:**
  - UCI API (`https://archive.ics.uci.edu/api/dataset?id=568`) returned `data_url: null`.
  - Static archive (`https://archive.ics.uci.edu/static/public/568/refractive+errors.zip`) returned `HTTP 404 Not Found` (UCI web page displays `Download (0 Bytes)`).
  - `ucimlrepo.fetch_ucirepo(id=568)` raised `DatasetNotFoundError: "Refractive errors" dataset (id=568) exists in the repository, but is not available for import.`
- **Decision:** Marked as **unavailable**. No fabricated or mirror data was substituted.

### Dataset B — Kaggle Myopia Study
- **Original Name:** Myopia Study (`mscgeorges/myopia-study`, subset of the Orinda Longitudinal Study of Myopia / OLSM)
- **Source URL:** https://www.kaggle.com/datasets/mscgeorges/myopia-study
- **Acquisition Verification:**
  - `kaggle` CLI is not installed and no Kaggle credentials (`~/.kaggle/kaggle.json` or `KAGGLE_USERNAME`/`KAGGLE_KEY`) are present.
- **How to Configure Securely (for User):**
  1. Log in to Kaggle → **Account Settings** → **API** → **Create New Token** (downloads `kaggle.json`).
  2. Place the file at `~/.kaggle/kaggle.json` and restrict permissions:
     ```bash
     mkdir -p ~/.kaggle && mv ~/Downloads/kaggle.json ~/.kaggle/ && chmod 600 ~/.kaggle/kaggle.json
     ```
  3. Install `kaggle` in `.venv` and download into `datasets/raw/kaggle_myopia_study/`:
     ```bash
     .venv/bin/pip install kaggle
     .venv/bin/kaggle datasets download -d mscgeorges/myopia-study -p datasets/raw/kaggle_myopia_study --unzip
     ```
  4. Alternatively, download the CSV manually from the Kaggle page and place it in `datasets/raw/kaggle_myopia_study/`.
  5. Re-run `.venv/bin/python python/inspection/inspect_datasets.py`.
- **Never** paste Kaggle API tokens into source code or `.env` files committed to Git.

### Dataset C — Harvard Dataverse (Guan et al., 2019)
- **Original Name:** *Impact of various types of near work and time spent outdoors at different times of day on visual acuity and refractive error among Chinese school-going children*
- **Source URL:** https://doi.org/10.7910/DVN/VRJXIG
- **License:** CC0 1.0 Universal (Public Domain Dedication)
- **Acquisition Method:** Harvard Dataverse REST API (`https://dataverse.harvard.edu/api/datasets/:persistentId/?persistentId=doi:10.7910/DVN/VRJXIG` and `/api/access/datafile/<id>`).
- **Downloaded Raw Files (Preserved Unmodified):**
  - `datasets/raw/harvard_dataverse/SILI_Neil_myopic.tab` (9.2 MB, File ID `3241687`, MD5 `69666e56e570c1759a2d2f6a20336385` in Dataverse metadata)
  - `datasets/raw/harvard_dataverse/SILI_Neil_myopic - for GEE.tab` (17 MB, File ID `3241686`)
- **Metadata Saved:** `datasets/metadata/harvard_dataverse_meta.json`

---

## 3. Pilot Survey Integration Plan (9 Google Form Responses)
- **Status:** Not yet imported (waiting for user-provided CSV export).
- **Separation Policy:**
  - Stored in a dedicated table (`pilot_survey_responses`) and a separate raw file (`datasets/raw/pilot_survey/`), never merged with Harvard Dataverse or any external dataset.
  - Displayed in an **independent Pilot Survey section** on the Research Dashboard with an explicit sample-size disclaimer (`n = 9`, non-representative convenience pilot).
  - Never used for training or evaluating ML models.
