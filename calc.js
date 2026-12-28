'use strict';

// UAE Salary Package Split, Mandatory ILOE Insurance, End-of-Service (EOS) Gratuity,
// and 0% PIT Comparison Engine.
// Legal basis:
// - UAE Federal Decree-Law No. 33 of 2021 (Regulation of Employment Relationships), Art. 51
// - Cabinet Resolution No. 1 of 2022
// - UAE Federal Decree-Law No. 13 of 2022 (Involuntary Loss of Employment - ILOE)
// All monetary values are computed in integer fils (1 AED = 100 fils) for zero rounding drift.

const LAW_META = Object.freeze({
  region: 'AE',
  taxYear: '2025-2026',
  effectiveFrom: '2023-01-01',
  reviewDue: '2026-12-31',
  authority: 'MOHRE · ILOE (Involuntary Loss of Employment)',
  officialUrl: 'https://www.mohre.gov.ae/'
});

const AED_TO_FILS = 100;
const MAX_MONTHLY_AED = 1_000_000;
const MAX_MONTHLY_FILS = MAX_MONTHLY_AED * AED_TO_FILS;

const ILOE_BASIC_THRESHOLD_FILS = 16_000 * AED_TO_FILS;
const ILOE_CAT_A_MONTHLY_FILS = 5 * AED_TO_FILS;
const ILOE_CAT_B_MONTHLY_FILS = 10 * AED_TO_FILS;
const ILOE_VAT_PCT = 5;
const ILOE_CAT_A_PAYOUT_CAP_FILS = 10_000 * AED_TO_FILS;
const ILOE_CAT_B_PAYOUT_CAP_FILS = 20_000 * AED_TO_FILS;

const EOS_DAYS_FIRST_5 = 21;
const EOS_DAYS_AFTER_5 = 30;
const EOS_MONTH_DAYS = 30;
const EOS_CAP_MONTHS = 24;

const DEFAULT_CONFIG = Object.freeze({
  splitMode: 'percent',
  grossAed: 18000,
  basicPct: 50,
  housingPct: 35,
  basicAed: 9000,
  housingAed: 6300,
  transportAed: 2700,
  tenureMode: 'ym',
  years: 3,
  months: 0,
  startDate: '2023-01-01',
  endDate: '2026-01-01',
  unpaidDays: 0,
  iloeIncludeVat: false,
  benchmarkPitPct: 25
});

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function toFils(aedInput, fallbackAed = 0) {
  const aed = clampNumber(aedInput, 0, MAX_MONTHLY_AED, fallbackAed);
  return Math.round(aed * AED_TO_FILS);
}

function isIsoDateString(str) {
  return typeof str === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(str);
}

function parseUtcDateMs(str) {
  if (!isIsoDateString(str)) return NaN;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return NaN;
  return dt.getTime();
}

function isLawReviewDue(nowInput = new Date()) {
  const dueMs = parseUtcDateMs(LAW_META.reviewDue);
  if (!Number.isFinite(dueMs)) return false;
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput);
  if (!Number.isFinite(now.getTime())) return false;
  const todayUtcMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return todayUtcMs > dueMs;
}

function calculateUtcServiceYears(startDateStr, endDateStr, unpaidDaysInput = 0) {
  const startMs = parseUtcDateMs(startDateStr);
  const endMs = parseUtcDateMs(endDateStr);
  const unpaidDays = Math.round(clampNumber(unpaidDaysInput, 0, 3650, 0));
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) {
    return { valid: false, totalDays: 0, effectiveDays: 0, years: 0, unpaidDays };
  }
  const totalDays = Math.round((endMs - startMs) / 86_400_000);
  const effectiveDays = Math.max(0, totalDays - unpaidDays);
  const years = effectiveDays / 365;
  return { valid: true, totalDays, effectiveDays, years, unpaidDays };
}

