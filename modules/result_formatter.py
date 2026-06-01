"""
Result Formatter Module (C6) for the AI-Driven Fake News Detection System.

Provides a single utility function that transforms a raw classification label
and confidence score into a structured, human-readable result dictionary
suitable for JSON API responses and UI display.
"""


def format_result(label: str, confidence: float) -> dict:
    """Format a classification result into a structured dictionary.

    Args:
        label: The predicted class label, either 'REAL' or 'FAKE'.
        confidence: The model's confidence score as a float in [0, 1].

    Returns:
        A dictionary containing:
            - label (str): The original class label.
            - confidence (float): Raw confidence score.
            - confidence_percent (float): Confidence as a percentage, rounded
              to one decimal place.
            - message (str): A human-readable summary sentence.
    """
    confidence_pct = round(confidence * 100, 1)
    message = f"The article is classified as {label} with {confidence_pct}% confidence."
    return {
        'label': label,
        'confidence': confidence,
        'confidence_percent': confidence_pct,
        'message': message,
    }
