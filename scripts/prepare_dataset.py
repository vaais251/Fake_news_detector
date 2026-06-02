"""
Dataset preparation helper for the AI-Driven Fake News Detection System.

The application trains on a single CSV with ``title``, ``text``, and ``label``
columns (``label`` ∈ {``REAL``, ``FAKE``}). The most widely-used real-world
Kaggle corpus — Clément Bisaillon's *"Fake and Real News Dataset"* — instead
ships as **two** unlabeled files:

    https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset

    • Fake.csv  →  ~23,500 fabricated articles
    • True.csv  →  ~21,400 genuine articles

This script merges those two files into the labelled ``data/dataset.csv`` that
the trainer expects. It:

    1. Tags every row in ``True.csv`` as ``REAL`` and ``Fake.csv`` as ``FAKE``.
    2. (Optionally) strips the tell-tale ``CITY (Reuters) -`` dateline that
       prefixes nearly every genuine article. That prefix is a *source leak*:
       a model can hit ~100% accuracy just by detecting the word "Reuters",
       which inflates scores without learning anything about misinformation.
       Removing it forces the model to learn real linguistic signal.
    3. (Optionally) balances and sub-samples the classes so training stays
       fast enough to demo live, while keeping a 50/50 class split.
    4. Shuffles and writes the result to ``data/dataset.csv``.

Usage (from the project root)::

    # 1. Download the dataset from the Kaggle link above and unzip it.
    # 2. Drop Fake.csv and True.csv into the data/ folder.
    # 3. Run:
    uv run python scripts/prepare_dataset.py

    # Use the full corpus instead of the default balanced sample:
    uv run python scripts/prepare_dataset.py --max-per-class 0

    # Keep the raw Reuters dateline (not recommended):
    uv run python scripts/prepare_dataset.py --keep-bias
"""

import argparse
import os
import re
import sys

import pandas as pd

# Resolve paths relative to the project root so the script works from anywhere.
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
DATA_DIR = os.path.join(PROJECT_ROOT, 'data')

DEFAULT_FAKE = os.path.join(DATA_DIR, 'Fake.csv')
DEFAULT_TRUE = os.path.join(DATA_DIR, 'True.csv')
DEFAULT_OUT = os.path.join(DATA_DIR, 'dataset.csv')

# Matches a leading "WASHINGTON (Reuters) - " style dateline.
_REUTERS_DATELINE = re.compile(r'^[A-Z][A-Za-z\s.,/-]*\(Reuters\)\s*-\s*')


def _load(path: str, label: str) -> pd.DataFrame:
    """Load one of the Kaggle CSVs and attach the given label."""
    if not os.path.isfile(path):
        sys.exit(
            f"ERROR: could not find '{path}'.\n"
            "Download the dataset from\n"
            "  https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset\n"
            "and place Fake.csv and True.csv inside the data/ folder."
        )
    df = pd.read_csv(path)
    missing = {'title', 'text'} - set(df.columns)
    if missing:
        sys.exit(f"ERROR: '{path}' is missing required column(s): {', '.join(missing)}")
    df = df[['title', 'text']].copy()
    df['label'] = label
    print(f"  • Loaded {len(df):,} rows from {os.path.basename(path)}  →  {label}")
    return df


def _strip_dateline(text: str) -> str:
    """Remove the leading 'CITY (Reuters) - ' source leak from real articles."""
    if not isinstance(text, str):
        return text
    return _REUTERS_DATELINE.sub('', text, count=1)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__,
                                     formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--fake', default=DEFAULT_FAKE, help='Path to Fake.csv')
    parser.add_argument('--true', default=DEFAULT_TRUE, help='Path to True.csv')
    parser.add_argument('--out', default=DEFAULT_OUT, help='Output CSV path')
    parser.add_argument(
        '--max-per-class', type=int, default=5000,
        help='Max rows to keep per class for a balanced sample (0 = keep everything). '
             'Default 5000 keeps training fast for live demos.',
    )
    parser.add_argument(
        '--keep-bias', action='store_true',
        help="Keep the raw 'CITY (Reuters) -' dateline on real articles "
             "(NOT recommended — it lets the model cheat).",
    )
    parser.add_argument('--seed', type=int, default=42, help='Random seed for sampling/shuffle')
    args = parser.parse_args()

    print("Loading source files…")
    fake_df = _load(args.fake, 'FAKE')
    true_df = _load(args.true, 'REAL')

    if not args.keep_bias:
        print("Stripping '(Reuters)' datelines from real articles (use --keep-bias to skip)…")
        true_df['text'] = true_df['text'].apply(_strip_dateline)

    # Drop empty/NaN rows up front.
    frames = []
    for df in (fake_df, true_df):
        df = df.dropna(subset=['title', 'text'])
        df = df[df['text'].astype(str).str.strip() != '']
        frames.append(df)
    fake_df, true_df = frames

    # Balanced sub-sample.
    if args.max_per_class and args.max_per_class > 0:
        n = min(args.max_per_class, len(fake_df), len(true_df))
        print(f"Sampling {n:,} rows per class (use --max-per-class 0 for the full corpus)…")
        fake_df = fake_df.sample(n=n, random_state=args.seed)
        true_df = true_df.sample(n=n, random_state=args.seed)

    combined = pd.concat([fake_df, true_df], ignore_index=True)
    combined = combined.sample(frac=1.0, random_state=args.seed).reset_index(drop=True)
    combined.insert(0, 'id', range(1, len(combined) + 1))

    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    combined.to_csv(args.out, index=False)

    real_count = int((combined['label'] == 'REAL').sum())
    fake_count = int((combined['label'] == 'FAKE').sum())
    print("\nDone! ✅")
    print(f"  Wrote {len(combined):,} rows to {args.out}")
    print(f"  REAL: {real_count:,}   FAKE: {fake_count:,}")
    print("\nNext: start the app, open the Admin Dashboard, and click 'Retrain Model'.")


if __name__ == '__main__':
    main()
