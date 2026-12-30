import { VERSES } from './data.js';
import { analyzeVerse, stepAsset } from './engine.js';

import {
  $,
  $$,
  TICK_MS,
  state,
  fmtPrice,
  escapeHtml,
  prefersReducedMotion,
  factorBarsHtml,
  setView,
  viewFromHash,
  toggleMarket,
  buildTape,
  buildMarketList,
  renderVerse,
  renderFactorProfile,
  loadBook,
  chartPlot,
  qtyInput,
  labForm,
  labText,
  labError,
  labResult,
  labResultPanel,
} from './app-core.js';
import {
  refreshLive,
  selectAsset,
  setTimeframe,
  stepQty,
  setQty,
  buySelected,
  sellSelected,
  closePosition,
  resetBook,
  updateChartHover,
  hideChartHover,
  handleQtyInput,
  handleQtyBlur,
} from './app-desk.js';

// ---------------------------------------------------------------------------
// Verse Lab
// ---------------------------------------------------------------------------

function renderLabEmpty() {
  labResult.innerHTML = `
    <div class="result-empty">
      <div class="result-empty-art" aria-hidden="true">
        <svg viewBox="0 0 88 88" fill="none">
          <circle cx="44" cy="44" r="41" stroke="currentColor" stroke-opacity=".28" stroke-dasharray="2 6"/>
          <circle cx="44" cy="44" r="30" fill="rgba(242,184,75,.08)" stroke="currentColor" stroke-opacity=".4"/>
          <path d="M27 53L36 44L43 49L56 34" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="56" cy="34" r="3" fill="#F2E9D8"/>
          <path d="M44 6l1.7 4.3L50 12l-4.3 1.7L44 18l-1.7-4.3L38 12l4.3-1.7L44 6z" fill="currentColor" opacity=".65"/>
        </svg>
      </div>
      <h2 id="lab-result-title">Nothing on the desk yet.</h2>
      <p>Load an example or write a couplet, then run the model. It reads Urdu script and Roman Urdu right here in your browser.</p>
    </div>`;
}

function renderLabResult() {
  if (!state.lab) {
    renderLabEmpty();
    return;
  }

  const analysis = state.lab.analysis;
  const echoLabel = analysis.echo >= 0.85 ? 'Strong' : analysis.echo >= 0.45 ? 'Partial' : 'None';
  const echoClass = analysis.echo >= 0.85 ? 'is-up' : analysis.echo >= 0.45 ? '' : 'is-flat';
  const balanceLabel = analysis.lineCount >= 2 ? `${Math.round(analysis.lineBalance * 100)}%` : '—';
  const vocabLabel = `${Math.round(analysis.uniqueRatio * 100)}%`;

  const chips = analysis.matchedTerms.length
    ? `<div class="term-chips">${analysis.matchedTerms
        .map(
          (term) => `
            <span class="term-chip" title="Matched by ${escapeHtml(term.factorLabel)}">
              <i style="background:${term.color}"></i>
              <b dir="auto">${escapeHtml(term.term)}</b>${term.count > 1 ? `<small>×${term.count}</small>` : ''}
            </span>`,
        )
        .join('')}</div>`
    : `<p class="lab-warning">No lexicon matches yet. The form still counts, but try Urdu or Roman Urdu feeling words like <b>dil</b>, <b>dard</b>, <b>ishq</b>, <b>sitare</b> or <b>khudi</b>.</p>`;

  labResult.innerHTML = `
    <div class="result-head">
      <div>
        <span class="eyebrow">Model readout</span>
        <h2 id="lab-result-title">The numbers are in.</h2>
      </div>
      <span class="badge tone-${analysis.tier.tone}">${escapeHtml(analysis.tier.label)}</span>
    </div>

    <div class="lab-score-row">
      <div class="lab-score">
        <strong>${analysis.fairValue}</strong><span>/100</span>
        <small>Sher Score</small>
      </div>
      <p class="lab-summary"><strong>${escapeHtml(analysis.tier.label)}.</strong> ${escapeHtml(analysis.tier.blurb)} At market, it would list near <b>${fmtPrice(analysis.target)} ASH</b>.</p>
    </div>

    <div class="result-section">
      <div class="result-section-head">
        <span class="mini-label">Feeling factors</span>
        <span class="result-meta">${analysis.totalSignals} signal${analysis.totalSignals === 1 ? '' : 's'} spotted</span>
      </div>
      <div class="factor-list two-col">${factorBarsHtml(analysis.factors)}</div>
    </div>

    <div class="lab-metrics">
      <div class="metric"><span>Words</span><strong>${analysis.wordCount}</strong></div>
      <div class="metric"><span>Vocabulary</span><strong>${vocabLabel}</strong></div>
      <div class="metric"><span>Line balance</span><strong>${balanceLabel}</strong></div>
      <div class="metric"><span>Rhyme echo</span><strong class="${echoClass}">${echoLabel}</strong></div>
    </div>

    <div class="result-section">
      <div class="result-section-head">
        <span class="mini-label">Signals spotted</span>
        <span class="result-meta">${analysis.matchedTerms.length} word${analysis.matchedTerms.length === 1 ? '' : 's'} matched</span>
      </div>
      ${chips}
    </div>

    <p class="result-foot">An interpretive toy, not a verdict on poetry.</p>`;
}

