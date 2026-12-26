import type { LegalCatalog } from '../coreLegalCatalog';
import { formatEuWarningGroup1, getGroup1PromptSchemas, type LocaleBundle } from './bundleTypes';
import type { UiCatalog } from '../uiCatalog';

export const UI_IT: UiCatalog = {
  appTitle: 'ShareSketch',
  appSubtitle: 'Calcolatore di scenari e conguagli (locale e pseudonimizzato)',
  modelBadge: 'Modello: generic_v1',
  languageLabel: 'Lingua',
  resetButton: 'Ripristina',
  storageBadgeIndexedDb: 'Salvato localmente (IndexedDB)',
  storageBadgeMemory: 'Solo memoria (fallback)',
  sectionInputs: 'Dati (anno di riferimento)',
  sectionResult: 'Conguaglio e direzione del flusso',
  yearLabel: 'Anno di riferimento',
  ageBracketLabel: 'Fascia d’età (opzionale)',
  ageBracketNone: 'Non specificata',
  parentALabel: 'Genitore A (parent_a)',
  parentBLabel: 'Genitore B (parent_b)',
  netAnnualLabel: 'Reddito netto annuo totale',
  pctLabel: 'Percentuale per il figlio (%)',
  contributionPreview: 'Contributo calcolato',
  careShareLabel: 'Ripartizione cura (totale 100 %)',
  careSharePresets: 'Preimpostazioni',
  careShareFieldA: 'parent_a (quota / %)',
  careShareFieldB: 'parent_b (quota / %)',
  countrySectionTitle: 'Paese, regione e trasferimento',
  countrySectionHint: 'Determina valuta, riferimenti regionali locali ed eventuali cambi di paese nell’anno.',
  primaryCountryLabel: 'Paese (ISO-2)',
  midYearSwitchToggle: 'Cambio di paese durante l’anno (opzionale, cp)',
  period1Label: 'Periodo 1',
  period2Label: 'Periodo 2',
  fromMonthLabel: 'Da (AAAA-MM)',
  toMonthLabel: 'A (AAAA-MM)',
  regionLocalLabel: 'Regione (es. IT-BZ, CH-TI)',
  regionLocalBadge: 'Solo locale',
  regionLocalPlaceholder: 'IT-BZ',
  flowTitle: 'Direzione del flusso',
  flowBalanced: 'In equilibrio',
  flowAToB: 'parent_a → parent_b',
  flowBToA: 'parent_b → parent_a',
  annualAmountLabel: 'Conguaglio annuo totale',
  monthlyToggleLabel: 'Mostra equivalente mensile (÷ 12) come riferimento',
  monthlySecondaryLabel: 'Riferimento mensile (÷ 12, non vincolante)',
  breakdownTitle: 'Dettaglio calcolo (generic_v1)',
  breakdownContributionA: 'Contributo parent_a',
  breakdownContributionB: 'Contributo parent_b',
  breakdownTotalDemand: 'Fabbisogno totale (contributionA + contributionB)',
  breakdownExpectedA: 'Atteso in base alla cura (parent_a)',
  breakdownExpectedB: 'Atteso in base alla cura (parent_b)',
  breakdownDeltaA: 'deltaA (contributionA − expectedByCareA)',
  deltaFormulaNote: 'Positivo: parent_a paga a parent_b · Negativo: parent_b paga a parent_a',
  shareBarTitle: 'Condivisione ed esportazione',
  btnExportJson: 'Esporta JSON',
  btnImportJson: 'Importa JSON',
  btnCopyUrl: 'Copia link URL',
  btnShowQr: 'Mostra codice QR',
  statusUrlCopied: 'Link di condivisione copiato negli appunti.',
  statusUrlCompacted: 'Link copiato (cp accorciato per il limite di 2500 caratteri).',
  statusUrlTooLong: 'L’URL supera 2500 caratteri — esporta in JSON.',
  statusJsonExported: 'Scenario JSON esportato (senza lang/region).',
  statusJsonImported: 'Scenario JSON caricato con successo.',
  statusLoadedFromHash: 'Scenario caricato dal frammento URL.',
  statusHashInvalid: 'Impossibile caricare il link URL (formato non valido).',
  statusMemoryFallback: 'IndexedDB è bloccato — dati mantenuti solo in memoria.',
  statusClipboardError: 'Copia non riuscita. Copia il link dalla finestra QR.',
  qrModalTitle: 'Condividi codice QR',
  qrModalSubtitle: 'Stesso URL di “Copia link URL” (correzione errore L).',
  qrCharCount: 'Lunghezza',
  qrCompactedNotice: 'Nota: i cambi di paese infrannuali (cp) sono stati rimossi per rispettare il limite di 2500 caratteri.',
  qrTooLongTitle: 'URL troppo lungo per il codice QR',
  qrTooLongBody: 'Lo scenario supera il limite sicuro di 2500 caratteri. Usa l’esportazione JSON.',
  qrFallbackExportJson: 'Esporta come JSON',
  qrClose: 'Chiudi',
  importModalTitle: 'Importa JSON',
  importModalSubtitle: 'Validazione rigorosa (v: 1, v: 2 o import parziale partial: true; senza lang/region/nomi).',
  importFileLabel: 'Seleziona file JSON',
  importPasteLabel: 'Oppure incolla direttamente il JSON',
  importPastePlaceholder: '{"v":1,"modelId":"generic_v1",...}',
  importSubmit: 'Valida e carica',
  importCancel: 'Annulla',
  importErrorPrefix: 'Importazione rifiutata:',
  jurisdictionLabel: 'Contesto',
  originalTermLabel: 'Termine originale',
  localRegionBadgePrefix: 'Regione (solo locale)',
  backupSectionLabel: 'Backup locale dello store (solo locale — escluso da #s= / QR)',
  btnExportBackup: 'Backup store (JSON)',
  btnImportBackup: 'Carica backup',
  statusBackupExported: 'Backup locale (JSON) esportato (include regione locale; non per #s=/QR).',
  statusBackupImported: 'Backup locale caricato.',
  statusBackupInvalid: 'Backup locale non valido.',
  privacyFootNote: 'Client-only · Nessun nome reale, nessun invio al server · La lingua non viene inclusa nel link.',
  calcTitle: 'Calcolatrice',
  calcPlaceholder: 'es. (48000 * 0,2) - (16800 * 0,57)',
  calcEvalLabel: 'Calcola',
  calcClearLabel: 'Svuota',
  calcFormulaToggle: 'Inserisci formula del risultato',
  calcError: 'Espressione non valida o divisione per 0.',
  directToChildToggle: 'Pagamento diretto a child_1 (es. 18+ / nucleo proprio)',
  directToChildHint: 'Tutti i genitori coinvolti versano direttamente a child_1 — la chiave di cura è disattivata.',
  directToChildSummary: 'Pagamento diretto a child_1',
  directToChildTotalLabel: 'Totale annuo versato a child_1',
  childFlowBadge: 'Mantenimento figli',
  spousalSectionTitle: 'Assegno coniuge (opzionale)',
  spousalActiveBadge: 'Attivo',
  spousalEnableToggle: 'Includi l’assegno per il coniuge come voce separata',
  spousalModeLabel: 'Metodo di calcolo',
  spousalModeManual: 'Importo annuo fisso',
  spousalModeDiffPct: 'Differenza reddito (%)',
  spousalManualAmountLabel: 'Importo annuo',
  spousalManualPayerLabel: 'Direzione pagamento',
  spousalDiffPctLabel: 'Quota sulla differenza netta dopo mantenimento figli (%)',
  spousalDisclaimerNote: 'Bozza non vincolante — le regole variano molto in base al paese.',
  spousalFlowTitle: 'Assegno coniuge (separato)',
  spousalBaseA: 'Base dopo mantenimento figli (parent_a)',
  spousalBaseB: 'Base dopo mantenimento figli (parent_b)',
  netSummaryTitle: 'Totale informativo (parent_a ↔ parent_b)',
  netSummaryNote: 'Solo informativo — mantenimento figli e coniuge restano diritti distinti.',
  btnAddChild: '+ Aggiungi figlio',
  btnRemoveChild: 'Rimuovi figlio',
  totalContributionPreview: 'Totale tutti i figli',
  perChildBreakdownTitle: 'Dettaglio per figlio',
  betweenParentsSummaryTitle: 'Conguaglio tra genitori (parent_a ↔ parent_b)',
  childCountBadge: 'Figli',
  slotsTitle: 'Varianti',
  slotDefaultPrefix: 'Variante',
  slotLabelPlaceholder: 'Etichetta (locale, es. Variante A)',
  slotLabelAria: 'Etichetta locale scenario',
  btnDuplicateSlot: '+ Duplica',
  btnDeleteSlot: 'Elimina variante',
  btnCompareSlots: 'Confronta',
  compareTitle: 'Confronto varianti (Δ = Confronto − Attiva)',
  compareWithLabel: 'Con:',
  compareMetric: 'Metrica',
  compareOffsetLabel: 'Saldo A↔B',
  slotsLocalOnlyHint: 'Varianti ed etichette restano solo locali (escluse da link/QR).',
  btnAddParent: '+ Genitore',
  btnRemoveParent: 'Rimuovi genitore',
  participatingParentsLabel: 'Genitori partecipanti (min. 2)',
  multiParentCareLabel: 'Quote di cura (totale 100 %)',
  btnEqualSplit: 'Equo',
  careShareSumLabel: 'Somma',
  interParentFlowTitle: 'Conguaglio',
  btnConvertToPercent: 'Converti in %',
  ratioModeBadge: 'Rapporto',
  btnUndo: 'Annulla',
  btnRedo: 'Ripristina',
  cashSummaryAllChildren: 'Saldo (tutti i figli)',
  cashPaysPrefix: 'paga',
  cashReceivesPrefix: 'riceve',
  breakdownTotalDemandMulti: 'Fabbisogno totale (tutti i contributi)',
  breakdownInKindSuffix: 'cura inclusa',
  sectionInputsBase: 'Dati',
  ageModeBracket: 'Fascia d’età',
  ageModeBirth: 'Data di nascita',
  birthYearLabel: 'Anno',
  birthMonthLabel: 'Mese (opz.)',
  birthDayLabel: 'Giorno (opz.)',
  birthOptionalNone: '–',
  birthDerivedAgeUnit: 'anni',
  birthMidYearSwitch: 'Cambio nell’anno',
  birthPrivacyHint: 'Nota: la data di nascita è inclusa nel link; usa fascia d’età o solo anno per minimizzare i dati.',
  spousalTabLabel: 'Assegno coniuge',
  btnAddSpousalTab: '+ Assegno coniuge',
  btnRemoveSpousalTab: 'Rimuovi assegno coniuge',
  spousalSelectSecondHint: 'Seleziona un secondo genitore per l’assegno coniuge.',
  spousalChildDeductionLabel: 'Deduzione mantenimento figli',
  spousalPostChildBaseLabel: 'Base dopo mantenimento figli',
  btnPromptLibrary: 'Modelli / Prompt',
  promptModalTitle: 'Libreria prompt IA',
  promptModalSubtitle: 'Prompt copiabili per dichiarazioni fiscali, sentenze o calendari — output JSON anonimizzato.',
  promptPrivacyWarning: 'Importante: oscura nomi reali, indirizzi, codici fiscali e IBAN prima di caricare documenti su servizi IA esterni!',
  promptTargetParentLabel: 'Genitore di destinazione',
  promptCopyBtn: 'Copia prompt',
  promptCopiedBtn: 'Copiato!',
  promptOpenImportBtn: 'Vai all’import JSON',
  promptBadgePartial: 'Import parziale (partial: true)',
  promptBadgeFull: 'Import completo (v: 2)',
  statusPartialImported: 'Import parziale applicato alla variante attiva.',
  importPartialHint: 'Supporta anche blocchi Markdown (```json ... ```) e import parziali ("partial": true).',
  btnPrivacyLegal: 'Privacy e note legali',
  privacyModalTitle: 'Privacy, note legali e fonti ufficiali',
  privacyLinksHeading: 'Link ufficiali (leggi e autorità)',
  btnClearAllLocalData: 'Elimina tutti i dati locali',
  statusAllLocalDataCleared: 'Tutti i dati locali sono stati eliminati.',
  modelSelectLabel: 'Modello di calcolo',
  modelGenericOption: 'Generico – altri paesi (generic_v1)',
  modelAtV1Option: 'Austria (at_v1 · bozza)',
  modelDeV1Option: 'Germania (de_v1 · bozza)',
  modelChV1Option: 'Svizzera (ch_v1 · bozza)',
  modelLiV1Option: 'Liechtenstein (li_v1 · bozza)',
  modelLuV1Option: 'Lussemburgo (lu_v1 · bozza)',
  modelBeV1Option: 'Belgio (be_v1 · bozza)',
  modelItV1Option: 'Italia (it_v1 · bozza)',
  modelFrV1Option: 'Francia (fr_v1 · bozza)',
  modelNlV1Option: 'Paesi Bassi (nl_v1 · bozza)',
  modelIeV1Option: 'Irlanda (ie_v1 · bozza)',
  modelMtV1Option: 'Malta (mt_v1 · bozza)',
  modelUkV1Option: 'Regno Unito (uk_v1 · bozza)',
  modelUsV1Option: 'Stati Uniti (us_v1 · bozza)',
  modelCaV1Option: 'Canada (ca_v1 · bozza)',
  modelAuV1Option: 'Australia (au_v1 · bozza)',
  nationalChildDetailsTitle: 'Dettagli opzionali (figlio)',
  childOwnIncomeLabel: 'Reddito proprio del figlio / anno',
  childcareCostLabel: 'Costi assistenza / asilo / anno',
  benefitRecipientLabel: 'Beneficiario prestazioni familiari',
  benefitRecipientDefault: 'Predefinito (genitore collocatario)',
  benefitRecipientSplit: 'Diviso',
  employmentStatusLabel: 'Stato occupazionale',
  employmentEmployed: 'Occupato',
  employmentNotEmployed: 'Non occupato',
  livingCostAnnualLabel: 'Abitazione e sanità / anno',
  otherChildObligationsLabel: 'Altri figli fuori scenario',
  autoObligationsLabel: 'Conteggiati dalle schede',
  autoObligationsHint: 'Figli e coniugi nelle schede sopra sono conteggiati automaticamente.',
  obligationChildSingular: 'figlio',
  obligationChildPlural: 'figli',
  obligationSpousalSingular: 'coniuge',
  obligationSpousalPlural: 'coniugi',
  warningsTitle: 'Avvisi e note',
  shortfallTitle: 'Deficit / Manko / Minimo vitale',
  traceTitle: 'Passaggi di calcolo (Trace)',
  promptBadgePrivate: 'Solo locale (Lordo→Netto)',
  btnOpenGrossNet: 'Lordo→Netto',
  grossNetTriggerTitle: 'Apri il calcolatore privato Lordo-Netto per questo genitore (locale)',
  grossNetModalTitle: 'Calcolatore privato Lordo-Netto',
  grossNetModalSubtitle: 'Solo per questo genitore — opzionale, locale ed escluso dal link di condivisione.',
  grossNetPrivacyBanner: 'Privato e solo locale: mai incluso in #s=, codice QR, JSON condiviso o backup standard.',
  grossNetDisclaimer: 'Bozza non vincolante — stima indicativa, non sostituisce consulenza fiscale o legale.',
  grossNetCountryLabel: 'Paese fiscale',
  grossNetYearLabel: 'Anno',
  grossNetModeEmployed: 'Dipendente',
  grossNetModeSelfEmployed: 'Autonomo',
  grossNetModeCombined: 'Combinato',
  grossNetEmployedGrossLabel: 'Lordo annuo (dipendente)',
  grossNetPaymentsLabel: 'Mensilità / anno',
  grossNetMonthlyHintPrefix: 'circa',
  grossNetProfitModeLabel: 'Calcolo utile',
  grossNetProfitDirect: 'Diretto',
  grossNetProfitRevExp: 'Ricavi − costi',
  grossNetProfitThreeYear: 'Media 3 anni',
  grossNetProfitAnnualLabel: 'Utile annuo (pre-imposte/contr.)',
  grossNetRevenueLabel: 'Ricavi / anno',
  grossNetExpensesLabel: 'Costi / anno',
  grossNetYearProfitLabel: 'Anno',
  grossNetReliefsTitle: 'Agevolazioni fiscali e rettifiche',
  grossNetExtraDeductibleLabel: 'Altre deduzioni / anno',
  grossNetExtraCreditLabel: 'Altri crediti d’imposta / anno',
  grossNetCustomMaintAdjLabel: 'Rettifica mantenimento (+/−) / anno',
  grossNetCustomMaintAdjHint: 'es. debiti professionali (−) o redditi extra (+).',
  grossNetAtFaboModeLabel: 'Familienbonus Plus',
  grossNetAtFaboNone: 'Nessuno',
  grossNetAtFaboHalf: 'Metà (50 %)',
  grossNetAtFaboFull: 'Intero (100 %)',
  grossNetAtChildrenU18Label: 'Figli < 18 anni',
  grossNetAtChildren18PlusLabel: 'Figli 18+ anni',
  grossNetAtUhabChildrenLabel: 'Unterhaltsabsetzbetrag (figli)',
  grossNetAtSingleParentLabel: 'AVAB / AEAB (genitore solo)',
  grossNetAtPendlerpauschaleLabel: 'Pendlerpauschale / anno',
  grossNetAtPendlereuroLabel: 'Pendlereuro / anno',
  grossNetAtGrundfreibetragLabel: 'Applica deduzione 15 % (§ 10 EStG)',
  grossNetAtCustomSvLabel: 'Contributi previdenziali propri / anno (opz.)',
  grossNetDeTaxClassLabel: 'Classe fiscale (riferimento)',
  grossNetDeSingleParentChildrenLabel: 'Figli nel nucleo (§ 24b)',
  grossNetDeChurchTaxLabel: 'Imposta ecclesiastica',
  grossNetDeKvZusatzLabel: 'Contributo sanitario add. (%)',
  grossNetDePvChildrenLabel: 'Figli (assicurazione non autosuff.)',
  grossNetDeWorkExpensesModeLabel: 'Spese professionali',
  grossNetDeWorkExpensesAuto: '5 % (50–150 €/mese)',
  grossNetDeWorkExpensesCustom: 'Importo personalizzato',
  grossNetDeWorkExpensesNone: 'Nessuna',
  grossNetDeCustomWorkExpensesLabel: 'Spese professionali proprie / anno',
  grossNetDeSelfVorsorgeLabel: 'Previdenza / sanità (autonomo) / anno',
  grossNetChAgeBandLabel: 'Fascia età LPP',
  grossNetChTaxRateOverrideLabel: 'Aliquota fiscale effettiva (%) (opz.)',
  grossNetChTaxRatePlaceholder: 'Stima',
  grossNetChPillar3aLabel: 'Pilastro 3a / anno',
  grossNetChChildDeductionLabel: 'Figli (deduzione fiscale)',
  grossNetChCustomBvgLabel: 'Contributo LPP proprio / anno (opz.)',
  grossNetActualNetTitle: 'Netto in busta (incl. bonus)',
  grossNetMaintNetTitle: 'Netto annuo rilevante per mantenimento',
  grossNetPerMonthSuffix: '/ mese',
  grossNetPerYearSuffix: '/ anno',
  grossNetDeltaLabel: 'Differenza mantenimento vs netto',
  grossNetWaterfallTitle: 'Dettaglio fasi di calcolo',
  grossNetStepGrossTotal: 'Lordo / utile totale',
  grossNetStepSocialSecurity: 'Previdenza / contributi sociali',
  grossNetStepGrundfreibetrag: 'Deduzione base (15 %)',
  grossNetStepPendlerpauschale: 'Indennità pendolari',
  grossNetStepEntlastungsbetrag: 'Agevolazione genitore solo (§ 24b)',
  grossNetStepPillar3a: 'Pilastro 3a',
  grossNetStepChildDeduction: 'Deduzione figli (stima)',
  grossNetStepExtraDeductible: 'Altre deduzioni',
  grossNetStepTaxableBase: 'Base imponibile',
  grossNetStepIncomeTax: 'Imposta sul reddito',
  grossNetStepTaxCredits: 'Detrazioni applicate',
  grossNetStepFamilienbonusPlus: 'di cui Familienbonus Plus',
  grossNetStepUnterhaltsabsetzbetrag: 'di cui Unterhaltsabsetzbetrag',
  grossNetStepWorkExpenses: 'Spese professionali',
  grossNetStepCustomMaintAdj: 'Rettifica personalizzata',
  grossNetBtnExportPrivate: 'Esporta privato (JSON)',
  grossNetBtnImportPrivate: 'Importa privato',
  grossNetBtnDeletePrivate: 'Elimina dati privati',
  grossNetBtnApplyMaintenance: 'Applica netto mantenimento',
  grossNetBtnApplyActual: 'Applica netto in busta',
  grossNetImportFileLabel: 'Scegli file JSON privato',
  grossNetImportPastePlaceholder: '{"kind":"sharesketch_gross_net_private","v":1,"localOnly":true,...}',
  grossNetImportSubmit: 'Valida e carica',
  grossNetStatusExported: 'JSON privato Lordo-Netto scaricato (solo locale).',
  grossNetStatusImported: 'JSON privato Lordo-Netto caricato.',
  grossNetStatusDeleted: 'Dati privati eliminati per questo genitore.',
  grossNetStatusApplied: 'Netto annuo applicato allo scenario.',
  gnPrivacyOneLine: 'Solo locale per questo genitore — escluso da link, QR e backup.',
  gnPositionsHeading: 'Voci di reddito',
  gnPositionsHint: 'Importo × numero (es. 14, 12, 6, 4,5 o 1)',
  gnPositionTypeLabel: 'Tipo di voce',
  gnKindEmployed: 'Dipendente',
  gnKindSelfEmployed: 'Autonomo',
  gnKindChildcare: 'Assegno parentale / cura',
  gnKindUnemployment: 'Disoccupazione',
  gnKindOtherTaxable: 'Altro (imponibile)',
  gnKindOtherNet: 'Altro (netto)',
  gnBasisGross: 'Lordo',
  gnBasisNet: 'Netto',
  gnBtnRemovePosition: 'Rimuovi voce',
  gnAddPositionLabel: 'Aggiungi:',
  gnQuickAddChildcare: 'Assegno parentale',
  gnQuickAddUnemployment: 'Disoccupazione',
  gnOverviewHeading: 'Riepilogo (quote e contributo netto)',
  gnColPosition: 'Voce',
  gnColShare: 'Quota',
  gnColNetYear: 'Netto / anno',
  gnColNetMonth: 'Netto / mese',
  gnOverviewTotalLabel: 'Totale (mantenimento)',
  gnActualNetInline: 'Netto in busta (confronto)',
  gnBtnApplyNet: 'Applica netto',
  compareCurrencyMismatchPrefix: 'Valute diverse',
  compareCurrencyMismatchSuffix: '— le differenze non vengono compensate.',
  scenarioCurrencyLabel: 'Valuta',
  countryLockedHint: 'Collegato al modello selezionato in alto. Cambia modello sopra per modificare.',
  regionHintAt: 'Solo informativo (AT-1 – AT-9) — aliquote federali.',
  regionHintDe: 'Gestisce localmente riferimenti regionali (DE-SN, DE-BY/DE-BW).',
  regionHintCh: 'Gestisce localmente assegni familiari e imposta stimata (14 cantoni: ZH, GE, ZG, VD, BS, BE, AG, LU, SG, TI, BL, VS, TG, FR).',
  regionHintLi: 'Solo informativo — assegni AHV-IV-FAK nazionali.',
  regionHintLu: 'Solo informativo — assegni CAE nazionali.',
  regionHintBe: 'Con BE-WLG o BE-DG applica localmente l’assegno Ostbelgien (DG).',
  regionHintIt: 'Con IT-BZ aggiunge localmente il Landeskindergeld Alto Adige (+70 €/mese).',
  regionHintFr: 'Solo informativo — gli assegni familiari CAF valgono a livello nazionale.',
  regionHintNl: 'Solo informativo — la Kinderbijslag (SVB) vale a livello nazionale.',
  regionHintIe: 'Solo informativo — il Child Benefit (DSP) vale a livello nazionale.',
  regionHintMt: 'Solo informativo — la Children’s Allowance vale a livello nazionale.',
  regionHintGb: 'Solo informativo (GB-ENG/SCT/WLS/NIR) — tariffe CMS valide in tutto il Regno Unito.',
  regionHintUs: 'Attiva localmente le linee guida statali USA (US-TX, US-NY, US-CA, US-FL, US-IL, US-WA).',
  regionHintCa: 'Codice provincia opzionale (CA-ON, CA-QC, CA-BC, CA-AB; mai condiviso).',
  regionHintAu: 'Codice stato opzionale (AU-NSW, AU-VIC, AU-QLD, AU-WA; mai condiviso).',
  regionHintGeneric: 'Codice regione locale opzionale (ISO-3166-2), mai condiviso.',
  midYearSwitchExplanation: 'Documenta un cambio di residenza infrannuale (es. AT → DE da luglio) nello scenario condiviso.',
  gnFxRateLabel: 'Tasso di cambio (1 CHF =)',
  gnConvertToScenarioLabel: 'Conversione nella valuta dello scenario',
  gnBtnApplyConvertedLabel: 'Applica in {currency}',
  gnApproxCountryNotice: 'Nota: per {country} il calcolatore Lordo→Netto utilizza attualmente l’approssimazione {engine} (adatta tramite voci nette o deduzioni se necessario).',
  currencySwitchWarnPrefix: 'Valuta modificata',
  currencySwitchWarnSuffix: 'Gli importi esistenti non sono stati convertiti automaticamente — verifica i valori.',
  gnBtnFetchEcbLatest: 'Tasso BCE giornaliero',
  gnBtnFetchEcbYearAvg: 'Media BCE',
  gnFxLoading: 'Caricamento…',
  gnFxQuoteLatestPrefix: 'Tasso di riferimento BCE del',
  gnFxQuoteAvgPrefix: 'Media annua BCE',
  gnFxOptInHint: 'Richiesta solo al clic (api.frankfurter.dev / BCE; nessun dato personale inviato).',
  gnFxFetchErrorPrefix: 'Errore recupero tasso (inserimento manuale attivo):',
  gnFieldAmountLabel: 'Importo',
  gnFieldMultiplierLabel: 'Numero / anno',
  carryOverNoticePrefix: 'I valori indicativi di',
  carryOverNoticeSuffix: 'sono stati riportati nel modello generico.',
  taxCreditRecipientLabel: 'Ripartizione Familienbonus Plus',
  taxCreditRecipientSplit: 'Diviso (50 / 50)',
  benefitsCardTitle: 'Misure fiscali e assegni per il figlio',
  benefitsColMeasure: 'Misura',
  benefitsColAnnual: 'Importo / anno',
  benefitsColRecipient: 'Erogato a',
  benefitsPayoutTotalsLabel: 'Totale erogato',
  benefitsPoolCheckbox: 'Calcolo alternativo: fondo figlio (assegni + % genitori destinati al figlio)',
  benefitsPoolHint: 'Tutti gli assegni e le quote percentuali confluiscono nel fondo figlio e vengono ripartiti per quota di cura.',
  benefitsPoolResultTitle: 'Risultato fondo figlio (alternativo)',
  benefitsPoolFormulaLabel: 'Contributi genitori + assegni = fondo figlio',
  benefitLabelAtFbhKab: 'Familienbeihilfe + Kinderabsetzbetrag',
  benefitLabelAtSchulstart: 'Schulstartgeld (6–15 anni)',
  benefitLabelAtFabo: 'Familienbonus Plus',
  benefitLabelAtUhab: 'Unterhaltsabsetzbetrag',
  benefitLabelDeKindergeld: 'Kindergeld',
  benefitLabelChFamilienzulage: 'Assegno familiare (CH)',
  benefitLabelLiFamilienzulage: 'Assegno familiare (AHV-IV-FAK)',
  benefitLabelLuAllocation: 'Allocation familiale (CAE)',
  benefitLabelBeKindergeld: 'Assegno familiare / Kindergeld',
  benefitLabelItAssegnoUnico: 'Assegno Unico Universale (INPS)',
  benefitLabelItBzLandeskindergeld: 'Landeskindergeld Alto Adige (IT-BZ)',
  benefitLabelFrCaf: 'Allocations familiales (CAF, da 2 figli)',
  benefitLabelNlKinderbijslag: 'Kinderbijslag (SVB)',
  benefitLabelIeChildBenefit: 'Child Benefit (DSP)',
  benefitLabelMtAllowance: 'Children’s Allowance (MT)',
  benefitLabelUkChildBenefit: 'Child Benefit (HMRC)',
  benefitLabelUsCtc: 'Child Tax Credit (IRS)',
  benefitLabelCaCcb: 'Canada Child Benefit (CRA)',
  benefitLabelAuFtb: 'Family Tax Benefit Part A (AU)',
  btnPrintPdf: 'Stampa / PDF',
  printSheetTitle: 'ShareSketch — Riepilogo scenario (non vincolante)',
  printGeneratedOn: 'Generato il',
  printParentsHeading: 'Genitori e redditi',
  printChildrenHeading: 'Figli e cura',
  printResultsHeading: 'Conguaglio e flussi finanziari',
  printColAge: 'Età / nascita',
  printColCare: 'Cura',
  printPrivateExcludedNote: 'Nota: i dettagli privati Lordo-Netto sono esclusi da questa stampa per privacy.',
  printQrCaption: 'Scansiona scenario',
  printQrTooLongNote: 'QR saltato (> 2500 caratteri — usa export JSON)',
  chBreakdownTitle: 'Dettaglio CH (Barunterhalt vs Betreuungsunterhalt)',
  chColBarunterhalt: 'Barunterhalt (diretto)',
  chColBetreuungsunterhalt: 'Betreuungsunterhalt (cura)',
  chColSurplus: 'Quota eccedenza',
  chMankoShortfallPrefix: 'Deficit Manko',
  spousalNationalModeLabel: 'Modello nazionale (bozza)',
  spousalSketchAt33: 'Bozza AT: 33 % (monoreddito)',
  spousalSketchAt40: 'Bozza AT: 40 % combinato − reddito proprio',
  spousalSketchDe45: 'Bozza DE: 45 % differenza (9/20, occupato)',
  spousalSketchDe50: 'Bozza DE: 50 % differenza (non occupato)',
  spousalSketchChTwoStage: 'Bozza CH: due fasi (minimo vitale + eccedenza 50/50)',
  spousalSketchLi33: 'Bozza LI: 33 % (monoreddito)',
  spousalSketchLi40: 'Bozza LI: 40 % combinato − reddito proprio',
  spousalSketchLu33: 'Bozza LU: 33 % differenza dopo mantenimento figli',
  spousalSketchBe33: 'Bozza BE: 33 % differenza (max 1/3 netto, Art. 301 CC)',
  spousalSketchIt30: 'Bozza IT: 30 % differenza dopo mantenimento figli',
  spousalSketchFr30: 'Bozza FR: 30 % differenza dopo mantenimento figli',
  spousalSketchNl30: 'Bozza NL: 30 % differenza (partneralimentatie)',
  spousalSketchIe30: 'Bozza IE: 30 % differenza dopo mantenimento figli',
  spousalSketchMt30: 'Bozza MT: 30 % differenza dopo mantenimento figli',
  spousalSketchUk30: 'Bozza UK: 30 % differenza dopo mantenimento figli',
  spousalSketchUs30: 'Bozza US: 30 % differenza (alimony)',
  spousalSketchCa30: 'Bozza CA: 30 % differenza (SSAG)',
  spousalSketchAu30: 'Bozza AU: 30 % differenza (spousal maintenance)',
  spousalNationalSwitchManualHint: 'Passa a “Importo annuo fisso” sopra per inserire valori personalizzati.',
  spousalDiffPresetsLabel: 'Riferimenti:',
  childSpecialNeedsLabel: 'Spese straordinarie / anno (opzionale, separato)',
  specialNeedsCardTitle: 'Spese straordinarie (proporzionali al reddito, separate)',
  specialNeedsCardHint: 'es. asilo, apparecchio dentale, occhiali o gite — ripartite in base al reddito, separate dal mantenimento ordinario.',
  specialNeedsColTotal: 'Importo / anno',
  specialNeedsColSplit: 'Ripartizione',
  specialNeedsTotalsLabel: 'Totale per genitore',
  skipToMainLabel: 'Vai al contenuto principale',
  themeToggleLabel: 'Cambia tema',
  themeLight: 'Chiaro',
  themeDark: 'Scuro',
  expandLabel: 'espandi',
  collapseLabel: 'comprimi',
  deltaPositivePrefix: 'Positivo',
  deltaNegativePrefix: 'Negativo',
  exportScopeLabel: 'Ambito di esportazione',
  exportScopeAll: 'Tutto (scenario completo)',
  exportScopeGroupChildren: 'Solo un figlio',
  exportScopeGroupParents: 'Focus genitore',
  exportScopeChildPrefix: 'Solo',
  exportScopeParentPrefix: 'Focus',
  exportScopeIncludedPrefix: 'Include:',
  exportScopeExcludedPrefix: 'Esclusi:',
  exportScopeRenumberHint: 'Gli ID vengono rinumerati in modo anonimo (nessun dato di terzi).',
  exportScopeObligationsHint: 'I figli esclusi vengono conteggiati anonimamente come ulteriori obblighi di mantenimento.',
  exportScopeQrBadge: 'Estratto filtrato',
  exampleSelectPlaceholder: 'Carica esempio…',
  exampleResidenz: 'Affidamento prevalente (1 figlio)',
  exampleWechselmodell: 'Affidamento condiviso 50/50 (2 figli)',
  examplePatchwork: 'Famiglia allargata (3 genitori, 2 figli)',
  statusExampleLoaded: 'Esempio caricato (annullabile).',
  grossNetUsHohLabel: 'Stato Head of Household (US)',
  grossNetFrChildPartsLabel: 'Quotient familial — quote figli (0–6)',
  modelEsV1Option: 'Spagna (es_v1 · bozza)',
  modelNzV1Option: 'Nuova Zelanda (nz_v1 · bozza)',
  modelDkV1Option: 'Danimarca (dk_v1 · bozza)',
  modelSeV1Option: 'Svezia (se_v1 · bozza)',
  modelNoV1Option: 'Norvegia (no_v1 · bozza)',
  modelFiV1Option: 'Finlandia (fi_v1 · bozza)',
  modelIsV1Option: 'Islanda (is_v1 · bozza)',
  benefitLabelEsInfancia: 'Complemento de Ayuda para la Infancia (ES)',
  benefitLabelNzFtc: 'Family Tax Credit (IRD NZ)',
  benefitLabelDkYdelse: 'Børne- og ungeydelse (DK)',
  benefitLabelSeBarnbidrag: 'Barnbidrag (SE)',
  benefitLabelNoBarnetrygd: 'Barnetrygd (NO)',
  benefitLabelFiLapsilisa: 'Lapsilisä (FI)',
  benefitLabelIsBarnabatur: 'Barnabætur (IS)',
  spousalSketchEs30: 'Bozza ES: 30 % (pensión compensatoria)',
  spousalSketchNz30: 'Bozza NZ: 30 % (spousal maintenance)',
  spousalSketchDk30: 'Bozza DK: 30 % (ægtefællebidrag)',
  spousalSketchSe30: 'Bozza SE: 30 % (underhåll till make)',
  spousalSketchNo30: 'Bozza NO: 30 % (ektefellebidrag)',
  spousalSketchFi30: 'Bozza FI: 30 % (puolison elatusapu)',
  spousalSketchIs30: 'Bozza IS: 30 % (makalífeyrir)',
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
  ageTransitionTitle: 'Prossima fascia d’età',
  ageTransitionAgeSuffix: 'anni',
  ageTransitionFromPrefix: 'da',
  countryHintPrefix: "Paese rilevato (locale):",
  countryHintSwitchButton: "Passa a {model}",
  countryHintRecommendedGroup: "Consigliato (locale)",
  incomeInputModeLabel: "Inserimento",
  incomeInputAnnual: "Anno",
  incomeInputMonthly: "Mese",
  netMonthlyLabel: "Reddito netto / mese",
  modelGroupDach: "DACH & Liechtenstein",
  modelGroupEurope: "Europa",
  modelGroupGlobal: "Internazionale",
  emptyStartHint: "Nessun reddito inserito — compila a sinistra o prova un esempio non vincolante:",
  statusResetWithUndo: "Bozza reimpostata.",
  shareFallbackLabel: "Copia il link manualmente:",
  btnNativeShare: "Condividi…",
  nativeShareText: "ShareSketch — bozza anonimizzata (non vincolante)",
  statusPresetSlotsFull: "Tutti i 10 spazi locali sono occupati — eliminane uno per aprire un nuovo modulo vuoto.",
  tableSourceLinkLabel: "Verifica la tabella di calcolo su GitHub",
  statusUpdatedInOtherTab: "Le bozze sono state aggiornate in un’altra scheda.",
  btnReloadStore: "Ricarica",
};

