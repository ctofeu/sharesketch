
export interface UiCatalog {
  appTitle: string;
  appSubtitle: string;
  modelBadge: string;
  languageLabel: string;
  resetButton: string;
  storageBadgeIndexedDb: string;
  storageBadgeMemory: string;
  sectionInputs: string;
  sectionResult: string;
  yearLabel: string;
  ageBracketLabel: string;
  ageBracketNone: string;
  parentALabel: string;
  parentBLabel: string;
  netAnnualLabel: string;
  pctLabel: string;
  contributionPreview: string;
  careShareLabel: string;
  careSharePresets: string;
  careShareFieldA: string;
  careShareFieldB: string;
  countrySectionTitle: string;
  countrySectionHint: string;
  primaryCountryLabel: string;
  midYearSwitchToggle: string;
  period1Label: string;
  period2Label: string;
  fromMonthLabel: string;
  toMonthLabel: string;
  regionLocalLabel: string;
  regionLocalBadge: string;
  regionLocalPlaceholder: string;
  flowTitle: string;
  flowBalanced: string;
  flowAToB: string;
  flowBToA: string;
  annualAmountLabel: string;
  monthlyToggleLabel: string;
  monthlySecondaryLabel: string;
  breakdownTitle: string;
  breakdownContributionA: string;
  breakdownContributionB: string;
  breakdownTotalDemand: string;
  breakdownExpectedA: string;
  breakdownExpectedB: string;
  breakdownDeltaA: string;
  deltaFormulaNote: string;
  shareBarTitle: string;
  btnExportJson: string;
  btnImportJson: string;
  btnCopyUrl: string;
  btnShowQr: string;
  statusUrlCopied: string;
  statusUrlCompacted: string;
  statusUrlTooLong: string;
  statusJsonExported: string;
  statusJsonImported: string;
  statusLoadedFromHash: string;
  statusHashInvalid: string;
  statusMemoryFallback: string;
  statusClipboardError: string;
  qrModalTitle: string;
  qrModalSubtitle: string;
  qrCharCount: string;
  qrCompactedNotice: string;
  qrTooLongTitle: string;
  qrTooLongBody: string;
  qrFallbackExportJson: string;
  qrClose: string;
  importModalTitle: string;
  importModalSubtitle: string;
  importFileLabel: string;
  importPasteLabel: string;
  importPastePlaceholder: string;
  importSubmit: string;
  importCancel: string;
  importErrorPrefix: string;
  jurisdictionLabel: string;
  originalTermLabel: string;
  localRegionBadgePrefix: string;
  backupSectionLabel: string;
  btnExportBackup: string;
  btnImportBackup: string;
  statusBackupExported: string;
  statusBackupImported: string;
  statusBackupInvalid: string;
  privacyFootNote: string;
  calcTitle: string;
  calcPlaceholder: string;
  calcEvalLabel: string;
  calcClearLabel: string;
  calcFormulaToggle: string;
  calcError: string;
  directToChildToggle: string;
  directToChildHint: string;
  directToChildSummary: string;
  directToChildTotalLabel: string;
  childFlowBadge: string;
  spousalSectionTitle: string;
  spousalActiveBadge: string;
  spousalEnableToggle: string;
  spousalModeLabel: string;
  spousalModeManual: string;
  spousalModeDiffPct: string;
  spousalManualAmountLabel: string;
  spousalManualPayerLabel: string;
  spousalDiffPctLabel: string;
  spousalDisclaimerNote: string;
  spousalFlowTitle: string;
  spousalBaseA: string;
  spousalBaseB: string;
  netSummaryTitle: string;
  netSummaryNote: string;
  btnAddChild: string;
  btnRemoveChild: string;
  totalContributionPreview: string;
  perChildBreakdownTitle: string;
  betweenParentsSummaryTitle: string;
  childCountBadge: string;
  slotsTitle: string;
  slotDefaultPrefix: string;
  slotLabelPlaceholder: string;
  slotLabelAria: string;
  btnDuplicateSlot: string;
  btnDeleteSlot: string;
  btnCompareSlots: string;
  compareTitle: string;
  compareWithLabel: string;
  compareMetric: string;
  compareOffsetLabel: string;
  slotsLocalOnlyHint: string;
  btnAddParent: string;
  btnRemoveParent: string;
  participatingParentsLabel: string;
  multiParentCareLabel: string;
  btnEqualSplit: string;
  careShareSumLabel: string;
  interParentFlowTitle: string;
  btnConvertToPercent: string;
  ratioModeBadge: string;
  btnUndo: string;
  btnRedo: string;
  cashSummaryAllChildren: string;
  cashPaysPrefix: string;
  cashReceivesPrefix: string;
  breakdownTotalDemandMulti: string;
  breakdownInKindSuffix: string;
  sectionInputsBase: string;
  ageModeBracket: string;
  ageModeBirth: string;
  birthYearLabel: string;
  birthMonthLabel: string;
  birthDayLabel: string;
  birthOptionalNone: string;
  birthDerivedAgeUnit: string;
  birthMidYearSwitch: string;
  birthPrivacyHint: string;
  spousalTabLabel: string;
  btnAddSpousalTab: string;
  btnRemoveSpousalTab: string;
  spousalSelectSecondHint: string;
  spousalChildDeductionLabel: string;
  spousalPostChildBaseLabel: string;
  btnPromptLibrary: string;
  promptModalTitle: string;
  promptModalSubtitle: string;
  promptPrivacyWarning: string;
  promptTargetParentLabel: string;
  promptCopyBtn: string;
  promptCopiedBtn: string;
  promptOpenImportBtn: string;
  promptBadgePartial: string;
  promptBadgeFull: string;
  statusPartialImported: string;
  importPartialHint: string;
  btnPrivacyLegal: string;
  privacyModalTitle: string;
  privacyLinksHeading: string;
  btnClearAllLocalData: string;
  statusAllLocalDataCleared: string;
  modelSelectLabel: string;
  modelGenericOption: string;
  modelAtV1Option: string;
  modelDeV1Option: string;
  modelChV1Option: string;
  modelLiV1Option: string;
  modelLuV1Option: string;
  modelBeV1Option: string;
  modelItV1Option: string;
  modelFrV1Option: string;
  modelNlV1Option: string;
  modelIeV1Option: string;
  modelMtV1Option: string;
  modelUkV1Option: string;
  modelUsV1Option: string;
  modelCaV1Option: string;
  modelAuV1Option: string;
  nationalChildDetailsTitle: string;
  childOwnIncomeLabel: string;
  childcareCostLabel: string;
  benefitRecipientLabel: string;
  benefitRecipientDefault: string;
  benefitRecipientSplit: string;
  employmentStatusLabel: string;
  employmentEmployed: string;
  employmentNotEmployed: string;
  livingCostAnnualLabel: string;
  otherChildObligationsLabel: string;
  autoObligationsLabel: string;
  autoObligationsHint: string;
  obligationChildSingular: string;
  obligationChildPlural: string;
  obligationSpousalSingular: string;
  obligationSpousalPlural: string;
  warningsTitle: string;
  shortfallTitle: string;
  traceTitle: string;
  promptBadgePrivate: string;
  btnOpenGrossNet: string;
  grossNetTriggerTitle: string;
  grossNetModalTitle: string;
  grossNetModalSubtitle: string;
  grossNetPrivacyBanner: string;
  grossNetDisclaimer: string;
  grossNetCountryLabel: string;
  grossNetYearLabel: string;
  grossNetModeEmployed: string;
  grossNetModeSelfEmployed: string;
  grossNetModeCombined: string;
  grossNetEmployedGrossLabel: string;
  grossNetPaymentsLabel: string;
  grossNetMonthlyHintPrefix: string;
  grossNetProfitModeLabel: string;
  grossNetProfitDirect: string;
  grossNetProfitRevExp: string;
  grossNetProfitThreeYear: string;
  grossNetProfitAnnualLabel: string;
  grossNetRevenueLabel: string;
  grossNetExpensesLabel: string;
  grossNetYearProfitLabel: string;
  grossNetReliefsTitle: string;
  grossNetExtraDeductibleLabel: string;
  grossNetExtraCreditLabel: string;
  grossNetCustomMaintAdjLabel: string;
  grossNetCustomMaintAdjHint: string;
  grossNetAtFaboModeLabel: string;
  grossNetAtFaboNone: string;
  grossNetAtFaboHalf: string;
  grossNetAtFaboFull: string;
  grossNetAtChildrenU18Label: string;
  grossNetAtChildren18PlusLabel: string;
  grossNetAtUhabChildrenLabel: string;
  grossNetAtSingleParentLabel: string;
  grossNetAtPendlerpauschaleLabel: string;
  grossNetAtPendlereuroLabel: string;
  grossNetAtGrundfreibetragLabel: string;
  grossNetAtCustomSvLabel: string;
  grossNetDeTaxClassLabel: string;
  grossNetDeSingleParentChildrenLabel: string;
  grossNetDeChurchTaxLabel: string;
  grossNetDeKvZusatzLabel: string;
  grossNetDePvChildrenLabel: string;
  grossNetDeWorkExpensesModeLabel: string;
  grossNetDeWorkExpensesAuto: string;
  grossNetDeWorkExpensesCustom: string;
  grossNetDeWorkExpensesNone: string;
  grossNetDeCustomWorkExpensesLabel: string;
  grossNetDeSelfVorsorgeLabel: string;
  grossNetChAgeBandLabel: string;
  grossNetChTaxRateOverrideLabel: string;
  grossNetChTaxRatePlaceholder: string;
  grossNetChPillar3aLabel: string;
  grossNetChChildDeductionLabel: string;
  grossNetChCustomBvgLabel: string;
  grossNetActualNetTitle: string;
  grossNetMaintNetTitle: string;
  grossNetPerMonthSuffix: string;
  grossNetPerYearSuffix: string;
  grossNetDeltaLabel: string;
  grossNetWaterfallTitle: string;
  grossNetStepGrossTotal: string;
  grossNetStepSocialSecurity: string;
  grossNetStepGrundfreibetrag: string;
  grossNetStepPendlerpauschale: string;
  grossNetStepEntlastungsbetrag: string;
  grossNetStepPillar3a: string;
  grossNetStepChildDeduction: string;
  grossNetStepExtraDeductible: string;
  grossNetStepTaxableBase: string;
  grossNetStepIncomeTax: string;
  grossNetStepTaxCredits: string;
  grossNetStepFamilienbonusPlus: string;
  grossNetStepUnterhaltsabsetzbetrag: string;
  grossNetStepWorkExpenses: string;
  grossNetStepCustomMaintAdj: string;
  grossNetBtnExportPrivate: string;
  grossNetBtnImportPrivate: string;
  grossNetBtnDeletePrivate: string;
  grossNetBtnApplyMaintenance: string;
  grossNetBtnApplyActual: string;
  grossNetImportFileLabel: string;
  grossNetImportPastePlaceholder: string;
  grossNetImportSubmit: string;
  grossNetStatusExported: string;
  grossNetStatusImported: string;
  grossNetStatusDeleted: string;
  grossNetStatusApplied: string;
  gnPrivacyOneLine: string;
  gnPositionsHeading: string;
  gnPositionsHint: string;
  gnPositionTypeLabel: string;
  gnKindEmployed: string;
  gnKindSelfEmployed: string;
  gnKindChildcare: string;
  gnKindUnemployment: string;
  gnKindOtherTaxable: string;
  gnKindOtherNet: string;
  gnBasisGross: string;
  gnBasisNet: string;
  gnBtnRemovePosition: string;
  gnAddPositionLabel: string;
  gnQuickAddChildcare: string;
  gnQuickAddUnemployment: string;
  gnOverviewHeading: string;
  gnColPosition: string;
  gnColShare: string;
  gnColNetYear: string;
  gnColNetMonth: string;
  gnOverviewTotalLabel: string;
  gnActualNetInline: string;
  gnBtnApplyNet: string;
  compareCurrencyMismatchPrefix: string;
  compareCurrencyMismatchSuffix: string;
  scenarioCurrencyLabel: string;
  countryLockedHint: string;
  regionHintAt: string;
  regionHintDe: string;
  regionHintCh: string;
  regionHintLi: string;
  regionHintLu: string;
  regionHintBe: string;
  regionHintIt: string;
  regionHintFr: string;
  regionHintNl: string;
  regionHintIe: string;
  regionHintMt: string;
  regionHintGb: string;
  regionHintUs: string;
  regionHintCa: string;
  regionHintAu: string;
  regionHintGeneric: string;
  midYearSwitchExplanation: string;
  gnFxRateLabel: string;
  gnConvertToScenarioLabel: string;
  gnBtnApplyConvertedLabel: string;
  gnApproxCountryNotice: string;
  currencySwitchWarnPrefix: string;
  currencySwitchWarnSuffix: string;
  gnBtnFetchEcbLatest: string;
  gnBtnFetchEcbYearAvg: string;
  gnFxLoading: string;
  gnFxQuoteLatestPrefix: string;
  gnFxQuoteAvgPrefix: string;
  gnFxOptInHint: string;
  gnFxFetchErrorPrefix: string;
  gnFieldAmountLabel: string;
  gnFieldMultiplierLabel: string;
  carryOverNoticePrefix: string;
  carryOverNoticeSuffix: string;
  taxCreditRecipientLabel: string;
  taxCreditRecipientSplit: string;
  benefitsCardTitle: string;
  benefitsColMeasure: string;
  benefitsColAnnual: string;
  benefitsColRecipient: string;
  benefitsPayoutTotalsLabel: string;
  benefitsPoolCheckbox: string;
  benefitsPoolHint: string;
  benefitsPoolResultTitle: string;
  benefitsPoolFormulaLabel: string;
  benefitLabelAtFbhKab: string;
  benefitLabelAtSchulstart: string;
  benefitLabelAtFabo: string;
  benefitLabelAtUhab: string;
  benefitLabelDeKindergeld: string;
  benefitLabelChFamilienzulage: string;
  benefitLabelLiFamilienzulage: string;
  benefitLabelLuAllocation: string;
  benefitLabelBeKindergeld: string;
  benefitLabelItAssegnoUnico: string;
  benefitLabelItBzLandeskindergeld: string;
  benefitLabelFrCaf: string;
  benefitLabelNlKinderbijslag: string;
  benefitLabelIeChildBenefit: string;
  benefitLabelMtAllowance: string;
  benefitLabelUkChildBenefit: string;
  benefitLabelUsCtc: string;
  benefitLabelCaCcb: string;
  benefitLabelAuFtb: string;
  btnPrintPdf: string;
  printSheetTitle: string;
  printGeneratedOn: string;
  printParentsHeading: string;
  printChildrenHeading: string;
  printResultsHeading: string;
  printColAge: string;
  printColCare: string;
  printPrivateExcludedNote: string;
  printQrCaption: string;
  printQrTooLongNote: string;
  chBreakdownTitle: string;
  chColBarunterhalt: string;
  chColBetreuungsunterhalt: string;
  chColSurplus: string;
  chMankoShortfallPrefix: string;
  spousalNationalModeLabel: string;
  spousalSketchAt33: string;
  spousalSketchAt40: string;
  spousalSketchDe45: string;
  spousalSketchDe50: string;
  spousalSketchChTwoStage: string;
  spousalSketchLi33: string;
  spousalSketchLi40: string;
  spousalSketchLu33: string;
  spousalSketchBe33: string;
  spousalSketchIt30: string;
  spousalSketchFr30: string;
  spousalSketchNl30: string;
  spousalSketchIe30: string;
  spousalSketchMt30: string;
  spousalSketchUk30: string;
  spousalSketchUs30: string;
  spousalSketchCa30: string;
  spousalSketchAu30: string;
  spousalNationalSwitchManualHint: string;
  spousalDiffPresetsLabel: string;
  childSpecialNeedsLabel: string;
  specialNeedsCardTitle: string;
  specialNeedsCardHint: string;
  specialNeedsColTotal: string;
  specialNeedsColSplit: string;
  specialNeedsTotalsLabel: string;
  skipToMainLabel: string;
  themeToggleLabel: string;
  themeLight: string;
  themeDark: string;
  expandLabel: string;
  collapseLabel: string;
  deltaPositivePrefix: string;
  deltaNegativePrefix: string;
  exportScopeLabel: string;
  exportScopeAll: string;
  exportScopeGroupChildren: string;
  exportScopeGroupParents: string;
  exportScopeChildPrefix: string;
  exportScopeParentPrefix: string;
  exportScopeIncludedPrefix: string;
  exportScopeExcludedPrefix: string;
  exportScopeRenumberHint: string;
  exportScopeObligationsHint: string;
  exportScopeQrBadge: string;
  exampleSelectPlaceholder: string;
  exampleResidenz: string;
  exampleWechselmodell: string;
  examplePatchwork: string;
  statusExampleLoaded: string;
  grossNetUsHohLabel: string;
  grossNetFrChildPartsLabel: string;
  modelEsV1Option: string;
  modelNzV1Option: string;
  modelDkV1Option: string;
  modelSeV1Option: string;
  modelNoV1Option: string;
  modelFiV1Option: string;
  modelIsV1Option: string;
  benefitLabelEsInfancia: string;
  benefitLabelNzFtc: string;
  benefitLabelDkYdelse: string;
  benefitLabelSeBarnbidrag: string;
  benefitLabelNoBarnetrygd: string;
  benefitLabelFiLapsilisa: string;
  benefitLabelIsBarnabatur: string;
  spousalSketchEs30: string;
  spousalSketchNz30: string;
  spousalSketchDk30: string;
  spousalSketchSe30: string;
  spousalSketchNo30: string;
  spousalSketchFi30: string;
  spousalSketchIs30: string;
  modelHrV1Option: string;
  modelBaV1Option: string;
  modelRsV1Option: string;
  modelMeV1Option: string;
  modelSiV1Option: string;
  benefitLabelHrDoplatak: string;
  benefitLabelBaDodatak: string;
  benefitLabelRsDodatak: string;
  benefitLabelMeDodatak: string;
  benefitLabelSiDodatak: string;
  spousalSketchHr30: string;
  spousalSketchBa30: string;
  spousalSketchRs30: string;
  spousalSketchMe30: string;
  spousalSketchSi30: string;
  ageTransitionTitle: string;
  ageTransitionAgeSuffix: string;
  ageTransitionFromPrefix: string;
  countryHintPrefix: string;
  countryHintSwitchButton: string;
  countryHintRecommendedGroup: string;
  incomeInputModeLabel: string;
  incomeInputAnnual: string;
  incomeInputMonthly: string;
  netMonthlyLabel: string;
  modelGroupDach: string;
  modelGroupEurope: string;
  modelGroupGlobal: string;
  emptyStartHint: string;
  statusResetWithUndo: string;
  shareFallbackLabel: string;
  btnNativeShare: string;
  nativeShareText: string;
  statusPresetSlotsFull: string;
  tableSourceLinkLabel: string;
  statusUpdatedInOtherTab: string;
  btnReloadStore: string;
}

