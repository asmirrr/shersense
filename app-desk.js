import {
  START_CASH,
  TIMEFRAMES,
  changePct,
  clamp,
  gapPct,
  portfolioStats,
  priceSignal,
} from './engine.js';

import {
  $$,
  state,
  fmt,
  fmtPrice,
  withSign,
  pct,
  trendClass,
  trendToTone,
  getAsset,
  selectedAsset,
  maxAffordable,
  gapSentence,
  showToast,
  saveBook,
  renderVerse,
  renderFactorProfile,
  registerViewRefresh,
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
  updateSession,
  updateTape,
  updateMarketList,
} from './app-core.js';

// ---------------------------------------------------------------------------
// Quant panel and chart
// ---------------------------------------------------------------------------

function updateQuant() {
  const asset = selectedAsset();
  const change = changePct(asset);
  const gap = gapPct(asset);
  const signal = priceSignal(gap);

  chartPrice.textContent = fmtPrice(asset.price);

  chartChange.textContent = pct(change);
  chartChange.className = `change-pill ${trendClass(change)}`;

  sherScore.textContent = String(asset.analysis.fairValue);

  signalBadge.textContent = signal.label;
  signalBadge.className = `badge tone-${signal.tone}`;
  signalBadge.title = gapSentence(gap);

  chartTarget.textContent = `${fmtPrice(asset.target)} ASH`;
  chartGap.textContent = pct(gap);
  chartGap.className = `chart-gap ${trendClass(gap)}`;

  for (const button of rangeBtns) {
    const active = button.dataset.range === state.timeframe;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  }

  drawChart();
}

function hideChartHover() {
  chartCross.hidden = true;
  chartTooltip.hidden = true;
}

