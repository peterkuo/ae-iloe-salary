'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'ae-iloe-salary.language';
const stateStorageKey = 'ae-iloe-salary.state';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let undoHandler = null;

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
  undoBtn.hidden = true;
  undoHandler = null;
}

function showToast(message, onUndo = null, durationMs = 2400) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (typeof onUndo === 'function') {
    undoHandler = onUndo;
    undoBtn.hidden = false;
  } else {
    undoHandler = null;
    undoBtn.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

undoBtn.onclick = () => {
  const fn = undoHandler;
  hideToast();
  if (typeof fn === 'function') fn();
};

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatAed(fils, decimals = 2) {
  const val = fils / AED_TO_FILS;
  const formatted = val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  return `\u2066AED ${formatted}\u2069`;
}

function formatAedShort(fils) {
  const decimals = fils % 100 === 0 ? 0 : 2;
  return formatAed(fils, decimals);
}

let state = { ...DEFAULT_CONFIG };
let activeTab = 'inputs';
let latestEval = null;

function loadState() {
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      state = normalizeConfig(parsed);
    }
  } catch {}
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

function setTab(tabName) {
  activeTab = tabName;
  const map = {
    inputs: ['tabPackage', 'panelInputs'],
    results: ['tabBreakdown', 'panelResults'],
    sheet: ['tabCompare', 'panelSheet']
  };
  for (const [key, [tabId, panelId]] of Object.entries(map)) {
    const on = key === tabName;
    el(tabId).setAttribute('aria-selected', on ? 'true' : 'false');
    el(panelId).classList.toggle('is-active', on);
  }
}

el('tabPackage').onclick = () => setTab('inputs');
el('tabBreakdown').onclick = () => setTab('results');
el('tabCompare').onclick = () => setTab('sheet');

function setInputValue(id, val) {
  const node = el(id);
  if (!node) return;
  if (document.activeElement === node && node.value === '') return;
  node.value = String(val);
}

function syncInputsFromState() {
  const isPct = state.splitMode === 'percent';
  el('modePercentBtn').setAttribute('aria-pressed', isPct ? 'true' : 'false');
  el('modeExactBtn').setAttribute('aria-pressed', isPct ? 'false' : 'true');
  el('percentInputs').hidden = !isPct;
  el('exactInputs').hidden = isPct;

  setInputValue('grossInput', state.grossAed);
  el('basicRange').value = String(state.basicPct);
  setInputValue('basicPctInput', state.basicPct);
  setInputValue('housingPctInput', state.housingPct);
  setInputValue('basicAedInput', state.basicAed);
  setInputValue('housingAedInput', state.housingAed);
  setInputValue('transportAedInput', state.transportAed);

  const isDates = state.tenureMode === 'dates';
  el('tenureYmBtn').setAttribute('aria-pressed', isDates ? 'false' : 'true');
  el('tenureDatesBtn').setAttribute('aria-pressed', isDates ? 'true' : 'false');
  el('ymTenureBox').style.opacity = isDates ? '0.55' : '1';
  el('datesTenureBox').hidden = !isDates;
  setInputValue('yearsInput', state.years);
  setInputValue('monthsInput', state.months);
  el('startDateInput').value = state.startDate;
  el('endDateInput').value = state.endDate;
  setInputValue('unpaidDaysInput', state.unpaidDays);
  el('iloeVatCheck').checked = Boolean(state.iloeIncludeVat);
  setInputValue('pitInput', state.benchmarkPitPct);

  for (const btn of document.querySelectorAll('[data-gross]')) {
    btn.setAttribute('aria-pressed', Number(btn.dataset.gross) === state.grossAed ? 'true' : 'false');
  }
  for (const btn of document.querySelectorAll('[data-basic-pct]')) {
    btn.setAttribute('aria-pressed', Number(btn.dataset.basicPct) === state.basicPct ? 'true' : 'false');
  }
  for (const btn of document.querySelectorAll('[data-years]')) {
    btn.setAttribute('aria-pressed', Number(btn.dataset.years) === state.years && state.months === 0 ? 'true' : 'false');
  }
  for (const btn of document.querySelectorAll('[data-pit]')) {
    btn.setAttribute('aria-pressed', Number(btn.dataset.pit) === state.benchmarkPitPct ? 'true' : 'false');
  }
}

