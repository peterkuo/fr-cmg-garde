# LAW-SPEC — `fr-cmg-garde` (`France` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `fr-cmg-garde`
- **Primary Model / Region**: `M14` (L2 Statutory Benefit & Tax Credit Comparison Calculator) · `FR` (`timeZone`: `Europe/Paris`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
  - Dual 2026 CMG RuleSets:
    - `fr-cmg-2026-q1` (`2026-01-01` – `2026-03-31`): pre-April 2026 revalorisation (`R_CMG` floor `€815.00`, Assmat `€4.85 / €8.00`, Domicile `€10.38 / €15.00`, Domicile cotisations cap `€520.00 / €260.00`).
    - `fr-cmg-2026-apr` (`2026-04-01` – `2026-12-31`): April 1, 2026 revalorisation per Instruction `DSS/2B/2026/46` (`R_CMG` floor `€821.00`, Assmat `€4.91 / €8.09`, Domicile `€10.50 / €15.18`, Domicile cotisations cap `€524.00 / €263.00`).
- **R0 Status**: `R0-VERIFIED`（獨立雙核通過後改為 `R0-VERIFIED` · Checked At: `2026-12-30` · Verified via Codex R0 independent audit session `01a2c725-3f76-7bc0-98ae-a6eb89167b94`）
- **Rule pin**:
  - `fr-cmg-2026-q1` (`2026-01-01`..`2026-03-31`) & `fr-cmg-2026-apr` (`2026-04-01`..`2026-12-31`): Reformed CMG *emploi direct* (`CMG rémunération` per CSS Art. D. 531-18 + `CMG cotisations` per CSS Art. D. 531-17 & Instruction `DSS/2B/2026/46`), paired with CNAF 2026 PSU barème (`2026-01-01`..`2026-12-31`) and 2026 CGI 50% childcare tax credits (Art. 200 quater B & Art. 199 sexdecies).
  - Excludes CMG *structure* (micro-crèche PAJE / mandataire), transitional *complément différentiel*, and out-of-window evaluation dates (refuses calculation outside `2026-01-01`..`2026-12-31`).
  - Offline snapshot pinned to 2026 ruleSets; no shared-library writeback.
- **Review**: Independent R0 audit verified CSS Art. D. 531-17 / D. 531-18, Instruction `DSS/2B/2026/46` (pp. 7–8), CNAF 2026 PSU barème, and CGI Art. 200 quater B / 199 sexdecies + BOFiP rules. Non-statutory product conventions (constant-rate 12-month annualization, `HALF_UP` cent rounding, PSU hourly cent rounding) are explicitly disclosed in Section 3.2.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Légifrance — Code de la sécurité sociale, Art. D. 531-18 & Art. D. 531-17 (Décret n° 2025-515 du 30 mai 2025, JORF 12 juin 2025) | `2025-09-01` – `2026-12-31` | `in-force` | `https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051721668` |
| S2 | Bulletin officiel Santé-Protection sociale-Solidarité — Instruction interministérielle `DSS/2B/2026/46` (pp. 7–8: barèmes CMG au 1er avril 2026, plancher `€821`, plafonds `€8.09`/`€15.18`, coûts de référence `€4.91`/`€10.50`, cotisations `€524`/`€263`) | `2026-04-01` – `2026-12-31` | `in-force` | `https://www.bulletins-officiels.social.gouv.fr/sites/textes-officiels/files/2026-03/SFHS2607952J.pdf` |
| S3 | URSSAF / Pajemploi — Réforme du CMG emploi direct & prise en charge des cotisations sociales (100% Assmat proratisé au-delà du plafond horaire, 50% Garde à domicile plafonné) | `2025-09-01` – `2026-12-31` | `in-force` | `https://www.pajemploi.urssaf.fr/pajewebinfo/cms/sites/pajewebinfo/accueil/employeur-dassistante-maternelle/je-m-informe/la-reforme-du-cmg.html` |
| S4 | CNAF / CAF — Barème national des participations familiales (Crèche PSU) 2026 (plancher `€814.62`, plafond `€8,500.00`, taux d'effort horaires & règle AEEH) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.caf.fr/sites/default/files/medias/cnaf/Nous_connaitre/Recherche_et_statistiques/Bareme_national_participations_familiales_2026.pdf` |
| S5 | impots.gouv.fr & BOFiP — CGI Art. 200 quater B (Crédit d'impôt frais de garde hors du domicile, enfant `< 6 ans` au 1er janvier, 50% jusqu'à `€3,500/an`, exclusion repas & forfait entretien `€2.65/jour`) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.impots.gouv.fr/particulier/questions/je-fais-garder-mon-jeune-enfant-lexterieur-du-domicile-ai-je-droit-un-credit` |
| S6 | Légifrance — CGI Art. 199 sexdecies (Crédit d'impôt emploi d'un salarié à domicile, 50% jusqu'à `€12,000 + €1,500/enfant` ou `+€750/enfant` en résidence alternée, plafond foyer `€15,000/an`) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049272191` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

#### A. Separate Monthly Resource Floors & Common Ceiling (N-2 Annual Income ÷ 12) (S2, S4)
- **CMG Resource Bounds (`R_CMG`)**:
  - `fr-cmg-2026-q1` (`2026-01-01`..`2026-03-31`): Floor **`€815.00 / month`**, Ceiling **`€8,500.00 / month`**.
  - `fr-cmg-2026-apr` (`2026-04-01`..`2026-12-31`, `DSS/2B/2026/46` p. 7): Floor **`€821.00 / month`**, Ceiling **`€8,500.00 / month`**.
  - $R_{\text{CMG}} = \min(\max(R,\; R_{\min,\text{CMG}}),\; 8500.00)$.
- **Crèche PSU Resource Bounds (`R_PSU`)**:
  - Full year 2026 (`2026-01-01`..`2026-12-31`, CNAF PSU 2026): Floor **`€814.62 / month`**, Ceiling **`€8,500.00 / month`**.
  - $R_{\text{PSU}} = \min(\max(R,\; 814.62),\; 8500.00)$.

#### B. Dual 2026 CMG RuleSet Parameters (`CMG rémunération` & `CMG cotisations`) (S1, S2, S3)
**BOFiP Salary-Only Input Contract**: The input hourly rate (`hourlyWage`) MUST be entered as **eligible childcare salary ONLY (excluding meal fees / *frais de repas* and any maintenance allowance / *indemnités d'entretien* above €2.65/day)** so that CGI Art. 200 quater B tax credit calculations strictly honor BOFiP exclusions. Optional monthly `employerSocialContributions` represents **total eligible social contributions (employer + employee share, CSS Art. D. 531-17)**; when left at `€0.00`, the output represents a salary-only comparison.

| Parameter | `fr-cmg-2026-q1` (`2026-01-01`..`2026-03-31`) | `fr-cmg-2026-apr` (`2026-04-01`..`2026-12-31`) |
|---|---|---|
| CMG Monthly Resource Floor (`R_min_CMG`) | `€815.00` | `€821.00` |
| Assmat Reference Hourly Cost (`C_ref`) | `€4.85 / h` | `€4.91 / h` |
| Assmat Hourly Wage Cap (`C_cap`) | `€8.00 / h` | `€8.09 / h` |
| Domicile Reference Hourly Cost (`C_ref`) | `€10.38 / h` | `€10.50 / h` |
| Domicile Hourly Wage Cap (`C_cap`) | `€15.00 / h` | `€15.18 / h` |
| Domicile `CMG cotisations` Cap (`< 3 ans`, 50%) | `€520.00 / mo` | `€524.00 / mo` |
| Domicile `CMG cotisations` Cap (`3–5 ans`, 50%) | `€260.00 / mo` | `€263.00 / mo` |
| Domicile `CMG cotisations` Cap (`6–11 ans`, single parent, 50%) | `€260.00 / mo` | `€263.00 / mo` |

#### C. Statutory Effort Rate Table (`Taux d'effort`, $T_{\text{effort}}$) — Art. D. 531-18 CSS & CNAF PSU 2026 (S1, S4)
Index tiers `0..4`:

| Tier Index | Dependent Children ($N$) | Assistante Maternelle (`CMG`) & Crèche PSU | Garde d'enfants à domicile (`CMG`, 2×) |
|---|---|---|---|
| `0` | **1 child** | `0.0619%` (`619 / 1,000,000`) | `0.1238%` (`1238 / 1,000,000`) |
| `1` | **2 children** | `0.0516%` (`516 / 1,000,000`) | `0.1032%` (`1032 / 1,000,000`) |
| `2` | **3 children** | `0.0413%` (`413 / 1,000,000`) | `0.0826%` (`826 / 1,000,000`) |
| `3` | **4 to 7 children** | `0.0310%` (`310 / 1,000,000`) | `0.0620%` (`620 / 1,000,000`) |
| `4` | **8+ children** | `0.0206%` (`206 / 1,000,000`) | `0.0412%` (`412 / 1,000,000`) |

> **Multi-AEEH Disability Rule**: Each child in the household receiving AEEH (`aeehChildrenCount`, integer `0..N`) shifts the applicable effort-rate tier down by **1 tier per AEEH child**:
> $$\text{effectiveTier} = \min(4,\; \text{baseTier}(N) + \text{aeehChildrenCount})$$
> *(Example: 1 child with 1 AEEH child → tier `1` (`0.0516%`); 2 children with 2 AEEH children → tier `3` (`0.0310%`).)*

#### D. 50% Childcare Tax Credits (S5, S6)
- **Hors du domicile (Assistante maternelle & Crèche PSU) — CGI Art. 200 quater B**:
  - Eligibility: Child aged **`< 6` years on 1 January of the tax year** (`ageOnJan1 < 6`).
  - Rate: **`50%`** of net out-of-pocket expenses after CMG.
  - Annual cap: **`€3,500 / year`** per child (`€1,750 / year` max credit); halved to **`€1,750 / year`** per parent (`€875 / year` max credit) in *résidence alternée*.
  - **BOFiP exclusions**: Meal fees (*frais de repas*) are excluded from the tax-credit base; maintenance allowances (*indemnités d'entretien*) are eligible up to **`€2.65 / day`**.
- **Garde d'enfants à domicile — CGI Art. 199 sexdecies**:
  - Eligibility: Any eligible dependent child age (including `6–11` for single parents).
  - Rate: **`50%`** of net out-of-pocket expenses (wages + remaining employer social contributions after CMG).
  - Annual household-wide cap (shared across all *services à la personne*):
    $$\text{Cap}_{199s} = \min\!\left(12000 + 1500 \times N_{\text{full}} + 750 \times N_{\text{shared}},\; 15000\right)$$
    where $N_{\text{full}}$ = full-custody dependent children and $N_{\text{shared}}$ = shared-custody (*résidence alternée*) children.

---

### 3.2 Formula, Calculation Order & Statutory Rounding

#### Step 1 — `CMG rémunération` (Art. D. 531-18 CSS)
1. Check CMG eligibility: eligible if `childAgeBracket` is `under3` or `age3to5`, OR (`childAgeBracket === 'age6to11'` AND `isSingleParent === true`). Otherwise `CMG_rem = 0`, `CMG_cot = 0`.
2. Clamp resources: $R_{\text{CMG}} = \min(\max(R,\; R_{\min,\text{CMG}}),\; 8500.00)$.
3. Compute wage costs for $H$ hours and hourly wage $c$:
   $$c_{\text{elig}} = \min(c,\; C_{\text{cap}}), \qquad \text{GrossWage} = \text{round}_2(c \times H), \qquad \text{EligibleWage} = \text{round}_2(c_{\text{elig}} \times H)$$
4. Compute exact coverage rate (BigInt rational arithmetic, clamped to `[0, 1]`):
   $$\text{CoverageRate} = \max\!\left(0,\; 1 - \frac{R_{\text{CMG}} \times T_{\text{effort}}}{C_{\text{ref}}}\right)$$
5. Compute `CMG rémunération`:
   $$\text{CMG}_{\text{rem}} = \text{round}_2(\text{EligibleWage} \times \text{CoverageRate})$$

#### Step 2 — `CMG cotisations` (Art. D. 531-17 CSS & `DSS/2B/2026/46` p. 8)
Given optional monthly **total eligible social contributions (employer + employee)** $S_{\text{tot}} \ge 0$ (default `€0.00` for salary-only comparison):
- **Assistante maternelle** (when CMG-eligible):
  - If $c \le C_{\text{cap}}$: $\text{CMG}_{\text{cot}} = S_{\text{tot}}$ (**100%** covered).
  - If $c > C_{\text{cap}}$: $\text{CMG}_{\text{cot}} = \text{round}_2(S_{\text{tot}} \times C_{\text{cap}} / c)$ (**pro-rata** coverage up to hourly cap; family pays excess $S_{\text{tot}} - \text{CMG}_{\text{cot}}$).
- **Garde d'enfants à domicile** (when CMG-eligible):
  - $\text{CMG}_{\text{cot}} = \min(\text{round}_2(0.50 \times S_{\text{tot}}),\; \text{Cap}_{\text{cot}}(\text{childAgeBracket}))$, where $\text{Cap}_{\text{cot}}$ is `€524` (`<3y`) / `€263` (`3–5y` & single-parent `6–11y`) from `2026-04-01` (or `€520` / `€260` in Q1 2026; couples with `6–11y` are ineligible so `CMG_cot = €0`).
- **Total monthly pre-tax family cost**:
  $$\text{GrossTotal} = \text{GrossWage} + S_{\text{tot}}, \qquad \text{CMG}_{\text{total}} = \text{CMG}_{\text{rem}} + \text{CMG}_{\text{cot}}$$
  $$\text{NetBeforeTax}_{\text{monthly}} = \text{GrossTotal} - \text{CMG}_{\text{total}}$$

#### Step 3 — Crèche PSU Comparison (CNAF 2026 Barème)
- Eligible when `ageOnJan1 < 6` (`N/A` for `ageOnJan1 ≥ 6`).
- $R_{\text{PSU}} = \min(\max(R,\; 814.62),\; 8500.00)$, using `effectiveTier` (including multi-AEEH shift):
  $$p_{\text{PSU}} = \text{round}_2(R_{\text{PSU}} \times T_{\text{effort, PSU}}), \qquad \text{PSU}_{\text{monthly}} = \text{round}_2(p_{\text{PSU}} \times H)$$

#### Step 4 — 50% Childcare Tax Credit & Constant-Rate Annualized Projection
- **Product conventions (explicitly non-statutory)**:
  1. `HALF_UP` rounding to `€0.01` at each monetary output step and for `p_PSU`.
  2. Constant-rate 12-month projection (`12 × NetBeforeTax_monthly`) to derive an annualized monthly tax-credit equivalent (`TaxCredit_annual / 12`); actual payment follows DGFiP's 60% January advance + summer balance.
  3. BOFiP meal exclusion and `€2.65/day` entretien cap are disclosed in the UI; users entering a bundled Assmat rate are reminded to exclude meal fees when filing.
  4. Crèche PSU comparison assumes standard CNAF `€8,500` cap without local municipal *déplafonnement*.

---

### 3.3 Eligibility, Exceptions & Exclusions
- **Child age on 1 Jan (`ageOnJan1`) vs Care Age Bracket (`childAgeBracket`)**:
  - `ageOnJan1 < 6` determines CGI Art. 200 quater B tax-credit eligibility and Crèche PSU comparability.
  - `childAgeBracket` (`under3`, `age3to5`, `age6to11`) determines CMG eligibility (with `isSingleParent` required for `age6to11`) and Garde à domicile `CMG cotisations` cap (`€524` vs `€263` vs `€0`).
  - Cross-field validation: `ageOnJan1` must be consistent with `childAgeBracket` (`under3`: `0..2`; `age3to5`: `2..5` allowing child turning 3 mid-year; `age6to11`: `5..11` allowing child turning 6 mid-year).
- **Explicit Exclusions**: CMG *structure* (micro-crèche PAJE / mandataire), transitional *complément différentiel*, employer CESU vouchers, first-year `€18,000` / disability `€20,000` Art. 199 sexdecies caps, and evaluation dates outside `2026-01-01`..`2026-12-31`.

---

## 4. Independent Ground-Truth Spot Checks（5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (Mid-income Assistante Maternelle vs Crèche PSU — `fr-cmg-2026-apr`, salary-only default)**: `evaluationDate = 2026-07-01`, Couple, `N = 1` child (`ageOnJan1 = 1`, `under3`), `R = €3,500/mo`, `mode = assistante_maternelle`, `hourlyWage = €5.00/h`, `H = 160 h/mo`, `employerSocial = €0` → `Gross = €800.00`, `R_CMG = €3,500`, `T = 0.0619%`, `C_ref = €4.91`, `CoverageRate = 55.875764%`, `CMG_rem = €447.01`, `CMG_cot = €0.00`, `NetBeforeTax = €352.99`, `TaxCredit (Art. 200 quater B, €3,500 cap) = €1,750/yr (€145.83/mo)` → Final Net Assmat = **`€207.16 / mo`** vs Crèche PSU (`R_PSU = €3,500`, `p_PSU = €2.17/h`, `Gross = €347.20`, `TaxCredit = €145.83/mo`) = **`€201.37 / mo`** (delta `+€5.79 / mo`).
2. **Case 2 (Low-Income Separate Floors — `R_CMG = €821.00` vs `R_PSU = €814.62`, `fr-cmg-2026-apr`)**: `evaluationDate = 2026-07-01`, Couple, `N = 1` child (`ageOnJan1 = 1`, `under3`), `R = €500/mo`, `mode = assistante_maternelle`, `hourlyWage = €4.91/h`, `H = 140 h/mo`, `employerSocial = €0` → `R_CMG = €821.00` (`DSS/2B/2026/46` p. 7), `Gross = €687.40`, `FamilyRatio = (821 × 0.000619) / 4.91 = 0.103503`, `CoverageRate = 89.649715%`, `CMG_rem = €616.25`, `NetBeforeTax = €71.15`, `TaxCredit = 50% × (71.15 × 12) / 12 = €35.58/mo` → Final Net Assmat = **`€35.57 / mo`** vs Crèche PSU (`R_PSU = €814.62`, `p_PSU = €0.50/h`, `Gross = €70.00`, `TaxCredit = €35.00/mo`) = **`€35.00 / mo`**.
3. **Case 3 (High-Income Ceiling + Hourly Cap + Assmat Pro-Rata `CMG cotisations` — `fr-cmg-2026-apr`)**: `evaluationDate = 2026-07-01`, Couple, `N = 1` child (`ageOnJan1 = 2`, `under3`), `R = €10,000/mo`, `mode = assistante_maternelle`, `hourlyWage = €9.00/h` (`> €8.09` cap), `H = 150 h/mo`, `employerSocial = €540.00/mo` → `R_CMG = €8,500`, `GrossWage = €1,350.00`, `EligibleWage = €1,213.50`, `CoverageRate = max(0, 1 - 1.071589) = 0%`, `CMG_rem = €0.00`, `CMG_cot = round2(540 × 8.09 / 9.00) = €485.40` (family social remainder `€54.60`), `NetBeforeTax = €1,404.60`, `TaxCredit = €145.83/mo` → Final Net Assmat = **`€1,258.77 / mo`** vs Crèche PSU (`p_PSU = €5.26/h`, `Gross = €789.00`, `TaxCredit = €145.83/mo`) = **`€643.17 / mo`**.
4. **Case 4 (2-Child Family — Garde à domicile + `CMG cotisations` €524 Cap + CGI Art. 199 sexdecies)**: `evaluationDate = 2026-07-01`, Couple, `N = 2` full-custody children (`ageOnJan1 = 1`, `under3`), `R = €5,000/mo`, `mode = garde_domicile`, `hourlyWage = €14.00/h` (`≤ €15.18` cap), `H = 160 h/mo`, `employerSocial = €1,200.00/mo` → `GrossWage = €2,240.00`, `T = 0.1032%`, `C_ref = €10.50`, `CoverageRate = 50.857143%`, `CMG_rem = €1,139.20`, `CMG_cot = min(50% × 1200, 524) = €524.00` (family social remainder `€676.00`), `NetBeforeTax = €1,776.80/mo` (`€21,321.60/yr > €15,000` Art. 199 sexdecies 2-child cap), `TaxCredit = €7,500/yr (€625.00/mo)` → Final Net Garde à domicile = **`€1,151.80 / mo`** vs Crèche PSU (1 child, `0.0516%`, `p_PSU = €2.58/h`, `Gross = €412.80`, `TaxCredit = €145.83/mo`) = **`€266.97 / mo`**.
5. **Case 5 (Single Parent with Child Age 6–11 — Post-Sept 2025 Extension, `fr-cmg-2026-apr`)**: `evaluationDate = 2026-07-01`, Single parent (`isSingleParent = true`), `N = 1` child (`ageOnJan1 = 8`, `age6to11`), `R = €2,400/mo`, `mode = assistante_maternelle`, `hourlyWage = €4.91/h`, `H = 60 h/mo`, `employerSocial = €0` → Eligible for CMG (`< 12` single parent), ineligible for CGI Art. 200 quater B (`ageOnJan1 ≥ 6`) and Crèche PSU (`ageOnJan1 ≥ 6`); `GrossWage = €294.60`, `CoverageRate = 69.743381%`, `CMG_rem = €205.46`, `NetBeforeTax = €89.14`, `TaxCredit = €0.00` → Final Net Assmat = **`€89.14 / mo`** (Crèche PSU: `N/A`; couple with child age `6–11` receives `CMG = €0.00`).

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Codex R1 audit fixes: single-parent 6–11y Domicile `CMG cotisations` cap `€263/€260`, total eligible social contributions (employer + employee, CSS Art. D. 531-17), explicit BOFiP salary-only input contract | `verified-enacted-in-force` | S1, S2, S5 | Updated `LAW-SPEC.md`, `descriptor.json`, Oracle 19, and UI labels |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
