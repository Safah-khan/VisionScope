"""Unit tests for Phase 5 preprocessing and statistical analysis (synthetic fixtures only)."""

import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np
import pandas as pd

ROOT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT_DIR))

from python.preprocessing.clean_harvard_dataverse import (  # noqa: E402
    EXPECTED_COLUMNS,
    clean_harvard_dataframe,
)
from python.preprocessing.pilot_survey_pipeline import inspect_pilot_survey  # noqa: E402
from python.statistics.statistical_engine import (  # noqa: E402
    compute_chi_square_analysis,
    compute_spearman_analysis,
)


class TestPhase5PreprocessingAndStats(unittest.TestCase):
    def _make_synthetic_raw_df(self) -> pd.DataFrame:
        # Synthetic test fixture clearly isolated from research datasets
        data = {col: [1.0, 2.0, 1.0, 2.0] for col in EXPECTED_COLUMNS}
        data["studentid"] = [101, 102, 103, 104]
        data["age"] = [9.0, 10.0, 11.0, np.nan]
        data["SE1"] = [-1.5, 99.875, -2.0, np.nan]
        data["ruva_se"] = [0.0, 1.0, 0.0, 1.0]
        data["outdoorA"] = [0.0, 1.0, 2.0, 1.0]
        return pd.DataFrame(data)

    def test_missing_column_detection(self):
        df = self._make_synthetic_raw_df().drop(columns=["ruva_se"])
        with self.assertRaises(ValueError):
            clean_harvard_dataframe(df)

    def test_cleaning_preserves_missing_and_flags_outliers(self):
        df_raw = self._make_synthetic_raw_df()
        # Add duplicate row
        df_raw = pd.concat([df_raw, df_raw.iloc[[0]]], ignore_index=True)

        df_clean, report = clean_harvard_dataframe(df_raw)
        self.assertEqual(report["original_rows"], 5)
        self.assertEqual(report["processed_rows"], 5)
        self.assertEqual(report["removed_rows"], 0)
        self.assertEqual(report["duplicate_rows_detected"], 1)
        self.assertEqual(report["se_outliers_flagged"], 1)
        # Missing age preserved as NaN (not filled)
        self.assertEqual(int(df_clean["age"].isna().sum()), 1)

    def test_chi_square_known_fixture(self):
        # Known 2x2 contingency table: [[20, 5], [5, 20]] -> strong association
        df = pd.DataFrame(
            {
                "exposure": [0] * 25 + [1] * 25,
                "outcome": [0] * 20 + [1] * 5 + [0] * 5 + [1] * 20,
            }
        )
        res = compute_chi_square_analysis(df, "TEST_RQ", "Synthetic test", "exposure", "outcome", [])
        self.assertEqual(res["sample_size"], 50)
        self.assertTrue(res["assumption_check"]["assumption_met_ge_5"])
        self.assertAlmostEqual(res["test_statistic"], 15.68, places=2)
        self.assertLess(res["p_value"], 0.001)
        self.assertIsNotNone(res["confidence_interval"])

    def test_spearman_known_monotonic_fixture(self):
        df = pd.DataFrame({"x": [1, 2, 3, 4, 5], "y": [2, 4, 6, 8, 10]})
        res = compute_spearman_analysis(df, "TEST_SP", "Synthetic Spearman", "x", "y", [])
        self.assertEqual(res["sample_size"], 5)
        self.assertAlmostEqual(res["test_statistic"], 1.0, places=4)

    def test_pilot_survey_missing_input_does_not_fabricate(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            res = inspect_pilot_survey(
                pilot_dir=tmp_path / "pilot",
                report_path=tmp_path / "pilot_status.json",
            )
            self.assertEqual(res["status"], "missing_input")
            self.assertEqual(res["sample_size"], 0)
            self.assertFalse(res["is_representative"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