function renderResults() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluatePackage(state);
  latestEval = res;

  // Cross-year reviewDue yellow banner (R130/R196)
  const banner = el('lawReviewBanner');
  if (res.reviewExpired) {
    el('lawReviewText').textContent = t.lawReviewBanner.replaceAll('{date}', LAW_META.reviewDue);
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }

  const { split, iloe, eos, pit, serviceYears, comparisonYears, ratioTable } = res;
  const yearsStr = serviceYears.toFixed(1).replace(/\.0$/, '');
  const compYearsStr = comparisonYears.toFixed(1).replace(/\.0$/, '');

  // Input badges
  el('basicAedBadge').textContent = formatAedShort(split.basicFils);
  el('housingAedBadge').textContent = formatAedShort(split.housingFils);
  el('transportAedBadge').textContent = formatAedShort(split.transportFils);
  el('transportPctVal').textContent = `${split.transportPct}%`;

  // Mobile Hero Strip
  el('mhNetVal').textContent = formatAedShort(pit.uaeNetMonthlyFils);
  const mhPill = el('mhIloePill');
  mhPill.textContent = `Cat ${iloe.category} · ${formatAedShort(iloe.monthlyFils)}`;
  mhPill.className = `cat-pill ${iloe.category === 'A' ? 'is-cat-a' : 'is-cat-b'}`;
  el('mhEosVal').textContent = formatAedShort(eos.gratuityFils);

  // Desktop Hero Card
  el('heroNetOutput').textContent = formatAed(pit.uaeNetMonthlyFils);
  el('heroGrossSub').textContent = t.heroGrossSub
    .replaceAll('{gross}', formatAedShort(split.grossFils))
    .replaceAll('{iloe}', formatAedShort(iloe.monthlyFils));

  const heroBadge = el('heroIloeBadge');
  heroBadge.textContent = `Cat ${iloe.category} · ${formatAedShort(iloe.monthlyFils)}/mo`;
  heroBadge.className = `cat-pill ${iloe.category === 'A' ? 'is-cat-a' : 'is-cat-b'}`;

  el('barBasic').style.width = `${split.basicPct}%`;
  el('barHousing').style.width = `${split.housingPct}%`;
  el('barTransport').style.width = `${split.transportPct}%`;
  el('legBasicVal').textContent = `${split.basicPct}% (${formatAedShort(split.basicFils)})`;
  el('legHousingVal').textContent = `${split.housingPct}% (${formatAedShort(split.housingFils)})`;
  el('legTransportVal').textContent = `${split.transportPct}% (${formatAedShort(split.transportFils)})`;

  // ILOE Card
  const catTag = el('iloeCatTag');
  catTag.textContent = iloe.category === 'A' ? t.iloeCatA : t.iloeCatB;
  catTag.className = `cat-pill-sm ${iloe.category === 'A' ? 'is-cat-a' : 'is-cat-b'}`;
  el('iloeMonthlyVal').textContent = formatAed(iloe.monthlyFils);
  el('iloeAnnualVal').textContent = formatAed(iloe.annualFils);
  el('iloeVatNote').textContent = iloe.includeVat
    ? t.iloeVatNote.replaceAll('{val}', formatAed(iloe.annualFils))
    : t.iloeExclVatNote.replaceAll('{val}', formatAed(iloe.annualBaseFils + iloe.annualVatFils));
  el('iloePayoutVal').textContent = `${formatAed(iloe.estimatedMonthlyPayoutFils)} / mo`;
  el('iloePayoutSub').textContent = t.iloePayoutSub.replaceAll('{cap}', formatAedShort(iloe.maxPayoutCapFils));
  el('iloeThresholdHint').textContent = iloe.category === 'A'
    ? t.iloeThresholdHintA.replaceAll('{room}', (iloe.headroomToCatBFils / AED_TO_FILS).toLocaleString('en-US', { maximumFractionDigits: 0 }))
    : t.iloeThresholdHintB;

  // EOS Card
  el('eosTotalVal').textContent = formatAed(eos.gratuityFils);
  el('eosTenureSub').textContent = t.eosTenureSub
    .replaceAll('{basic}', formatAedShort(split.basicFils))
    .replaceAll('{years}', yearsStr);
  const rateText = serviceYears >= 5 ? t.eosRate30 : t.eosRate21;
  el('eosRateVal').textContent = rateText;
  el('eosDaysVal').textContent = `${eos.daysAccrued.toFixed(1)} d`;

  const eosNote = el('eosNote');
  if (!eos.eligible) {
    eosNote.textContent = t.eosUnder1Yr;
    eosNote.hidden = false;
  } else if (eos.capped) {
    eosNote.textContent = t.eosCapNote;
    eosNote.hidden = false;
  } else {
    eosNote.hidden = true;
  }

  // Basic % Ratio Impact Table
  el('ratioSub').textContent = t.ratioSub
    .replaceAll('{gross}', formatAedShort(split.grossFils))
    .replaceAll('{years}', compYearsStr);
  const tbody = el('ratioTableBody');
  tbody.replaceChildren();
  for (const row of ratioTable) {
    const tr = document.createElement('tr');
    if (Math.round(split.basicPct) === row.basicPct) tr.className = 'is-current';
    const td1 = document.createElement('td');
    td1.dir = 'ltr';
    td1.textContent = `${row.basicPct}%`;
    const td2 = document.createElement('td');
    td2.dir = 'ltr';
    td2.textContent = formatAedShort(row.basicFils);
    const td3 = document.createElement('td');
    td3.dir = 'ltr';
    td3.textContent = `Cat ${row.iloeCategory} (${formatAedShort(row.iloeMonthlyFils)})`;
    const td4 = document.createElement('td');
    td4.dir = 'ltr';
    td4.textContent = formatAedShort(row.gratuityFils);
    tr.append(td1, td2, td3, td4);
    tbody.append(tr);
  }

  // 0% PIT Comparison Card
  el('pitDeductionSub').textContent = t.pitDeductionSub.replaceAll('{pct}', String(pit.effectiveDeductionPct));
  el('pitUaeNetVal').textContent = `${formatAedShort(pit.uaeNetMonthlyFils)}/mo`;
  el('pitBenchLabel').textContent = t.pitBenchLabel.replaceAll('{pct}', String(pit.benchmarkPitPct));
  el('pitBenchNetVal').textContent = `${formatAedShort(pit.benchmarkNetMonthlyFils)}/mo`;
  el('pitSavedVal').textContent = `+${formatAedShort(pit.annualSavingsFils)}/yr`;

  // Formal A4 Summary Sheet
  el('shBasic').textContent = `${formatAed(split.basicFils)} (${split.basicPct}%)`;
  el('shHousing').textContent = `${formatAed(split.housingFils)} (${split.housingPct}%)`;
  el('shTransport').textContent = `${formatAed(split.transportFils)} (${split.transportPct}%)`;
  el('shGross').textContent = formatAed(split.grossFils);
  el('shAnnualGross').textContent = formatAed(split.annualGrossFils);
  el('shIloe').textContent = `Cat ${iloe.category} · ${formatAed(iloe.monthlyFils)}/mo (${formatAed(iloe.annualFils)}/yr)`;
  el('shUaeNet').textContent = formatAed(pit.uaeNetMonthlyFils);
  el('shSavedLabel').textContent = t.sheetSavedRow.replaceAll('{pct}', String(pit.benchmarkPitPct));
  el('shSaved').textContent = `+${formatAed(pit.annualSavingsFils)}/yr`;
  el('shEosRate').textContent = eos.eligible ? rateText : t.sheetEligibleNo;
  el('shEosDays').textContent = `${eos.daysAccrued.toFixed(1)} d`;
  el('shEosTotal').textContent = formatAed(eos.gratuityFils);
}

