'use strict';

// Single-source-of-truth adapter for France 2026 Reformed CMG (CSS Art. D. 531-17 & D. 531-18,
// Décret n° 2025-515, Instruction DSS/2B/2026/46), 50% Childcare Tax Credits (CGI Art. 200 quater B
// & Art. 199 sexdecies), and CNAF 2026 Crèche PSU comparison.
// 100% exact euro-cent BigInt arithmetic delegating guardrails & ruleSet resolution to calculator-kit v1.1.0.
const FrCmgGardeCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);

const LAW_META = Object.freeze({
  region: 'FR',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue expects a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Paris',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_INCOME_CENTS = 5000000;
const MIN_WAGE_CENTS = 1;
const MAX_WAGE_CENTS = 5000;
const MIN_HOURS = 1;
const MAX_HOURS = 300;
const MAX_SOCIAL_CENTS = 500000;
const MIN_CHILDREN = 1;
const MAX_CHILDREN = 10;

const CARE_MODES = Object.freeze(['assistante_maternelle', 'garde_domicile']);
const CARE_MODE_SET = new Set(CARE_MODES);
const AGE_BRACKETS = Object.freeze(['under3', 'age3to5', 'age6to11']);
const AGE_BRACKET_SET = new Set(AGE_BRACKETS);
const DEFAULT_EVAL_DATE = '2026-07-01';

const DEFAULT_STATE = Object.freeze({
  evaluationDate: DEFAULT_EVAL_DATE,
  monthlyIncomeCents: 350000,
  careMode: 'assistante_maternelle',
  hourlyWageCents: 500,
  monthlyHours: 160,
  employerSocialCents: 0,
  dependentChildren: 1,
  aeehChildrenCount: 0,
  childAgeBracket: 'under3',
  ageOnJan1: 1,
  isSingleParent: false,
  isSharedCustody: false,
  sharedCustodyChildren: 0
});

const SCENARIO_PRESETS = Object.freeze({
  assmatMid: DEFAULT_STATE,
  lowIncomeFloor: Object.freeze({
    evaluationDate: DEFAULT_EVAL_DATE,
    monthlyIncomeCents: 50000,
    careMode: 'assistante_maternelle',
    hourlyWageCents: 491,
    monthlyHours: 140,
    employerSocialCents: 0,
    dependentChildren: 1,
    aeehChildrenCount: 0,
    childAgeBracket: 'under3',
    ageOnJan1: 1,
    isSingleParent: false,
    isSharedCustody: false,
    sharedCustodyChildren: 0
  }),
  domicileTwoKids: Object.freeze({
    evaluationDate: DEFAULT_EVAL_DATE,
    monthlyIncomeCents: 500000,
    careMode: 'garde_domicile',
    hourlyWageCents: 1400,
    monthlyHours: 160,
    employerSocialCents: 120000,
    dependentChildren: 2,
    aeehChildrenCount: 0,
    childAgeBracket: 'under3',
    ageOnJan1: 1,
    isSingleParent: false,
    isSharedCustody: false,
    sharedCustodyChildren: 0
  }),
  singleParent6to11: Object.freeze({
    evaluationDate: DEFAULT_EVAL_DATE,
    monthlyIncomeCents: 240000,
    careMode: 'assistante_maternelle',
    hourlyWageCents: 491,
    monthlyHours: 60,
    employerSocialCents: 0,
    dependentChildren: 1,
    aeehChildrenCount: 0,
    childAgeBracket: 'age6to11',
    ageOnJan1: 8,
    isSingleParent: true,
    isSharedCustody: false,
    sharedCustodyChildren: 0
  })
});

const STATE_KEYS = new Set(Object.keys(DEFAULT_STATE));
const API_INPUT_KEYS = new Set([
  ...Object.keys(DEFAULT_STATE),
  'monthlyIncomeEur',
  'hourlyWageEur',
  'employerSocialEur'
]);
const API_OPTIONS_KEYS = new Set(['evaluationDate']);
const HASH_KEYS = new Set(['d', 'r', 'm', 'w', 'h', 's', 'n', 'a', 'b', 'j', 'p', 'c', 'k']);

function fmtEurCents(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: ',',
    group: '\u00a0',
    symbol: '€',
    symbolPosition: 'suffix',
    space: '\u00a0'
  });
}

