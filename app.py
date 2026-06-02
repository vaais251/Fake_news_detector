"""
Flask Main Application for the AI-Driven Fake News Detection System.

This module is the single entry-point for the web server.  It:

* Creates and configures the Flask application.
* Sets up rotating file-based logging.
* Registers the admin blueprint.
* Attempts to load a pre-trained model on startup.
* Exposes REST API endpoints for prediction, dataset upload, training,
  and metrics retrieval.
* Serves the public landing page (``index.html``).
"""

import json
import logging
import os
from logging.handlers import RotatingFileHandler

from flask import Flask, Response, jsonify, render_template, request, session

from config import (
    BASE_DIR,
    DATA_DIR,
    DATASET_PATH,
    LOG_DIR,
    LOG_FILE,
    SECRET_KEY,
)
from modules.admin import admin_bp, login_required
from modules.classifier import NewsClassifier
from modules.result_formatter import format_result

# ─── Application factory ─────────────────────────────────────────────────────

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, 'templates'),
    static_folder=os.path.join(BASE_DIR, 'static'),
)
app.secret_key = SECRET_KEY

# ─── Logging ──────────────────────────────────────────────────────────────────

os.makedirs(LOG_DIR, exist_ok=True)

file_handler = RotatingFileHandler(
    LOG_FILE,
    maxBytes=5 * 1024 * 1024,   # 5 MB per file
    backupCount=3,
    encoding='utf-8',
)
file_handler.setLevel(logging.INFO)
file_handler.setFormatter(
    logging.Formatter(
        '%(asctime)s | %(levelname)-8s | %(name)s | %(message)s',
        datefmt='%Y-%m-%d %H:%M:%S',
    )
)

# Also log to console during development
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)
console_handler.setFormatter(
    logging.Formatter('%(levelname)-8s | %(name)s | %(message)s')
)

# Configure the root logger
root_logger = logging.getLogger()
root_logger.setLevel(logging.INFO)
root_logger.addHandler(file_handler)
root_logger.addHandler(console_handler)

logger = logging.getLogger(__name__)

# ─── Register blueprints ─────────────────────────────────────────────────────

app.register_blueprint(admin_bp)

# ─── Global classifier instance ──────────────────────────────────────────────

classifier = NewsClassifier()

try:
    classifier.load_model()
    logger.info("Pre-trained model loaded at startup.")
except Exception as exc:
    logger.warning("Could not load model at startup: %s", exc)


# ═══════════════════════════════════════════════════════════════════════════════
#  ROUTES
# ═══════════════════════════════════════════════════════════════════════════════

@app.route('/')
def index():
    """Serve the public landing page."""
    return render_template('index.html')


# ─── REST API ─────────────────────────────────────────────────────────────────

@app.route('/api/predict', methods=['POST'])
def api_predict():
    """Classify a piece of text as REAL or FAKE.

    Request JSON::

        { "text": "Article content …" }

    Response JSON::

        {
            "status": "success",
            "result": {
                "label": "FAKE",
                "confidence": 0.9432,
                "confidence_percent": 94.3,
                "message": "The article is classified as FAKE with 94.3% confidence."
            }
        }
    """
    data = request.get_json(silent=True)

    if not data or not data.get('text'):
        return jsonify({
            'status': 'error',
            'message': 'Missing or empty "text" field in request body.',
        }), 400

    text = data['text']

    try:
        label, confidence = classifier.predict(text)
        result = format_result(label, confidence)
        logger.info("Prediction served: %s (%.2f%%)", label, confidence * 100)
        return jsonify({'status': 'success', 'result': result})
    except ValueError as ve:
        logger.warning("Validation error during prediction: %s", ve)
        return jsonify({'status': 'error', 'message': str(ve)}), 400
    except RuntimeError as re:
        logger.error("Runtime error during prediction: %s", re)
        return jsonify({
            'status': 'error',
            'message': 'Model is not trained yet. Please train the model first.',
        }), 503
    except Exception as exc:
        logger.exception("Unexpected error during prediction.")
        return jsonify({'status': 'error', 'message': str(exc)}), 500


