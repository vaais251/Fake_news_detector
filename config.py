"""
Configuration Module for the AI-Driven Fake News Detection System.

Centralizes all application settings including directory paths, model paths,
security credentials, and runtime parameters. All paths are resolved relative
to this file's location to ensure portability across environments.
"""

import os
import bcrypt

# ─── Directory Paths ──────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
MODEL_DIR = os.path.join(BASE_DIR, 'models')
LOG_DIR = os.path.join(BASE_DIR, 'logs')

# ─── Security ─────────────────────────────────────────────────────────────────
SECRET_KEY = 'fake-news-detector-secret-key-2024'
MAX_INPUT_LENGTH = 10000

# ─── Default Admin Credentials (password: admin123) ──────────────────────────
ADMIN_USERNAME = 'admin'
ADMIN_PASSWORD_HASH = bcrypt.hashpw(b'admin123', bcrypt.gensalt()).decode('utf-8')

# ─── Model & Data Paths ──────────────────────────────────────────────────────
MODEL_PATH = os.path.join(MODEL_DIR, 'model.pkl')
VECTORIZER_PATH = os.path.join(MODEL_DIR, 'vectorizer.pkl')
METRICS_PATH = os.path.join(MODEL_DIR, 'metrics.json')
DATASET_PATH = os.path.join(DATA_DIR, 'dataset.csv')
LOG_FILE = os.path.join(LOG_DIR, 'app.log')

# ─── Ensure required directories exist ────────────────────────────────────────
for _dir in (DATA_DIR, MODEL_DIR, LOG_DIR):
    os.makedirs(_dir, exist_ok=True)