function normalizeConfig(input = {}) {
  const splitMode = input.splitMode === 'exact' ? 'exact' : 'percent';
  const grossAed = Math.round(clampNumber(input.grossAed, 0, MAX_MONTHLY_AED, DEFAULT_CONFIG.grossAed) * 100) / 100;
  const basicPct = Math.round(clampNumber(input.basicPct, 0, 100, DEFAULT_CONFIG.basicPct) * 10) / 10;
  const housingPctMax = Math.max(0, Math.round((100 - basicPct) * 10) / 10);
  const housingPct = Math.round(clampNumber(input.housingPct, 0, housingPctMax, Math.min(DEFAULT_CONFIG.housingPct, housingPctMax)) * 10) / 10;

  const basicAed = Math.round(clampNumber(input.basicAed, 0, MAX_MONTHLY_AED, DEFAULT_CONFIG.basicAed) * 100) / 100;
  const housingAed = Math.round(clampNumber(input.housingAed, 0, MAX_MONTHLY_AED, DEFAULT_CONFIG.housingAed) * 100) / 100;
  const transportAed = Math.round(clampNumber(input.transportAed, 0, MAX_MONTHLY_AED, DEFAULT_CONFIG.transportAed) * 100) / 100;

  const tenureMode = input.tenureMode === 'dates' ? 'dates' : 'ym';
  const years = Math.round(clampNumber(input.years, 0, 50, DEFAULT_CONFIG.years));
  const months = Math.round(clampNumber(input.months, 0, 11, DEFAULT_CONFIG.months));
  const startDate = isIsoDateString(input.startDate) && Number.isFinite(parseUtcDateMs(input.startDate))
    ? input.startDate : DEFAULT_CONFIG.startDate;
  const endDate = isIsoDateString(input.endDate) && Number.isFinite(parseUtcDateMs(input.endDate))
    ? input.endDate : DEFAULT_CONFIG.endDate;
  const unpaidDays = Math.round(clampNumber(input.unpaidDays, 0, 3650, DEFAULT_CONFIG.unpaidDays));
  const iloeIncludeVat = Boolean(input.iloeIncludeVat);
  const benchmarkPitPct = Math.round(clampNumber(input.benchmarkPitPct, 0, 60, DEFAULT_CONFIG.benchmarkPitPct) * 10) / 10;

  return {
    splitMode,
    grossAed,
    basicPct,
    housingPct,
    basicAed,
    housingAed,
    transportAed,
    tenureMode,
    years,
    months,
    startDate,
    endDate,
    unpaidDays,
    iloeIncludeVat,
    benchmarkPitPct
  };
}

function calculateSalarySplit(cfgInput) {
  const cfg = normalizeConfig(cfgInput);
  let grossFils = 0;
  let basicFils = 0;
  let housingFils = 0;
  let transportFils = 0;
  let basicPct = 0;
  let housingPct = 0;
  let transportPct = 0;

  if (cfg.splitMode === 'percent') {
    grossFils = toFils(cfg.grossAed, 0);
    basicPct = cfg.basicPct;
    housingPct = Math.min(cfg.housingPct, Math.max(0, 100 - basicPct));
    transportPct = Math.max(0, Math.round((100 - basicPct - housingPct) * 10) / 10);
    basicFils = Math.round((grossFils * basicPct) / 100);
    housingFils = Math.round((grossFils * housingPct) / 100);
    transportFils = Math.max(0, grossFils - basicFils - housingFils);
  } else {
    basicFils = toFils(cfg.basicAed, 0);
    housingFils = toFils(cfg.housingAed, 0);
    transportFils = toFils(cfg.transportAed, 0);
    grossFils = basicFils + housingFils + transportFils;
    if (grossFils > 0) {
      basicPct = Math.round((basicFils * 1000) / grossFils) / 10;
      housingPct = Math.round((housingFils * 1000) / grossFils) / 10;
      transportPct = Math.max(0, Math.round((100 - basicPct - housingPct) * 10) / 10);
    }
  }

  return {
    splitMode: cfg.splitMode,
    grossFils,
    basicFils,
    housingFils,
    transportFils,
    basicPct,
    housingPct,
    transportPct,
    annualGrossFils: grossFils * 12,
    annualBasicFils: basicFils * 12
  };
}