function drawChart() {
  const asset = selectedAsset();
  const count = TIMEFRAMES[state.timeframe] || TIMEFRAMES['1M'];
  const prices = asset.history.slice(-count);

  if (!prices.length) return;

  const width = 640;
  const height = 230;
  const topPad = 8;
  const bottomPad = 8;
  const minRaw = Math.min(...prices);
  const maxRaw = Math.max(...prices);
  let min = minRaw;
  let max = maxRaw;

  if (max - min < 0.05) {
    min -= Math.max(1, minRaw * 0.01);
    max += Math.max(1, maxRaw * 0.01);
  }

  const span = prices.length > 1 ? prices.length - 1 : 1;
  const xFor = (index) => (index / span) * width;
  const yFor = (price) => topPad + (1 - (price - min) / (max - min)) * (height - topPad - bottomPad);

  state.chartPoints = prices.map((price, index) => ({
    x: xFor(index),
    y: yFor(price),
    price,
    index,
  }));

  const linePath = state.chartPoints
    .map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  chartSvg.innerHTML = `
    <defs>
      <linearGradient id="chartAreaFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F2B84B" stop-opacity="0.26"/>
        <stop offset="100%" stop-color="#F2B84B" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <line x1="0" y1="0" x2="${width}" y2="0" stroke="rgba(242,233,216,0.08)" vector-effect="non-scaling-stroke"/>
    <line x1="0" y1="${height / 2}" x2="${width}" y2="${height / 2}" stroke="rgba(242,233,216,0.07)" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/>
    <line x1="0" y1="${height}" x2="${width}" y2="${height}" stroke="rgba(242,233,216,0.08)" vector-effect="non-scaling-stroke"/>
    <path d="${areaPath}" fill="url(#chartAreaFill)"/>
    <path d="${linePath}" fill="none" stroke="#F2B84B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;

  const last = state.chartPoints[state.chartPoints.length - 1];
  chartDot.style.left = `${(last.x / width) * 100}%`;
  chartDot.style.top = `${(last.y / height) * 100}%`;

  yAxis.innerHTML = `
    <span>${fmtPrice(maxRaw)}</span>
    <span>${fmtPrice((maxRaw + minRaw) / 2)}</span>
    <span>${fmtPrice(minRaw)}</span>`;

  chartSvg.setAttribute(
    'aria-label',
    `${asset.ticker} synthetic price, ${state.timeframe}: from ${fmtPrice(prices[0])} to ${fmtPrice(prices[prices.length - 1])} ashrafis.`,
  );

  hideChartHover();
}

function updateChartHover(event) {
  if (!state.chartPoints.length) return;
  const rect = chartPlot.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
  const lastIndex = state.chartPoints.length - 1;
  const index = Math.round(ratio * lastIndex);
  const point = state.chartPoints[index];

  const px = (point.x / 640) * rect.width;
  const py = (point.y / 230) * rect.height;

  chartCross.hidden = false;
  chartCross.style.left = `${px}px`;
  chartCross.style.top = '0px';
  chartCross.style.bottom = '0px';

  chartTooltip.hidden = false;
  chartTooltip.innerHTML = `
    <span>${state.timeframe} · point ${index + 1} of ${state.chartPoints.length}</span>
    <strong>${fmtPrice(point.price)} ASH</strong>`;

  const tipWidth = chartTooltip.offsetWidth || 120;
  const tipHeight = chartTooltip.offsetHeight || 42;
  let left = px + 12;
  if (left + tipWidth > rect.width - 4) left = px - tipWidth - 12;
  left = clamp(left, 4, Math.max(4, rect.width - tipWidth - 4));
  const top = clamp(py - tipHeight - 10, 4, Math.max(4, rect.height - tipHeight - 4));

  chartTooltip.style.left = `${left}px`;
  chartTooltip.style.top = `${top}px`;
}

function setTimeframe(range) {
  if (!(range in TIMEFRAMES)) return;
  state.timeframe = range;
  updateQuant();
}

// ---------------------------------------------------------------------------
// Order ticket and trading
// ---------------------------------------------------------------------------

function updateTicket() {
  const asset = selectedAsset();
  const position = state.positions[asset.ticker];
  const held = position ? position.qty : 0;
  const qty = state.qty;
  const validQty = qty >= 1;
  const cost = validQty ? qty * asset.price : 0;

  ticketTicker.textContent = asset.ticker;
  ticketLast.textContent = fmtPrice(asset.price);

  buyQty.textContent = validQty ? String(qty) : '—';
  sellQty.textContent = validQty ? String(qty) : '—';
  buySub.textContent = validQty ? `≈ ${fmt(cost, 1)} ASH` : 'Enter quantity';
  sellSub.textContent = !held ? 'No position' : validQty ? `≈ ${fmt(cost, 1)} ASH` : 'Enter quantity';

  const canBuy = validQty && cost <= state.cash + 1e-9;
  const canSell = validQty && held >= qty;
  buyBtn.disabled = !canBuy;
  sellBtn.disabled = !canSell;

  for (const chip of qtyChips) {
    chip.classList.toggle('is-active', validQty && Number(chip.dataset.qty) === qty);
  }

  ticketHint.classList.remove('is-warn');
  let hint = held > 0
    ? `You hold ${held} ${asset.ticker} · avg ${fmtPrice(position.avg)}.`
    : `You hold 0 ${asset.ticker}.`;

  if (!validQty) {
    hint = 'Enter a quantity to place an order.';
    ticketHint.classList.add('is-warn');
  } else if (cost > state.cash + 1e-9) {
    const affordable = maxAffordable(asset);
    hint = affordable > 0
      ? `Not enough ashrafis. You can afford up to ${affordable}.`
      : 'Not enough ashrafis for one unit.';
    ticketHint.classList.add('is-warn');
  } else if (held > 0 && qty > held) {
    hint = `You hold ${held} ${asset.ticker}. Sell up to ${held}, or buy more.`;
    ticketHint.classList.add('is-warn');
  }

  ticketHint.textContent = hint;
}

function setQty(value) {
  state.qty = clamp(Math.floor(Number(value) || 1), 1, 999);
  qtyInput.value = String(state.qty);
  updateTicket();
}

function stepQty(delta) {
  const base = state.qty >= 1 ? state.qty : 1;
  setQty(base + delta);
}

function handleQtyInput() {
  const raw = qtyInput.value.trim();
  const parsed = Number(raw);
  if (raw === '' || !Number.isFinite(parsed)) {
    state.qty = 0;
  } else {
    state.qty = clamp(Math.floor(parsed), 0, 999);
  }
  updateTicket();
}

function handleQtyBlur() {
  if (state.qty < 1) state.qty = 1;
  qtyInput.value = String(state.qty);
  updateTicket();
}

function buySelected() {
  const asset = selectedAsset();
  const qty = state.qty;

  if (!Number.isInteger(qty) || qty < 1) {
    showToast('Enter a whole number of units.', 'error');
    return;
  }

  const cost = qty * asset.price;
  if (cost > state.cash + 1e-9) {
    showToast('Not enough ashrafis for that order.', 'error');
    return;
  }

  const current = state.positions[asset.ticker] || { qty: 0, avg: 0 };
  const nextQty = current.qty + qty;
  const nextAvg = (current.qty * current.avg + cost) / nextQty;

  state.cash = Math.max(0, state.cash - cost);
  state.positions[asset.ticker] = { qty: nextQty, avg: nextAvg };
  saveBook();
  updateTicket();
  updatePortfolio();
  showToast(`Bought ${qty} ${asset.ticker} for ${fmt(cost, 1)} ASH.`);
}

function sellSelected() {
  const asset = selectedAsset();
  const qty = state.qty;
  const position = state.positions[asset.ticker];

  if (!Number.isInteger(qty) || qty < 1) {
    showToast('Enter a whole number of units.', 'error');
    return;
  }
  if (!position) {
    showToast(`You do not hold any ${asset.ticker}.`, 'error');
    return;
  }
  if (qty > position.qty) {
    showToast(`You hold ${position.qty} ${asset.ticker}.`, 'error');
    return;
  }

  const proceeds = qty * asset.price;
  const realized = (asset.price - position.avg) * qty;

  state.cash += proceeds;
  if (qty === position.qty) {
    delete state.positions[asset.ticker];
  } else {
    position.qty -= qty;
  }

  saveBook();
  updateTicket();
  updatePortfolio();
  showToast(`Sold ${qty} ${asset.ticker} for ${fmt(proceeds, 1)} ASH · P&L ${withSign(realized, 1)} ASH.`);
}

function closePosition(ticker) {
  const asset = getAsset(ticker);
  const position = state.positions[ticker];
  if (!asset || !position) return;

  const proceeds = position.qty * asset.price;
  const realized = (asset.price - position.avg) * position.qty;

  state.cash += proceeds;
  delete state.positions[ticker];
  saveBook();
  updateTicket();
  updatePortfolio();
  showToast(`Closed ${position.qty} ${ticker} · P&L ${withSign(realized, 1)} ASH.`);
}

function resetBook() {
  const shouldReset = window.confirm('Reset your paper portfolio to 20,000 ASH? This clears all positions.');
  if (!shouldReset) return;
  state.cash = START_CASH;
  state.positions = {};
  state.positionSig = '__reset__';
  saveBook();
  updateTicket();
  updatePortfolio();
  showToast('Paper portfolio reset to 20,000 ASH.');
}

// ---------------------------------------------------------------------------
// Portfolio
// ---------------------------------------------------------------------------

function positionSignature() {
  const keys = Object.keys(state.positions).sort();
  if (!keys.length) return 'empty';
  return keys
    .map((ticker) => `${ticker}:${state.positions[ticker].qty}:${state.positions[ticker].avg.toFixed(6)}`)
    .join('|');
}

function buildPositionRows(signature) {
  state.positionSig = signature;
  const hasPositions = state.assets.some((asset) => state.positions[asset.ticker]);

  if (!hasPositions) {
    positionsList.innerHTML = '<div class="positions-empty">No positions yet. Buy a sher you believe in.</div>';
    return;
  }

  positionsList.innerHTML = state.assets
    .filter((asset) => state.positions[asset.ticker])
    .map(
      (asset) => `
        <div class="position-row" data-position="${asset.ticker}">
          <div class="pos-id">
            <span class="pos-ticker">${asset.ticker}</span>
            <span class="pos-qty"></span>
          </div>
          <div class="pos-value">
            <strong class="pos-market"></strong>
            <span class="pos-pnl"></span>
          </div>
          <button type="button" class="close-btn" data-action="close-position" data-ticker="${asset.ticker}" aria-label="Close ${asset.ticker} position">Close</button>
        </div>`,
    )
    .join('');
}

function updatePositionRows() {
  for (const row of $$('.position-row', positionsList)) {
    const ticker = row.dataset.position;
    const asset = getAsset(ticker);
    const position = state.positions[ticker];
    if (!asset || !position) continue;

    const value = position.qty * asset.price;
    const pnl = (asset.price - position.avg) * position.qty;
    const pnlPct = (asset.price / position.avg - 1) * 100;

    row.querySelector('.pos-qty').textContent = `${position.qty} @ ${fmtPrice(position.avg)}`;
    row.querySelector('.pos-market').textContent = `${fmt(value, 1)} ASH`;

    const pnlEl = row.querySelector('.pos-pnl');
    pnlEl.textContent = `${withSign(pnl, 1)} ASH`;
    pnlEl.className = `pos-pnl ${trendClass(pnl)}`;
    pnlEl.title = `${pct(pnlPct)} unrealized return`;

    row.querySelector('.close-btn').setAttribute(
      'aria-label',
      `Close ${ticker} position: ${position.qty} units, value ${fmt(value, 1)} ashrafis`,
    );
  }
}

function updatePortfolio() {
  const stats = portfolioStats(state.assets, state.cash, state.positions);

  topEquity.textContent = `${fmt(stats.equity)} ASH`;
  topCash.textContent = `${fmt(state.cash)} ASH`;

  portfolioEquity.textContent = fmt(stats.equity);
  portfolioReturn.textContent = pct(stats.returnPct);
  portfolioReturn.className = `badge tone-${trendToTone(trendClass(stats.totalPnl, 0.005))}`;
  portfolioPnl.textContent = `${withSign(stats.totalPnl, 0)} ASH all time`;
  portfolioPnl.className = trendClass(stats.totalPnl, 0.005);

  portfolioCash.textContent = `${fmt(stats.cash)} ASH`;
  portfolioInvested.textContent = `${fmt(stats.invested)} ASH`;
  portfolioCount.textContent = String(stats.positionCount);

  const signature = positionSignature();
  if (signature !== state.positionSig) buildPositionRows(signature);
  updatePositionRows();
}

// ---------------------------------------------------------------------------
// Live refresh + selection
// ---------------------------------------------------------------------------

function refreshLive() {
  updateSession();
  updateTape();
  updateMarketList();
  updateQuant();
  updateTicket();
  updatePortfolio();
}

function selectAsset(ticker) {
  if (!getAsset(ticker)) return;
  state.selected = ticker;
  renderVerse();
  renderFactorProfile();
  refreshLive();
}

registerViewRefresh(refreshLive);

export {
  updateChartHover,
  setTimeframe,
  hideChartHover,
  stepQty,
  setQty,
  handleQtyInput,
  handleQtyBlur,
  buySelected,
  sellSelected,
  closePosition,
  resetBook,
  refreshLive,
  selectAsset,
};
