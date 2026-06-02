"""
ML Classification Module (C5) for the AI-Driven Fake News Detection System.

Encapsulates the full model lifecycle — training, evaluation, prediction, and
persistence — behind the ``NewsClassifier`` class.  Supported back-ends:

* **logistic_regression** – ``LogisticRegression`` (default)
* **passive_aggressive** – ``PassiveAggressiveClassifier``
* **naive_bayes** – ``MultinomialNB``
* **random_forest** – ``RandomForestClassifier``

All heavy I/O (CSV loading, model serialisation) uses the paths defined in
``config.py`` so the rest of the application never has to construct file paths.
"""

import json
import logging
import os
from typing import Dict, Iterator, Optional, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression, PassiveAggressiveClassifier
from sklearn.naive_bayes import MultinomialNB
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

from config import MODEL_PATH, VECTORIZER_PATH, METRICS_PATH
from modules.preprocessing import preprocess_text, sanitize_input
from modules.feature_extraction import TFIDFExtractor

logger = logging.getLogger(__name__)

# ─── Supported classifier constructors ───────────────────────────────────────
_CLASSIFIERS = {
    'logistic_regression': lambda: LogisticRegression(C=1.0, max_iter=1000),
    'passive_aggressive': lambda: PassiveAggressiveClassifier(max_iter=1000),
    'naive_bayes': lambda: MultinomialNB(alpha=1.0),
    'random_forest': lambda: RandomForestClassifier(n_estimators=100, random_state=42),
}