function fmtSignedEurCents(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: ',',
    group: '\u00a0',
    symbol: '€',
    symbolPosition: 'suffix',
    space: '\u00a0',
    signed: true
  });
}

function fmtEur(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new TypeError('fmtEur expects a finite number');
  }
  const minor = CK.roundMajorNumberToMinorBigInt(amount, 2, 'HALF_UP');
  return fmtEurCents(minor);
}

function fmtSignedEur(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new TypeError('fmtSignedEur expects a finite number');
  }
  const minor = CK.roundMajorNumberToMinorBigInt(amount, 2, 'HALF_UP');
  return fmtSignedEurCents(minor);
}

function fmtPctBps(bps) {
  const n = typeof bps === 'bigint' ? bps : BigInt(Math.round(bps));
  const whole = n / 100n;
  const frac = (n % 100n).toString().padStart(2, '0');
  return `${whole},${frac}\u00a0%`;
}

function fmtEffortPpm(ppm) {
  const n = typeof ppm === 'bigint' ? ppm : BigInt(ppm);
  const whole = n / 10000n;
  const frac = (n % 10000n).toString().padStart(4, '0');
  return `${whole},${frac}\u00a0%`;
}

function formatCentsForInput(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: ',',
    group: ''
  });
}

function parseEurCentsStrict(raw, minCents = 0, maxCents = MAX_INCOME_CENTS) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return { ok: false, reason: 'invalid-number' };
    const big = CK.roundMajorNumberToMinorBigInt(raw, 2, 'HALF_UP');
    if (big < BigInt(minCents) || big > BigInt(maxCents)) return { ok: false, reason: 'out-of-range' };
    return { ok: true, value: Number(big) };
  }
  if (typeof raw !== 'string') return { ok: false, reason: 'invalid-type' };
  const s = raw.trim();
  if (!s) return { ok: false, reason: 'empty' };
  // Strict French/standard decimal input: digits with optional single ',' or '.' and up to 2 decimal digits.
  // Rejects thousands dots/spaces, scientific notation, currency signs, negative signs.
  const m = /^(\d+)(?:[,.](\d{1,2}))?$/.exec(s);
  if (!m) return { ok: false, reason: 'invalid-format' };
  const whole = BigInt(m[1]);
  const frac = BigInt((m[2] || '').padEnd(2, '0'));
  const total = whole * 100n + frac;
  if (total < BigInt(minCents) || total > BigInt(maxCents)) {
    return { ok: false, reason: 'out-of-range' };
  }
  return { ok: true, value: Number(total) };
}

function parseStrictInt(raw, minVal, maxVal) {
  let n;
  if (typeof raw === 'number') {
    if (!Number.isInteger(raw)) return { ok: false, reason: 'not-integer' };
    n = raw;
  } else if (typeof raw === 'string') {
    const s = raw.trim();
    if (!/^\d+$/.test(s)) return { ok: false, reason: 'invalid-integer' };
    n = Number(s);
  } else {
    return { ok: false, reason: 'invalid-type' };
  }
  if (!Number.isSafeInteger(n) || n < minVal || n > maxVal) {
    return { ok: false, reason: 'out-of-range' };
  }
  return { ok: true, value: n };
}

function isAgeConsistentWithBracket(ageOnJan1, bracket) {
  if (bracket === 'under3') return ageOnJan1 >= 0 && ageOnJan1 <= 2;
  if (bracket === 'age3to5') return ageOnJan1 >= 2 && ageOnJan1 <= 5;
  if (bracket === 'age6to11') return ageOnJan1 >= 5 && ageOnJan1 <= 11;
  return false;
}

