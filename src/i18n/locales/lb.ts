import type { LegalCatalog } from '../coreLegalCatalog';
import { formatEuWarningGroup1, getGroup1PromptSchemas, type LocaleBundle } from './bundleTypes';
import type { UiCatalog } from '../uiCatalog';

export const UI_LB: UiCatalog = {
  appTitle: 'ShareSketch',
  appSubtitle: 'Szenario- an Ausgläichsrechner (lokal & pseudonymiséiert)',
  modelBadge: 'Modell: generic_v1',
  languageLabel: 'Sprooch',
  resetButton: 'Zrécksetzen',
  storageBadgeIndexedDb: 'Lokal gespäichert (IndexedDB)',
  storageBadgeMemory: 'Nëmmen Aarbechtsspäicher (Fallback)',
  sectionInputs: 'Agaben (Referenzjoer)',
  sectionResult: 'Ausgläich & Flossrichtung',
  yearLabel: 'Referenzjoer',
  ageBracketLabel: 'Altersgrupp (optional)',
  ageBracketNone: 'Keng Angab',
  parentALabel: 'Elterendeel A (parent_a)',
  parentBLabel: 'Elterendeel B (parent_b)',
  netAnnualLabel: 'Netto-Joeresakommes total',
  pctLabel: 'Prozentdeel fir d’Kand (%)',
  contributionPreview: 'Berechente Bäitrag',
  careShareLabel: 'Betreiungsschlëssel (Zomm 100 %)',
  careSharePresets: 'Schnellwahl',
  careShareFieldA: 'parent_a (Undeel / %)',
  careShareFieldB: 'parent_b (Undeel / %)',
  countrySectionTitle: 'Land, Regioun & Plënneren',
  countrySectionHint: 'Steiert d’Währung, lokal regional Hiweiser an eventuell Landwiessel am Joer.',
  primaryCountryLabel: 'Land (ISO-2)',
  midYearSwitchToggle: 'Landwiessel am Laf vum Joer (optional, cp)',
  period1Label: 'Zäitraum 1',
  period2Label: 'Zäitraum 2',
  fromMonthLabel: 'Vun (JJJJ-MM)',
  toMonthLabel: 'Bis (JJJJ-MM)',
  regionLocalLabel: 'Regioun (z. B. LU, BE-DG)',
  regionLocalBadge: 'Nëmme lokal',
  regionLocalPlaceholder: 'LU',
  flowTitle: 'Flossrichtung',
  flowBalanced: 'Ausgeglach',
  flowAToB: 'parent_a → parent_b',
  flowBToA: 'parent_b → parent_a',
  annualAmountLabel: 'Ausgläich (Joeresbetrag total)',
  monthlyToggleLabel: 'Monatswäert (÷ 12) als Orientéierung weisen',
  monthlySecondaryLabel: 'Monatlechen Richtwäert (÷ 12, onverbindlech)',
  breakdownTitle: 'Rechewee (generic_v1)',
  breakdownContributionA: 'Bäitrag parent_a',
  breakdownContributionB: 'Bäitrag parent_b',
  breakdownTotalDemand: 'Gesamtbedarf (contributionA + contributionB)',
  breakdownExpectedA: 'Erwaart no Betreiung (parent_a)',
  breakdownExpectedB: 'Erwaart no Betreiung (parent_b)',
  breakdownDeltaA: 'deltaA (contributionA − expectedByCareA)',
  deltaFormulaNote: 'Positiv: parent_a bezilt un parent_b · Negativ: parent_b bezilt un parent_a',
  shareBarTitle: 'Deelen & Export',
  btnExportJson: 'JSON exportéieren',
  btnImportJson: 'JSON importéieren',
  btnCopyUrl: 'URL-Link kopéieren',
  btnShowQr: 'QR-Code weisen',
  statusUrlCopied: 'Deel-Link gouf kopéiert.',
  statusUrlCompacted: 'Link kopéiert (cp wéinst 2500-Zeeche-Limitt gekierzt).',
  statusUrlTooLong: 'D’URL iwwerschreit 2500 Zeechen — w.e.g. JSON exportéieren.',
  statusJsonExported: 'JSON-Szenario exportéiert (ouni lang/region).',
  statusJsonImported: 'JSON-Szenario erfollegräich gelueden.',
  statusLoadedFromHash: 'Szenario aus URL-Hash gelueden.',
  statusHashInvalid: 'URL-Hash konnt net geluede ginn (ongültegt Format).',
  statusMemoryFallback: 'IndexedDB ass blockéiert — Donnéeë bleiwe nëmmen am Späicher.',
  statusClipboardError: 'Kopéieren net méiglech. Benotzt den QR-Dialog.',
  qrModalTitle: 'QR-Code deelen',
  qrModalSubtitle: 'Selwecht URL wéi „URL-Link kopéieren“ (Feelerkorrektur L).',
  qrCharCount: 'Längt',
  qrCompactedNotice: 'Hiweis: Landwiessel (cp) goufe gekierzt fir d’Limitt vu 2500 Zeechen anze-halen.',
  qrTooLongTitle: 'URL ze laang fir QR-Code',
  qrTooLongBody: 'D’Szenario iwwerschreit 2500 Zeechen. Benotzt den JSON-Export.',
  qrFallbackExportJson: 'Als JSON exportéieren',
  qrClose: 'Zoumaachen',
  importModalTitle: 'JSON importéieren',
  importModalSubtitle: 'Strikt Schema-Kontroll (v: 1, v: 2 oder partial: true; ouni lang/region/Nimm).',
  importFileLabel: 'JSON-Fichier auswielen',
  importPasteLabel: 'Oder JSON direkt afügen',
  importPastePlaceholder: '{"v":1,"modelId":"generic_v1",...}',
  importSubmit: 'Validéieren & lueden',
  importCancel: 'Ofbriechen',
  importErrorPrefix: 'Import ofgeleent:',
  jurisdictionLabel: 'Kontext',
  originalTermLabel: 'Originalbegrëff',
  localRegionBadgePrefix: 'Regioun (nëmme lokal)',
  backupSectionLabel: 'Lokale Store-Backup (nëmme lokal — net an #s= / QR)',
  btnExportBackup: 'Store-Backup (JSON)',
  btnImportBackup: 'Backup lueden',
  statusBackupExported: 'Lokale Store-Backup (JSON) exportéiert (net fir #s=/QR).',
  statusBackupImported: 'Lokale Backup gelueden.',
  statusBackupInvalid: 'Ongültege lokale Backup.',
  privacyFootNote: 'Client-only · Keng Kloernimm, keng Server-Iwwerdroung · Sprooch gëtt net gedeelt.',
  calcTitle: 'Taschenrechner',
  calcPlaceholder: 'z. B. (48000 * 0,2) - (16800 * 0,57)',
  calcEvalLabel: 'Berechnen',
  calcClearLabel: 'Läschen',
  calcFormulaToggle: 'Resultat-Formel afügen',
  calcError: 'Ongültegen Ausdrock oder Divisioun duerch 0.',
  directToChildToggle: 'Direkt Bezuelung un child_1 (z. B. 18+ / eege Stot)',
  directToChildHint: 'All bedeelegt Elterendeeler bezuelen direkt un child_1 — de Betreiungsschlëssel ass inaktiv.',
  directToChildSummary: 'Direktbezuelung un child_1',
  directToChildTotalLabel: 'Gesamtbetrag un child_1 (Joer)',
  childFlowBadge: 'Kannerënnerhalt',
  spousalSectionTitle: 'Ehegattenënnerhalt (optional)',
  spousalActiveBadge: 'Aktiv',
  spousalEnableToggle: 'Ehegattenënnerhalt als getrennte Poste mathuelen',
  spousalModeLabel: 'Berechnungsart',
  spousalModeManual: 'Feste Joeresbetrag',
  spousalModeDiffPct: 'Akommesdifferenz (%)',
  spousalManualAmountLabel: 'Joeresbetrag',
  spousalManualPayerLabel: 'Bezuelrichtung',
  spousalDiffPctLabel: 'Undeel un der Nettodifferenz nom Kannerënnerhalt (%)',
  spousalDisclaimerNote: 'Onverbindlech Skizz — Reegelen variéiere staark jee no Land.',
  spousalFlowTitle: 'Ehegattenënnerhalt (getrennt)',
  spousalBaseA: 'Basis nom Kannerënnerhalt (parent_a)',
  spousalBaseB: 'Basis nom Kannerënnerhalt (parent_b)',
  netSummaryTitle: 'Informativ Gesamtzomm (parent_a ↔ parent_b)',
  netSummaryNote: 'Reng informativ — Kanner- an Ehegattenënnerhalt si juristesch getrennt.',
  btnAddChild: '+ Kand dobäisetzen',
  btnRemoveChild: 'Kand ewechhuelen',
  totalContributionPreview: 'Zomm all Kanner',
  perChildBreakdownTitle: 'Iwwersiicht jee Kand',
  betweenParentsSummaryTitle: 'Ausgläich tëscht Elteren (parent_a ↔ parent_b)',
  childCountBadge: 'Kanner',
  slotsTitle: 'Varianten',
  slotDefaultPrefix: 'Variant',
  slotLabelPlaceholder: 'Bezeechnung (lokal, z. B. Variant A)',
  slotLabelAria: 'Lokal Szenario-Bezeechnung',
  btnDuplicateSlot: '+ Duplizéieren',
  btnDeleteSlot: 'Variant läschen',
  btnCompareSlots: 'Vergläichen',
  compareTitle: 'Variantevergläich (Δ = Vergläich − Aktiv)',
  compareWithLabel: 'Mat:',
  compareMetric: 'Kennzuel',
  compareOffsetLabel: 'Ausgläich A↔B',
  slotsLocalOnlyHint: 'Varianten & Nimm bleiwe lokal (net am Deel-Link/QR).',
  btnAddParent: '+ Elterendeel',
  btnRemoveParent: 'Elterendeel ewechhuelen',
  participatingParentsLabel: 'Bedeelegt Elterendeeler (min. 2)',
  multiParentCareLabel: 'Betreiungsundeeler (Zomm 100 %)',
  btnEqualSplit: 'Gläichméisseg',
  careShareSumLabel: 'Zomm',
  interParentFlowTitle: 'Ausgläich',
  btnConvertToPercent: 'An % ëmrechnen',
  ratioModeBadge: 'Relatioun',
  btnUndo: 'Réckgängeg',
  btnRedo: 'Widderhuelen',
  cashSummaryAllChildren: 'Ausgläich (all Kanner)',
  cashPaysPrefix: 'bezilt',
  cashReceivesPrefix: 'kritt',
  breakdownTotalDemandMulti: 'Gesamtbedarf (all Bäiträg)',
  breakdownInKindSuffix: 'inkl. Betreiung',
  sectionInputsBase: 'Agaben',
  ageModeBracket: 'Altersgrupp',
  ageModeBirth: 'Gebuertsdatum',
  birthYearLabel: 'Joer',
  birthMonthLabel: 'Mount (opt.)',
  birthDayLabel: 'Dag (opt.)',
  birthOptionalNone: '–',
  birthDerivedAgeUnit: 'J.',
  birthMidYearSwitch: 'Wiessel am Joer',
  birthPrivacyHint: 'Hiweis: Gebuertsdate ginn am Link mat iwwerdroen; fir maximal Datespuersamkeet geet Altersgrupp oder Joer duer.',
  spousalTabLabel: 'Ehegattenënnerhalt',
  btnAddSpousalTab: '+ Ehegattenënnerhalt',
  btnRemoveSpousalTab: 'Ehegattenënnerhalt ewechhuelen',
  spousalSelectSecondHint: 'Wielt w.e.g. en zweeten Elterendeel fir den Ehegattenënnerhalt.',
  spousalChildDeductionLabel: 'Ofzuch Kannerënnerhalt',
  spousalPostChildBaseLabel: 'Basis nom Kannerënnerhalt',
  btnPromptLibrary: 'Virlagen / Prompts',
  promptModalTitle: 'Virlagebibliothéik (KI-Prompts)',
  promptModalSubtitle: 'Kopéierbar Prompts fir Steierziedel, Scheedungsakt oder Kalenner — anonymiséiert JSON.',
  promptPrivacyWarning: 'Wichteg: schwäerzt Kloernimm, Adressen, Steiernummeren an IBANs virum Eroplueden!',
  promptTargetParentLabel: 'Zil-Elterendeel',
  promptCopyBtn: 'Prompt kopéieren',
  promptCopiedBtn: 'Kopéiert!',
  promptOpenImportBtn: 'Direkt op JSON-Import',
  promptBadgePartial: 'Deel-Import (partial: true)',
  promptBadgeFull: 'Voll-Import (v: 2)',
  statusPartialImported: 'Deel-Import erfollegräich iwwerholl.',
  importPartialHint: 'Ënnerstëtzt och Markdown-Codebléck (```json ... ```) an Deel-Importer ("partial": true).',
  btnPrivacyLegal: 'Dateschutz & Rechtliches',
  privacyModalTitle: 'Dateschutz, Rechtliches & offiziell Quellen',
  privacyLinksHeading: 'Offiziell Gesetzgeber- & Behördelinken',
  btnClearAllLocalData: 'All lokal Donnéeë läschen',
  statusAllLocalDataCleared: 'All lokal gespäichert Donnéeë goufe geläscht.',
  modelSelectLabel: 'Rechemodell',
  modelGenericOption: 'Generesch – aner Länner (generic_v1)',
  modelAtV1Option: 'Éisträich (at_v1 · Entworf)',
  modelDeV1Option: 'Däitschland (de_v1 · Entworf)',
  modelChV1Option: 'Schwäiz (ch_v1 · Entworf)',
  modelLiV1Option: 'Liechtenstein (li_v1 · Entworf)',
  modelLuV1Option: 'Lëtzebuerg (lu_v1 · Entworf)',
  modelBeV1Option: 'Belsch (be_v1 · Entworf)',
  modelItV1Option: 'Italien (it_v1 · Entworf)',
  modelFrV1Option: 'Frankräich (fr_v1 · Entworf)',
  modelNlV1Option: 'Holland (nl_v1 · Entworf)',
  modelIeV1Option: 'Irland (ie_v1 · Entworf)',
  modelMtV1Option: 'Malta (mt_v1 · Entworf)',
  modelUkV1Option: 'Groussbritannien (uk_v1 · Entworf)',
  modelUsV1Option: 'USA (us_v1 · Entworf)',
  modelCaV1Option: 'Kanada (ca_v1 · Entworf)',
  modelAuV1Option: 'Australien (au_v1 · Entworf)',
  nationalChildDetailsTitle: 'Optional Detailer (Kand)',
  childOwnIncomeLabel: 'Eege Akommes Kand / Joer',
  childcareCostLabel: 'Friembetreiungskäschten / Joer',
  benefitRecipientLabel: 'Bezéier Kannergeld',
  benefitRecipientDefault: 'Standard (betreienden Deel)',
  benefitRecipientSplit: 'Gedeelt',
  employmentStatusLabel: 'Aarbechtsstatus',
  employmentEmployed: 'Beruffstäteg',
  employmentNotEmployed: 'Net beruffstäteg',
  livingCostAnnualLabel: 'Wunn- & Krankekeessekäschten / Joer',
  otherChildObligationsLabel: 'Weider Kanner ausserhalb',
  autoObligationsLabel: 'Aus Tabs matgezielt',
  autoObligationsHint: 'Kanner an Ehegatten aus den Tabs uewe ginn automatesch gezielt.',
  obligationChildSingular: 'Kand',
  obligationChildPlural: 'Kanner',
  obligationSpousalSingular: 'Ehegatte',
  obligationSpousalPlural: 'Ehegatten',
  warningsTitle: 'Hiweiser & Warnungen',
  shortfallTitle: 'Manko / Selbstbehalt',
  traceTitle: 'Recheschrëtt (Trace)',
  promptBadgePrivate: 'Nëmme lokal (Brutto→Netto)',
  btnOpenGrossNet: 'Brutto→Netto',
  grossNetTriggerTitle: 'Private Brutto-Netto-Rechner opmaachen (nëmme lokal)',
  grossNetModalTitle: 'Private Brutto-Netto-Rechner',
  grossNetModalSubtitle: 'Nëmme fir dësen Elterendeel — lokal gespäichert, net am Deel-Link.',
  grossNetPrivacyBanner: 'Privat & strikt lokal: ni an #s=, QR-Code, Share-JSON oder Standard-Backup.',
  grossNetDisclaimer: 'Onverbindlech Skizz — Orientéierungswäert, keng Steier- oder Rechtsberodung.',
  grossNetCountryLabel: 'Steierland',
  grossNetYearLabel: 'Joer',
  grossNetModeEmployed: 'Salarié',
  grossNetModeSelfEmployed: 'Selbstänneg',
  grossNetModeCombined: 'Kombinéiert',
  grossNetEmployedGrossLabel: 'Joeresbrutto (salarié)',
  grossNetPaymentsLabel: 'Bezuelungen / Joer',
  grossNetMonthlyHintPrefix: 'ongeféier',
  grossNetProfitModeLabel: 'Gewënnermëttlung',
  grossNetProfitDirect: 'Direkt',
  grossNetProfitRevExp: 'Recetten − Ausgaben',
  grossNetProfitThreeYear: '3-Joeres-Schnëtt',
  grossNetProfitAnnualLabel: 'Joeresgewënn',
  grossNetRevenueLabel: 'Recetten / Joer',
  grossNetExpensesLabel: 'Ausgaben / Joer',
  grossNetYearProfitLabel: 'Joer',
  grossNetReliefsTitle: 'Steierlech Erliichterungen & Upassungen',
  grossNetExtraDeductibleLabel: 'Aner Ofzich / Joer',
  grossNetExtraCreditLabel: 'Aner Steierkreditter / Joer',
  grossNetCustomMaintAdjLabel: 'Upassung (+/−) / Joer',
  grossNetCustomMaintAdjHint: 'z. B. berufflech Scholden (−) oder Niewenakommes (+).',
  grossNetAtFaboModeLabel: 'Familienbonus Plus',
  grossNetAtFaboNone: 'Keen',
  grossNetAtFaboHalf: 'Hallef (50 %)',
  grossNetAtFaboFull: 'Voll (100 %)',
  grossNetAtChildrenU18Label: 'Kanner < 18 J.',
  grossNetAtChildren18PlusLabel: 'Kanner 18+ J.',
  grossNetAtUhabChildrenLabel: 'Unterhaltsabsetzbetrag (Kanner)',
  grossNetAtSingleParentLabel: 'AVAB / AEAB (elengerzéiend)',
  grossNetAtPendlerpauschaleLabel: 'Pendlerpauschale / Joer',
  grossNetAtPendlereuroLabel: 'Pendlereuro / Joer',
  grossNetAtGrundfreibetragLabel: '15 % Grundfreibetrag (§ 10 EStG)',
  grossNetAtCustomSvLabel: 'Eege Sozialbäiträg / Joer (opt.)',
  grossNetDeTaxClassLabel: 'Steierklass (Orientéierung)',
  grossNetDeSingleParentChildrenLabel: 'Kanner am Stot (§ 24b)',
  grossNetDeChurchTaxLabel: 'Kierchesteier',
  grossNetDeKvZusatzLabel: 'KV-Zousazbäitrag (%)',
  grossNetDePvChildrenLabel: 'Kanner (Fleegeversécherung)',
  grossNetDeWorkExpensesModeLabel: 'Berufflech Käschten',
  grossNetDeWorkExpensesAuto: '5 % (50–150 €/Mt)',
  grossNetDeWorkExpensesCustom: 'Eege Betrag',
  grossNetDeWorkExpensesNone: 'Keng',
  grossNetDeCustomWorkExpensesLabel: 'Eege berufflech Käschten / Joer',
  grossNetDeSelfVorsorgeLabel: 'Virsuerg / KV (selbstänneg) / Joer',
  grossNetChAgeBandLabel: 'BVG-Altersgrupp',
  grossNetChTaxRateOverrideLabel: 'Effektive Steiersaz (%) (opt.)',
  grossNetChTaxRatePlaceholder: 'Schätzung',
  grossNetChPillar3aLabel: 'Sail 3a / Joer',
  grossNetChChildDeductionLabel: 'Kanner (Steierofzuch)',
  grossNetChCustomBvgLabel: 'Eege BVG-Bäitrag / Joer (opt.)',
  grossNetActualNetTitle: 'Kontonetto',
  grossNetMaintNetTitle: 'Ënnerhaltsrelevant Joeresnetto',
  grossNetPerMonthSuffix: '/ Mount',
  grossNetPerYearSuffix: '/ Joer',
  grossNetDeltaLabel: 'Differenz Ënnerhalt vs. Konto',
  grossNetWaterfallTitle: 'Berechnungsschrëtt am Detail',
  grossNetStepGrossTotal: 'Brutto / Gewënn total',
  grossNetStepSocialSecurity: 'Sozialversécherung / Virsuerg',
  grossNetStepGrundfreibetrag: 'Grundfreibetrag (15 %)',
  grossNetStepPendlerpauschale: 'Pendlerpauschale',
  grossNetStepEntlastungsbetrag: 'Entlastungsbetrag (§ 24b)',
  grossNetStepPillar3a: 'Sail 3a',
  grossNetStepChildDeduction: 'Kannerofzuch (Schätzung)',
  grossNetStepExtraDeductible: 'Aner Ofzich',
  grossNetStepTaxableBase: 'Steierbasis',
  grossNetStepIncomeTax: 'Akommessteier',
  grossNetStepTaxCredits: 'Steierkreditter',
  grossNetStepFamilienbonusPlus: 'dovun Familienbonus Plus',
  grossNetStepUnterhaltsabsetzbetrag: 'dovun Unterhaltsabsetzbetrag',
  grossNetStepWorkExpenses: 'Berufflech Käschten',
  grossNetStepCustomMaintAdj: 'Eege Upassung',
  grossNetBtnExportPrivate: 'Privat exportéieren (JSON)',
  grossNetBtnImportPrivate: 'Privat importéieren',
  grossNetBtnDeletePrivate: 'Privatdaten läschen',
  grossNetBtnApplyMaintenance: 'Ënnerhaltsnetto iwwerhuelen',
  grossNetBtnApplyActual: 'Kontonetto iwwerhuelen',
  grossNetImportFileLabel: 'Privat JSON-Fichier wielen',
  grossNetImportPastePlaceholder: '{"kind":"sharesketch_gross_net_private","v":1,"localOnly":true,...}',
  grossNetImportSubmit: 'Préiwen & lueden',
  grossNetStatusExported: 'Privat Brutto-Netto JSON erofgelueden (lokal).',
  grossNetStatusImported: 'Privat Brutto-Netto JSON gelueden.',
  grossNetStatusDeleted: 'Privatdate geläscht.',
  grossNetStatusApplied: 'Joeresnetto iwwerholl.',
  gnPrivacyOneLine: 'Nëmme lokal — net am Link, QR oder Backup.',
  gnPositionsHeading: 'Akommespositiounen',
  gnPositionsHint: 'Betrag × Zuel (z. B. 14, 12, 6, 4,5 oder 1)',
  gnPositionTypeLabel: 'Typ',
  gnKindEmployed: 'Salarié',
  gnKindSelfEmployed: 'Selbstänneg',
  gnKindChildcare: 'Elteregeld / Betreiungsgeld',
  gnKindUnemployment: 'Chômage',
  gnKindOtherTaxable: 'Aner (steierpflichteg)',
  gnKindOtherNet: 'Aner (netto)',
  gnBasisGross: 'Brutto',
  gnBasisNet: 'Netto',
  gnBtnRemovePosition: 'Ewechhuelen',
  gnAddPositionLabel: 'Dobäisetzen:',
  gnQuickAddChildcare: 'Elteregeld',
  gnQuickAddUnemployment: 'Chômage',
  gnOverviewHeading: 'Iwwersiicht (Undeeler & Nettobäitrag)',
  gnColPosition: 'Positioun',
  gnColShare: 'Undeel',
  gnColNetYear: 'Netto / Joer',
  gnColNetMonth: 'Netto / Mount',
  gnOverviewTotalLabel: 'Total (ënnerhaltsrelevant)',
  gnActualNetInline: 'Kontonetto (Vergläich)',
  gnBtnApplyNet: 'Netto iwwerhuelen',
  compareCurrencyMismatchPrefix: 'Ënnerschiddlech Währungen',
  compareCurrencyMismatchSuffix: '— Differenze ginn net verrechent.',
  scenarioCurrencyLabel: 'Währung',
  countryLockedHint: 'Un d’Rechemodell uewen gekoppelt.',
  regionHintAt: 'Reng informativ (AT-1 bis AT-9).',
  regionHintDe: 'Steiert lokal regional Hiweiser (DE-SN, DE-BY/DE-BW).',
  regionHintCh: 'Steiert lokal kantonal Kannergeld & Steierschätzung (14 Kantonen: ZH, GE, ZG, VD, BS, BE, AG, LU, SG, TI, BL, VS, TG, FR).',
  regionHintLi: 'Reng informativ — AHV-IV-FAK gëllt landeswäit.',
  regionHintLu: 'Reng informativ — CAE-Kannergeld gëllt landeswäit.',
  regionHintBe: 'Mat BE-WLG oder BE-DG gëllt lokal Ostbelgien-Kannergeld (DG).',
  regionHintIt: 'Mat IT-BZ kënnt lokal Südtiroler Landeskindergeld (+70 €/Mt) dobäi.',
  regionHintFr: 'Just informativ — franséisch CAF-Zoulage gëllen am ganze Land.',
  regionHintNl: 'Just informativ — hollännesch SVB-Kinderbijslag gëllt am ganze Land.',
  regionHintIe: 'Just informativ — irescht DSP Child Benefit gëllt am ganze Land.',
  regionHintMt: 'Just informativ — maltesesch Children’s Allowance gëllt am ganze Land.',
  regionHintGb: 'Just informativ (GB-ENG/SCT/WLS/NIR) — CMS-Sätz gëllen UK-wäit.',
  regionHintUs: 'Steiert lokal US-Bundesstaatsrichtlinnen (US-TX, US-NY, US-CA, US-FL, US-IL, US-WA).',
  regionHintCa: 'Optionale Provinzcode (CA-ON, CA-QC, CA-BC, CA-AB; ni gedeelt).',
  regionHintAu: 'Optionale Staatscode (AU-NSW, AU-VIC, AU-QLD, AU-WA; ni gedeelt).',
  regionHintGeneric: 'Optionale lokale Regiounscode (ISO-3166-2), ni gedeelt.',
  midYearSwitchExplanation: 'Dokumentéiert e Plënneren am Laf vum Joer (z. B. AT → DE ab Juli).',
  gnFxRateLabel: 'Wiesselkurs (1 CHF =)',
  gnConvertToScenarioLabel: 'Iwwernam an Szenario-Währung',
  gnBtnApplyConvertedLabel: 'An {currency} iwwerhuelen',
  gnApproxCountryNotice: 'Hiweis: Fir {country} notzt de Brutto→Netto-Rechner aktuell d’{engine}-Näherung (Steier/SV bei Bedarf als Netto-Positioun oder Ofzuch upassen).',
  currencySwitchWarnPrefix: 'Währung gewiesselt',
  currencySwitchWarnSuffix: 'Bestoend Beträg goufen net automatesch ëmgerechent — w.e.g. préiwen.',
  gnBtnFetchEcbLatest: 'EZB-Dageskurs lueden',
  gnBtnFetchEcbYearAvg: 'EZB-Ø',
  gnFxLoading: 'Lueden…',
  gnFxQuoteLatestPrefix: 'EZB-Referenzkurs vum',
  gnFxQuoteAvgPrefix: 'EZB-Joeresschnëtt',
  gnFxOptInHint: 'Nëmme beim Klick (api.frankfurter.dev / EZB; keng Akommesdaten).',
  gnFxFetchErrorPrefix: 'Feeler beim Lueden (manuell bleift aktiv):',
  gnFieldAmountLabel: 'Betrag',
  gnFieldMultiplierLabel: 'Zuel / Joer',
  carryOverNoticePrefix: 'Richtwäerter aus',
  carryOverNoticeSuffix: 'goufen an d’generesch Modell iwwerholl.',
  taxCreditRecipientLabel: 'Opdeelung Familienbonus Plus',
  taxCreditRecipientSplit: 'Gedeelt (50 / 50)',
  benefitsCardTitle: 'Steierlech Moossnamen & Kannergeld',
  benefitsColMeasure: 'Moossnam',
  benefitsColAnnual: 'Betrag / Joer',
  benefitsColRecipient: 'Ausbezuelt un',
  benefitsPayoutTotalsLabel: 'Ausbezuelt total',
  benefitsPoolCheckbox: 'Alternativ Berechnung: Kand-Pool (Kannergeld + % Elteren fir d’Kand)',
  benefitsPoolHint: 'All Leeschtungen an Elterebäiträg fléissen an de Kand-Pool a ginn no Betreiung opgedeelt.',
  benefitsPoolResultTitle: 'Resultat Kand-Pool (alternativ)',
  benefitsPoolFormulaLabel: 'Elterebäiträg + Leeschtungen = Kand-Pool',
  benefitLabelAtFbhKab: 'Familienbeihilfe + Kinderabsetzbetrag',
  benefitLabelAtSchulstart: 'Schulstartgeld (6–15 J.)',
  benefitLabelAtFabo: 'Familienbonus Plus',
  benefitLabelAtUhab: 'Unterhaltsabsetzbetrag',
  benefitLabelDeKindergeld: 'Kindergeld',
  benefitLabelChFamilienzulage: 'Familienzulage (CH)',
  benefitLabelLiFamilienzulage: 'Familienzulage (AHV-IV-FAK)',
  benefitLabelLuAllocation: 'Allocation familiale (CAE)',
  benefitLabelBeKindergeld: 'Kannergeld / Allocations familiales',
  benefitLabelItAssegnoUnico: 'Assegno Unico Universale (INPS)',
  benefitLabelItBzLandeskindergeld: 'Südtiroler Landeskindergeld (IT-BZ)',
  benefitLabelFrCaf: 'Allocations familiales (CAF, ab 2 Kanner)',
  benefitLabelNlKinderbijslag: 'Kinderbijslag (SVB)',
  benefitLabelIeChildBenefit: 'Child Benefit (DSP)',
  benefitLabelMtAllowance: 'Children’s Allowance (MT)',
  benefitLabelUkChildBenefit: 'Child Benefit (HMRC)',
  benefitLabelUsCtc: 'Child Tax Credit (IRS)',
  benefitLabelCaCcb: 'Canada Child Benefit (CRA)',
  benefitLabelAuFtb: 'Family Tax Benefit Part A (AU)',
  btnPrintPdf: 'Drécken / PDF',
  printSheetTitle: 'ShareSketch — Szenario-Iwwersiicht (onverbindlech)',
  printGeneratedOn: 'Erstallt den',
  printParentsHeading: 'Elterendeeler & Akommes',
  printChildrenHeading: 'Kanner & Betreiung',
  printResultsHeading: 'Ausgläich & Bezuelungsflëss',
  printColAge: 'Alter / Gebuert',
  printColCare: 'Betreiung',
  printPrivateExcludedNote: 'Hiweis: Privat Brutto-Netto-Detailer si wéinst Dateschutz net an dësem Drock enthalen.',
  printQrCaption: 'Szenario scannen',
  printQrTooLongNote: 'QR iwwersprong (> 2500 Zeechen — JSON-Export benotzen)',
  chBreakdownTitle: 'CH-Opdeelung (Barunterhalt vs. Betreuungsunterhalt)',
  chColBarunterhalt: 'Barunterhalt',
  chColBetreuungsunterhalt: 'Betreuungsunterhalt',
  chColSurplus: 'Iwwerschossundeel',
  chMankoShortfallPrefix: 'Manko-Feelbetrag',
  spousalNationalModeLabel: 'Landesmodell (Skizz)',
  spousalSketchAt33: 'AT-Skizz: 33 % (Elengverdénger)',
  spousalSketchAt40: 'AT-Skizz: 40 % total − Eegenakommes',
  spousalSketchDe45: 'DE-Skizz: 45 % Differenz (9/20, beruffstäteg)',
  spousalSketchDe50: 'DE-Skizz: 50 % Differenz (net beruffstäteg)',
  spousalSketchChTwoStage: 'CH-Skizz: Zweestufeg (Existenzminimum + 50/50)',
  spousalSketchLi33: 'LI-Skizz: 33 % (Elengverdénger)',
  spousalSketchLi40: 'LI-Skizz: 40 % total − Eegenakommes',
  spousalSketchLu33: 'LU-Skizz: 33 % Differenz nom Kannerënnerhalt',
  spousalSketchBe33: 'BE-Skizz: 33 % Differenz (max. 1/3 Netto, Art. 301 CC)',
  spousalSketchIt30: 'IT-Skizz: 30 % Differenz nom Kannerënnerhalt',
  spousalSketchFr30: 'FR-Skizz: 30 % Differenz nom Kannerënnerhalt',
  spousalSketchNl30: 'NL-Skizz: 30 % Differenz (Partneralimentatie)',
  spousalSketchIe30: 'IE-Skizz: 30 % Differenz nom Kannerënnerhalt',
  spousalSketchMt30: 'MT-Skizz: 30 % Differenz nom Kannerënnerhalt',
  spousalSketchUk30: 'UK-Skizz: 30 % Differenz nom Kannerënnerhalt',
  spousalSketchUs30: 'US-Skizz: 30 % Differenz (Alimony)',
  spousalSketchCa30: 'CA-Skizz: 30 % Differenz (SSAG)',
  spousalSketchAu30: 'AU-Skizz: 30 % Differenz (Spousal Maintenance)',
  spousalNationalSwitchManualHint: 'Fir eegene Betrag uewe op „Feste Joeresbetrag“ wiesselen.',
  spousalDiffPresetsLabel: 'Richtwäerter:',
  childSpecialNeedsLabel: 'Sonderbedarf / Joer (optional, getrennt)',
  specialNeedsCardTitle: 'Sonderbedarf (akommesproportional, getrennt)',
  specialNeedsCardHint: 'z. B. Crèche, Zännspang, Brëll oder Schoulrees — no Akommes opgedeelt, getrennt vum lafenden Ënnerhalt.',
  specialNeedsColTotal: 'Betrag / Joer',
  specialNeedsColSplit: 'Opdeelung',
  specialNeedsTotalsLabel: 'Zomm jee Elterendeel',
  skipToMainLabel: 'Direkt op den Haaptinhalt',
  themeToggleLabel: 'Duerstellung wiesselen',
  themeLight: 'Hell',
  themeDark: 'Donkel',
  expandLabel: 'opmaachen',
  collapseLabel: 'zouklappen',
  deltaPositivePrefix: 'Positiv',
  deltaNegativePrefix: 'Negativ',
  exportScopeLabel: 'Export-Fokus',
  exportScopeAll: 'Alles (vollstänneg)',
  exportScopeGroupChildren: 'Just ee Kand',
  exportScopeGroupParents: 'Fokus Elterendeel',
  exportScopeChildPrefix: 'Just',
  exportScopeParentPrefix: 'Fokus',
  exportScopeIncludedPrefix: 'Enthält:',
  exportScopeExcludedPrefix: 'Ausgeblent:',
  exportScopeRenumberHint: 'IDen ginn anonym nei numeréiert (keng Date vun onbedeelegte Persounen).',
  exportScopeObligationsHint: 'Ausgeblent Kanner ginn anonym als weider Ënnerhaltsflichte berücksichtegt.',
  exportScopeQrBadge: 'Gefilterten Auszuch',
  exampleSelectPlaceholder: 'Beispill lueden…',
  exampleResidenz: 'Residenzmodell (1 Kand)',
  exampleWechselmodell: 'Wiesselmodell 50/50 (2 Kanner)',
  examplePatchwork: 'Patchwork (3 Elteren, 2 Kanner)',
  statusExampleLoaded: 'Beispill gelueden (kann réckgängeg gemaach ginn).',
  grossNetUsHohLabel: 'Status Head of Household (US)',
  grossNetFrChildPartsLabel: 'Quotient familial — Kanner-Parts (0–6)',
  modelEsV1Option: 'Spuenien (es_v1 · Entworf)',
  modelNzV1Option: 'Neiséiland (nz_v1 · Entworf)',
  modelDkV1Option: 'Dänemark (dk_v1 · Entworf)',
  modelSeV1Option: 'Schweden (se_v1 · Entworf)',
  modelNoV1Option: 'Norwegen (no_v1 · Entworf)',
  modelFiV1Option: 'Finnland (fi_v1 · Entworf)',
  modelIsV1Option: 'Island (is_v1 · Entworf)',
  benefitLabelEsInfancia: 'Complemento de Ayuda para la Infancia (ES)',
  benefitLabelNzFtc: 'Family Tax Credit (IRD NZ)',
  benefitLabelDkYdelse: 'Børne- og ungeydelse (DK)',
  benefitLabelSeBarnbidrag: 'Barnbidrag (SE)',
  benefitLabelNoBarnetrygd: 'Barnetrygd (NO)',
  benefitLabelFiLapsilisa: 'Lapsilisä (FI)',
  benefitLabelIsBarnabatur: 'Barnabætur (IS)',
  spousalSketchEs30: 'Skizz ES: 30 % (pensión compensatoria)',
  spousalSketchNz30: 'Skizz NZ: 30 % (spousal maintenance)',
  spousalSketchDk30: 'Skizz DK: 30 % (ægtefællebidrag)',
  spousalSketchSe30: 'Skizz SE: 30 % (underhåll till make)',
  spousalSketchNo30: 'Skizz NO: 30 % (ektefellebidrag)',
  spousalSketchFi30: 'Skizz FI: 30 % (puolison elatusapu)',
  spousalSketchIs30: 'Skizz IS: 30 % (makalífeyrir)',
  modelHrV1Option: 'Croatia (hr_v1 · draft)',
  modelBaV1Option: 'Bosnia & Herzegovina (ba_v1 · draft)',
  modelRsV1Option: 'Serbia (rs_v1 · draft)',
  modelMeV1Option: 'Montenegro (me_v1 · draft)',
  modelSiV1Option: 'Slovenia (si_v1 · draft)',
  benefitLabelHrDoplatak: 'Doplatak za djecu (HR)',
  benefitLabelBaDodatak: 'Dječiji dodatak (BA)',
  benefitLabelRsDodatak: 'Dečiji dodatak (RS)',
  benefitLabelMeDodatak: 'Dodatak za djecu (ME)',
  benefitLabelSiDodatak: 'Otroški dodatek (SI)',
  spousalSketchHr30: 'HR sketch: 30% of difference (uzdržavanje)',
  spousalSketchBa30: 'BA sketch: 30% of difference (izdržavanje)',
  spousalSketchRs30: 'RS sketch: 30% of difference (izdržavanje)',
  spousalSketchMe30: 'ME sketch: 30% of difference (izdržavanje)',
  spousalSketchSi30: 'SI sketch: 30% of difference (preživnina)',
  ageTransitionTitle: 'Nächst Altersstuf',
  ageTransitionAgeSuffix: 'Joer',
  ageTransitionFromPrefix: 'ab',
  countryHintPrefix: "Erkanntent Land (lokal):",
  countryHintSwitchButton: "Op {model} wiesselen",
  countryHintRecommendedGroup: "Recommandéiert (lokal)",
  incomeInputModeLabel: "Agab",
  incomeInputAnnual: "Joer",
  incomeInputMonthly: "Mount",
  netMonthlyLabel: "Nettoakommes / Mount",
  modelGroupDach: "DACH & Liechtenstein",
  modelGroupEurope: "Europa",
  modelGroupGlobal: "International",
  emptyStartHint: "Nach keen Akommes aginn — Wäerter lénks aginn oder e Beispill testen:",
  statusResetWithUndo: "Entworf zréckgesat.",
  shareFallbackLabel: "Link manuell kopéieren:",
  btnNativeShare: "Deelen…",
  nativeShareText: "ShareSketch — anonymiséiert Skizz (onverbindlech)",
  statusPresetSlotsFull: "All 10 lokal Entwërf si besat — läsch als éischt een fir en neit eidelt Formular.",
  tableSourceLinkLabel: "Rechegronntabell op GitHub kucken",
  statusUpdatedInOtherTab: "Entwërf goufen an engem aneren Tab aktualiséiert.",
  btnReloadStore: "Nei lueden",
};

