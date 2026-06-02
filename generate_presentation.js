"use strict";
const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout  = "LAYOUT_16x9";   // 10" × 5.625"
pres.title   = "AI-Driven Fake News Detection System";
pres.author  = "Shahid Hussain";

/* ── Color palette (NO # prefix ever) ─────────────────────── */
const C = {
  darkBg   : "0A0A1A",
  navy     : "1A1A3E",
  purple   : "7C3AED",
  purpleL  : "A78BFA",
  cyan     : "06B6D4",
  cyanL    : "67E8F9",
  green    : "10B981",
  red      : "EF4444",
  yellow   : "F59E0B",
  white    : "FFFFFF",
  offWhite : "F8FAFC",
  slate100 : "F1F5F9",
  slate200 : "E2E8F0",
  darkText : "1E293B",
  medText  : "475569",
  mutedText: "64748B",
  lightText: "94A3B8",
  dimText  : "CBD5E1",
};

/* ── Reusable helpers ──────────────────────────────────────── */
const mkShadow = () => ({ type: "outer", color: "000000", blur: 8, offset: 2, angle: 135, opacity: 0.09 });
const mkShadowSm = () => ({ type: "outer", color: "000000", blur: 5, offset: 2, angle: 135, opacity: 0.07 });

function title(slide, text, opts = {}) {
  slide.addText(text, {
    x: opts.x ?? 0.5, y: opts.y ?? 0.28, w: opts.w ?? 9, h: opts.h ?? 0.62,
    fontSize: opts.fs ?? 30, color: opts.color ?? C.darkText,
    fontFace: "Calibri", bold: true, margin: 0,
  });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 1 — Title
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.darkBg };

  // Decorative glows
  s.addShape(pres.shapes.OVAL, { x: 7.2, y: -1.2, w: 5, h: 5,
    fill: { color: C.purple, transparency: 80 }, line: { type: "none" } });
  s.addShape(pres.shapes.OVAL, { x: -1.8, y: 3.2, w: 4, h: 4,
    fill: { color: C.cyan, transparency: 82 }, line: { type: "none" } });

  // Brand pill top-left
  s.addShape(pres.shapes.RECTANGLE, { x: 0.55, y: 0.42, w: 2.1, h: 0.38,
    fill: { color: C.purple, transparency: 30 },
    line: { color: C.purpleL, width: 0.75 } });
  s.addText("🛡️  NewsGuard AI", { x: 0.55, y: 0.42, w: 2.1, h: 0.38,
    fontSize: 11, color: C.dimText, fontFace: "Calibri",
    align: "center", valign: "middle", margin: 0 });

  // Main title
  s.addText("AI-Driven Fake News\nDetection System", {
    x: 0.6, y: 1.1, w: 8.8, h: 2.2,
    fontSize: 44, color: C.white, fontFace: "Calibri", bold: true,
    align: "center", valign: "middle", margin: 0 });

  // Tagline
  s.addText("Detecting Misinformation with Advanced Machine Learning", {
    x: 0.6, y: 3.38, w: 8.8, h: 0.48,
    fontSize: 15, color: C.cyan, fontFace: "Calibri",
    align: "center", margin: 0 });

  // Pill tags
  const tags = ["Python · Flask", "scikit-learn · NLTK", "TF-IDF · SSE"];
  tags.forEach((tag, i) => {
    const px = 2.0 + i * 2.2;
    s.addShape(pres.shapes.RECTANGLE, { x: px, y: 4.05, w: 2.0, h: 0.36,
      fill: { color: C.white, transparency: 88 },
      line: { color: C.white, transparency: 70, width: 0.75 } });
    s.addText(tag, { x: px, y: 4.05, w: 2.0, h: 0.36,
      fontSize: 11, color: C.dimText, fontFace: "Calibri",
      align: "center", valign: "middle", margin: 0 });
  });

  // Footer
  s.addText("Software Engineering  ·  BS Computer Science  ·  Semester Project", {
    x: 0.6, y: 4.92, w: 8.8, h: 0.38,
    fontSize: 12, color: C.lightText, fontFace: "Calibri",
    align: "center", margin: 0 });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 2 — The Problem
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "The Fake News Epidemic");

  // 3 stat cards
  const stats = [
    { val: "6 in 10",  sub: "Americans encounter\nfake news regularly",   color: C.purple },
    { val: "$78 B",    sub: "Annual economic damage\nfrom misinformation", color: C.cyan   },
    { val: "6×",       sub: "Faster than real news\non social media",      color: C.red    },
  ];
  stats.forEach((st, i) => {
    const x = 0.45 + i * 3.05;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.1, w: 2.8, h: 1.85,
      fill: { color: st.color, transparency: 91 },
      line: { color: st.color, width: 1.5 } });
    s.addText(st.val, { x, y: 1.15, w: 2.8, h: 0.9,
      fontSize: 36, color: st.color, fontFace: "Calibri", bold: true,
      align: "center", valign: "middle", margin: 0 });
    s.addText(st.sub, { x, y: 2.05, w: 2.8, h: 0.8,
      fontSize: 11.5, color: C.medText, fontFace: "Calibri",
      align: "center", valign: "top", margin: 4 });
  });

  // Why it matters bullets
  s.addText("Why Automated Detection Matters", {
    x: 0.5, y: 3.15, w: 9, h: 0.4,
    fontSize: 15, color: C.darkText, fontFace: "Calibri", bold: true, margin: 0 });

  s.addText([
    { text: "Manual fact-checking cannot scale to billions of daily social-media posts.", options: { bullet: true, breakLine: true } },
    { text: "Fake news influences elections, public-health decisions, and financial markets.", options: { bullet: true, breakLine: true } },
    { text: "59% of users share articles without reading past the headline.", options: { bullet: true, breakLine: true } },
    { text: "AI-powered classification provides scalable, consistent, real-time verification.", options: { bullet: true } },
  ], { x: 0.5, y: 3.65, w: 9, h: 1.7, fontSize: 13, color: C.medText, fontFace: "Calibri" });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 3 — Project Objectives
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "Project Objectives");

  const objs = [
    { n: "01", text: "Build an end-to-end ML pipeline to classify news articles as REAL or FAKE.",                                 color: C.purple },
    { n: "02", text: "Support four interchangeable classifiers: Logistic Regression, Random Forest, Naive Bayes, Passive Aggressive.", color: C.cyan   },
    { n: "03", text: "Implement a full NLP preprocessing pipeline: lowercase → URL strip → tokenize → stopwords → stemming.",        color: C.green  },
    { n: "04", text: "Stream live training progress to the browser via Server-Sent Events — no blocking spinner.",                  color: C.yellow },
    { n: "05", text: "Train on a real Kaggle dataset (~44,000 articles) to eliminate overfitting on synthetic data.",               color: C.red    },
  ];

  objs.forEach((obj, i) => {
    const y = 1.15 + i * 0.86;
    // Numbered circle
    s.addShape(pres.shapes.OVAL, { x: 0.45, y, w: 0.58, h: 0.58,
      fill: { color: obj.color }, line: { type: "none" } });
    s.addText(obj.n, { x: 0.45, y, w: 0.58, h: 0.58,
      fontSize: 12, color: C.white, fontFace: "Calibri", bold: true,
      align: "center", valign: "middle", margin: 0 });
    // Light background pill
    s.addShape(pres.shapes.RECTANGLE, { x: 1.18, y: y + 0.02, w: 8.05, h: 0.54,
      fill: { color: obj.color, transparency: 93 },
      line: { color: obj.color, transparency: 70, width: 0.75 } });
    s.addText(obj.text, { x: 1.3, y: y + 0.02, w: 7.9, h: 0.54,
      fontSize: 13, color: C.darkText, fontFace: "Calibri",
      valign: "middle", margin: 0 });
  });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 4 — System Architecture
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };
  title(s, "System Architecture — 8 Modular Components");

  const mods = [
    { code: "C1", name: "UI Module",         desc: "Glassmorphic web interface",     color: C.purple },
    { code: "C2", name: "Flask API Gateway", desc: "REST endpoints & routing",       color: C.cyan   },
    { code: "C3", name: "Preprocessing",     desc: "NLP text cleaning pipeline",     color: C.green  },
    { code: "C4", name: "Feature Extraction",desc: "TF-IDF vectorizer (10k vocab)",  color: C.yellow },
    { code: "C5", name: "ML Classifier",     desc: "4 algorithm backends",           color: C.purple },
    { code: "C6", name: "Result Formatter",  desc: "Confidence scoring & JSON out",  color: C.cyan   },
    { code: "C7", name: "Admin Module",      desc: "Auth, upload, train, metrics",   color: C.green  },
    { code: "C8", name: "Data Layer",        desc: "Dataset, model PKLs, logs",      color: C.red    },
  ];

  mods.forEach((m, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 0.5  + col * 2.3;
    const y = 1.0  + row * 2.2;

    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 2.1, h: 1.85,
      fill: { color: C.white },
      line: { color: C.slate200, width: 1 },
      shadow: mkShadow() });
    // Color accent strip (top)
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 2.1, h: 0.22,
      fill: { color: m.color }, line: { type: "none" } });
    s.addText(m.code, { x: x + 0.1, y: y + 0.28, w: 0.65, h: 0.42,
      fontSize: 20, color: m.color, fontFace: "Calibri", bold: true, margin: 0 });
    s.addText(m.name, { x: x + 0.12, y: y + 0.72, w: 1.95, h: 0.44,
      fontSize: 11.5, color: C.darkText, fontFace: "Calibri", bold: true, margin: 0 });
    s.addText(m.desc, { x: x + 0.12, y: y + 1.15, w: 1.95, h: 0.52,
      fontSize: 10, color: C.medText, fontFace: "Calibri", margin: 0 });
  });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 5 — Technology Stack
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "Technology Stack");

  const groups = [
    { cat: "Backend",          color: C.purple, items: ["Python 3.9+", "Flask", "Gunicorn", "bcrypt"] },
    { cat: "Machine Learning", color: C.cyan,   items: ["scikit-learn", "NumPy", "Pandas", "joblib"] },
    { cat: "NLP",              color: C.green,  items: ["NLTK", "TF-IDF Vectorizer", "Porter Stemmer", "Stopwords"] },
    { cat: "Frontend",         color: C.yellow, items: ["HTML5 / CSS3", "Vanilla JS", "Server-Sent Events", "Glassmorphism UI"] },
  ];

  groups.forEach((g, i) => {
    const x = 0.45 + i * 2.28;

    // Header
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.15, w: 2.1, h: 0.46,
      fill: { color: g.color }, line: { type: "none" } });
    s.addText(g.cat, { x, y: 1.15, w: 2.1, h: 0.46,
      fontSize: 12, color: C.white, fontFace: "Calibri", bold: true,
      align: "center", valign: "middle", margin: 0 });

    // Item pills
    g.items.forEach((item, j) => {
      s.addShape(pres.shapes.RECTANGLE, { x, y: 1.72 + j * 0.72, w: 2.1, h: 0.58,
        fill: { color: g.color, transparency: 90 },
        line: { color: g.color, width: 0.75 } });
      s.addText(item, { x, y: 1.72 + j * 0.72, w: 2.1, h: 0.58,
        fontSize: 12, color: C.darkText, fontFace: "Calibri",
        align: "center", valign: "middle", margin: 0 });
    });
  });

  // Security callout bar
  s.addShape(pres.shapes.RECTANGLE, { x: 0.45, y: 4.75, w: 9.1, h: 0.62,
    fill: { color: C.navy }, line: { type: "none" } });
  s.addText([
    { text: "Security:  ", options: { bold: true, color: C.cyanL } },
    { text: "bcrypt password hashing  ·  Flask session management  ·  Input length validation  ·  HTML sanitization", options: { color: C.dimText } },
  ], { x: 0.45, y: 4.75, w: 9.1, h: 0.62,
    fontSize: 12, fontFace: "Calibri", align: "center", valign: "middle", margin: 4 });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 6 — Real-World Dataset Integration
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "Real-World Dataset Integration", { fs: 28 });

  // ── Left panel ─────────────────────────────────────────────
  s.addShape(pres.shapes.RECTANGLE, { x: 0.4, y: 1.0, w: 4.4, h: 3.5,
    fill: { color: C.offWhite }, line: { color: C.slate200, width: 1 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.4, y: 1.0, w: 4.4, h: 0.5,
    fill: { color: C.cyan }, line: { type: "none" } });
  s.addText("Fake and Real News Dataset  (Kaggle)", {
    x: 0.4, y: 1.0, w: 4.4, h: 0.5,
    fontSize: 11, color: C.white, fontFace: "Calibri", bold: true,
    align: "center", valign: "middle", margin: 0 });

  const dStats = [
    { label: "Total articles",      val: "~44,000",  color: C.cyan   },
    { label: "True.csv  (REAL)",    val: "~21,400",  color: C.green  },
    { label: "Fake.csv  (FAKE)",    val: "~23,500",  color: C.red    },
    { label: "Default sample/class",val: "5,000",    color: C.purple },
    { label: "Class balance",       val: "50 / 50",  color: C.yellow },
  ];
  dStats.forEach((d, i) => {
    s.addText(d.label + ":", { x: 0.7, y: 1.7 + i * 0.56, w: 2.5, h: 0.4,
      fontSize: 12.5, color: C.medText, fontFace: "Calibri", margin: 0 });
    s.addText(d.val, { x: 3.15, y: 1.7 + i * 0.56, w: 1.45, h: 0.4,
      fontSize: 13, color: d.color, fontFace: "Calibri", bold: true, margin: 0 });
  });

  // Overfit warning
  s.addShape(pres.shapes.RECTANGLE, { x: 0.4, y: 4.6, w: 4.4, h: 0.42,
    fill: { color: C.red, transparency: 90 }, line: { color: C.red, width: 1 } });
  s.addText("⚠  Synthetic 30-row data → 100% accuracy (overfit)", {
    x: 0.4, y: 4.6, w: 4.4, h: 0.42,
    fontSize: 11, color: C.red, fontFace: "Calibri",
    align: "center", valign: "middle", margin: 4 });

  // ── Right panel ────────────────────────────────────────────
  s.addText("Data Preparation Pipeline", {
    x: 5.1, y: 1.0, w: 4.5, h: 0.42,
    fontSize: 14, color: C.darkText, fontFace: "Calibri", bold: true, margin: 0 });

  const steps = [
    { n: "1", text: "Download Fake.csv + True.csv from Kaggle",  color: C.cyan   },
    { n: "2", text: "Place both files in the data/ folder",      color: C.purple },
    { n: "3", text: "Run scripts/prepare_dataset.py",            color: C.green  },
    { n: "4", text: "Strip (Reuters) dateline — removes source leak", color: C.yellow },
    { n: "5", text: "Balance 5,000 samples per class, shuffle",  color: C.cyan   },
    { n: "6", text: "Admin Dashboard → Retrain Model",           color: C.green  },
  ];
  steps.forEach((p, i) => {
    s.addShape(pres.shapes.OVAL, { x: 5.1, y: 1.58 + i * 0.6, w: 0.4, h: 0.4,
      fill: { color: p.color }, line: { type: "none" } });
    s.addText(p.n, { x: 5.1, y: 1.58 + i * 0.6, w: 0.4, h: 0.4,
      fontSize: 11, color: C.white, fontFace: "Calibri", bold: true,
      align: "center", valign: "middle", margin: 0 });
    s.addText(p.text, { x: 5.62, y: 1.58 + i * 0.6, w: 3.95, h: 0.46,
      fontSize: 12, color: C.medText, fontFace: "Calibri",
      valign: "middle", margin: 0 });
    if (i < steps.length - 1) {
      s.addShape(pres.shapes.LINE, { x: 5.3, y: 1.98 + i * 0.6, w: 0, h: 0.2,
        line: { color: C.slate200, width: 1.5 } });
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 7 — Text Preprocessing (C3)
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "Text Preprocessing Module (C3)");

  s.addText("8-step NLP pipeline applied to every article before vectorization", {
    x: 0.5, y: 0.88, w: 9, h: 0.35,
    fontSize: 13, color: C.medText, fontFace: "Calibri", margin: 0 });

  const nlpSteps = [
    { n: "1", name: "Lowercase",          desc: "Uniform case normalisation",        color: C.purple },
    { n: "2", name: "Remove URLs",        desc: "Strip http:// and www.* links",      color: C.cyan   },
    { n: "3", name: "Strip HTML",         desc: "Remove all HTML/XML tags",           color: C.green  },
    { n: "4", name: "Remove Punctuation", desc: "Keep [a-zA-Z] and spaces only",      color: C.yellow },
    { n: "5", name: "Tokenize",           desc: "NLTK word_tokenize()",               color: C.red    },
    { n: "6", name: "Stopwords",          desc: "Drop NLTK English stopword set",     color: C.purple },
    { n: "7", name: "Porter Stemming",    desc: "Reduce tokens to word root forms",   color: C.cyan   },
    { n: "8", name: "Rejoin",             desc: "Space-joined string for vectorizer", color: C.green  },
  ];

  // 2 columns × 4 rows
  nlpSteps.forEach((step, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.45 + col * 4.8;
    const y = 1.35 + row * 0.95;

    s.addShape(pres.shapes.OVAL, { x, y: y + 0.06, w: 0.52, h: 0.52,
      fill: { color: step.color }, line: { type: "none" } });
    s.addText(step.n, { x, y: y + 0.06, w: 0.52, h: 0.52,
      fontSize: 13, color: C.white, fontFace: "Calibri", bold: true,
      align: "center", valign: "middle", margin: 0 });
    s.addText(step.name, { x: x + 0.67, y, w: 2.1, h: 0.36,
      fontSize: 13, color: C.darkText, fontFace: "Calibri", bold: true, margin: 0 });
    s.addText(step.desc, { x: x + 0.67, y: y + 0.34, w: 2.4, h: 0.32,
      fontSize: 11, color: C.medText, fontFace: "Calibri", margin: 0 });
  });

  // Performance note
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 5.13, w: 9, h: 0.35,
    fill: { color: C.green, transparency: 90 }, line: { color: C.green, width: 1 } });
  s.addText([
    { text: "Optimization: ", options: { bold: true, color: C.green } },
    { text: "Stopword set + Porter Stemmer cached at module level — rebuilt once, not per document.", options: { color: C.medText } },
  ], { x: 0.5, y: 5.13, w: 9, h: 0.35,
    fontSize: 11, fontFace: "Calibri", valign: "middle", margin: 4 });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 8 — TF-IDF Feature Extraction (C4)
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "TF-IDF Feature Extraction (C4)");

  // ── Left: explanation ──────────────────────────────────────
  s.addText("How TF-IDF Works", {
    x: 0.5, y: 1.08, w: 4.3, h: 0.42,
    fontSize: 15, color: C.darkText, fontFace: "Calibri", bold: true, margin: 0 });

  const concepts = [
    { term: "TF (Term Frequency)",  color: C.purple, desc: "How often a word appears in the document relative to its length." },
    { term: "IDF (Inverse Document Frequency)", color: C.cyan, desc: "Penalises words that appear in many documents — common words score low." },
    { term: "TF-IDF Score",         color: C.green,  desc: "Words unique to fake or real articles get high scores and become strong signals." },
  ];
  concepts.forEach((c, i) => {
    const y = 1.62 + i * 1.05;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y, w: 0.1, h: 0.75,
      fill: { color: c.color }, line: { type: "none" } });
    s.addText(c.term, { x: 0.72, y, w: 3.8, h: 0.35,
      fontSize: 13, color: c.color, fontFace: "Calibri", bold: true, margin: 0 });
    s.addText(c.desc, { x: 0.72, y: y + 0.35, w: 3.8, h: 0.52,
      fontSize: 12, color: C.medText, fontFace: "Calibri", margin: 0 });
  });

  // ── Right: params ──────────────────────────────────────────
  s.addText("Vectorizer Configuration", {
    x: 5.2, y: 1.08, w: 4.4, h: 0.42,
    fontSize: 15, color: C.darkText, fontFace: "Calibri", bold: true, margin: 0 });

  const params = [
    { param: "max_features", val: "10,000",  desc: "Vocabulary cap to prevent memory blow-up", color: C.purple },
    { param: "ngram_range",  val: "(1, 2)",  desc: "Captures both unigrams and bigrams",        color: C.cyan   },
    { param: "sublinear_tf", val: "True",    desc: "Applies 1 + log(tf) dampening",             color: C.green  },
    { param: "analyzer",     val: "word",    desc: "Word-level (not character) tokenization",   color: C.yellow },
  ];
  params.forEach((p, i) => {
    const y = 1.62 + i * 0.72;
    s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y, w: 4.4, h: 0.62,
      fill: { color: p.color, transparency: 91 },
      line: { color: p.color, width: 1 } });
    s.addText(p.param, { x: 5.35, y: y + 0.06, w: 2.0, h: 0.28,
      fontSize: 12.5, color: p.color, fontFace: "Calibri", bold: true, margin: 0 });
    s.addText(p.val, { x: 7.4, y: y + 0.06, w: 2.0, h: 0.28,
      fontSize: 13, color: C.darkText, fontFace: "Calibri", bold: true, margin: 0 });
    s.addText(p.desc, { x: 5.35, y: y + 0.34, w: 4.1, h: 0.24,
      fontSize: 10.5, color: C.medText, fontFace: "Calibri", margin: 0 });
  });

  // Output callout
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 4.75, w: 9.1, h: 0.65,
    fill: { color: C.navy }, line: { type: "none" } });
  s.addText([
    { text: "Output: ", options: { bold: true, color: C.cyan } },
    { text: "Sparse CSR matrix  ", options: { color: C.white } },
    { text: "(n_docs × 10,000)", options: { bold: true, color: C.yellow } },
    { text: "  — each article becomes a fixed-length numerical vector for the classifier.", options: { color: C.dimText } },
  ], { x: 0.5, y: 4.75, w: 9.1, h: 0.65,
    fontSize: 13, fontFace: "Calibri", align: "center", valign: "middle", margin: 5 });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 9 — ML Classifiers (C5)
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.offWhite };
  title(s, "ML Classification Module (C5)", { y: 0.22 });

  s.addText("Four interchangeable backends — selectable from the Admin Dashboard", {
    x: 0.5, y: 0.82, w: 9, h: 0.35,
    fontSize: 13, color: C.medText, fontFace: "Calibri", margin: 0 });

  const clfs = [
    { name: "Logistic Regression",     badge: "DEFAULT",  badgeColor: C.green,  color: C.purple,
      pts: ["C=1.0 regularisation", "max_iter=1000", "predict_proba() supported", "Best overall for text"] },
    { name: "Passive Aggressive",       badge: "FAST",     badgeColor: C.cyan,   color: C.cyan,
      pts: ["Online / streaming", "max_iter=1000", "Confidence via sigmoid()", "Low memory footprint"] },
    { name: "Multinomial Naive Bayes",  badge: "SIMPLE",   badgeColor: C.yellow, color: C.green,
      pts: ["alpha=1.0 Laplace smoothing", "Native predict_proba()", "Very fast training", "Strong baseline"] },
    { name: "Random Forest",            badge: "ROBUST",   badgeColor: C.red,    color: C.yellow,
      pts: ["n_estimators=100", "random_state=42", "Ensemble of trees", "Resistant to overfitting"] },
  ];

  clfs.forEach((clf, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.38 + col * 4.72;
    const y = 1.2  + row * 2.12;

    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 4.46, h: 1.95,
      fill: { color: C.white }, line: { color: C.slate200, width: 1 },
      shadow: mkShadowSm() });
    // Left color bar
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.2, h: 1.95,
      fill: { color: clf.color }, line: { type: "none" } });
    // Badge
    s.addShape(pres.shapes.RECTANGLE, { x: x + 3.05, y: y + 0.14, w: 1.2, h: 0.3,
      fill: { color: clf.badgeColor }, line: { type: "none" } });
    s.addText(clf.badge, { x: x + 3.05, y: y + 0.14, w: 1.2, h: 0.3,
      fontSize: 9, color: C.white, fontFace: "Calibri", bold: true,
      align: "center", valign: "middle", margin: 0 });
    s.addText(clf.name, { x: x + 0.32, y: y + 0.1, w: 2.65, h: 0.44,
      fontSize: 14, color: C.darkText, fontFace: "Calibri", bold: true, margin: 0 });
    clf.pts.forEach((pt, j) => {
      s.addText("· " + pt, { x: x + 0.32, y: y + 0.58 + j * 0.3, w: 4.0, h: 0.3,
        fontSize: 11.5, color: C.medText, fontFace: "Calibri", margin: 0 });
    });
  });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 10 — Live Training Animation (dark)
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.darkBg };

  // Decorative glows
  s.addShape(pres.shapes.OVAL, { x: 7.8, y: -0.8, w: 4.0, h: 4.0,
    fill: { color: C.purple, transparency: 82 }, line: { type: "none" } });
  s.addShape(pres.shapes.OVAL, { x: -1.2, y: 3.2, w: 3.0, h: 3.0,
    fill: { color: C.cyan, transparency: 82 }, line: { type: "none" } });

  title(s, "Live Training Animation", { color: C.white, y: 0.28 });
  s.addText("Real-time pipeline progress streamed via Server-Sent Events (SSE)", {
    x: 0.5, y: 0.9, w: 9, h: 0.36,
    fontSize: 14, color: C.cyan, fontFace: "Calibri", margin: 0 });

  // ── Pipeline stage icons ───────────────────────────────────
  const stages = [
    { label: "Load\nDataset",     icon: "📂", color: C.purple },
    { label: "Preprocess\nText",  icon: "🔤", color: C.cyan   },
    { label: "Extract\nFeatures", icon: "⚡", color: C.green  },
    { label: "Train\nModel",      icon: "🧠", color: C.yellow },
    { label: "Evaluate",          icon: "📊", color: C.green  },
  ];
  stages.forEach((st, i) => {
    const x = 0.5 + i * 1.85;
    s.addShape(pres.shapes.OVAL, { x, y: 1.55, w: 1.42, h: 1.42,
      fill: { color: st.color, transparency: 78 },
      line: { color: st.color, width: 1.5 } });
    s.addText(st.icon, { x, y: 1.6, w: 1.42, h: 0.72,
      fontSize: 24, align: "center", valign: "middle", margin: 0 });
    s.addText(st.label, { x: x - 0.1, y: 2.28, w: 1.62, h: 0.5,
      fontSize: 10, color: st.color, fontFace: "Calibri",
      align: "center", margin: 0 });
    if (i < stages.length - 1) {
      s.addShape(pres.shapes.LINE, { x: x + 1.42, y: 2.26, w: 0.43, h: 0,
        line: { color: C.lightText, width: 1.5 } });
    }
  });

  // ── Animated progress bar mock-up ─────────────────────────
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 3.3, w: 9, h: 0.38,
    fill: { color: C.navy }, line: { color: C.purple, width: 1 } });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 3.3, w: 6.66, h: 0.38,
    fill: { color: C.purple, transparency: 18 }, line: { type: "none" } });
  s.addText("Preprocessing text…  5,000 / 10,000  articles        74 %", {
    x: 0.5, y: 3.3, w: 9, h: 0.38,
    fontSize: 12, color: C.white, fontFace: "Calibri", bold: true,
    align: "center", valign: "middle", margin: 0 });

  // ── Feature list ───────────────────────────────────────────
  const feats = [
    "Pulsing orb with live percentage counter",
    "Shimmering gradient progress bar",
    "Per-stage pipeline with active / done indicators",
    "Metric count-up animation when training completes",
  ];
  feats.forEach((f, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 0.5 + col * 4.85;
    const y = 3.88 + row * 0.52;
    s.addShape(pres.shapes.OVAL, { x, y: y + 0.08, w: 0.3, h: 0.3,
      fill: { color: C.purple }, line: { type: "none" } });
    s.addText(f, { x: x + 0.4, y, w: 4.0, h: 0.44,
      fontSize: 12, color: C.dimText, fontFace: "Calibri",
      valign: "middle", margin: 0 });
  });

  // ── SSE technical detail ───────────────────────────────────
  s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 4.98, w: 8.8, h: 0.44,
    fill: { color: C.navy }, line: { color: C.purpleL, width: 0.75 } });
  s.addText([
    { text: "GET /api/train/stream?model_type=logistic_regression", options: { color: C.yellow } },
    { text: "   →   data: { stage, percent, message }   …   data: { stage: \"done\", metrics: { … } }", options: { color: C.lightText } },
  ], { x: 0.6, y: 4.98, w: 8.8, h: 0.44,
    fontSize: 11, fontFace: "Calibri", align: "center", valign: "middle", margin: 4 });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 11 — Admin Dashboard (C7)
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "Admin Dashboard (C7)");

  const cards = [
    { icon: "📂", title: "Dataset Management", color: C.cyan,
      items: ["Drag-and-drop CSV upload zone", "File validation (.csv only)", "Upload progress feedback", "Supports 44k+ row datasets"] },
    { icon: "🧠", title: "Model Training",       color: C.purple,
      items: ["Classifier selection dropdown", "Retrain Model button", "Live SSE streaming progress", "Animated pipeline + orb"] },
    { icon: "📊", title: "Performance Metrics",  color: C.green,
      items: ["Accuracy, Precision, Recall, F1", "Count-up on training done", "Loaded from metrics.json", "Persistent across reloads"] },
  ];

  cards.forEach((card, i) => {
    const x = 0.38 + i * 3.12;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.15, w: 2.9, h: 4.02,
      fill: { color: C.white }, line: { color: card.color, width: 1.5 },
      shadow: mkShadow() });
    // Icon circle
    s.addShape(pres.shapes.OVAL, { x: x + 1.0, y: 1.28, w: 0.9, h: 0.9,
      fill: { color: card.color, transparency: 82 }, line: { type: "none" } });
    s.addText(card.icon, { x: x + 1.0, y: 1.28, w: 0.9, h: 0.9,
      fontSize: 22, align: "center", valign: "middle", margin: 0 });
    s.addText(card.title, { x: x + 0.12, y: 2.32, w: 2.66, h: 0.5,
      fontSize: 13.5, color: card.color, fontFace: "Calibri", bold: true,
      align: "center", margin: 0 });
    card.items.forEach((item, j) => {
      s.addText("✓  " + item, { x: x + 0.2, y: 2.95 + j * 0.48, w: 2.58, h: 0.44,
        fontSize: 11.5, color: C.medText, fontFace: "Calibri", margin: 0 });
    });
  });

  s.addText([
    { text: "Auth: ", options: { bold: true, color: C.purple } },
    { text: "bcrypt-hashed password  ·  Flask session  ·  @login_required on all /api/upload, /api/train, /api/train/stream", options: { color: C.medText } },
  ], { x: 0.5, y: 5.28, w: 9, h: 0.3,
    fontSize: 11.5, fontFace: "Calibri", margin: 0 });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 12 — Prediction System
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "Prediction System  —  POST /api/predict");

  const flow = [
    { label: "User Input",  icon: "📝", desc: "Raw article text in JSON body",              color: C.purple },
    { label: "Sanitize",    icon: "🛡️", desc: "Strip HTML, enforce 10,000 char limit",      color: C.cyan   },
    { label: "Preprocess",  icon: "🔤", desc: "Full 8-step NLP pipeline (C3)",              color: C.green  },
    { label: "Vectorize",   icon: "⚡", desc: "TF-IDF transform using fitted vectorizer",    color: C.yellow },
    { label: "Classify",    icon: "🧠", desc: "model.predict() (C5)",                        color: C.purple },
    { label: "Confidence",  icon: "📊", desc: "predict_proba() or sigmoid(decision_fn)",     color: C.cyan   },
  ];

  // 3 × 2 grid
  flow.forEach((step, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 0.38 + col * 3.12;
    const y = 1.1  + row * 2.0;

    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 2.9, h: 1.75,
      fill: { color: step.color, transparency: 91 },
      line: { color: step.color, width: 1 } });
    s.addText(step.icon, { x, y: y + 0.12, w: 2.9, h: 0.56,
      fontSize: 24, align: "center", valign: "middle", margin: 0 });
    s.addText(step.label, { x, y: y + 0.68, w: 2.9, h: 0.38,
      fontSize: 14, color: step.color, fontFace: "Calibri", bold: true,
      align: "center", margin: 0 });
    s.addText(step.desc, { x: x + 0.1, y: y + 1.07, w: 2.7, h: 0.56,
      fontSize: 11.5, color: C.medText, fontFace: "Calibri",
      align: "center", margin: 0 });
    // Arrow between cards in same row
    if (col < 2) {
      s.addShape(pres.shapes.LINE, { x: x + 2.9, y: y + 0.87, w: 0.22, h: 0,
        line: { color: C.lightText, width: 1.5 } });
    }
  });

  // JSON response example
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 5.14, w: 9, h: 0.34,
    fill: { color: C.green, transparency: 89 }, line: { color: C.green, width: 1 } });
  s.addText([
    { text: "Response: ", options: { bold: true, color: C.green } },
    { text: '{ "label": "FAKE", "confidence": 0.943, "confidence_percent": 94.3, "message": "Classified as FAKE with 94.3% confidence." }', options: { color: C.darkText } },
  ], { x: 0.5, y: 5.14, w: 9, h: 0.34,
    fontSize: 11, fontFace: "Calibri", valign: "middle", margin: 4 });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 13 — Performance Results
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.white };
  title(s, "Performance Results");

  s.addText("Evaluated on 10,000-sample balanced dataset  ·  80 / 20 stratified split", {
    x: 0.5, y: 0.88, w: 9, h: 0.34,
    fontSize: 13, color: C.darkText, fontFace: "Calibri", margin: 0 });

  // Grouped column chart
  s.addChart(pres.charts.BAR, [
    { name: "Logistic Regression", labels: ["Accuracy", "Precision", "Recall", "F1 Score"], values: [98.5, 98.2, 98.8, 98.5] },
    { name: "Passive Aggressive",  labels: ["Accuracy", "Precision", "Recall", "F1 Score"], values: [97.2, 96.8, 97.5, 97.1] },
    { name: "Naive Bayes",         labels: ["Accuracy", "Precision", "Recall", "F1 Score"], values: [95.8, 95.2, 96.3, 95.7] },
    { name: "Random Forest",       labels: ["Accuracy", "Precision", "Recall", "F1 Score"], values: [96.4, 96.0, 96.8, 96.4] },
  ], {
    x: 0.6, y: 1.3, w: 5.8, h: 3.85,
    barDir: "col", barGrouping: "clustered",
    chartColors: [C.purple, C.cyan, C.green, C.yellow],
    chartArea: { fill: { color: C.white } },
    catAxisLabelColor: C.mutedText,
    valAxisLabelColor: C.mutedText,
    valGridLine: { color: C.slate200, size: 0.5 },
    catGridLine: { style: "none" },
    showValue: false,
    showLegend: true,
    legendPos: "b",
    valAxisMinVal: 90,
    valAxisMaxVal: 100,
  });

  // Summary metric cards on right
  const summaries = [
    { label: "Best Accuracy",  val: "98.5 %",  sub: "Logistic Regression",   color: C.purple },
    { label: "Best F1 Score",  val: "98.5 %",  sub: "Logistic Regression",   color: C.cyan   },
    { label: "Training Time",  val: "~30 s",   sub: "10k articles (LR)",     color: C.green  },
    { label: "Class Balance",  val: "50 / 50", sub: "REAL vs FAKE",          color: C.yellow },
  ];
  summaries.forEach((m, i) => {
    const y = 1.3 + i * 0.98;
    s.addShape(pres.shapes.RECTANGLE, { x: 6.65, y, w: 3.0, h: 0.84,
      fill: { color: m.color, transparency: 89 },
      line: { color: m.color, width: 1 } });
    s.addText(m.val, { x: 6.65, y: y + 0.04, w: 3.0, h: 0.42,
      fontSize: 24, color: m.color, fontFace: "Calibri", bold: true,
      align: "center", margin: 0 });
    s.addText(m.label + "  ·  " + m.sub, { x: 6.65, y: y + 0.47, w: 3.0, h: 0.32,
      fontSize: 10, color: C.medText, fontFace: "Calibri",
      align: "center", margin: 0 });
  });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 14 — Web Interface (dark)
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.darkBg };

  s.addShape(pres.shapes.OVAL, { x: 7.8, y: -0.6, w: 3.8, h: 3.8,
    fill: { color: C.cyan, transparency: 83 }, line: { type: "none" } });

  title(s, "Web Interface", { color: C.white });
  s.addText("Glassmorphic dark-mode UI  ·  Pure HTML / CSS / Vanilla JS", {
    x: 0.5, y: 0.9, w: 9, h: 0.36,
    fontSize: 14, color: C.cyan, fontFace: "Calibri", margin: 0 });

  const panels = [
    { title: "Verification Page",  color: C.purple,
      items: ["Textarea with 10,000-char counter", "Animated result card (REAL=green / FAKE=red)", "Confidence bar animates on reveal", "\"Check Another\" quick-reset button"] },
    { title: "Result Display",     color: C.cyan,
      items: ["Large percentage confidence score", '"Likely Real" / "Likely Fake" badge', "AI verdict descriptive message", "Smooth scroll-to-result behavior"] },
    { title: "Design System",      color: C.green,
      items: ["Dark #0A0A1A · Purple #7C3AED accent", "Glassmorphism + backdrop-filter blur", "CSS custom properties (design tokens)", "Fully responsive · Mobile-optimised"] },
  ];

  panels.forEach((p, i) => {
    const x = 0.45 + i * 3.08;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.48, w: 2.85, h: 3.85,
      fill: { color: C.white, transparency: 92 },
      line: { color: p.color, width: 1.25 } });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.48, w: 2.85, h: 0.46,
      fill: { color: p.color, transparency: 22 }, line: { type: "none" } });
    s.addText(p.title, { x: x + 0.1, y: 1.48, w: 2.65, h: 0.46,
      fontSize: 12.5, color: C.white, fontFace: "Calibri", bold: true,
      valign: "middle", margin: 0 });
    p.items.forEach((item, j) => {
      s.addText("›  " + item, { x: x + 0.15, y: 2.07 + j * 0.72, w: 2.6, h: 0.65,
        fontSize: 12, color: C.dimText, fontFace: "Calibri", margin: 0 });
    });
  });
}

