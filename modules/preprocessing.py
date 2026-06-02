"""
Text Preprocessing Module (C3) for the AI-Driven Fake News Detection System.

Provides two public functions:

* ``preprocess_text(text)`` – Full NLP preprocessing pipeline that normalises
  raw article text into a cleaned, stemmed string ready for TF-IDF extraction.
* ``sanitize_input(text)`` – Input-validation / security layer that strips
  dangerous HTML and enforces a maximum character length.

NLTK resources (``punkt_tab``, ``stopwords``) are downloaded lazily on first
use so the module works out-of-the-box without a separate setup step.
"""

import re
import logging
from html import unescape

import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from nltk.tokenize import word_tokenize

from config import MAX_INPUT_LENGTH

logger = logging.getLogger(__name__)

# ─── Lazy NLTK resource bootstrap ────────────────────────────────────────────
_NLTK_READY = False

# Heavy objects that are expensive to recreate on every call. They are built
# once (after the NLTK data is guaranteed present) and then reused across the
# tens of thousands of documents processed during training — recreating them
# per-call was a major training-time bottleneck on real-world datasets.
_STEMMER = PorterStemmer()
_STOP_WORDS: set = set()


def _ensure_nltk_data() -> None:
    """Download required NLTK data packages if they are not already present."""
    global _NLTK_READY, _STOP_WORDS
    if _NLTK_READY:
        return
    for resource in ('punkt_tab', 'stopwords'):
        try:
            nltk.data.find(f'tokenizers/{resource}' if 'punkt' in resource else f'corpora/{resource}')
        except LookupError:
            logger.info("Downloading NLTK resource '%s' …", resource)
            nltk.download(resource, quiet=True)
    # Cache the English stopword set once the corpus is available.
    _STOP_WORDS = set(stopwords.words('english'))
    _NLTK_READY = True


# ─── Pre-compiled regex patterns ─────────────────────────────────────────────
_RE_URL = re.compile(r'https?://\S+|www\.\S+')
_RE_HTML = re.compile(r'<[^>]+>')
_RE_SPECIAL = re.compile(r'[^a-zA-Z\s]')
_RE_WHITESPACE = re.compile(r'\s+')


def preprocess_text(text: str) -> str:
    """Apply the full NLP preprocessing pipeline to *text*.

    Pipeline steps:
        1. Lowercase
        2. Remove URLs
        3. Remove HTML tags
        4. Remove punctuation & special characters
        5. Tokenize (NLTK ``word_tokenize``)
        6. Remove English stopwords
        7. Stem each token (Porter)
        8. Rejoin tokens into a single whitespace-delimited string

    Args:
        text: The raw input text.

    Returns:
        A cleaned, stemmed string suitable for vectorization.
    """
    _ensure_nltk_data()

    if not isinstance(text, str):
        text = str(text)

    # 1. Lowercase
    text = text.lower()

    # 2. Remove URLs
    text = _RE_URL.sub('', text)

    # 3. Remove HTML tags
    text = _RE_HTML.sub('', text)

    # 4. Remove punctuation & special characters
    text = _RE_SPECIAL.sub(' ', text)

    # 5. Collapse whitespace before tokenizing
    text = _RE_WHITESPACE.sub(' ', text).strip()

    # 6. Tokenize
    tokens = word_tokenize(text)

    # 7. Remove stopwords (using the cached module-level set)
    tokens = [tok for tok in tokens if tok not in _STOP_WORDS]

    # 8. Stem (using the cached module-level stemmer)
    tokens = [_STEMMER.stem(tok) for tok in tokens]

    # 9. Rejoin
    return ' '.join(tokens)


def sanitize_input(text: str) -> str:
    """Validate and sanitize user-supplied text before processing.

    * Strips all HTML tags and un-escapes HTML entities.
    * Enforces the maximum input length defined in ``config.MAX_INPUT_LENGTH``.
    * Strips leading/trailing whitespace.

    Args:
        text: Raw user input.

    Returns:
        Cleaned text safe for downstream processing.

    Raises:
        ValueError: If *text* is empty after cleaning or exceeds the maximum
            allowed length.
    """
    if not isinstance(text, str):
        raise ValueError("Input must be a string.")

    # Strip HTML tags and decode entities
    cleaned = _RE_HTML.sub('', text)
    cleaned = unescape(cleaned)
    cleaned = cleaned.strip()

    if not cleaned:
        raise ValueError("Input text is empty after sanitization.")

    if len(cleaned) > MAX_INPUT_LENGTH:
        raise ValueError(
            f"Input text exceeds maximum allowed length of {MAX_INPUT_LENGTH} characters "
            f"(received {len(cleaned)})."
        )

    return cleaned