const LEGAL_IT: LegalCatalog = {
    nonBindingDisclaimer:
      'Bozza di scenario (non vincolante) — non costituisce consulenza legale né un calcolo ufficiale o giudiziario.',
    modelScopeNote:
      'Il modello generic_v1 serve esclusivamente a testare proporzioni e usabilità; scostamenti dovuti a divari di reddito, mantenimento in natura, prestazioni pubbliche o diritto nazionale non sono modellati in generic_v1.',
    legalScopeNote:
      'ShareSketch non fornisce consulenza legale o fiscale (RDG DE / RAO AT / BGFA CH). Tutti i valori, le note e i link sono indicazioni non vincolanti senza garanzia.',
    privacyTitle: 'Privacy & limiti tecnici (GDPR / nLPD)',
    privacyClientOnly:
      'Tutti i calcoli e le bozze restano localmente nel browser (IndexedDB / memoria). Nessun cookie, nessun tracciamento, nessuna analisi, nessuno script esterno a runtime.',
    privacyHostingNote:
      'Caricando la pagina statica tramite GitHub Pages, l’hosting elabora i normali log tecnici del server (es. indirizzo IP, timestamp). La policy referrer è impostata su no-referrer.',
    privacyFragmentCaveat:
      'I link condivisi usano il frammento URL (#s=...), che non viene trasmesso al server. Restano però nella cronologia del browser, nelle chat, nelle e-mail e negli screenshot e non possono essere revocati.',
    privacyBirthDateNote:
      'Per la massima minimizzazione dei dati, usa la fascia d’età o il solo anno di nascita (YYYY). Mese/giorno (YYYY-MM / YYYY-MM-DD) sono inclusi nei link condivisi.',
    privacyLlmRedaction:
      'ShareSketch non carica mai documenti. Se usi i template di prompt con un servizio IA esterno, oscura nomi reali, indirizzi, codici fiscali/previdenziali e IBAN prima del caricamento.',
    privacyFxNote:
      'Recupero opzionale dei cambi: solo dopo un clic esplicito su «Carica cambio giornaliero BCE» il browser interroga api.frankfurter.dev (indirizzo IP senza referrer; nessun dato di reddito o scenario). Senza clic non avviene alcuna richiesta esterna.',
    jurisdictions: {
      generic: {
        label: 'Modello generico',
        originalTerm: 'generic_v1',
        note: 'Modello proporzionale neutro privo di regole giuridiche nazionali.',
        officialLinks: [],
      },
      AT: {
        label: 'Austria (ABGB / metodo percentuale)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Bozza AT non vincolante (metodo percentuale, Regelbedarf, Luxusgrenze, nessuna detrazione degli assegni familiari).',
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
            label: 'oesterreich.gv.at: Mantenimento',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Germania (Tabella di Düsseldorf)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Bozza DE non vincolante (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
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
        label: 'Svizzera (metodo in due fasi)',
        originalTerm: 'Mantenimento dei figli (diretto / di cura)',
        note: 'Bozza CH non vincolante (DTF 147 III 265, assegni familiari, tutela contro l’ammanco).',
        officialLinks: [
          {
            label: 'Fedlex: Codice civile (RS 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/it',
          },
          {
            label: 'Fedlex: LAFam (RS 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/it',
          },
          {
            label: 'UFAS: Assegni familiari',
            url: 'https://www.bsv.admin.ch/bsv/it/home/assicurazioni-sociali/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / metodo percentuale)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Bozza LI non vincolante (§ 140 ABGB FL, metodo percentuale, Luxusgrenze, assegni familiari AHV-IV-FAK).',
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
            label: 'AHV-IV-FAK: Assegni familiari',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Lussemburgo (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Bozza LU non vincolante (proporzionale a bisogni e risorse, senza tabella fissa, assegno familiare CAE).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Assegno alimentare',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belgio (Code civil BE / metodo Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Bozza BE non vincolante (orientamento proporzionale metodo Renard, assegno locale Ostbelgien DG per BE-WLG/BE-DG).',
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
            label: 'Famiwal: Assegni familiari',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italia (Codice Civile / Alto Adige IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Bozza IT non vincolante (nessuna tabella vincolante, Assegno Unico INPS & assegno provinciale Alto Adige IT-BZ).',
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
            label: 'Provincia di Bolzano: Assegno provinciale',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'Francia (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Bozza FR non vincolante (Table de référence, RSA socle, CAF da 2 figli).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr: Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Paesi Bassi (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Bozza NL non vincolante (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irlanda (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Bozza IE non vincolante (nessuna tabella fissa, proporzionale, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information: Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Bozza MT non vincolante (nessuna tabella fissa, proporzionale, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Regno Unito (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Bozza UK non vincolante (CMS Basic / Basic Plus / Flat-rate, tetto £156.000/anno, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'Stati Uniti (Income Shares / diritto statale)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Bozza US non vincolante (diritto statale; base Income Shares; locale US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Bozza CA non vincolante (soglia CAD 14.400/anno, compensazione s. 9 da 40 %, spese s. 7, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australia (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Bozza AU non vincolante (formula in 8 passi, self-support amount, curva care-% → cost-%, FTB Part A).',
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

export const BUNDLE_IT: LocaleBundle = {
  ui: UI_IT,
  legal: LEGAL_IT,
  formatWarning: (warning, ctx) => {
    const eu = formatEuWarningGroup1(warning, ctx, "spese straordinarie separate");
    if (eu !== null) return eu;
    const { str, child, parent, fmtParentList } = ctx;
  switch (warning.code) {
    case 'generic_non_binding':
      return 'Modello proporzionale generico non vincolante (generic_v1).';
    case 'at_stub_placeholder':
      return 'Segnaposto AT non vincolante; regole di calcolo austriache non ancora attive.';
    case 'local_region_not_exported':
      return str('region')
        ? `La regione ${str('region')} resta strettamente locale ed è esclusa dai link condivisi.`
        : 'La regione locale viene salvata solo localmente ed esclusa dai link condivisi.';
    case 'table_year_fallback':
      return `Nessuna tabella disponibile per il ${str('year')}; utilizzato l’anno più vicino (${str('tableYear')}).`;
    case 'age_bracket_coarse_mapping':
      return child
        ? `${child}: fascia d’età associata approssimativamente al livello ${str('tier')} — inserisci la data di nascita per la fascia esatta.`
        : warning.message;
    case 'age_tier_mid_year_transition':
      return child
        ? `${child}: passaggio di fascia d’età nel mese ${str('month')}/${str('year')} (ponderato mensilmente).`
        : warning.message;
    case 'multi_parent_national_fallback':
      return child ? `${child}: con 3+ genitori si applica la compensazione proporzionale.` : warning.message;
    case 'at_existenzminimum_warning':
      return parent
        ? `${parent}: il reddito residuo scende sotto il minimo vitale indicativo AT (${str('floorMonthly')} €/mese).`
        : warning.message;
    case 'at_familienbonus_plus_info':
      return `Nota fiscale (neutrale per l’OGH): Familienbonus Plus fino a ${str('total')} €/anno (${str('half')} €/anno ciascuno al 50/50 tramite L 1k) non modifica l’assegno. Unterhaltsabsetzbetrag: ${str('uab1')} / ${str('uab2')} / ${str('uab3')} €/mese.`;
    case 'at_anspannung_info':
      return str('triggered') === '1'
        ? `Nota reddito figurativo (${fmtParentList(str('parentIds'))}): in caso di reddito nullo o molto basso senza motivo valido (§ 231 ABGB) può essere imputato un reddito fittizio.`
        : 'Nota reddito figurativo (§ 231 ABGB): la capacità di guadagno esigibile non è simulata automaticamente.';
    case 'at_sonderbedarf_info':
      return 'Nota spese straordinarie (Sonderbedarf): i costi eccezionali (apparecchio, occhiali, ripetizioni) si ripartiscono separatamente.';
    case 'at_adult_self_support_info':
      return 'Nota maggiore età (18+): il mantenimento prosegue fino all’autosufficienza economica; redditi propri o borse di studio possono ridurlo.';
    case 'de_above_table_cap':
      return child
        ? `${child}: reddito superiore al gruppo 15 della Düsseldorfer Tabelle (limitato al gruppo 15).`
        : warning.message;
    case 'de_bedarfskontrollbetrag_stepdown':
      return child
        ? `${child}: Bedarfskontrollbetrag attivato — riduzione dal gruppo ${str('fromGroup')} al gruppo ${str('toGroup')}.`
        : warning.message;
    case 'de_mangelfall_scaling':
      return parent
        ? `${parent}: incapienza (Mangelfall) — importi ridotti al ${str('pct')} % per tutelare il Selbstbehalt (${str('sbMonthly')} €/mese).`
        : warning.message;
    case 'de_spousal_selbstbehalt_info':
      return `La bozza di mantenimento del coniuge tocca il Selbstbehalt (${str('sbMonthly')} €/mese).`;
    case 'de_anspannung_info':
      return str('triggered') === '1'
        ? `Nota obbligo lavorativo (${fmtParentList(str('parentIds'))}): obbligo rafforzato verso i figli minori (§ 1603 cpv. 2 BGB) — possibile reddito figurativo.`
        : 'Nota obbligo lavorativo (§ 1603 cpv. 2 BGB): la capacità di guadagno non è simulata automaticamente.';
    case 'de_sonderbedarf_info':
      return 'Nota bisogni supplementari/straordinari: i costi extra ricorrenti e una tantum (es. apparecchio, gite) si ripartiscono separatamente.';
    case 'ch_default_living_costs_used':
      return `Stima predefinita dei costi di alloggio/cassa malati (${str('defaultMonthly')} CHF/mese per adulto). Inserisci i costi effettivi per maggiore precisione.`;
    case 'ch_high_surplus_info':
      return child
        ? `${child}: l’eccedenza per il figlio supera ${str('threshold')} CHF/mese (verificare quota risparmio / limite).`
        : warning.message;
    case 'ch_manko_detected':
      return child
        ? `${child}: ammanco — minimo esistenziale protetto (deficit diretto ${str('barShortfall')} CHF/mese, cura ${str('betreuungShortfall')} CHF/mese).`
        : warning.message;
    case 'ch_cantonal_allowance_local':
      return `Assegni familiari cantonali (${str('region')}) applicati localmente; i link condivisi senza regione usano il minimo federale.`;
    case 'ch_anspannung_schulstufen_info':
      return str('triggered') === '1'
        ? `Nota reddito ipotetico (modello a gradi scolastici, figlio più piccolo ~${str('youngestAge')} anni → ${str('expectedPct')} % pensum): valutato in caso di ammanco.`
        : `Nota reddito ipotetico (modello a gradi scolastici, figlio più piccolo ~${str('youngestAge')} anni → ${str('expectedPct')} % pensum): non simulato automaticamente.`;
    case 'ch_sonderbedarf_info':
      return 'Nota costi straordinari (art. 286 cpv. 3 CC): spese impreviste rilevanti (es. ortodonzia) si ripartiscono separatamente.';
    case 'at_fabo_maintenance_neutral':
      return 'Il Familienbonus Plus aumenta solo il netto in busta paga ed è escluso dal netto rilevante ai fini alimentari (OGH).';
    case 'at_combined_sv_differenz':
      return 'In caso di cumulo ASVG+SVS può scattare la Differenzvorschreibung entro il massimale HBGL.';
    case 'benefit_progression_hint':
      return 'Indennità sostitutive sommate a reddito imponibile possono attivare una riserva di progressione fiscale.';
    case 'de_tax_class_orientation':
      return `La classe fiscale ${str('taxClass')} è puramente orientativa; fa fede la dichiarazione annuale.`;
    case 'ch_tax_estimate_hint':
      return `Aliquota fiscale effettiva indicativa usata (${str('ratePct')} %). Inserisci l’aliquota comunale per affinare.`;
    case 'gross_net_fx_applied': {
      const curs = str('currencies');
      return curs && curs !== 'CHF'
        ? `Valute miste (${curs}) convertite in ${str('currency')}.`
        : `Valute miste convertite in ${str('currency')} con cambio 1 CHF = ${str('fxRate')} EUR.`;
    }
    case 'at_spousal_sketch_info':
      return 'Bozza assegno coniugale (AT): 33 % (monoreddito) o 40 % del totale meno il reddito proprio (esclusi colpa e fattori individuali).';
    case 'de_spousal_sketch_info':
      return 'Bozza assegno coniugale (DE): 45 % (lavoratore, 9/20) o 50 % (non lavoratore) della differenza dopo il mantenimento figli.';
    case 'ch_spousal_sketch_info':
      return 'Bozza assegno coniugale (CH, due fasi): copre prima il minimo esistenziale del beneficiario e poi divide l’eccedenza 50/50.';
    case 'ch_spousal_manko_info':
      return `Ammanco sull’assegno coniugale (${parent}): il minimo esistenziale resta protetto.`;
    case 'li_luxusgrenze_cap':
      return child ? `${child}: importo limitato alla Luxusgrenze del Liechtenstein.` : warning.message;
    case 'li_wechselmodell_info':
      return child ? `${child}: affidamento condiviso (FL) compensato proporzionalmente.` : warning.message;
    case 'li_existenzminimum_warning':
      return parent
        ? `${parent}: il residuo scende sotto il minimo vitale indicativo FL (${str('floorMonthly')} CHF/mese).`
        : warning.message;
    case 'li_anspannung_info':
      return str('triggered') === '1'
        ? `Nota reddito figurativo FL (${fmtParentList(str('parentIds'))}): secondo § 140 ABGB FL può essere imputato un reddito fittizio.`
        : 'Nota reddito figurativo FL (§ 140 ABGB FL): non simulato automaticamente.';
    case 'li_sonderbedarf_info':
      return 'Nota spese straordinarie (FL): i costi eccezionali si ripartiscono separatamente.';
    case 'li_spousal_sketch_info':
      return 'Bozza assegno coniugale (LI): 33 % (monoreddito) o 40 % combinato meno il reddito proprio.';
    case 'lu_case_by_case_info':
      return 'Nota Lussemburgo: nessuna tabella legale fissa — bozza proporzionale indicativa (Code civil LU).';
    case 'lu_subsistence_warning':
      return parent
        ? `${parent}: contributo ridotto al ${str('pct')} % per tutelare la soglia indicativa (${str('floorMonthly')} €/mese).`
        : warning.message;
    case 'lu_sonderbedarf_info':
      return 'Nota spese straordinarie (LU / frais extraordinaires): ripartite separatamente.';
    case 'lu_spousal_sketch_info':
      return 'Bozza assegno coniugale (LU): 33 % della differenza di reddito dopo il mantenimento figli.';
    case 'be_renard_info':
      return 'Nota Belgio: nessuna tabella legale vincolante — orientamento indicativo art. 203 CC / metodo Renard.';
    case 'be_subsistence_warning':
      return parent
        ? `${parent}: contributo ridotto al ${str('pct')} % per tutelare la soglia indicativa (${str('floorMonthly')} €/mese).`
        : warning.message;
    case 'be_regional_allowance_local':
      return `Assegno familiare Ostbelgien DG (${str('region')}) applicato localmente; i link condivisi senza regione usano la base nazionale.`;
    case 'be_sonderbedarf_info':
      return 'Nota spese straordinarie (BE, art. 203bis CC): ripartite separatamente.';
    case 'be_spousal_sketch_info':
      return 'Bozza assegno coniugale (BE, art. 301 CC): 33 % della differenza dopo il mantenimento figli, max 1/3 del netto.';
    case 'it_case_by_case_info':
      return 'Nota Italia: non esiste una tabella legale vincolante — bozza proporzionale indicativa (art. 337-ter Codice Civile).';
    case 'it_subsistence_warning':
      return parent
        ? `${parent}: contributo ridotto al ${str('pct')} % per tutelare la soglia indicativa (${str('floorMonthly')} €/mese).`
        : warning.message;
    case 'it_bz_regional_allowance_local':
      return `Assegno provinciale Alto Adige (${str('region')}, +70 €/mese) applicato localmente; i link condivisi mostrano solo l’Assegno Unico nazionale.`;
    case 'it_sonderbedarf_info':
      return 'Nota spese straordinarie (IT): ripartite separatamente dall’assegno periodico.';
    case 'it_spousal_sketch_info':
      return 'Bozza assegno coniugale (IT): 30 % della differenza di reddito dopo il mantenimento figli.';
    case 'fr_table_reference_info':
      return 'Nota Francia: valori orientati alla Table de référence non vincolante del Ministero della Giustizia (sopra RSA socle).';
    case 'fr_caf_from_two_children_info':
      return 'Nota CAF: gli assegni familiari base iniziano dal 2° figlio a carico (0 € per figlio unico).';
    case 'fr_subsistence_warning':
      return parent
        ? `${parent}: contributo ridotto al ${str('pct')} % per tutelare il RSA socle (${str('floorMonthly')} €/mese).`
        : warning.message;
    case 'fr_sonderbedarf_info':
      return 'Nota spese straordinarie (FR / frais exceptionnels): ripartite separatamente.';
    case 'fr_spousal_sketch_info':
      return 'Bozza assegno coniugale (FR): 30 % della differenza dopo il mantenimento figli.';
    case 'nl_tremanormen_info':
      return 'Nota Paesi Bassi: bozza indicativa Tremanormen (behoefte, draagkracht, zorgkorting).';
    case 'nl_draagkracht_shortfall':
      return child
        ? `${child}: draagkracht complessiva copre il ${str('pct')} % del bisogno.`
        : warning.message;
    case 'nl_sonderbedarf_info':
      return 'Nota spese straordinarie (NL / buitengewone kosten): ripartite separatamente.';
    case 'nl_spousal_sketch_info':
      return 'Bozza partneralimentatie (NL): 30 % della differenza dopo il mantenimento figli.';
    case 'ie_case_by_case_info':
      return 'Nota Irlanda: nessuna tabella legale fissa — bozza proporzionale indicativa.';
    case 'ie_subsistence_warning':
      return parent
        ? `${parent}: contributo ridotto al ${str('pct')} % per tutelare la soglia indicativa (${str('floorMonthly')} €/mese).`
        : warning.message;
    case 'ie_sonderbedarf_info':
      return 'Nota spese straordinarie (IE): ripartite separatamente.';
    case 'ie_spousal_sketch_info':
      return 'Bozza assegno coniugale (IE): 30 % della differenza dopo il mantenimento figli.';
    case 'mt_case_by_case_info':
      return 'Nota Malta: nessuna tabella legale fissa — bozza proporzionale indicativa (Civil Code MT).';
    case 'mt_subsistence_warning':
      return parent
        ? `${parent}: contributo ridotto al ${str('pct')} % per tutelare la soglia indicativa (${str('floorMonthly')} €/mese).`
        : warning.message;
    case 'mt_sonderbedarf_info':
      return 'Nota spese straordinarie (MT): ripartite separatamente.';
    case 'mt_spousal_sketch_info':
      return 'Bozza assegno coniugale (MT): 30 % della differenza dopo il mantenimento figli.';
    case 'uk_cms_info':
      return 'Nota UK: valori basati sulla formula CMS (Basic/Basic Plus; tetto 156.000 £/anno; il CMS usa formalmente il reddito lordo).';
    case 'uk_cms_cap_info':
      return 'Nota tetto CMS: reddito superiore a 156.000 £/anno (3.000 £/settimana).';
    case 'uk_sonderbedarf_info':
      return 'Nota spese straordinarie (UK): rette scolastiche e costi eccezionali esclusi dalla formula CMS.';
    case 'uk_spousal_sketch_info':
      return 'Bozza assegno coniugale (UK): 30 % della differenza dopo il mantenimento figli.';
    case 'us_state_law_info':
      return 'Nota USA: materia statale — bozza generale Income Shares predefinita (regione locale es. US-TX, US-NY, US-CA).';
    case 'us_state_guideline_local':
      return `Linea guida statale USA (${str('region')}) applicata localmente; i link condivisi usano la base generale USA.`;
    case 'us_subsistence_warning':
      return parent
        ? `${parent}: contributo ridotto al ${str('pct')} % per tutelare la riserva minima ($${str('floorMonthly')}/mese).`
        : warning.message;
    case 'us_sonderbedarf_info':
      return 'Nota spese aggiuntive (US / add-on expenses): spese mediche e scolastiche ripartite a parte.';
    case 'us_spousal_sketch_info':
      return 'Bozza assegno coniugale (US / alimony): 30 % della differenza dopo il mantenimento figli.';
    case 'ca_guidelines_info':
      return 'Nota Canada: orientamento secondo le Federal Child Support Guidelines (soglia CAD 14.400/anno, compensazione s. 9 da 40 %).';
    case 'ca_subsistence_warning':
      return 'Nota Canada: un reddito genitoriale è pari o inferiore a CAD 14.400/anno.';
    case 'ca_sonderbedarf_info':
      return 'Nota spese s. 7 (CA): spese straordinarie ripartite in proporzione ai redditi.';
    case 'ca_spousal_sketch_info':
      return 'Bozza assegno coniugale (CA / SSAG): 30 % della differenza dopo il mantenimento figli.';
    case 'au_services_australia_info':
      return 'Nota Australia: orientamento secondo la formula in 8 passi di Services Australia.';
    case 'au_self_support_warning':
      return 'Nota Australia: un reddito genitoriale è sotto il self-support amount.';
    case 'au_sonderbedarf_info':
      return 'Nota spese straordinarie (AU): rette scolastiche e spese extra regolate separatamente.';
    case 'au_spousal_sketch_info':
      return 'Bozza assegno coniugale (AU): 30 % della differenza dopo il mantenimento figli.';
    case 'uk_gn_orientation_hint':
      return 'Orientamento PAYE/NI UK (Inghilterra/Galles/NI; la Scozia differisce).';
    case 'us_gn_state_tax_hint':
      return 'Solo imposta federale IRS + FICA (imposte statali non modellate).';
    case 'fr_gn_quotient_hint':
      return `Orientamento FR: quotient familial (${ctx.str('parts')} quote) e contributi forfettari (~22 % / ~30 %).`;
    case 'nl_gn_korting_hint':
      return 'Orientamento NL Box 1 con heffingskortingen e deduzioni autonomi.';
    case 'ca_gn_provincial_hint':
      return 'Solo imposta federale CRA + CPP/EI (imposte provinciali/QPP non modellate).';
    case 'au_gn_orientation_hint':
      return 'Orientamento ATO + LITO + 2 % Medicare Levy (esclusi superannuation e HELP).';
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
        'Stai preparando dati JSON anonimizzati per il calcolatore «ShareSketch».',
        'Analizza il documento di reddito allegato (dichiarazione dei redditi, busta paga, bilancio).',
        '',
        'REGOLE RIGOROSE DI PRIVACY:',
        '- NON includere nomi reali, indirizzi, codici fiscali/previdenziali, datori di lavoro, IBAN o numeri di pratica.',
        '- NON aggiungere i campi "lang" o "region".',
        '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
        '',
        'COMPITO:',
        `- Estrai l’anno di riferimento ("year") e il reddito netto annuo ("netAnnual" >= 0 intero, incluse mensilità aggiuntive regolari) per "${safeParent}".`,
        '',
        'FORMATO JSON ATTESO (import parziale):',
        ...schemaIncome,
      ].join('\n');
    case 'divorce_agreement':
      return [
        'Stai preparando dati JSON anonimizzati per il calcolatore «ShareSketch».',
        'Analizza la sentenza di divorzio, l’accordo di affidamento o la conciliazione allegata.',
        '',
        'REGOLE RIGOROSE DI PRIVACY:',
        '- Sostituisci tutte le persone con pseudonimi: "parent_a", "parent_b", "parent_c" ... e "child_1", "child_2" ...',
        '- NON includere nomi reali, indirizzi, numeri di fascicolo, IBAN o documenti.',
        '- Minimizza le date di nascita: preferisci "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") o solo "YYYY" (opzionale "YYYY-MM").',
        '- NON aggiungere i campi "lang" o "region".',
        '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
        '',
        'FORMATO JSON ATTESO (import parziale):',
        ...schemaDivorce,
        '',
        'NOTE:',
        '- Rimuovi "spousals" se non è previsto un assegno coniugale.',
        '- Usa "payoutMode": "direct_to_child" per pagamenti diretti a un figlio maggiorenne.',
        '- Per famiglie allargate (>2 genitori), usa "parentShares" (somma = 1.0).',
      ].join('\n');
    case 'care_calendar':
      return [
        'Stai preparando dati JSON anonimizzati per il calcolatore «ShareSketch».',
        'Converti il calendario di cura in quote normalizzate (somma = 1.0, arrotondate a 4 decimali).',
        '',
        'REGOLE RIGOROSE DI PRIVACY:',
        '- Nessun nome reale, luogo, scuola o dettaglio privato.',
        '- Usa solo "parent_a", "parent_b" (ed eventualmente "parent_c") e "child_1", "child_2" ...',
        '- NON aggiungere i campi "lang" o "region".',
        '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
        '',
        'FORMATO JSON ATTESO (import parziale, 2 genitori):',
        ...schemaCare,
        '',
        'Con 3+ genitori usa "parentShares" (somma esattamente 1.0).',
      ].join('\n');
    case 'full_scenario':
      return [
        'Crea un JSON di scenario completo e anonimizzato per «ShareSketch» (schema v: 2).',
        '',
        'REGOLE RIGOROSE DI PRIVACY:',
        '- NESSUN nome reale, indirizzo, codice fiscale/previdenziale, IBAN o numero di pratica.',
        '- NESSUN campo "lang", "region" o "label".',
        '- Preferisci "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") o "YYYY".',
        '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
        '',
        'FORMATO JSON ATTESO:',
        ...schemaFull,
        '',
        'Opzionali: "children", "extraParents", "spousal", "extraSpousals".',
      ].join('\n');
    case 'gross_net_private':
      return [
        'Prepara un JSON privato STRETTAMENTE LOCALE per il calcolatore Lordo→Netto di «ShareSketch».',
        'Analizza la busta paga, dichiarazione fiscale o conto economico allegato.',
        '',
        'REGOLE RIGOROSE DI PRIVACY:',
        '- NON includere nomi reali, indirizzi, codici fiscali/previdenziali, IBAN o datori di lavoro.',
        '- NON aggiungere i campi "lang" o "region".',
        '- Questo file è localOnly e non verrà mai condiviso.',
        '- Restituisci ESCLUSIVAMENTE JSON valido senza testo aggiuntivo.',
        '',
        'FORMATO JSON ATTESO (Lordo→Netto privato):',
        ...schemaGrossNet,
        '',
        'Valori ammessi per "kind": "employed" | "self_employed" | "childcare_benefit" | "unemployment_benefit" | "other_taxable" | "other_net" ("basis": "gross" | "net").',
      ].join('\n');
  }
  },
};