function updateAndSave(mutator) {
  const next = { ...state };
  mutator(next);
  state = normalizeConfig(next);
  saveState();
  syncInputsFromState();
  renderResults();
}

// Mode toggles
el('modePercentBtn').onclick = () => updateAndSave(s => {
  if (s.splitMode === 'percent') return;
  const cur = calculateSalarySplit(s);
  s.splitMode = 'percent';
  s.grossAed = cur.grossFils / AED_TO_FILS;
  s.basicPct = cur.basicPct;
  s.housingPct = cur.housingPct;
});

el('modeExactBtn').onclick = () => updateAndSave(s => {
  if (s.splitMode === 'exact') return;
  const cur = calculateSalarySplit(s);
  s.splitMode = 'exact';
  s.basicAed = cur.basicFils / AED_TO_FILS;
  s.housingAed = cur.housingFils / AED_TO_FILS;
  s.transportAed = cur.transportFils / AED_TO_FILS;
});

// Inputs listeners
el('grossInput').oninput = e => updateAndSave(s => { s.grossAed = e.target.value; });
el('basicRange').oninput = e => updateAndSave(s => {
  s.basicPct = Number(e.target.value);
  if (s.basicPct + s.housingPct > 100) s.housingPct = Math.max(0, 100 - s.basicPct);
});
el('basicPctInput').oninput = e => updateAndSave(s => {
  s.basicPct = Number(e.target.value);
  if (s.basicPct + s.housingPct > 100) s.housingPct = Math.max(0, 100 - s.basicPct);
});
el('housingPctInput').oninput = e => updateAndSave(s => { s.housingPct = Number(e.target.value); });

el('basicAedInput').oninput = e => updateAndSave(s => { s.basicAed = e.target.value; });
el('housingAedInput').oninput = e => updateAndSave(s => { s.housingAed = e.target.value; });
el('transportAedInput').oninput = e => updateAndSave(s => { s.transportAed = e.target.value; });

