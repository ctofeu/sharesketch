import type { Locale } from './locale';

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
}

export const UI_CATALOG: Readonly<Record<Locale, UiCatalog>> = {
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
    netAnnualLabel: 'Netto-Gesamtjahresbetrag (€)',
    pctLabel: 'Prozentteil für Kind (%)',
    contributionPreview: 'Rechnerischer Beitrag',
    careShareLabel: 'Betreuungsschlüssel (Summe 100 %)',
    careSharePresets: 'Schnellwahl',
    careShareFieldA: 'parent_a (Anteil / %)',
    careShareFieldB: 'parent_b (Anteil / %)',
    countrySectionTitle: 'Land & Zeitraum (vorbereitet)',
    countrySectionHint: 'ISO-2-Landescode; Regionscode bleibt ausschließlich lokal.',
    primaryCountryLabel: 'Land (ISO-2)',
    midYearSwitchToggle: 'Unterjähriger Landeswechsel (cp)',
    period1Label: 'Zeitraum 1',
    period2Label: 'Zeitraum 2',
    fromMonthLabel: 'Von (JJJJ-MM)',
    toMonthLabel: 'Bis (JJJJ-MM)',
    regionLocalLabel: 'Region (z. B. AT-9, DE-BY)',
    regionLocalBadge: 'Nur lokal',
    regionLocalPlaceholder: 'AT-9',
    flowTitle: 'Flussrichtung',
    flowBalanced: 'Ausgeglichen (0 €)',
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
    spousalManualAmountLabel: 'Jahresbetrag (€)',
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
    modelGenericOption: 'Generisch (generic_v1)',
    modelAtV1Option: 'Österreich (at_v1 · Entwurf)',
    modelDeV1Option: 'Deutschland (de_v1 · Entwurf)',
    modelChV1Option: 'Schweiz (ch_v1 · Entwurf)',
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
    netAnnualLabel: 'Net Annual Total (€)',
    pctLabel: 'Child Percentage (%)',
    contributionPreview: 'Calculated contribution',
    careShareLabel: 'Care Share Split (Total 100%)',
    careSharePresets: 'Presets',
    careShareFieldA: 'parent_a (Share / %)',
    careShareFieldB: 'parent_b (Share / %)',
    countrySectionTitle: 'Country & Period (Prepared)',
    countrySectionHint: 'ISO-2 country code; region code stays strictly local.',
    primaryCountryLabel: 'Country (ISO-2)',
    midYearSwitchToggle: 'Mid-year country change (cp)',
    period1Label: 'Period 1',
    period2Label: 'Period 2',
    fromMonthLabel: 'From (YYYY-MM)',
    toMonthLabel: 'To (YYYY-MM)',
    regionLocalLabel: 'Region (e.g. AT-9, DE-BY)',
    regionLocalBadge: 'Local only',
    regionLocalPlaceholder: 'AT-9',
    flowTitle: 'Flow Direction',
    flowBalanced: 'Balanced (0 €)',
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
    spousalManualAmountLabel: 'Annual amount (€)',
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
    modelGenericOption: 'Generic (generic_v1)',
    modelAtV1Option: 'Austria (at_v1 · draft)',
    modelDeV1Option: 'Germany (de_v1 · draft)',
    modelChV1Option: 'Switzerland (ch_v1 · draft)',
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
  },
};
