/**
 * NewsGuard AI — Admin Dashboard
 * Handles dataset upload, model training, metrics, and logs
 */
(function () {
  'use strict';

  // ── DOM References ──────────────────────────────────────
  const uploadZone     = document.getElementById('upload-zone');
  const uploadInput    = document.getElementById('upload-input');
  const uploadBtn      = document.getElementById('upload-btn');
  const uploadStatus   = document.getElementById('upload-status');
  const classifierSel  = document.getElementById('classifier-select');
  const trainBtn       = document.getElementById('train-btn');
  const trainingStatus = document.getElementById('training-status');
  const trainingText   = document.getElementById('training-status-text');
  const logViewer      = document.getElementById('log-viewer');

  let selectedFile = null;

  // ── Dataset Upload: Drag & Drop ─────────────────────────
  uploadZone.addEventListener('click', () => uploadInput.click());

  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });

  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
  });

  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  uploadInput.addEventListener('change', () => {
    if (uploadInput.files.length) {
      handleFile(uploadInput.files[0]);
    }
  });

  function handleFile(file) {
    if (!file.name.endsWith('.csv')) {
      setUploadStatus('error', 'Please upload a CSV file.');
      selectedFile = null;
      uploadBtn.disabled = true;
      return;
    }
    selectedFile = file;
    uploadBtn.disabled = false;
    setUploadStatus('success', `Selected: ${file.name} (${formatSize(file.size)})`);
  }

  // ── Upload Button ───────────────────────────────────────
  uploadBtn.addEventListener('click', async () => {
    if (!selectedFile) return;

    uploadBtn.disabled = true;
    setUploadStatus('success', 'Uploading…');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setUploadStatus('success', data.message || 'Dataset uploaded successfully!');
        appendLog('Dataset uploaded: ' + selectedFile.name);
      } else {
        setUploadStatus('error', data.message || 'Upload failed.');
      }
    } catch (err) {
      setUploadStatus('error', 'Network error: ' + err.message);
    } finally {
      selectedFile = null;
      uploadBtn.disabled = true;
      uploadInput.value = '';
    }
  });

  function setUploadStatus(type, msg) {
    uploadStatus.className = 'upload-status ' + type;
    uploadStatus.textContent = msg;
    uploadStatus.style.display = 'block';
  }

  // ── Model Training ──────────────────────────────────────
  trainBtn.addEventListener('click', async () => {
    const modelType = classifierSel.value;

    trainBtn.disabled = true;
    showTrainingStatus('active', 'Training in progress… This may take a moment.');

    try {
      const res = await fetch('/api/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_type: modelType }),
      });

      const data = await res.json();

      if (res.ok) {
        showTrainingStatus('success', 'Training complete! Model updated.');
        appendLog('Model trained: ' + modelType);

        // Refresh metrics — /api/train returns {status, accuracy, precision, recall, f1}
        populateMetrics(data);
        loadMetrics();
      } else {
        showTrainingStatus('error', data.message || 'Training failed.');
      }
    } catch (err) {
      showTrainingStatus('error', 'Network error: ' + err.message);
    } finally {
      trainBtn.disabled = false;
    }
  });

  function showTrainingStatus(type, msg) {
    trainingStatus.className = 'training-status ' + type;
    trainingText.textContent = msg;
  }

  // ── Metrics ─────────────────────────────────────────────
  async function loadMetrics() {
    try {
      const res = await fetch('/api/metrics');
      if (!res.ok) return;
      const data = await res.json();
      // /api/metrics returns { status, metrics: { accuracy, ... } }
      populateMetrics(data.metrics || data);
    } catch (err) {
      // silently fail — metrics stay at "—"
    }
  }

  function populateMetrics(m) {
    setMetric('metric-accuracy',  m.accuracy);
    setMetric('metric-precision', m.precision);
    setMetric('metric-recall',    m.recall);
    setMetric('metric-f1',        m.f1 || m.f1_score);
  }

  function setMetric(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = (typeof value === 'number')
        ? (value * 100).toFixed(2) + '%'
        : value;
    }
  }

  // ── Log Viewer ──────────────────────────────────────────
  function appendLog(msg) {
    const ts = new Date().toLocaleTimeString();
    const line = `[${ts}] ${msg}\n`;
    if (logViewer.textContent === 'Waiting for log data…') {
      logViewer.textContent = '';
    }
    logViewer.textContent += line;
    logViewer.scrollTop = logViewer.scrollHeight;
  }

  // ── Helpers ─────────────────────────────────────────────
  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  // ── Init ────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    loadMetrics();
    appendLog('Dashboard loaded.');
  });
})();
