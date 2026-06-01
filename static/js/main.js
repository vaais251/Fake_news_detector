/**
 * NewsGuard AI — Main Prediction Page
 * Handles news input, API prediction, and result display
 */
(function () {
  'use strict';

  // ── DOM References ──────────────────────────────────────
  const newsInput       = document.getElementById('news-input');
  const charCurrent     = document.getElementById('char-current');
  const charCounter     = document.getElementById('char-counter');
  const checkBtn        = document.getElementById('check-btn');
  const spinner         = document.getElementById('loading-spinner');
  const resultPanel     = document.getElementById('result-panel');
  const resultCard      = document.getElementById('result-card');
  const resultIcon      = document.getElementById('result-icon');
  const resultBadge     = document.getElementById('result-badge');
  const resultConfidence = document.getElementById('result-confidence');
  const resultLabelText = document.getElementById('result-label-text');
  const confidenceFill  = document.getElementById('confidence-bar-fill');
  const resultMessage   = document.getElementById('result-message');
  const checkAnotherBtn = document.getElementById('check-another-btn');

  const MAX_CHARS = 10000;

  // ── Character Counter ───────────────────────────────────
  newsInput.addEventListener('input', () => {
    const len = newsInput.value.length;
    charCurrent.textContent = len.toLocaleString();

    charCounter.classList.remove('near-limit', 'at-limit');
    if (len >= MAX_CHARS) {
      charCounter.classList.add('at-limit');
    } else if (len >= MAX_CHARS * 0.9) {
      charCounter.classList.add('near-limit');
    }
  });

  // ── Check News ──────────────────────────────────────────
  checkBtn.addEventListener('click', async () => {
    const text = newsInput.value.trim();
    if (!text) {
      shakeButton(checkBtn);
      return;
    }

    // UI → loading state
    checkBtn.disabled = true;
    spinner.classList.add('visible');
    resultPanel.classList.remove('visible');

    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const data = await res.json();
      showResult(data);
    } catch (err) {
      showError(err.message || 'Something went wrong. Please try again.');
    } finally {
      spinner.classList.remove('visible');
      checkBtn.disabled = false;
    }
  });

  // ── Display Result ──────────────────────────────────────
  function showResult(data) {
    // Backend returns { status, result: { label, confidence, confidence_percent, message } }
    const result = data.result || data;
    const label = result.label || '';
    const isReal = label.toUpperCase() === 'REAL';
    const confidence = Math.round((result.confidence || 0) * 100);

    // Reset classes
    resultCard.classList.remove('result-real', 'result-fake');
    resultCard.classList.add(isReal ? 'result-real' : 'result-fake');

    // Populate content
    resultIcon.textContent      = isReal ? '✅' : '❌';
    resultBadge.textContent     = isReal ? 'Likely Real' : 'Likely Fake';
    resultConfidence.textContent = confidence + '%';
    resultLabelText.textContent = 'Confidence Score';
    resultMessage.textContent   = isReal
      ? 'Our AI model indicates this article appears to be credible and trustworthy.'
      : 'Our AI model detected patterns commonly associated with misinformation.';

    // Animate confidence bar
    confidenceFill.style.width = '0';
    resultPanel.classList.add('visible');

    // Trigger bar animation after paint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        confidenceFill.style.width = confidence + '%';
      });
    });

    // Scroll to result
    resultPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ── Show Error ──────────────────────────────────────────
  function showError(msg) {
    resultCard.classList.remove('result-real', 'result-fake');
    resultCard.classList.add('result-fake');

    resultIcon.textContent      = '⚠️';
    resultBadge.textContent     = 'Error';
    resultConfidence.textContent = '—';
    resultLabelText.textContent = '';
    resultMessage.textContent   = msg;
    confidenceFill.style.width  = '0';

    resultPanel.classList.add('visible');
    resultPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ── Check Another ───────────────────────────────────────
  checkAnotherBtn.addEventListener('click', () => {
    newsInput.value = '';
    charCurrent.textContent = '0';
    charCounter.classList.remove('near-limit', 'at-limit');
    resultPanel.classList.remove('visible');
    newsInput.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ── Shake animation for empty submit ────────────────────
  function shakeButton(btn) {
    btn.style.animation = 'none';
    btn.offsetHeight; // force reflow
    btn.style.animation = 'shake 0.4s ease';
    setTimeout(() => (btn.style.animation = ''), 400);
  }

  // Inject shake keyframes once
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%      { transform: translateX(-6px); }
      40%      { transform: translateX(6px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(shakeStyle);

  // ── Fade-in on load ─────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.glass-card, .step-card').forEach((el, i) => {
      el.style.opacity = '0';
      el.style.animation = `slideUp 0.5s ease ${i * 0.1}s forwards`;
    });
  });
})();
