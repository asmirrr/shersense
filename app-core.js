import { VERSES } from './data.js';
import { START_CASH, changePct, createMarket } from './engine.js';

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const STORAGE_KEY = 'shersense:book:v1';
const TICK_MS = 2400;
const VIEWS = ['terminal', 'lab', 'method'];
const sampleTickers = new Set(VERSES.map((verse) => verse.ticker));

const fmt = (value, digits = 0) => {
  if (!Number.isFinite(value)) return '—';
  return Number(value).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};

const fmtPrice = (value) => fmt(value, 1);

const withSign = (value, digits = 0) => {
  if (!Number.isFinite(value)) return '—';
  const sign = value > 0.0000001 ? '+' : value < -0.0000001 ? '−' : '';
  return `${sign}${fmt(Math.abs(value), digits)}`;
};

const pct = (value, digits = 1) => {
  if (!Number.isFinite(value)) return '—';
  const sign = value > 0.00005 ? '+' : value < -0.00005 ? '−' : '';
  return `${sign}${fmt(Math.abs(value), digits)}%`;
};

const trendClass = (value, epsilon = 0.0001) => {
  if (value > epsilon) return 'is-up';
  if (value < -epsilon) return 'is-down';
  return 'is-flat';
};

const trendToTone = (trend) => (trend === 'is-up' ? 'up' : trend === 'is-down' ? 'down' : 'flat');

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

const state = {
  assets: createMarket(VERSES),
  selected: 'GHLB',
  timeframe: '1M',
  running: true,
  session: 60,
  qty: 5,
  cash: START_CASH,
  positions: {},
  view: 'terminal',
  lab: null,
  chartPoints: [],
  positionSig: '__init__',
  toastTimer: 0,
};

// ---------------------------------------------------------------------------
// DOM references
// ---------------------------------------------------------------------------

const topEquity = $('#top-equity');
const topCash = $('#top-cash');
const tapeEl = $('#tape');
const tapeTrack = $('#tape-track');
const sessionChip = $('#session-chip');
const pauseBtn = $('#pause-btn');
const pauseLabel = $('#pause-label');

const verseCard = $('#verse-card');
const chartSvg = $('#price-chart');
const chartPlot = $('#chart-plot');
const chartDot = $('#chart-dot');
const chartCross = $('#chart-cross');
const chartTooltip = $('#chart-tooltip');
const yAxis = $('#y-axis');
const chartPrice = $('#chart-price');
const chartChange = $('#chart-change');
const chartTarget = $('#chart-target');
const chartGap = $('#chart-gap');
const sherScore = $('#sher-score');
const signalBadge = $('#signal-badge');
const factorBars = $('#factor-bars');
const deskNote = $('#desk-note');
const rangeBtns = $$('.range-btn');
const marketList = $('#market-list');

const ticketTicker = $('#ticket-ticker');
const ticketLast = $('#ticket-last');
const qtyInput = $('#qty-input');
const qtyChips = $$('.qty-chips button');
const buyBtn = $('#buy-btn');
const sellBtn = $('#sell-btn');
const buyQty = $('#buy-qty');
const buySub = $('#buy-sub');
const sellQty = $('#sell-qty');
const sellSub = $('#sell-sub');
const ticketHint = $('#ticket-hint');

const portfolioEquity = $('#portfolio-equity');
const portfolioReturn = $('#portfolio-return');
const portfolioPnl = $('#portfolio-pnl');
const portfolioCash = $('#portfolio-cash');
const portfolioInvested = $('#portfolio-invested');
const portfolioCount = $('#portfolio-count');
const positionsList = $('#positions-list');

const labForm = $('#lab-form');
const labText = $('#lab-text');
const labError = $('#lab-error');
const labResult = $('#lab-result');
const labResultPanel = $('#lab-result-panel');

const toastEl = $('#toast');

// ---------------------------------------------------------------------------
// Book persistence
// ---------------------------------------------------------------------------

function loadBook() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || saved.v !== 1) return;

    if (Number.isFinite(saved.cash) && saved.cash >= 0) {
      state.cash = saved.cash;
    }

    if (saved.positions && typeof saved.positions === 'object') {
      const next = {};
      for (const ticker of sampleTickers) {
        const entry = saved.positions[ticker];
        if (!entry) continue;
        const qty = Math.floor(Number(entry.qty));
        const avg = Number(entry.avg);
        if (Number.isFinite(qty) && qty > 0 && Number.isFinite(avg) && avg > 0) {
          next[ticker] = { qty: Math.min(qty, 100000), avg };
        }
      }
      state.positions = next;
    }
  } catch {
    // A broken or blocked store should never stop the toy from running.
  }
}

function saveBook() {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ v: 1, cash: state.cash, positions: state.positions }),
    );
  } catch {
    // Private browsing or a full store: keep playing in memory.
  }
}

