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
}

export const UI_CATALOG: Readonly<Record<Locale, UiCatalog>> = {
  de: {
    appTitle: 'ShareSketch',
    appSubtitle: 'Szenario- und Ausgleichsrechner (V1 Prototyp)',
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
    importModalSubtitle: 'Strikte Schema-Prüfung (v === 1, modelId === "generic_v1", ohne lang/region/Klarnamen).',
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
  },
  en: {
    appTitle: 'ShareSketch',
    appSubtitle: 'Scenario & Compensation Calculator (V1 Prototype)',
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
    importModalSubtitle: 'Strict schema validation (v === 1, modelId === "generic_v1", no lang/region/real names).',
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
  },
};
