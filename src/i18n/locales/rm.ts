import type { LegalCatalog } from '../coreLegalCatalog';
import { formatEuWarningGroup1, getGroup1PromptSchemas, type LocaleBundle } from './bundleTypes';
import type { UiCatalog } from '../uiCatalog';

export const UI_RM: UiCatalog = {
  appTitle: 'ShareSketch',
  appSubtitle: 'Calculatur da scenaris e cumpensaziun (local e pseudonimisà)',
  modelBadge: 'Model: generic_v1',
  languageLabel: 'Lingua',
  resetButton: 'Redefinir',
  storageBadgeIndexedDb: 'Memorisà localmain (IndexedDB)',
  storageBadgeMemory: 'Mo memoria da lavur (fallback)',
  sectionInputs: 'Endataziuns (onn da referenza)',
  sectionResult: 'Cumpensaziun e direcziun',
  yearLabel: 'Onn da referenza',
  ageBracketLabel: 'Gruppa da vegliadetgna (opziunal)',
  ageBracketNone: 'Nagina indicaziun',
  parentALabel: 'Genitur A (parent_a)',
  parentBLabel: 'Genitur B (parent_b)',
  netAnnualLabel: 'Entrada netta annuala totala',
  pctLabel: 'Procent per l’uffant (%)',
  contributionPreview: 'Contribuziun calculada',
  careShareLabel: 'Repartiziun da tgira (total 100 %)',
  careSharePresets: 'Preselecziuns',
  careShareFieldA: 'parent_a (part / %)',
  careShareFieldB: 'parent_b (part / %)',
  countrySectionTitle: 'Pajais, regiun & midada',
  countrySectionHint: 'Definescha la valuta, indicaziuns regiunalas localas ed eventualas midadas da pajais.',
  primaryCountryLabel: 'Pajais (ISO-2)',
  midYearSwitchToggle: 'Midada da pajais durant l’onn (opziunal, cp)',
  period1Label: 'Perioda 1',
  period2Label: 'Perioda 2',
  fromMonthLabel: 'Da (OOOO-MM)',
  toMonthLabel: 'Fin (OOOO-MM)',
  regionLocalLabel: 'Regiun (p. ex. CH-ZH, CH-GR)',
  regionLocalBadge: 'Mo local',
  regionLocalPlaceholder: 'CH-ZH',
  flowTitle: 'Direcziun',
  flowBalanced: 'Equilibrà',
  flowAToB: 'parent_a → parent_b',
  flowBToA: 'parent_b → parent_a',
  annualAmountLabel: 'Cumpensaziun annuala totala',
  monthlyToggleLabel: 'Mussar valur mensila (÷ 12) sco orientaziun',
  monthlySecondaryLabel: 'Orientaziun mensila (÷ 12, betg lianta)',
  breakdownTitle: 'Detagl dal calcul (generic_v1)',
  breakdownContributionA: 'Contribuziun parent_a',
  breakdownContributionB: 'Contribuziun parent_b',
  breakdownTotalDemand: 'Basegn total (contributionA + contributionB)',
  breakdownExpectedA: 'Spittà tenor tgira (parent_a)',
  breakdownExpectedB: 'Spittà tenor tgira (parent_b)',
  breakdownDeltaA: 'deltaA (contributionA − expectedByCareA)',
  deltaFormulaNote: 'Positiv: parent_a paja a parent_b · Negativ: parent_b paja a parent_a',
  shareBarTitle: 'Cundivider & export',
  btnExportJson: 'Exportar JSON',
  btnImportJson: 'Importar JSON',
  btnCopyUrl: 'Copiar link URL',
  btnShowQr: 'Mussar code QR',
  statusUrlCopied: 'Link da cundivisiun copià.',
  statusUrlCompacted: 'Link copià (cp scursanì per la limita da 2500 caracters).',
  statusUrlTooLong: 'L’URL surpassa 2500 caracters — exportai sco JSON.',
  statusJsonExported: 'Scenari JSON exportà (senza lang/region).',
  statusJsonImported: 'Scenari JSON chargià cun success.',
  statusLoadedFromHash: 'Scenari chargià dal fragment URL.',
  statusHashInvalid: 'Fragment URL nunvalid.',
  statusMemoryFallback: 'IndexedDB è bloccà — datas mo en la memoria temporara.',
  statusClipboardError: 'Betg pussaivel da copiar. Copiai il link or dal dialog QR.',
  qrModalTitle: 'Cundivider code QR',
  qrModalSubtitle: 'Medema URL sco «Copiar link URL» (correcziun L).',
  qrCharCount: 'Lunghezza',
  qrCompactedNotice: 'Remartga: midadas da pajais (cp) èn vegnidas scursanidas per la limita da 2500 caracters.',
  qrTooLongTitle: 'URL memia lunga per QR',
  qrTooLongBody: 'Il scenari surpassa 2500 caracters. Utilisai l’export JSON.',
  qrFallbackExportJson: 'Exportar sco JSON',
  qrClose: 'Serrar',
  importModalTitle: 'Importar JSON',
  importModalSubtitle: 'Validaziun stricta (v: 1, v: 2 u partial: true; senza lang/region/nums).',
  importFileLabel: 'Tscherner datoteca JSON',
  importPasteLabel: 'U encollar directamain JSON',
  importPastePlaceholder: '{"v":1,"modelId":"generic_v1",...}',
  importSubmit: 'Validar & chargiar',
  importCancel: 'Interrumper',
  importErrorPrefix: 'Import refusà:',
  jurisdictionLabel: 'Context',
  originalTermLabel: 'Term original',
  localRegionBadgePrefix: 'Regiun (mo local)',
  backupSectionLabel: 'Backup local (mo local — betg en #s= / QR)',
  btnExportBackup: 'Backup store (JSON)',
  btnImportBackup: 'Chargiar backup',
  statusBackupExported: 'Backup local (JSON) exportà (betg per #s=/QR).',
  statusBackupImported: 'Backup local chargià.',
  statusBackupInvalid: 'Backup local nunvalid.',
  privacyFootNote: 'Client-only · Nagins nums reals, nagina transmissiun al server · La lingua na vegn betg cundividida.',
  calcTitle: 'Calculatur',
  calcPlaceholder: 'p. ex. (48000 * 0,2) - (16800 * 0,57)',
  calcEvalLabel: 'Calcular',
  calcClearLabel: 'Stizzar',
  calcFormulaToggle: 'Inserir formula dal resultat',
  calcError: 'Expressiun nunvalida u divisiun tras 0.',
  directToChildToggle: 'Pajament direct a child_1 (p. ex. 18+ / agen chasada)',
  directToChildHint: 'Tuts geniturs pajan directamain a child_1 — la repartiziun da tgira è inactiva.',
  directToChildSummary: 'Pajament direct a child_1',
  directToChildTotalLabel: 'Total annual pajà a child_1',
  childFlowBadge: 'Mantegniment uffant',
  spousalSectionTitle: 'Mantegniment conjugal (opziunal)',
  spousalActiveBadge: 'Activ',
  spousalEnableToggle: 'Includer mantegniment conjugal sco posta separada',
  spousalModeLabel: 'Metoda da calcul',
  spousalModeManual: 'Import annual fix',
  spousalModeDiffPct: 'Differenza d’entrada (%)',
  spousalManualAmountLabel: 'Import annual',
  spousalManualPayerLabel: 'Direcziun dal pajament',
  spousalDiffPctLabel: 'Part da la differenza netta suenter mantegniment uffant (%)',
  spousalDisclaimerNote: 'Sboz betg liant — las reglas varian ferm tenor pajais.',
  spousalFlowTitle: 'Mantegniment conjugal (separà)',
  spousalBaseA: 'Basa suenter mantegniment uffant (parent_a)',
  spousalBaseB: 'Basa suenter mantegniment uffant (parent_b)',
  netSummaryTitle: 'Total informativ (parent_a ↔ parent_b)',
  netSummaryNote: 'Mo informativ — mantegniment d’uffants e conjugal restan separads.',
  btnAddChild: '+ Agiuntar uffant',
  btnRemoveChild: 'Allontanar uffant',
  totalContributionPreview: 'Summa tuts uffants',
  perChildBreakdownTitle: 'Survista per uffant',
  betweenParentsSummaryTitle: 'Cumpensaziun tranter geniturs (parent_a ↔ parent_b)',
  childCountBadge: 'Uffants',
  slotsTitle: 'Variantas',
  slotDefaultPrefix: 'Varianta',
  slotLabelPlaceholder: 'Designaziun (local, p. ex. Varianta A)',
  slotLabelAria: 'Designaziun locala',
  btnDuplicateSlot: '+ Duplitgar',
  btnDeleteSlot: 'Stizzar varianta',
  btnCompareSlots: 'Cumparegliar',
  compareTitle: 'Cumparegliaziun (Δ = Cump. − Activa)',
  compareWithLabel: 'Cun:',
  compareMetric: 'Indicatur',
  compareOffsetLabel: 'Saldo A↔B',
  slotsLocalOnlyHint: 'Variantas e nums restan locals (betg en il link/QR).',
  btnAddParent: '+ Genitur',
  btnRemoveParent: 'Allontanar genitur',
  participatingParentsLabel: 'Geniturs participads (min. 2)',
  multiParentCareLabel: 'Parts da tgira (total 100 %)',
  btnEqualSplit: 'Egual',
  careShareSumLabel: 'Summa',
  interParentFlowTitle: 'Cumpensaziun',
  btnConvertToPercent: 'Convertir en %',
  ratioModeBadge: 'Relaziun',
  btnUndo: 'Revocar',
  btnRedo: 'Repeter',
  cashSummaryAllChildren: 'Saldo (tuts uffants)',
  cashPaysPrefix: 'paja',
  cashReceivesPrefix: 'retscheva',
  breakdownTotalDemandMulti: 'Basegn total (tuttas contribuziuns)',
  breakdownInKindSuffix: 'incl. tgira',
  sectionInputsBase: 'Endataziuns',
  ageModeBracket: 'Gruppa da vegliadetgna',
  ageModeBirth: 'Data da naschientscha',
  birthYearLabel: 'Onn',
  birthMonthLabel: 'Mais (opt.)',
  birthDayLabel: 'Di (opt.)',
  birthOptionalNone: '–',
  birthDerivedAgeUnit: 'onns',
  birthMidYearSwitch: 'Midada en l’onn',
  birthPrivacyHint: 'Remartga: la data da naschientscha vegn transmettida en il link; la gruppa u l’onn sulet è pli spargnus.',
  spousalTabLabel: 'Mantegniment conjugal',
  btnAddSpousalTab: '+ Mantegniment conjugal',
  btnRemoveSpousalTab: 'Allontanar mantegniment conjugal',
  spousalSelectSecondHint: 'Tscherni in segund genitur per il mantegniment conjugal.',
  spousalChildDeductionLabel: 'Deductiziun mantegniment uffant',
  spousalPostChildBaseLabel: 'Basa suenter mantegniment uffant',
  btnPromptLibrary: 'Models / Prompts',
  promptModalTitle: 'Biblioteca da prompts (IA)',
  promptModalSubtitle: 'Prompts copiabels per taglia, sentenzia u chalender — JSON anonimisà.',
  promptPrivacyWarning: 'Impurtant: cuvrì nums reals, adressas, numers AVS/fiscal e IBANs avant da chargiar!',
  promptTargetParentLabel: 'Genitur da mira',
  promptCopyBtn: 'Copiar prompt',
  promptCopiedBtn: 'Copià!',
  promptOpenImportBtn: 'Direct a l’import JSON',
  promptBadgePartial: 'Import parzial (partial: true)',
  promptBadgeFull: 'Import cumplet (v: 2)',
  statusPartialImported: 'Import parzial applitgà.',
  importPartialHint: 'Sustaina er blocs Markdown (```json ... ```) ed imports parzials ("partial": true).',
  btnPrivacyLegal: 'Protecziun da datas & dretg',
  privacyModalTitle: 'Protecziun da datas, dretg & funtaunas',
  privacyLinksHeading: 'Links uffizials (leschas & autoritads)',
  btnClearAllLocalData: 'Stizzar tuttas datas localas',
  statusAllLocalDataCleared: 'Tuttas datas localas èn vegnidas stizzadas.',
  modelSelectLabel: 'Model da calcul',
  modelGenericOption: 'Generic – auters pajais (generic_v1)',
  modelAtV1Option: 'Austria (at_v1 · sboz)',
  modelDeV1Option: 'Germania (de_v1 · sboz)',
  modelChV1Option: 'Svizra (ch_v1 · sboz)',
  modelLiV1Option: 'Liechtenstein (li_v1 · sboz)',
  modelLuV1Option: 'Luxemburg (lu_v1 · sboz)',
  modelBeV1Option: 'Belgia (be_v1 · sboz)',
  modelItV1Option: 'Italia (it_v1 · sboz)',
  modelFrV1Option: 'Frantscha (fr_v1 · sboz)',
  modelNlV1Option: 'Pajais Bass (nl_v1 · sboz)',
  modelIeV1Option: 'Irlanda (ie_v1 · sboz)',
  modelMtV1Option: 'Malta (mt_v1 · sboz)',
  modelUkV1Option: 'Reginavel Unì (uk_v1 · sboz)',
  modelUsV1Option: 'Stadis Unids (us_v1 · sboz)',
  modelCaV1Option: 'Canada (ca_v1 · sboz)',
  modelAuV1Option: 'Australia (au_v1 · sboz)',
  nationalChildDetailsTitle: 'Detagls opziunals (uffant)',
  childOwnIncomeLabel: 'Agen entrada uffant / onn',
  childcareCostLabel: 'Custs da tgira externa / onn',
  benefitRecipientLabel: 'Recepient da l’agid da famiglia',
  benefitRecipientDefault: 'Standard (genitur da tgira)',
  benefitRecipientSplit: 'Partì',
  employmentStatusLabel: 'Status professiunal',
  employmentEmployed: 'Activ',
  employmentNotEmployed: 'Betg activ',
  livingCostAnnualLabel: 'Custs d’abitar & cassa da malsauns / onn',
  otherChildObligationsLabel: 'Auters uffants ord il scenari',
  autoObligationsLabel: 'Quintà dals tabs',
  autoObligationsHint: 'Uffants e conjugals dals tabs survart vegnan quintads automaticamain.',
  obligationChildSingular: 'uffant',
  obligationChildPlural: 'uffants',
  obligationSpousalSingular: 'conjugal',
  obligationSpousalPlural: 'conjugals',
  warningsTitle: 'Remartgas & avertiments',
  shortfallTitle: 'Deficit / Manko / Minimum d’existenza',
  traceTitle: 'Pass da calcul (Trace)',
  promptBadgePrivate: 'Mo local (Brut→Net)',
  btnOpenGrossNet: 'Brut→Net',
  grossNetTriggerTitle: 'Avrir il calculatur privat Brut-Net (mo local)',
  grossNetModalTitle: 'Calculatur privat Brut-Net',
  grossNetModalSubtitle: 'Mo per quest genitur — local e betg en il link.',
  grossNetPrivacyBanner: 'Privat e strictamain local: mai en #s=, QR, JSON cundividì u backup.',
  grossNetDisclaimer: 'Sboz betg liant — orientaziun, nagina cussegliaziun fiscala u giuridica.',
  grossNetCountryLabel: 'Pajais fiscal',
  grossNetYearLabel: 'Onn',
  grossNetModeEmployed: 'Salarià',
  grossNetModeSelfEmployed: 'Independent',
  grossNetModeCombined: 'Cumbinà',
  grossNetEmployedGrossLabel: 'Brut annual (salarià)',
  grossNetPaymentsLabel: 'Pajaments / onn',
  grossNetMonthlyHintPrefix: 'ca.',
  grossNetProfitModeLabel: 'Calcul dal gudogn',
  grossNetProfitDirect: 'Direct',
  grossNetProfitRevExp: 'Entradas − expensas',
  grossNetProfitThreeYear: 'Media 3 onns',
  grossNetProfitAnnualLabel: 'Gudogn annual',
  grossNetRevenueLabel: 'Entradas / onn',
  grossNetExpensesLabel: 'Expensas / onn',
  grossNetYearProfitLabel: 'Onn',
  grossNetReliefsTitle: 'Facilitaziuns fiscalas & adattaziuns',
  grossNetExtraDeductibleLabel: 'Autras deducziuns / onn',
  grossNetExtraCreditLabel: 'Auters credits da taglia / onn',
  grossNetCustomMaintAdjLabel: 'Adattaziun (+/−) / onn',
  grossNetCustomMaintAdjHint: 'p. ex. debits professiunals (−) u entradas accessoras (+).',
  grossNetAtFaboModeLabel: 'Familienbonus Plus',
  grossNetAtFaboNone: 'Nagin',
  grossNetAtFaboHalf: 'Mez (50 %)',
  grossNetAtFaboFull: 'Cumplet (100 %)',
  grossNetAtChildrenU18Label: 'Uffants < 18 onns',
  grossNetAtChildren18PlusLabel: 'Uffants 18+ onns',
  grossNetAtUhabChildrenLabel: 'Unterhaltsabsetzbetrag (uffants)',
  grossNetAtSingleParentLabel: 'AVAB / AEAB (monoparental)',
  grossNetAtPendlerpauschaleLabel: 'Pendlerpauschale / onn',
  grossNetAtPendlereuroLabel: 'Pendlereuro / onn',
  grossNetAtGrundfreibetragLabel: '15 % Grundfreibetrag (§ 10 EStG)',
  grossNetAtCustomSvLabel: 'Atgnas contribuziuns socialas / onn (opt.)',
  grossNetDeTaxClassLabel: 'Classa da taglia (orientaziun)',
  grossNetDeSingleParentChildrenLabel: 'Uffants en chasada (§ 24b)',
  grossNetDeChurchTaxLabel: 'Taglia da baselgia',
  grossNetDeKvZusatzLabel: 'Supplement da malsauns (%)',
  grossNetDePvChildrenLabel: 'Uffants (tgira)',
  grossNetDeWorkExpensesModeLabel: 'Expensas professiunalas',
  grossNetDeWorkExpensesAuto: '5 % (50–150 €/ms)',
  grossNetDeWorkExpensesCustom: 'Agen import',
  grossNetDeWorkExpensesNone: 'Naginas',
  grossNetDeCustomWorkExpensesLabel: 'Expensas professiunalas atgnas / onn',
  grossNetDeSelfVorsorgeLabel: 'Previdenza / malsauns (independent) / onn',
  grossNetChAgeBandLabel: 'Gruppa da vegliadetgna LPP',
  grossNetChTaxRateOverrideLabel: 'Quota da taglia effectiva (%) (opt.)',
  grossNetChTaxRatePlaceholder: 'Stima',
  grossNetChPillar3aLabel: 'Pitga 3a / onn',
  grossNetChChildDeductionLabel: 'Uffants (deducziun fiscala)',
  grossNetChCustomBvgLabel: 'Contribuziun LPP atgna / onn (opt.)',
  grossNetActualNetTitle: 'Net sin il conto',
  grossNetMaintNetTitle: 'Net annual per il mantegniment',
  grossNetPerMonthSuffix: '/ mais',
  grossNetPerYearSuffix: '/ onn',
  grossNetDeltaLabel: 'Differenza mantegniment vs. conto',
  grossNetWaterfallTitle: 'Pass da calcul en detagl',
  grossNetStepGrossTotal: 'Brut / gudogn total',
  grossNetStepSocialSecurity: 'Assicuranza sociala / previdenza',
  grossNetStepGrundfreibetrag: 'Deducziun da basa (15 %)',
  grossNetStepPendlerpauschale: 'Indemnisaziun da pendularis',
  grossNetStepEntlastungsbetrag: 'Facilitaziun monoparentala (§ 24b)',
  grossNetStepPillar3a: 'Pitga 3a',
  grossNetStepChildDeduction: 'Deducziun uffant (stima)',
  grossNetStepExtraDeductible: 'Autras deducziuns',
  grossNetStepTaxableBase: 'Basa imponibla',
  grossNetStepIncomeTax: 'Taglia sin l’entrada',
  grossNetStepTaxCredits: 'Credits da taglia',
  grossNetStepFamilienbonusPlus: 'da quai Familienbonus Plus',
  grossNetStepUnterhaltsabsetzbetrag: 'da quai Unterhaltsabsetzbetrag',
  grossNetStepWorkExpenses: 'Expensas professiunalas',
  grossNetStepCustomMaintAdj: 'Adattaziun atgna',
  grossNetBtnExportPrivate: 'Export privat (JSON)',
  grossNetBtnImportPrivate: 'Import privat',
  grossNetBtnDeletePrivate: 'Stizzar datas privatas',
  grossNetBtnApplyMaintenance: 'Applitgar net mantegniment',
  grossNetBtnApplyActual: 'Applitgar net sin conto',
  grossNetImportFileLabel: 'Tscherner datoteca JSON privata',
  grossNetImportPastePlaceholder: '{"kind":"sharesketch_gross_net_private","v":1,"localOnly":true,...}',
  grossNetImportSubmit: 'Validar & chargiar',
  grossNetStatusExported: 'JSON privat Brut-Net telechargià (mo local).',
  grossNetStatusImported: 'JSON privat Brut-Net chargià.',
  grossNetStatusDeleted: 'Datas privatas stizzadas.',
  grossNetStatusApplied: 'Net annual applitgà al scenari.',
  gnPrivacyOneLine: 'Mo local — betg en il link, QR u backup.',
  gnPositionsHeading: 'Postas d’entrada',
  gnPositionsHint: 'Import × dumber (p. ex. 14, 12, 6, 4,5 u 1)',
  gnPositionTypeLabel: 'Tip da posta',
  gnKindEmployed: 'Salarià',
  gnKindSelfEmployed: 'Independent',
  gnKindChildcare: 'Agid per tgira / geniturs',
  gnKindUnemployment: 'Dischoccupaziun',
  gnKindOtherTaxable: 'Auter (imponibel)',
  gnKindOtherNet: 'Auter (net)',
  gnBasisGross: 'Brut',
  gnBasisNet: 'Net',
  gnBtnRemovePosition: 'Allontanar posta',
  gnAddPositionLabel: 'Agiuntar:',
  gnQuickAddChildcare: 'Agid tgira',
  gnQuickAddUnemployment: 'Dischoccupaziun',
  gnOverviewHeading: 'Survista (parts & contribuziun netta)',
  gnColPosition: 'Posta',
  gnColShare: 'Part',
  gnColNetYear: 'Net / onn',
  gnColNetMonth: 'Net / mais',
  gnOverviewTotalLabel: 'Total (mantegniment)',
  gnActualNetInline: 'Net sin conto (cumparegliaziun)',
  gnBtnApplyNet: 'Applitgar net',
  compareCurrencyMismatchPrefix: 'Valutas differentas',
  compareCurrencyMismatchSuffix: '— differenzas na vegnan betg cumpensadas.',
  scenarioCurrencyLabel: 'Valuta',
  countryLockedHint: 'Collià cun il model tschernì survart.',
  regionHintAt: 'Mo informativ (AT-1 fin AT-9).',
  regionHintDe: 'Reglescha indicaziuns regiunalas localas (DE-SN, DE-BY/DE-BW).',
  regionHintCh: 'Reglescha localmain ils agids da famiglia e la taglia stimada (14 chantuns: ZH, GE, ZG, VD, BS, BE, AG, LU, SG, TI, BL, VS, TG, FR).',
  regionHintLi: 'Mo informativ — agids AHV-IV-FAK naziunals.',
  regionHintLu: 'Mo informativ — agids CAE naziunals.',
  regionHintBe: 'Cun BE-WLG u BE-DG vegn applitgà localmain il Kindergeld Ostbelgien (DG).',
  regionHintIt: 'Cun IT-BZ vegn agiuntà localmain il Landeskindergeld Tirol dal Sid (+70 €/ms).',
  regionHintFr: 'Mo informativ — ils supplements familiars CAF valan en tut la Frantscha.',
  regionHintNl: 'Mo informativ — la Kinderbijslag (SVB) vala en tut ils Pajais Bass.',
  regionHintIe: 'Mo informativ — il Child Benefit (DSP) vala en tut l’Irlanda.',
  regionHintMt: 'Mo informativ — la Children’s Allowance vala en tut la Malta.',
  regionHintGb: 'Mo informativ (GB-ENG/SCT/WLS/NIR) — taxas CMS valan en tut il Reginavel Unì.',
  regionHintUs: 'Activescha localmain directivas dals stadis US (US-TX, US-NY, US-CA, US-FL, US-IL, US-WA).',
  regionHintCa: 'Code da provinza opziunal (CA-ON, CA-QC, CA-BC, CA-AB; mai cundividì).',
  regionHintAu: 'Code da stadi opziunal (AU-NSW, AU-VIC, AU-QLD, AU-WA; mai cundividì).',
  regionHintGeneric: 'Code regiunal local opziunal (ISO-3166-2), mai cundividì.',
  midYearSwitchExplanation: 'Documentescha ina midada da domicil durant l’onn (p. ex. AT → DE davent da fanadur).',
  gnFxRateLabel: 'Curs da stgomi (1 CHF =)',
  gnConvertToScenarioLabel: 'Conversiun en la valuta dal scenari',
  gnBtnApplyConvertedLabel: 'Applitgar en {currency}',
  gnApproxCountryNotice: 'Nota: per {country} dovra il calculatur Brut→Net actualmain l’approssimaziun {engine} (adattai sche necessari cun posiziuns nettas u deducziuns).',
  currencySwitchWarnPrefix: 'Valuta midada',
  currencySwitchWarnSuffix: 'Imports existents n’èn betg vegnids convertids automaticamain — controllai las valurs.',
  gnBtnFetchEcbLatest: 'Curs BCE dal di',
  gnBtnFetchEcbYearAvg: 'Media BCE',
  gnFxLoading: 'Chargiar…',
  gnFxQuoteLatestPrefix: 'Curs da referenza BCE dals',
  gnFxQuoteAvgPrefix: 'Media annuala BCE',
  gnFxOptInHint: 'Mo suenter clic (api.frankfurter.dev / BCE; naginas datas d’entrada).',
  gnFxFetchErrorPrefix: 'Errur dal curs (endataziun manuala activa):',
  gnFieldAmountLabel: 'Import',
  gnFieldMultiplierLabel: 'Dumber / onn',
  carryOverNoticePrefix: 'Valurs indicativas da',
  carryOverNoticeSuffix: 'èn vegnidas surpigliadas en il model generic.',
  taxCreditRecipientLabel: 'Repartiziun Familienbonus Plus',
  taxCreditRecipientSplit: 'Partì (50 / 50)',
  benefitsCardTitle: 'Mesiras fiscalas & agids per l’uffant',
  benefitsColMeasure: 'Mesira',
  benefitsColAnnual: 'Import / onn',
  benefitsColRecipient: 'Pajà a',
  benefitsPayoutTotalsLabel: 'Total pajà',
  benefitsPoolCheckbox: 'Calcul alternativ: pool uffant (agids + % geniturs per l’uffant)',
  benefitsPoolHint: 'Tuts agids e parts percentualas van l’emprim en il pool uffant e vegnan lura repartids tenor tgira.',
  benefitsPoolResultTitle: 'Resultat pool uffant (alternativ)',
  benefitsPoolFormulaLabel: 'Contribuziuns geniturs + agids = pool uffant',
  benefitLabelAtFbhKab: 'Familienbeihilfe + Kinderabsetzbetrag',
  benefitLabelAtSchulstart: 'Schulstartgeld (6–15 onns)',
  benefitLabelAtFabo: 'Familienbonus Plus',
  benefitLabelAtUhab: 'Unterhaltsabsetzbetrag',
  benefitLabelDeKindergeld: 'Kindergeld',
  benefitLabelChFamilienzulage: 'Agid da famiglia (CH)',
  benefitLabelLiFamilienzulage: 'Agid da famiglia (AHV-IV-FAK)',
  benefitLabelLuAllocation: 'Allocation familiale (CAE)',
  benefitLabelBeKindergeld: 'Allocations familiales / Kindergeld',
  benefitLabelItAssegnoUnico: 'Assegno Unico Universale (INPS)',
  benefitLabelItBzLandeskindergeld: 'Landeskindergeld Tirol dal Sid (IT-BZ)',
  benefitLabelFrCaf: 'Allocations familiales (CAF, davent da 2 uffants)',
  benefitLabelNlKinderbijslag: 'Kinderbijslag (SVB)',
  benefitLabelIeChildBenefit: 'Child Benefit (DSP)',
  benefitLabelMtAllowance: 'Children’s Allowance (MT)',
  benefitLabelUkChildBenefit: 'Child Benefit (HMRC)',
  benefitLabelUsCtc: 'Child Tax Credit (IRS)',
  benefitLabelCaCcb: 'Canada Child Benefit (CRA)',
  benefitLabelAuFtb: 'Family Tax Benefit Part A (AU)',
  btnPrintPdf: 'Stampar / PDF',
  printSheetTitle: 'ShareSketch — Survista dal scenari (betg lianta)',
  printGeneratedOn: 'Creà ils',
  printParentsHeading: 'Geniturs & entradas',
  printChildrenHeading: 'Uffants & tgira',
  printResultsHeading: 'Cumpensaziun & pajaments',
  printColAge: 'Vegliadetgna / naschientscha',
  printColCare: 'Tgira',
  printPrivateExcludedNote: 'Remartga: datas privatas Brut-Net èn exclusas da questa stampa per protecziun da datas.',
  printQrCaption: 'Scannar scenari',
  printQrTooLongNote: 'QR sursiglì (> 2500 caracters — utilisar export JSON)',
  chBreakdownTitle: 'Repartiziun CH (Barunterhalt vs. Betreuungsunterhalt)',
  chColBarunterhalt: 'Barunterhalt (direct)',
  chColBetreuungsunterhalt: 'Betreuungsunterhalt (tgira)',
  chColSurplus: 'Part da surpli',
  chMankoShortfallPrefix: 'Deficit Manko',
  spousalNationalModeLabel: 'Model naziunal (sboz)',
  spousalSketchAt33: 'Sboz AT: 33 % (in sulet gudagn)',
  spousalSketchAt40: 'Sboz AT: 40 % total − agna entrada',
  spousalSketchDe45: 'Sboz DE: 45 % differenza (9/20, activ)',
  spousalSketchDe50: 'Sboz DE: 50 % differenza (betg activ)',
  spousalSketchChTwoStage: 'Sboz CH: duas stgas (minimum d’existenza + 50/50)',
  spousalSketchLi33: 'Sboz LI: 33 % (in sulet gudagn)',
  spousalSketchLi40: 'Sboz LI: 40 % total − agna entrada',
  spousalSketchLu33: 'Sboz LU: 33 % differenza suenter mantegniment uffant',
  spousalSketchBe33: 'Sboz BE: 33 % differenza (max. 1/3 net, Art. 301 CC)',
  spousalSketchIt30: 'Sboz IT: 30 % differenza suenter mantegniment uffant',
  spousalSketchFr30: 'Sboz FR: 30 % differenza suenter mantegniment uffant',
  spousalSketchNl30: 'Sboz NL: 30 % differenza (partneralimentatie)',
  spousalSketchIe30: 'Sboz IE: 30 % differenza suenter mantegniment uffant',
  spousalSketchMt30: 'Sboz MT: 30 % differenza suenter mantegniment uffant',
  spousalSketchUk30: 'Sboz UK: 30 % differenza suenter mantegniment uffant',
  spousalSketchUs30: 'Sboz US: 30 % differenza (alimony)',
  spousalSketchCa30: 'Sboz CA: 30 % differenza (SSAG)',
  spousalSketchAu30: 'Sboz AU: 30 % differenza (spousal maintenance)',
  spousalNationalSwitchManualHint: 'Midai survart sin «Import annual fix» per agnas valurs.',
  spousalDiffPresetsLabel: 'Valurs d’orientaziun:',
  childSpecialNeedsLabel: 'Custs extraordinaris / onn (opziunal, separà)',
  specialNeedsCardTitle: 'Custs extraordinaris (proporziunals a l’entrada, separads)',
  specialNeedsCardHint: 'p. ex. canorta, apparat da dents, egliers u excursiun — repartids tenor entrada, separads dal mantegniment.',
  specialNeedsColTotal: 'Import / onn',
  specialNeedsColSplit: 'Repartiziun',
  specialNeedsTotalsLabel: 'Total per genitur',
  skipToMainLabel: 'Siglir al cuntegn principal',
  themeToggleLabel: 'Midar tema',
  themeLight: 'Cler',
  themeDark: 'Stgir',
  expandLabel: 'avrir',
  collapseLabel: 'serrar',
  deltaPositivePrefix: 'Positiv',
  deltaNegativePrefix: 'Negativ',
  exportScopeLabel: 'Fokus d’export',
  exportScopeAll: 'Tut (scenari cumplet)',
  exportScopeGroupChildren: 'Mo in uffant',
  exportScopeGroupParents: 'Fokus genitur',
  exportScopeChildPrefix: 'Mo',
  exportScopeParentPrefix: 'Fokus',
  exportScopeIncludedPrefix: 'Cuntegna:',
  exportScopeExcludedPrefix: 'Exclus:',
  exportScopeRenumberHint: 'Las IDs vegnan renumeradas anonimamain (naginas datas da terzs).',
  exportScopeObligationsHint: 'Uffants exclus vegnan quintads anonimamain sco ulteriuras obligaziuns da mantegniment.',
  exportScopeQrBadge: 'Extract filtrà',
  exampleSelectPlaceholder: 'Chargiar exempel…',
  exampleResidenz: 'Model da residenza (1 uffant)',
  exampleWechselmodell: 'Tgira alternanta 50/50 (2 uffants)',
  examplePatchwork: 'Famiglia patchwork (3 geniturs, 2 uffants)',
  statusExampleLoaded: 'Exempel chargià (revocabel).',
  grossNetUsHohLabel: 'Status Head of Household (US)',
  grossNetFrChildPartsLabel: 'Quotient familial — parts uffants (0–6)',
  modelEsV1Option: 'Spagna (es_v1 · sboz)',
  modelNzV1Option: 'Nova Zelanda (nz_v1 · sboz)',
  modelDkV1Option: 'Danemarc (dk_v1 · sboz)',
  modelSeV1Option: 'Svezia (se_v1 · sboz)',
  modelNoV1Option: 'Norvegia (no_v1 · sboz)',
  modelFiV1Option: 'Finlanda (fi_v1 · sboz)',
  modelIsV1Option: 'Islanda (is_v1 · sboz)',
  benefitLabelEsInfancia: 'Complemento de Ayuda para la Infancia (ES)',
  benefitLabelNzFtc: 'Family Tax Credit (IRD NZ)',
  benefitLabelDkYdelse: 'Børne- og ungeydelse (DK)',
  benefitLabelSeBarnbidrag: 'Barnbidrag (SE)',
  benefitLabelNoBarnetrygd: 'Barnetrygd (NO)',
  benefitLabelFiLapsilisa: 'Lapsilisä (FI)',
  benefitLabelIsBarnabatur: 'Barnabætur (IS)',
  spousalSketchEs30: 'Sboz ES: 30 % (pensión compensatoria)',
  spousalSketchNz30: 'Sboz NZ: 30 % (spousal maintenance)',
  spousalSketchDk30: 'Sboz DK: 30 % (ægtefællebidrag)',
  spousalSketchSe30: 'Sboz SE: 30 % (underhåll till make)',
  spousalSketchNo30: 'Sboz NO: 30 % (ektefellebidrag)',
  spousalSketchFi30: 'Sboz FI: 30 % (puolison elatusapu)',
  spousalSketchIs30: 'Sboz IS: 30 % (makalífeyrir)',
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
  ageTransitionTitle: 'Proxima stgalim da vegliadetgna',
  ageTransitionAgeSuffix: 'onns',
  ageTransitionFromPrefix: 'da',
  countryHintPrefix: "Pajais chattà (local):",
  countryHintSwitchButton: "Midar sin {model}",
  countryHintRecommendedGroup: "Recumandà (local)",
  incomeInputModeLabel: "Endataziun",
  incomeInputAnnual: "Onn",
  incomeInputMonthly: "Mais",
  netMonthlyLabel: "Entrada netta / mais",
  modelGroupDach: "DACH & Liechtenstein",
  modelGroupEurope: "Europa",
  modelGroupGlobal: "Internaziunal",
  emptyStartHint: "Naginas entradas inditgadas — endatescha valurs a sanestra u emprova in exempel:",
  statusResetWithUndo: "Sboz restaurà.",
  shareFallbackLabel: "Copiar la colliaziun manualmain:",
  btnNativeShare: "Cundivider…",
  nativeShareText: "ShareSketch — skizza anonimisada (betg lianta)",
  statusPresetSlotsFull: "Tuts 10 sbozs locals èn occupads — stizza emprim in per avrir in nov formular vid.",
  tableSourceLinkLabel: "Controllar la tabella sin GitHub",
  statusUpdatedInOtherTab: "Sbozs èn vegnids actualisads en in auter tab.",
  btnReloadStore: "Chargiar danovamain",
};

