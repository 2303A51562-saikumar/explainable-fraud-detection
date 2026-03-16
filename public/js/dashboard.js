// ── Data ─────────────────────────────────────────
const MODELS = [
  { name: 'Log. Reg.',    acc: 92.6, fp: 96, fr: 89, ff: 92, s: 'SMOTE'      },
  { name: 'Dec. Tree',   acc: 99.9, fp: 72, fr: 78, ff: 75, s: 'SMOTE+HT'   },
  { name: 'Rand. Forest',acc: 99.9, fp: 87, fr: 59, ff: 71, s: 'SMOTE+HT'   },
  { name: 'XGBoost',     acc: 99.9, fp: 80, fr: 81, ff: 80, s: 'SMOTE+HT'   },
  { name: 'SVM',         acc: 94.8, fp:100, fr: 84, ff: 91, s: 'Undersample' },
  { name: 'Naïve Bayes', acc: 97.7, fp:  6, fr: 87, ff: 12, s: 'SMOTE'      },
  { name: 'KNN',         acc: 99.9, fp: 83, fr: 80, ff: 81, s: 'SMOTE'      },
  { name: 'Neural Net',  acc: 99.9, fp: 64, fr: 79, ff: 71, s: 'SMOTE'      },
];
const FULL_MODELS = [
  { name:'Logistic Regression', acc:'92.57%', fp:96, fr:89, ff:92, s:'SMOTE'      },
  { name:'Decision Tree',       acc:'99.91%', fp:72, fr:78, ff:75, s:'SMOTE+HT'   },
  { name:'Random Forest',       acc:'99.92%', fp:87, fr:59, ff:71, s:'SMOTE+HT'   },
  { name:'XGBoost',             acc:'99.93%', fp:80, fr:81, ff:80, s:'SMOTE+HT'   },
  { name:'SVM',                 acc:'94.81%', fp:100,fr:84, ff:91, s:'Undersample' },
  { name:'Naïve Bayes',         acc:'97.73%', fp:6,  fr:87, ff:12, s:'SMOTE'      },
  { name:'KNN',                 acc:'99.94%', fp:83, fr:80, ff:81, s:'SMOTE'      },
  { name:'Neural Networks',     acc:'99.91%', fp:64, fr:79, ff:71, s:'SMOTE'      },
];
const SHAP = [
  {n:'V14',v:.82,d:'neg'},{n:'V12',v:.71,d:'neg'},{n:'V4', v:.58,d:'pos'},
  {n:'V10',v:.44,d:'neg'},{n:'V17',v:.38,d:'neg'},{n:'V11',v:.29,d:'pos'},
  {n:'Amt', v:.12,d:'pos'},{n:'V22',v:.07,d:'neg'},
];
const SHAP_LOCAL = [
  {n:'V14',v:.72,d:'neg'},{n:'V12',v:.61,d:'neg'},{n:'V4', v:.44,d:'pos'},
  {n:'V9', v:.28,d:'neg'},{n:'V3', v:.19,d:'pos'},{n:'V17',v:.11,d:'neg'},
];
const LIME_KNN = [
  {n:'V12',v:.41,d:'fraud'},{n:'V14',v:.35,d:'fraud'},{n:'V4', v:.28,d:'fraud'},
  {n:'V8', v:.22,d:'legit'},{n:'V28',v:.18,d:'legit'},{n:'V26',v:.08,d:'legit'},
];
const LIME_LR = [
  {n:'V14',v:.55,d:'fraud'},{n:'V12',v:.48,d:'fraud'},{n:'V3', v:.31,d:'fraud'},
  {n:'V16',v:.24,d:'legit'},{n:'V8', v:.17,d:'legit'},{n:'V2', v:.09,d:'legit'},
];

// ── Helpers ───────────────────────────────────────
function chipScore(v) {
  const cls = v >= 80 ? 'chip-green' : v >= 60 ? 'chip-amber' : 'chip-red';
  return `<span class="chip ${cls}">${v}%</span>`;
}

function makeBars(containerId, items, color) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = items.map(i =>
    `<div class="bar-row">
      <div class="bar-name">${i.name}</div>
      <div class="bar-track"><div class="bar-fill" style="width:${i.pct}%;background:${color}"></div></div>
      <div class="bar-val">${i.val}</div>
    </div>`
  ).join('');
}

function makeFeatBars(containerId, feats) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = feats.map(f => {
    const isPos  = f.d === 'pos' || f.d === 'legit';
    const color  = isPos ? 'var(--green)' : 'var(--red)';
    const label  = f.d === 'fraud' ? 'fraud' : f.d === 'legit' ? 'legit' : f.d;
    const chipCls= isPos ? 'chip-green' : 'chip-red';
    return `<div class="feat-row">
      <div class="feat-name">${f.n}</div>
      <div class="feat-bar"><div style="height:100%;border-radius:3px;width:${f.v*100}%;background:${color}"></div></div>
      <div class="feat-val">${f.v.toFixed(2)}</div>
      <span class="chip ${chipCls}" style="font-size:9px">${label}</span>
    </div>`;
  }).join('');
}

