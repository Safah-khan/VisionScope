"""Tests for Phase 2 dataset inspection script and metadata outputs."""

import json
import sys
import unittest
from pathlib import Path

import pandas as pd

ROOT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT_DIR / "python" / "inspection"))

from inspect_datasets import inspect_dataframe  # noqa: E402


class TestDatasetInspection(unittest.TestCase):
    def test_inspect_dataframe_metrics(self):
        df = pd.DataFrame(
            {
                "age": [10.0, 11.0, None, 12.0],
                "ruva": [0, 1, 0, 0],
            }
        )
        # Add an exact duplicate row
        df = pd.concat([df, df.iloc[[0]]], ignore_index=True)
        report = inspect_dataframe(df, "unit_test", ROOT_DIR / "unit_test.csv")

        self.assertEqual(report["rows"], 5)
        self.assertEqual(report["columns"], 2)
        self.assertEqual(report["duplicate_rows"], 1)
        self.assertEqual(report["total_missing_cells"], 1)

        age_col = next(c for c in report["columns_detail"] if c["name"] == "age")
        self.assertEqual(age_col["missing_count"], 1)
        self.assertEqual(age_col["numeric_stats"]["min"], 10.0)
        self.assertEqual(age_col["numeric_stats"]["max"], 12.0)

    def test_inspection_summary_json_exists_and_valid(self):
        summary_path = ROOT_DIR / "datasets" / "metadata" / "inspection_summary.json"
        self.assertTrue(summary_path.exists(), "inspection_summary.json must exist")
        data = json.loads(summary_path.read_text(encoding="utf-8"))
        self.assertGreaterEqual(data["datasets_inspected"], 2)
        files = {item["file"]: item for item in data["inspections"]}
        student_file = "datasets/raw/harvard_dataverse/SILI_Neil_myopic.tab"
        self.assertIn(student_file, files)
        self.assertEqual(files[student_file]["rows"], 19934)
        self.assertEqual(files[student_file]["columns"], 78)


if __name__ == "__main__":
    unittest.main(verbosity=2)