const LEGAL_RM: LegalCatalog = {
    nonBindingDisclaimer:
      'Sboz da scenari (nunliant) — nagin cussegl giuridica, nagin calcul uffizial u giudizial.',
    modelScopeNote:
      'Il model generic_v1 serva sulet a testar proporziuns e l’UI/UX; divergenzas pervia da differenzas d’entrada, mantegniment en natira, prestaziuns publicas u dretg naziunal na vegnan betg represchentadas en generic_v1.',
    legalScopeNote:
      'ShareSketch na porscha nagin cussegl giuridica u fiscal (RDG DE / RAO AT / BGFA CH). Tut las valurs, las notas e las colliaziuns èn orientaziuns nunliantas senza garanzia.',
    privacyTitle: 'Protecziun da datas & cunfins tecnics (DSGVO / revDSG)',
    privacyClientOnly:
      'Tuts ils calculs ed ils sbozs restan localmain en il navigatur (IndexedDB / memoria). Nagins cookies, nagin tracking, nagina analisa, nagins scripts externs.',
    privacyHostingNote:
      'Cun chargiar la pagina statica sur GitHub Pages elavura l’hoster protocols tecnics usuals dal server (p. ex. adressa IP, temp). I vala no-referrer.',
    privacyFragmentCaveat:
      'Colliaziuns cundivididas dovran il fragment d’URL (#s=...), che na vegn betg tramess al server. Ellas restan dentant en la cronologia dal navigatur, en messengers, e-mails e screenshots e na pon betg vegnir revocadas.',
    privacyBirthDateNote:
      'Per ina spargna maximala da datas bastan la gruppa da vegliadetgna u l’onn da naschientscha (YYYY). Mais/di (YYYY-MM / YYYY-MM-DD) vegnan transferids en la colliaziun.',
    privacyLlmRedaction:
      'ShareSketch na chargia mai documents. Sche ti dovras ils models da prompt cun in servetsch d’IA extern, stizzà absolutamain nums reals, adressas, numers fiscals/AVS ed IBAN avant.',
    privacyFxNote:
      'Recal optional dal curs da midada: pir suenter in clic explicit sin «Chargiar curs dal di BCE» dumonda il navigatur il curs public sur api.frankfurter.dev (adressa IP senza referrer; naginas datas d’entrada u da scenari). Senza clic na succeda nagina dumonda externa.',
    jurisdictions: {
      generic: {
        label: 'Model generic',
        originalTerm: 'generic_v1',
        note: 'Model proporziunal neutral senza reglas giuridicas naziunalas.',
        officialLinks: [],
      },
      AT: {
        label: 'Austria (ABGB / metoda da procent)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Sboz AT nunliant (metoda da procent, Regelbedarf, Luxusgrenze, nagina deducziun dals supplements per uffants).',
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
            label: 'oesterreich.gv.at: Mantegniment',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Germania (Tabella da Düsseldorf)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Sboz DE nunliant (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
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
        label: 'Svizra (metoda en duas fasas)',
        originalTerm: 'Mantegniment d’uffants (en daners / da tgira)',
        note: 'Sboz CH nunliant (DTF 147 III 265, supplements familiars, protecziun cunter manco).',
        officialLinks: [
          {
            label: 'Fedlex: Cudesch civil (SR 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/it',
          },
          {
            label: 'Fedlex: FamZG (SR 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/it',
          },
          {
            label: 'UFAS: Supplements familiars',
            url: 'https://www.bsv.admin.ch/bsv/it/home/assicurazioni-sociali/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / metoda da procent)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Sboz LI nunliant (§ 140 ABGB FL, metoda da procent, Luxusgrenze, supplements familiars AHV-IV-FAK).',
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
            label: 'AHV-IV-FAK: Supplements familiars',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Luxemburg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Sboz LU nunliant (proporziunal al basegn e las entradas, nagina tabella fixa, CAE Allocation familiale).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Mantegniment',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belgia (Code civil BE / metoda Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Sboz BE nunliant (orientaziun proporziunala metoda Renard, supplement local Ostbelgien DG per BE-WLG/BE-DG).',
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
            label: 'Famiwal: Supplements familiars',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italia (Codice Civile / Tirol dal Sid IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Sboz IT nunliant (nagina tabella fixa, Assegno Unico INPS & supplement local IT-BZ).',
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
            label: 'Provinza da Bulsaun: Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'Frantscha (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Sboz FR nunliant (Table de référence, RSA socle, CAF davent da 2 uffants).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr: Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Pajais Bass (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Sboz NL nunliant (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irlanda (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Sboz IE nunliant (nagina tabella fixa, proporziunal, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information: Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Sboz MT nunliant (nagina tabella fixa, proporziunal, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Reginavel Unì (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Sboz UK nunliant (CMS Basic / Basic Plus / Flat-rate, limit £156.000/onn, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'Stadis Unids (Income Shares / dretg dals stadis)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Sboz US nunliant (dretg dals stadis; standard Income Shares; local US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Sboz CA nunliant (CAD 14’400/onn, cumpensaziun s. 9 da 40 %, custs s. 7, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australia (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Sboz AU nunliant (8-step formula, self-support amount, curva care-% → cost-%, FTB Part A).',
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

export const BUNDLE_RM: LocaleBundle = {
  ui: UI_RM,
  legal: LEGAL_RM,
  formatWarning: (warning, ctx) => {
    const eu = formatEuWarningGroup1(warning, ctx, "spaisas extraordinarias separadas");
    if (eu !== null) return eu;
    const { str, child, parent, fmtParentList } = ctx;
  switch (warning.code) {
    case 'generic_non_binding':
      return 'Model proporziunal generic nunliant (generic_v1).';
    case 'at_stub_placeholder':
      return 'Tegnaplazza AT nunliant; naginas reglas austriacas n’èn anc activas.';
    case 'local_region_not_exported':
      return str('region')
        ? `La regiun ${str('region')} resta strictamain locala e na vegn betg exportada.`
        : 'La regiun locala vegn memorisada mo localmain ed exclusa da colliaziuns.';
    case 'table_year_fallback':
      return `Nagina tabella per ${str('year')}; duvrà vegn ${str('tableYear')}.`;
    case 'age_bracket_coarse_mapping':
      return child
        ? `${child}: gruppa da vegliadetgna attribuida a stgalim ${str('tier')} — endatai la data da naschientscha per exactezza.`
        : warning.message;
    case 'age_tier_mid_year_transition':
      return child
        ? `${child}: midada da stgalim il mais ${str('month')}/${str('year')} (ponderà per mais).`
        : warning.message;
    case 'multi_parent_national_fallback':
      return child ? `${child}: cun 3+ geniturs succeda ina cumpensaziun proporziunala.` : warning.message;
    case 'at_existenzminimum_warning':
      return parent
        ? `${parent}: l’entrada restanta croda sut il minimum d’existenza AT (${str('floorMonthly')} €/mais).`
        : warning.message;
    case 'at_familienbonus_plus_info':
      return `Nota fiscala (neutrala tenor OGH): Familienbonus Plus fin ${str('total')} €/onn (${str('half')} €/onn mintga part) na mida betg il mantegniment. Unterhaltsabsetzbetrag: ${str('uab1')} / ${str('uab2')} / ${str('uab3')} €/mais.`;
    case 'at_anspannung_info':
      return str('triggered') === '1'
        ? `Nota entrada fictiva (${fmtParentList(str('parentIds'))}): tar entrada 0 € senza motiv po vegnir imputada in’entrada fictiva (§ 231 ABGB).`
        : 'Nota entrada fictiva (§ 231 ABGB): betg simulada automaticamain.';
    case 'at_sonderbedarf_info':
      return 'Nota basegns extraordinaris (Sonderbedarf): custs spezialas vegnan repartids separadamain.';
    case 'at_adult_self_support_info':
      return 'Nota maioritad (18+): il mantegniment dura fin a l’independenza economica.';
    case 'de_above_table_cap':
      return child
        ? `${child}: entrada sur gruppa 15 da la Düsseldorfer Tabelle (limitada a gruppa 15).`
        : warning.message;
    case 'de_bedarfskontrollbetrag_stepdown':
      return child
        ? `${child}: Bedarfskontrollbetrag applitgà — reducì da gruppa ${str('fromGroup')} a ${str('toGroup')}.`
        : warning.message;
    case 'de_mangelfall_scaling':
      return parent
        ? `${parent}: mancança (Mangelfall) — pretensiuns reducidas a ${str('pct')} % per proteger il Selbstbehalt (${str('sbMonthly')} €/mais).`
        : warning.message;
    case 'de_spousal_selbstbehalt_info':
      return `Sboz dal mantegniment dal conjugal tutga il Selbstbehalt (${str('sbMonthly')} €/mais).`;
    case 'de_anspannung_info':
      return str('triggered') === '1'
        ? `Nota obligaziun da lavur (${fmtParentList(str('parentIds'))}): obligaziun rinforzada per uffants minorens (§ 1603(2) BGB).`
        : 'Nota obligaziun da lavur (§ 1603(2) BGB): betg simulada automaticamain.';
    case 'de_sonderbedarf_info':
      return 'Nota basegns supplementars/extraordinaris: custs spezialas vegnan repartids separadamain.';
    case 'ch_default_living_costs_used':
      return `Duvrà stima per abitaziun/cassa da malsauns (${str('defaultMonthly')} CHF/mais per creschì). Endatai ils custs reals per exactezza.`;
    case 'ch_high_surplus_info':
      return child ? `${child}: surpli da l’uffant surpassa ${str('threshold')} CHF/mais.` : warning.message;
    case 'ch_manko_detected':
      return child
        ? `${child}: manco — minimum d’existenza protegì (deficit en daners ${str('barShortfall')} CHF/mais, tgira ${str('betreuungShortfall')} CHF/mais).`
        : warning.message;
    case 'ch_cantonal_allowance_local':
      return `Supplements familiars chantunals (${str('region')}) applitgads localmain; colliaziuns senza regiun dovran il minimum federal.`;
    case 'ch_anspannung_schulstufen_info':
      return str('triggered') === '1'
        ? `Nota entrada ipotetica (model da stgalims da scola, uffant pli giuven ~${str('youngestAge')} o. → ${str('expectedPct')} %): examinada tar manco.`
        : `Nota entrada ipotetica (model da stgalims da scola, uffant pli giuven ~${str('youngestAge')} o. → ${str('expectedPct')} %): betg simulada automaticamain.`;
    case 'ch_sonderbedarf_info':
      return 'Nota custs extraordinaris (art. 286 al. 3 CC): custs imprevis vegnan repartids separadamain.';
    case 'at_fabo_maintenance_neutral':
      return 'Familienbonus Plus augmenta mo il netto pajà e na vegn betg quintà per il mantegniment (OGH).';
    case 'at_combined_sv_differenz':
      return 'Tar ASVG+SVS cuminaivel po sa dar ina Differenzvorschreibung (limitada a HBGL).';
    case 'benefit_progression_hint':
      return 'Indemnisaziuns substitutivas cun entrada imponibla pon chaschunar ina reserva da progressiun.';
    case 'de_tax_class_orientation':
      return `La classa fiscala ${str('taxClass')} serva sulet sco orientaziun.`;
    case 'ch_tax_estimate_hint':
      return `Duvrà quota fiscala effectiva indicativa (${str('ratePct')} %). Endatai la quota communala per exactezza.`;
    case 'gross_net_fx_applied': {
      const curs = str('currencies');
      return curs && curs !== 'CHF'
        ? `Valutas mischedadas (${curs}) convertidas en ${str('currency')}.`
        : `Valutas mischedadas convertidas en ${str('currency')} cun 1 CHF = ${str('fxRate')} EUR.`;
    }
    case 'at_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (AT): 33 % u 40 % minus entrada atgna.';
    case 'de_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (DE): 45 % u 50 % da la differenza suenter il mantegniment d’uffants.';
    case 'ch_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (CH, duas fasas): cuvri l’emprim il minimum d’existenza e parta il surpli 50/50.';
    case 'ch_spousal_manko_info':
      return `Manko tar il mantegniment conjugal (${parent}): il minimum d’existenza resta protegì.`;
    case 'li_luxusgrenze_cap':
      return child ? `${child}: import limità a la Luxusgrenze dal Liechtenstein.` : warning.message;
    case 'li_wechselmodell_info':
      return child ? `${child}: tgira partida (FL) cumpensada proporziunalmain.` : warning.message;
    case 'li_existenzminimum_warning':
      return parent
        ? `${parent}: l’entrada restanta croda sut il minimum d’existenza FL (${str('floorMonthly')} CHF/mais).`
        : warning.message;
    case 'li_anspannung_info':
      return str('triggered') === '1'
        ? `Nota entrada fictiva FL (${fmtParentList(str('parentIds'))}): tenor § 140 ABGB FL po vegnir imputada in’entrada fictiva.`
        : 'Nota entrada fictiva FL (§ 140 ABGB FL): betg simulada automaticamain.';
    case 'li_sonderbedarf_info':
      return 'Nota basegns extraordinaris (FL): repartids separadamain.';
    case 'li_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (LI): 33 % u 40 % minus entrada atgna.';
    case 'lu_case_by_case_info':
      return 'Nota Luxemburg: nagina tabella legala fixa — sboz proporziunal nunliant (Code civil LU).';
    case 'lu_subsistence_warning':
      return parent
        ? `${parent}: contribuziun limitada a ${str('pct')} % per proteger il minimum indicativ (${str('floorMonthly')} €/mais).`
        : warning.message;
    case 'lu_sonderbedarf_info':
      return 'Nota frais extraordinaires (LU): repartids separadamain.';
    case 'lu_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (LU): 33 % da la differenza suenter il mantegniment d’uffants.';
    case 'be_renard_info':
      return 'Nota Belgia: nagina tabella legala lianta — orientaziun art. 203 CC / metoda Renard.';
    case 'be_subsistence_warning':
      return parent
        ? `${parent}: contribuziun limitada a ${str('pct')} % per proteger il minimum indicativ (${str('floorMonthly')} €/mais).`
        : warning.message;
    case 'be_regional_allowance_local':
      return `Supplement familiar Ostbelgien DG (${str('region')}) applitgà localmain; colliaziuns senza regiun dovran il minimum naziunal.`;
    case 'be_sonderbedarf_info':
      return 'Nota frais extraordinaires (BE, art. 203bis CC): repartids separadamain.';
    case 'be_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (BE, art. 301 CC): 33 % da la differenza, max 1/3 dal netto.';
    case 'it_case_by_case_info':
      return 'Nota Italia: nagina tabella legala fixa — sboz proporziunal nunliant (art. 337-ter Codice Civile).';
    case 'it_subsistence_warning':
      return parent
        ? `${parent}: contribuziun limitada a ${str('pct')} % per proteger il minimum indicativ (${str('floorMonthly')} €/mais).`
        : warning.message;
    case 'it_bz_regional_allowance_local':
      return `Supplement local Tirol dal Sid (${str('region')}, +70 €/mais) applitgà localmain; colliaziuns mussan mo l’Assegno Unico naziunal.`;
    case 'it_sonderbedarf_info':
      return 'Nota spese straordinarie (IT): repartidas separadamain.';
    case 'it_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (IT): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'fr_table_reference_info':
      return 'Nota Frantscha: sboz tenor la Table de référence nunlianta (sur RSA socle).';
    case 'fr_caf_from_two_children_info':
      return 'Nota CAF: Allocations familiales cumenzan en Frantscha davent da 2 uffants (0 € tar 1 uffant).';
    case 'fr_subsistence_warning':
      return parent
        ? `${parent}: contribuziun limitada a ${str('pct')} % per proteger il RSA socle (${str('floorMonthly')} €/mais).`
        : warning.message;
    case 'fr_sonderbedarf_info':
      return 'Nota frais exceptionnels (FR): repartids separadamain.';
    case 'fr_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (FR): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'nl_tremanormen_info':
      return 'Nota Pajais Bass: sboz nunliant Tremanormen (behoefte, draagkracht, zorgkorting).';
    case 'nl_draagkracht_shortfall':
      return child
        ? `${child}: la draagkracht communa cuvri ${str('pct')} % dal basegn.`
        : warning.message;
    case 'nl_sonderbedarf_info':
      return 'Nota buitengewone kosten (NL): repartids separadamain.';
    case 'nl_spousal_sketch_info':
      return 'Sboz partneralimentatie (NL): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'ie_case_by_case_info':
      return 'Nota Irlanda: nagina tabella legala fixa — sboz proporziunal nunliant.';
    case 'ie_subsistence_warning':
      return parent
        ? `${parent}: contribuziun limitada a ${str('pct')} % per proteger il minimum indicativ (${str('floorMonthly')} €/mais).`
        : warning.message;
    case 'ie_sonderbedarf_info':
      return 'Nota custs extraordinaris (IE): repartids separadamain.';
    case 'ie_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (IE): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'mt_case_by_case_info':
      return 'Nota Malta: nagina tabella legala fixa — sboz proporziunal nunliant (Civil Code MT).';
    case 'mt_subsistence_warning':
      return parent
        ? `${parent}: contribuziun limitada a ${str('pct')} % per proteger il minimum indicativ (${str('floorMonthly')} €/mais).`
        : warning.message;
    case 'mt_sonderbedarf_info':
      return 'Nota custs extraordinaris (MT): repartids separadamain.';
    case 'mt_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (MT): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'uk_cms_info':
      return 'Nota UK: sboz tenor la furmla CMS (Basic/Basic Plus; limit £156.000/onn; CMS dovra formalmain il brut).';
    case 'uk_cms_cap_info':
      return 'Nota limit CMS: l’entrada surpassa £156.000/onn (£3.000/emna).';
    case 'uk_sonderbedarf_info':
      return 'Nota custs spezialas (UK): taxas da scola e custs extraordinaris vegnan repartids separadamain.';
    case 'uk_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (UK): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'us_state_law_info':
      return 'Nota USA: dretg dals stadis — standard è in sboz general Income Shares (regiun locala p. ex. US-TX, US-NY, US-CA).';
    case 'us_state_guideline_local':
      return `Directiva dal stadi US (${str('region')}) applitgada localmain; colliaziuns dovran la basa generala USA.`;
    case 'us_subsistence_warning':
      return parent
        ? `${parent}: contribuziun limitada a ${str('pct')} % per proteger la reserva minimala ($${str('floorMonthly')}/mais).`
        : warning.message;
    case 'us_sonderbedarf_info':
      return 'Nota add-on expenses (US): custs medicinals e da scola repartids separadamain.';
    case 'us_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (US / alimony): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'ca_guidelines_info':
      return 'Nota Canada: orientaziun tenor Federal Child Support Guidelines (CAD 14’400/onn, s. 9 da 40 %).';
    case 'ca_subsistence_warning':
      return 'Nota Canada: ina entrada è sin u sut CAD 14’400/onn.';
    case 'ca_sonderbedarf_info':
      return 'Nota custs s. 7 (CA): custs extraordinaris repartids tenor entrada.';
    case 'ca_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (CA / SSAG): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'au_services_australia_info':
      return 'Nota Australia: orientaziun tenor la formula da 8 pass da Services Australia.';
    case 'au_self_support_warning':
      return 'Nota Australia: ina entrada è sut il self-support amount.';
    case 'au_sonderbedarf_info':
      return 'Nota custs extraordinaris (AU): custs da scola e specials reglads separadamain.';
    case 'au_spousal_sketch_info':
      return 'Sboz mantegniment conjugal (AU): 30 % da la differenza suenter il mantegniment d’uffants.';
    case 'uk_gn_orientation_hint':
      return 'Orientaziun PAYE/NI UK (Engalterra/Wales/NI; Scozia differescha).';
    case 'us_gn_state_tax_hint':
      return 'Mo taglia federala IRS + FICA (taglias statalas betg resguardadas).';
    case 'fr_gn_quotient_hint':
      return `Orientaziun FR: quotient familial (${ctx.str('parts')} parts) e cotisaziuns pauschalas (~22 % / ~30 %).`;
    case 'nl_gn_korting_hint':
      return 'Orientaziun NL Box 1 cun heffingskortingen e deducziuns per independents.';
    case 'ca_gn_provincial_hint':
      return 'Mo taglia federala CRA + CPP/EI (taglias provincialas betg resguardadas).';
    case 'au_gn_orientation_hint':
      return 'Taglia ATO + LITO + 2 % Medicare Levy (senza superannuation e HELP).';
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
      return 'BE: RSZ/ONSS (13,07 % / ~20,5 %) + IPP + ~7 % taxe communale.';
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
        'Ti preparas datas JSON anonimisadas per il calculatur "ShareSketch".',
        'Analisescha il document d’entrada agiuntà (attest da taglia, quito da paja, bilantscha).',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- NA includa NAGINS nums reals, adressas, numers fiscals/AVS, patruns, IBAN u numers d’acta.',
        '- NA agiunta NAGINS champs "lang" u "region".',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'INCUMBENSA:',
        `- Evalitgia l’onn da referenza ("year") e l’entrada netta annuala ("netAnnual" >= 0 entir) per "${safeParent}".`,
        '',
        'FORMAT JSON SPETGÀ (import parzial):',
        ...schemaIncome,
      ].join('\n');
    case 'divorce_agreement':
      return [
        'Ti preparas datas JSON anonimisadas per il calculatur "ShareSketch".',
        'Analisescha la convenziun da divorzi u da tgira agiuntada.',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- Remplazza tut las persunas cun pseudonims: "parent_a", "parent_b", "parent_c" ... ed "child_1", "child_2" ...',
        '- NAGINS nums reals, adressas, numers d’acta, IBAN u documents.',
        '- Preferescha "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") u mo "YYYY".',
        '- NA agiunta NAGINS champs "lang" u "region".',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'FORMAT JSON SPETGÀ (import parzial):',
        ...schemaDivorce,
      ].join('\n');
    case 'care_calendar':
      return [
        'Ti preparas datas JSON anonimisadas per il calculatur "ShareSketch".',
        'Converta il chalender da tgira en quotas normalisadas (summa = 1.0, rundà a 4 decimalas).',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- Nagins nums reals, lieus, scolas u detagls privats.',
        '- Dovra mo "parent_a", "parent_b" (evtl. "parent_c") ed "child_1", "child_2" ...',
        '- NA agiunta NAGINS champs "lang" u "region".',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'FORMAT JSON SPETGÀ (import parzial, 2 geniturs):',
        ...schemaCare,
      ].join('\n');
    case 'full_scenario':
      return [
        'Ti crees in JSON da scenari cumplet ed anonimisà per "ShareSketch" (schema v: 2).',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- NAGINS nums reals, adressas, numers fiscals/AVS, IBAN u numers d’acta.',
        '- NAGINS champs "lang", "region" u "label".',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'FORMAT JSON SPETGÀ:',
        ...schemaFull,
      ].join('\n');
    case 'gross_net_private':
      return [
        'Ti preparas in JSON privat STRICTAMAIN LOCAL per il calculatur Brut→Net en "ShareSketch".',
        'Analisescha il quito da paja, l’attest da taglia u la bilantscha.',
        '',
        'REGLAS STRICTAS DA PROTECZIUN DA DATAS:',
        '- NAGINS nums reals, adressas, numers fiscals/AVS, IBAN u patruns.',
        '- NA agiunta NAGINS champs "lang" u "region".',
        '- Questa datoteca è localOnly e na vegn mai cundividida.',
        '- Renda sulettamain JSON valaivel senza text supplementar.',
        '',
        'FORMAT JSON SPETGÀ (Brut→Net privat):',
        ...schemaGrossNet,
      ].join('\n');
  }
  },
};
