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

  // Training animation elements
  const trainingPanel  = document.getElementById('training-panel');
  const trainProgress  = document.getElementById('train-progress-fill');
  const trainPercent   = document.getElementById('train-percent');
  const trainMessage   = document.getElementById('train-message');
  const trainSteps     = Array.from(document.querySelectorAll('.train-step'));

  // Order of pipeline stages → used to mark earlier steps "done".
  const STAGE_ORDER = ['load', 'preprocess', 'vectorize', 'train', 'evaluate', 'save', 'done'];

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

  // ── Model Training (live SSE-driven progress animation) ─
  let evtSource = null;

  trainBtn.addEventListener('click', () => {
    if (evtSource) return; // already training

    const modelType = classifierSel.value;

    trainBtn.disabled = true;
    trainingStatus.className = 'training-status'; // hide the old static banner
    resetTrainingPanel();
    trainingPanel.classList.add('visible');
    appendLog('Training started: ' + modelType);

    // EventSource is GET-only, so the model type rides along as a query param.
    evtSource = new EventSource(
      '/api/train/stream?model_type=' + encodeURIComponent(modelType)
    );

    evtSource.onmessage = (e) => {
      let data;
      try { data = JSON.parse(e.data); } catch { return; }
      handleTrainEvent(data, modelType);
    };

    evtSource.onerror = () => {
      // Fires on normal stream close too; only treat as error if not finished.
      closeStream();
      if (!trainingPanel.classList.contains('train-done')) {
        showTrainingStatus('error', 'Connection lost during training.');
        appendLog('Training stream interrupted.');
        trainBtn.disabled = false;
      }
    };
  });

  function handleTrainEvent(data, modelType) {
    if (data.stage === 'error') {
      closeStream();
      trainingPanel.classList.remove('visible');
      showTrainingStatus('error', data.message || 'Training failed.');
      appendLog('Training error: ' + (data.message || 'unknown'));
      trainBtn.disabled = false;
      return;
    }

    if (typeof data.percent === 'number') setProgress(data.percent);
    if (data.message) {
      trainMessage.textContent = data.message;
      appendLog(data.message);
    }
    markStages(data.stage);

    if (data.stage === 'done') {
      closeStream();
      setProgress(100);
      trainingPanel.classList.add('train-done');
      trainSteps.forEach((s) => s.classList.add('done'));
      trainMessage.textContent =
        `✅ Done — trained on ${(data.train_size || 0).toLocaleString()} docs, ` +
        `tested on ${(data.test_size || 0).toLocaleString()}.`;

      animateMetrics(data.metrics || {});
      showTrainingStatus('success', 'Training complete! Model updated.');
      appendLog('Model trained: ' + modelType);
      trainBtn.disabled = false;
    }
  }

  function closeStream() {
    if (evtSource) { evtSource.close(); evtSource = null; }
  }

  function resetTrainingPanel() {
    trainingPanel.classList.remove('train-done');
    setProgress(0);
    trainMessage.textContent = 'Initializing…';
    trainSteps.forEach((s) => s.classList.remove('active', 'done'));
  }

  function setProgress(pct) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    trainProgress.style.width = clamped + '%';
    trainPercent.textContent = clamped + '%';
  }

  function markStages(stage) {
    const idx = STAGE_ORDER.indexOf(stage);
    if (idx === -1) return;
    trainSteps.forEach((step) => {
      const sIdx = STAGE_ORDER.indexOf(step.dataset.stage);
      step.classList.remove('active', 'done');
      if (sIdx < idx) step.classList.add('done');
      else if (sIdx === idx) step.classList.add('active');
    });
  }

  function showTrainingStatus(type, msg) {
    trainingStatus.className = 'training-status ' + type;
    trainingText.textContent = msg;
  }

  // Count-up animation for the metric values.
  function animateMetrics(m) {
    animateMetric('metric-accuracy',  m.accuracy);
    animateMetric('metric-precision', m.precision);
    animateMetric('metric-recall',    m.recall);
    animateMetric('metric-f1',        m.f1 != null ? m.f1 : m.f1_score);
  }

  function animateMetric(id, value) {
    const el = document.getElementById(id);
    if (!el || value == null) return;
    const target = (typeof value === 'number') ? value * 100 : parseFloat(value);
    if (isNaN(target)) { el.textContent = value; return; }

    el.closest('tr')?.classList.add('metric-row-updated');
    const duration = 900;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      el.textContent = (target * eased).toFixed(2) + '%';
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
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
