import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtEur,
  fmtSignedEur,
  fmtEurCents,
  fmtSignedEurCents,
  fmtPctBps,
  formatCentsForInput,
  parseEurCentsStrict,
  inspectScenarioHash,
  parseScenarioHash,
  encodeScenarioHash,
  normalizeStateRuntime,
  evaluateRuntimeWithDrafts,
  computeFrCmgGarde,
  createWorkbenchApp
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and distinguishes draft from verified coverage', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Structural verification only.');
});

test('manual update instructions, static traceRuleVal=—, and offline parity', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="fr"[^>]*\bdata-region="FR"/);
  assert.match(page, /id="traceRuleVal">—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('Bilingual FR + EN locales, complete labels, safe fallback to en', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'fr']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.fr)) assert.ok(t[field]?.trim(), `${lang} missing ${field}`);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], `index.html missing ${field}`);
  }
  assert.equal(detectLanguage(['fr-FR']), 'fr');
  assert.equal(detectLanguage(['fr-BE']), 'fr');
  assert.equal(detectLanguage(['de-DE', 'fr-FR']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'en');
  assert.equal(detectLanguage([], 'fr-FR'), 'fr');
  assert.equal(detectLanguage([], 'ja-JP'), 'en');
});

test('All 28 independent-hand-calculation Oracles pass 100% exact via computeFrCmgGarde', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 28, `Expected 28 oracles, got ${oracleDoc.cases.length}`);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const r = computeFrCmgGarde(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(r.ok, true, `Oracle ${c.id} failed: ${r.reason}`);
    assert.equal(r.snapshot.ruleSetId, c.ruleVersion, `Oracle ${c.id} ruleSet mismatch`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = r[k];
      const expectedVal = typeof exp === 'boolean' ? exp : Number(exp);
      assert.equal(actual, expectedVal, `Oracle ${c.id} field ${k}: expected ${expectedVal}, got ${actual}`);
    }
  }
});

