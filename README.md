# AI-Driven Fake News Detection System

A high-performance, machine learning-powered web application for detecting fake news. Built with a modular Python backend (Flask, scikit-learn, NLTK) and a premium, responsive glassmorphism web interface.

---

## 🛠️ System Architecture

The project is structured according to the **Software Design Description (SDD)**, separated into clean, modular layers:
- **C1: UI Module** — Interactive, modern dark-mode frontend utilizing glassmorphic components, CSS variables, and native JavaScript.
- **C2: Flask API Gateway** — Serves endpoints for text verification, model training, dataset uploads, and operational metrics.
- **C3: Text Preprocessing Module** — Cleans input text via normalization, HTML tag stripping, punctuation removal, tokenization, stopword removal, and Porter stemming.
- **C4: Feature Extraction Module** — Converts text into numerical vectors using a TF-IDF Vectorizer with bigrams and sublinear TF scaling.
- **C5: ML Classification Module** — Performs multi-classifier training and predictions (Logistic Regression, Random Forest, Multinomial Naive Bayes, and Passive Aggressive Classifier).
- **C6: Result Formatter Module** — Formats model predictions, decision scores, and confidence metrics into structured JSON outputs.
- **C7: Admin Module** — Provides secure login, dataset uploads, training execution, model switching, and real-time log observation.
- **C8: Data Layer** — Organizes input datasets, logs, and compiled model binaries (`.pkl`).

---

## 🚀 How to Run this Project on a New PC

To run this application on another computer, follow these simple setup steps.

### Prerequisites
1. **Python 3.9+** must be installed on your machine.
   * Download it from [python.org](https://www.python.org/downloads/) (make sure to check the option **"Add Python to PATH"** during installation).
2. **`uv`** (an extremely fast Python package and project manager) is recommended to run this project seamlessly.
   * If you don't have `uv` installed, you can install it easily by opening your terminal (PowerShell, Command Prompt, or Bash) and running:
     ```bash
     # Windows (PowerShell)
     irm https://astral.sh/uv/install.ps1 | iex
     
     # macOS and Linux
     curl -LsSf https://astral.sh/uv/install.sh | sh
     ```

---

### Step-by-Step Setup

Follow these commands in your command-line interface inside the project directory:

#### 1. Navigate to the Project Directory
```bash
cd "path/to/Fake News detections"
```

#### 2. Install Dependencies (Create Virtual Environment)
Run the following command. It will automatically create a local virtual environment (`.venv/`) and download all required dependencies:
```bash
uv sync
```
*(Alternatively, if you prefer using standard Python commands, run `python -m venv .venv` followed by `.venv\Scripts\activate` on Windows or `source .venv/bin/activate` on Unix, then `pip install -e .`)*

#### 3. Download NLP/NLTK Language Models
Run the helper script to download the required stopwords and tokenization datasets:
```bash
uv run python scripts/download_nltk.py
```

#### 4. Run the Server
Start the Flask web application:
```bash
uv run python app.py
```
The server will start up. Open your web browser and navigate to:
**`http://127.0.0.1:5000`**

---

## 🧑‍💻 How to Train the Model and Test it

When the server starts for the first time, **no trained model exists yet**. You must train it using the Admin Dashboard before you can perform text analyses.

1. Click on the **Admin** button in the top navigation bar or go to `http://127.0.0.1:5000/admin`.
2. Login with the default credentials:
   - **Username:** `admin`
   - **Password:** `admin123`
3. In the **Admin Dashboard**, you will see options to:
   - **Upload Dataset:** A small starter dataset (`data/dataset.csv`) is included for smoke-testing, but for real results you should use the Kaggle dataset described below. You can also upload your own CSV (must have `title`, `text`, and `label` columns where `label` is `REAL`/`FAKE`).
   - **Model Settings:** Select your preferred classifier model (e.g., Logistic Regression, Passive Aggressive, Multinomial Naive Bayes, or Random Forest).
   - **Training Controls:** Click the **Retrain Model** button. You'll see a **live, animated training pipeline** (load → preprocess → extract features → train → evaluate) with a real-time progress bar streamed from the server, followed by animated performance metrics.
4. Once training is complete, return to the **Home** screen, paste any news article body or headline, and click **Verify Article** to see the classification and confidence percentage!

---

## 📊 Using a Real Dataset (Recommended)

The bundled `data/dataset.csv` only has ~30 hand-written rows — far too small to train a real classifier, so the model trivially **overfits** (it scores ~100% but generalizes poorly). For meaningful results, use a real-world corpus from Kaggle.

### Recommended dataset

**"Fake and Real News Dataset"** by Clément Bisaillon — ~44,000 labelled articles:

🔗 https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset

This dataset ships as two files, `Fake.csv` and `True.csv`, without a `label` column. A helper script converts them into the single labelled CSV the trainer expects.

### Steps

1. Download the dataset from the link above and unzip it.
2. Copy **`Fake.csv`** and **`True.csv`** into this project's **`data/`** folder.
3. Build `data/dataset.csv`:
   ```bash
   uv run python scripts/prepare_dataset.py
   ```
   By default this creates a **balanced 10,000-row sample** (5,000 real + 5,000 fake) so training stays fast enough for a live demo. Useful flags:
   - `--max-per-class 0` — use the **entire** corpus (slower, higher accuracy).
   - `--max-per-class 8000` — pick a custom sample size per class.
   - `--keep-bias` — keep the raw `"CITY (Reuters) -"` dateline on real articles. By default the script **strips** it, because that prefix is a *source leak*: a model can hit ~100% just by spotting the word "Reuters" without learning anything about misinformation.
4. Open the Admin Dashboard and click **Retrain Model**. With real data you'll typically see accuracy in the **~95–99%** range that actually generalizes.

> **Alternative datasets:** the [WELFake dataset](https://www.kaggle.com/datasets/saurabhshahane/fake-news-classification) (~72k rows) works too — just rename/remap its columns to `title`, `text`, `label` (`REAL`/`FAKE`), or adapt `scripts/prepare_dataset.py`.

---

## 📂 Project Directory Structure

```text
Fake News detections/
│
├── data/                       # Contains datasets (dataset.csv)
├── models/                     # Saved model binaries (.pkl) - created on training
├── logs/                       # Application logs - created on runtime
├── modules/                    # Application backend logic files
│   ├── __init__.py
│   ├── preprocessing.py        # Tokenizer and cleaning pipeline
│   ├── feature_extraction.py   # TF-IDF vectorizer wrapper
│   ├── classifier.py           # ML Classifier training & predictor
│   ├── result_formatter.py     # Clean response formatter
│   └── admin.py                # Admin page & uploads blueprint
│
├── scripts/                    
│   └── download_nltk.py        # Language data downloader script
│
├── static/                     # Frontend assets
│   ├── css/
│   │   └── style.css           # Premium glassmorphic styling
│   └── js/
│       ├── main.js             # Form submission & API logic
│       └── admin.js            # Upload, train, & log update handlers
│
├── templates/                  # Jinja2 HTML templates
│   ├── base.html
│   ├── index.html
│   ├── admin_login.html
│   └── admin_dashboard.html
│
├── app.py                      # Flask Application Gateway Entrypoint
├── config.py                   # Central configurations & folder structures
├── pyproject.toml              # uv Project package definitions
└── README.md                   # Instructions manual
```