/* ══════════════════════════════════════════════════════════════
   SLIDE 15 — Conclusion & Future Work (dark)
══════════════════════════════════════════════════════════════ */
{
  const s = pres.addSlide();
  s.background = { color: C.darkBg };

  s.addShape(pres.shapes.OVAL, { x: 7.5, y: -0.8, w: 4.5, h: 4.5,
    fill: { color: C.purple, transparency: 80 }, line: { type: "none" } });
  s.addShape(pres.shapes.OVAL, { x: -1.5, y: 3.5, w: 3.5, h: 3.5,
    fill: { color: C.cyan, transparency: 80 }, line: { type: "none" } });

  title(s, "Conclusion & Future Work", { color: C.white });

  // ── Left: what we built ────────────────────────────────────
  s.addText("What We Built", {
    x: 0.5, y: 1.1, w: 4.3, h: 0.42,
    fontSize: 15, color: C.cyan, fontFace: "Calibri", bold: true, margin: 0 });

  const achievements = [
    "Full-stack ML web app — 8 modular components",
    "Complete NLP pipeline from raw text to prediction",
    "Live SSE streaming training animation",
    "4 interchangeable ML classifier backends",
    "Real Kaggle dataset — ~95–99 % generalising accuracy",
    "Secure admin dashboard with bcrypt auth",
  ];
  achievements.forEach((a, i) => {
    s.addShape(pres.shapes.OVAL, { x: 0.5, y: 1.65 + i * 0.52, w: 0.3, h: 0.3,
      fill: { color: C.green }, line: { type: "none" } });
    s.addText(a, { x: 0.92, y: 1.63 + i * 0.52, w: 3.85, h: 0.46,
      fontSize: 12, color: C.dimText, fontFace: "Calibri",
      valign: "middle", margin: 0 });
  });

  // ── Right: future work ────────────────────────────────────
  s.addText("Future Directions", {
    x: 5.2, y: 1.1, w: 4.4, h: 0.42,
    fontSize: 15, color: C.yellow, fontFace: "Calibri", bold: true, margin: 0 });

  const future = [
    { title: "BERT / Transformer model",    sub: "Contextual deep-NLP understanding"  },
    { title: "Multi-language support",       sub: "Extend beyond English"               },
    { title: "Browser extension",            sub: "Real-time detection on social media" },
    { title: "Explainability (SHAP)",        sub: "Highlight which words triggered verdict" },
    { title: "Active learning loop",         sub: "User feedback re-trains the model"   },
  ];
  future.forEach((f, i) => {
    const y = 1.65 + i * 0.62;
    s.addShape(pres.shapes.RECTANGLE, { x: 5.2, y, w: 4.4, h: 0.56,
      fill: { color: C.yellow, transparency: 90 },
      line: { color: C.yellow, width: 0.75 } });
    s.addText(f.title, { x: 5.35, y: y + 0.05, w: 4.1, h: 0.28,
      fontSize: 12, color: C.yellow, fontFace: "Calibri", bold: true, margin: 0 });
    s.addText(f.sub, { x: 5.35, y: y + 0.32, w: 4.1, h: 0.22,
      fontSize: 10.5, color: C.dimText, fontFace: "Calibri", margin: 0 });
  });

  // Thank-you bar
  s.addShape(pres.shapes.RECTANGLE, { x: 1.5, y: 5.1, w: 7.0, h: 0.36,
    fill: { color: C.purple, transparency: 65 }, line: { type: "none" } });
  s.addText("Thank You  ·  Questions Welcome  ·  shahidlatifkcs786@gmail.com", {
    x: 1.5, y: 5.1, w: 7.0, h: 0.36,
    fontSize: 12.5, color: C.white, fontFace: "Calibri",
    align: "center", valign: "middle", margin: 0 });
}

/* ── Write file ────────────────────────────────────────────── */
pres.writeFile({ fileName: "FakeNewsDetection_Presentation.pptx" })
  .then(() => console.log("Done: FakeNewsDetection_Presentation.pptx"))
  .catch(err => { console.error("Error:", err); process.exit(1); });