test('Strict API validation: Eur vs Cents aliases, plain-object + Symbol + non-enumerable, conflicting dates, cross-field, out-of-window', () => {
  const byStr = computeFrCmgGarde({ monthlyIncomeEur: '3500,00', hourlyWageEur: '5,00', employerSocialEur: '0,00' });
  const byNum = computeFrCmgGarde({ monthlyIncomeEur: 3500, hourlyWageEur: 5, employerSocialEur: 0 });
  const byCents = computeFrCmgGarde({ monthlyIncomeCents: 350000, hourlyWageCents: 500, employerSocialCents: 0 });
  assert.equal(byStr.ok, true);
  assert.equal(byNum.finalNetMonthlyCents, byStr.finalNetMonthlyCents);
  assert.equal(byCents.finalNetMonthlyCents, byStr.finalNetMonthlyCents);

  // Conflicting evaluationDate rejected; identical accepted
  assert.equal(computeFrCmgGarde({ evaluationDate: '2026-03-15' }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.equal(computeFrCmgGarde({ evaluationDate: '2026-03-15' }, { evaluationDate: '2026-03-15' }).ok, true);

  // Out-of-window rejected
  assert.equal(computeFrCmgGarde({}, { evaluationDate: '2025-12-31' }).ok, false);
  assert.equal(computeFrCmgGarde({}, { evaluationDate: '2027-01-01' }).ok, false);

  class CustomObj { constructor() { this.monthlyHours = 160; } }
  const nonEnum = Object.defineProperty({}, 'monthlyHours', { value: 160, enumerable: false });
  const symKey = { [Symbol('s')]: 1 };
  const badCalls = [
    null, 'invalid', [], new Date(), new CustomObj(), nonEnum, symKey,
    { unknownField: 1 },
    { monthlyIncomeEur: undefined },
    { monthlyIncomeEur: '3500,00', monthlyIncomeCents: 350000 },
    { hourlyWageEur: '5,00', hourlyWageCents: 500 },
    { employerSocialEur: '100,00', employerSocialCents: 10000 },
    { monthlyIncomeEur: '' },
    { monthlyIncomeEur: '3 500,00' },
    { monthlyIncomeEur: '3500,123' },
    { monthlyIncomeEur: '50000,01' },
    { hourlyWageEur: '0,00' },
    { monthlyHours: 0 },
    { monthlyHours: 301 },
    { careMode: 'micro_creche' },
    { dependentChildren: 1, aeehChildrenCount: 2 },
    { dependentChildren: 1, sharedCustodyChildren: 2 },
    { isSharedCustody: true, sharedCustodyChildren: 0 },
    { childAgeBracket: 'under3', ageOnJan1: 4 },
    { childAgeBracket: 'age6to11', ageOnJan1: 3 }
  ];
  for (const bad of badCalls) {
    const r = computeFrCmgGarde(bad);
    assert.equal(r.ok, false, `Expected rejection for ${String(bad)}`);
    assert.equal(r.actionsAllowed, false);
  }

  assert.equal(evaluateRuntimeWithDrafts({ monthlyHours: 0 }, { monthlyHours: '160' }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.equal(evaluateRuntimeWithDrafts({}, { monthlyHours: 160 }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.throws(() => normalizeStateRuntime(nonEnum), TypeError);
  assert.throws(() => normalizeStateRuntime(symKey), TypeError);
});

test('Scenario hash strictly validates keys, delimiters, duplicates, and cross-field rules', () => {
  assert.equal(inspectScenarioHash('').kind, 'none');
  assert.equal(inspectScenarioHash('#').kind, 'none');
  const h = encodeScenarioHash({ ...DEFAULT_STATE, monthlyIncomeCents: 500000, dependentChildren: 2, aeehChildrenCount: 1 });
  const ok = inspectScenarioHash(h);
  assert.equal(ok.kind, 'valid');
  assert.deepEqual(parseScenarioHash(h), ok.state);
  for (const bad of ['#x=1', '#?r=350000', '#r=350000&&h=160', '#r=350000&r=400000', '#d=2027-01-01', '#n=1&a=2']) {
    assert.equal(inspectScenarioHash(bad).kind, 'invalid', `Expected invalid hash: ${bad}`);
  }
});

test('Real workbench DOM lifecycle: opt-in storage (0 writes), static trace hydration, Copy/CSV/Print onclick, clean share + AbortError, R266 retraction, empty-# recovery, preserve invalid drafts', async () => {
  const els = new Map();
  const makeEl = (id, tag = 'div', attrs = {}) => {
    const listeners = {};
    const classSet = new Set();
    const el = {
      id,
      tagName: tag.toUpperCase(),
      value: attrs.value ?? '',
      textContent: attrs.textContent ?? '',
      hidden: Boolean(attrs.hidden),
      disabled: false,
      href: '',
      download: '',
      dataset: {},
      style: {},
      innerHTML: '',
      children: [],
      attributes: { ...attrs },
      parentElement: { classList: { add: c => classSet.add(c), remove: c => classSet.delete(c), has: c => classSet.has(c) } },
      getAttribute: k => el.attributes[k] ?? null,
      setAttribute: (k, v) => { el.attributes[k] = String(v); },
      addEventListener: (ev, fn) => { (listeners[ev] ||= []).push(fn); },
      dispatch: (ev, payload = {}) => { for (const fn of (listeners[ev] || [])) fn({ target: el, ...payload }); },
      appendChild: child => { el.children.push(child); return child; },
      remove: () => {},
      click: () => { el._clicked = (el._clicked || 0) + 1; el.dispatch('click'); }
    };
    els.set(id, el);
    return el;
  };

  for (const id of [
    'lawReview', 'storageBanner', 'errorBanner', 'errorBannerText', 'errorReset', 'recoverStorageBtn',
    'heroNetOut', 'heroSubOut', 'statusPill', 'barDirectFill', 'barPsuFill', 'barGrossFill',
    'barDirectVal', 'barPsuVal', 'barGrossVal', 'cmgOut', 'cmgSub', 'taxOut', 'taxSub',
    'psuOut', 'psuSub', 'annualOut', 'annualSub', 'insightBanner', 'traceRuleVal',
    'presetAssmatBtn', 'presetFloorBtn', 'presetDomicileBtn', 'presetSingleBtn',
    'periodSelect', 'bracketSelect', 'modeAssmatBtn', 'modeDomicileBtn',
    'incomeInput', 'hoursInput', 'wageInput', 'socialInput', 'childrenInput', 'aeehInput', 'ageJan1Input', 'sharedCountInput',
    'incomeDown', 'incomeUp', 'hoursDown', 'hoursUp', 'wageDown', 'wageUp', 'socialDown', 'socialUp',
    'childrenDown', 'childrenUp', 'aeehDown', 'aeehUp', 'ageJan1Down', 'ageJan1Up', 'sharedCountDown', 'sharedCountUp',
    'singleParentToggle', 'sharedCustodyToggle', 'shareIncludeScenarioBtn', 'saveOptInBtn',
    'shareBtn', 'share', 'copySummary', 'exportCsvBtn', 'printBtn', 'resetBtn',
    'copyFallbackBox', 'copyFallbackArea', 'closeCopyFallbackBtn',
    'undoStepBtn', 'redoStepBtn', 'undoBtn', 'help', 'language', 'feedback', 'toast', 'toastText'
  ]) {
    makeEl(id);
  }
  els.get('modeAssmatBtn').setAttribute('data-mode', 'assistante_maternelle');
  els.get('modeDomicileBtn').setAttribute('data-mode', 'garde_domicile');
  els.get('traceRuleVal').textContent = '—';

  const store = new Map();
  let storageWrites = 0;
  let shareCalls = [];
  let clipboardCalls = [];
  let printCalls = 0;
  let blobDownloads = [];
  const winListeners = {};

  const doc = {
    documentElement: { lang: 'fr' },
    title: '',
    body: { appendChild: c => { blobDownloads.push(c); return c; } },
    getElementById: id => els.get(id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: tag => makeEl(`dyn-${Math.random()}`, tag)
  };
  const win = {
    navigator: {
      languages: ['fr-FR'],
      language: 'fr-FR',
      share: async payload => { shareCalls.push(payload); },
      clipboard: { writeText: async txt => { clipboardCalls.push(txt); } }
    },
    location: {
      origin: 'https://peterkuo.github.io',
      pathname: '/fr-cmg-garde/',
      href: 'https://peterkuo.github.io/fr-cmg-garde/?private=1#secret=9',
      hash: ''
    },
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { storageWrites += 1; store.set(k, String(v)); },
      removeItem: k => { store.delete(k); }
    },
    Blob: class FakeBlob { constructor(parts) { this.parts = parts; } },
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL: () => {} },
    print: () => { printCalls += 1; },
    setTimeout: () => 1,
    clearTimeout: () => {},
    addEventListener: (ev, fn) => { (winListeners[ev] ||= []).push(fn); }
  };

  const app = createWorkbenchApp(doc, win);
  app.init();

  // 1. Strict opt-in storage: ZERO writes before opt-in!
  assert.equal(storageWrites, 0, 'Must have 0 localStorage writes before user opt-in');
  assert.equal(els.get('traceRuleVal').textContent, 'fr-cmg-2026-apr');
  assert.match(els.get('heroNetOut').textContent, /207,16/);

  // 2. Clean share WITHOUT summary when #shareIncludeScenarioBtn is OFF — strips BOTH ?query AND #hash (R1-P1-05)
  els.get('shareBtn').click();
  await Promise.resolve();
  assert.equal(shareCalls.length, 1);
  assert.equal(shareCalls[0].text, undefined, 'Clean share must NOT include private summary');
  assert.equal(shareCalls[0].url, 'https://peterkuo.github.io/fr-cmg-garde/');

  // 2b. Active money input must NOT reformat mid-typing (R1-P1-04)
  els.get('wageInput').dispatch('focus');
  els.get('wageInput').value = '2';
  els.get('wageInput').dispatch('input');
  assert.equal(els.get('wageInput').value, '2', 'Active money input must not reformat to 2,00 mid-typing');
  els.get('wageInput').dispatch('blur');
  assert.equal(els.get('wageInput').value, '2,00', 'Money input formats to 2,00 on blur');
  els.get('resetBtn').click();

  // 2c. Period Q1 dynamically updates care-mode labels (R1-P2-02)
  els.get('periodSelect').value = '2026-02-01';
  els.get('periodSelect').dispatch('change');
  assert.match(els.get('modeAssmatBtn').textContent, /4,85/);
  assert.match(els.get('modeDomicileBtn').textContent, /10,38/);
  els.get('periodSelect').value = '2026-07-01';
  els.get('periodSelect').dispatch('change');
  assert.match(els.get('modeAssmatBtn').textContent, /4,91/);
  assert.match(els.get('modeDomicileBtn').textContent, /10,50/);

  // 2d. No silent cross-field auto-mutations (R1-P1-03)
  els.get('childrenUp').click(); // 2 children
  els.get('aeehUp').click();
  els.get('aeehUp').click(); // 2 AEEH
  els.get('childrenDown').click(); // 1 child, aeeh must STAY 2 and retract!
  assert.equal(app.getState().aeehChildrenCount, 2, 'Decrementing dependentChildren must not silently mutate aeehChildrenCount');
  assert.equal(els.get('heroNetOut').textContent, '—');
  els.get('resetBtn').click();
  els.get('bracketSelect').value = 'age6to11';
  els.get('bracketSelect').dispatch('change');
  assert.equal(app.getState().ageOnJan1, 1, 'Changing childAgeBracket must not silently overwrite ageOnJan1');
  assert.equal(els.get('heroNetOut').textContent, '—');
  els.get('resetBtn').click();

  // 3. Share WITH summary & # when #shareIncludeScenarioBtn is ON + AbortError handling
  els.get('shareIncludeScenarioBtn').click();
  els.get('shareBtn').click();
  await Promise.resolve();
  assert.equal(shareCalls.length, 2);
  assert.ok(shareCalls[1].text && shareCalls[1].text.includes('207,16'));
  assert.ok(shareCalls[1].url.includes('#d=2026-07-01'));

  win.navigator.share = async () => { const e = new Error('cancel'); e.name = 'AbortError'; throw e; };
  const clipBefore = clipboardCalls.length;
  els.get('shareBtn').click();
  await Promise.resolve();
  assert.equal(clipboardCalls.length, clipBefore, 'AbortError must not trigger clipboard fallback');

  // 4. Copy, CSV, Print onclick
  els.get('copySummary').click();
  await Promise.resolve();
  assert.equal(clipboardCalls.length, clipBefore + 1);
  assert.ok(clipboardCalls[clipboardCalls.length - 1].includes('fr-cmg-2026-apr'));
  els.get('exportCsvBtn').click();
  assert.equal(blobDownloads.length, 1);
  els.get('printBtn').click();
  assert.equal(printCalls, 1);

  // 5. R266 Retraction + preserve invalid draft on select/toggle change!
  els.get('incomeInput').value = 'abc';
  els.get('incomeInput').dispatch('input');
  assert.equal(els.get('heroNetOut').textContent, '—');
  assert.equal(els.get('copySummary').disabled, true);
  assert.equal(els.get('exportCsvBtn').disabled, true);
  assert.equal(els.get('printBtn').disabled, true);
  els.get('singleParentToggle').click();
  assert.equal(els.get('incomeInput').value, 'abc', 'Invalid draft must be preserved across toggle change');
  assert.equal(els.get('heroNetOut').textContent, '—', 'Retraction must persist while draft is invalid');

  // 6. Empty-# recovery + undo/redo reset on external hash load (R1-P1-02)
  els.get('incomeUp').click(); // pushes prior income onto undoStack
  assert.equal(els.get('undoStepBtn').disabled, false);
  win.location.hash = '#invalid=1';
  for (const fn of winListeners.hashchange) fn();
  assert.equal(els.get('heroNetOut').textContent, '—');
  assert.equal(els.get('undoStepBtn').disabled, true, 'External hash load must clear undo history');
  win.location.hash = '';
  for (const fn of winListeners.hashchange) fn();
  assert.match(els.get('heroNetOut').textContent, /207,16/, 'Empty-# must recover clean default state');
  assert.equal(els.get('undoStepBtn').disabled, true);

  // 7. Opt-in storage toggle writes ONLY after explicit opt-in, and clears storage + undo history on opt-out (R1-P1-02)
  assert.equal(storageWrites, 0);
  els.get('saveOptInBtn').click();
  assert.ok(storageWrites >= 1);
  assert.equal(store.get('fr-cmg-garde:optin'), '1');
  els.get('incomeUp').click();
  assert.equal(els.get('undoStepBtn').disabled, false);
  els.get('saveOptInBtn').click();
  assert.equal(store.has('fr-cmg-garde:optin'), false);
  assert.equal(store.has('fr-cmg-garde:v1'), false);
  assert.equal(els.get('undoStepBtn').disabled, true, 'Storage opt-out must clear undo history');
});

test('Shared repo helpers: directory names, preview allowlist, LAW_META', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  assert.doesNotThrow(() => validateDirectoryNames(names));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(LAW_META.region, 'FR');
  assert.equal(LAW_META.timeZone, 'Europe/Paris');
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-01-01T12:00:00Z')), true);
  assert.equal(fmtEur(207.16), '207,16\u00a0€');
  assert.equal(fmtSignedEur(-5.79), '−5,79\u00a0€');
  assert.equal(fmtPctBps(5588), '55,88\u00a0%');
  assert.equal(formatCentsForInput(491), '4,91');
  assert.equal(parseEurCentsStrict('821,00').value, 82100);
  assert.equal(typeof fixedHTML, 'function');
  assert.equal(typeof offlineHTML, 'function');
});