function baseEffortTier(dependentChildren) {
  if (dependentChildren <= 1) return 0;
  if (dependentChildren === 2) return 1;
  if (dependentChildren === 3) return 2;
  if (dependentChildren <= 7) return 3;
  return 4;
}

function validateCrossFieldState(st) {
  if (st.aeehChildrenCount > st.dependentChildren) {
    return 'aeeh-exceeds-children';
  }
  if (st.sharedCustodyChildren > st.dependentChildren) {
    return 'shared-exceeds-children';
  }
  if (st.isSharedCustody && st.sharedCustodyChildren < 1) {
    return 'shared-custody-count-mismatch';
  }
  if (!isAgeConsistentWithBracket(st.ageOnJan1, st.childAgeBracket)) {
    return 'age-bracket-mismatch';
  }
  return null;
}

function normalizeStateRuntime(partial = {}) {
  CK.assertPlainObjectKeys(partial, STATE_KEYS, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });
  const merged = { ...DEFAULT_STATE, ...partial };
  const dateRes = CK.resolveEvaluationDateStrict(merged.evaluationDate, undefined, DEFAULT_EVAL_DATE);
  if (!dateRes.ok) throw new RangeError(`Invalid evaluationDate: ${dateRes.reason}`);
  if (!Number.isSafeInteger(merged.monthlyIncomeCents) || merged.monthlyIncomeCents < 0 || merged.monthlyIncomeCents > MAX_INCOME_CENTS) {
    throw new RangeError('monthlyIncomeCents out of range');
  }
  if (!CARE_MODE_SET.has(merged.careMode)) throw new RangeError('Invalid careMode');
  if (!Number.isSafeInteger(merged.hourlyWageCents) || merged.hourlyWageCents < MIN_WAGE_CENTS || merged.hourlyWageCents > MAX_WAGE_CENTS) {
    throw new RangeError('hourlyWageCents out of range');
  }
  if (!Number.isSafeInteger(merged.monthlyHours) || merged.monthlyHours < MIN_HOURS || merged.monthlyHours > MAX_HOURS) {
    throw new RangeError('monthlyHours out of range');
  }
  if (!Number.isSafeInteger(merged.employerSocialCents) || merged.employerSocialCents < 0 || merged.employerSocialCents > MAX_SOCIAL_CENTS) {
    throw new RangeError('employerSocialCents out of range');
  }
  if (!Number.isSafeInteger(merged.dependentChildren) || merged.dependentChildren < MIN_CHILDREN || merged.dependentChildren > MAX_CHILDREN) {
    throw new RangeError('dependentChildren out of range');
  }
  if (!Number.isSafeInteger(merged.aeehChildrenCount) || merged.aeehChildrenCount < 0 || merged.aeehChildrenCount > MAX_CHILDREN) {
    throw new RangeError('aeehChildrenCount out of range');
  }
  if (!AGE_BRACKET_SET.has(merged.childAgeBracket)) throw new RangeError('Invalid childAgeBracket');
  if (!Number.isSafeInteger(merged.ageOnJan1) || merged.ageOnJan1 < 0 || merged.ageOnJan1 > 11) {
    throw new RangeError('ageOnJan1 out of range');
  }
  if (typeof merged.isSingleParent !== 'boolean') throw new TypeError('isSingleParent must be boolean');
  if (typeof merged.isSharedCustody !== 'boolean') throw new TypeError('isSharedCustody must be boolean');
  if (!Number.isSafeInteger(merged.sharedCustodyChildren) || merged.sharedCustodyChildren < 0 || merged.sharedCustodyChildren > MAX_CHILDREN) {
    throw new RangeError('sharedCustodyChildren out of range');
  }
  merged.evaluationDate = dateRes.date;
  const crossErr = validateCrossFieldState(merged);
  if (crossErr) throw new RangeError(crossErr);
  return merged;
}

