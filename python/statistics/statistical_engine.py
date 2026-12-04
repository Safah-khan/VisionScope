"""
Statistical Analysis Engine for VisionScope (Phase 5).

Evaluates RQ1-RQ5 strictly against verified processed data, checking assumptions,
reporting sample sizes, missingness, test statistics, p-values, effect sizes,
confidence intervals (where applicable), and limitations.
Never fabricates results or claims causation from observational associations.
"""

import argparse
import json
import math
from pathlib import Path

import numpy as np
import pandas as pd
from scipy import stats

from python.utils.io_helpers import META_DIR, PROCESSED_DIR, utc_now_iso, write_json

DATASET_NAME = "Harvard Dataverse — School-Going Children (Guan et al., 2019)"


def cramers_v(chi2_val: float, n: int, r: int, c: int) -> float:
    denom = n * min(r - 1, c - 1)
    if denom <= 0:
        return 0.0
    return float(math.sqrt(chi2_val / denom))


def compute_chi_square_analysis(
    df: pd.DataFrame,
    rq_id: str,
    rq_title: str,
    predictor_col: str,
    outcome_col: str,
    limitations: list[str],
) -> dict:
    """Run Chi-square test of independence with assumption checks and Cramér's V."""
    sub = df[[predictor_col, outcome_col]].dropna()
    n_total = int(len(df))
    n_used = int(len(sub))
    missing_count = n_total - n_used

    if n_used == 0:
        return {
            "research_question_id": rq_id,
            "research_question": rq_title,
            "status": "insufficient_data",
            "dataset_name": DATASET_NAME,
            "variables_used": [predictor_col, outcome_col],
            "sample_size": 0,
            "missing_value_count": missing_count,
            "statistical_method": "Chi-square test of independence",
            "test_statistic": None,
            "p_value": None,
            "effect_size": None,
            "confidence_interval": None,
            "interpretation": "Insufficient non-missing observations.",
            "limitations": limitations,
            "executed_at_utc": utc_now_iso(),
        }

    ct = pd.crosstab(sub[predictor_col], sub[outcome_col])
    chi2_val, p_val, dof, expected = stats.chi2_contingency(ct)
    min_expected = float(np.min(expected))
    v = cramers_v(float(chi2_val), n_used, ct.shape[0], ct.shape[1])

    # Group outcome rates
    rates = {}
    for idx, row in ct.iterrows():
        row_total = int(row.sum())
        pos = int(row.get(1.0, row.get(1, 0)))
        rates[str(idx)] = {
            "n": row_total,
            "positive_count": pos,
            "positive_pct": round((pos / row_total) * 100, 2) if row_total > 0 else 0.0,
        }

    # Odds ratio + 95% CI when 2x2 or comparing extreme levels (lowest vs highest)
    ci_info = None
    if ct.shape == (2, 2):
        a = float(ct.iloc[1, 1])
        b = float(ct.iloc[1, 0])
        c = float(ct.iloc[0, 1])
        d = float(ct.iloc[0, 0])
        if min(a, b, c, d) > 0:
            or_val = (a * d) / (b * c)
            se_log_or = math.sqrt(1 / a + 1 / b + 1 / c + 1 / d)
            ci_low = math.exp(math.log(or_val) - 1.96 * se_log_or)
            ci_high = math.exp(math.log(or_val) + 1.96 * se_log_or)
            ci_info = {
                "metric": "Odds Ratio (2x2)",
                "estimate": round(or_val, 4),
                "ci_95_low": round(ci_low, 4),
                "ci_95_high": round(ci_high, 4),
            }

    assumption_ok = min_expected >= 5.0
    sig_label = "statistically significant association (p < 0.05)" if p_val < 0.05 else "no statistically significant association (p >= 0.05)"

    return {
        "research_question_id": rq_id,
        "research_question": rq_title,
        "status": "supported",
        "dataset_name": DATASET_NAME,
        "variables_used": [predictor_col, outcome_col],
        "sample_size": n_used,
        "missing_value_count": missing_count,
        "statistical_method": "Chi-square test of independence (Pearson) + Cramér's V",
        "assumption_check": {
            "min_expected_cell_count": round(min_expected, 2),
            "assumption_met_ge_5": assumption_ok,
        },
        "test_statistic": round(float(chi2_val), 4),
        "degrees_of_freedom": int(dof),
        "p_value": float(f"{p_val:.6e}") if p_val < 0.0001 else round(float(p_val), 6),
        "effect_size": {"metric": "Cramér's V", "value": round(v, 4)},
        "confidence_interval": ci_info,
        "group_rates": rates,
        "interpretation": f"Observed {sig_label} between {predictor_col} and {outcome_col} (Cramér's V = {v:.4f}, n = {n_used}). Observational association only; does not establish causation.",
        "limitations": limitations,
        "executed_at_utc": utc_now_iso(),
    }


