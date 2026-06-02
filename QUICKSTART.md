# Quickstart Guide: Running the Fake News Detection System

This guide outlines every command and step needed to run the project from the initial repository clone to a fully trained, active model.

---

## 📋 Prerequisites
Before running the commands, ensure you have:
1. **Git** installed on your system.
2. **Python 3.9 or higher** installed. *(Ensure you check the option to **"Add Python to PATH"** during installation)*.

---

## ⚡ Option 1: Automatic Setup (Windows)

If you are on Windows, you can automate all commands (steps 2 through 5 below) by running the automated launcher script:

1. Clone the repository and navigate into the folder:
   ```bash
   git clone <repository-url>
   cd "Fake News detections"
   ```
2. Double-click **`setup_and_run.bat`** or run it from command prompt:
   ```cmd
   setup_and_run.bat
   ```
This script handles dependency installation, virtual environment setup, NLTK resource retrieval, and starts the server while automatically opening your web browser.

---

## 🛠️ Option 2: Manual Setup (Recommended with `uv`)

Using `uv` provides the fastest setup speed and ensures exact dependency pinning:

### Step 1: Clone and Enter Directory
```bash
git clone <repository-url>
cd "Fake News detections"
```

### Step 2: Install `uv` Package Manager
Open your terminal and run the installation script:
* **Windows (PowerShell):**
  ```powershell
  irm https://astral.sh/uv/install.ps1 | iex
  ```
* **macOS / Linux (Bash):**
  ```bash
  curl -LsSf https://astral.sh/uv/install.sh | sh
  ```

### Step 3: Install Project Dependencies
Synchronize dependencies and create the virtual environment (`.venv`):
```bash
uv sync
```

### Step 4: Download NLP Data Models
Download the NLTK stopwords and tokenization datasets:
```bash
uv run python scripts/download_nltk.py
```

### Step 5: Start the Server
Start the Flask web app gateway:
```bash
uv run python app.py
```

---

## 🐍 Option 3: Manual Setup (Using Standard `pip`)

If you prefer not to use `uv`, you can configure the project using standard Python commands:

### Step 1: Clone and Enter Directory
```bash
git clone <repository-url>
cd "Fake News detections"
```

### Step 2: Create a Virtual Environment
```bash
python -m venv .venv
```

### Step 3: Activate the Virtual Environment
* **Windows:**
  ```cmd
  .venv\Scripts\activate
  ```
* **macOS / Linux:**
  ```bash
  source .venv/bin/activate
  ```

### Step 4: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 5: Download NLP Data Models
```bash
python scripts/download_nltk.py
```

### Step 6: Start the Server
```bash
python app.py
```

---

## 🧑‍💻 Post-Startup: Training the Model (Required)

Once the server prints `Running on http://127.0.0.1:5000`, the project is running but **requires training the classification model** before it can process articles.

1. In your browser, open **`http://127.0.0.1:5000/admin`**.
2. Log in using the default admin credentials:
   * **Username:** `admin`
   * **Password:** `admin123`
3. Locate the **Model Training** card and click the **Retrain Model** button. A live, animated training pipeline streams progress from the server (load → preprocess → extract features → train → evaluate), then shows the resulting metrics.
4. Once training finishes, navigate back to the homepage (`http://127.0.0.1:5000`), paste an article, and click **Verify Article** to see the system in action!

> ⚠️ **Important:** The bundled `data/dataset.csv` has only ~30 rows and will **overfit** (it scores ~100% but generalizes poorly). For real results, grab a real Kaggle dataset first — see the **"Using a Real Dataset"** section in [`README.md`](README.md). In short:
> 1. Download https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset
> 2. Put `Fake.csv` and `True.csv` into `data/`
> 3. Run `uv run python scripts/prepare_dataset.py` (or `python scripts/prepare_dataset.py`)
> 4. Then click **Retrain Model**.