function rejectResult(reason, status = 'invalid', evaluationDate = null) {
  return {
    ok: false,
    status,
    reason,
    actionsAllowed: false,
    evaluationDate,
    snapshot: null
  };
}

function evaluateCore(state, evalDateIso) {
  // Single-source-of-truth: delegate ALL arithmetic & ruleSet resolution to calculator-kit engine!
  const kitRes = kitEngine.evaluate({
    monthlyIncomeEur: formatCentsForInput(state.monthlyIncomeCents),
    careMode: state.careMode,
    hourlyWageEur: formatCentsForInput(state.hourlyWageCents),
    monthlyHours: String(state.monthlyHours),
    employerSocialEur: formatCentsForInput(state.employerSocialCents),
    dependentChildren: String(state.dependentChildren),
    aeehChildrenCount: String(state.aeehChildrenCount),
    childAgeBracket: state.childAgeBracket,
    ageOnJan1: String(state.ageOnJan1),
    isSingleParent: state.isSingleParent,
    isSharedCustody: state.isSharedCustody,
    sharedCustodyChildren: String(state.sharedCustodyChildren)
  }, { evaluationDate: evalDateIso });

  if (!kitRes.actionsAllowed) {
    return rejectResult(kitRes.reason || kitRes.status || 'rule-window-rejected', kitRes.status || 'out-of-window', evalDateIso);
  }

  const out = kitRes.snapshot.outputs;
  const n = k => Number(out[k]);
  const ruleSetId = kitRes.snapshot.ruleSetId || kitRes.ruleSet.id;
  const ruleObj = DESCRIPTOR.ruleSets.find(rs => rs.id === ruleSetId);
  const p = DESCRIPTOR.params[ruleObj.paramsRef];
  const isAssmat = state.careMode === 'assistante_maternelle';
  const refHourlyCents = Number(isAssmat ? p.assmatRefCents : p.domicileRefCents);
  const capHourlyCents = Number(isAssmat ? p.assmatCapCents : p.domicileCapCents);
  const domicileCotCapAppliedCents = isAssmat
    ? 0
    : Number(state.childAgeBracket === 'under3' ? p.domicileCotCapUnder3 : (state.childAgeBracket === 'age3to5' ? p.domicileCotCap3to5 : p.domicileCotCap6to11));

  const grossWageCents = n('grossWageCents');
  const eligWageCents = n('eligWageCents');
  const employerSocialCents = state.employerSocialCents;
  const cmgCotCents = n('cmgCotCents');
  const cmgTotalCents = n('cmgTotalCents');
  const netBeforeTaxCents = n('netBeforeTaxCents');
  const taxCreditAnnualCents = n('taxCreditAnnualCents');
  const annualNetBeforeTaxCents = netBeforeTaxCents * 12;

  return {
    ok: true,
    status: 'ok',
    reason: null,
    actionsAllowed: true,
    evaluationDate: evalDateIso,
    snapshot: Object.freeze({
      ruleSetId,
      effectiveFrom: ruleObj.from,
      effectiveTo: ruleObj.toExclusive,
      cmgFloorCents: Number(p.cmgFloorCents),
      psuFloorCents: Number(p.psuFloorCents),
      resourceCeilingCents: Number(p.resourceCeilingCents),
      refHourlyCents,
      capHourlyCents,
      domicileCotCapAppliedCents
    }),
    cmgEligible: Boolean(out.cmgEligible),
    psuApplicable: Boolean(out.psuApplicable),
    taxCreditEligible: Boolean(out.taxCreditEligible),
    baseTier: baseEffortTier(state.dependentChildren),
    effectiveTier: n('effectiveTier'),
    effortPpm: n('effortPpm'),
    psuEffortPpm: Number(p.effortPpmAssmat[String(n('effectiveTier'))]),
    rCmgCents: n('rCmgCents'),
    rPsuCents: n('rPsuCents'),
    coverageBps: n('coverageBps'),
    grossWageCents,
    eligWageCents,
    wageExcessMonthlyCents: grossWageCents - eligWageCents,
    employerSocialCents,
    grossTotalCents: grossWageCents + employerSocialCents,
    cmgRemCents: n('cmgRemCents'),
    cmgCotCents,
    cmgTotalCents,
    socialFamilyRemainderCents: employerSocialCents - cmgCotCents,
    netBeforeTaxCents,
    annualNetBeforeTaxCents,
    taxCreditAnnualCapCents: n('taxCreditAnnualCapCents'),
    taxCreditAnnualCents,
    taxCreditMonthlyCents: n('taxCreditMonthlyCents'),
    finalNetMonthlyCents: n('finalNetMonthlyCents'),
    finalNetAnnualCents: annualNetBeforeTaxCents - taxCreditAnnualCents,
    psuHourlyRateCents: n('psuHourlyRateCents'),
    psuGrossMonthlyCents: n('psuGrossMonthlyCents'),
    psuFinalNetMonthlyCents: n('psuFinalNetMonthlyCents'),
    vsPsuMonthlyDeltaCents: n('vsPsuMonthlyDeltaCents')
  };
}

