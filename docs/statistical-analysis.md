# Statistical Analysis Methodology (`python/statistics/statistical_engine.py`)

## Methods & Assumption Checks
1. **Chi-Square Test of Independence (`scipy.stats.chi2_contingency`):**
   - Used for categorical lifestyle/age-band predictors (`outdoora`, `age_band`, `studya`, `phonea`, `computera`) vs. binary visual acuity + refractive indicator (`ruva_se`).
   - Checks minimum expected cell count `>= 5.0`.
   - Reports **Cramér's V** effect size alongside `chi2`, degrees of freedom, and `p`-value.
2. **Spearman Rank-Order Correlation (`scipy.stats.spearmanr`):**
   - Used for ordinal/numeric `age` vs. continuous `logmarm` (`n = 19,916`).
3. **Unsupported Questions:**
   - **RQ1** (screen time vs. eye strain) and **RQ3** (family history vs. myopia) are explicitly marked `unsupported` on Harvard Dataverse because the required variables do not exist in `SILI_Neil_myopic.tab`.
