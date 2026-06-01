"""
Feature Extraction Module (C4) for the AI-Driven Fake News Detection System.

Wraps scikit-learn's ``TfidfVectorizer`` in a convenience class that
standardises hyper-parameters, and adds ``save`` / ``load`` persistence via
joblib so the fitted vectorizer can be reused across application restarts.
"""

import logging
from typing import Iterable

import joblib
from scipy.sparse import spmatrix
from sklearn.feature_extraction.text import TfidfVectorizer

logger = logging.getLogger(__name__)


class TFIDFExtractor:
    """TF-IDF feature extractor with built-in persistence.

    Default hyper-parameters are tuned for news-article classification:

    * ``max_features=10_000`` – vocabulary cap to prevent memory blow-up.
    * ``ngram_range=(1, 2)`` – captures both unigrams and bigrams.
    * ``sublinear_tf=True`` – applies *1 + log(tf)* dampening.
    * ``analyzer='word'`` – tokenizes at word level.

    Attributes:
        vectorizer (TfidfVectorizer): The underlying scikit-learn vectorizer.
    """

    def __init__(
        self,
        max_features: int = 10_000,
        ngram_range: tuple = (1, 2),
        sublinear_tf: bool = True,
        analyzer: str = 'word',
    ) -> None:
        self.vectorizer = TfidfVectorizer(
            max_features=max_features,
            ngram_range=ngram_range,
            sublinear_tf=sublinear_tf,
            analyzer=analyzer,
        )
        logger.debug(
            "TFIDFExtractor initialised (max_features=%d, ngram_range=%s)",
            max_features,
            ngram_range,
        )

    # ── Core API ──────────────────────────────────────────────────────────────

    def fit_transform(self, texts: Iterable[str]) -> spmatrix:
        """Fit the vectorizer on *texts* and return the TF-IDF matrix.

        Args:
            texts: An iterable of raw (pre-processed) document strings.

        Returns:
            A sparse CSR matrix of shape ``(n_documents, max_features)``.
        """
        logger.info("Fitting TF-IDF vectorizer on %d documents …", len(list(texts)) if hasattr(texts, '__len__') else -1)
        matrix = self.vectorizer.fit_transform(texts)
        logger.info("Vocabulary size: %d features.", len(self.vectorizer.vocabulary_))
        return matrix

    def transform(self, texts: Iterable[str]) -> spmatrix:
        """Transform *texts* using the already-fitted vectorizer.

        Args:
            texts: An iterable of raw (pre-processed) document strings.

        Returns:
            A sparse CSR matrix of shape ``(n_documents, max_features)``.

        Raises:
            RuntimeError: If the vectorizer has not been fitted yet.
        """
        if not hasattr(self.vectorizer, 'vocabulary_') or self.vectorizer.vocabulary_ is None:
            raise RuntimeError("Vectorizer has not been fitted yet. Call fit_transform() first or load() a saved model.")
        return self.vectorizer.transform(texts)

    # ── Persistence ───────────────────────────────────────────────────────────

    def save(self, path: str) -> None:
        """Persist the fitted vectorizer to disk via joblib.

        Args:
            path: Destination file path (e.g. ``models/vectorizer.pkl``).
        """
        joblib.dump(self.vectorizer, path)
        logger.info("Vectorizer saved to %s", path)

    def load(self, path: str) -> None:
        """Load a previously-fitted vectorizer from disk.

        Args:
            path: Source file path.
        """
        self.vectorizer = joblib.load(path)
        logger.info("Vectorizer loaded from %s", path)