function computeFrCmgGarde(input = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(input, API_INPUT_KEYS, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, API_OPTIONS_KEYS, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return rejectResult(err.message || 'invalid-object');
  }

  // Reject dual Eur + Cents aliases in the same call
  if (Object.prototype.hasOwnProperty.call(input, 'monthlyIncomeEur') && Object.prototype.hasOwnProperty.call(input, 'monthlyIncomeCents')) {
    return rejectResult('duplicate-income-alias');
  }
  if (Object.prototype.hasOwnProperty.call(input, 'hourlyWageEur') && Object.prototype.hasOwnProperty.call(input, 'hourlyWageCents')) {
    return rejectResult('duplicate-wage-alias');
  }
  if (Object.prototype.hasOwnProperty.call(input, 'employerSocialEur') && Object.prototype.hasOwnProperty.call(input, 'employerSocialCents')) {
    return rejectResult('duplicate-social-alias');
  }

  const dateRes = CK.resolveEvaluationDateStrict(input.evaluationDate, options.evaluationDate, DEFAULT_EVAL_DATE);
  if (!dateRes.ok) {
    return rejectResult(dateRes.reason);
  }

  const next = { ...DEFAULT_STATE, evaluationDate: dateRes.date };

  if (Object.prototype.hasOwnProperty.call(input, 'monthlyIncomeEur')) {
    const p = parseEurCentsStrict(input.monthlyIncomeEur, 0, MAX_INCOME_CENTS);
    if (!p.ok) return rejectResult(`monthlyIncomeEur:${p.reason}`);
    next.monthlyIncomeCents = p.value;
  } else if (Object.prototype.hasOwnProperty.call(input, 'monthlyIncomeCents')) {
    if (typeof input.monthlyIncomeCents !== 'number' || !Number.isSafeInteger(input.monthlyIncomeCents) || input.monthlyIncomeCents < 0 || input.monthlyIncomeCents > MAX_INCOME_CENTS) {
      return rejectResult('invalid-monthlyIncomeCents');
    }
    next.monthlyIncomeCents = input.monthlyIncomeCents;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'careMode')) {
    if (!CARE_MODE_SET.has(input.careMode)) return rejectResult('invalid-careMode');
    next.careMode = input.careMode;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'hourlyWageEur')) {
    const p = parseEurCentsStrict(input.hourlyWageEur, MIN_WAGE_CENTS, MAX_WAGE_CENTS);
    if (!p.ok) return rejectResult(`hourlyWageEur:${p.reason}`);
    next.hourlyWageCents = p.value;
  } else if (Object.prototype.hasOwnProperty.call(input, 'hourlyWageCents')) {
    if (typeof input.hourlyWageCents !== 'number' || !Number.isSafeInteger(input.hourlyWageCents) || input.hourlyWageCents < MIN_WAGE_CENTS || input.hourlyWageCents > MAX_WAGE_CENTS) {
      return rejectResult('invalid-hourlyWageCents');
    }
    next.hourlyWageCents = input.hourlyWageCents;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'monthlyHours')) {
    const p = parseStrictInt(input.monthlyHours, MIN_HOURS, MAX_HOURS);
    if (!p.ok) return rejectResult(`monthlyHours:${p.reason}`);
    next.monthlyHours = p.value;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'employerSocialEur')) {
    const p = parseEurCentsStrict(input.employerSocialEur, 0, MAX_SOCIAL_CENTS);
    if (!p.ok) return rejectResult(`employerSocialEur:${p.reason}`);
    next.employerSocialCents = p.value;
  } else if (Object.prototype.hasOwnProperty.call(input, 'employerSocialCents')) {
    if (typeof input.employerSocialCents !== 'number' || !Number.isSafeInteger(input.employerSocialCents) || input.employerSocialCents < 0 || input.employerSocialCents > MAX_SOCIAL_CENTS) {
      return rejectResult('invalid-employerSocialCents');
    }
    next.employerSocialCents = input.employerSocialCents;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'dependentChildren')) {
    const p = parseStrictInt(input.dependentChildren, MIN_CHILDREN, MAX_CHILDREN);
    if (!p.ok) return rejectResult(`dependentChildren:${p.reason}`);
    next.dependentChildren = p.value;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'aeehChildrenCount')) {
    const p = parseStrictInt(input.aeehChildrenCount, 0, MAX_CHILDREN);
    if (!p.ok) return rejectResult(`aeehChildrenCount:${p.reason}`);
    next.aeehChildrenCount = p.value;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'childAgeBracket')) {
    if (!AGE_BRACKET_SET.has(input.childAgeBracket)) return rejectResult('invalid-childAgeBracket');
    next.childAgeBracket = input.childAgeBracket;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'ageOnJan1')) {
    const p = parseStrictInt(input.ageOnJan1, 0, 11);
    if (!p.ok) return rejectResult(`ageOnJan1:${p.reason}`);
    next.ageOnJan1 = p.value;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'isSingleParent')) {
    if (typeof input.isSingleParent !== 'boolean') return rejectResult('invalid-isSingleParent');
    next.isSingleParent = input.isSingleParent;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'isSharedCustody')) {
    if (typeof input.isSharedCustody !== 'boolean') return rejectResult('invalid-isSharedCustody');
    next.isSharedCustody = input.isSharedCustody;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'sharedCustodyChildren')) {
    const p = parseStrictInt(input.sharedCustodyChildren, 0, MAX_CHILDREN);
    if (!p.ok) return rejectResult(`sharedCustodyChildren:${p.reason}`);
    next.sharedCustodyChildren = p.value;
  }

  const crossErr = validateCrossFieldState(next);
  if (crossErr) return rejectResult(crossErr);

  return evaluateCore(next, dateRes.date);
}