def compute_spearman_analysis(
    df: pd.DataFrame,
    rq_id: str,
    rq_title: str,
    x_col: str,
    y_col: str,
    limitations: list[str],
) -> dict:
    """Run Spearman rank correlation on numeric/ordinal variables."""
    sub = df[[x_col, y_col]].dropna()
    n_total = int(len(df))
    n_used = int(len(sub))
    missing_count = n_total - n_used

    rho, p_val = stats.spearmanr(sub[x_col], sub[y_col])
    return {
        "research_question_id": rq_id,
        "research_question": rq_title,
        "status": "supported",
        "dataset_name": DATASET_NAME,
        "variables_used": [x_col, y_col],
        "sample_size": n_used,
        "missing_value_count": missing_count,
        "statistical_method": "Spearman rank-order correlation",
        "test_statistic": round(float(rho), 4),
        "p_value": float(f"{p_val:.6e}") if p_val < 0.0001 else round(float(p_val), 6),
        "effect_size": {"metric": "Spearman rho", "value": round(float(rho), 4)},
        "confidence_interval": None,
        "interpretation": f"Spearman rho = {rho:.4f} (n = {n_used}) between {x_col} and {y_col}. Non-causal observational correlation.",
        "limitations": limitations,
        "executed_at_utc": utc_now_iso(),
    }


def build_dashboard_distributions(df: pd.DataFrame) -> dict:
    """Compute verified distributions for Chart.js dashboard rendering."""
    n_total = int(len(df))

    age_order = ["<=9", "10", "11", ">=12"]
    age_vc = df["age_band"].value_counts(dropna=False).to_dict()
    age_dist = {k: int(age_vc.get(k, 0)) for k in age_order}
    age_dist["Missing"] = int(df["age_band"].isna().sum())

    ruva_se_vc = df["ruva_se"].value_counts().to_dict()
    ruva_vc = df["ruva"].value_counts().to_dict()

    outdoor_labels = {"0.0": "None (0)", "1.0": "Moderate (1)", "2.0": "Higher (2)"}
    outdoor_dist = {}
    for k, label in outdoor_labels.items():
        outdoor_dist[label] = int((df["outdoora"] == float(k)).sum())

    # Outcome rate by outdoor level
    outdoor_ruva_se_rate = {}
    for k, label in outdoor_labels.items():
        sub = df[df["outdoora"] == float(k)]
        outdoor_ruva_se_rate[label] = round(float(sub["ruva_se"].mean() * 100), 2) if len(sub) else 0.0

    # Missingness overview for key variables
    key_cols = ["age", "wealthgroup", "n_outdoor", "a_outdoor", "se1", "se2", "ruva_se", "logmarm"]
    missing_overview = {
        c: round(float(df[c].isna().mean() * 100), 2) for c in key_cols if c in df.columns
    }

    return {
        "dataset_name": DATASET_NAME,
        "sample_size": n_total,
        "age_band_distribution": age_dist,
        "ruva_se_distribution": {
            "Normal VA / No RUVA+SE (0)": int(ruva_se_vc.get(0.0, 0)),
            "Reduced VA + Refractive Indicator (1)": int(ruva_se_vc.get(1.0, 0)),
        },
        "ruva_distribution": {
            "Passed Screening (0)": int(ruva_vc.get(0.0, 0)),
            "Reduced Uncorrected VA (1)": int(ruva_vc.get(1.0, 0)),
        },
        "outdoor_level_distribution": outdoor_dist,
        "ruva_se_rate_by_outdoor_pct": outdoor_ruva_se_rate,
        "missingness_pct_by_column": missing_overview,
    }