class NewsClassifier:
    """End-to-end fake-news classifier with training, prediction & persistence.

    Attributes:
        model: The scikit-learn estimator.
        vectorizer: A fitted :class:`TFIDFExtractor` instance.
        metrics: Evaluation metrics from the last training run.
        model_type: String key identifying the classifier back-end.
    """

    def __init__(self, model_type: str = 'logistic_regression') -> None:
        """Initialise the classifier.

        Args:
            model_type: One of ``'logistic_regression'``,
                ``'passive_aggressive'``, ``'naive_bayes'``, or
                ``'random_forest'``.

        Raises:
            ValueError: If *model_type* is not recognised.
        """
        if model_type not in _CLASSIFIERS:
            raise ValueError(
                f"Unknown model_type '{model_type}'. "
                f"Choose from: {', '.join(_CLASSIFIERS)}."
            )
        self.model_type: str = model_type
        self.model = _CLASSIFIERS[model_type]()
        self.vectorizer: TFIDFExtractor = TFIDFExtractor()
        self.metrics: Dict[str, float] = {}
        logger.info("NewsClassifier initialised with model_type='%s'.", model_type)

    # ── Training ──────────────────────────────────────────────────────────────

    def train(self, dataset_path: str) -> Dict[str, float]:
        """Train the classifier on a CSV dataset and persist all artefacts.

        This is a thin, blocking wrapper around :meth:`train_with_progress`;
        it simply exhausts the progress generator and returns the final
        evaluation metrics. Callers that want live progress updates (e.g. the
        admin dashboard's streaming endpoint) should iterate
        :meth:`train_with_progress` directly.

        Args:
            dataset_path: Absolute path to the CSV file.

        Returns:
            A dict with keys ``accuracy``, ``precision``, ``recall``, ``f1``.
        """
        # Drain the generator; the final ``done`` event carries the metrics.
        for update in self.train_with_progress(dataset_path):
            if update.get('stage') == 'done':
                return update['metrics']
        return self.metrics

    def train_with_progress(self, dataset_path: str) -> Iterator[Dict]:
        """Train the classifier, yielding progress updates as it goes.

        Expected CSV columns: ``title``, ``text``, ``label`` (where *label* is
        ``'REAL'`` or ``'FAKE'``). Optional ``id``/``subject``/``date`` columns
        are ignored.

        Pipeline (each stage emits a progress event):
            1. Load and merge *title* + *text* columns.
            2. Drop rows with NaN in the combined text or label.
            3. Pre-process every document with :func:`preprocess_text`.
            4. 80 / 20 stratified train/test split.
            5. Fit TF-IDF on the training split.
            6. Train the selected classifier.
            7. Evaluate with accuracy, precision, recall, F1.
            8. Save model, vectorizer, and metrics to disk.

        Args:
            dataset_path: Absolute path to the CSV file.

        Yields:
            Dicts of the form ``{'stage', 'percent', 'message'}`` during
            training, and a final ``{'stage': 'done', 'percent': 100,
            'message', 'metrics': {...}}`` once complete.
        """
        logger.info("Starting training from dataset: %s", dataset_path)

        # 1. Load CSV
        yield {'stage': 'load', 'percent': 4, 'message': 'Loading dataset from disk…'}
        df = pd.read_csv(dataset_path)
        logger.info("Loaded dataset with %d rows.", len(df))

        # 2. Combine title + text
        df['combined'] = df['title'].astype(str) + ' ' + df['text'].astype(str)

        # 3. Drop NaN
        df.dropna(subset=['combined', 'label'], inplace=True)
        total = len(df)
        logger.info("Rows after dropping NaN: %d", total)

        if total < 4:
            raise ValueError(
                f"Dataset is too small to train on ({total} usable rows). "
                "Please provide a larger dataset."
            )

        yield {
            'stage': 'preprocess',
            'percent': 8,
            'message': f'Loaded {total:,} articles. Cleaning & tokenizing text…',
        }

        # 4. Preprocess — the slowest stage, so report incremental progress.
        #    Preprocessing spans roughly 8% → 60% of the overall bar.
        logger.info("Preprocessing %d texts …", total)
        processed = []
        report_every = max(1, total // 40)  # ~40 progress ticks
        for i, raw in enumerate(df['combined'].values):
            processed.append(preprocess_text(raw))
            if (i + 1) % report_every == 0 or (i + 1) == total:
                pct = 8 + int(52 * (i + 1) / total)
                yield {
                    'stage': 'preprocess',
                    'percent': pct,
                    'message': f'Preprocessing articles… {i + 1:,}/{total:,}',
                }

        labels = df['label'].values

        # 5. Stratified train/test split, then fit TF-IDF on the training split.
        yield {'stage': 'vectorize', 'percent': 64, 'message': 'Splitting data & extracting TF-IDF features…'}
        X_train, X_test, y_train, y_test = train_test_split(
            processed, labels, test_size=0.2, random_state=42, stratify=labels,
        )

        X_train_tfidf = self.vectorizer.fit_transform(X_train)
        X_test_tfidf = self.vectorizer.transform(X_test)
        yield {
            'stage': 'vectorize',
            'percent': 74,
            'message': f'Vectorized {len(X_train):,} training docs ('
                       f'{len(self.vectorizer.vectorizer.vocabulary_):,} features).',
        }

        # 6. Train
        logger.info("Training %s classifier …", self.model_type)
        yield {'stage': 'train', 'percent': 80, 'message': f'Training {self.model_type} classifier…'}
        self.model.fit(X_train_tfidf, y_train)

        # 7. Evaluate
        yield {'stage': 'evaluate', 'percent': 92, 'message': 'Evaluating on held-out test set…'}
        y_pred = self.model.predict(X_test_tfidf)
        self.metrics = {
            'accuracy': round(accuracy_score(y_test, y_pred), 4),
            'precision': round(precision_score(y_test, y_pred, average='binary', pos_label='FAKE'), 4),
            'recall': round(recall_score(y_test, y_pred, average='binary', pos_label='FAKE'), 4),
            'f1': round(f1_score(y_test, y_pred, average='binary', pos_label='FAKE'), 4),
        }
        logger.info("Evaluation metrics: %s", self.metrics)

        # 8. Save
        yield {'stage': 'save', 'percent': 97, 'message': 'Saving model artefacts to disk…'}
        self.save_model()

        yield {
            'stage': 'done',
            'percent': 100,
            'message': 'Training complete.',
            'metrics': self.metrics,
            'train_size': len(X_train),
            'test_size': len(X_test),
        }

    # ── Prediction ────────────────────────────────────────────────────────────

    def predict(self, text: str) -> Tuple[str, float]:
        """Classify a single piece of text.

        Args:
            text: Raw user-submitted article text.

        Returns:
            A tuple ``(label, confidence)`` where *label* is ``'REAL'`` or
            ``'FAKE'`` and *confidence* is a float in [0, 1].
        """
        # 1. Sanitize
        clean_text = sanitize_input(text)

        # 2. Preprocess
        processed = preprocess_text(clean_text)

        # 3. Transform
        features = self.vectorizer.transform([processed])

        # 4. Predict label
        label = self.model.predict(features)[0]

        # 5. Confidence
        confidence = self._get_confidence(features)

        logger.info("Prediction: label=%s, confidence=%.4f", label, confidence)
        return label, confidence

    def _get_confidence(self, features) -> float:
        """Extract a [0, 1] confidence score from the model.

        ``PassiveAggressiveClassifier`` does not implement ``predict_proba``;
        we fall back to its ``decision_function`` and squash via sigmoid.
        """
        if hasattr(self.model, 'predict_proba'):
            probabilities = self.model.predict_proba(features)[0]
            return float(np.max(probabilities))

        # Fallback for PassiveAggressiveClassifier
        decision = self.model.decision_function(features)[0]
        # Sigmoid squash
        confidence = 1.0 / (1.0 + np.exp(-abs(float(decision))))
        return confidence

    # ── Persistence ───────────────────────────────────────────────────────────

    def save_model(self) -> None:
        """Save the trained model, vectorizer, and metrics to disk."""
        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

        joblib.dump(self.model, MODEL_PATH)
        self.vectorizer.save(VECTORIZER_PATH)

        with open(METRICS_PATH, 'w', encoding='utf-8') as f:
            json.dump(self.metrics, f, indent=2)

        logger.info("Model artefacts saved to %s", os.path.dirname(MODEL_PATH))

    def load_model(self) -> None:
        """Load a previously-trained model, vectorizer, and metrics from disk.

        Logs a warning and returns silently if the expected files do not exist,
        allowing the application to start in an "untrained" state.
        """
        if not os.path.isfile(MODEL_PATH):
            logger.warning("Model file not found at %s — skipping load.", MODEL_PATH)
            return
        if not os.path.isfile(VECTORIZER_PATH):
            logger.warning("Vectorizer file not found at %s — skipping load.", VECTORIZER_PATH)
            return

        self.model = joblib.load(MODEL_PATH)
        self.vectorizer.load(VECTORIZER_PATH)

        if os.path.isfile(METRICS_PATH):
            with open(METRICS_PATH, 'r', encoding='utf-8') as f:
                self.metrics = json.load(f)

        logger.info("Model artefacts loaded successfully.")

    def get_metrics(self) -> Dict[str, float]:
        """Return the latest evaluation metrics.

        Returns:
            A dict with ``accuracy``, ``precision``, ``recall``, ``f1``, or
            an empty dict if the model has not been trained yet.
        """
        return self.metrics