@app.route('/api/upload', methods=['POST'])
@login_required
def api_upload():
    """Upload a CSV dataset for model training (admin only).

    Expects a multipart ``file`` field containing a ``.csv`` file.

    Response JSON::

        { "status": "success", "message": "Dataset uploaded successfully" }
    """
    if 'file' not in request.files:
        return jsonify({
            'status': 'error',
            'message': 'No file part in the request.',
        }), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({
            'status': 'error',
            'message': 'No file selected.',
        }), 400

    if not file.filename.lower().endswith('.csv'):
        return jsonify({
            'status': 'error',
            'message': 'Only .csv files are accepted.',
        }), 400

    try:
        os.makedirs(DATA_DIR, exist_ok=True)
        file.save(DATASET_PATH)
        logger.info("Dataset uploaded and saved to %s", DATASET_PATH)
        return jsonify({
            'status': 'success',
            'message': 'Dataset uploaded successfully',
        })
    except Exception as exc:
        logger.exception("Failed to save uploaded dataset.")
        return jsonify({'status': 'error', 'message': str(exc)}), 500


@app.route('/api/train', methods=['POST'])
@login_required
def api_train():
    """Trigger model training on the uploaded dataset (admin only).

    Response JSON::

        {
            "status": "success",
            "accuracy": 0.95,
            "precision": 0.94,
            "recall": 0.96,
            "f1": 0.95
        }
    """
    if not os.path.isfile(DATASET_PATH):
        return jsonify({
            'status': 'error',
            'message': f'Dataset not found at {DATASET_PATH}. Upload a CSV first.',
        }), 404

    try:
        global classifier
        # Allow admin to choose classifier type
        data = request.get_json(silent=True) or {}
        model_type = data.get('model_type', 'logistic_regression')
        classifier = NewsClassifier(model_type=model_type)
        metrics = classifier.train(DATASET_PATH)
        logger.info("Training complete. Metrics: %s", metrics)
        return jsonify({
            'status': 'success',
            **metrics,
        })
    except Exception as exc:
        logger.exception("Training failed.")
        return jsonify({'status': 'error', 'message': str(exc)}), 500


@app.route('/api/train/stream', methods=['GET'])
@login_required
def api_train_stream():
    """Train the model while streaming live progress via Server-Sent Events.

    The admin dashboard opens an ``EventSource`` against this endpoint so it
    can render a real, stage-by-stage training animation (load → preprocess →
    vectorize → train → evaluate) instead of a single blocking spinner.

    Query params::

        model_type=logistic_regression | passive_aggressive | naive_bayes | random_forest

    Each SSE ``data:`` line is a JSON object::

        { "stage": "preprocess", "percent": 42, "message": "Preprocessing… 1,234/10,000" }

    and the terminal event additionally carries the metrics::

        { "stage": "done", "percent": 100, "metrics": { "accuracy": 0.97, … } }
    """
    model_type = request.args.get('model_type', 'logistic_regression')

    def event_stream():
        global classifier
        try:
            if not os.path.isfile(DATASET_PATH):
                raise FileNotFoundError(
                    f'Dataset not found at {DATASET_PATH}. Upload a CSV first.'
                )

            # Validate model_type early so the client gets a clean error event.
            new_classifier = NewsClassifier(model_type=model_type)

            for update in new_classifier.train_with_progress(DATASET_PATH):
                yield f"data: {json.dumps(update)}\n\n"

            # Only swap in the freshly-trained model once training succeeds.
            classifier = new_classifier
            logger.info("Streamed training complete. Metrics: %s", classifier.get_metrics())
        except Exception as exc:  # noqa: BLE001 — surface any failure to the client
            logger.exception("Streamed training failed.")
            yield f"data: {json.dumps({'stage': 'error', 'message': str(exc)})}\n\n"

    headers = {
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',  # disable proxy buffering so events arrive live
        'Connection': 'keep-alive',
    }
    return Response(event_stream(), mimetype='text/event-stream', headers=headers)


@app.route('/api/metrics', methods=['GET'])
def api_metrics():
    """Return the latest model evaluation metrics.

    Response JSON::

        {
            "status": "success",
            "metrics": { "accuracy": 0.95, … }
        }
    """
    metrics = classifier.get_metrics()
    if not metrics:
        return jsonify({
            'status': 'success',
            'metrics': {},
            'message': 'No metrics available. Train the model first.',
        })
    return jsonify({'status': 'success', 'metrics': metrics})


# ═══════════════════════════════════════════════════════════════════════════════
#  ENTRY POINT
# ═══════════════════════════════════════════════════════════════════════════════

if __name__ == '__main__':
    logger.info("Starting Fake News Detection System on port 5000 …")
    app.run(debug=True, port=5000)