export const UI_CORE: Readonly<Record<'de' | 'en', UiCatalog>> = {
  de: {
    appTitle: 'ShareSketch',
    appSubtitle: 'Szenario- und Ausgleichsrechner (lokal & pseudonymisiert)',
    modelBadge: 'Modell: generic_v1',
    languageLabel: 'Sprache',
    resetButton: 'Zurücksetzen',
    storageBadgeIndexedDb: 'Lokal gespeichert (IndexedDB)',
    storageBadgeMemory: 'Nur Arbeitsspeicher (Fallback)',
    sectionInputs: 'Eingaben (Betrachtungsjahr)',
    sectionResult: 'Ausgleich & Flussrichtung',
    yearLabel: 'Betrachtungsjahr',
    ageBracketLabel: 'Altersgruppe (optional)',
    ageBracketNone: 'Keine Angabe',
    parentALabel: 'Elternteil A (parent_a)',
    parentBLabel: 'Elternteil B (parent_b)',
    netAnnualLabel: 'Netto-Gesamtjahresbetrag',
    pctLabel: 'Prozentteil für Kind (%)',
    contributionPreview: 'Rechnerischer Beitrag',
    careShareLabel: 'Betreuungsschlüssel (Summe 100 %)',
    careSharePresets: 'Schnellwahl',
    careShareFieldA: 'parent_a (Anteil / %)',
    careShareFieldB: 'parent_b (Anteil / %)',
    countrySectionTitle: 'Land, Region & Landeswechsel',
    countrySectionHint: 'Steuert die passende Währung, regionale Richtwerte und optionale Umzüge im Betrachtungsjahr.',
    primaryCountryLabel: 'Land (ISO-2)',
    midYearSwitchToggle: 'Unterjähriger Landeswechsel (optional, cp)',
    period1Label: 'Zeitraum 1',
    period2Label: 'Zeitraum 2',
    fromMonthLabel: 'Von (JJJJ-MM)',
    toMonthLabel: 'Bis (JJJJ-MM)',
    regionLocalLabel: 'Region (z. B. AT-9, DE-BY)',
    regionLocalBadge: 'Nur lokal',
    regionLocalPlaceholder: 'AT-9',
    flowTitle: 'Flussrichtung',
    flowBalanced: 'Ausgeglichen',
    flowAToB: 'parent_a → parent_b',
    flowBToA: 'parent_b → parent_a',
    annualAmountLabel: 'Ausgleich (Gesamtjahresbetrag)',
    monthlyToggleLabel: 'Monatswert (÷ 12) als Orientierung anzeigen',
    monthlySecondaryLabel: 'Orientierungswert pro Monat (÷ 12, unverbindlich)',
    breakdownTitle: 'Rechenweg (generic_v1)',
    breakdownContributionA: 'Beitrag parent_a',
    breakdownContributionB: 'Beitrag parent_b',
    breakdownTotalDemand: 'Gesamtbedarf (contributionA + contributionB)',
    breakdownExpectedA: 'Erwartet nach Betreuung (parent_a)',
    breakdownExpectedB: 'Erwartet nach Betreuung (parent_b)',
    breakdownDeltaA: 'deltaA (contributionA − expectedByCareA)',
    deltaFormulaNote: 'Positiv: parent_a zahlt an parent_b · Negativ: parent_b zahlt an parent_a',
    shareBarTitle: 'Teilen & Export',
    btnExportJson: 'JSON exportieren',
    btnImportJson: 'JSON importieren',
    btnCopyUrl: 'URL-Link kopieren',
    btnShowQr: 'QR-Code anzeigen',
    statusUrlCopied: 'Share-Link wurde in die Zwischenablage kopiert.',
    statusUrlCompacted: 'Share-Link kopiert (cp wurde wegen 2500-Zeichen-Limit gekürzt).',
    statusUrlTooLong: 'URL überschreitet das Limit von 2500 Zeichen — bitte JSON exportieren.',
    statusJsonExported: 'JSON-Szenario wurde exportiert (ohne lang/region).',
    statusJsonImported: 'JSON-Szenario wurde erfolgreich geladen.',
    statusLoadedFromHash: 'Szenario aus URL-Hash geladen.',
    statusHashInvalid: 'URL-Hash konnte nicht geladen werden (ungültiges Format).',
    statusMemoryFallback: 'IndexedDB ist blockiert — Daten werden nur temporär im Arbeitsspeicher gehalten.',
    statusClipboardError: 'Kopieren nicht möglich. Bitte den Link aus dem QR-Dialog kopieren.',
    qrModalTitle: 'QR-Code teilen',
    qrModalSubtitle: 'Identische URL wie „URL-Link kopieren“ (Fehlerkorrektur L).',
    qrCharCount: 'Länge',
    qrCompactedNotice: 'Hinweis: Unterjährige Landeswechsel (cp) wurden gekürzt, um das 2500-Zeichen-Limit einzuhalten.',
    qrTooLongTitle: 'URL zu lang für QR-Code',
    qrTooLongBody: 'Das Szenario überschreitet das sichere Limit von 2500 Zeichen. Nutzen Sie den JSON-Export als Fallback.',
    qrFallbackExportJson: 'Als JSON exportieren',
    qrClose: 'Schließen',
    importModalTitle: 'JSON importieren',
    importModalSubtitle: 'Strikte Schema-Prüfung (v: 1, v: 2 oder Teil-Import mit partial: true; ohne lang/region/Klarnamen).',
    importFileLabel: 'JSON-Datei auswählen',
    importPasteLabel: 'Oder JSON direkt einfügen',
    importPastePlaceholder: '{"v":1,"modelId":"generic_v1",...}',
    importSubmit: 'Validieren & laden',
    importCancel: 'Abbrechen',
    importErrorPrefix: 'Import abgelehnt:',
    jurisdictionLabel: 'Kontext',
    originalTermLabel: 'Originalbegriff',
    localRegionBadgePrefix: 'Region (nur lokal)',
    backupSectionLabel: 'Lokales Store-Backup (nur lokal — nicht in #s= / QR)',
    btnExportBackup: 'Store Backup (JSON)',
    btnImportBackup: 'Backup laden',
    statusBackupExported: 'Lokales Store-Backup (JSON) exportiert (inkl. lokaler Region; nicht zum Teilen über #s=/QR).',
    statusBackupImported: 'Lokales Store-Backup wurde geladen.',
    statusBackupInvalid: 'Ungültiges lokales Store-Backup.',
    privacyFootNote: 'Client-only · Keine Klarnamen, keine Server-Übertragung · Sprache wird nicht im Share-Payload gespeichert.',
    calcTitle: 'Taschenrechner',
    calcPlaceholder: 'z. B. (48000 * 0,2) - (16800 * 0,57)',
    calcEvalLabel: 'Berechnen',
    calcClearLabel: 'Leeren',
    calcFormulaToggle: 'Ergebnis-Rechnung einfügen',
    calcError: 'Ungültiger Ausdruck oder Division durch 0.',
    directToChildToggle: 'Zahlung direkt an child_1 (z. B. 19+ / eigener Haushalt)',
    directToChildHint: 'Alle beteiligten Elternteile zahlen ihren Beitrag direkt an child_1 — der Betreuungsschlüssel ist in diesem Modus inaktiv.',
    directToChildSummary: 'Direktzahlung an child_1',
    directToChildTotalLabel: 'Gesamtbetrag an child_1 (Jahr)',
    childFlowBadge: 'Kindesunterhalt',
    spousalSectionTitle: 'Ehegattenunterhalt (optional)',
    spousalActiveBadge: 'Aktiv',
    spousalEnableToggle: 'Ehegattenunterhalt als separaten Posten einbeziehen',
    spousalModeLabel: 'Berechnungsart',
    spousalModeManual: 'Fester Jahresbetrag',
    spousalModeDiffPct: 'Einkommensdifferenz (%)',
    spousalManualAmountLabel: 'Jahresbetrag',
    spousalManualPayerLabel: 'Zahlungsrichtung',
    spousalDiffPctLabel: 'Anteil an Nettodifferenz nach Kindesunterhalt (%)',
    spousalDisclaimerNote: 'Unverbindliche Skizze — Ehegattenunterhalt folgt je nach Land (AT/DE/CH) stark unterschiedlichen Regeln.',
    spousalFlowTitle: 'Ehegattenunterhalt (separat)',
    spousalBaseA: 'Basis nach Kindesunterhalt (parent_a)',
    spousalBaseB: 'Basis nach Kindesunterhalt (parent_b)',
    netSummaryTitle: 'Informative Gesamtsumme (parent_a ↔ parent_b)',
    netSummaryNote: 'Rein informativ — Kindes- und Ehegattenunterhalt sind rechtlich getrennte Ansprüche.',
    btnAddChild: '+ Kind hinzufügen',
    btnRemoveChild: 'Kind entfernen',
    totalContributionPreview: 'Summe alle Kinder',
    perChildBreakdownTitle: 'Übersicht je Kind',
    betweenParentsSummaryTitle: 'Ausgleich zwischen Eltern (parent_a ↔ parent_b)',
    childCountBadge: 'Kinder',
    slotsTitle: 'Entwürfe',
    slotDefaultPrefix: 'Variante',
    slotLabelPlaceholder: 'Bezeichnung (lokal, z. B. Variante A)',
    slotLabelAria: 'Lokale Szenario-Bezeichnung',
    btnDuplicateSlot: '+ Duplizieren',
    btnDeleteSlot: 'Entwurf löschen',
    btnCompareSlots: 'Vergleichen',
    compareTitle: 'Variantenvergleich (Δ = Vergleich − Aktiv)',
    compareWithLabel: 'Mit:',
    compareMetric: 'Kennzahl',
    compareOffsetLabel: 'Ausgleich A↔B',
    slotsLocalOnlyHint: 'Entwürfe & Bezeichnungen bleiben rein lokal (nicht im Share-Link/QR).',
    btnAddParent: '+ Elternteil',
    btnRemoveParent: 'Elternteil entfernen',
    participatingParentsLabel: 'Beteiligte Elternteile (min. 2)',
    multiParentCareLabel: 'Betreuungsanteile (Summe 100 %)',
    btnEqualSplit: 'Gleichmäßig',
    careShareSumLabel: 'Summe',
    interParentFlowTitle: 'Ausgleich',
    btnConvertToPercent: 'In % umrechnen',
    ratioModeBadge: 'Relation',
    btnUndo: 'Rückgängig',
    btnRedo: 'Wiederholen',
    cashSummaryAllChildren: 'Ausgleich (alle Kinder)',
    cashPaysPrefix: 'zahlt',
    cashReceivesPrefix: 'erhält',
    breakdownTotalDemandMulti: 'Gesamtbedarf (alle Beiträge)',
    breakdownInKindSuffix: 'inkl. Betreuung',
    sectionInputsBase: 'Eingaben',
    ageModeBracket: 'Altersgruppe',
    ageModeBirth: 'Geburtsdatum',
    birthYearLabel: 'Jahr',
    birthMonthLabel: 'Monat (opt.)',
    birthDayLabel: 'Tag (opt.)',
    birthOptionalNone: '–',
    birthDerivedAgeUnit: 'J.',
    birthMidYearSwitch: 'Wechsel im Jahr',
    birthPrivacyHint:
      'Hinweis: Geburtsdaten werden im Share-Link mitübertragen; für maximale Datensparsamkeit genügt Altersgruppe oder Geburtsjahr.',
    spousalTabLabel: 'Ehegattenunterhalt',
    btnAddSpousalTab: '+ Ehegattenunterhalt',
    btnRemoveSpousalTab: 'Ehegattenunterhalt entfernen',
    spousalSelectSecondHint:
      'Bitte ein zweites Elternteil für den Ehegattenunterhalt auswählen.',
    spousalChildDeductionLabel: 'Abzug Kindesunterhalt',
    spousalPostChildBaseLabel: 'Basis nach Kindesunterhalt',
    btnPromptLibrary: 'Vorlagen / Prompts',
    promptModalTitle: 'Vorlagenbibliothek (KI-Prompts)',
    promptModalSubtitle: 'Kopierbare Prompts für Steuerbescheid, Vergleich oder Kalender — anonymisierte JSON-Ausgabe für den Import.',
    promptPrivacyWarning: 'Wichtig: Schwärze Klarnamen, Adressen, Steuernummern, SVNR/AHV und IBANs vor dem Hochladen in externe KI-Dienste!',
    promptTargetParentLabel: 'Ziel-Elternteil',
    promptCopyBtn: 'Prompt kopieren',
    promptCopiedBtn: 'Kopiert!',
    promptOpenImportBtn: 'Direkt zu JSON-Import',
    promptBadgePartial: 'Teil-Import (partial: true)',
    promptBadgeFull: 'Voll-Import (v: 2)',
    statusPartialImported: 'Teil-Import wurde erfolgreich in den aktiven Entwurf übernommen.',
    importPartialHint: 'Unterstützt auch Markdown-Codeblöcke (```json ... ```) und Teil-Importe ("partial": true).',
    btnPrivacyLegal: 'Datenschutz & Rechtliches',
    privacyModalTitle: 'Datenschutz, Rechtliches & Quellen',
    privacyLinksHeading: 'Offizielle Gesetzgeber- & Behörden-Links',
    btnClearAllLocalData: 'Alle lokalen Daten löschen',
    statusAllLocalDataCleared: 'Alle lokal gespeicherten Entwürfe wurden gelöscht.',
    modelSelectLabel: 'Rechenmodell',
    modelGenericOption: 'Generisch – alle übrigen Länder (generic_v1)',
    modelAtV1Option: 'Österreich (at_v1 · Entwurf)',
    modelDeV1Option: 'Deutschland (de_v1 · Entwurf)',
    modelChV1Option: 'Schweiz (ch_v1 · Entwurf)',
    modelLiV1Option: 'Liechtenstein (li_v1 · Entwurf)',
    modelLuV1Option: 'Luxemburg (lu_v1 · Entwurf)',
    modelBeV1Option: 'Belgien (be_v1 · Entwurf)',
    modelItV1Option: 'Italien (it_v1 · Entwurf)',
    modelFrV1Option: 'Frankreich (fr_v1 · Entwurf)',
    modelNlV1Option: 'Niederlande (nl_v1 · Entwurf)',
    modelIeV1Option: 'Irland (ie_v1 · Entwurf)',
    modelMtV1Option: 'Malta (mt_v1 · Entwurf)',
    modelUkV1Option: 'Vereinigtes Königreich (uk_v1 · Entwurf)',
    modelUsV1Option: 'USA (us_v1 · Entwurf)',
    modelCaV1Option: 'Kanada (ca_v1 · Entwurf)',
    modelAuV1Option: 'Australien (au_v1 · Entwurf)',
    nationalChildDetailsTitle: 'Optionale Details für Landesmodell',
    childOwnIncomeLabel: 'Eigenes Einkommen Kind / Jahr',
    childcareCostLabel: 'Fremdbetreuungskosten / Jahr',
    benefitRecipientLabel: 'Bezieher Familienleistung',
    benefitRecipientDefault: 'Standard (betreuender Teil)',
    benefitRecipientSplit: 'Geteilt',
    employmentStatusLabel: 'Erwerbsstatus',
    employmentEmployed: 'Erwerbstätig',
    employmentNotEmployed: 'Nicht erwerbstätig',
    livingCostAnnualLabel: 'Wohn- & Krankenkassenkosten / Jahr',
    otherChildObligationsLabel: 'Weitere Kinder außerhalb dieses Szenarios',
    autoObligationsLabel: 'Aus Tabs berücksichtigt',
    autoObligationsHint: 'Kinder & Ehegatten aus den Tabs oben werden automatisch gezählt.',
    obligationChildSingular: 'Kind',
    obligationChildPlural: 'Kinder',
    obligationSpousalSingular: 'Ehegatte',
    obligationSpousalPlural: 'Ehegatten',
    warningsTitle: 'Hinweise & Warnungen',
    shortfallTitle: 'Mangelfall / Manko / Belastungsgrenze',
    traceTitle: 'Rechenschritte (Trace)',
    promptBadgePrivate: 'Nur lokal (Brutto→Netto)',
    btnOpenGrossNet: 'Brutto→Netto',
    grossNetTriggerTitle: 'Privaten Brutto-Netto-Rechner für dieses Elternteil öffnen (nur lokal)',
    grossNetModalTitle: 'Privater Brutto-Netto-Rechner',
    grossNetModalSubtitle: 'Nur für dieses Elternteil — optional, lokal gespeichert & nicht im Share-Link enthalten.',
    grossNetPrivacyBanner: 'Privat & strikt lokal: Eingaben und Exporte landen niemals in #s=, QR-Code, Share-JSON oder Standard-Backup.',
    grossNetDisclaimer: 'Szenario-Entwurf (unverbindlich) — Orientierungswert, kein Steuer- oder Rechtsrat, ersetzt keinen Steuerbescheid und keine offizielle Lohn-/Einkommensteuerberechnung.',
    grossNetCountryLabel: 'Steuerland',
    grossNetYearLabel: 'Jahr',
    grossNetModeEmployed: 'Unselbstständig',
    grossNetModeSelfEmployed: 'Selbstständig',
    grossNetModeCombined: 'Kombiniert',
    grossNetEmployedGrossLabel: 'Jahresbrutto (unselbstständig)',
    grossNetPaymentsLabel: 'Gehaltszahlungen / Jahr',
    grossNetMonthlyHintPrefix: 'entspricht ca.',
    grossNetProfitModeLabel: 'Gewinnermittlung',
    grossNetProfitDirect: 'Direkt',
    grossNetProfitRevExp: 'Einnahmen − Ausgaben',
    grossNetProfitThreeYear: '3-Jahres-Schnitt',
    grossNetProfitAnnualLabel: 'Jahresgewinn (vor ESt/SVS)',
    grossNetRevenueLabel: 'Einnahmen / Jahr',
    grossNetExpensesLabel: 'Ausgaben / Jahr',
    grossNetYearProfitLabel: 'Jahr',
    grossNetReliefsTitle: 'Steuerliche Erleichterungen & Anpassungen',
    grossNetExtraDeductibleLabel: 'Sonstige absetzbare Beträge / Jahr',
    grossNetExtraCreditLabel: 'Sonstige Steuerabsetzbeträge / Jahr',
    grossNetCustomMaintAdjLabel: 'Unterhalts-Anpassung (+/−) / Jahr',
    grossNetCustomMaintAdjHint: 'z. B. berufsbedingte Schulden (negativ) oder Nebeneinkünfte/Sachbezug (positiv).',
    grossNetAtFaboModeLabel: 'Familienbonus Plus',
    grossNetAtFaboNone: 'Keiner',
    grossNetAtFaboHalf: 'Halb (50 %)',
    grossNetAtFaboFull: 'Voll (100 %)',
    grossNetAtChildrenU18Label: 'Kinder < 18 J.',
    grossNetAtChildren18PlusLabel: 'Kinder 18+ J.',
    grossNetAtUhabChildrenLabel: 'Unterhaltsabsetzbetrag (Kinder)',
    grossNetAtSingleParentLabel: 'AVAB / AEAB (Alleinverdiener/-erzieher)',
    grossNetAtPendlerpauschaleLabel: 'Pendlerpauschale / Jahr',
    grossNetAtPendlereuroLabel: 'Pendlereuro / Jahr',
    grossNetAtGrundfreibetragLabel: '15 % Grundfreibetrag (§ 10 EStG) berücksichtigen',
    grossNetAtCustomSvLabel: 'Eigene SV-Summe / Jahr (optional, z. B. Differenzvorschreibung)',
    grossNetDeTaxClassLabel: 'Steuerklasse (Orientierung)',
    grossNetDeSingleParentChildrenLabel: 'Kinder im Haushalt (§ 24b)',
    grossNetDeChurchTaxLabel: 'Kirchensteuer',
    grossNetDeKvZusatzLabel: 'KV-Zusatzbeitrag (%)',
    grossNetDePvChildrenLabel: 'Kinder für Pflegeversicherung',
    grossNetDeWorkExpensesModeLabel: 'Berufsbedingte Aufwendungen',
    grossNetDeWorkExpensesAuto: '5 % (50–150 €/Mo)',
    grossNetDeWorkExpensesCustom: 'Eigener Betrag',
    grossNetDeWorkExpensesNone: 'Keine',
    grossNetDeCustomWorkExpensesLabel: 'Eigene berufsbed. Aufwendungen / Jahr',
    grossNetDeSelfVorsorgeLabel: 'Vorsorge / KV / RV (selbstständig) / Jahr',
    grossNetChAgeBandLabel: 'BVG-Altersgruppe',
    grossNetChTaxRateOverrideLabel: 'Effektiver Steuersatz (%) (optional)',
    grossNetChTaxRatePlaceholder: 'Schätzung',
    grossNetChPillar3aLabel: 'Säule 3a / Jahr',
    grossNetChChildDeductionLabel: 'Kinder für Steuerabzug',
    grossNetChCustomBvgLabel: 'Eigener BVG-Beitrag / Jahr (optional)',
    grossNetActualNetTitle: 'Kontonetto (inkl. Boni/Absetzbeträge)',
    grossNetMaintNetTitle: 'Unterhaltsrelevantes Jahresnetto',
    grossNetPerMonthSuffix: '/ Monat',
    grossNetPerYearSuffix: '/ Jahr',
    grossNetDeltaLabel: 'Differenz Unterhalt vs. Konto',
    grossNetWaterfallTitle: 'Berechnungsschritte im Detail',
    grossNetStepGrossTotal: 'Brutto / Gewinn gesamt',
    grossNetStepSocialSecurity: 'Sozialversicherung / Vorsorge',
    grossNetStepGrundfreibetrag: 'Grundfreibetrag (15 %)',
    grossNetStepPendlerpauschale: 'Pendlerpauschale',
    grossNetStepEntlastungsbetrag: 'Entlastungsbetrag (§ 24b)',
    grossNetStepPillar3a: 'Säule 3a',
    grossNetStepChildDeduction: 'Kinderabzug (Schätzung)',
    grossNetStepExtraDeductible: 'Sonstige Abzüge',
    grossNetStepTaxableBase: 'Steuerbasis (zvE)',
    grossNetStepIncomeTax: 'Einkommensteuer (inkl. Soli/KiSt)',
    grossNetStepTaxCredits: 'Absetzbeträge angewandt',
    grossNetStepFamilienbonusPlus: 'davon Familienbonus Plus',
    grossNetStepUnterhaltsabsetzbetrag: 'davon Unterhaltsabsetzbetrag',
    grossNetStepWorkExpenses: 'Berufsbedingte Aufwendungen',
    grossNetStepCustomMaintAdj: 'Eigene Unterhalts-Anpassung',
    grossNetBtnExportPrivate: 'Privat exportieren (JSON)',
    grossNetBtnImportPrivate: 'Privat importieren',
    grossNetBtnDeletePrivate: 'Privatdaten löschen',
    grossNetBtnApplyMaintenance: 'Unterhaltsrelevantes Netto übernehmen',
    grossNetBtnApplyActual: 'Kontonetto übernehmen',
    grossNetImportFileLabel: 'Private JSON-Datei wählen',
    grossNetImportPastePlaceholder: '{"kind":"sharesketch_gross_net_private","v":1,"localOnly":true,...}',
    grossNetImportSubmit: 'Prüfen & laden',
    grossNetStatusExported: 'Privates Brutto-Netto-JSON heruntergeladen (nur lokal).',
    grossNetStatusImported: 'Privates Brutto-Netto-JSON erfolgreich geladen.',
    grossNetStatusDeleted: 'Gespeicherte Privatdaten für dieses Elternteil wurden gelöscht.',
    grossNetStatusApplied: 'Jahresnetto wurde in das Szenario übernommen.',
    gnPrivacyOneLine: 'Nur lokal für dieses Elternteil — nicht im Share-Link, QR-Code oder Backup.',
    gnPositionsHeading: 'Einkommenspositionen',
    gnPositionsHint: 'Betrag × Anzahl (z. B. 14, 12, 6, 4,5 oder 1)',
    gnPositionTypeLabel: 'Art der Position',
    gnKindEmployed: 'Unselbstständig',
    gnKindSelfEmployed: 'Selbstständig',
    gnKindChildcare: 'Kinderbetreuungsgeld / Elterngeld',
    gnKindUnemployment: 'Arbeitslosengeld / ALV',
    gnKindOtherTaxable: 'Sonstiges (steuerpflichtig)',
    gnKindOtherNet: 'Sonstiges (Netto)',
    gnBasisGross: 'Brutto',
    gnBasisNet: 'Netto',
    gnBtnRemovePosition: 'Position entfernen',
    gnAddPositionLabel: 'Hinzufügen:',
    gnQuickAddChildcare: 'KBG / Elterngeld',
    gnQuickAddUnemployment: 'Arbeitslosengeld',
    gnOverviewHeading: 'Übersicht (Anteile & Nettobeitrag)',
    gnColPosition: 'Position',
    gnColShare: 'Anteil',
    gnColNetYear: 'Netto / Jahr',
    gnColNetMonth: 'Netto / Monat',
    gnOverviewTotalLabel: 'Gesamt (unterhaltsrelevant)',
    gnActualNetInline: 'Kontonetto (zum Vergleich)',
    gnBtnApplyNet: 'Netto übernehmen',
    compareCurrencyMismatchPrefix: 'Unterschiedliche Währungen',
    compareCurrencyMismatchSuffix: '— Differenzen werden nicht verrechnet.',
    scenarioCurrencyLabel: 'Währung',
    countryLockedHint: 'Fest an das gewählte Rechenmodell oben gekoppelt. Zum Ändern oben das Rechenmodell wechseln.',
    regionHintAt: 'Rein informativ (AT-1 bis AT-9) — österreichische Unterhaltssätze gelten bundesweit.',
    regionHintDe: 'Steuert lokal regionale Hinweise (z. B. DE-SN Pflegeversicherung, DE-BY/DE-BW Kirchensteuer).',
    regionHintCh: 'Steuert lokal kantonale Familienzulagen & Steuersatz-Schätzung (14 Kantone: ZH, GE, ZG, VD, BS, BE, AG, LU, SG, TI, BL, VS, TG, FR).',
    regionHintLi: 'Rein informativ — Liechtensteiner Familienzulagen (AHV-IV-FAK) gelten landesweit.',
    regionHintLu: 'Rein informativ — Luxemburger Familienleistungen (CAE) gelten landesweit.',
    regionHintBe: 'Bei BE-WLG oder BE-DG wird lokal das Kindergeld Ostbelgien (DG) angewandt (nie geteilt).',
    regionHintIt: 'Bei IT-BZ wird lokal das Südtiroler Landeskindergeld (+70 €/Mo) ergänzt (nie geteilt).',
    regionHintFr: 'Rein informativ — französische CAF-Familienleistungen gelten landesweit (nie geteilt).',
    regionHintNl: 'Rein informativ — niederländisches Kinderbijslag (SVB) gilt landesweit (nie geteilt).',
    regionHintIe: 'Rein informativ — irisches Child Benefit (DSP) gilt landesweit (nie geteilt).',
    regionHintMt: 'Rein informativ — maltesische Children’s Allowance gilt landesweit (nie geteilt).',
    regionHintGb: 'Rein informativ (GB-ENG/SCT/WLS/NIR) — CMS-Richtsätze gelten UK-weit (nie geteilt).',
    regionHintUs: 'Steuert lokal US-Bundesstaatsrichtlinien (z. B. US-TX, US-NY, US-CA, US-FL, US-IL, US-WA; nie geteilt).',
    regionHintCa: 'Optionaler Provinzcode (z. B. CA-ON, CA-QC, CA-BC, CA-AB; nie geteilt).',
    regionHintAu: 'Optionaler Bundesstaatscode (z. B. AU-NSW, AU-VIC, AU-QLD, AU-WA; nie geteilt).',
    regionHintGeneric: 'Optionaler lokaler Regionscode (ISO-3166-2), wird nie geteilt.',
    midYearSwitchExplanation: 'Dokumentiert einen Wohnsitzwechsel im Jahr (z. B. Umzug AT → DE ab Juli) als Hinweis im geteilten Szenario. Die Berechnung nutzt aktuell das oben gewählte Hauptmodell.',
    gnFxRateLabel: 'Wechselkurs (1 CHF =)',
    gnConvertToScenarioLabel: 'Übernahme in Szenario-Währung',
    gnBtnApplyConvertedLabel: 'In {currency} übernehmen',
    gnApproxCountryNotice: 'Hinweis: Für {country} nutzt der Brutto-Netto-Rechner aktuell die {engine}-Näherung (Steuer/SV bei Bedarf als Netto-Position oder Abzug anpassen).',
    currencySwitchWarnPrefix: 'Währung gewechselt',
    currencySwitchWarnSuffix: 'Bestehende Beträge wurden nicht automatisch umgerechnet — bitte Werte prüfen.',
    gnBtnFetchEcbLatest: 'EZB-Tageskurs laden',
    gnBtnFetchEcbYearAvg: 'EZB-Ø',
    gnFxLoading: 'Lade…',
    gnFxQuoteLatestPrefix: 'EZB-Referenzkurs vom',
    gnFxQuoteAvgPrefix: 'EZB-Jahresschnitt',
    gnFxOptInHint: 'Abruf erst bei Klick (api.frankfurter.dev / EZB; keine Einkommens- oder Szenariodaten).',
    gnFxFetchErrorPrefix: 'Kursabruf fehlgeschlagen (manuelle Eingabe bleibt aktiv):',
    gnFieldAmountLabel: 'Betrag',
    gnFieldMultiplierLabel: 'Anzahl / Jahr',
    carryOverNoticePrefix: 'Richtwerte aus',
    carryOverNoticeSuffix: 'wurden in das generische Modell übernommen.',
    taxCreditRecipientLabel: 'Aufteilung Familienbonus Plus',
    taxCreditRecipientSplit: 'Geteilt (50 / 50)',
    benefitsCardTitle: 'Steuerliche Maßnahmen & Leistungen fürs Kind',
    benefitsColMeasure: 'Maßnahme',
    benefitsColAnnual: 'Betrag / Jahr',
    benefitsColRecipient: 'Ausgezahlt an',
    benefitsPayoutTotalsLabel: 'Ausgezahlt gesamt',
    benefitsPoolCheckbox: 'Alternative Berechnung: Kind-Pool (alle Leistungen + Prozentanteile der Eltern gehören dem Kind)',
    benefitsPoolHint: 'Alle ausgewiesenen Leistungen und Eltern-Prozentanteile fließen zunächst in den Kind-Pool und werden dann nach Betreuungsanteil zugeordnet.',
    benefitsPoolResultTitle: 'Ergebnis Kind-Pool (alternativ)',
    benefitsPoolFormulaLabel: 'Elternbeiträge + Leistungen = Kind-Pool',
    benefitLabelAtFbhKab: 'Familienbeihilfe + Kinderabsetzbetrag',
    benefitLabelAtSchulstart: 'Schulstartgeld (6–15 J.)',
    benefitLabelAtFabo: 'Familienbonus Plus',
    benefitLabelAtUhab: 'Unterhaltsabsetzbetrag',
    benefitLabelDeKindergeld: 'Kindergeld',
    benefitLabelChFamilienzulage: 'Familienzulage',
    benefitLabelLiFamilienzulage: 'Familienzulage (AHV-IV-FAK)',
    benefitLabelLuAllocation: 'Allocation familiale (CAE)',
    benefitLabelBeKindergeld: 'Kindergeld / Allocations familiales',
    benefitLabelItAssegnoUnico: 'Assegno Unico Universale (INPS)',
    benefitLabelItBzLandeskindergeld: 'Südtiroler Landeskindergeld (IT-BZ)',
    benefitLabelFrCaf: 'Allocations familiales (CAF, ab 2 Kindern)',
    benefitLabelNlKinderbijslag: 'Kinderbijslag (SVB)',
    benefitLabelIeChildBenefit: 'Child Benefit (DSP)',
    benefitLabelMtAllowance: 'Children’s Allowance (MT)',
    benefitLabelUkChildBenefit: 'Child Benefit (HMRC)',
    benefitLabelUsCtc: 'Child Tax Credit (IRS)',
    benefitLabelCaCcb: 'Canada Child Benefit (CRA)',
    benefitLabelAuFtb: 'Family Tax Benefit Part A (AU)',
    btnPrintPdf: 'Drucken / PDF',
    printSheetTitle: 'ShareSketch — Szenario-Übersicht (unverbindlich)',
    printGeneratedOn: 'Erstellt am',
    printParentsHeading: 'Elternteile & Einkommen',
    printChildrenHeading: 'Kinder & Betreuung',
    printResultsHeading: 'Ausgleich & Zahlungsflüsse',
    printColAge: 'Alter / Geburt',
    printColCare: 'Betreuung',
    printPrivateExcludedNote: 'Hinweis: Private Brutto-Netto-Detaildaten sind aus Datenschutzgründen nicht in diesem Ausdruck enthalten.',
    printQrCaption: 'Szenario scannen',
    printQrTooLongNote: 'QR-Code übersprungen (> 2500 Zeichen — JSON-Export nutzen)',
    chBreakdownTitle: 'CH-Aufschlüsselung (Barunterhalt vs. Betreuungsunterhalt)',
    chColBarunterhalt: 'Barunterhalt',
    chColBetreuungsunterhalt: 'Betreuungsunterhalt',
    chColSurplus: 'Überschussanteil',
    chMankoShortfallPrefix: 'Manko-Fehlbetrag',
    spousalNationalModeLabel: 'Landesmodell (Skizze)',
    spousalSketchAt33: 'AT-Skizze: 33 % (Alleinverdiener)',
    spousalSketchAt40: 'AT-Skizze: 40 % gesamt − Eigeneinkommen',
    spousalSketchDe45: 'DE-Skizze: 45 % der Differenz (9/20, erwerbstätig)',
    spousalSketchDe50: 'DE-Skizze: 50 % der Differenz (nicht erwerbstätig)',
    spousalSketchChTwoStage: 'CH-Skizze: Zweistufig (Existenzminimum + 50/50-Überschuss)',
    spousalSketchLi33: 'LI-Skizze: 33 % (Alleinverdiener)',
    spousalSketchLi40: 'LI-Skizze: 40 % gesamt − Eigeneinkommen',
    spousalSketchLu33: 'LU-Skizze: 33 % der Differenz nach Kindesunterhalt',
    spousalSketchBe33: 'BE-Skizze: 33 % der Differenz (max. 1/3 Netto, Art. 301 CC)',
    spousalSketchIt30: 'IT-Skizze: 30 % der Differenz nach Kindesunterhalt',
    spousalSketchFr30: 'FR-Skizze: 30 % der Differenz nach Kindesunterhalt',
    spousalSketchNl30: 'NL-Skizze: 30 % der Differenz (Partneralimentatie)',
    spousalSketchIe30: 'IE-Skizze: 30 % der Differenz nach Kindesunterhalt',
    spousalSketchMt30: 'MT-Skizze: 30 % der Differenz nach Kindesunterhalt',
    spousalSketchUk30: 'UK-Skizze: 30 % der Differenz nach Kindesunterhalt',
    spousalSketchUs30: 'US-Skizze: 30 % der Differenz (Alimony)',
    spousalSketchCa30: 'CA-Skizze: 30 % der Differenz (SSAG)',
    spousalSketchAu30: 'AU-Skizze: 30 % der Differenz (Spousal Maintenance)',
    spousalNationalSwitchManualHint: 'Für individuelle Beträge oben auf „Fester Jahresbetrag“ wechseln.',
    spousalDiffPresetsLabel: 'Richtwerte:',
    childSpecialNeedsLabel: 'Sonder- / Mehrbedarf / Jahr (optional, separat)',
    specialNeedsCardTitle: 'Sonderbedarf / Mehrbedarf (einkommensanteilig, separat)',
    specialNeedsCardHint: 'z. B. Kita, Zahnspange, Brille oder Schikurs — wird einkommensanteilig getrennt vom laufenden Unterhalt aufgeteilt.',
    specialNeedsColTotal: 'Betrag / Jahr',
    specialNeedsColSplit: 'Aufteilung',
    specialNeedsTotalsLabel: 'Summe je Elternteil',
    skipToMainLabel: 'Zum Hauptinhalt springen',
    themeToggleLabel: 'Darstellung wechseln',
    themeLight: 'Hell',
    themeDark: 'Dunkel',
    expandLabel: 'einblenden',
    collapseLabel: 'einklappen',
    deltaPositivePrefix: 'Positiv',
    deltaNegativePrefix: 'Negativ',
    exportScopeLabel: 'Export-Fokus',
    exportScopeAll: 'Alles (vollständig)',
    exportScopeGroupChildren: 'Nur ein Kind',
    exportScopeGroupParents: 'Fokus Elternteil',
    exportScopeChildPrefix: 'Nur',
    exportScopeParentPrefix: 'Fokus',
    exportScopeIncludedPrefix: 'Enthält:',
    exportScopeExcludedPrefix: 'Ausgeblendet:',
    exportScopeRenumberHint: 'IDs werden anonymisiert neu nummeriert (keine Daten unbeteiligter Personen).',
    exportScopeObligationsHint: 'Ausgeblendete Kinder werden als anonyme Anzahl weiterer Unterhaltspflichten berücksichtigt.',
    exportScopeQrBadge: 'Gefilterter Auszug',
    exampleSelectPlaceholder: 'Beispiel laden…',
    exampleResidenz: 'Residenzmodell (1 Kind)',
    exampleWechselmodell: 'Wechselmodell (2 Kinder)',
    examplePatchwork: 'Patchwork (3 Eltern, 2 Kinder)',
    statusExampleLoaded: 'Beispielszenario geladen (mit Rückgängig wiederherstellbar).',
    grossNetUsHohLabel: 'Head of Household (Alleinerziehend)',
    grossNetFrChildPartsLabel: 'Quotient familial — Kinder-Parts (0–6)',
    modelEsV1Option: 'Spanien (es_v1 · Entwurf)',
    modelNzV1Option: 'Neuseeland (nz_v1 · Entwurf)',
    modelDkV1Option: 'Dänemark (dk_v1 · Entwurf)',
    modelSeV1Option: 'Schweden (se_v1 · Entwurf)',
    modelNoV1Option: 'Norwegen (no_v1 · Entwurf)',
    modelFiV1Option: 'Finnland (fi_v1 · Entwurf)',
    modelIsV1Option: 'Island (is_v1 · Entwurf)',
    benefitLabelEsInfancia: 'Complemento de Ayuda para la Infancia (ES)',
    benefitLabelNzFtc: 'Family Tax Credit (IRD NZ)',
    benefitLabelDkYdelse: 'Børne- og ungeydelse (DK)',
    benefitLabelSeBarnbidrag: 'Barnbidrag (SE)',
    benefitLabelNoBarnetrygd: 'Barnetrygd (NO)',
    benefitLabelFiLapsilisa: 'Lapsilisä (FI)',
    benefitLabelIsBarnabatur: 'Barnabætur (IS)',
    spousalSketchEs30: 'ES-Skizze: 30 % der Differenz (Pensión compensatoria)',
    spousalSketchNz30: 'NZ-Skizze: 30 % der Differenz (Spousal maintenance)',
    spousalSketchDk30: 'DK-Skizze: 30 % der Differenz (Ægtefællebidrag)',
    spousalSketchSe30: 'SE-Skizze: 30 % der Differenz (Underhåll till make)',
    spousalSketchNo30: 'NO-Skizze: 30 % der Differenz (Ektefellebidrag)',
    spousalSketchFi30: 'FI-Skizze: 30 % der Differenz (Puolison elatusapu)',
    spousalSketchIs30: 'IS-Skizze: 30 % der Differenz (Makalífeyrir)',
    modelHrV1Option: 'Kroatien (hr_v1 · Entwurf)',
    modelBaV1Option: 'Bosnien & Herzegowina (ba_v1 · Entwurf)',
    modelRsV1Option: 'Serbien (rs_v1 · Entwurf)',
    modelMeV1Option: 'Montenegro (me_v1 · Entwurf)',
    modelSiV1Option: 'Slowenien (si_v1 · Entwurf)',
    benefitLabelHrDoplatak: 'Doplatak za djecu (HR)',
    benefitLabelBaDodatak: 'Dječiji dodatak (BA)',
    benefitLabelRsDodatak: 'Dečiji dodatak (RS)',
    benefitLabelMeDodatak: 'Dodatak za djecu (ME)',
    benefitLabelSiDodatak: 'Otroški dodatek (SI)',
    spousalSketchHr30: 'HR-Skizze: 30 % der Differenz (Uzdržavanje)',
    spousalSketchBa30: 'BA-Skizze: 30 % der Differenz (Izdržavanje)',
    spousalSketchRs30: 'RS-Skizze: 30 % der Differenz (Izdržavanje)',
    spousalSketchMe30: 'ME-Skizze: 30 % der Differenz (Izdržavanje)',
    spousalSketchSi30: 'SI-Skizze: 30 % der Differenz (Preživnina)',
    ageTransitionTitle: 'Nächste Altersstufe',
    ageTransitionAgeSuffix: 'Jahre',
    ageTransitionFromPrefix: 'ab',
    countryHintPrefix: 'Erkanntes Land (lokal):',
    countryHintSwitchButton: 'Zu {model} wechseln',
    countryHintRecommendedGroup: 'Empfohlen (lokal)',
    incomeInputModeLabel: 'Eingabe',
    incomeInputAnnual: 'Jahr',
    incomeInputMonthly: 'Monat',
    netMonthlyLabel: 'Nettoeinkommen / Monat',
    modelGroupDach: 'DACH & Liechtenstein',
    modelGroupEurope: 'Europa',
    modelGroupGlobal: 'International',
    emptyStartHint: 'Noch keine Einkommen eingetragen — Werte links eingeben oder unverbindliches Beispiel testen:',
    statusResetWithUndo: 'Entwurf zurückgesetzt.',
    shareFallbackLabel: 'Link manuell kopieren:',
    btnNativeShare: 'Teilen…',
    nativeShareText: 'ShareSketch — anonymisierte Unterhalts- & Ausgleichsskizze (unverbindlich)',
    statusPresetSlotsFull: 'Alle 10 lokalen Entwürfe sind belegt — bitte zuerst einen Entwurf löschen, um ein neues leeres Formular zu öffnen.',
    tableSourceLinkLabel: 'Rechengrundlage im Quellcode prüfen (GitHub)',
    statusUpdatedInOtherTab: 'Entwürfe wurden in einem anderen Tab aktualisiert.',
    btnReloadStore: 'Neu laden',
  },
  en: {
    appTitle: 'ShareSketch',
    appSubtitle: 'Scenario & Compensation Calculator (local & pseudonymized)',
    modelBadge: 'Model: generic_v1',
    languageLabel: 'Language',
    resetButton: 'Reset',
    storageBadgeIndexedDb: 'Saved locally (IndexedDB)',
    storageBadgeMemory: 'In-memory only (fallback)',
    sectionInputs: 'Inputs (Reference Year)',
    sectionResult: 'Compensation & Flow Direction',
    yearLabel: 'Reference Year',
    ageBracketLabel: 'Age Bracket (optional)',
    ageBracketNone: 'Unspecified',
    parentALabel: 'Parent A (parent_a)',
    parentBLabel: 'Parent B (parent_b)',
    netAnnualLabel: 'Net Annual Total',
    pctLabel: 'Child Percentage (%)',
    contributionPreview: 'Calculated contribution',
    careShareLabel: 'Care Share Split (Total 100%)',
    careSharePresets: 'Presets',
    careShareFieldA: 'parent_a (Share / %)',
    careShareFieldB: 'parent_b (Share / %)',
    countrySectionTitle: 'Country, Region & Relocation',
    countrySectionHint: 'Controls active currency, local regional hints, and optional mid-year moves.',
    primaryCountryLabel: 'Country (ISO-2)',
    midYearSwitchToggle: 'Mid-year country change (optional, cp)',
    period1Label: 'Period 1',
    period2Label: 'Period 2',
    fromMonthLabel: 'From (YYYY-MM)',
    toMonthLabel: 'To (YYYY-MM)',
    regionLocalLabel: 'Region (e.g. AT-9, DE-BY)',
    regionLocalBadge: 'Local only',
    regionLocalPlaceholder: 'AT-9',
    flowTitle: 'Flow Direction',
    flowBalanced: 'Balanced',
    flowAToB: 'parent_a → parent_b',
    flowBToA: 'parent_b → parent_a',
    annualAmountLabel: 'Annual Compensation Total',
    monthlyToggleLabel: 'Show monthly equivalent (÷ 12) as secondary reference',
    monthlySecondaryLabel: 'Monthly reference (÷ 12, non-binding)',
    breakdownTitle: 'Breakdown (generic_v1)',
    breakdownContributionA: 'Contribution parent_a',
    breakdownContributionB: 'Contribution parent_b',
    breakdownTotalDemand: 'Total demand (contributionA + contributionB)',
    breakdownExpectedA: 'Expected by care share (parent_a)',
    breakdownExpectedB: 'Expected by care share (parent_b)',
    breakdownDeltaA: 'deltaA (contributionA − expectedByCareA)',
    deltaFormulaNote: 'Positive: parent_a pays parent_b · Negative: parent_b pays parent_a',
    shareBarTitle: 'Share & Export',
    btnExportJson: 'Export JSON',
    btnImportJson: 'Import JSON',
    btnCopyUrl: 'Copy URL link',
    btnShowQr: 'Show QR code',
    statusUrlCopied: 'Share link copied to clipboard.',
    statusUrlCompacted: 'Share link copied (cp was trimmed to fit the 2500-character limit).',
    statusUrlTooLong: 'URL exceeds the 2500-character limit — please export as JSON.',
    statusJsonExported: 'JSON scenario exported (without lang/region).',
    statusJsonImported: 'JSON scenario imported successfully.',
    statusLoadedFromHash: 'Scenario loaded from URL hash.',
    statusHashInvalid: 'Could not load URL hash (invalid format).',
    statusMemoryFallback: 'IndexedDB is blocked — data is kept in memory only.',
    statusClipboardError: 'Could not copy automatically. Please copy the URL from the QR dialog.',
    qrModalTitle: 'Share QR Code',
    qrModalSubtitle: 'Uses the exact same URL as "Copy URL link" (error correction L).',
    qrCharCount: 'Length',
    qrCompactedNotice: 'Note: Mid-year country periods (cp) were trimmed to stay within the 2500-character limit.',
    qrTooLongTitle: 'URL too long for QR code',
    qrTooLongBody: 'This scenario exceeds the 2500-character safety limit. Please export as JSON instead.',
    qrFallbackExportJson: 'Export as JSON',
    qrClose: 'Close',
    importModalTitle: 'Import JSON',
    importModalSubtitle: 'Strict schema validation (v: 1, v: 2, or partial import with partial: true; no lang/region/real names).',
    importFileLabel: 'Choose JSON file',
    importPasteLabel: 'Or paste JSON directly',
    importPastePlaceholder: '{"v":1,"modelId":"generic_v1",...}',
    importSubmit: 'Validate & load',
    importCancel: 'Cancel',
    importErrorPrefix: 'Import rejected:',
    jurisdictionLabel: 'Context',
    originalTermLabel: 'Original term',
    localRegionBadgePrefix: 'Region (local-only)',
    backupSectionLabel: 'Local Store Backup (local-only — excluded from #s= & QR)',
    btnExportBackup: 'Store Backup (JSON)',
    btnImportBackup: 'Load Backup',
    statusBackupExported: 'Local Store Backup (JSON) exported (includes local region; excluded from #s=/QR).',
    statusBackupImported: 'Local Store Backup imported.',
    statusBackupInvalid: 'Invalid local Store Backup.',
    privacyFootNote: 'Client-only · No real names, no server uploads · Language is excluded from the share payload.',
    calcTitle: 'Calculator',
    calcPlaceholder: 'e.g. (48000 * 0.2) - (16800 * 0.57)',
    calcEvalLabel: 'Evaluate',
    calcClearLabel: 'Clear',
    calcFormulaToggle: 'Load scenario calculation',
    calcError: 'Invalid expression or division by zero.',
    directToChildToggle: 'Direct payment to child_1 (e.g. 19+ / own household)',
    directToChildHint: 'All participating parents pay their contribution directly to child_1 — care-share split is inactive in this mode.',
    directToChildSummary: 'Direct payment to child_1',
    directToChildTotalLabel: 'Total paid to child_1 (annual)',
    childFlowBadge: 'Child support',
    spousalSectionTitle: 'Spousal support (optional)',
    spousalActiveBadge: 'Active',
    spousalEnableToggle: 'Include spousal support as a separate claim',
    spousalModeLabel: 'Calculation mode',
    spousalModeManual: 'Fixed annual amount',
    spousalModeDiffPct: 'Income difference (%)',
    spousalManualAmountLabel: 'Annual amount',
    spousalManualPayerLabel: 'Payment direction',
    spousalDiffPctLabel: 'Share of post-child net difference (%)',
    spousalDisclaimerNote: 'Non-binding sketch — spousal support rules vary widely across jurisdictions (AT/DE/CH).',
    spousalFlowTitle: 'Spousal support (separate)',
    spousalBaseA: 'Post-child base (parent_a)',
    spousalBaseB: 'Post-child base (parent_b)',
    netSummaryTitle: 'Informative combined total (parent_a ↔ parent_b)',
    netSummaryNote: 'Informative only — child and spousal support are legally separate claims.',
    btnAddChild: '+ Add child',
    btnRemoveChild: 'Remove child',
    totalContributionPreview: 'All children total',
    perChildBreakdownTitle: 'Per-child summary',
    betweenParentsSummaryTitle: 'Between parents offset (parent_a ↔ parent_b)',
    childCountBadge: 'children',
    slotsTitle: 'Drafts',
    slotDefaultPrefix: 'Variant',
    slotLabelPlaceholder: 'Label (local, e.g. Variant A)',
    slotLabelAria: 'Local scenario label',
    btnDuplicateSlot: '+ Duplicate',
    btnDeleteSlot: 'Delete draft',
    btnCompareSlots: 'Compare',
    compareTitle: 'Variant comparison (Δ = Compared − Active)',
    compareWithLabel: 'With:',
    compareMetric: 'Metric',
    compareOffsetLabel: 'Offset A↔B',
    slotsLocalOnlyHint: 'Drafts and labels stay strictly local (excluded from share link/QR).',
    btnAddParent: '+ Parent',
    btnRemoveParent: 'Remove parent',
    participatingParentsLabel: 'Participating parents (min. 2)',
    multiParentCareLabel: 'Care shares (total 100%)',
    btnEqualSplit: 'Equal split',
    careShareSumLabel: 'Sum',
    interParentFlowTitle: 'Offset',
    btnConvertToPercent: 'Convert to %',
    ratioModeBadge: 'Ratio',
    btnUndo: 'Undo',
    btnRedo: 'Redo',
    cashSummaryAllChildren: 'Cash offset (all children)',
    cashPaysPrefix: 'pays',
    cashReceivesPrefix: 'receives',
    breakdownTotalDemandMulti: 'Total demand (all contributions)',
    breakdownInKindSuffix: 'incl. care',
    sectionInputsBase: 'Inputs',
    ageModeBracket: 'Age bracket',
    ageModeBirth: 'Birth date',
    birthYearLabel: 'Year',
    birthMonthLabel: 'Month (opt.)',
    birthDayLabel: 'Day (opt.)',
    birthOptionalNone: '–',
    birthDerivedAgeUnit: 'yrs',
    birthMidYearSwitch: 'Mid-year change',
    birthPrivacyHint:
      'Note: Birth dates are included in share links; for maximum privacy, use age bracket or birth year only.',
    spousalTabLabel: 'Spousal support',
    btnAddSpousalTab: '+ Spousal support',
    btnRemoveSpousalTab: 'Remove spousal support',
    spousalSelectSecondHint: 'Please select a second parent for spousal support.',
    spousalChildDeductionLabel: 'Child support deduction',
    spousalPostChildBaseLabel: 'Post-child base',
    btnPromptLibrary: 'Templates / Prompts',
    promptModalTitle: 'Prompt Template Library',
    promptModalSubtitle: 'Copy-ready prompts for tax docs, divorce decrees, or care calendars — outputs anonymized JSON for import.',
    promptPrivacyWarning: 'Important: Redact real names, addresses, tax/social IDs, and IBANs before uploading documents to external AI services!',
    promptTargetParentLabel: 'Target parent',
    promptCopyBtn: 'Copy prompt',
    promptCopiedBtn: 'Copied!',
    promptOpenImportBtn: 'Open JSON import',
    promptBadgePartial: 'Partial import (partial: true)',
    promptBadgeFull: 'Full import (v: 2)',
    statusPartialImported: 'Partial import merged into the active draft.',
    importPartialHint: 'Also accepts Markdown code fences (```json ... ```) and partial imports ("partial": true).',
    btnPrivacyLegal: 'Privacy & Legal',
    privacyModalTitle: 'Privacy, Legal & Official Sources',
    privacyLinksHeading: 'Official legislation & authority links',
    btnClearAllLocalData: 'Delete all local data',
    statusAllLocalDataCleared: 'All locally stored drafts have been deleted.',
    modelSelectLabel: 'Ruleset model',
    modelGenericOption: 'Generic – other countries (generic_v1)',
    modelAtV1Option: 'Austria (at_v1 · draft)',
    modelDeV1Option: 'Germany (de_v1 · draft)',
    modelChV1Option: 'Switzerland (ch_v1 · draft)',
    modelLiV1Option: 'Liechtenstein (li_v1 · draft)',
    modelLuV1Option: 'Luxembourg (lu_v1 · draft)',
    modelBeV1Option: 'Belgium (be_v1 · draft)',
    modelItV1Option: 'Italy (it_v1 · draft)',
    modelFrV1Option: 'France (fr_v1 · draft)',
    modelNlV1Option: 'Netherlands (nl_v1 · draft)',
    modelIeV1Option: 'Ireland (ie_v1 · draft)',
    modelMtV1Option: 'Malta (mt_v1 · draft)',
    modelUkV1Option: 'United Kingdom (uk_v1 · draft)',
    modelUsV1Option: 'United States (us_v1 · draft)',
    modelCaV1Option: 'Canada (ca_v1 · draft)',
    modelAuV1Option: 'Australia (au_v1 · draft)',
    nationalChildDetailsTitle: 'Optional national-model details',
    childOwnIncomeLabel: 'Child own income / year',
    childcareCostLabel: 'Childcare costs / year',
    benefitRecipientLabel: 'Benefit recipient',
    benefitRecipientDefault: 'Default (caring parent)',
    benefitRecipientSplit: 'Split',
    employmentStatusLabel: 'Employment status',
    employmentEmployed: 'Employed',
    employmentNotEmployed: 'Not employed',
    livingCostAnnualLabel: 'Housing & health insurance / year',
    otherChildObligationsLabel: 'Extra children outside this scenario',
    autoObligationsLabel: 'Counted from tabs',
    autoObligationsHint: 'Children & spouses in tabs above are counted automatically.',
    obligationChildSingular: 'child',
    obligationChildPlural: 'children',
    obligationSpousalSingular: 'spouse',
    obligationSpousalPlural: 'spouses',
    warningsTitle: 'Notes & warnings',
    shortfallTitle: 'Shortfall / Manko protection',
    traceTitle: 'Calculation steps (trace)',
    promptBadgePrivate: 'Local only (Gross→Net)',
    btnOpenGrossNet: 'Gross→Net',
    grossNetTriggerTitle: 'Open private Gross-to-Net calculator for this parent (local only)',
    grossNetModalTitle: 'Private Gross-to-Net Calculator',
    grossNetModalSubtitle: 'For this parent only — optional, stored locally & excluded from share links.',
    grossNetPrivacyBanner: 'Private & strictly local: inputs and exports never enter #s=, QR codes, share JSON, or standard backups.',
    grossNetDisclaimer: 'Non-binding scenario draft — indicative estimate only, not tax or legal advice; does not replace an official tax assessment or payroll statement.',
    grossNetCountryLabel: 'Tax country',
    grossNetYearLabel: 'Year',
    grossNetModeEmployed: 'Employed',
    grossNetModeSelfEmployed: 'Self-employed',
    grossNetModeCombined: 'Combined',
    grossNetEmployedGrossLabel: 'Annual gross (employed)',
    grossNetPaymentsLabel: 'Salary payments / year',
    grossNetMonthlyHintPrefix: 'approx.',
    grossNetProfitModeLabel: 'Profit method',
    grossNetProfitDirect: 'Direct',
    grossNetProfitRevExp: 'Revenue − Expenses',
    grossNetProfitThreeYear: '3-year average',
    grossNetProfitAnnualLabel: 'Annual profit (before tax/SV)',
    grossNetRevenueLabel: 'Revenue / year',
    grossNetExpensesLabel: 'Expenses / year',
    grossNetYearProfitLabel: 'Year',
    grossNetReliefsTitle: 'Tax reliefs & adjustments',
    grossNetExtraDeductibleLabel: 'Extra tax-deductible items / year',
    grossNetExtraCreditLabel: 'Extra tax credits / year',
    grossNetCustomMaintAdjLabel: 'Maintenance adjustment (+/−) / year',
    grossNetCustomMaintAdjHint: 'e.g. eligible work debts (negative) or side income/in-kind perks (positive).',
    grossNetAtFaboModeLabel: 'Familienbonus Plus',
    grossNetAtFaboNone: 'None',
    grossNetAtFaboHalf: 'Half (50 %)',
    grossNetAtFaboFull: 'Full (100 %)',
    grossNetAtChildrenU18Label: 'Children < 18 yrs',
    grossNetAtChildren18PlusLabel: 'Children 18+ yrs',
    grossNetAtUhabChildrenLabel: 'Maintenance tax credit (children)',
    grossNetAtSingleParentLabel: 'AVAB / AEAB (single earner / parent)',
    grossNetAtPendlerpauschaleLabel: 'Commuter deduction / year',
    grossNetAtPendlereuroLabel: 'Pendlereuro / year',
    grossNetAtGrundfreibetragLabel: 'Apply 15 % profit allowance (§ 10 EStG)',
    grossNetAtCustomSvLabel: 'Custom social security / year (optional)',
    grossNetDeTaxClassLabel: 'Tax class (orientation)',
    grossNetDeSingleParentChildrenLabel: 'Children in household (§ 24b)',
    grossNetDeChurchTaxLabel: 'Church tax',
    grossNetDeKvZusatzLabel: 'Health add-on rate (%)',
    grossNetDePvChildrenLabel: 'Children for care insurance',
    grossNetDeWorkExpensesModeLabel: 'Work expenses (maintenance)',
    grossNetDeWorkExpensesAuto: '5 % (€50–150/mo)',
    grossNetDeWorkExpensesCustom: 'Custom amount',
    grossNetDeWorkExpensesNone: 'None',
    grossNetDeCustomWorkExpensesLabel: 'Custom work expenses / year',
    grossNetDeSelfVorsorgeLabel: 'Self-employed insurance / year',
    grossNetChAgeBandLabel: 'BVG age band',
    grossNetChTaxRateOverrideLabel: 'Effective tax rate (%) (optional)',
    grossNetChTaxRatePlaceholder: 'Estimate',
    grossNetChPillar3aLabel: 'Pillar 3a / year',
    grossNetChChildDeductionLabel: 'Children for tax deduction',
    grossNetChCustomBvgLabel: 'Custom BVG contribution / year (optional)',
    grossNetActualNetTitle: 'Take-home net (Kontonetto)',
    grossNetMaintNetTitle: 'Maintenance-relevant net (annual)',
    grossNetPerMonthSuffix: '/ month',
    grossNetPerYearSuffix: '/ year',
    grossNetDeltaLabel: 'Delta (maintenance vs. take-home)',
    grossNetWaterfallTitle: 'Calculation steps in detail',
    grossNetStepGrossTotal: 'Total gross / profit',
    grossNetStepSocialSecurity: 'Social security / pension',
    grossNetStepGrundfreibetrag: 'Profit allowance (15 %)',
    grossNetStepPendlerpauschale: 'Commuter deduction',
    grossNetStepEntlastungsbetrag: 'Single-parent allowance (§ 24b)',
    grossNetStepPillar3a: 'Pillar 3a',
    grossNetStepChildDeduction: 'Child tax deduction (est.)',
    grossNetStepExtraDeductible: 'Extra deductions',
    grossNetStepTaxableBase: 'Taxable base',
    grossNetStepIncomeTax: 'Income tax (incl. surcharges)',
    grossNetStepTaxCredits: 'Tax credits applied',
    grossNetStepFamilienbonusPlus: 'incl. Familienbonus Plus',
    grossNetStepUnterhaltsabsetzbetrag: 'incl. Unterhaltsabsetzbetrag',
    grossNetStepWorkExpenses: 'Work-related expenses',
    grossNetStepCustomMaintAdj: 'Custom maintenance adjustment',
    grossNetBtnExportPrivate: 'Export private (JSON)',
    grossNetBtnImportPrivate: 'Import private',
    grossNetBtnDeletePrivate: 'Delete private data',
    grossNetBtnApplyMaintenance: 'Apply maintenance-relevant net',
    grossNetBtnApplyActual: 'Apply take-home net',
    grossNetImportFileLabel: 'Choose private JSON file',
    grossNetImportPastePlaceholder: '{"kind":"sharesketch_gross_net_private","v":1,"localOnly":true,...}',
    grossNetImportSubmit: 'Validate & load',
    grossNetStatusExported: 'Private Gross-to-Net JSON downloaded (local only).',
    grossNetStatusImported: 'Private Gross-to-Net JSON loaded successfully.',
    grossNetStatusDeleted: 'Saved private data for this parent was deleted.',
    grossNetStatusApplied: 'Annual net income applied to the scenario.',
    gnPrivacyOneLine: 'Local only for this parent — excluded from share links, QR codes, and backups.',
    gnPositionsHeading: 'Income positions',
    gnPositionsHint: 'Amount × count (e.g. 14, 12, 6, 4.5, or 1)',
    gnPositionTypeLabel: 'Position type',
    gnKindEmployed: 'Employed',
    gnKindSelfEmployed: 'Self-employed',
    gnKindChildcare: 'Childcare / parental benefit',
    gnKindUnemployment: 'Unemployment benefit',
    gnKindOtherTaxable: 'Other (taxable)',
    gnKindOtherNet: 'Other (net)',
    gnBasisGross: 'Gross',
    gnBasisNet: 'Net',
    gnBtnRemovePosition: 'Remove position',
    gnAddPositionLabel: 'Add:',
    gnQuickAddChildcare: 'Childcare benefit',
    gnQuickAddUnemployment: 'Unemployment',
    gnOverviewHeading: 'Overview (shares & net contribution)',
    gnColPosition: 'Position',
    gnColShare: 'Share',
    gnColNetYear: 'Net / year',
    gnColNetMonth: 'Net / month',
    gnOverviewTotalLabel: 'Total (maintenance-relevant)',
    gnActualNetInline: 'Take-home net (for reference)',
    gnBtnApplyNet: 'Apply net',
    compareCurrencyMismatchPrefix: 'Different currencies',
    compareCurrencyMismatchSuffix: '— deltas are not subtracted across currencies.',
    scenarioCurrencyLabel: 'Currency',
    countryLockedHint: 'Locked to the ruleset model selected at the top. Switch the model above to change it.',
    regionHintAt: 'Informational only (AT-1 to AT-9) — Austrian child-support rates apply federally.',
    regionHintDe: 'Controls local regional hints (e.g. DE-SN care insurance, DE-BY/DE-BW church tax).',
    regionHintCh: 'Controls local cantonal family allowances & tax estimate (14 cantons: ZH, GE, ZG, VD, BS, BE, AG, LU, SG, TI, BL, VS, TG, FR).',
    regionHintLi: 'Informational only — Liechtenstein AHV-IV-FAK family allowances apply nationwide.',
    regionHintLu: 'Informational only — Luxembourg CAE family allowances apply nationwide.',
    regionHintBe: 'Using BE-WLG or BE-DG applies the Ostbelgien (DG) family allowance locally (never shared).',
    regionHintIt: 'Using IT-BZ adds the South Tyrol Landeskindergeld (+€70/mo) locally (never shared).',
    regionHintFr: 'Informational only — French CAF family allowances apply nationwide (never shared).',
    regionHintNl: 'Informational only — Dutch SVB Kinderbijslag applies nationwide (never shared).',
    regionHintIe: 'Informational only — Irish DSP Child Benefit applies nationwide (never shared).',
    regionHintMt: 'Informational only — Maltese Children’s Allowance applies nationwide (never shared).',
    regionHintGb: 'Informational only (GB-ENG/SCT/WLS/NIR) — CMS rates apply across the UK (never shared).',
    regionHintUs: 'Controls local US state guidelines (e.g. US-TX, US-NY, US-CA, US-FL, US-IL, US-WA; never shared).',
    regionHintCa: 'Optional province code (e.g. CA-ON, CA-QC, CA-BC, CA-AB; never shared).',
    regionHintAu: 'Optional state code (e.g. AU-NSW, AU-VIC, AU-QLD, AU-WA; never shared).',
    regionHintGeneric: 'Optional local region code (ISO-3166-2), never shared.',
    midYearSwitchExplanation: 'Records a mid-year move (e.g. AT → DE from July) as a note in the shared scenario. Calculations currently use the main model above.',
    gnFxRateLabel: 'Exchange rate (1 CHF =)',
    gnConvertToScenarioLabel: 'Apply in scenario currency',
    gnBtnApplyConvertedLabel: 'Apply in {currency}',
    gnApproxCountryNotice: 'Note: For {country}, the Gross-to-Net calculator currently uses the {engine} approximation (adjust via net positions or custom deductions if needed).',
    currencySwitchWarnPrefix: 'Currency changed',
    currencySwitchWarnSuffix: 'Existing amounts were not auto-converted — please review values.',
    gnBtnFetchEcbLatest: 'Load ECB daily rate',
    gnBtnFetchEcbYearAvg: 'ECB avg',
    gnFxLoading: 'Loading…',
    gnFxQuoteLatestPrefix: 'ECB reference rate',
    gnFxQuoteAvgPrefix: 'ECB annual average',
    gnFxOptInHint: 'Fetched only on click (api.frankfurter.dev / ECB; no income or scenario data sent).',
    gnFxFetchErrorPrefix: 'Rate fetch failed (manual entry stays active):',
    gnFieldAmountLabel: 'Amount',
    gnFieldMultiplierLabel: 'Count / year',
    carryOverNoticePrefix: 'Effective values from',
    carryOverNoticeSuffix: 'were carried over into the generic model.',
    taxCreditRecipientLabel: 'Familienbonus Plus split',
    taxCreditRecipientSplit: 'Split (50 / 50)',
    benefitsCardTitle: 'Tax measures & family benefits for the child',
    benefitsColMeasure: 'Measure',
    benefitsColAnnual: 'Annual amount',
    benefitsColRecipient: 'Paid to',
    benefitsPayoutTotalsLabel: 'Total payouts',
    benefitsPoolCheckbox: 'Alternative calculation: Child pool (all benefits + parent percentages belong to the child)',
    benefitsPoolHint: 'All listed benefits and parent percentage contributions go into a single child pool first, then settle according to care share.',
    benefitsPoolResultTitle: 'Child-pool result (alternative)',
    benefitsPoolFormulaLabel: 'Parent shares + benefits = Child pool',
    benefitLabelAtFbhKab: 'Familienbeihilfe + Kinderabsetzbetrag',
    benefitLabelAtSchulstart: 'Schulstartgeld (ages 6–15)',
    benefitLabelAtFabo: 'Familienbonus Plus',
    benefitLabelAtUhab: 'Unterhaltsabsetzbetrag',
    benefitLabelDeKindergeld: 'Kindergeld',
    benefitLabelChFamilienzulage: 'Familienzulage',
    benefitLabelLiFamilienzulage: 'Family allowance (AHV-IV-FAK)',
    benefitLabelLuAllocation: 'Allocation familiale (CAE)',
    benefitLabelBeKindergeld: 'Family allowance / Kindergeld',
    benefitLabelItAssegnoUnico: 'Assegno Unico Universale (INPS)',
    benefitLabelItBzLandeskindergeld: 'South Tyrol Landeskindergeld (IT-BZ)',
    benefitLabelFrCaf: 'Allocations familiales (CAF, from 2 children)',
    benefitLabelNlKinderbijslag: 'Kinderbijslag (SVB)',
    benefitLabelIeChildBenefit: 'Child Benefit (DSP)',
    benefitLabelMtAllowance: 'Children’s Allowance (MT)',
    benefitLabelUkChildBenefit: 'Child Benefit (HMRC)',
    benefitLabelUsCtc: 'Child Tax Credit (IRS)',
    benefitLabelCaCcb: 'Canada Child Benefit (CRA)',
    benefitLabelAuFtb: 'Family Tax Benefit Part A (AU)',
    btnPrintPdf: 'Print / PDF',
    printSheetTitle: 'ShareSketch — Scenario Summary (non-binding)',
    printGeneratedOn: 'Generated on',
    printParentsHeading: 'Parents & income',
    printChildrenHeading: 'Children & care',
    printResultsHeading: 'Compensation & cash flows',
    printColAge: 'Age / birth',
    printColCare: 'Care split',
    printPrivateExcludedNote: 'Note: Private Gross-to-Net calculator details are excluded from this printout for privacy.',
    printQrCaption: 'Scan scenario',
    printQrTooLongNote: 'QR skipped (> 2500 chars — use JSON export)',
    chBreakdownTitle: 'CH breakdown (Barunterhalt vs. Betreuungsunterhalt)',
    chColBarunterhalt: 'Barunterhalt (cash)',
    chColBetreuungsunterhalt: 'Betreuungsunterhalt (care)',
    chColSurplus: 'Surplus share',
    chMankoShortfallPrefix: 'Manko shortfall',
    spousalNationalModeLabel: 'National model (sketch)',
    spousalSketchAt33: 'AT sketch: 33% (single earner)',
    spousalSketchAt40: 'AT sketch: 40% combined − own income',
    spousalSketchDe45: 'DE sketch: 45% of difference (9/20, employed)',
    spousalSketchDe50: 'DE sketch: 50% of difference (not employed)',
    spousalSketchChTwoStage: 'CH sketch: Two-stage (Existenzminimum + 50/50 surplus)',
    spousalSketchLi33: 'LI sketch: 33% (single earner)',
    spousalSketchLi40: 'LI sketch: 40% combined − own income',
    spousalSketchLu33: 'LU sketch: 33% of difference after child support',
    spousalSketchBe33: 'BE sketch: 33% of difference (max 1/3 net, Art. 301 CC)',
    spousalSketchIt30: 'IT sketch: 30% of difference after child support',
    spousalSketchFr30: 'FR sketch: 30% of difference after child support',
    spousalSketchNl30: 'NL sketch: 30% of difference (partneralimentatie)',
    spousalSketchIe30: 'IE sketch: 30% of difference after child support',
    spousalSketchMt30: 'MT sketch: 30% of difference after child support',
    spousalSketchUk30: 'UK sketch: 30% of difference after child support',
    spousalSketchUs30: 'US sketch: 30% of difference (alimony)',
    spousalSketchCa30: 'CA sketch: 30% of difference (SSAG)',
    spousalSketchAu30: 'AU sketch: 30% of difference (spousal maintenance)',
    spousalNationalSwitchManualHint: 'Switch to "Fixed annual amount" above for custom values.',
    spousalDiffPresetsLabel: 'Reference:',
    childSpecialNeedsLabel: 'Special / extra needs / year (optional, separate)',
    specialNeedsCardTitle: 'Special / extra needs (income-proportional, separate)',
    specialNeedsCardHint: 'e.g. daycare, braces, glasses, or school trips — split proportionally by income, separate from ongoing child support.',
    specialNeedsColTotal: 'Annual amount',
    specialNeedsColSplit: 'Split',
    specialNeedsTotalsLabel: 'Totals per parent',
    skipToMainLabel: 'Skip to main content',
    themeToggleLabel: 'Switch theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    expandLabel: 'expand',
    collapseLabel: 'collapse',
    deltaPositivePrefix: 'Positive',
    deltaNegativePrefix: 'Negative',
    exportScopeLabel: 'Export scope',
    exportScopeAll: 'Everything (full scenario)',
    exportScopeGroupChildren: 'Single child only',
    exportScopeGroupParents: 'Focus on parent',
    exportScopeChildPrefix: 'Only',
    exportScopeParentPrefix: 'Focus',
    exportScopeIncludedPrefix: 'Includes:',
    exportScopeExcludedPrefix: 'Excluded:',
    exportScopeRenumberHint: 'IDs are renumbered anonymously (no unrelated persons’ data included).',
    exportScopeObligationsHint: 'Excluded children are counted anonymously as additional child obligations.',
    exportScopeQrBadge: 'Filtered excerpt',
    exampleSelectPlaceholder: 'Load example…',
    exampleResidenz: 'Primary residence (1 child)',
    exampleWechselmodell: 'Shared care 50/50 (2 children)',
    examplePatchwork: 'Blended family (3 parents, 2 children)',
    statusExampleLoaded: 'Example scenario loaded (undoable).',
    grossNetUsHohLabel: 'Head of Household filing status',
    grossNetFrChildPartsLabel: 'Quotient familial — child parts (0–6)',
    modelEsV1Option: 'Spain (es_v1 · draft)',
    modelNzV1Option: 'New Zealand (nz_v1 · draft)',
    modelDkV1Option: 'Denmark (dk_v1 · draft)',
    modelSeV1Option: 'Sweden (se_v1 · draft)',
    modelNoV1Option: 'Norway (no_v1 · draft)',
    modelFiV1Option: 'Finland (fi_v1 · draft)',
    modelIsV1Option: 'Iceland (is_v1 · draft)',
    benefitLabelEsInfancia: 'Complemento de Ayuda para la Infancia (ES)',
    benefitLabelNzFtc: 'Family Tax Credit (IRD NZ)',
    benefitLabelDkYdelse: 'Børne- og ungeydelse (DK)',
    benefitLabelSeBarnbidrag: 'Barnbidrag (SE)',
    benefitLabelNoBarnetrygd: 'Barnetrygd (NO)',
    benefitLabelFiLapsilisa: 'Lapsilisä (FI)',
    benefitLabelIsBarnabatur: 'Barnabætur (IS)',
    spousalSketchEs30: 'ES sketch: 30% of difference (pensión compensatoria)',
    spousalSketchNz30: 'NZ sketch: 30% of difference (spousal maintenance)',
    spousalSketchDk30: 'DK sketch: 30% of difference (ægtefællebidrag)',
    spousalSketchSe30: 'SE sketch: 30% of difference (underhåll till make)',
    spousalSketchNo30: 'NO sketch: 30% of difference (ektefellebidrag)',
    spousalSketchFi30: 'FI sketch: 30% of difference (puolison elatusapu)',
    spousalSketchIs30: 'IS sketch: 30% of difference (makalífeyrir)',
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
    ageTransitionTitle: 'Next age tier',
    ageTransitionAgeSuffix: 'years',
    ageTransitionFromPrefix: 'from',
    countryHintPrefix: 'Detected country (local):',
    countryHintSwitchButton: 'Switch to {model}',
    countryHintRecommendedGroup: 'Recommended (local)',
    incomeInputModeLabel: 'Input',
    incomeInputAnnual: 'Year',
    incomeInputMonthly: 'Month',
    netMonthlyLabel: 'Net income / month',
    modelGroupDach: 'DACH & Liechtenstein',
    modelGroupEurope: 'Europe',
    modelGroupGlobal: 'International',
    emptyStartHint: 'No income entered yet — enter figures on the left or try a non-binding example:',
    statusResetWithUndo: 'Draft reset.',
    shareFallbackLabel: 'Copy link manually:',
    btnNativeShare: 'Share…',
    nativeShareText: 'ShareSketch — anonymized maintenance & compensation sketch (non-binding)',
    statusPresetSlotsFull: 'All 10 local draft slots are full — delete one draft first to open a new blank form.',
    tableSourceLinkLabel: 'Inspect calculation table on GitHub',
    statusUpdatedInOtherTab: 'Drafts were updated in another tab.',
    btnReloadStore: 'Reload',
  },
};
