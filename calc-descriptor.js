'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "fr-cmg-garde",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "FR",
    "jurisdiction": "FR-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Code de la sécurité sociale (Art. D. 531-17 & D. 531-18, Décret n° 2025-515) · Instruction DSS/2B/2026/46 · Barème CNAF PSU 2026 · CGI Art. 200 quater B & 199 sexdecies",
    "officialUrl": "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000051721668",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Paris",
    "sources": [
      "Code de la sécurité sociale, Art. D. 531-18 & D. 531-17 (Décret n° 2025-515 du 30 mai 2025, en vigueur depuis le 1er septembre 2025) : formule linéaire du CMG emploi direct, taux d'effort horaires par nombre d'enfants (0,0619% à 0,0206% Assmat ; 0,1238% à 0,0412% Garde à domicile), suppression du reste à charge minimal de 15% et extension aux familles monoparentales jusqu'aux 12 ans de l'enfant.",
      "Instruction interministérielle DSS/2B/2026/46 (pp. 7–8, revalorisation au 1er avril 2026) : plancher de ressources mensuelles CMG 821,00 € (815,00 € au T1 2026), plafond 8 500,00 €, coût horaire de référence 4,91 €/h Assmat (4,85 € T1) et 10,50 €/h Domicile (10,38 € T1), plafond horaire 8,09 €/h Assmat (8,00 € T1) et 15,18 €/h Domicile (15,00 € T1), prise en charge cotisations sociales totales (patronales + salariales, CSS Art. D. 531-17 : Assmat 100% proratisée au-delà du plafond ; Domicile 50% plafonné à 524 €/mois < 3 ans et 263 €/mois 3–5 ans ou 6–11 ans parent isolé ; T1 : 520 € / 260 €).",
      "CNAF — Barème national des participations familiales (Crèche PSU) 2026 : plancher mensuel 814,62 €, plafond 8 500,00 €, taux d'effort horaires identiques Assmat et décalage d'un rang par enfant bénéficiaire de l'AEEH.",
      "CGI Art. 200 quater B (hors domicile, enfant < 6 ans au 1er janvier : 50% jusqu'à 3 500 €/an, max 1 750 €/an ; moitié en résidence alternée ; BOFiP exclut les repas et plafonne l'entretien à 2,65 €/jour) et CGI Art. 199 sexdecies (garde à domicile : 50% jusqu'à 12 000 € + 1 500 €/enfant ou + 750 € en résidence alternée, plafond foyer 15 000 €/an)."
    ],
    "exclusions": [
      "Calcul local indicatif fondé sur les barèmes 2026 (CSS Art. D. 531-17/18, DSS/2B/2026/46, CNAF PSU 2026, CGI) — ne remplace pas un décompte officiel Caf, MSA, Pajemploi ou DGFiP.",
      "Exclut le CMG « structure » (micro-crèche PAJE, mandataire/prestataire), le complément différentiel transitoire, les CESU préfinancés employeur, les aides locales (Paris Petit à Petit, etc.) et les plafonds majorés Art. 199 sexdecies (1re année 18 000 € / invalidité 20 000 €)."
    ],
    "assumptions": [
      "Tous les montants sont calculés en centimes d'euro exacts via BigInt (arrondi HALF_UP à 0,01 €, zéro flottant).",
      "Projection annuelle à rythme constant sur 12 mois pour l'équivalent mensuel du crédit d'impôt (en pratique, avance de 60% en janvier et solde à l'été N+1).",
      "Contrat de saisie BOFiP : le tarif horaire saisi correspond au salaire horaire net éligible seul (hors frais de repas et hors indemnités d'entretien au-delà de 2,65 €/jour) ; les cotisations sociales totales éligibles (patronales + salariales) sont saisies séparément (0,00 € = comparaison salaire seul).",
      "Pour la comparaison Crèche PSU, le tarif horaire PSU est arrondi au centime avant multiplication par le nombre d'heures et repose sur le plafond national CNAF de 8 500 €/mois sans déplafonnement municipal."
    ]
  },
  "ruleSets": [
    {
      "id": "fr-cmg-2026-q1",
      "from": "2026-01-01",
      "toExclusive": "2026-04-01",
      "paramsRef": "fr2026q1"
    },
    {
      "id": "fr-cmg-2026-apr",
      "from": "2026-04-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "fr2026apr"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": " ",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyIncomeEur",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "3500,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "careMode",
      "type": "enum",
      "options": [
        "assistante_maternelle",
        "garde_domicile"
      ],
      "default": "assistante_maternelle",
      "privacy": "private",
      "required": true
    },
    {
      "id": "hourlyWageEur",
      "type": "money",
      "min": "1",
      "max": "5000",
      "default": "5,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyHours",
      "type": "integer",
      "min": "1",
      "max": "300",
      "default": "160",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerSocialEur",
      "type": "money",
      "min": "0",
      "max": "500000",
      "default": "0,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "dependentChildren",
      "type": "integer",
      "min": "1",
      "max": "10",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "aeehChildrenCount",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "childAgeBracket",
      "type": "enum",
      "options": [
        "under3",
        "age3to5",
        "age6to11"
      ],
      "default": "under3",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ageOnJan1",
      "type": "integer",
      "min": "0",
      "max": "11",
      "default": "1",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isSingleParent",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isSharedCustody",
      "type": "boolean",
      "default": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sharedCustodyChildren",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "fr2026q1": {
      "cmgFloorCents": "81500",
      "psuFloorCents": "81462",
      "resourceCeilingCents": "850000",
      "assmatRefCents": "485",
      "assmatCapCents": "800",
      "domicileRefCents": "1038",
      "domicileCapCents": "1500",
      "domicileCotCapUnder3": "52000",
      "domicileCotCap3to5": "26000",
      "domicileCotCap6to11": "26000",
      "effortPpmAssmat": {
        "0": "619",
        "1": "516",
        "2": "413",
        "3": "310",
        "4": "206"
      },
      "effortPpmDomicile": {
        "0": "1238",
        "1": "1032",
        "2": "826",
        "3": "620",
        "4": "412"
      },
      "tax200qbFullCapCents": "350000",
      "tax200qbSharedCapCents": "175000",
      "tax199sBaseCapCents": "1200000",
      "tax199sFullChildBonusCents": "150000",
      "tax199sSharedChildBonusCents": "75000",
      "tax199sMaxCapCents": "1500000"
    },
    "fr2026apr": {
      "cmgFloorCents": "82100",
      "psuFloorCents": "81462",
      "resourceCeilingCents": "850000",
      "assmatRefCents": "491",
      "assmatCapCents": "809",
      "domicileRefCents": "1050",
      "domicileCapCents": "1518",
      "domicileCotCapUnder3": "52400",
      "domicileCotCap3to5": "26300",
      "domicileCotCap6to11": "26300",
      "effortPpmAssmat": {
        "0": "619",
        "1": "516",
        "2": "413",
        "3": "310",
        "4": "206"
      },
      "effortPpmDomicile": {
        "0": "1238",
        "1": "1032",
        "2": "826",
        "3": "620",
        "4": "412"
      },
      "tax200qbFullCapCents": "350000",
      "tax200qbSharedCapCents": "175000",
      "tax199sBaseCapCents": "1200000",
      "tax199sFullChildBonusCents": "150000",
      "tax199sSharedChildBonusCents": "75000",
      "tax199sMaxCapCents": "1500000"
    }
  },
  "nodes": [
    {
      "id": "isAssmat",
      "op": "logic.eq",
      "args": [
        "$in.careMode",
        {
          "literal": "assistante_maternelle"
        }
      ]
    },
    {
      "id": "isUnder3",
      "op": "logic.eq",
      "args": [
        "$in.childAgeBracket",
        {
          "literal": "under3"
        }
      ]
    },
    {
      "id": "isAge3to5",
      "op": "logic.eq",
      "args": [
        "$in.childAgeBracket",
        {
          "literal": "age3to5"
        }
      ]
    },
    {
      "id": "isAge6to11",
      "op": "logic.eq",
      "args": [
        "$in.childAgeBracket",
        {
          "literal": "age6to11"
        }
      ]
    },
    {
      "id": "notAge6to11",
      "op": "logic.not",
      "args": [
        "$n.isAge6to11"
      ]
    },
    {
      "id": "cmgEligible",
      "op": "logic.or",
      "args": [
        "$n.notAge6to11",
        "$in.isSingleParent"
      ]
    },
    {
      "id": "nIs1",
      "op": "logic.lte",
      "args": [
        "$in.dependentChildren",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "nIs2",
      "op": "logic.eq",
      "args": [
        "$in.dependentChildren",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "nIs3",
      "op": "logic.eq",
      "args": [
        "$in.dependentChildren",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "nLte7",
      "op": "logic.lte",
      "args": [
        "$in.dependentChildren",
        {
          "int": "7"
        }
      ]
    },
    {
      "id": "tier4or3",
      "op": "logic.if",
      "args": [
        "$n.nLte7",
        {
          "int": "3"
        },
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "tier3orMore",
      "op": "logic.if",
      "args": [
        "$n.nIs3",
        {
          "int": "2"
        },
        "$n.tier4or3"
      ]
    },
    {
      "id": "tier2orMore",
      "op": "logic.if",
      "args": [
        "$n.nIs2",
        {
          "int": "1"
        },
        "$n.tier3orMore"
      ]
    },
    {
      "id": "baseTier",
      "op": "logic.if",
      "args": [
        "$n.nIs1",
        {
          "int": "0"
        },
        "$n.tier2orMore"
      ]
    },
    {
      "id": "rawTier",
      "op": "math.add",
      "args": [
        "$n.baseTier",
        "$in.aeehChildrenCount"
      ]
    },
    {
      "id": "effectiveTier",
      "op": "math.min",
      "args": [
        "$n.rawTier",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "t0",
      "op": "logic.eq",
      "args": [
        "$n.effectiveTier",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "t1",
      "op": "logic.eq",
      "args": [
        "$n.effectiveTier",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "t2",
      "op": "logic.eq",
      "args": [
        "$n.effectiveTier",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "t3",
      "op": "logic.eq",
      "args": [
        "$n.effectiveTier",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "psuPpm34",
      "op": "logic.if",
      "args": [
        "$n.t3",
        "$p.effortPpmAssmat.3",
        "$p.effortPpmAssmat.4"
      ]
    },
    {
      "id": "psuPpm234",
      "op": "logic.if",
      "args": [
        "$n.t2",
        "$p.effortPpmAssmat.2",
        "$n.psuPpm34"
      ]
    },
    {
      "id": "psuPpm1234",
      "op": "logic.if",
      "args": [
        "$n.t1",
        "$p.effortPpmAssmat.1",
        "$n.psuPpm234"
      ]
    },
    {
      "id": "psuEffortPpm",
      "op": "logic.if",
      "args": [
        "$n.t0",
        "$p.effortPpmAssmat.0",
        "$n.psuPpm1234"
      ]
    },
    {
      "id": "domPpm34",
      "op": "logic.if",
      "args": [
        "$n.t3",
        "$p.effortPpmDomicile.3",
        "$p.effortPpmDomicile.4"
      ]
    },
    {
      "id": "domPpm234",
      "op": "logic.if",
      "args": [
        "$n.t2",
        "$p.effortPpmDomicile.2",
        "$n.domPpm34"
      ]
    },
    {
      "id": "domPpm1234",
      "op": "logic.if",
      "args": [
        "$n.t1",
        "$p.effortPpmDomicile.1",
        "$n.domPpm234"
      ]
    },
    {
      "id": "domEffortPpm",
      "op": "logic.if",
      "args": [
        "$n.t0",
        "$p.effortPpmDomicile.0",
        "$n.domPpm1234"
      ]
    },
    {
      "id": "effortPpmRaw",
      "op": "logic.if",
      "args": [
        "$n.isAssmat",
        "$n.psuEffortPpm",
        "$n.domEffortPpm"
      ]
    },
    {
      "id": "effortPpm",
      "op": "math.add",
      "args": [
        "$n.effortPpmRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "refHourlyCents",
      "op": "logic.if",
      "args": [
        "$n.isAssmat",
        "$p.assmatRefCents",
        "$p.domicileRefCents"
      ]
    },
    {
      "id": "capHourlyCents",
      "op": "logic.if",
      "args": [
        "$n.isAssmat",
        "$p.assmatCapCents",
        "$p.domicileCapCents"
      ]
    },
    {
      "id": "rCmgCents",
      "op": "round.clamp",
      "args": [
        "$in.monthlyIncomeEur"
      ],
      "clampMin": "$p.cmgFloorCents",
      "clampMax": "$p.resourceCeilingCents"
    },
    {
      "id": "rPsuCents",
      "op": "round.clamp",
      "args": [
        "$in.monthlyIncomeEur"
      ],
      "clampMin": "$p.psuFloorCents",
      "clampMax": "$p.resourceCeilingCents"
    },
    {
      "id": "eligWageHourlyCents",
      "op": "math.min",
      "args": [
        "$in.hourlyWageEur",
        "$n.capHourlyCents"
      ]
    },
    {
      "id": "grossWageCents",
      "op": "math.mul",
      "args": [
        "$in.hourlyWageEur",
        "$in.monthlyHours"
      ]
    },
    {
      "id": "eligWageCents",
      "op": "math.mul",
      "args": [
        "$n.eligWageHourlyCents",
        "$in.monthlyHours"
      ]
    },
    {
      "id": "wageExcessMonthlyCents",
      "op": "math.sub",
      "args": [
        "$n.grossWageCents",
        "$n.eligWageCents"
      ]
    },
    {
      "id": "covDen",
      "op": "math.mul",
      "args": [
        "$n.refHourlyCents",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "familyPartNum",
      "op": "math.mul",
      "args": [
        "$n.rCmgCents",
        "$n.effortPpm"
      ]
    },
    {
      "id": "covNumRaw",
      "op": "math.sub",
      "args": [
        "$n.covDen",
        "$n.familyPartNum"
      ]
    },
    {
      "id": "covPos",
      "op": "logic.gt",
      "args": [
        "$n.covNumRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cmgRemActive",
      "op": "logic.and",
      "args": [
        "$n.cmgEligible",
        "$n.covPos"
      ]
    },
    {
      "id": "cmgRemCalc",
      "op": "math.mulDivRound",
      "args": [
        "$n.eligWageCents",
        "$n.covNumRaw",
        "$n.covDen"
      ]
    },
    {
      "id": "cmgRemCents",
      "op": "logic.if",
      "args": [
        "$n.cmgRemActive",
        "$n.cmgRemCalc",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "covBpsCalc",
      "op": "math.mulDivRound",
      "args": [
        {
          "int": "10000"
        },
        "$n.covNumRaw",
        "$n.covDen"
      ]
    },
    {
      "id": "coverageBps",
      "op": "logic.if",
      "args": [
        "$n.cmgRemActive",
        "$n.covBpsCalc",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "wageWithinCap",
      "op": "logic.lte",
      "args": [
        "$in.hourlyWageEur",
        "$n.capHourlyCents"
      ]
    },
    {
      "id": "assmatCotProRata",
      "op": "math.mulDivRound",
      "args": [
        "$in.employerSocialEur",
        "$n.capHourlyCents",
        "$in.hourlyWageEur"
      ]
    },
    {
      "id": "assmatCotCalc",
      "op": "logic.if",
      "args": [
        "$n.wageWithinCap",
        "$in.employerSocialEur",
        "$n.assmatCotProRata"
      ]
    },
    {
      "id": "domCotCap35",
      "op": "logic.if",
      "args": [
        "$n.isAge3to5",
        "$p.domicileCotCap3to5",
        "$p.domicileCotCap6to11"
      ]
    },
    {
      "id": "domCotCap",
      "op": "logic.if",
      "args": [
        "$n.isUnder3",
        "$p.domicileCotCapUnder3",
        "$n.domCotCap35"
      ]
    },
    {
      "id": "halfSocial",
      "op": "math.divRound",
      "args": [
        "$in.employerSocialEur",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "domCotCalc",
      "op": "math.min",
      "args": [
        "$n.halfSocial",
        "$n.domCotCap"
      ]
    },
    {
      "id": "cmgCotMode",
      "op": "logic.if",
      "args": [
        "$n.isAssmat",
        "$n.assmatCotCalc",
        "$n.domCotCalc"
      ]
    },
    {
      "id": "cmgCotCents",
      "op": "logic.if",
      "args": [
        "$n.cmgEligible",
        "$n.cmgCotMode",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "grossTotalCents",
      "op": "math.add",
      "args": [
        "$n.grossWageCents",
        "$in.employerSocialEur"
      ]
    },
    {
      "id": "cmgTotalCents",
      "op": "math.add",
      "args": [
        "$n.cmgRemCents",
        "$n.cmgCotCents"
      ]
    },
    {
      "id": "socialFamilyRemainderCents",
      "op": "math.sub",
      "args": [
        "$in.employerSocialEur",
        "$n.cmgCotCents"
      ]
    },
    {
      "id": "netBeforeTaxCents",
      "op": "math.sub",
      "args": [
        "$n.grossTotalCents",
        "$n.cmgTotalCents"
      ]
    },
    {
      "id": "annualNetBeforeTaxCents",
      "op": "math.mul",
      "args": [
        "$n.netBeforeTaxCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "ageUnder6Jan1",
      "op": "logic.lt",
      "args": [
        "$in.ageOnJan1",
        {
          "int": "6"
        }
      ]
    },
    {
      "id": "taxCreditEligible",
      "op": "logic.if",
      "args": [
        "$n.isAssmat",
        "$n.ageUnder6Jan1",
        {
          "literal": true
        }
      ]
    },
    {
      "id": "cap200qbActive",
      "op": "logic.if",
      "args": [
        "$in.isSharedCustody",
        "$p.tax200qbSharedCapCents",
        "$p.tax200qbFullCapCents"
      ]
    },
    {
      "id": "cap200qb",
      "op": "logic.if",
      "args": [
        "$n.ageUnder6Jan1",
        "$n.cap200qbActive",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "fullCustodyChildren",
      "op": "math.sub",
      "args": [
        "$in.dependentChildren",
        "$in.sharedCustodyChildren"
      ]
    },
    {
      "id": "bonusFull",
      "op": "math.mul",
      "args": [
        "$n.fullCustodyChildren",
        "$p.tax199sFullChildBonusCents"
      ]
    },
    {
      "id": "bonusShared",
      "op": "math.mul",
      "args": [
        "$in.sharedCustodyChildren",
        "$p.tax199sSharedChildBonusCents"
      ]
    },
    {
      "id": "bonusTotal",
      "op": "math.add",
      "args": [
        "$n.bonusFull",
        "$n.bonusShared"
      ]
    },
    {
      "id": "cap199sRaw",
      "op": "math.add",
      "args": [
        "$p.tax199sBaseCapCents",
        "$n.bonusTotal"
      ]
    },
    {
      "id": "cap199s",
      "op": "math.min",
      "args": [
        "$n.cap199sRaw",
        "$p.tax199sMaxCapCents"
      ]
    },
    {
      "id": "taxCreditAnnualCapCentsRaw",
      "op": "logic.if",
      "args": [
        "$n.isAssmat",
        "$n.cap200qb",
        "$n.cap199s"
      ]
    },
    {
      "id": "taxCreditAnnualCapCents",
      "op": "math.add",
      "args": [
        "$n.taxCreditAnnualCapCentsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "taxBaseAnnual",
      "op": "math.min",
      "args": [
        "$n.annualNetBeforeTaxCents",
        "$n.taxCreditAnnualCapCents"
      ]
    },
    {
      "id": "taxCreditAnnualCalc",
      "op": "math.divRound",
      "args": [
        "$n.taxBaseAnnual",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "taxCreditAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.taxCreditEligible",
        "$n.taxCreditAnnualCalc",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "taxCreditMonthlyCalc",
      "op": "math.divRound",
      "args": [
        "$n.taxCreditAnnualCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "taxCreditMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.taxCreditEligible",
        "$n.taxCreditMonthlyCalc",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "finalNetMonthlyCents",
      "op": "math.sub",
      "args": [
        "$n.netBeforeTaxCents",
        "$n.taxCreditMonthlyCents"
      ]
    },
    {
      "id": "finalNetAnnualCents",
      "op": "math.sub",
      "args": [
        "$n.annualNetBeforeTaxCents",
        "$n.taxCreditAnnualCents"
      ]
    },
    {
      "id": "psuApplicable",
      "op": "logic.lt",
      "args": [
        "$in.ageOnJan1",
        {
          "int": "6"
        }
      ]
    },
    {
      "id": "psuRateCalc",
      "op": "math.mulDivRound",
      "args": [
        "$n.rPsuCents",
        "$n.psuEffortPpm",
        {
          "int": "1000000"
        }
      ]
    },
    {
      "id": "psuHourlyRateCents",
      "op": "logic.if",
      "args": [
        "$n.psuApplicable",
        "$n.psuRateCalc",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "psuGrossMonthlyCents",
      "op": "math.mul",
      "args": [
        "$n.psuHourlyRateCents",
        "$in.monthlyHours"
      ]
    },
    {
      "id": "psuAnnualGrossCents",
      "op": "math.mul",
      "args": [
        "$n.psuGrossMonthlyCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "psuTaxBase",
      "op": "math.min",
      "args": [
        "$n.psuAnnualGrossCents",
        "$n.cap200qbActive"
      ]
    },
    {
      "id": "psuTaxCreditAnnualCalc",
      "op": "math.divRound",
      "args": [
        "$n.psuTaxBase",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "psuTaxCreditAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.psuApplicable",
        "$n.psuTaxCreditAnnualCalc",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "psuTaxCreditMonthlyCalc",
      "op": "math.divRound",
      "args": [
        "$n.psuTaxCreditAnnualCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "psuTaxCreditMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.psuApplicable",
        "$n.psuTaxCreditMonthlyCalc",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "psuFinalNetMonthlyCents",
      "op": "math.sub",
      "args": [
        "$n.psuGrossMonthlyCents",
        "$n.psuTaxCreditMonthlyCents"
      ]
    },
    {
      "id": "psuFinalNetAnnualCents",
      "op": "math.sub",
      "args": [
        "$n.psuAnnualGrossCents",
        "$n.psuTaxCreditAnnualCents"
      ]
    },
    {
      "id": "vsPsuDeltaCalc",
      "op": "math.sub",
      "args": [
        "$n.finalNetMonthlyCents",
        "$n.psuFinalNetMonthlyCents"
      ]
    },
    {
      "id": "vsPsuMonthlyDeltaCents",
      "op": "logic.if",
      "args": [
        "$n.psuApplicable",
        "$n.vsPsuDeltaCalc",
        {
          "minor": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "cmgEligible",
      "ref": "$n.cmgEligible",
      "type": "boolean"
    },
    {
      "id": "psuApplicable",
      "ref": "$n.psuApplicable",
      "type": "boolean"
    },
    {
      "id": "taxCreditEligible",
      "ref": "$n.taxCreditEligible",
      "type": "boolean"
    },
    {
      "id": "effectiveTier",
      "ref": "$n.effectiveTier",
      "type": "integer"
    },
    {
      "id": "effortPpm",
      "ref": "$n.effortPpm",
      "type": "integer"
    },
    {
      "id": "rCmgCents",
      "ref": "$n.rCmgCents",
      "type": "money"
    },
    {
      "id": "rPsuCents",
      "ref": "$n.rPsuCents",
      "type": "money"
    },
    {
      "id": "coverageBps",
      "ref": "$n.coverageBps",
      "type": "integer"
    },
    {
      "id": "grossWageCents",
      "ref": "$n.grossWageCents",
      "type": "money"
    },
    {
      "id": "eligWageCents",
      "ref": "$n.eligWageCents",
      "type": "money"
    },
    {
      "id": "cmgRemCents",
      "ref": "$n.cmgRemCents",
      "type": "money"
    },
    {
      "id": "cmgCotCents",
      "ref": "$n.cmgCotCents",
      "type": "money"
    },
    {
      "id": "cmgTotalCents",
      "ref": "$n.cmgTotalCents",
      "type": "money"
    },
    {
      "id": "netBeforeTaxCents",
      "ref": "$n.netBeforeTaxCents",
      "type": "money"
    },
    {
      "id": "taxCreditAnnualCapCents",
      "ref": "$n.taxCreditAnnualCapCents",
      "type": "money"
    },
    {
      "id": "taxCreditAnnualCents",
      "ref": "$n.taxCreditAnnualCents",
      "type": "money"
    },
    {
      "id": "taxCreditMonthlyCents",
      "ref": "$n.taxCreditMonthlyCents",
      "type": "money"
    },
    {
      "id": "finalNetMonthlyCents",
      "ref": "$n.finalNetMonthlyCents",
      "type": "money"
    },
    {
      "id": "psuHourlyRateCents",
      "ref": "$n.psuHourlyRateCents",
      "type": "money"
    },
    {
      "id": "psuGrossMonthlyCents",
      "ref": "$n.psuGrossMonthlyCents",
      "type": "money"
    },
    {
      "id": "psuFinalNetMonthlyCents",
      "ref": "$n.psuFinalNetMonthlyCents",
      "type": "money"
    },
    {
      "id": "vsPsuMonthlyDeltaCents",
      "ref": "$n.vsPsuMonthlyDeltaCents",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "finalNetMonthlyCents",
          "cmgTotalCents",
          "taxCreditMonthlyCents",
          "psuFinalNetMonthlyCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "FR-CMG-01-DEFAULT-ASSMAT-APR2026",
      "FR-CMG-02-LOW-INCOME-FLOOR-APR2026",
      "FR-CMG-03-LOW-INCOME-FLOOR-Q1-2026",
      "FR-CMG-04-Q1-VS-APR-BOUNDARY-MAR31",
      "FR-CMG-05-Q1-VS-APR-BOUNDARY-APR01",
      "FR-CMG-06-HIGH-INCOME-CEIL-AND-PRORATA-SOCIAL",
      "FR-CMG-07-ASSMAT-AT-CAP-809-100PCT-SOCIAL",
      "FR-CMG-08-ASSMAT-ZERO-CMG-THRESHOLD-1CHILD",
      "FR-CMG-09-ASSMAT-JUST-BELOW-ZERO-THRESHOLD",
      "FR-CMG-10-TWO-CHILDREN-AT-8500-STILL-POSITIVE",
      "FR-CMG-11-DOMICILE-2KIDS-UNDER3-COT524",
      "FR-CMG-12-DOMICILE-AGE3TO5-COT263",
      "FR-CMG-13-DOMICILE-Q1-COT520",
      "FR-CMG-14-DOMICILE-Q1-AGE3TO5-COT260",
      "FR-CMG-15-DOMICILE-ABOVE-CAP-1518",
      "FR-CMG-16-DOMICILE-BELOW-COT-CAP",
      "FR-CMG-17-SINGLE-PARENT-AGE6TO11-ASSMAT",
      "FR-CMG-18-COUPLE-AGE6TO11-INELIGIBLE",
      "FR-CMG-19-SINGLE-PARENT-AGE6TO11-DOMICILE-199S",
      "FR-CMG-20-JAN1-AGE5-TURNING6-ELIGIBLE-200QB",
      "FR-CMG-21-SHARED-CUSTODY-200QB-HALF-CAP",
      "FR-CMG-22-SHARED-CUSTODY-199S-750-BONUS",
      "FR-CMG-23-ONE-AEEH-CHILD-SHIFTS-1-TIER",
      "FR-CMG-24-TWO-AEEH-CHILDREN-SHIFTS-2-TIERS",
      "FR-CMG-25-AEEH-CLAMPS-AT-TIER-4",
      "FR-CMG-26-THREE-CHILDREN-TIER-2",
      "FR-CMG-27-FOUR-TO-SEVEN-CHILDREN-TIER-3",
      "FR-CMG-28-EIGHT-PLUS-CHILDREN-TIER-4"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