function calculateIloe(basicFilsInput, includeVat = false) {
  const basicFils = Math.max(0, Math.round(Number(basicFilsInput) || 0));
  const category = basicFils <= ILOE_BASIC_THRESHOLD_FILS ? 'A' : 'B';
  const baseMonthlyFils = category === 'A' ? ILOE_CAT_A_MONTHLY_FILS : ILOE_CAT_B_MONTHLY_FILS;
  const vatMonthlyFils = Math.round((baseMonthlyFils * ILOE_VAT_PCT) / 100);
  const monthlyFils = includeVat ? baseMonthlyFils + vatMonthlyFils : baseMonthlyFils;
  const annualBaseFils = baseMonthlyFils * 12;
  const annualVatFils = vatMonthlyFils * 12;
  const annualFils = monthlyFils * 12;
  const maxPayoutCapFils = category === 'A' ? ILOE_CAT_A_PAYOUT_CAP_FILS : ILOE_CAT_B_PAYOUT_CAP_FILS;
  const payout60Fils = Math.round(basicFils * 0.6);
  const estimatedMonthlyPayoutFils = Math.min(maxPayoutCapFils, payout60Fils);
  const estimated3MoPayoutFils = estimatedMonthlyPayoutFils * 3;
  const headroomToCatBFils = Math.max(0, ILOE_BASIC_THRESHOLD_FILS - basicFils);

  return {
    category,
    thresholdFils: ILOE_BASIC_THRESHOLD_FILS,
    includeVat: Boolean(includeVat),
    baseMonthlyFils,
    vatMonthlyFils,
    monthlyFils,
    annualBaseFils,
    annualVatFils,
    annualFils,
    maxPayoutCapFils,
    estimatedMonthlyPayoutFils,
    estimated3MoPayoutFils,
    headroomToCatBFils
  };
}

function calculateEosGratuity(basicFilsInput, serviceYearsInput) {
  const basicFils = Math.max(0, Math.round(Number(basicFilsInput) || 0));
  const serviceYears = Math.max(0, Number(serviceYearsInput) || 0);
  const eligible = serviceYears >= 1;
  const dailyBasicFils = Math.round(basicFils / EOS_MONTH_DAYS);
  const twoYearCapFils = basicFils * EOS_CAP_MONTHS;

  if (!eligible || basicFils === 0) {
    return {
      eligible,
      serviceYears,
      dailyBasicFils,
      daysAccrued: 0,
      rawGratuityFils: 0,
      gratuityFils: 0,
      twoYearCapFils,
      capped: false,
      annualRateDays: serviceYears >= 5 ? EOS_DAYS_AFTER_5 : EOS_DAYS_FIRST_5,
      oneYearAccrualFils: Math.round((basicFils * EOS_DAYS_FIRST_5) / EOS_MONTH_DAYS)
    };
  }

  const first5 = Math.min(5, serviceYears);
  const after5 = Math.max(0, serviceYears - 5);
  const daysAccrued = first5 * EOS_DAYS_FIRST_5 + after5 * EOS_DAYS_AFTER_5;
  const rawGratuityFils = Math.round((basicFils * daysAccrued) / EOS_MONTH_DAYS);
  const capped = rawGratuityFils > twoYearCapFils;
  const gratuityFils = Math.min(rawGratuityFils, twoYearCapFils);

  return {
    eligible: true,
    serviceYears,
    dailyBasicFils,
    daysAccrued: Math.round(daysAccrued * 100) / 100,
    rawGratuityFils,
    gratuityFils,
    twoYearCapFils,
    capped,
    annualRateDays: serviceYears >= 5 ? EOS_DAYS_AFTER_5 : EOS_DAYS_FIRST_5,
    oneYearAccrualFils: Math.round((basicFils * (serviceYears >= 5 ? EOS_DAYS_AFTER_5 : EOS_DAYS_FIRST_5)) / EOS_MONTH_DAYS)
  };
}

