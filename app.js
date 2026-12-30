'use strict';

(() => {
  const isNode = typeof module !== 'undefined' && typeof require === 'function';
  const CALC = isNode
    ? require('./calc.js')
    : (typeof FrCmgGardeCalc !== 'undefined' ? FrCmgGardeCalc : window.FrCmgGardeCalc);
  const LOCALES = isNode
    ? require('./locales.js')
    : {
        messages: typeof messages !== 'undefined' ? messages : window.messages,
        detectLanguage: typeof detectLanguage !== 'undefined' ? detectLanguage : window.detectLanguage
      };

  const STORAGE_KEY = 'fr-cmg-garde:v1';
  const STORAGE_OPTIN_KEY = 'fr-cmg-garde:optin';

  function createWorkbenchApp(doc, win) {
    const $ = id => doc.getElementById(id);
    let lang = LOCALES.detectLanguage(
      win.navigator && win.navigator.languages ? win.navigator.languages : [],
      win.navigator && win.navigator.language ? win.navigator.language : 'fr-FR'
    );
    const t = key => (LOCALES.messages[lang] && LOCALES.messages[lang][key]) || LOCALES.messages.fr[key] || key;
    const fmt = (key, map = {}) => String(t(key)).replace(/\{(\w+)\}/g, (_, k) => (k in map ? map[k] : `{${k}}`));

    let state = { ...CALC.DEFAULT_STATE };
    let drafts = {};
    let hashBlocked = false;
    let shareIncludeScenario = false;
    let saveOptIn = false;
    let undoStack = [];
    let redoStack = [];
    let lastResult = null;
    let editingDomId = null;

    const fieldMap = {
      monthlyIncomeCents: 'incomeInput',
      hourlyWageCents: 'wageInput',
      monthlyHours: 'hoursInput',
      employerSocialCents: 'socialInput',
      dependentChildren: 'childrenInput',
      aeehChildrenCount: 'aeehInput',
      ageOnJan1: 'ageJan1Input',
      sharedCustodyChildren: 'sharedCountInput'
    };

    function showToast(msg, withUndo = false) {
      const toast = $('toast');
      const txt = $('toastText');
      const uBtn = $('undoBtn');
      if (!toast || !txt) return;
      txt.textContent = msg;
      if (uBtn) uBtn.hidden = !withUndo;
      try {
        if (typeof toast.showPopover === 'function') toast.showPopover();
        else toast.hidden = false;
      } catch {
        toast.hidden = false;
      }
      if (win._toastTimer) win.clearTimeout(win._toastTimer);
      win._toastTimer = win.setTimeout(() => {
        try {
          if (typeof toast.hidePopover === 'function') toast.hidePopover();
          else toast.hidden = true;
        } catch {
          toast.hidden = true;
        }
      }, 3200);
    }

    function applyTranslations() {
      doc.documentElement.lang = lang;
      doc.title = t('title');
      for (const el of doc.querySelectorAll('[data-text]')) {
        const key = el.getAttribute('data-text');
        if (key && LOCALES.messages[lang] && LOCALES.messages[lang][key] !== undefined) {
          el.textContent = LOCALES.messages[lang][key];
        }
      }
      const fb = $('feedback');
      if (fb) fb.href = `https://peterkuo.github.io/webApps/feedback/?app=fr-cmg-garde&lang=${lang}`;
    }

    function syncInputsFromState() {
      const setVal = (key, formatted) => {
        const el = $(fieldMap[key]);
        if (!el) return;
        // R1-P1-04: Never reformat an active money/number input mid-typing!
        if (editingDomId === el.id) return;
        // Preserve invalid drafts on select/toggle changes!
        if (Object.prototype.hasOwnProperty.call(drafts, key)) {
          el.value = drafts[key];
        } else {
          el.value = formatted;
        }
      };
      setVal('monthlyIncomeCents', CALC.formatCentsForInput(state.monthlyIncomeCents));
      setVal('hourlyWageCents', CALC.formatCentsForInput(state.hourlyWageCents));
      setVal('monthlyHours', String(state.monthlyHours));
      setVal('employerSocialCents', CALC.formatCentsForInput(state.employerSocialCents));
      setVal('dependentChildren', String(state.dependentChildren));
      setVal('aeehChildrenCount', String(state.aeehChildrenCount));
      setVal('ageOnJan1', String(state.ageOnJan1));
      setVal('sharedCustodyChildren', String(state.sharedCustodyChildren));

      const isQ1 = state.evaluationDate < '2026-04-01';
      const periodSel = $('periodSelect');
      if (periodSel) periodSel.value = isQ1 ? '2026-02-01' : '2026-07-01';
      const bracketSel = $('bracketSelect');
      if (bracketSel) bracketSel.value = state.childAgeBracket;

      // R1-P2-02: Dynamically update care-mode button labels for Q1 vs Apr 2026
      const assmatBtn = $('modeAssmatBtn');
      const domBtn = $('modeDomicileBtn');
      if (assmatBtn) {
        assmatBtn.setAttribute('aria-pressed', String(state.careMode === 'assistante_maternelle'));
        assmatBtn.textContent = t(isQ1 ? 'careAssmatQ1' : 'careAssmat');
      }
      if (domBtn) {
        domBtn.setAttribute('aria-pressed', String(state.careMode === 'garde_domicile'));
        domBtn.textContent = t(isQ1 ? 'careDomicileQ1' : 'careDomicile');
      }

      const spBtn = $('singleParentToggle');
      if (spBtn) spBtn.setAttribute('aria-pressed', String(state.isSingleParent));
      const scBtn = $('sharedCustodyToggle');
      if (scBtn) scBtn.setAttribute('aria-pressed', String(state.isSharedCustody));

      const shareOpt = $('shareIncludeScenarioBtn');
      if (shareOpt) shareOpt.setAttribute('aria-pressed', String(shareIncludeScenario));
      const saveOpt = $('saveOptInBtn');
      if (saveOpt) saveOpt.setAttribute('aria-pressed', String(saveOptIn));

      const presets = [
        ['presetAssmatBtn', CALC.SCENARIO_PRESETS.assmatMid],
        ['presetFloorBtn', CALC.SCENARIO_PRESETS.lowIncomeFloor],
        ['presetDomicileBtn', CALC.SCENARIO_PRESETS.domicileTwoKids],
        ['presetSingleBtn', CALC.SCENARIO_PRESETS.singleParent6to11]
      ];
      for (const [id, p] of presets) {
        const b = $(id);
        if (!b) continue;
        const match = !hashBlocked && Object.keys(drafts).length === 0 && Object.keys(p).every(k => state[k] === p[k]);
        b.setAttribute('aria-pressed', String(match));
      }

      const undoBtn = $('undoStepBtn');
      const redoBtn = $('redoStepBtn');
      if (undoBtn) undoBtn.disabled = undoStack.length === 0;
      if (redoBtn) redoBtn.disabled = redoStack.length === 0;
    }

    function persistIfOptedIn() {
      // Strict opt-in storage: ZERO writes before user explicitly opts in!
      if (!saveOptIn) return;
      try {
        win.localStorage.setItem(STORAGE_OPTIN_KEY, '1');
        win.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch { /* ignore quota/private mode */ }
    }

    function setActionsEnabled(enabled) {
      for (const id of ['copySummary', 'exportCsvBtn', 'printBtn']) {
        const el = $(id);
        if (el) el.disabled = !enabled;
      }
      const shareBtn = $('shareBtn');
      if (shareBtn) {
        // Clean app-link share works even if retracted, unless user opted to include scenario
        shareBtn.disabled = shareIncludeScenario && !enabled;
      }
    }

    function clearFieldInvalidStyles() {
      for (const id of Object.values(fieldMap)) {
        const el = $(id);
        if (el && el.parentElement) el.parentElement.classList.remove('is-invalid');
      }
    }

    function renderRetracted(messageText, fieldErrors = {}) {
      lastResult = null;
      clearFieldInvalidStyles();
      for (const k of Object.keys(fieldErrors)) {
        if (fieldMap[k]) {
          const el = $(fieldMap[k]);
          if (el && el.parentElement) el.parentElement.classList.add('is-invalid');
        }
      }
      const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
      set('heroNetOut', '—');
      set('heroSubOut', '—');
      set('statusPill', t('statusInvalid'));
      const pill = $('statusPill');
      if (pill) pill.dataset.status = 'invalid';
      set('barDirectVal', '—');
      set('barPsuVal', '—');
      set('barGrossVal', '—');
      for (const id of ['barDirectFill', 'barPsuFill', 'barGrossFill']) {
        const el = $(id);
        if (el) el.style.width = '0%';
      }
      set('cmgOut', '—');
      set('cmgSub', '—');
      set('taxOut', '—');
      set('taxSub', '—');
      set('psuOut', '—');
      set('psuSub', '—');
      set('annualOut', '—');
      set('annualSub', '—');
      set('traceRuleVal', '—');
      const ins = $('insightBanner');
      if (ins) {
        ins.dataset.tone = 'danger';
        ins.textContent = messageText;
      }
      const errBanner = $('errorBanner');
      const errTxt = $('errorBannerText');
      if (errBanner && errTxt) {
        errTxt.textContent = messageText;
        errBanner.hidden = false;
      }
      setActionsEnabled(false);
    }

    function render() {
      syncInputsFromState();
      const lawBanner = $('lawReview');
      if (lawBanner) lawBanner.hidden = !CALC.isLawReviewDue();

      if (hashBlocked) {
        renderRetracted(t('errInvalidHash'));
        return;
      }

      const res = CALC.evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: state.evaluationDate });
      if (!res.ok) {
        let msg = t('errInvalidField');
        if (res.reason === 'age-bracket-mismatch') msg = t('errCrossAgeBracket');
        else if (res.reason === 'aeeh-exceeds-children') msg = t('errCrossAeeh');
        else if (res.reason === 'shared-exceeds-children' || res.reason === 'shared-custody-count-mismatch') msg = t('errCrossShared');
        renderRetracted(msg, res.fieldErrors || {});
        return;
      }

      lastResult = res;
      clearFieldInvalidStyles();
      const errBanner = $('errorBanner');
      if (errBanner) errBanner.hidden = true;
      setActionsEnabled(true);

      const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
      set('traceRuleVal', res.snapshot.ruleSetId);
      set('heroNetOut', fmt('heroNetFmt', { net: CALC.fmtEurCents(res.finalNetMonthlyCents) }));
      set('heroSubOut', fmt('heroSubFmt', {
        cmg: CALC.fmtEurCents(res.cmgTotalCents),
        tc: CALC.fmtEurCents(res.taxCreditMonthlyCents),
        gross: CALC.fmtEurCents(res.grossTotalCents)
      }));

      const pill = $('statusPill');
      if (pill) {
        if (!res.cmgEligible) {
          pill.dataset.status = 'warn';
          pill.textContent = t('statusNoCmg');
        } else {
          pill.dataset.status = 'ok';
          pill.textContent = fmt(
            state.careMode === 'assistante_maternelle' ? 'statusAssmatFmt' : 'statusDomicileFmt',
            { cov: CALC.fmtPctBps(res.coverageBps), hrs: String(state.monthlyHours) }
          );
        }
      }

      const maxBar = Math.max(res.grossTotalCents, res.finalNetMonthlyCents, res.psuApplicable ? res.psuFinalNetMonthlyCents : 0, 1);
      const pctOf = v => `${Math.max(0, Math.min(100, Math.round((v / maxBar) * 1000) / 10))}%`;
      const bDirect = $('barDirectFill');
      const bPsu = $('barPsuFill');
      const bGross = $('barGrossFill');
      if (bDirect) bDirect.style.width = pctOf(res.finalNetMonthlyCents);
      if (bPsu) bPsu.style.width = res.psuApplicable ? pctOf(res.psuFinalNetMonthlyCents) : '0%';
      if (bGross) bGross.style.width = pctOf(res.grossTotalCents);
      set('barDirectVal', CALC.fmtEurCents(res.finalNetMonthlyCents));
      set('barPsuVal', res.psuApplicable ? CALC.fmtEurCents(res.psuFinalNetMonthlyCents) : 'N/A');
      set('barGrossVal', CALC.fmtEurCents(res.grossTotalCents));

      set('cmgOut', CALC.fmtEurCents(res.cmgTotalCents));
      set('cmgSub', fmt('kpiCmgSubFmt', {
        rem: CALC.fmtEurCents(res.cmgRemCents),
        cov: CALC.fmtPctBps(res.coverageBps),
        cot: CALC.fmtEurCents(res.cmgCotCents)
      }));

      set('taxOut', CALC.fmtEurCents(res.taxCreditMonthlyCents));
      if (!res.taxCreditEligible) {
        set('taxSub', t('kpiTaxSubNone'));
      } else if (state.careMode === 'assistante_maternelle') {
        set('taxSub', fmt('kpiTaxSub200Fmt', { cap: CALC.fmtEurCents(res.taxCreditAnnualCapCents) }));
      } else {
        set('taxSub', fmt('kpiTaxSub199Fmt', { cap: CALC.fmtEurCents(res.taxCreditAnnualCapCents) }));
      }

      if (res.psuApplicable) {
        set('psuOut', CALC.fmtEurCents(res.psuFinalNetMonthlyCents));
        set('psuSub', fmt('kpiPsuSubFmt', {
          rate: CALC.fmtEurCents(res.psuHourlyRateCents),
          gross: CALC.fmtEurCents(res.psuGrossMonthlyCents),
          delta: CALC.fmtSignedEurCents(res.vsPsuMonthlyDeltaCents)
        }));
      } else {
        set('psuOut', 'N/A');
        set('psuSub', t('kpiPsuNa'));
      }

      set('annualOut', CALC.fmtEurCents(res.finalNetAnnualCents));
      set('annualSub', fmt('kpiAnnualSubFmt', {
        cmg: CALC.fmtEurCents(res.cmgTotalCents * 12),
        tc: CALC.fmtEurCents(res.taxCreditAnnualCents),
        fl: CALC.fmtEurCents(res.snapshot.cmgFloorCents)
      }));

      const ins = $('insightBanner');
      if (ins) {
        if (!res.cmgEligible) {
          ins.dataset.tone = 'warn';
          ins.textContent = t('insightCouple6to11');
        } else if (state.childAgeBracket === 'age6to11' && state.isSingleParent) {
          ins.dataset.tone = 'info';
          ins.textContent = fmt('insightSingle6to11Fmt', { cmg: CALC.fmtEurCents(res.cmgTotalCents) });
        } else if (res.wageExcessMonthlyCents > 0) {
          ins.dataset.tone = 'warn';
          ins.textContent = fmt('insightCapExceededFmt', {
            cap: CALC.fmtEurCents(res.snapshot.capHourlyCents),
            excess: CALC.fmtEurCents(res.wageExcessMonthlyCents)
          });
        } else if (res.psuApplicable && res.vsPsuMonthlyDeltaCents <= 0) {
          ins.dataset.tone = 'ok';
          ins.textContent = fmt('insightAssmatCheaperFmt', {
            net: CALC.fmtEurCents(res.finalNetMonthlyCents),
            psu: CALC.fmtEurCents(res.psuFinalNetMonthlyCents),
            diff: CALC.fmtEurCents(Math.abs(res.vsPsuMonthlyDeltaCents))
          });
        } else if (res.psuApplicable) {
          ins.dataset.tone = 'info';
          ins.textContent = fmt('insightPsuCheaperFmt', {
            net: CALC.fmtEurCents(res.finalNetMonthlyCents),
            psu: CALC.fmtEurCents(res.psuFinalNetMonthlyCents),
            diff: CALC.fmtEurCents(res.vsPsuMonthlyDeltaCents)
          });
        }
      }
    }

    function pushUndo() {
      undoStack.push({ state: { ...state }, drafts: { ...drafts } });
      if (undoStack.length > 30) undoStack.shift();
      redoStack = [];
    }

    function buildSummaryText() {
      if (!lastResult || !lastResult.ok) return '';
      const r = lastResult;
      const lines = [
        `${t('appTitle')} (${r.snapshot.ruleSetId})`,
        `${t('heroLabel')}: ${CALC.fmtEurCents(r.finalNetMonthlyCents)} / mois`,
        `CMG: ${CALC.fmtEurCents(r.cmgTotalCents)} (rém. ${CALC.fmtEurCents(r.cmgRemCents)} + cotis. ${CALC.fmtEurCents(r.cmgCotCents)})`,
        `${t('kpiTaxLabel')}: ${CALC.fmtEurCents(r.taxCreditMonthlyCents)} (${CALC.fmtEurCents(r.taxCreditAnnualCents)}/an)`,
        r.psuApplicable
          ? `Crèche PSU: ${CALC.fmtEurCents(r.psuFinalNetMonthlyCents)}/mois (tarif ${CALC.fmtEurCents(r.psuHourlyRateCents)}/h)`
          : `Crèche PSU: N/A`
      ];
      return lines.join('\n');
    }

    function buildCsvText() {
      if (!lastResult || !lastResult.ok) return '';
      const r = lastResult;
      const rows = [
        ['Field', 'Value'],
        ['RuleSet', r.snapshot.ruleSetId],
        ['EvaluationDate', r.evaluationDate],
        ['CareMode', state.careMode],
        ['MonthlyIncomeEUR', CALC.formatCentsForInput(state.monthlyIncomeCents)],
        ['HourlyWageEUR', CALC.formatCentsForInput(state.hourlyWageCents)],
        ['MonthlyHours', String(state.monthlyHours)],
        ['EmployerSocialEUR', CALC.formatCentsForInput(state.employerSocialCents)],
        ['GrossTotalMonthlyEUR', CALC.formatCentsForInput(r.grossTotalCents)],
        ['CMGRemunerationEUR', CALC.formatCentsForInput(r.cmgRemCents)],
        ['CMGCotisationsEUR', CALC.formatCentsForInput(r.cmgCotCents)],
        ['CMGTotalEUR', CALC.formatCentsForInput(r.cmgTotalCents)],
        ['TaxCreditMonthlyEUR', CALC.formatCentsForInput(r.taxCreditMonthlyCents)],
        ['FinalNetMonthlyEUR', CALC.formatCentsForInput(r.finalNetMonthlyCents)],
        ['CrechePSUNetMonthlyEUR', r.psuApplicable ? CALC.formatCentsForInput(r.psuFinalNetMonthlyCents) : 'N/A']
      ];
      return rows.map(row => row.map(c => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n') + '\n';
    }

    function handleTextDraft(key, rawValue) {
      hashBlocked = false;
      drafts[key] = rawValue;
      const check = CALC.evaluateRuntimeWithDrafts(state, { [key]: rawValue }, { evaluationDate: state.evaluationDate });
      if (check.ok || (!check.fieldErrors || !check.fieldErrors[key])) {
        // Parse valid single value into state while keeping any other invalid drafts intact
        let parsed;
        if (key === 'monthlyIncomeCents') parsed = CALC.parseEurCentsStrict(rawValue, 0, 5000000);
        else if (key === 'hourlyWageCents') parsed = CALC.parseEurCentsStrict(rawValue, 1, 5000);
        else if (key === 'employerSocialCents') parsed = CALC.parseEurCentsStrict(rawValue, 0, 500000);
        else if (key === 'monthlyHours') parsed = CALC.parseStrictInt(rawValue, 1, 300);
        else if (key === 'dependentChildren') parsed = CALC.parseStrictInt(rawValue, 1, 10);
        else if (key === 'aeehChildrenCount') parsed = CALC.parseStrictInt(rawValue, 0, 10);
        else if (key === 'ageOnJan1') parsed = CALC.parseStrictInt(rawValue, 0, 11);
        else if (key === 'sharedCustodyChildren') parsed = CALC.parseStrictInt(rawValue, 0, 10);
        if (parsed && parsed.ok) {
          pushUndo();
          state[key] = parsed.value;
          delete drafts[key];
          persistIfOptedIn();
        }
      }
      render();
    }

    function stepValue(key, delta, minV, maxV) {
      hashBlocked = false;
      editingDomId = null;
      pushUndo();
      delete drafts[key];
      state[key] = Math.max(minV, Math.min(maxV, state[key] + delta));
      // R1-P1-03: No silent cross-field auto-mutations; let cross-field validation retract cleanly.
      persistIfOptedIn();
      render();
    }

    function applyHashFromLocation() {
      const h = win.location ? win.location.hash : '';
      const info = CALC.inspectScenarioHash(h);
      // R1-P1-02: Reset undo/redo history on external hash load so prior private income cannot be restored.
      undoStack = [];
      redoStack = [];
      editingDomId = null;
      if (info.kind === 'none') {
        // Empty-# recovery: restore clean default state!
        hashBlocked = false;
        drafts = {};
        state = { ...CALC.DEFAULT_STATE };
        render();
        return;
      }
      if (info.kind === 'invalid') {
        hashBlocked = true;
        render();
        return;
      }
      hashBlocked = false;
      drafts = {};
      state = { ...info.state };
      render();
    }

    function bindEvents() {
      for (const [key, id] of Object.entries(fieldMap)) {
        const el = $(id);
        if (el) {
          el.addEventListener('focus', () => { editingDomId = id; });
          el.addEventListener('input', e => {
            editingDomId = id;
            handleTextDraft(key, e.target.value);
          });
          el.addEventListener('blur', () => {
            if (editingDomId === id) editingDomId = null;
            render();
          });
        }
      }

      const stepBindings = [
        ['incomeDown', 'monthlyIncomeCents', -25000, 0, 5000000],
        ['incomeUp', 'monthlyIncomeCents', 25000, 0, 5000000],
        ['hoursDown', 'monthlyHours', -10, 1, 300],
        ['hoursUp', 'monthlyHours', 10, 1, 300],
        ['wageDown', 'hourlyWageCents', -25, 1, 5000],
        ['wageUp', 'hourlyWageCents', 25, 1, 5000],
        ['socialDown', 'employerSocialCents', -5000, 0, 500000],
        ['socialUp', 'employerSocialCents', 5000, 0, 500000],
        ['childrenDown', 'dependentChildren', -1, 1, 10],
        ['childrenUp', 'dependentChildren', 1, 1, 10],
        ['aeehDown', 'aeehChildrenCount', -1, 0, 10],
        ['aeehUp', 'aeehChildrenCount', 1, 0, 10],
        ['ageJan1Down', 'ageOnJan1', -1, 0, 11],
        ['ageJan1Up', 'ageOnJan1', 1, 0, 11],
        ['sharedCountDown', 'sharedCustodyChildren', -1, 0, 10],
        ['sharedCountUp', 'sharedCustodyChildren', 1, 0, 10]
      ];
      for (const [id, key, d, mn, mx] of stepBindings) {
        const el = $(id);
        if (el) el.addEventListener('click', () => stepValue(key, d, mn, mx));
      }

      const periodSel = $('periodSelect');
      if (periodSel) {
        periodSel.addEventListener('change', e => {
          hashBlocked = false;
          pushUndo();
          state.evaluationDate = e.target.value;
          persistIfOptedIn();
          render(); // preserves invalid drafts!
        });
      }

      const bracketSel = $('bracketSelect');
      if (bracketSel) {
        bracketSel.addEventListener('change', e => {
          hashBlocked = false;
          pushUndo();
          state.childAgeBracket = e.target.value;
          // R1-P1-03: Preserve user's ageOnJan1 without silent overwrite; let cross-field validation retract cleanly.
          persistIfOptedIn();
          render();
        });
      }

      for (const id of ['modeAssmatBtn', 'modeDomicileBtn']) {
        const btn = $(id);
        if (btn) {
          btn.addEventListener('click', () => {
            hashBlocked = false;
            pushUndo();
            state.careMode = btn.getAttribute('data-mode');
            persistIfOptedIn();
            render(); // preserves invalid drafts!
          });
        }
      }

      const spBtn = $('singleParentToggle');
      if (spBtn) {
        spBtn.addEventListener('click', () => {
          hashBlocked = false;
          pushUndo();
          state.isSingleParent = !state.isSingleParent;
          persistIfOptedIn();
          render(); // preserves invalid drafts!
        });
      }

      const scBtn = $('sharedCustodyToggle');
      if (scBtn) {
        scBtn.addEventListener('click', () => {
          hashBlocked = false;
          pushUndo();
          state.isSharedCustody = !state.isSharedCustody;
          // R1-P1-03: Preserve sharedCustodyChildren without silent overwrite.
          persistIfOptedIn();
          render(); // preserves invalid drafts!
        });
      }

      const presetMap = {
        presetAssmatBtn: CALC.SCENARIO_PRESETS.assmatMid,
        presetFloorBtn: CALC.SCENARIO_PRESETS.lowIncomeFloor,
        presetDomicileBtn: CALC.SCENARIO_PRESETS.domicileTwoKids,
        presetSingleBtn: CALC.SCENARIO_PRESETS.singleParent6to11
      };
      for (const [id, preset] of Object.entries(presetMap)) {
        const btn = $(id);
        if (btn) {
          btn.addEventListener('click', () => {
            hashBlocked = false;
            editingDomId = null;
            pushUndo();
            drafts = {};
            state = { ...preset };
            persistIfOptedIn();
            render();
          });
        }
      }

      const shareOpt = $('shareIncludeScenarioBtn');
      if (shareOpt) {
        shareOpt.addEventListener('click', () => {
          shareIncludeScenario = !shareIncludeScenario;
          render();
        });
      }

      const saveOpt = $('saveOptInBtn');
      if (saveOpt) {
        saveOpt.addEventListener('click', () => {
          saveOptIn = !saveOptIn;
          if (saveOptIn) {
            persistIfOptedIn();
            showToast(t('toastSavedOn'));
          } else {
            try {
              win.localStorage.removeItem(STORAGE_OPTIN_KEY);
              win.localStorage.removeItem(STORAGE_KEY);
            } catch { /* ignore */ }
            // R1-P1-02: Clear undo/redo history on opt-out so prior private income cannot be restored.
            undoStack = [];
            redoStack = [];
            showToast(t('toastSavedOff'));
          }
          render();
        });
      }

      const doShare = async includeScenario => {
        // R1-P1-05: Strip BOTH query string (?...) AND hash (#...) for clean default share URL.
        let baseUrl = 'https://peterkuo.github.io/fr-cmg-garde/';
        if (win.location) {
          if (win.location.origin && win.location.origin !== 'null' && typeof win.location.pathname === 'string') {
            baseUrl = win.location.origin + win.location.pathname;
          } else if (win.location.href) {
            baseUrl = win.location.href.split('?')[0].split('#')[0];
          }
        }
        const url = includeScenario && lastResult && lastResult.ok ? baseUrl + CALC.encodeScenarioHash(state) : baseUrl;
        const payload = { title: t('title'), url };
        // Clean share without summary unless #shareIncludeScenarioBtn is ON!
        if (includeScenario && lastResult && lastResult.ok) {
          payload.text = buildSummaryText();
        }
        try {
          if (win.navigator && typeof win.navigator.share === 'function') {
            await win.navigator.share(payload);
            showToast(t('toastShared'));
            return;
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
        try {
          if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
            await win.navigator.clipboard.writeText(includeScenario && payload.text ? `${payload.text}\n${url}` : url);
            showToast(t('toastCopied'));
            return;
          }
        } catch { /* fall through */ }
        const box = $('copyFallbackBox');
        const area = $('copyFallbackArea');
        if (box && area) {
          area.value = includeScenario && payload.text ? `${payload.text}\n${url}` : url;
          box.hidden = false;
        }
      };

      const shareBtn = $('shareBtn');
      if (shareBtn) shareBtn.addEventListener('click', () => { doShare(shareIncludeScenario); });
      const topShare = $('share');
      if (topShare) topShare.addEventListener('click', () => { doShare(false); });

      const copyBtn = $('copySummary');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          const text = buildSummaryText();
          if (!text) return;
          try {
            if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
              await win.navigator.clipboard.writeText(text);
              showToast(t('toastCopied'));
              return;
            }
          } catch { /* fall through */ }
          const box = $('copyFallbackBox');
          const area = $('copyFallbackArea');
          if (box && area) {
            area.value = text;
            box.hidden = false;
          }
        });
      }

      const closeFallback = $('closeCopyFallbackBtn');
      if (closeFallback) {
        closeFallback.addEventListener('click', () => {
          const box = $('copyFallbackBox');
          if (box) box.hidden = true;
        });
      }

      const csvBtn = $('exportCsvBtn');
      if (csvBtn) {
        csvBtn.addEventListener('click', () => {
          const csv = buildCsvText();
          if (!csv) return;
          const blob = new win.Blob([csv], { type: 'text/csv;charset=utf-8' });
          const url = win.URL.createObjectURL(blob);
          const a = doc.createElement('a');
          a.href = url;
          a.download = `fr-cmg-garde-${state.evaluationDate}.csv`;
          doc.body.appendChild(a);
          a.click();
          a.remove();
          win.URL.revokeObjectURL(url);
          showToast(t('toastCsv'));
        });
      }

      const printBtn = $('printBtn');
      if (printBtn) {
        printBtn.addEventListener('click', () => {
          if (!lastResult || !lastResult.ok) return;
          if (typeof win.print === 'function') win.print();
        });
      }

      const doReset = () => {
        editingDomId = null;
        pushUndo();
        hashBlocked = false;
        drafts = {};
        state = { ...CALC.DEFAULT_STATE };
        persistIfOptedIn();
        render();
        showToast(t('toastReset'), true);
      };
      const resetBtn = $('resetBtn');
      if (resetBtn) resetBtn.addEventListener('click', doReset);
      const errReset = $('errorReset');
      if (errReset) errReset.addEventListener('click', doReset);

      const undoAction = () => {
        if (!undoStack.length) return;
        editingDomId = null;
        redoStack.push({ state: { ...state }, drafts: { ...drafts } });
        const prev = undoStack.pop();
        hashBlocked = false;
        state = { ...prev.state };
        drafts = { ...prev.drafts };
        persistIfOptedIn();
        render();
      };
      const redoAction = () => {
        if (!redoStack.length) return;
        editingDomId = null;
        undoStack.push({ state: { ...state }, drafts: { ...drafts } });
        const next = redoStack.pop();
        hashBlocked = false;
        state = { ...next.state };
        drafts = { ...next.drafts };
        persistIfOptedIn();
        render();
      };
      const uTop = $('undoStepBtn');
      if (uTop) uTop.addEventListener('click', undoAction);
      const rTop = $('redoStepBtn');
      if (rTop) rTop.addEventListener('click', redoAction);
      const uToast = $('undoBtn');
      if (uToast) uToast.addEventListener('click', undoAction);

      const helpBtn = $('help');
      const dlg = doc.querySelector('dialog');
      if (helpBtn && dlg) {
        helpBtn.addEventListener('click', () => {
          if (typeof dlg.showModal === 'function') dlg.showModal();
          else dlg.setAttribute('open', '');
        });
      }

      const langSel = $('language');
      if (langSel) {
        langSel.innerHTML = '';
        for (const [code, label] of [['fr', 'Français'], ['en', 'English']]) {
          const opt = doc.createElement('option');
          opt.value = code;
          opt.textContent = label;
          langSel.appendChild(opt);
        }
        langSel.value = lang;
        langSel.addEventListener('change', e => {
          lang = e.target.value === 'en' ? 'en' : 'fr';
          applyTranslations();
          render();
        });
      }

      const recoverBtn = $('recoverStorageBtn');
      if (recoverBtn) {
        recoverBtn.addEventListener('click', () => {
          try {
            win.localStorage.removeItem(STORAGE_KEY);
            win.localStorage.removeItem(STORAGE_OPTIN_KEY);
          } catch { /* ignore */ }
          saveOptIn = false;
          undoStack = [];
          redoStack = [];
          const b = $('storageBanner');
          if (b) b.hidden = true;
          render();
        });
      }

      if (typeof win.addEventListener === 'function') {
        win.addEventListener('hashchange', applyHashFromLocation);
      }
    }

    function init() {
      // Load saved state ONLY if user previously opted in (never write on boot!)
      try {
        if (win.localStorage && win.localStorage.getItem(STORAGE_OPTIN_KEY) === '1') {
          saveOptIn = true;
          const raw = win.localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            state = CALC.normalizeStateRuntime(parsed);
          }
        }
      } catch {
        const b = $('storageBanner');
        if (b) b.hidden = false;
        state = { ...CALC.DEFAULT_STATE };
      }

      applyTranslations();
      bindEvents();
      if (win.location && win.location.hash) {
        applyHashFromLocation();
      } else {
        render();
      }
    }

    return {
      init,
      render,
      getState: () => ({ ...state }),
      getDrafts: () => ({ ...drafts }),
      getLastResult: () => lastResult,
      buildSummaryText,
      buildCsvText
    };
  }

  if (isNode) {
    module.exports = { ...CALC, createWorkbenchApp };
  } else {
    window.FrCmgGardeApp = { createWorkbenchApp };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        const app = createWorkbenchApp(document, window);
        window.__frCmgApp = app;
        app.init();
      });
    } else {
      const app = createWorkbenchApp(document, window);
      window.__frCmgApp = app;
      app.init();
    }
  }
})();
