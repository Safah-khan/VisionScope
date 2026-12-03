# Machine Learning Feasibility Assessment

This assessment evaluates the four candidate ML algorithms strictly against the **actual verified dataset** (`datasets/raw/harvard_dataverse/SILI_Neil_myopic.tab`, `n = 19,934` students). No models have been trained yet, and no performance metrics are fabricated.

---

## 1. Target Variable & Data Leakage Analysis

### Candidate Target Variables in `SILI_Neil_myopic.tab`
1. **`ruva_se`** (`0` = 16,327 [81.91%], `1` = 3,607 [18.09%], 0% missing): Reduced visual acuity with refractive error indicator. Moderately imbalanced (~18% positive), clinically meaningful proxy.
2. **`ruva` / `failscreening`** (`0` = 14,995 [75.22%], `1` = 4,939 [24.78%], 0% missing): Reduced uncorrected visual acuity / screening failure. Well-populated (~25% positive).
3. **`SE1` / `SE2`:** **Not recommended** as primary ML target due to **76.63% missingness** and selection bias (only measured for a subset).

### Critical Data Leakage Risks to Prevent
- **Outcome-derived columns MUST be excluded from features:** `logmar1`, `logmar2`, `logmarL`, `logmarR`, `logmarM`, `vaL`, `vaR`, `vaM`, `nlogmar`, `ruva`, `failscreening`, `ruva_se`, `SE1`, `SE2`, `elogmar*`, `eva*`, `cva*`, `missingse`, `notmissingse`. Including visual acuity measurements to predict `ruva` or `ruva_se` would be 100% target leakage.
- **Eye-level file (`SILI_Neil_myopic - for GEE.tab`) MUST NOT be used with random train/test splits:** Each student has 2 rows (`eye=1, 2`), so random splitting leaks student-level features across train and test. Use the student-level file (`SILI_Neil_myopic.tab`) or `GroupKFold(groups=studentid)`.
- **School-level clustering (`schid`):** Students are nested in `252` schools; stratified or grouped CV should be considered when evaluating generalization.

---

## 2. Algorithm-by-Algorithm Feasibility

| Algorithm | Feasible? | Recommended Role | Key Rationale |
|---|---|---|---|
| **Logistic Regression** | **Yes** | Primary interpretable baseline | `n = 19,934` is large enough; produces interpretable odds-ratio coefficients for lifestyle/demographic factors (`age`, `male`, `grade`, `outdoor*`, `study*`, `phone*`, `computer*`, `tv*`, `wealthgroup`, `bboarding`). |
| **Decision Tree** | **Yes** | Secondary interpretable model | Captures non-linear interactions (e.g., `age × outdoor × study`) with transparent rules; must constrain `max_depth` to avoid overfitting on categorical features. |
| **Random Forest** | **Yes** | Non-linear ensemble comparison | Handles mixed binary/ordinal lifestyle features and missing-value-imputed covariates well; compare against Logistic Regression and a `DummyClassifier` majority-class baseline. |
| **K-Means Clustering** | **Yes (Exploratory)** | Unsupervised lifestyle profiling | Useful for discovering student lifestyle profiles (e.g., high screen/low outdoor vs. high outdoor/low screen) using standardized behavioral features *without* outcome labels, then comparing `ruva`/`ruva_se` rates across clusters. |

---

## 3. Recommended Experimental Design (Phase 8)

- **Tasks:**
  1. **Binary Classification** predicting `ruva_se` (and/or `ruva`) from **strictly pre-screening demographic + behavioral features** (`age`, `male`, `grade`, `bboarding`, `dadedu`, `momedu`, `pamigrant`, `wealthgroup`, `gansu`, `computerA`, `phoneA`, `tvA`, `studyA`, `outdoorA`, `b_outdoor`, `n_outdoor`, `a_outdoor`).
  2. **Exploratory Clustering (K-Means)** on behavioral features only (`k = 2..6` evaluated via silhouette score) to profile lifestyle patterns.
- **Baseline:** `DummyClassifier(strategy="most_frequent")` and `DummyClassifier(strategy="stratified")`.
- **Validation:** Stratified 5-fold cross-validation (`StratifiedKFold(n_splits=5, shuffle=True, random_state=42)`) + held-out 80/20 stratified test split (`random_state=42`), using `class_weight="balanced"` where appropriate for the 82/18 class split.
- **Metrics:** Accuracy, Precision, Recall, F1-score, ROC-AUC, and Confusion Matrix (never accuracy alone due to class imbalance).
- **Research Value & Honest Framing:**
  - Because `ruva` / `ruva_se` are predicted solely from coarse self-reported lifestyle and demographic variables (without clinical ocular biometry like axial length), predictive power is expected to be **modest**.
  - Results must be presented as **exploratory observational research**, never as a clinical screening or diagnostic tool.