function clearLabError() {
  labError.hidden = true;
  labError.textContent = '';
  labText.removeAttribute('aria-invalid');
}

function showLabError(message) {
  labError.textContent = message;
  labError.hidden = false;
  labText.setAttribute('aria-invalid', 'true');
  labText.focus();
}

function runLab() {
  const text = labText.value.trim();
  if (!text || !/[A-Za-z\u0600-\u06FF]/.test(text)) {
    showLabError('Write or paste a couplet first. The model needs at least a few words to read.');
    return;
  }

  clearLabError();
  state.lab = { text, analysis: analyzeVerse(text) };
  renderLabResult();

  if (window.matchMedia('(max-width: 960px)').matches) {
    labResultPanel.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  }
}

function loadLabExample(ticker, script) {
  const verse = VERSES.find((item) => item.ticker === ticker);
  if (!verse) return;
  labText.value = script === 'urdu' ? verse.urdu : verse.roman;
  clearLabError();
  runLab();
}

function clearLab() {
  labText.value = '';
  state.lab = null;
  clearLabError();
  renderLabResult();
  labText.focus();
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;

  const viewTrigger = event.target.closest('[data-view]');
  if (viewTrigger) {
    setView(viewTrigger.dataset.view);
    return;
  }

  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;

  const { action } = actionEl.dataset;

  switch (action) {
    case 'select':
      selectAsset(actionEl.dataset.ticker);
      break;
    case 'timeframe':
      setTimeframe(actionEl.dataset.range);
      break;
    case 'qty-step':
      stepQty(Number(actionEl.dataset.step));
      break;
    case 'qty-set':
      setQty(Number(actionEl.dataset.qty));
      break;
    case 'buy':
      buySelected();
      break;
    case 'sell':
      sellSelected();
      break;
    case 'close-position':
      closePosition(actionEl.dataset.ticker);
      break;
    case 'reset':
      resetBook();
      break;
    case 'toggle-market':
      toggleMarket();
      break;
    case 'lab-example':
      loadLabExample(actionEl.dataset.example, actionEl.dataset.script);
      break;
    case 'lab-clear':
      clearLab();
      break;
    default:
      break;
  }
});

const navEl = $('.main-nav');
navEl.addEventListener('keydown', (event) => {
  const tabs = $$('.nav-tab', navEl);
  const currentIndex = tabs.indexOf(document.activeElement);
  if (currentIndex === -1) return;

  let nextIndex = null;
  if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
  else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  else if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = tabs.length - 1;

  if (nextIndex === null) return;
  event.preventDefault();
  tabs[nextIndex].focus();
  setView(tabs[nextIndex].dataset.view);
});

qtyInput.addEventListener('input', handleQtyInput);
qtyInput.addEventListener('blur', handleQtyBlur);
qtyInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    qtyInput.blur();
  }
});

chartPlot.addEventListener('pointermove', updateChartHover);
chartPlot.addEventListener('pointerdown', updateChartHover);
chartPlot.addEventListener('pointerleave', hideChartHover);
chartPlot.addEventListener('pointercancel', hideChartHover);

labForm.addEventListener('submit', (event) => {
  event.preventDefault();
  runLab();
});
labText.addEventListener('input', clearLabError);

window.addEventListener('hashchange', () => {
  const view = viewFromHash();
  if (view !== state.view) setView(view, { updateHash: false });
});

window.setInterval(() => {
  if (!state.running) return;
  for (const asset of state.assets) stepAsset(asset);
  state.session += 1;
  refreshLive();
}, TICK_MS);

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------

loadBook();
buildTape();
buildMarketList();
renderVerse();
renderFactorProfile();
renderLabResult();
refreshLive();
setView(viewFromHash(), { updateHash: false });