const LEGAL_LB: LegalCatalog = {
    nonBindingDisclaimer:
      'Szenario-Entworf (onverbindlech) — keng Rechtsberodung, keng offiziell oder geriichtlech Berechnung.',
    modelScopeNote:
      'De Modell generic_v1 déngt just fir Proportiounen an UI/UX ze testen; Ënnerscheeder duerch Akommesënnerscheeder, Naturalënnerhalt, Transferleeschtungen oder nationalt Recht sinn an generic_v1 net ofgebilt.',
    legalScopeNote:
      'ShareSketch liwwert keng Rechts- oder Steierberodung (RDG DE / RAO AT / BGFA CH). All Wäerter, Hiweiser a Linke sinn onverbindlech Orientéierungshëllefen ouni Garantie.',
    privacyTitle: 'Dateschutz & technesch Grenzen (RGPD / revDSG)',
    privacyClientOnly:
      'All Berechnungen an Entwërf bleiwe lokal am Browser (IndexedDB / Aarbechtsspäicher). Keng Cookien, kee Tracking, keng Analytics, keng extern Lafzäit-Skripten.',
    privacyHostingNote:
      'Beim Luede vun der statescher Säit iwwer GitHub Pages verschafft den Hosting-Ubidder technesch üblech Server-Loggen (z. B. IP-Adress, Zäitstempel). Et gëllt no-referrer.',
    privacyFragmentCaveat:
      'Gedeelt Linken notzen den URL-Fragment (#s=...), deen technesch net un de Server geschéckt gëtt. Si bleiwen awer am Browser-Verlaf, a Messengeren, E-Mailen a Screenshots a kënnen net zeréckgezunn ginn.',
    privacyBirthDateNote:
      'Fir maximal Datespuerkärung gi Altersgrupp oder Gebuertsjoer (YYYY) duer. Mount/Dag (YYYY-MM / YYYY-MM-DD) ginn am Share-Link mat iwwerdroen.',
    privacyLlmRedaction:
      'ShareSketch luet selwer keng Dokumenter erop. Wann s de Prompt-Virlage mat engem externe KI-Déngscht benotz, schwäerz onbedéngt Klarnimm, Adressen, Steier-/Matriculenummeren an IBANen.',
    privacyFxNote:
      'Optionalen Wiesselkurs-Ofruff: Eréischt no explizitem Klick op „EZB-Dageskurs lueden“ freet de Browser den ëffentlechen EZB-Referenzkurs iwwer api.frankfurter.dev of (IP-Adress ouni Referrer; keng Akommes- oder Szenariodaten). Ouni Klick geschitt keen externen Ofruff.',
    jurisdictions: {
      generic: {
        label: 'Generesche Modell',
        originalTerm: 'generic_v1',
        note: 'Neutrale Proportiounsmodell ouni national Rechtsreegelen.',
        officialLinks: [],
      },
      AT: {
        label: 'Éisträich (ABGB / Prozentmethod)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Onverbindlech AT-Skizz (Prozentmethod, Regelbedarf, Luxusgrenze, keng Urechnung vun der Familljebäihëllef).',
        officialLinks: [
          {
            label: 'RIS: ABGB § 231',
            url: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=231',
          },
          {
            label: 'RIS: Ehegesetz',
            url: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001871',
          },
          {
            label: 'oesterreich.gv.at: Unterhalt',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Däitschland (Düsseldorfer Tabelle)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Onverbindlech DE-Skizz (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
        officialLinks: [
          {
            label: 'BMJ: BGB § 1601',
            url: 'https://www.gesetze-im-internet.de/bgb/__1601.html',
          },
          {
            label: 'BMJ: BGB § 1612b (Kindergeld)',
            url: 'https://www.gesetze-im-internet.de/bgb/__1612b.html',
          },
          {
            label: 'OLG Düsseldorf: Düsseldorfer Tabelle',
            url: 'https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/',
          },
        ],
      },
      CH: {
        label: 'Schwäiz (Zweestufeg Method)',
        originalTerm: 'Kindesunterhalt (Bar- & Betreuungsunterhalt)',
        note: 'Onverbindlech CH-Skizz (BGE 147 III 265, Familljenzoulagen, Manko-Schutz).',
        officialLinks: [
          {
            label: 'Fedlex: ZGB (SR 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/de',
          },
          {
            label: 'Fedlex: FamZG (SR 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/de',
          },
          {
            label: 'BSV: Familljenzoulagen',
            url: 'https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / Prozentmethod)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Onverbindlech LI-Skizz (§ 140 ABGB FL, Prozentmethod, Luxusgrenze, AHV-IV-FAK Familljenzoulagen).',
        officialLinks: [
          {
            label: 'gesetze.li: ABGB FL',
            url: 'https://www.gesetze.li/konso/1003.001',
          },
          {
            label: 'gesetze.li: EheG FL',
            url: 'https://www.gesetze.li/konso/1974.020',
          },
          {
            label: 'AHV-IV-FAK: Familljenzoulagen',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Lëtzebuerg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Onverbindlech LU-Skizz (proportional no Besoin a Leeschtungsfäegkeet, keng fest Tabell, CAE Allocation familiale).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Pension alimentaire',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belsch (Code civil BE / Method Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Onverbindlech BE-Skizz (proportional no Method Renard, lokalt Kindergeld Ostbelgien DG bei BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice: Code civil (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien: Kindergeld (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal: Familljenzoulagen',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italien (Codice Civile / Südtirol IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Onverbindlech IT-Skizz (keng fest Tabell, Assegno Unico INPS & lokalt Südtiroler Landeskindergeld bei IT-BZ).',
        officialLinks: [
          {
            label: 'Normattiva: Codice Civile',
            url: 'https://www.normattiva.it/',
          },
          {
            label: 'INPS: Assegno Unico',
            url: 'https://www.inps.it/',
          },
          {
            label: 'Provinz Bozen: Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'Frankräich (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Onverbindlech FR-Skizz (Table de référence, RSA socle, CAF ab 2 Kanner).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr: Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Holland (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Onverbindlech NL-Skizz (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irland (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Onverbindlech IE-Skizz (keng fest Tabell, proportional, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information: Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Onverbindlech MT-Skizz (keng fest Tabell, proportional, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Groussbritannien (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Onverbindlech UK-Skizz (CMS Basic / Basic Plus / Flat-rate, Plafong £156.000/Joer, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'USA (Income Shares / Bundesstaatenrecht)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Onverbindlech US-Skizz (Bundesstaatenrecht; Standard Income Shares; lokal US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Kanada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Onverbindlech CA-Skizz (CAD 14.400/Joer, s. 9 Set-off ab 40 %, s. 7 Käschten, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australien (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Onverbindlech AU-Skizz (8-Step Formula, Self-Support-Betrag, Care-% → Cost-% Kurv, FTB Part A).',
        officialLinks: [
          { label: 'Federal Register of Legislation', url: 'https://www.legislation.gov.au/' },
          { label: 'Services Australia: Child support', url: 'https://www.servicesaustralia.gov.au/child-support' },
          { label: 'Services Australia: FTB Part A', url: 'https://www.servicesaustralia.gov.au/family-tax-benefit' },
        ],
      },
      ES: {
        label: 'Spain (CGPJ Tablas orientadoras)',
        originalTerm: 'Tablas orientadoras CGPJ (ES)',
        note: 'Non-binding ES orientation (mínimo vital, IMV Complemento Infancia).',
        officialLinks: [
          { label: 'BOE (ES)', url: 'https://www.boe.es/' },
          { label: 'CGPJ: Tablas', url: 'https://www.poderjudicial.es/' },
          { label: 'Seguridad Social', url: 'https://www.seg-social.es/' },
        ],
      },
      NZ: {
        label: 'New Zealand (IRD Child Support Formula)',
        originalTerm: 'IRD Child Support Formula (NZ)',
        note: 'Non-binding NZ orientation (living allowance, care-% to cost-% curve, Family Tax Credit).',
        officialLinks: [
          { label: 'NZ Legislation', url: 'https://www.legislation.govt.nz/' },
          { label: 'IRD: Child support', url: 'https://www.ird.govt.nz/child-support' },
          { label: 'Work and Income', url: 'https://www.workandincome.govt.nz/' },
        ],
      },
      DK: {
        label: 'Denmark (Familieretshuset Børnebidrag)',
        originalTerm: 'Normalbidrag / Børnebidrag (DK)',
        note: 'Non-binding DK orientation (Normalbidrag + income tiers, Børne- og ungeydelse).',
        officialLinks: [
          { label: 'Retsinformation', url: 'https://www.retsinformation.dk/' },
          { label: 'Familieretshuset', url: 'https://familieretshuset.dk/' },
          { label: 'borger.dk', url: 'https://www.borger.dk/' },
        ],
      },
      SE: {
        label: 'Sweden (Försäkringskassan Underhållsbidrag)',
        originalTerm: 'Underhållsbidrag (SE)',
        note: 'Non-binding SE orientation (schablonbelopp, förbehållsbelopp, barnbidrag).',
        officialLinks: [
          { label: 'Riksdagen', url: 'https://www.riksdagen.se/' },
          { label: 'Försäkringskassan', url: 'https://www.forsakringskassan.se/' },
          { label: 'Domstol.se', url: 'https://www.domstol.se/' },
        ],
      },
      NO: {
        label: 'Norway (NAV Kostnadsmodellen)',
        originalTerm: 'Kostnadsmodellen (NO)',
        note: 'Non-binding NO orientation (bidragsevne floor, barnetrygd).',
        officialLinks: [
          { label: 'Lovdata', url: 'https://lovdata.no/' },
          { label: 'NAV: Barnebidrag', url: 'https://www.nav.no/barnebidrag' },
        ],
      },
      FI: {
        label: 'Finland (Elatusapu guidelines)',
        originalTerm: 'Elatusapu (FI)',
        note: 'Non-binding FI orientation (elatuskyky reserve, Kela lapsilisä).',
        officialLinks: [
          { label: 'Finlex', url: 'https://www.finlex.fi/' },
          { label: 'Oikeusministeriö', url: 'https://oikeusministerio.fi/' },
          { label: 'Kela: Lapsilisä', url: 'https://www.kela.fi/lapsilisa' },
        ],
      },
      IS: {
        label: 'Iceland (Meðlag / Sýslumaður)',
        originalTerm: 'Meðlag (IS)',
        note: 'Non-binding IS orientation (base meðlag + aukið meðlag, barnabætur).',
        officialLinks: [
          { label: 'Alþingi', url: 'https://www.althingi.is/' },
          { label: 'Ísland.is', url: 'https://island.is/' },
          { label: 'Tryggingastofnun', url: 'https://www.tr.is/' },
        ],
      },
      HR: { label: 'Croatia (Obiteljski zakon)', originalTerm: 'Obiteljski zakon (HR)', note: 'Non-binding HR orientation (17%/20%/22% of avg net wage, doplatak za djecu).', officialLinks: [{ label: 'Zakon.hr', url: 'https://www.zakon.hr/' }, { label: 'MROSP', url: 'https://mrosp.gov.hr/' }, { label: 'HZMO', url: 'https://www.mirovinsko.hr/' }] },
      BA: { label: 'Bosnia & Herzegovina (Porodični zakon)', originalTerm: 'Porodični zakon (BA)', note: 'Non-binding BA orientation (FBiH/RS/Brčko: 17%/20%/23%, 50% cap).', officialLinks: [{ label: 'FBiH Government', url: 'https://fbihvlada.gov.ba/' }, { label: 'RS Assembly', url: 'https://www.narodnaskupstinars.net/' }, { label: 'FMRSP', url: 'https://fmrsp.gov.ba/' }] },
      RS: { label: 'Serbia (Porodični zakon Art. 162)', originalTerm: 'Porodični zakon (RS)', note: 'Non-binding RS orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Paragraf.rs', url: 'https://www.paragraf.rs/' }, { label: 'MinRZS', url: 'https://www.minrzs.gov.rs/' }, { label: 'eUprava', url: 'https://euprava.gov.rs/' }] },
      ME: { label: 'Montenegro (Porodični zakon CG Art. 265)', originalTerm: 'Porodični zakon CG (ME)', note: 'Non-binding ME orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Skupština CG', url: 'https://www.skupstina.me/' }, { label: 'Gov.me', url: 'https://www.gov.me/' }] },
      SI: { label: 'Slovenia (Družinski zakonik)', originalTerm: 'Družinski zakonik (SI)', note: 'Non-binding SI proportional needs-and-resources orientation.', officialLinks: [{ label: 'PISRS', url: 'https://www.pisrs.si/' }, { label: 'Gov.si', url: 'https://www.gov.si/' }] },
    },
};

export const BUNDLE_LB: LocaleBundle = {
  ui: UI_LB,
  legal: LEGAL_LB,
  formatWarning: (warning, ctx) => {
    const eu = formatEuWarningGroup1(warning, ctx, "aussergewéinlech Käschte separat");
    if (eu !== null) return eu;
    const { str, child, parent, fmtParentList } = ctx;
  switch (warning.code) {
    case 'generic_non_binding':
      return 'Onverbindleche generesche Proportiounsmodell (generic_v1).';
    case 'at_stub_placeholder':
      return 'Onverbindlechen AT-Plazhaler; et si nach keng éisträichesch Reegelen aktiv.';
    case 'local_region_not_exported':
      return str('region')
        ? `Regioun ${str('region')} bleift strikt lokal a gëtt net a Share-Linken exportéiert.`
        : 'Déi lokal Regioun gëtt just lokal gespäichert an net a Share-Linken exportéiert.';
    case 'table_year_fallback':
      return `Fir ${str('year')} läit keng Tabell vir; ersatzweis gëtt ${str('tableYear')} benotzt.`;
    case 'age_bracket_coarse_mapping':
      return child
        ? `${child}: Altersgrupp graff op Stuf ${str('tier')} ofgebilt — fir exakt Astellung Gebuertsdatum aginn.`
        : warning.message;
    case 'age_tier_mid_year_transition':
      return child
        ? `${child}: Altersstufewiessel am Mount ${str('month')}/${str('year')} (mountsandeelweis gewiicht).`
        : warning.message;
    case 'multi_parent_national_fallback':
      return child ? `${child}: bei 3+ Elterendeeler geschitt e proportionalen Ausgläich.` : warning.message;
    case 'at_existenzminimum_warning':
      return parent
        ? `${parent}: Reschtakommes fält ënner den AT-Existenzminimum-Richtwäert (${str('floorMonthly')} €/Mount).`
        : warning.message;
    case 'at_familienbonus_plus_info':
      return `Steierhiweis (laut OGH ënnerhaltsneutral): Familienbonus Plus bis ${str('total')} €/Joer (${str('half')} €/Joer bei 50/50) ännert d’Alimentatioun net. Unterhaltsabsetzbetrag: ${str('uab1')} / ${str('uab2')} / ${str('uab3')} €/Mount.`;
    case 'at_anspannung_info':
      return str('triggered') === '1'
        ? `Hiweis Anspannung (${fmtParentList(str('parentIds'))}): bei 0 € oder ganz klengem Akommes ouni Grond kann e fiktivt Akommes ugesat ginn (§ 231 ABGB).`
        : 'Hiweis Anspannung (§ 231 ABGB): zumutbar Aarbechtsfäegkeet gëtt net automatesch simuléiert.';
    case 'at_sonderbedarf_info':
      return 'Hiweis Sonderbedarf: aussergewéinlech Käschten (Zännspang, Brëll, Nohëllef) gi separat opgedeelt.';
    case 'at_adult_self_support_info':
      return 'Hiweis Volljäregkeet (18+): Ënnerhalt besteet just bis zur Selbsterhaltungsfäegkeet.';
    case 'de_above_table_cap':
      return child
        ? `${child}: Akommes läit iwwer Grupp 15 vun der Düsseldorfer Tabelle (op Grupp 15 gedeckelt).`
        : warning.message;
    case 'de_bedarfskontrollbetrag_stepdown':
      return child
        ? `${child}: Bedarfskontrollbetrag huet gegraff — vu Grupp ${str('fromGroup')} op Grupp ${str('toGroup')} gesat.`
        : warning.message;
    case 'de_mangelfall_scaling':
      return parent
        ? `${parent}: Mangelfall — Montanten op ${str('pct')} % gekierzt fir de Selbstbehalt (${str('sbMonthly')} €/Mount) ze schützen.`
        : warning.message;
    case 'de_spousal_selbstbehalt_info':
      return `Skizz Ehegattenunterhalt beréiert de Selbstbehalt (${str('sbMonthly')} €/Mount).`;
    case 'de_anspannung_info':
      return str('triggered') === '1'
        ? `Hiweis Erwerbsobliegenheit (${fmtParentList(str('parentIds'))}): gesteigert Flicht bei mannerjärege Kanner (§ 1603(2) BGB).`
        : 'Hiweis Erwerbsobliegenheit (§ 1603(2) BGB): net automatesch simuléiert.';
    case 'de_sonderbedarf_info':
      return 'Hiweis Méi-/Sonderbedarf: aussergewéinlech Käschte gi separat opgedeelt.';
    case 'ch_default_living_costs_used':
      return `Geschaten Wunn-/Krankekeessekäschte benotzt (${str('defaultMonthly')} CHF/Mount pro Erwuessenen).`;
    case 'ch_high_surplus_info':
      return child ? `${child}: Kanner-Iwwerschoss läit iwwer ${str('threshold')} CHF/Mount.` : warning.message;
    case 'ch_manko_detected':
      return child
        ? `${child}: Manko — Existenzminimum geschützt (Bar ${str('barShortfall')} CHF/Mount, Betreiung ${str('betreuungShortfall')} CHF/Mount).`
        : warning.message;
    case 'ch_cantonal_allowance_local':
      return `Kantonal Familljenzoulagen (${str('region')}) lokal ugewandt; gedeelt Linken ouni Regioun notzen de Bundesminimum.`;
    case 'ch_anspannung_schulstufen_info':
      return str('triggered') === '1'
        ? `Hiweis hypothetescht Akommes (Schoulstufemodell, jéngst Kand ~${str('youngestAge')} J. → ${str('expectedPct')} %): bei Manko gepréift.`
        : `Hiweis hypothetescht Akommes (Schoulstufemodell, jéngst Kand ~${str('youngestAge')} J. → ${str('expectedPct')} %): net automatesch simuléiert.`;
    case 'ch_sonderbedarf_info':
      return 'Hiweis aussergewéinlech Kannerkäschten (Art. 286 Abs. 3 ZGB): gi separat opgedeelt.';
    case 'at_fabo_maintenance_neutral':
      return 'Familienbonus Plus erhéicht just de Kontonetto a gëtt beim Ënnerhalt net ugerechent (OGH).';
    case 'at_combined_sv_differenz':
      return 'Bei ASVG+SVS kann eng Differenzvorschreibung (gedeckt duerch HBGL) gräifen.';
    case 'benefit_progression_hint':
      return 'Lounnersatzleeschtunge kënnen e Progressiounsvirbehalt ausléisen.';
    case 'de_tax_class_orientation':
      return `Steierklass ${str('taxClass')} déngt just als Orientéierung; moossgeblech ass d’Joresveranlagung.`;
    case 'ch_tax_estimate_hint':
      return `Indikativen Steiersaz (${str('ratePct')} %) benotzt. Fir méi Genauegkeet eegene Gemengesaz aginn.`;
    case 'gross_net_fx_applied': {
      const curs = str('currencies');
      return curs && curs !== 'CHF'
        ? `Gemëschte Währungen (${curs}) goufen an ${str('currency')} ëmgerechent.`
        : `Gemëschte Währungen goufe mat 1 CHF = ${str('fxRate')} EUR an ${str('currency')} ëmgerechent.`;
    }
    case 'at_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (AT): 33 % (Alengverdénger) resp. 40 % minus Eegenakommes.';
    case 'de_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (DE): 45 % (erwerbstäteg) resp. 50 % (net erwerbstäteg) vun der Differenz no Kanneralimentatioun.';
    case 'ch_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (CH, zweestufeg): deckt als éischt den Existenzminimum an deelt den Iwwerschoss 50/50.';
    case 'ch_spousal_manko_info':
      return `Manko beim Ehegattenunterhalt (${parent}): den Existenzminimum bleift geschützt.`;
    case 'li_luxusgrenze_cap':
      return child ? `${child}: Montant bei der Liechtensteiner Luxusgrenze gedeckelt.` : warning.message;
    case 'li_wechselmodell_info':
      return child ? `${child}: gedeelte Betreiung (FL) proportional ausgeglach.` : warning.message;
    case 'li_existenzminimum_warning':
      return parent
        ? `${parent}: Reschtakommes fält ënner den FL-Existenzminimum-Richtwäert (${str('floorMonthly')} CHF/Mount).`
        : warning.message;
    case 'li_anspannung_info':
      return str('triggered') === '1'
        ? `Hiweis Anspannung FL (${fmtParentList(str('parentIds'))}): laut § 140 ABGB FL kann e fiktivt Akommes ugesat ginn.`
        : 'Hiweis Anspannung FL (§ 140 ABGB FL): net automatesch simuléiert.';
    case 'li_sonderbedarf_info':
      return 'Hiweis Sonderbedarf (FL): gi separat opgedeelt.';
    case 'li_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (LI): 33 % resp. 40 % minus Eegenakommes.';
    case 'lu_case_by_case_info':
      return 'Hiweis Lëtzebuerg: et gëtt keng fest Tabell — d’Wäerter sinn eng onverbindlech proportional Skizz (Code civil LU).';
    case 'lu_subsistence_warning':
      return parent
        ? `${parent}: Montant op ${str('pct')} % begrenzt fir den Orientéierungs-Selbstbehalt (${str('floorMonthly')} €/Mount) ze schützen.`
        : warning.message;
    case 'lu_sonderbedarf_info':
      return 'Hiweis frais extraordinaires (LU): aussergewéinlech Käschte gi separat opgedeelt.';
    case 'lu_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (LU): 33 % vun der Akommesdifferenz no Kanneralimentatioun.';
    case 'be_renard_info':
      return 'Hiweis Belsch: keng verbindlech Tabell — onverbindlech Art.-203-CC-/Method-Renard-Skizz.';
    case 'be_subsistence_warning':
      return parent
        ? `${parent}: Montant op ${str('pct')} % begrenzt fir den Orientéierungs-Selbstbehalt (${str('floorMonthly')} €/Mount) ze schützen.`
        : warning.message;
    case 'be_regional_allowance_local':
      return `Ostbelgien-Kindergeld (DG, ${str('region')}) lokal ugewandt; gedeelt Linken ouni Regioun notzen de nationale Basisbetrag.`;
    case 'be_sonderbedarf_info':
      return 'Hiweis frais extraordinaires (BE, Art. 203bis CC): gi separat opgedeelt.';
    case 'be_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (BE, Art. 301 CC): 33 % vun der Differenz no Kanneralimentatioun, gedeckelt bei 1/3 vum Netto.';
    case 'it_case_by_case_info':
      return 'Hiweis Italien: keng gesetzlech Tabell — onverbindlech Art.-337-ter-CC-Skizz.';
    case 'it_subsistence_warning':
      return parent
        ? `${parent}: Montant op ${str('pct')} % begrenzt fir den Orientéierungs-Selbstbehalt (${str('floorMonthly')} €/Mount) ze schützen.`
        : warning.message;
    case 'it_bz_regional_allowance_local':
      return `Südtiroler Landeskindergeld (${str('region')}, +70 €/Mount) lokal ugewandt; gedeelt Linke weisen just den nationalen Assegno Unico.`;
    case 'it_sonderbedarf_info':
      return 'Hiweis spese straordinarie (IT): aussergewéinlech Käschte gi separat opgedeelt.';
    case 'it_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (IT): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'fr_table_reference_info':
      return 'Hiweis Frankräich: orientéiert un der onverbindlecher Table de référence (iwwer RSA socle).';
    case 'fr_caf_from_two_children_info':
      return 'Hiweis CAF: regulär Allocations familiales starten a Frankräich réischt ab dem 2. Kand (0 € bei 1 Kand).';
    case 'fr_subsistence_warning':
      return parent
        ? `${parent}: Montant op ${str('pct')} % begrenzt fir den RSA socle (${str('floorMonthly')} €/Mount) ze schützen.`
        : warning.message;
    case 'fr_sonderbedarf_info':
      return 'Hiweis frais exceptionnels (FR): aussergewéinlech Käschte gi separat opgedeelt.';
    case 'fr_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (FR): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'nl_tremanormen_info':
      return 'Hiweis Holland: onverbindlech Tremanormen-Skizz (behoefte, draagkracht, zorgkorting).';
    case 'nl_draagkracht_shortfall':
      return child
        ? `${child}: gemeinsam draagkracht deckt ${str('pct')} % vum Besoin.`
        : warning.message;
    case 'nl_sonderbedarf_info':
      return 'Hiweis buitengewone kosten (NL): gi separat opgedeelt.';
    case 'nl_spousal_sketch_info':
      return 'Skizz Partneralimentatie (NL): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'ie_case_by_case_info':
      return 'Hiweis Irland: keng gesetzlech Tabell — onverbindlech proportional Skizz.';
    case 'ie_subsistence_warning':
      return parent
        ? `${parent}: Montant op ${str('pct')} % begrenzt fir den Orientéierungs-Selbstbehalt (${str('floorMonthly')} €/Mount) ze schützen.`
        : warning.message;
    case 'ie_sonderbedarf_info':
      return 'Hiweis Sonderbedarf (IE): gi separat opgedeelt.';
    case 'ie_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (IE): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'mt_case_by_case_info':
      return 'Hiweis Malta: keng gesetzlech Tabell — onverbindlech proportional Skizz (Civil Code MT).';
    case 'mt_subsistence_warning':
      return parent
        ? `${parent}: Montant op ${str('pct')} % begrenzt fir den Orientéierungs-Selbstbehalt (${str('floorMonthly')} €/Mount) ze schützen.`
        : warning.message;
    case 'mt_sonderbedarf_info':
      return 'Hiweis Sonderbedarf (MT): gi separat opgedeelt.';
    case 'mt_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (MT): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'uk_cms_info':
      return 'Hiweis UK: orientéiert un der CMS-Formel (Basic/Basic Plus; Plafong £156.000/Joer; CMS rechent formell mam Brutto).';
    case 'uk_cms_cap_info':
      return 'Hiweis CMS-Plafong: Akommes iwwer £156.000/Joer (£3.000/Woch).';
    case 'uk_sonderbedarf_info':
      return 'Hiweis Sonderbedarf (UK): Schoulkäschten an aussergewéinlech Käschte sinn net am CMS-Saz.';
    case 'uk_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (UK): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'us_state_law_info':
      return 'Hiweis USA: Bundesstaatenrecht — Standard ass eng allgemeng Income-Shares-Skizz (lokal Regioun z. B. US-TX, US-NY, US-CA).';
    case 'us_state_guideline_local':
      return `US-Bundesstaatsrichtlinn (${str('region')}) lokal ugewandt; gedeelt Linken notzen d’allgemeng US-Skizz.`;
    case 'us_subsistence_warning':
      return parent
        ? `${parent}: Montant op ${str('pct')} % begrenzt fir d’Self-Support-Reserve ($${str('floorMonthly')}/Mount) ze schützen.`
        : warning.message;
    case 'us_sonderbedarf_info':
      return 'Hiweis add-on expenses (US): medezinesch a Schoulkäschte gi separat opgedeelt.';
    case 'us_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (US / alimony): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'ca_guidelines_info':
      return 'Hiweis Kanada: Orientéierung un de Federal Child Support Guidelines (CAD 14.400/Joer, s. 9 Set-off ab 40 %).';
    case 'ca_subsistence_warning':
      return 'Hiweis Kanada: een Akommes läit ënner CAD 14.400/Joer.';
    case 'ca_sonderbedarf_info':
      return 'Hiweis s. 7 Käschten (CA): aussergewéinlech Käschte gi proportional gedeelt.';
    case 'ca_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (CA / SSAG): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'au_services_australia_info':
      return 'Hiweis Australien: Orientéierung un der 8-Step Formula vu Services Australia.';
    case 'au_self_support_warning':
      return 'Hiweis Australien: een Akommes läit ënner dem Self-Support-Betrag.';
    case 'au_sonderbedarf_info':
      return 'Hiweis extra Käschten (AU): Schoulkäschten a speziell Käschte gi separat gereegelt.';
    case 'au_spousal_sketch_info':
      return 'Skizz Ehegattenunterhalt (AU): 30 % vun der Differenz no Kanneralimentatioun.';
    case 'uk_gn_orientation_hint':
      return 'UK PAYE/NI-Orientéierung (England/Wales/NI; Schottland wäicht of).';
    case 'us_gn_state_tax_hint':
      return 'Nëmmen US-Bundessteier (IRS) + FICA (Bundesstaatssteieren net abegraff).';
    case 'fr_gn_quotient_hint':
      return `FR-Orientéierung: quotient familial (${ctx.str('parts')} Parts) an ongeféier ~22 % / ~30 % Cotisatiounen.`;
    case 'nl_gn_korting_hint':
      return 'NL Box 1-Orientéierung inkl. heffingskortingen a Selbstännegen-Ofzich.';
    case 'ca_gn_provincial_hint':
      return 'Nëmmen kanadesch Bundessteier (CRA) + CPP/EI (Provinzsteieren net abegraff).';
    case 'au_gn_orientation_hint':
      return 'ATO-Steier + LITO + 2 % Medicare Levy (ouni Superannuation a HELP).';
    case 'es_cgpj_info':
      return 'Spain note: Non-binding CGPJ Tablas orientadoras orientation.';
    case 'es_subsistence_warning':
      return 'Spain note: Income at or below the mínimo vital floor.';
    case 'es_sonderbedarf_info':
      return 'Extraordinary expenses note (ES): Gastos extraordinarios split separately.';
    case 'es_spousal_sketch_info':
      return 'ES spousal support sketch: 30% of post-child difference.';
    case 'nz_ird_info':
      return 'New Zealand note: IRD Child Support Formula orientation.';
    case 'nz_living_allowance_warning':
      return 'New Zealand note: Income at or below the living allowance.';
    case 'nz_sonderbedarf_info':
      return 'Special expenses note (NZ): Handled outside the IRD base formula.';
    case 'nz_spousal_sketch_info':
      return 'NZ spousal maintenance sketch: 30% of post-child difference.';
    case 'dk_familieretshuset_info':
      return 'Denmark note: Familieretshuset Normalbidrag orientation (7/7 = 0 DKK).';
    case 'dk_subsistence_warning':
      return 'Denmark note: Income at or below subsistence orientation.';
    case 'dk_sonderbedarf_info':
      return 'Special expenses note (DK): Separate applications for extras.';
    case 'dk_spousal_sketch_info':
      return 'DK ægtefællebidrag sketch: 30% of post-child difference.';
    case 'se_forsakringskassan_info':
      return 'Sweden note: Försäkringskassan schablonbelopp orientation.';
    case 'se_subsistence_warning':
      return 'Sweden note: Income at or below förbehållsbelopp.';
    case 'se_sonderbedarf_info':
      return 'Special expenses note (SE): Särskilda kostnader split separately.';
    case 'se_spousal_sketch_info':
      return 'SE spousal support sketch: 30% of post-child difference.';
    case 'no_nav_info':
      return 'Norway note: NAV Kostnadsmodellen orientation.';
    case 'no_subsistence_warning':
      return 'Norway note: Income at or below bidragsevne floor.';
    case 'no_sonderbedarf_info':
      return 'Special expenses note (NO): Handled separately via særtilskudd.';
    case 'no_spousal_sketch_info':
      return 'NO ektefellebidrag sketch: 30% of post-child difference.';
    case 'fi_elatusapu_info':
      return 'Finland note: Ministry of Justice elatusapu guidelines orientation.';
    case 'fi_subsistence_warning':
      return 'Finland note: Income at or below elatuskyky reserve.';
    case 'fi_sonderbedarf_info':
      return 'Special expenses note (FI): Handled separately in elatussopimus.';
    case 'fi_spousal_sketch_info':
      return 'FI puolison elatusapu sketch: 30% of post-child difference.';
    case 'is_medlag_info':
      return 'Iceland note: Base meðlag plus income-tiered sketch.';
    case 'is_subsistence_warning':
      return 'Iceland note: Income at or below subsistence floor.';
    case 'is_sonderbedarf_info':
      return 'Special expenses note (IS): Sérstakt framlag handled separately.';
    case 'is_spousal_sketch_info':
      return 'IS makalífeyrir sketch: 30% of post-child difference.';
    case 'hr_obiteljski_info':
      return 'Croatia note: Obiteljski zakon minimal amounts orientation (17%/20%/22%).';
    case 'hr_subsistence_warning':
      return 'Croatia note: Income at or below HR subsistence floor.';
    case 'hr_sonderbedarf_info':
      return 'Special expenses note (HR): Handled separately from statutory minimum.';
    case 'hr_spousal_sketch_info':
      return 'HR spousal support sketch: 30% of post-child difference.';
    case 'ba_porodicni_info':
      return 'Bosnia & Herzegovina note: Porodični zakon orientation (50% cap).';
    case 'ba_subsistence_warning':
      return 'Bosnia & Herzegovina note: Income at or below BA subsistence floor.';
    case 'ba_sonderbedarf_info':
      return 'Special expenses note (BA): Determined separately.';
    case 'ba_spousal_sketch_info':
      return 'BA spousal support sketch: 30% of post-child difference.';
    case 'rs_porodicni_info':
      return 'Serbia note: Porodični zakon Art. 162 orientation (50% cap).';
    case 'rs_subsistence_warning':
      return 'Serbia note: Income at or below RS subsistence reserve.';
    case 'rs_sonderbedarf_info':
      return 'Special expenses note (RS): Decided separately.';
    case 'rs_spousal_sketch_info':
      return 'RS spousal support sketch: 30% of post-child difference.';
    case 'me_porodicni_info':
      return 'Montenegro note: Porodični zakon CG Art. 265 orientation (50% cap).';
    case 'me_subsistence_warning':
      return 'Montenegro note: Income at or below ME subsistence reserve.';
    case 'me_sonderbedarf_info':
      return 'Special expenses note (ME): Handled separately.';
    case 'me_spousal_sketch_info':
      return 'ME spousal support sketch: 30% of post-child difference.';
    case 'si_druzinski_info':
      return 'Slovenia note: Družinski zakonik proportional sketch.';
    case 'si_subsistence_warning':
      return 'Slovenia note: Income at or below SI subsistence floor.';
    case 'si_sonderbedarf_info':
      return 'Special expenses note (SI): Split separately.';
    case 'si_spousal_sketch_info':
      return 'SI preživnina za zakonca sketch: 30% of post-child difference.';
    case 'es_gn_irpf_hint':
      return 'ES: IRPF + Seguridad Social / autónomo (orientation).';
    case 'dk_gn_municipal_hint':
      return 'DK: 8 % AM-bidrag + kommuneskat (~37,2 %) + topskat (15 %).';
    case 'se_gn_municipal_hint':
      return 'SE: kommunalskatt (~32,4 %) + state tax (20 %) + jobbskatteavdrag.';
    case 'no_gn_orientation_hint':
      return 'NO: trygdeavgift + minstefradrag + 22 % + trinnskatt.';
    case 'fi_gn_municipal_hint':
      return 'FI: pension/UI (~7,95 %) + municipal (~7,5 %) + state tax + työtulovähennys.';
    case 'be_gn_municipal_hint':
      return 'BE: RSZ/ONSS (13,07 % / ~20,5 %) + IRPP + ~7 % taxe communale.';
    case 'it_gn_irpef_hint':
      return 'IT: INPS (9,19 % / ~24 %) + IRPEF (23/35/43 %) + ~2 % addizionali.';
    case 'lu_gn_class1_hint':
      return 'LU: Classe 1 (0–42 %) + 7 % solidarité + cotisations sociales.';
    case 'li_gn_orientation_hint':
      return 'LI: AHV/IV/FAK/ALV (~5,35 %) + BVG (~5 %) + Erwerbssteuer.';
    case 'ie_gn_paye_usc_hint':
      return 'IE: PAYE (20/40 %) + credits (4 000 €) + PRSI + USC.';
    case 'nz_gn_paye_acc_hint':
      return 'NZ: PAYE (10,5–39 %) + ACC Earners’ Levy.';
    case 'mt_gn_orientation_hint':
      return 'MT: Income Tax (0–35 %) + SSC Class 1/2.';
    case 'is_gn_orientation_hint':
      return 'IS: Pension (4/12 %) + Tekjuskattur/Útsvar.';
    case 'hr_gn_orientation_hint':
      return 'HR: MIO (20 %) + Porez (20/30 %).';
    case 'ba_gn_orientation_hint':
      return 'BA: FBiH (31 %) + Porez (10 %).';
    case 'rs_gn_orientation_hint':
      return 'RS: Doprinosi (19,9 %) + Porez (10 %).';
    case 'me_gn_orientation_hint':
      return 'ME: Evropa sad 2.0 — PIO (10 %) + 0/9/15 %.';
    case 'si_gn_orientation_hint':
      return 'SI: Prispevki (22,1 %) + Dohodnina (16–50 %).';
    default:
      return warning.message;
  }
  },
  renderPrompt: (id, targetParentId) => {
    const safeParent = /^parent_[a-f]$/.test(targetParentId) ? targetParentId : 'parent_a';
    const { schemaIncome, schemaDivorce, schemaCare, schemaFull, schemaGrossNet } = getGroup1PromptSchemas(safeParent);
  switch (id) {
    case 'income_doc':
      return [
        'Du bereeds anonymiséiert JSON-Date fir de Szenario-Rechner "ShareSketch" vir.',
        'Analyséier de bäigefüügte Akommesnoweis (Steierbescheed, Lounziedel, Joresofrechnung).',
        '',
        'STRIKT DATESCHUTZ-REEGELEN:',
        '- Iwwerhuel KENG Klarnimm, Adressen, Steier-/Matriculenummeren, Patronen, IBANen oder Aktenzeechen.',
        '- Füg KENG Felder "lang" oder "region" derbäi.',
        '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
        '',
        'OPGAB:',
        `- Ermëttel d’Betrachtungsjoer ("year") an den nohaltege Netto-Joresbetrag ("netAnnual" >= 0 als ganz Zuel) fir "${safeParent}".`,
        '',
        'ERWAARTE JSON-FORMAT (Deel-Import):',
        ...schemaIncome,
      ].join('\n');
    case 'divorce_agreement':
      return [
        'Du bereeds anonymiséiert JSON-Date fir de Szenario-Rechner "ShareSketch" vir.',
        'Analyséier d’Scheedungsurkunde oder d’Vereinbarung.',
        '',
        'STRIKT DATESCHUTZ-REEGELEN:',
        '- Ersetz all Persounen duerch Pseudonymmen: "parent_a", "parent_b", "parent_c" ... an "child_1", "child_2" ...',
        '- KENG Klarnimm, Adressen, Aktenzeechen, IBANen oder Identifikatiounsnummeren.',
        '- Gebuertsdate sou spuersam wéi méiglech: léiwer "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") oder "YYYY".',
        '- Füg KENG Felder "lang" oder "region" derbäi.',
        '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
        '',
        'ERWAARTE JSON-FORMAT (Deel-Import):',
        ...schemaDivorce,
      ].join('\n');
    case 'care_calendar':
      return [
        'Du bereeds anonymiséiert JSON-Date fir de Rechner "ShareSketch" vir.',
        'Rechne de Betreiungskalenner an Anteiler ëm (Zomm = 1.0, op 4 Kommastelle gerënnt).',
        '',
        'STRIKT DATESCHUTZ-REEGELEN:',
        '- Keng Klarnimm, Uertschaften, Schoulen oder privat Detailer.',
        '- Just "parent_a", "parent_b" (evtl. "parent_c") an "child_1", "child_2" ...',
        '- Füg KENG Felder "lang" oder "region" derbäi.',
        '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
        '',
        'ERWAARTE JSON-FORMAT (Deel-Import, 2 Elteren):',
        ...schemaCare,
      ].join('\n');
    case 'full_scenario':
      return [
        'Du erstellst e kompletten, anonymiséierten Szenario-JSON fir "ShareSketch" (Schema v: 2).',
        '',
        'STRIKT DATESCHUTZ-REEGELEN:',
        '- KENG Klarnimm, Adressen, Steier-/Matriculenummeren, IBANen oder Aktenzeechen.',
        '- KENG Felder "lang", "region" oder "label".',
        '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
        '',
        'ERWAARTE JSON-FORMAT:',
        ...schemaFull,
      ].join('\n');
    case 'gross_net_private':
      return [
        'Du erstellst e STRIKT LOKALE private JSON fir de Brutto→Netto-Rechner an "ShareSketch".',
        'Analyséier de bäigefüügte Lounziedel, Steierbescheed oder d’Einnahmen-Ausgaben-Rechnung.',
        '',
        'STRIKT DATESCHUTZ-REEGELEN:',
        '- KENG Klarnimm, Adressen, Steier-/Matriculenummeren, IBANen oder Patronen.',
        '- Füg KENG Felder "lang" oder "region" derbäi.',
        '- Dës Datei ass localOnly a gëtt ni gedeelt.',
        '- Gëff AUSSCHLIESSLECH gültege JSON ouni Begleettext aus.',
        '',
        'ERWAARTE JSON-FORMAT (Brutto→Netto privat):',
        ...schemaGrossNet,
      ].join('\n');
  }
  },
};