const DRAFT_KEYS = new Set([
  'monthlyIncomeCents',
  'hourlyWageCents',
  'monthlyHours',
  'employerSocialCents',
  'dependentChildren',
  'aeehChildrenCount',
  'ageOnJan1',
  'sharedCustodyChildren'
]);

function evaluateRuntimeWithDrafts(state = {}, drafts = {}, options = {}) {
  let cleanState;
  try {
    cleanState = normalizeStateRuntime(state);
    CK.assertPlainObjectKeys(drafts, DRAFT_KEYS, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
    CK.assertPlainObjectKeys(options, API_OPTIONS_KEYS, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return rejectResult(err.message || 'invalid-runtime-args');
  }

  const evalDateRes = CK.resolveEvaluationDateStrict(cleanState.evaluationDate, options.evaluationDate, DEFAULT_EVAL_DATE);
  if (!evalDateRes.ok) return rejectResult(evalDateRes.reason);

  const merged = { ...cleanState, evaluationDate: evalDateRes.date };
  const fieldErrors = {};

  for (const [k, rawVal] of Object.entries(drafts)) {
    if (typeof rawVal !== 'string') {
      return rejectResult(`draft-not-string:${k}`);
    }
    let parsed;
    if (k === 'monthlyIncomeCents') parsed = parseEurCentsStrict(rawVal, 0, MAX_INCOME_CENTS);
    else if (k === 'hourlyWageCents') parsed = parseEurCentsStrict(rawVal, MIN_WAGE_CENTS, MAX_WAGE_CENTS);
    else if (k === 'employerSocialCents') parsed = parseEurCentsStrict(rawVal, 0, MAX_SOCIAL_CENTS);
    else if (k === 'monthlyHours') parsed = parseStrictInt(rawVal, MIN_HOURS, MAX_HOURS);
    else if (k === 'dependentChildren') parsed = parseStrictInt(rawVal, MIN_CHILDREN, MAX_CHILDREN);
    else if (k === 'aeehChildrenCount') parsed = parseStrictInt(rawVal, 0, MAX_CHILDREN);
    else if (k === 'ageOnJan1') parsed = parseStrictInt(rawVal, 0, 11);
    else if (k === 'sharedCustodyChildren') parsed = parseStrictInt(rawVal, 0, MAX_CHILDREN);
    if (!parsed || !parsed.ok) {
      fieldErrors[k] = parsed ? parsed.reason : 'invalid';
    } else {
      merged[k] = parsed.value;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ...rejectResult('invalid-draft-fields', 'invalid', evalDateRes.date), fieldErrors };
  }

  const crossErr = validateCrossFieldState(merged);
  if (crossErr) {
    return { ...rejectResult(crossErr, 'invalid', evalDateRes.date), fieldErrors: { _cross: crossErr } };
  }

  return evaluateCore(merged, evalDateRes.date);
}

function encodeScenarioHash(state) {
  const clean = normalizeStateRuntime(state);
  const parts = [
    `d=${encodeURIComponent(clean.evaluationDate)}`,
    `r=${clean.monthlyIncomeCents}`,
    `m=${clean.careMode}`,
    `w=${clean.hourlyWageCents}`,
    `h=${clean.monthlyHours}`,
    `s=${clean.employerSocialCents}`,
    `n=${clean.dependentChildren}`,
    `a=${clean.aeehChildrenCount}`,
    `b=${clean.childAgeBracket}`,
    `j=${clean.ageOnJan1}`,
    `p=${clean.isSingleParent ? 1 : 0}`,
    `c=${clean.isSharedCustody ? 1 : 0}`,
    `k=${clean.sharedCustodyChildren}`
  ];
  return `#${parts.join('&')}`;
}

function inspectScenarioHash(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEYS);
  if (parsed.status === 'empty') {
    return { kind: 'none', state: null, reason: null };
  }
  if (parsed.status !== 'valid') {
    return { kind: 'invalid', state: null, reason: parsed.reason };
  }
  const q = parsed.params;
  const candidate = { ...DEFAULT_STATE };
  try {
    if (q.d !== undefined) {
      const dr = CK.resolveEvaluationDateStrict(q.d, undefined, DEFAULT_EVAL_DATE);
      if (!dr.ok) return { kind: 'invalid', state: null, reason: dr.reason };
      candidate.evaluationDate = dr.date;
    }
    if (q.r !== undefined) {
      const p = parseStrictInt(q.r, 0, MAX_INCOME_CENTS);
      if (!p.ok) return { kind: 'invalid', state: null, reason: 'invalid-r' };
      candidate.monthlyIncomeCents = p.value;
    }
    if (q.m !== undefined) {
      if (!CARE_MODE_SET.has(q.m)) return { kind: 'invalid', state: null, reason: 'invalid-m' };
      candidate.careMode = q.m;
    }
    if (q.w !== undefined) {
      const p = parseStrictInt(q.w, MIN_WAGE_CENTS, MAX_WAGE_CENTS);
      if (!p.ok) return { kind: 'invalid', state: null, reason: 'invalid-w' };
      candidate.hourlyWageCents = p.value;
    }
    if (q.h !== undefined) {
      const p = parseStrictInt(q.h, MIN_HOURS, MAX_HOURS);
      if (!p.ok) return { kind: 'invalid', state: null, reason: 'invalid-h' };
      candidate.monthlyHours = p.value;
    }
    if (q.s !== undefined) {
      const p = parseStrictInt(q.s, 0, MAX_SOCIAL_CENTS);
      if (!p.ok) return { kind: 'invalid', state: null, reason: 'invalid-s' };
      candidate.employerSocialCents = p.value;
    }
    if (q.n !== undefined) {
      const p = parseStrictInt(q.n, MIN_CHILDREN, MAX_CHILDREN);
      if (!p.ok) return { kind: 'invalid', state: null, reason: 'invalid-n' };
      candidate.dependentChildren = p.value;
    }
    if (q.a !== undefined) {
      const p = parseStrictInt(q.a, 0, MAX_CHILDREN);
      if (!p.ok) return { kind: 'invalid', state: null, reason: 'invalid-a' };
      candidate.aeehChildrenCount = p.value;
    }
    if (q.b !== undefined) {
      if (!AGE_BRACKET_SET.has(q.b)) return { kind: 'invalid', state: null, reason: 'invalid-b' };
      candidate.childAgeBracket = q.b;
    }
    if (q.j !== undefined) {
      const p = parseStrictInt(q.j, 0, 11);
      if (!p.ok) return { kind: 'invalid', state: null, reason: 'invalid-j' };
      candidate.ageOnJan1 = p.value;
    }
    if (q.p !== undefined) {
      if (q.p !== '0' && q.p !== '1') return { kind: 'invalid', state: null, reason: 'invalid-p' };
      candidate.isSingleParent = q.p === '1';
    }
    if (q.c !== undefined) {
      if (q.c !== '0' && q.c !== '1') return { kind: 'invalid', state: null, reason: 'invalid-c' };
      candidate.isSharedCustody = q.c === '1';
    }
    if (q.k !== undefined) {
      const p = parseStrictInt(q.k, 0, MAX_CHILDREN);
      if (!p.ok) return { kind: 'invalid', state: null, reason: 'invalid-k' };
      candidate.sharedCustodyChildren = p.value;
    }
    const clean = normalizeStateRuntime(candidate);
    const evalCheck = evaluateCore(clean, clean.evaluationDate);
    if (!evalCheck.ok) return { kind: 'invalid', state: null, reason: evalCheck.reason };
    return { kind: 'valid', state: clean, reason: null };
  } catch (err) {
    return { kind: 'invalid', state: null, reason: err.message || 'invalid-hash' };
  }
}

function parseScenarioHash(rawHash) {
  const res = inspectScenarioHash(rawHash);
  return res.kind === 'valid' ? res.state : null;
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  CARE_MODES,
  AGE_BRACKETS,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  fmtPctBps,
  fmtEffortPpm,
  formatCentsForInput,
  parseEurCentsStrict,
  parseStrictInt,
  isAgeConsistentWithBracket,
  normalizeStateRuntime,
  evaluateRuntimeWithDrafts,
  computeFrCmgGarde,
  inspectScenarioHash,
  parseScenarioHash,
  encodeScenarioHash
});
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = FrCmgGardeCalc;
}
