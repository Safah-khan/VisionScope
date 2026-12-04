"""
Generate static Matplotlib research figures from verified processed data.
Saved to datasets/processed/figures/ (non-GUI Agg backend).
"""

from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd

from python.utils.io_helpers import PROCESSED_DIR


def generate_figures(
    processed_csv: Path = PROCESSED_DIR / "harvard_dataverse_clean.csv",
    fig_dir: Path = PROCESSED_DIR / "figures",
) -> list[str]:
    if not processed_csv.exists():
        raise FileNotFoundError(f"Processed CSV not found: {processed_csv}")

    fig_dir.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(processed_csv, low_memory=False)
    generated = []

    # 1. Age-band distribution
    order = ["<=9", "10", "11", ">=12"]
    counts = [int((df["age_band"] == k).sum()) for k in order]
    fig, ax = plt.subplots(figsize=(6.5, 4))
    ax.bar(order, counts, color="#1E3A5F", edgecolor="#0F172A", linewidth=0.6)
    ax.set_title("Age-Band Distribution (Harvard Dataverse, n = 19,916)")
    ax.set_xlabel("Age Band (Years)")
    ax.set_ylabel("Number of Students")
    fig.tight_layout()
    p1 = fig_dir / "age_band_distribution.png"
    fig.savefig(p1, dpi=150)
    plt.close(fig)
    generated.append(str(p1))

    # 2. RUVA+SE prevalence by outdoor activity level
    labels = ["None (0)", "Moderate (1)", "Higher (2)"]
    rates = [
        round(float(df[df["outdoora"] == float(k)]["ruva_se"].mean() * 100), 2)
        for k in ["0.0", "1.0", "2.0"]
    ]
    fig, ax = plt.subplots(figsize=(6.5, 4))
    ax.bar(labels, rates, color="#2563EB", edgecolor="#0F172A", linewidth=0.6)
    ax.set_title("Reduced VA + SE Rate by Outdoor Activity Level (n = 19,934)")
    ax.set_xlabel("Outdoor Activity Level (outdoorA)")
    ax.set_ylabel("Prevalence (%)")
    fig.tight_layout()
    p2 = fig_dir / "ruva_se_by_outdoor.png"
    fig.savefig(p2, dpi=150)
    plt.close(fig)
    generated.append(str(p2))

    return generated


if __name__ == "__main__":
    files = generate_figures()
    print(f"[FIGURES] Generated {len(files)} PNGs")
