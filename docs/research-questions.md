# Research Questions Validation

This document evaluates each proposed research question against the **actual verified datasets** currently available (`Harvard Dataverse — SILI_Neil_myopic.tab`), and notes where pending datasets (Kaggle Myopia Study) or the live Research Survey are required.

---

## Summary Matrix

| # | Research Question | Supported by Harvard Dataverse? | Status |
|---|---|---|---|
| **RQ1** | Is screen time associated with reported eye strain? | **Unsupported** (no eye-strain variable) | Requires Research Survey (Module 4) |
| **RQ2** | Is outdoor activity associated with myopia? | **Partially Supported** (reduced VA / screening failure `ruva`, `ruva_se`; `SE1`/`SE2` only for `n=4,659` subset) | Feasible on `SILI_Neil_myopic.tab` (`n=19,934`) |
| **RQ3** | Is family history associated with myopia? | **Unsupported** (only `dadedu`/`momedu`, no parental myopia) | Requires Kaggle Myopia Study (`MOMMY`/`DADMY`) or Research Survey |
| **RQ4** | Do vision-condition patterns differ across age groups? | **Partially Supported** (narrow child age range `7–18`, 93.6% aged `9–12`) | Feasible within `9–12` age band; adult/elderly groups require Research Survey |
| **RQ5** | Are near-work habits associated with vision-related outcomes? | **Supported** (`study*`, `computer*`, `phone*`, `tv*` vs `ruva`, `ruva_se`, `logmarM`) | Feasible on `SILI_Neil_myopic.tab` (`n=19,934`) |

---

## Detailed Question-by-Question Assessment

### RQ1: Is screen time associated with reported eye strain?
- **Required Variables:** Screen-time duration/frequency + self-reported eye strain (e.g., ocular fatigue, dryness, headache).
- **Dataset Coverage:**
  - *Harvard Dataverse:* Contains screen-use indicators (`computerD`, `phoneD`, `tvD`, `computerA`, `phoneA`, `tvA`), **but contains no eye-strain variable**.
  - **Status:** **Unsupported by Harvard Dataverse.**
- **Resolution Path:** Supported via the platform's own **Research Survey (Module 4)** (and Pilot Survey, though `n=9` is too small for inference).

### RQ2: Is outdoor activity associated with myopia?
- **Required Variables:** Outdoor activity duration/timing + myopia or visual-acuity proxy.
- **Dataset Coverage:** *Harvard Dataverse (`SILI_Neil_myopic.tab`)*:
  - Predictors: `outdoorD`, `outdoor`, `outdoorA`, `b_outdoor`, `n_outdoor`, `a_outdoor` (0%–4.31% missing).
  - Outcomes: `ruva` / `failscreening` (`n=19,934`, 0% missing), `ruva_se` (`n=19,934`, 0% missing), `logmarM` (`n=19,934`, 0% missing).
- **Sample Size:** `19,934` students (`19,074` complete cases for `a_outdoor`).
- **Missing-Data Concerns:** `SE1`/`SE2` are missing for `76.63%` of students (measured selectively), so `ruva_se` and `ruva` are more complete outcomes than raw `SE1`/`SE2`.
- **Suitable Statistical Methods:** Chi-square test of independence, odds ratios, Mann-Whitney U / Kruskal-Wallis test on `logmarM`, and multivariable logistic regression adjusting for `age`, `male`, `grade`, and `wealthgroup`.
- **Limitations:** Cross-sectional observational design (cannot prove causality); rural/northwest Chinese Grade 4–5 sample limits generalizability; `ruva` is a visual-acuity screening proxy rather than cycloplegic refraction for all students.

### RQ3: Is family history associated with myopia?
- **Required Variables:** Parental or sibling history of myopia/refractive error + participant myopia status.
- **Dataset Coverage:**
  - *Harvard Dataverse:* **Unsupported** (`dadedu` and `momedu` measure parental *education*, not parental *myopia*).
  - *Kaggle Myopia Study (pending auth):* Expected to contain `MOMMY`, `DADMY`, and `MYOPIC` once downloaded.
- **Resolution Path:** Mark as **currently unsupported** until Kaggle Myopia Study is acquired or sufficient Research Survey responses are collected.

### RQ4: Do vision-condition patterns differ across age groups?
- **Required Variables:** Participant age (spanning multiple age brackets) + vision condition / visual acuity outcome.
- **Dataset Coverage:** *Harvard Dataverse (`SILI_Neil_myopic.tab`)*:
  - `age` (`n=19,916`, 0.09% missing) vs `ruva`, `ruva_se`, `logmarM`.
- **Missing-Data Concerns:** Negligible (`0.09%` missing on `age`).
- **Suitable Statistical Methods:** Chi-square test across age groups (`<=9`, `10`, `11`, `>=12`), Spearman correlation / Kruskal-Wallis test on `logmarM` by age.
- **Limitations:** Sample is restricted to school children (93.6% aged `9–12`). It cannot answer questions about presbyopia or adult/elderly vision patterns.

### RQ5: Are near-work habits associated with vision-related outcomes?
- **Required Variables:** Near-work indicators (studying, reading, smartphone, computer, TV) + visual acuity / myopia proxy.
- **Dataset Coverage:** *Harvard Dataverse (`SILI_Neil_myopic.tab`)*:
  - Predictors: `studyD`, `study`, `studyA`, `phoneD`, `phone`, `phoneA`, `computerD`, `computer`, `computerA`, `tvD`, `tv`, `tvA` (0% missing).
  - Outcomes: `ruva`, `ruva_se`, `logmarM` (`n=19,934`, 0% missing).
- **Sample Size:** `19,934` students.
- **Suitable Statistical Methods:** Chi-square tests, Cramér's V, Spearman rank correlation, and multivariable logistic regression.
- **Limitations:** Self-reported categorical near-work indicators (0/1/2) rather than exact continuous hours; cross-sectional design (association only, not causation).