// ── Navigation ────────────────────────────────────
const TITLES = {
  overview: 'Overview',
  fraud:    'Fraud Analysis',
  models:   'Model Metrics',
  shap:     'SHAP Values',
  lime:     'LIME Local',
  dataset:  'Dataset',
};
const built = {};

function navTo(id, btn) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + id).classList.add('active');
  btn.classList.add('active');
  document.getElementById('page-title').textContent = TITLES[id] || id;
  if (!built[id]) { built[id] = true; buildPanel(id); }
}

// ── Panel builders ────────────────────────────────
function buildPanel(id) {
  if (id === 'overview') buildOverview();
  if (id === 'fraud')    buildFraud();
  if (id === 'models')   buildModels();
  if (id === 'shap')     buildShap();
  if (id === 'lime')     buildLime();
}

function buildOverview() {
  makeBars('bar-accuracy',
    MODELS.map(m => ({ name: m.name, pct: ((m.acc - 90) / 10) * 100, val: m.acc.toFixed(1) + '%' })),
    '#3b82f6');
  makeBars('bar-shap',
    SHAP.map(f => ({ name: f.n, pct: f.v * 100, val: f.v.toFixed(2) })),
    '#8b5cf6');
  makeBars('bar-f1',
    MODELS.map(m => ({ name: m.name, pct: m.ff, val: m.ff + '%' })),
    '#10b981');
}

function buildFraud() {
  new Chart(document.getElementById('chart-dist'), {
    type: 'doughnut',
    data: {
      labels: ['Non-fraud', 'Fraud'],
      datasets: [{ data: [284315, 492], backgroundColor: ['#3b82f6','#ef4444'], borderWidth: 0 }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
  });

  new Chart(document.getElementById('chart-pr'), {
    type: 'bar',
    data: {
      labels: MODELS.map(m => m.name),
      datasets: [
        { label: 'Precision', data: MODELS.map(m => m.fp), backgroundColor: '#3b82f6' },
        { label: 'Recall',    data: MODELS.map(m => m.fr), backgroundColor: '#10b981' },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { min: 0, max: 110, ticks: { font: { size: 10 } } }, x: { ticks: { font: { size: 10 } } } }
    }
  });

  const tbody = document.getElementById('model-tbody');
  if (tbody) tbody.innerHTML = FULL_MODELS.map(m =>
    `<tr>
      <td>${m.name}</td>
      <td style="font-family:monospace;font-size:11px">${m.acc}</td>
      <td>${chipScore(m.fp)}</td>
      <td>${chipScore(m.fr)}</td>
      <td>${chipScore(m.ff)}</td>
      <td style="font-size:11px;color:var(--text3)">${m.s}</td>
    </tr>`
  ).join('');
}

function buildModels() {
  new Chart(document.getElementById('chart-f1bar'), {
    type: 'bar',
    data: {
      labels: MODELS.map(m => m.name),
      datasets: [{
        label: 'Fraud F1',
        data: MODELS.map(m => m.ff),
        backgroundColor: MODELS.map(m => m.ff >= 80 ? '#10b981' : m.ff >= 60 ? '#f59e0b' : '#ef4444'),
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: { x: { min: 0, max: 100, ticks: { font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } }
    }
  });

  new Chart(document.getElementById('chart-scatter'), {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Models',
        data: MODELS.map(m => ({ x: m.fp, y: m.ff })),
        backgroundColor: '#8b5cf6',
        pointRadius: 7,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => `${MODELS[c.dataIndex].name}: P=${c.parsed.x}% F1=${c.parsed.y}%` } }
      },
      scales: {
        x: { min: 0, max: 110, title: { display: true, text: 'Fraud Precision (%)', font: { size: 10 } } },
        y: { min: 0, max: 100, title: { display: true, text: 'Fraud F1 (%)',       font: { size: 10 } } }
      }
    }
  });
}

function buildShap() {
  makeFeatBars('shap-global-bars', SHAP);
  makeFeatBars('shap-local-bars',  SHAP_LOCAL);
}

function buildLime() {
  makeFeatBars('lime-knn-bars', LIME_KNN);
  makeFeatBars('lime-lr-bars',  LIME_LR);
}

// ── Logout ────────────────────────────────────────
async function doLogout() {
  try {
    const res  = await fetch('/api/auth/logout', { method: 'POST' });
    const data = await res.json();
    if (data.success) window.location.href = data.redirect;
  } catch (e) {
    window.location.href = '/login';
  }
}

// ── Load user info ────────────────────────────────
async function loadUser() {
  try {
    const res  = await fetch('/api/auth/me');
    const data = await res.json();
    if (!data.success) { window.location.href = '/login'; return; }
    const u = data.user;
    document.getElementById('user-name').textContent   = u.name;
    document.getElementById('user-role').textContent   = u.role;
    document.getElementById('user-avatar').textContent =
      u.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  } catch (e) {
    window.location.href = '/login';
  }
}

// ── Init ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadUser();
  built['overview'] = true;
  buildOverview();
});