function calculatePitComparison(grossFilsInput, iloeMonthlyFilsInput, benchmarkPitPctInput = 25) {
  const grossFils = Math.max(0, Math.round(Number(grossFilsInput) || 0));
  const iloeMonthlyFils = Math.max(0, Math.round(Number(iloeMonthlyFilsInput) || 0));
  const benchmarkPitPct = clampNumber(benchmarkPitPctInput, 0, 60, 25);

  const uaeNetMonthlyFils = Math.max(0, grossFils - iloeMonthlyFils);
  const uaeNetAnnualFils = uaeNetMonthlyFils * 12;
  const benchmarkTaxMonthlyFils = Math.round((grossFils * benchmarkPitPct) / 100);
  const benchmarkNetMonthlyFils = Math.max(0, grossFils - benchmarkTaxMonthlyFils);
  const benchmarkNetAnnualFils = benchmarkNetMonthlyFils * 12;
  const monthlySavingsFils = Math.max(0, uaeNetMonthlyFils - benchmarkNetMonthlyFils);
  const annualSavingsFils = monthlySavingsFils * 12;
  const effectiveDeductionPct = grossFils > 0 ? Math.round((iloeMonthlyFils * 100000) / grossFils) / 1000 : 0;

  return {
    uaePitPct: 0,
    benchmarkPitPct,
    uaeNetMonthlyFils,
    uaeNetAnnualFils,
    benchmarkTaxMonthlyFils,
    benchmarkNetMonthlyFils,
    benchmarkNetAnnualFils,
    monthlySavingsFils,
    annualSavingsFils,
    effectiveDeductionPct
  };
}

function buildRatioComparison(grossFils, evalYears, includeVat = false, ratios = [40, 50, 60, 70]) {
  return ratios.map(pct => {
    const basicFils = Math.round((grossFils * pct) / 100);
    const iloe = calculateIloe(basicFils, includeVat);
    const eos = calculateEosGratuity(basicFils, evalYears);
    return {
      basicPct: pct,
      basicFils,
      iloeCategory: iloe.category,
      iloeMonthlyFils: iloe.monthlyFils,
      gratuityFils: eos.gratuityFils
    };
  });
}

function evaluatePackage(input = {}, now = new Date()) {
  const config = normalizeConfig(input);
  const split = calculateSalarySplit(config);

  let serviceYears = 0;
  let dateCheck = null;
  if (config.tenureMode === 'dates') {
    dateCheck = calculateUtcServiceYears(config.startDate, config.endDate, config.unpaidDays);
    serviceYears = dateCheck.valid ? dateCheck.years : 0;
  } else {
    const rawYears = config.years + config.months / 12;
    serviceYears = Math.max(0, rawYears - config.unpaidDays / 365);
  }

  const iloe = calculateIloe(split.basicFils, config.iloeIncludeVat);
  const eos = calculateEosGratuity(split.basicFils, serviceYears);
  const pit = calculatePitComparison(split.grossFils, iloe.monthlyFils, config.benchmarkPitPct);
  const comparisonYears = serviceYears >= 1 ? serviceYears : 5;
  const ratioTable = buildRatioComparison(split.grossFils, comparisonYears, config.iloeIncludeVat);

  return {
    config,
    split,
    serviceYears,
    dateCheck,
    iloe,
    eos,
    pit,
    comparisonYears,
    ratioTable,
    reviewExpired: isLawReviewDue(now)
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    AED_TO_FILS,
    MAX_MONTHLY_AED,
    MAX_MONTHLY_FILS,
    ILOE_BASIC_THRESHOLD_FILS,
    ILOE_CAT_A_MONTHLY_FILS,
    ILOE_CAT_B_MONTHLY_FILS,
    DEFAULT_CONFIG,
    toFils,
    parseUtcDateMs,
    isLawReviewDue,
    calculateUtcServiceYears,
    normalizeConfig,
    calculateSalarySplit,
    calculateIloe,
    calculateEosGratuity,
    calculatePitComparison,
    buildRatioComparison,
    evaluatePackage
  };
}