el('yearsInput').oninput = e => updateAndSave(s => { s.tenureMode = 'ym'; s.years = e.target.value; });
el('monthsInput').oninput = e => updateAndSave(s => { s.tenureMode = 'ym'; s.months = e.target.value; });
el('pitInput').oninput = e => updateAndSave(s => { s.benchmarkPitPct = e.target.value; });

el('tenureYmBtn').onclick = () => updateAndSave(s => { s.tenureMode = 'ym'; });
el('tenureDatesBtn').onclick = () => updateAndSave(s => { s.tenureMode = 'dates'; });
el('startDateInput').onchange = e => updateAndSave(s => { s.tenureMode = 'dates'; s.startDate = e.target.value; });
el('endDateInput').onchange = e => updateAndSave(s => { s.tenureMode = 'dates'; s.endDate = e.target.value; });
el('unpaidDaysInput').oninput = e => updateAndSave(s => { s.unpaidDays = e.target.value; });
el('iloeVatCheck').onchange = e => updateAndSave(s => { s.iloeIncludeVat = e.target.checked; });

for (const id of ['grossInput', 'basicPctInput', 'housingPctInput', 'basicAedInput', 'housingAedInput', 'transportAedInput', 'yearsInput', 'monthsInput', 'unpaidDaysInput', 'pitInput']) {
  el(id).onblur = () => syncInputsFromState();
}

for (const btn of document.querySelectorAll('[data-gross]')) {
  btn.onclick = () => updateAndSave(s => {
    s.splitMode = 'percent';
    s.grossAed = Number(btn.dataset.gross);
  });
}
for (const btn of document.querySelectorAll('[data-basic-pct]')) {
  btn.onclick = () => updateAndSave(s => {
    s.splitMode = 'percent';
    s.basicPct = Number(btn.dataset.basicPct);
    if (s.basicPct + s.housingPct > 100) s.housingPct = Math.max(0, 100 - s.basicPct);
  });
}
for (const btn of document.querySelectorAll('[data-years]')) {
  btn.onclick = () => updateAndSave(s => {
    s.tenureMode = 'ym';
    s.years = Number(btn.dataset.years);
    s.months = 0;
  });
}
for (const btn of document.querySelectorAll('[data-pit]')) {
  btn.onclick = () => updateAndSave(s => { s.benchmarkPitPct = Number(btn.dataset.pit); });
}

// Copy summary
async function copySummary() {
  const t = messages[currentLang()];
  if (!latestEval) return;
  const { split, iloe, eos, pit, serviceYears } = latestEval;
  const yearsStr = serviceYears.toFixed(1).replace(/\.0$/, '');
  const summary = t.summaryTemplate
    .replaceAll('{gross}', formatAedShort(split.grossFils))
    .replaceAll('{basic}', formatAedShort(split.basicFils))
    .replaceAll('{basicPct}', String(split.basicPct))
    .replaceAll('{housing}', formatAedShort(split.housingFils))
    .replaceAll('{housingPct}', String(split.housingPct))
    .replaceAll('{transport}', formatAedShort(split.transportFils))
    .replaceAll('{transportPct}', String(split.transportPct))
    .replaceAll('{cat}', iloe.category)
    .replaceAll('{iloe}', formatAedShort(iloe.monthlyFils))
    .replaceAll('{net}', formatAedShort(pit.uaeNetMonthlyFils))
    .replaceAll('{years}', yearsStr)
    .replaceAll('{eos}', formatAed(eos.gratuityFils))
    .replaceAll('{pitPct}', String(pit.benchmarkPitPct))
    .replaceAll('{saved}', formatAedShort(pit.annualSavingsFils));

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(summary);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = summary;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
}

el('copySummaryBtn').onclick = copySummary;
el('sheetCopyBtn').onclick = copySummary;
el('printBtn').onclick = () => window.print();
el('sheetPrintBtn').onclick = () => window.print();

el('sampleBtn').onclick = () => {
  const prev = { ...state };
  state = { ...DEFAULT_CONFIG };
  saveState();
  syncInputsFromState();
  renderResults();
  showToast(messages[currentLang()].sampleLoaded, () => {
    state = normalizeConfig(prev);
    saveState();
    syncInputsFromState();
    renderResults();
  });
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  state = normalizeConfig({
    ...DEFAULT_CONFIG,
    grossAed: 0,
    basicAed: 0,
    housingAed: 0,
    transportAed: 0,
    years: 0,
    months: 0
  });
  saveState();
  syncInputsFromState();
  renderResults();
  showToast(messages[currentLang()].resetDone, () => {
    state = normalizeConfig(prev);
    saveState();
    syncInputsFromState();
    renderResults();
  });
};

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    if (Object.hasOwn(t, node.dataset.text)) node.textContent = t[node.dataset.text];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ae-iloe-salary', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderResults();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

loadState();
syncInputsFromState();
translate();