// ---------------------------------------------------------------------------
// Assets and derived numbers
// ---------------------------------------------------------------------------

function getAsset(ticker) {
  return state.assets.find((asset) => asset.ticker === ticker);
}

function selectedAsset() {
  return getAsset(state.selected) || state.assets[0];
}

function maxAffordable(asset) {
  return Math.min(999, Math.max(0, Math.floor((state.cash + 1e-9) / asset.price)));
}

function gapSentence(gap) {
  const abs = Math.abs(gap);
  if (abs < 0.05) return 'Last price is essentially at the model target.';
  return `Last price is ${abs.toFixed(1)}% ${gap >= 0 ? 'below' : 'above'} the model target.`;
}

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------

function showToast(message, tone = 'ok') {
  toastEl.textContent = message;
  toastEl.dataset.tone = tone;
  toastEl.classList.add('is-visible');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 3000);
}

// ---------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------

let viewRefresh = () => {};

function registerViewRefresh(callback) {
  viewRefresh = callback;
}

function setView(view, { updateHash = true } = {}) {
  const nextView = VIEWS.includes(view) ? view : 'terminal';
  state.view = nextView;

  for (const name of VIEWS) {
    const panel = document.getElementById(`view-${name}`);
    const tab = document.getElementById(`tab-${name}`);
    const active = name === nextView;
    panel.hidden = !active;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }

  if (updateHash) {
    try {
      window.history.replaceState(null, '', `#${nextView}`);
    } catch {
      // Hash updates are a convenience, not a requirement.
    }
  }

  if (nextView === 'terminal') viewRefresh();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function viewFromHash() {
  const hash = window.location.hash.replace('#', '');
  return VIEWS.includes(hash) ? hash : 'terminal';
}

// ---------------------------------------------------------------------------
// Ticker tape
// ---------------------------------------------------------------------------

function buildTape() {
  const items = state.assets
    .map(
      (asset) => `
        <span class="tape-item" data-tape-ticker="${asset.ticker}">
          <b>${asset.ticker}</b>
          <span class="tape-price">—</span>
          <span class="tape-chg is-flat">—</span>
        </span>`,
    )
    .join('');

  tapeTrack.innerHTML = `
    <div class="tape-group">${items}</div>
    <div class="tape-group" aria-hidden="true">${items}</div>`;
}

function updateSession() {
  sessionChip.textContent = `S ${String(state.session).padStart(3, '0')}`;
}

function updateTape() {
  for (const item of $$('.tape-item', tapeTrack)) {
    const asset = getAsset(item.dataset.tapeTicker);
    if (!asset) continue;
    const change = changePct(asset);
    item.querySelector('.tape-price').textContent = fmtPrice(asset.price);
    const changeEl = item.querySelector('.tape-chg');
    changeEl.textContent = pct(change);
    changeEl.className = `tape-chg ${trendClass(change)}`;
  }
}

function toggleMarket() {
  state.running = !state.running;
  tapeEl.classList.toggle('is-paused', !state.running);
  pauseBtn.classList.toggle('is-paused', !state.running);
  pauseBtn.setAttribute('aria-label', state.running ? 'Pause simulated market' : 'Resume simulated market');
  pauseLabel.textContent = state.running ? 'Pause' : 'Resume';
  showToast(state.running ? 'Simulated tape running.' : 'Simulated tape paused.');
}

// ---------------------------------------------------------------------------
// Market list
// ---------------------------------------------------------------------------

function sparklinePath(history) {
  const data = history.slice(-24);
  if (!data.length) return '';
  const width = 46;
  const height = 24;
  const pad = 2.5;
  let min = Math.min(...data);
  let max = Math.max(...data);
  if (max - min < 0.01) {
    min -= 1;
    max += 1;
  }
  const span = data.length > 1 ? data.length - 1 : 1;
  return data
    .map((price, index) => {
      const x = pad + (index / span) * (width - pad * 2);
      const y = pad + (1 - (price - min) / (max - min)) * (height - pad * 2);
      return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function buildMarketList() {
  marketList.innerHTML = state.assets
    .map(
      (asset) => `
        <button type="button" class="market-row" data-action="select" data-ticker="${asset.ticker}" aria-pressed="false">
          <span class="market-id">
            <span class="market-ticker">${asset.ticker}</span>
            <span class="market-poet">${escapeHtml(asset.poet)}</span>
          </span>
          <svg class="market-spark is-flat" viewBox="0 0 46 24" preserveAspectRatio="none" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" d=""/>
          </svg>
          <span class="market-price-col">
            <span class="market-price">—</span>
            <span class="market-change is-flat">—</span>
          </span>
        </button>`,
    )
    .join('');
}

function updateMarketList() {
  for (const row of $$('.market-row', marketList)) {
    const asset = getAsset(row.dataset.ticker);
    if (!asset) continue;
    const selected = asset.ticker === state.selected;
    const change = changePct(asset);
    const trend = trendClass(change);

    row.classList.toggle('is-selected', selected);
    row.setAttribute('aria-pressed', String(selected));
    row.setAttribute(
      'aria-label',
      `Select ${asset.ticker} by ${asset.poet}. Last price ${fmtPrice(asset.price)} ashrafis, ${pct(change)} today.`,
    );

    const spark = row.querySelector('.market-spark');
    spark.setAttribute('class', `market-spark ${trend}`);
    spark.querySelector('path').setAttribute('d', sparklinePath(asset.history));
    row.querySelector('.market-price').textContent = fmtPrice(asset.price);

    const changeEl = row.querySelector('.market-change');
    changeEl.textContent = pct(change);
    changeEl.className = `market-change ${trend}`;
  }
}

// ---------------------------------------------------------------------------
// Selected verse and factor profile
// ---------------------------------------------------------------------------

function renderVerse() {
  const asset = selectedAsset();
  const index = state.assets.findIndex((item) => item.ticker === asset.ticker) + 1;
  const number = String(index).padStart(2, '0');
  const tags = asset.analysis.topFactors.slice(0, 3);

  const urduLines = asset.urdu
    .split('\n')
    .map((line) => `<span class="misra">${escapeHtml(line)}</span>`)
    .join('');
  const translitLines = asset.translit.split('\n').map(escapeHtml).join('<br>');

  verseCard.innerHTML = `
    <div class="verse-head">
      <div class="ticker-lockup">
        <span class="ticker-badge">${asset.ticker}</span>
        <span class="listed-chip">Listed</span>
      </div>
      <span class="verse-meta">${escapeHtml(asset.form)} № ${number} · ${escapeHtml(asset.dates)}</span>
    </div>
    <div class="urdu-verse" lang="ur" dir="rtl">${urduLines}</div>
    <p class="translit" lang="ur-Latn">${translitLines}</p>
    <p class="verse-translation">${escapeHtml(asset.translation)}</p>
    <div class="verse-footer">
      <div class="poet-name">
        <strong>${escapeHtml(asset.poet)}</strong>
        <span>${escapeHtml(asset.place)}</span>
      </div>
      <div class="verse-tags" aria-label="Strongest feeling factors">
        ${tags.map((factor) => `<span class="tag-chip" title="${escapeHtml(factor.hint)}">${escapeHtml(factor.label)}</span>`).join('')}
      </div>
    </div>`;
}

function factorBarsHtml(factors) {
  return factors
    .map(
      (factor) => `
        <div class="factor-row" title="${escapeHtml(factor.label)} · ${escapeHtml(factor.hint)} — ${factor.hits} signal${factor.hits === 1 ? '' : 's'}">
          <div class="factor-meta">
            <span class="factor-name"><i style="background:${factor.color}"></i>${escapeHtml(factor.label)}</span>
            <b>${factor.score}</b>
          </div>
          <div class="factor-track" role="img" aria-label="${escapeHtml(factor.label)}: ${factor.score} out of 100">
            <span style="width:${factor.score}%;background:${factor.color}"></span>
          </div>
        </div>`,
    )
    .join('');
}

function renderFactorProfile() {
  const asset = selectedAsset();
  factorBars.innerHTML = factorBarsHtml(asset.analysis.factors);
  deskNote.textContent = `“${asset.note}”`;
}

export {
  $,
  $$,
  TICK_MS,
  state,
  fmt,
  fmtPrice,
  withSign,
  pct,
  trendClass,
  trendToTone,
  escapeHtml,
  prefersReducedMotion,
  topEquity,
  topCash,
  chartSvg,
  chartPlot,
  chartDot,
  chartCross,
  chartTooltip,
  yAxis,
  chartPrice,
  chartChange,
  chartTarget,
  chartGap,
  sherScore,
  signalBadge,
  factorBars,
  deskNote,
  rangeBtns,
  ticketTicker,
  ticketLast,
  qtyInput,
  qtyChips,
  buyBtn,
  sellBtn,
  buyQty,
  buySub,
  sellQty,
  sellSub,
  ticketHint,
  portfolioEquity,
  portfolioReturn,
  portfolioPnl,
  portfolioCash,
  portfolioInvested,
  portfolioCount,
  positionsList,
  labForm,
  labText,
  labError,
  labResult,
  labResultPanel,
  loadBook,
  saveBook,
  getAsset,
  selectedAsset,
  maxAffordable,
  gapSentence,
  showToast,
  setView,
  viewFromHash,
  registerViewRefresh,
  buildTape,
  updateSession,
  updateTape,
  toggleMarket,
  buildMarketList,
  updateMarketList,
  renderVerse,
  factorBarsHtml,
  renderFactorProfile,
};