def run_statistical_engine(
    processed_csv: Path = PROCESSED_DIR / "harvard_dataverse_clean.csv",
    output_json: Path = META_DIR / "statistical_results.json",
) -> dict:
    if not processed_csv.exists():
        raise FileNotFoundError(f"Processed dataset not found: {processed_csv}. Run preprocessing first.")

    df = pd.read_csv(processed_csv, low_memory=False)

    results = []

    # RQ1: Screen time vs eye strain (UNSUPPORTED in Harvard Dataverse)
    results.append(
        {
            "research_question_id": "RQ1",
            "research_question": "Is screen time associated with reported eye strain?",
            "status": "unsupported",
            "dataset_name": DATASET_NAME,
            "variables_used": [],
            "sample_size": 0,
            "missing_value_count": None,
            "statistical_method": None,
            "test_statistic": None,
            "p_value": None,
            "effect_size": None,
            "confidence_interval": None,
            "interpretation": "Unsupported by Harvard Dataverse: the dataset records screen exposure (computer, phone, TV) but contains no eye-strain symptom variable. Evaluated separately via the Phase 4 Research Survey.",
            "limitations": ["No eye-strain variable in SILI_Neil_myopic.tab."],
            "executed_at_utc": utc_now_iso(),
        }
    )

    # RQ2: Outdoor activity vs myopia-related outcomes
    results.append(
        compute_chi_square_analysis(
            df,
            rq_id="RQ2",
            rq_title="Is outdoor activity associated with myopia-related outcomes (ruva_se)?",
            predictor_col="outdoora",
            outcome_col="ruva_se",
            limitations=[
                "Cross-sectional observational data; cannot establish causality.",
                "ruva_se is a visual-acuity + refractive screening proxy; cycloplegic SE1/SE2 is missing in 76.63% of rows.",
                "Sample restricted to Grade 4-5 children in rural/northwest China.",
            ],
        )
    )

    # RQ3: Family history vs myopia-related outcomes (UNSUPPORTED)
    results.append(
        {
            "research_question_id": "RQ3",
            "research_question": "Is family history associated with myopia-related outcomes?",
            "status": "unsupported",
            "dataset_name": DATASET_NAME,
            "variables_used": [],
            "sample_size": 0,
            "missing_value_count": None,
            "statistical_method": None,
            "test_statistic": None,
            "p_value": None,
            "effect_size": None,
            "confidence_interval": None,
            "interpretation": "Unsupported by Harvard Dataverse: dadedu and momedu measure parental education, not parental myopia. Requires Kaggle Myopia Study (pending auth) or Research Survey responses.",
            "limitations": ["No parental myopia history column in SILI_Neil_myopic.tab."],
            "executed_at_utc": utc_now_iso(),
        }
    )

    # RQ4: Age-group vision patterns (partially supported within child cohort)
    rq4 = compute_chi_square_analysis(
        df,
        rq_id="RQ4",
        rq_title="Do vision-related patterns (ruva_se) differ across child age groups?",
        predictor_col="age_band",
        outcome_col="ruva_se",
        limitations=[
            "Partially supported: 93.6% of participants are aged 9-12 (Grades 4-5); adult and elderly groups are absent.",
            "Observational cross-sectional design.",
        ],
    )
    rq4["status"] = "partially_supported"
    results.append(rq4)

    results.append(
        compute_spearman_analysis(
            df,
            rq_id="RQ4b",
            rq_title="Is age correlated with mean LogMAR visual acuity (logmarm) in the child cohort?",
            x_col="age",
            y_col="logmarm",
            limitations=["Restricted to school-going children aged 7-18 (mostly 9-12)."],
        )
    )

    # RQ5: Near-work habits vs vision-related outcomes
    for col, label in [
        ("studya", "after-school study (studya)"),
        ("phonea", "smartphone use (phonea)"),
        ("computera", "computer use (computera)"),
    ]:
        results.append(
            compute_chi_square_analysis(
                df,
                rq_id=f"RQ5_{col}",
                rq_title=f"Is {label} associated with myopia-related outcome (ruva_se)?",
                predictor_col=col,
                outcome_col="ruva_se",
                limitations=[
                    "Self-reported 3-level categorical exposure (0/1/2) rather than continuous hours.",
                    "Cross-sectional observational design; association does not prove causation.",
                ],
            )
        )

    payload = {
        "generated_at_utc": utc_now_iso(),
        "dataset_key": "harvard_dataverse_sili",
        "dataset_name": DATASET_NAME,
        "sample_size": int(len(df)),
        "research_questions": results,
        "distributions": build_dashboard_distributions(df),
    }

    write_json(output_json, payload)
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="VisionScope Statistical Analysis Engine")
    parser.add_argument("--json", action="store_true", help="Print JSON summary to stdout")
    args = parser.parse_args()

    out = run_statistical_engine()
    if args.json:
        print(json.dumps(out))
    else:
        print(f"[STATS] Evaluated {len(out['research_questions'])} analyses on n={out['sample_size']}")


if __name__ == "__main__":
    main()
