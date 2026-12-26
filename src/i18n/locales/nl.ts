import type { LegalCatalog } from '../coreLegalCatalog';
import { formatEuWarningGroup1, getGroup1PromptSchemas, type LocaleBundle } from './bundleTypes';
import type { UiCatalog } from '../uiCatalog';

export const UI_NL: UiCatalog = {
  appTitle: 'ShareSketch',
  appSubtitle: 'Scenario- en verrekeningsrekenaar (lokaal en gepseudonimiseerd)',
  modelBadge: 'Model: generic_v1',
  languageLabel: 'Taal',
  resetButton: 'Resetten',
  storageBadgeIndexedDb: 'Lokaal opgeslagen (IndexedDB)',
  storageBadgeMemory: 'Alleen geheugen (fallback)',
  sectionInputs: 'Invoer (referentiejaar)',
  sectionResult: 'Verrekening & stroomrichting',
  yearLabel: 'Referentiejaar',
  ageBracketLabel: 'Leeftijdsgroep (optioneel)',
  ageBracketNone: 'Niet opgegeven',
  parentALabel: 'Ouder A (parent_a)',
  parentBLabel: 'Ouder B (parent_b)',
  netAnnualLabel: 'Netto jaarinkomen totaal',
  pctLabel: 'Percentage voor kind (%)',
  contributionPreview: 'Berekende bijdrage',
  careShareLabel: 'Zorgverdeling (totaal 100 %)',
  careSharePresets: 'Snelle keuze',
  careShareFieldA: 'parent_a (aandeel / %)',
  careShareFieldB: 'parent_b (aandeel / %)',
  countrySectionTitle: 'Land, regio & verhuizing',
  countrySectionHint: 'Bepaalt valuta, lokale regionale richtwaarden en eventuele verhuizingen binnen het jaar.',
  primaryCountryLabel: 'Land (ISO-2)',
  midYearSwitchToggle: 'Landwissel tijdens het jaar (optioneel, cp)',
  period1Label: 'Periode 1',
  period2Label: 'Periode 2',
  fromMonthLabel: 'Van (JJJJ-MM)',
  toMonthLabel: 'Tot (JJJJ-MM)',
  regionLocalLabel: 'Regio (bijv. BE-WLG, BE-DG)',
  regionLocalBadge: 'Alleen lokaal',
  regionLocalPlaceholder: 'BE-DG',
  flowTitle: 'Stroomrichting',
  flowBalanced: 'In evenwicht',
  flowAToB: 'parent_a → parent_b',
  flowBToA: 'parent_b → parent_a',
  annualAmountLabel: 'Totale jaarverrekening',
  monthlyToggleLabel: 'Toon maandbedrag (÷ 12) als richtwaarde',
  monthlySecondaryLabel: 'Maandelijkse richtwaarde (÷ 12, vrijblijvend)',
  breakdownTitle: 'Berekening (generic_v1)',
  breakdownContributionA: 'Bijdrage parent_a',
  breakdownContributionB: 'Bijdrage parent_b',
  breakdownTotalDemand: 'Totale behoefte (contributionA + contributionB)',
  breakdownExpectedA: 'Verwacht o.b.v. zorg (parent_a)',
  breakdownExpectedB: 'Verwacht o.b.v. zorg (parent_b)',
  breakdownDeltaA: 'deltaA (contributionA − expectedByCareA)',
  deltaFormulaNote: 'Positief: parent_a betaalt aan parent_b · Negatief: parent_b betaalt aan parent_a',
  shareBarTitle: 'Delen & exporteren',
  btnExportJson: 'JSON exporteren',
  btnImportJson: 'JSON importeren',
  btnCopyUrl: 'URL-link kopiëren',
  btnShowQr: 'QR-code tonen',
  statusUrlCopied: 'Deellink gekopieerd naar klembord.',
  statusUrlCompacted: 'Link gekopieerd (cp ingekort vanwege limiet van 2500 tekens).',
  statusUrlTooLong: 'URL overschrijdt 2500 tekens — exporteer als JSON.',
  statusJsonExported: 'JSON-scenario geëxporteerd (zonder lang/region).',
  statusJsonImported: 'JSON-scenario succesvol geladen.',
  statusLoadedFromHash: 'Scenario geladen uit URL-fragment.',
  statusHashInvalid: 'URL-fragment ongeldig.',
  statusMemoryFallback: 'IndexedDB geblokkeerd — gegevens blijven alleen tijdelijk in geheugen.',
  statusClipboardError: 'Kopiëren mislukt. Kopieer de link vanuit het QR-venster.',
  qrModalTitle: 'QR-code delen',
  qrModalSubtitle: 'Zelfde URL als "URL-link kopiëren" (foutcorrectie L).',
  qrCharCount: 'Lengte',
  qrCompactedNotice: 'Let op: landwissels (cp) zijn ingekort om onder 2500 tekens te blijven.',
  qrTooLongTitle: 'URL te lang voor QR-code',
  qrTooLongBody: 'Het scenario overschrijdt de veilige limiet van 2500 tekens. Gebruik JSON-export.',
  qrFallbackExportJson: 'Exporteer als JSON',
  qrClose: 'Sluiten',
  importModalTitle: 'JSON importeren',
  importModalSubtitle: 'Strikte schemacontrole (v: 1, v: 2 of deelimport partial: true; zonder lang/region/namen).',
  importFileLabel: 'Kies JSON-bestand',
  importPasteLabel: 'Of plak JSON rechtstreeks',
  importPastePlaceholder: '{"v":1,"modelId":"generic_v1",...}',
  importSubmit: 'Valideren & laden',
  importCancel: 'Annuleren',
  importErrorPrefix: 'Import geweigerd:',
  jurisdictionLabel: 'Context',
  originalTermLabel: 'Oorspronkelijke term',
  localRegionBadgePrefix: 'Regio (alleen lokaal)',
  backupSectionLabel: 'Lokale store-back-up (alleen lokaal — niet in #s= / QR)',
  btnExportBackup: 'Store-back-up (JSON)',
  btnImportBackup: 'Back-up laden',
  statusBackupExported: 'Lokale back-up (JSON) geëxporteerd (incl. regio; niet voor #s=/QR).',
  statusBackupImported: 'Lokale back-up geladen.',
  statusBackupInvalid: 'Ongeldige lokale back-up.',
  privacyFootNote: 'Client-only · Geen echte namen, geen serververzending · Taal wordt niet gedeeld.',
  calcTitle: 'Rekenmachine',
  calcPlaceholder: 'bijv. (48000 * 0,2) - (16800 * 0,57)',
  calcEvalLabel: 'Berekenen',
  calcClearLabel: 'Wissen',
  calcFormulaToggle: 'Resultaatformule invoegen',
  calcError: 'Ongeldige uitdrukking of deling door 0.',
  directToChildToggle: 'Rechtstreeks betalen aan child_1 (bijv. 18+ / eigen huishouden)',
  directToChildHint: 'Alle betrokken ouders betalen rechtstreeks aan child_1 — de zorgverdeling is inactief.',
  directToChildSummary: 'Rechtstreekse betaling aan child_1',
  directToChildTotalLabel: 'Totaal jaarbedrag aan child_1',
  childFlowBadge: 'Kinderalimentatie',
  spousalSectionTitle: 'Partneralimentatie (optioneel)',
  spousalActiveBadge: 'Actief',
  spousalEnableToggle: 'Partneralimentatie als aparte post opnemen',
  spousalModeLabel: 'Berekeningswijze',
  spousalModeManual: 'Vast jaarbedrag',
  spousalModeDiffPct: 'Inkomensverschil (%)',
  spousalManualAmountLabel: 'Jaarbedrag',
  spousalManualPayerLabel: 'Betaalrichting',
  spousalDiffPctLabel: 'Aandeel in nettoverschil na kinderalimentatie (%)',
  spousalDisclaimerNote: 'Vrijblijvende schets — regels verschillen sterk per land.',
  spousalFlowTitle: 'Partneralimentatie (apart)',
  spousalBaseA: 'Basis na kinderalimentatie (parent_a)',
  spousalBaseB: 'Basis na kinderalimentatie (parent_b)',
  netSummaryTitle: 'Informatief totaal (parent_a ↔ parent_b)',
  netSummaryNote: 'Uitsluitend informatief — kinder- en partneralimentatie zijn juridisch gescheiden.',
  btnAddChild: '+ Kind toevoegen',
  btnRemoveChild: 'Kind verwijderen',
  totalContributionPreview: 'Som alle kinderen',
  perChildBreakdownTitle: 'Overzicht per kind',
  betweenParentsSummaryTitle: 'Verrekening tussen ouders (parent_a ↔ parent_b)',
  childCountBadge: 'Kinderen',
  slotsTitle: 'Varianten',
  slotDefaultPrefix: 'Variant',
  slotLabelPlaceholder: 'Naam (lokaal, bijv. Variant A)',
  slotLabelAria: 'Lokale scenarionaam',
  btnDuplicateSlot: '+ Dupliceren',
  btnDeleteSlot: 'Variant verwijderen',
  btnCompareSlots: 'Vergelijken',
  compareTitle: 'Variantenvergelijking (Δ = Vergelijk − Actief)',
  compareWithLabel: 'Met:',
  compareMetric: 'Kengetal',
  compareOffsetLabel: 'Saldo A↔B',
  slotsLocalOnlyHint: 'Varianten & namen blijven lokaal (niet in deellink/QR).',
  btnAddParent: '+ Ouder',
  btnRemoveParent: 'Ouder verwijderen',
  participatingParentsLabel: 'Betrokken ouders (min. 2)',
  multiParentCareLabel: 'Zorgaandelen (totaal 100 %)',
  btnEqualSplit: 'Gelijk',
  careShareSumLabel: 'Som',
  interParentFlowTitle: 'Verrekening',
  btnConvertToPercent: 'Naar % omrekenen',
  ratioModeBadge: 'Verhouding',
  btnUndo: 'Ongedaan maken',
  btnRedo: 'Opnieuw',
  cashSummaryAllChildren: 'Saldo (alle kinderen)',
  cashPaysPrefix: 'betaalt',
  cashReceivesPrefix: 'ontvangt',
  breakdownTotalDemandMulti: 'Totale behoefte (alle bijdragen)',
  breakdownInKindSuffix: 'incl. zorg',
  sectionInputsBase: 'Invoer',
  ageModeBracket: 'Leeftijdsgroep',
  ageModeBirth: 'Geboortedatum',
  birthYearLabel: 'Jaar',
  birthMonthLabel: 'Maand (opt.)',
  birthDayLabel: 'Dag (opt.)',
  birthOptionalNone: '–',
  birthDerivedAgeUnit: 'jr.',
  birthMidYearSwitch: 'Wissel in jaar',
  birthPrivacyHint: 'Let op: geboortedatum zit in de deellink; kies leeftijdsgroep of jaar voor maximale privacy.',
  spousalTabLabel: 'Partneralimentatie',
  btnAddSpousalTab: '+ Partneralimentatie',
  btnRemoveSpousalTab: 'Partneralimentatie verwijderen',
  spousalSelectSecondHint: 'Selecteer een tweede ouder voor partneralimentatie.',
  spousalChildDeductionLabel: 'Aftrek kinderalimentatie',
  spousalPostChildBaseLabel: 'Basis na kinderalimentatie',
  btnPromptLibrary: 'Sjablonen / Prompts',
  promptModalTitle: 'Promptbibliotheek (AI)',
  promptModalSubtitle: 'Kopieerbare prompts voor aanslagen, akkoorden of kalenders — geanonimiseerde JSON-output.',
  promptPrivacyWarning: 'Belangrijk: scherm echte namen, adressen, rijksregisternummers/BSN en IBAN’s af vóór upload!',
  promptTargetParentLabel: 'Doelouder',
  promptCopyBtn: 'Prompt kopiëren',
  promptCopiedBtn: 'Gekopieerd!',
  promptOpenImportBtn: 'Direct naar JSON-import',
  promptBadgePartial: 'Deelimport (partial: true)',
  promptBadgeFull: 'Volledige import (v: 2)',
  statusPartialImported: 'Deelimport succesvol overgenomen.',
  importPartialHint: 'Ondersteunt ook Markdown-codeblokken (```json ... ```) en deelimport ("partial": true).',
  btnPrivacyLegal: 'Privacy & juridisch',
  privacyModalTitle: 'Privacy, juridisch & officiële bronnen',
  privacyLinksHeading: 'Officiële wetgevings- & overheidslinks',
  btnClearAllLocalData: 'Alle lokale gegevens wissen',
  statusAllLocalDataCleared: 'Alle lokaal opgeslagen gegevens zijn gewist.',
  modelSelectLabel: 'Rekenmodel',
  modelGenericOption: 'Generiek – overige landen (generic_v1)',
  modelAtV1Option: 'Oostenrijk (at_v1 · ontwerp)',
  modelDeV1Option: 'Duitsland (de_v1 · ontwerp)',
  modelChV1Option: 'Zwitserland (ch_v1 · ontwerp)',
  modelLiV1Option: 'Liechtenstein (li_v1 · ontwerp)',
  modelLuV1Option: 'Luxemburg (lu_v1 · ontwerp)',
  modelBeV1Option: 'België (be_v1 · ontwerp)',
  modelItV1Option: 'Italië (it_v1 · ontwerp)',
  modelFrV1Option: 'Frankrijk (fr_v1 · ontwerp)',
  modelNlV1Option: 'Nederland (nl_v1 · ontwerp)',
  modelIeV1Option: 'Ierland (ie_v1 · ontwerp)',
  modelMtV1Option: 'Malta (mt_v1 · ontwerp)',
  modelUkV1Option: 'Verenigd Koninkrijk (uk_v1 · ontwerp)',
  modelUsV1Option: 'Verenigde Staten (us_v1 · ontwerp)',
  modelCaV1Option: 'Canada (ca_v1 · ontwerp)',
  modelAuV1Option: 'Australië (au_v1 · ontwerp)',
  nationalChildDetailsTitle: 'Optionele details (kind)',
  childOwnIncomeLabel: 'Eigen inkomen kind / jaar',
  childcareCostLabel: 'Opvangkosten / jaar',
  benefitRecipientLabel: 'Ontvanger kinderbijslag',
  benefitRecipientDefault: 'Standaard (verzorgende ouder)',
  benefitRecipientSplit: 'Gedeeld',
  employmentStatusLabel: 'Werkstatus',
  employmentEmployed: 'Werkend',
  employmentNotEmployed: 'Niet werkend',
  livingCostAnnualLabel: 'Woon- & zorgkosten / jaar',
  otherChildObligationsLabel: 'Andere kinderen buiten scenario',
  autoObligationsLabel: 'Meegeteld uit tabbladen',
  autoObligationsHint: 'Kinderen en partners uit de tabbladen worden automatisch meegeteld.',
  obligationChildSingular: 'kind',
  obligationChildPlural: 'kinderen',
  obligationSpousalSingular: 'partner',
  obligationSpousalPlural: 'partners',
  warningsTitle: 'Opmerkingen & waarschuwingen',
  shortfallTitle: 'Tekort / Manko / Bestaansminimum',
  traceTitle: 'Rekenstappen (Trace)',
  promptBadgePrivate: 'Alleen lokaal (Bruto→Netto)',
  btnOpenGrossNet: 'Bruto→Netto',
  grossNetTriggerTitle: 'Open privé Bruto-Netto-rekenaar voor deze ouder (lokaal)',
  grossNetModalTitle: 'Privé Bruto-Netto-rekenaar',
  grossNetModalSubtitle: 'Alleen voor deze ouder — optioneel, lokaal en niet in deellink.',
  grossNetPrivacyBanner: 'Privé en strikt lokaal: nooit in #s=, QR-code, gedeelde JSON of standaard back-up.',
  grossNetDisclaimer: 'Vrijblijvende schets — indicatieve waarde, geen belasting- of juridisch advies.',
  grossNetCountryLabel: 'Belastingland',
  grossNetYearLabel: 'Jaar',
  grossNetModeEmployed: 'Loondienst',
  grossNetModeSelfEmployed: 'Zelfstandig',
  grossNetModeCombined: 'Gecombineerd',
  grossNetEmployedGrossLabel: 'Bruto jaarloon',
  grossNetPaymentsLabel: 'Betalingen / jaar',
  grossNetMonthlyHintPrefix: 'circa',
  grossNetProfitModeLabel: 'Winstbepaling',
  grossNetProfitDirect: 'Direct',
  grossNetProfitRevExp: 'Omzet − kosten',
  grossNetProfitThreeYear: '3-jaarsgemiddelde',
  grossNetProfitAnnualLabel: 'Jaarwinst (vóór belasting)',
  grossNetRevenueLabel: 'Omzet / jaar',
  grossNetExpensesLabel: 'Kosten / jaar',
  grossNetYearProfitLabel: 'Jaar',
  grossNetReliefsTitle: 'Fiscale voordelen & aanpassingen',
  grossNetExtraDeductibleLabel: 'Overige aftrekposten / jaar',
  grossNetExtraCreditLabel: 'Overige belastingkredieten / jaar',
  grossNetCustomMaintAdjLabel: 'Aanpassing alimentatie (+/−) / jaar',
  grossNetCustomMaintAdjHint: 'bijv. beroepsschulden (−) of neveninkomsten (+).',
  grossNetAtFaboModeLabel: 'Familienbonus Plus',
  grossNetAtFaboNone: 'Geen',
  grossNetAtFaboHalf: 'Half (50 %)',
  grossNetAtFaboFull: 'Volledig (100 %)',
  grossNetAtChildrenU18Label: 'Kinderen < 18 jr.',
  grossNetAtChildren18PlusLabel: 'Kinderen 18+ jr.',
  grossNetAtUhabChildrenLabel: 'Unterhaltsabsetzbetrag (kinderen)',
  grossNetAtSingleParentLabel: 'AVAB / AEAB (alleenstaand)',
  grossNetAtPendlerpauschaleLabel: 'Pendlerpauschale / jaar',
  grossNetAtPendlereuroLabel: 'Pendlereuro / jaar',
  grossNetAtGrundfreibetragLabel: '15 % basisvrijstelling (§ 10 EStG) toepassen',
  grossNetAtCustomSvLabel: 'Eigen sociale bijdragen / jaar (opt.)',
  grossNetDeTaxClassLabel: 'Belastingklasse (richtlijn)',
  grossNetDeSingleParentChildrenLabel: 'Kinderen in huishouden (§ 24b)',
  grossNetDeChurchTaxLabel: 'Kerkbelasting',
  grossNetDeKvZusatzLabel: 'Aanvullende zorgpremie (%)',
  grossNetDePvChildrenLabel: 'Kinderen (zorgverzekering)',
  grossNetDeWorkExpensesModeLabel: 'Beroepskosten',
  grossNetDeWorkExpensesAuto: '5 % (50–150 €/mnd)',
  grossNetDeWorkExpensesCustom: 'Eigen bedrag',
  grossNetDeWorkExpensesNone: 'Geen',
  grossNetDeCustomWorkExpensesLabel: 'Eigen beroepskosten / jaar',
  grossNetDeSelfVorsorgeLabel: 'Pensioen / zorg (zelfstandig) / jaar',
  grossNetChAgeBandLabel: 'BVG-leeftijdsgroep',
  grossNetChTaxRateOverrideLabel: 'Effectief belastingtarief (%) (opt.)',
  grossNetChTaxRatePlaceholder: 'Schatting',
  grossNetChPillar3aLabel: 'Pijler 3a / jaar',
  grossNetChChildDeductionLabel: 'Kinderen (fiscale aftrek)',
  grossNetChCustomBvgLabel: 'Eigen BVG-bijdrage / jaar (opt.)',
  grossNetActualNetTitle: 'Nettoloon op rekening',
  grossNetMaintNetTitle: 'Alimentatierelevant jaarnetto',
  grossNetPerMonthSuffix: '/ maand',
  grossNetPerYearSuffix: '/ jaar',
  grossNetDeltaLabel: 'Verschil alimentatie vs. rekening',
  grossNetWaterfallTitle: 'Rekenstappen in detail',
  grossNetStepGrossTotal: 'Bruto / winst totaal',
  grossNetStepSocialSecurity: 'Sociale zekerheid / pensioen',
  grossNetStepGrundfreibetrag: 'Basisvrijstelling (15 %)',
  grossNetStepPendlerpauschale: 'Reiskostenforfait',
  grossNetStepEntlastungsbetrag: 'Alleenstaande-aftrek (§ 24b)',
  grossNetStepPillar3a: 'Pijler 3a',
  grossNetStepChildDeduction: 'Kinderaftrek (schatting)',
  grossNetStepExtraDeductible: 'Overige aftrek',
  grossNetStepTaxableBase: 'Belastbare basis',
  grossNetStepIncomeTax: 'Inkomstenbelasting',
  grossNetStepTaxCredits: 'Toegepaste kredieten',
  grossNetStepFamilienbonusPlus: 'waarvan Familienbonus Plus',
  grossNetStepUnterhaltsabsetzbetrag: 'waarvan Unterhaltsabsetzbetrag',
  grossNetStepWorkExpenses: 'Beroepskosten',
  grossNetStepCustomMaintAdj: 'Eigen aanpassing',
  grossNetBtnExportPrivate: 'Privé exporteren (JSON)',
  grossNetBtnImportPrivate: 'Privé importeren',
  grossNetBtnDeletePrivate: 'Privégegevens wissen',
  grossNetBtnApplyMaintenance: 'Alimentatienetto overnemen',
  grossNetBtnApplyActual: 'Rekeningnetto overnemen',
  grossNetImportFileLabel: 'Kies privé JSON-bestand',
  grossNetImportPastePlaceholder: '{"kind":"sharesketch_gross_net_private","v":1,"localOnly":true,...}',
  grossNetImportSubmit: 'Controleren & laden',
  grossNetStatusExported: 'Privé Bruto-Netto JSON gedownload (alleen lokaal).',
  grossNetStatusImported: 'Privé Bruto-Netto JSON geladen.',
  grossNetStatusDeleted: 'Privégegevens voor deze ouder gewist.',
  grossNetStatusApplied: 'Jaarnetto overgenomen in scenario.',
  gnPrivacyOneLine: 'Alleen lokaal voor deze ouder — niet in link, QR of back-up.',
  gnPositionsHeading: 'Inkomensposten',
  gnPositionsHint: 'Bedrag × aantal (bijv. 14, 12, 6, 4,5 of 1)',
  gnPositionTypeLabel: 'Soort post',
  gnKindEmployed: 'Loondienst',
  gnKindSelfEmployed: 'Zelfstandig',
  gnKindChildcare: 'Ouderschaps-/kinderopvangtoelage',
  gnKindUnemployment: 'Werkloosheidsuitkering',
  gnKindOtherTaxable: 'Overig (belastbaar)',
  gnKindOtherNet: 'Overig (netto)',
  gnBasisGross: 'Bruto',
  gnBasisNet: 'Netto',
  gnBtnRemovePosition: 'Post verwijderen',
  gnAddPositionLabel: 'Toevoegen:',
  gnQuickAddChildcare: 'Ouderschapstoelage',
  gnQuickAddUnemployment: 'Werkloosheid',
  gnOverviewHeading: 'Overzicht (aandelen & nettobijdrage)',
  gnColPosition: 'Post',
  gnColShare: 'Aandeel',
  gnColNetYear: 'Netto / jaar',
  gnColNetMonth: 'Netto / maand',
  gnOverviewTotalLabel: 'Totaal (alimentatierelevant)',
  gnActualNetInline: 'Rekeningnetto (vergelijking)',
  gnBtnApplyNet: 'Netto overnemen',
  compareCurrencyMismatchPrefix: 'Verschillende valuta',
  compareCurrencyMismatchSuffix: '— verschillen worden niet verrekend.',
  scenarioCurrencyLabel: 'Valuta',
  countryLockedHint: 'Gekoppeld aan het gekozen model bovenaan.',
  regionHintAt: 'Alleen informatief (AT-1 t/m AT-9) — federale tarieven.',
  regionHintDe: 'Regelt lokaal regionale meldingen (DE-SN, DE-BY/DE-BW).',
  regionHintCh: 'Regelt lokaal kantonnale kinderbijslag & belastingschatting (14 kantons: ZH, GE, ZG, VD, BS, BE, AG, LU, SG, TI, BL, VS, TG, FR).',
  regionHintLi: 'Alleen informatief — nationale AHV-IV-FAK toelagen.',
  regionHintLu: 'Alleen informatief — nationale CAE-kinderbijslag.',
  regionHintBe: 'Met BE-WLG of BE-DG wordt lokaal kinderbijslag Ostbelgien (DG) toegepast.',
  regionHintIt: 'Met IT-BZ wordt lokaal Zuid-Tirol Landeskindergeld (+70 €/mnd) toegevoegd.',
  regionHintFr: 'Alleen informatief — Franse CAF-gezinsbijslagen gelden landelijk.',
  regionHintNl: 'Alleen informatief — Nederlandse SVB-kinderbijslag geldt landelijk.',
  regionHintIe: 'Alleen informatief — Ierse DSP Child Benefit geldt landelijk.',
  regionHintMt: 'Alleen informatief — Maltese Children’s Allowance geldt landelijk.',
  regionHintGb: 'Alleen informatief (GB-ENG/SCT/WLS/NIR) — CMS-tarieven gelden UK-breed.',
  regionHintUs: 'Stuurt lokaal Amerikaanse staatsrichtlijnen (US-TX, US-NY, US-CA, US-FL, US-IL, US-WA).',
  regionHintCa: 'Optionele provinciecode (CA-ON, CA-QC, CA-BC, CA-AB; nooit gedeeld).',
  regionHintAu: 'Optionele staatscode (AU-NSW, AU-VIC, AU-QLD, AU-WA; nooit gedeeld).',
  regionHintGeneric: 'Optionele lokale regiocode (ISO-3166-2), nooit gedeeld.',
  midYearSwitchExplanation: 'Documenteert een verhuizing tijdens het jaar (bijv. AT → DE vanaf juli).',
  gnFxRateLabel: 'Wisselkoers (1 CHF =)',
  gnConvertToScenarioLabel: 'Overname in scenariovaluta',
  gnBtnApplyConvertedLabel: 'Overnemen in {currency}',
  gnApproxCountryNotice: 'Opmerking: voor {country} gebruikt de Bruto→Netto-rekenaar momenteel de {engine}-benadering (pas zonodig aan via nettoposten of aftrekken).',
  currencySwitchWarnPrefix: 'Valuta gewijzigd',
  currencySwitchWarnSuffix: 'Bestaande bedragen zijn niet automatisch omgerekend — controleer de waarden.',
  gnBtnFetchEcbLatest: 'ECB-dagkoers laden',
  gnBtnFetchEcbYearAvg: 'ECB-gem.',
  gnFxLoading: 'Laden…',
  gnFxQuoteLatestPrefix: 'ECB-referentiekoers van',
  gnFxQuoteAvgPrefix: 'ECB-jaargemiddelde',
  gnFxOptInHint: 'Alleen na klik (api.frankfurter.dev / ECB; geen inkomensgegevens verzonden).',
  gnFxFetchErrorPrefix: 'Ophalen mislukt (handmatige invoer actief):',
  gnFieldAmountLabel: 'Bedrag',
  gnFieldMultiplierLabel: 'Aantal / jaar',
  carryOverNoticePrefix: 'Richtwaarden uit',
  carryOverNoticeSuffix: 'zijn overgenomen in het generieke model.',
  taxCreditRecipientLabel: 'Verdeling Familienbonus Plus',
  taxCreditRecipientSplit: 'Gedeeld (50 / 50)',
  benefitsCardTitle: 'Fiscale maatregelen & kindertoelagen',
  benefitsColMeasure: 'Maatregel',
  benefitsColAnnual: 'Bedrag / jaar',
  benefitsColRecipient: 'Uitbetaald aan',
  benefitsPayoutTotalsLabel: 'Totaal uitbetaald',
  benefitsPoolCheckbox: 'Alternatieve berekening: kindpot (toelagen + % ouders voor het kind)',
  benefitsPoolHint: 'Alle toelagen en ouderbijdragen gaan eerst naar de kindpot en worden daarna op basis van zorg verrekend.',
  benefitsPoolResultTitle: 'Resultaat kindpot (alternatief)',
  benefitsPoolFormulaLabel: 'Ouderbijdragen + toelagen = kindpot',
  benefitLabelAtFbhKab: 'Familienbeihilfe + Kinderabsetzbetrag',
  benefitLabelAtSchulstart: 'Schulstartgeld (6–15 jr.)',
  benefitLabelAtFabo: 'Familienbonus Plus',
  benefitLabelAtUhab: 'Unterhaltsabsetzbetrag',
  benefitLabelDeKindergeld: 'Kindergeld',
  benefitLabelChFamilienzulage: 'Kinderbijslag (CH)',
  benefitLabelLiFamilienzulage: 'Kinderbijslag (AHV-IV-FAK)',
  benefitLabelLuAllocation: 'Allocation familiale (CAE)',
  benefitLabelBeKindergeld: 'Kinderbijslag / Allocations familiales',
  benefitLabelItAssegnoUnico: 'Assegno Unico Universale (INPS)',
  benefitLabelItBzLandeskindergeld: 'Landeskindergeld Zuid-Tirol (IT-BZ)',
  benefitLabelFrCaf: 'Allocations familiales (CAF, vanaf 2 kinderen)',
  benefitLabelNlKinderbijslag: 'Kinderbijslag (SVB)',
  benefitLabelIeChildBenefit: 'Child Benefit (DSP)',
  benefitLabelMtAllowance: 'Children’s Allowance (MT)',
  benefitLabelUkChildBenefit: 'Child Benefit (HMRC)',
  benefitLabelUsCtc: 'Child Tax Credit (IRS)',
  benefitLabelCaCcb: 'Canada Child Benefit (CRA)',
  benefitLabelAuFtb: 'Family Tax Benefit Part A (AU)',
  btnPrintPdf: 'Afdrukken / PDF',
  printSheetTitle: 'ShareSketch — Scenario-overzicht (vrijblijvend)',
  printGeneratedOn: 'Aangemaakt op',
  printParentsHeading: 'Ouders & inkomen',
  printChildrenHeading: 'Kinderen & zorg',
  printResultsHeading: 'Verrekening & geldstromen',
  printColAge: 'Leeftijd / geboorte',
  printColCare: 'Zorg',
  printPrivateExcludedNote: 'Let op: privé Bruto-Netto-gegevens zijn om privacyredenen uitgesloten van deze afdruk.',
  printQrCaption: 'Scenario scannen',
  printQrTooLongNote: 'QR overgeslagen (> 2500 tekens — gebruik JSON-export)',
  chBreakdownTitle: 'CH-uitsplitsing (Barunterhalt vs. Betreuungsunterhalt)',
  chColBarunterhalt: 'Barunterhalt (direct)',
  chColBetreuungsunterhalt: 'Betreuungsunterhalt (zorg)',
  chColSurplus: 'Overschotaandeel',
  chMankoShortfallPrefix: 'Manko-tekort',
  spousalNationalModeLabel: 'Nationaal model (schets)',
  spousalSketchAt33: 'AT-schets: 33 % (eenverdiener)',
  spousalSketchAt40: 'AT-schets: 40 % samen − eigen inkomen',
  spousalSketchDe45: 'DE-schets: 45 % verschil (9/20, werkend)',
  spousalSketchDe50: 'DE-schets: 50 % verschil (niet werkend)',
  spousalSketchChTwoStage: 'CH-schets: tweetraps (bestaansminimum + 50/50 overschot)',
  spousalSketchLi33: 'LI-schets: 33 % (eenverdiener)',
  spousalSketchLi40: 'LI-schets: 40 % samen − eigen inkomen',
  spousalSketchLu33: 'LU-schets: 33 % verschil na kinderalimentatie',
  spousalSketchBe33: 'BE-schets: 33 % verschil (max. 1/3 netto, Art. 301 CC)',
  spousalSketchIt30: 'IT-schets: 30 % verschil na kinderalimentatie',
  spousalSketchFr30: 'FR-schets: 30 % verschil na kinderalimentatie',
  spousalSketchNl30: 'NL-schets: 30 % verschil (partneralimentatie)',
  spousalSketchIe30: 'IE-schets: 30 % verschil na kinderalimentatie',
  spousalSketchMt30: 'MT-schets: 30 % verschil na kinderalimentatie',
  spousalSketchUk30: 'UK-schets: 30 % verschil na kinderalimentatie',
  spousalSketchUs30: 'US-schets: 30 % verschil (alimony)',
  spousalSketchCa30: 'CA-schets: 30 % verschil (SSAG)',
  spousalSketchAu30: 'AU-schets: 30 % verschil (spousal maintenance)',
  spousalNationalSwitchManualHint: 'Schakel bovenaan naar "Vast jaarbedrag" voor eigen bedragen.',
  spousalDiffPresetsLabel: 'Richtwaarden:',
  childSpecialNeedsLabel: 'Buitengewone kosten / jaar (optioneel, apart)',
  specialNeedsCardTitle: 'Buitengewone kosten (inkomensproportioneel, apart)',
  specialNeedsCardHint: 'bijv. opvang, beugel, bril of schoolreis — naar draagkracht verdeeld, los van lopende alimentatie.',
  specialNeedsColTotal: 'Bedrag / jaar',
  specialNeedsColSplit: 'Verdeling',
  specialNeedsTotalsLabel: 'Totaal per ouder',
  skipToMainLabel: 'Naar hoofdinhoud',
  themeToggleLabel: 'Thema wisselen',
  themeLight: 'Licht',
  themeDark: 'Donker',
  expandLabel: 'uitklappen',
  collapseLabel: 'inklappen',
  deltaPositivePrefix: 'Positief',
  deltaNegativePrefix: 'Negatief',
  exportScopeLabel: 'Exportfocus',
  exportScopeAll: 'Alles (volledig scenario)',
  exportScopeGroupChildren: 'Alleen één kind',
  exportScopeGroupParents: 'Focus ouder',
  exportScopeChildPrefix: 'Alleen',
  exportScopeParentPrefix: 'Focus',
  exportScopeIncludedPrefix: 'Bevat:',
  exportScopeExcludedPrefix: 'Uitgesloten:',
  exportScopeRenumberHint: 'ID’s worden anoniem hernummerd (geen gegevens van niet-betrokken personen).',
  exportScopeObligationsHint: 'Uitgesloten kinderen worden anoniem meegeteld als extra onderhoudsplichten.',
  exportScopeQrBadge: 'Gefilterd uittreksel',
  exampleSelectPlaceholder: 'Voorbeeld laden…',
  exampleResidenz: 'Hoofdverblijf (1 kind)',
  exampleWechselmodell: 'Co-ouderschap 50/50 (2 kinderen)',
  examplePatchwork: 'Samengesteld gezin (3 ouders, 2 kinderen)',
  statusExampleLoaded: 'Voorbeeld geladen (ongedaan te maken).',
  grossNetUsHohLabel: 'Status Head of Household (VS)',
  grossNetFrChildPartsLabel: 'Quotient familial — kinderaandelen (0–6)',
  modelEsV1Option: 'Spanje (es_v1 · ontwerp)',
  modelNzV1Option: 'Nieuw-Zeeland (nz_v1 · ontwerp)',
  modelDkV1Option: 'Denemarken (dk_v1 · ontwerp)',
  modelSeV1Option: 'Zweden (se_v1 · ontwerp)',
  modelNoV1Option: 'Noorwegen (no_v1 · ontwerp)',
  modelFiV1Option: 'Finland (fi_v1 · ontwerp)',
  modelIsV1Option: 'IJsland (is_v1 · ontwerp)',
  benefitLabelEsInfancia: 'Complemento de Ayuda para la Infancia (ES)',
  benefitLabelNzFtc: 'Family Tax Credit (IRD NZ)',
  benefitLabelDkYdelse: 'Børne- og ungeydelse (DK)',
  benefitLabelSeBarnbidrag: 'Barnbidrag (SE)',
  benefitLabelNoBarnetrygd: 'Barnetrygd (NO)',
  benefitLabelFiLapsilisa: 'Lapsilisä (FI)',
  benefitLabelIsBarnabatur: 'Barnabætur (IS)',
  spousalSketchEs30: 'Schets ES: 30 % (pensión compensatoria)',
  spousalSketchNz30: 'Schets NZ: 30 % (spousal maintenance)',
  spousalSketchDk30: 'Schets DK: 30 % (ægtefællebidrag)',
  spousalSketchSe30: 'Schets SE: 30 % (underhåll till make)',
  spousalSketchNo30: 'Schets NO: 30 % (ektefellebidrag)',
  spousalSketchFi30: 'Schets FI: 30 % (puolison elatusapu)',
  spousalSketchIs30: 'Schets IS: 30 % (makalífeyrir)',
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
  ageTransitionTitle: 'Volgende leeftijdsgroep',
  ageTransitionAgeSuffix: 'jaar',
  ageTransitionFromPrefix: 'vanaf',
  countryHintPrefix: "Gedetecteerd land (lokaal):",
  countryHintSwitchButton: "Overschakelen naar {model}",
  countryHintRecommendedGroup: "Aanbevolen (lokaal)",
  incomeInputModeLabel: "Invoer",
  incomeInputAnnual: "Jaar",
  incomeInputMonthly: "Maand",
  netMonthlyLabel: "Netto-inkomen / maand",
  modelGroupDach: "DACH & Liechtenstein",
  modelGroupEurope: "Europa",
  modelGroupGlobal: "Internationaal",
  emptyStartHint: "Nog geen inkomen ingevuld — voer links waarden in of probeer een vrijblijvend voorbeeld:",
  statusResetWithUndo: "Concept gereset.",
  shareFallbackLabel: "Link handmatig kopiëren:",
  btnNativeShare: "Delen…",
  nativeShareText: "ShareSketch — geanonimiseerde schets (vrijblijvend)",
  statusPresetSlotsFull: "Alle 10 lokale concepten zijn bezet — verwijder er eerst een voor een nieuw leeg formulier.",
  tableSourceLinkLabel: "Rekentabel op GitHub bekijken",
  statusUpdatedInOtherTab: "Concepten zijn in een ander tabblad bijgewerkt.",
  btnReloadStore: "Herladen",
};

const LEGAL_NL: LegalCatalog = {
    nonBindingDisclaimer:
      'Scenario-ontwerp (vrijblijvend) — geen juridisch advies, geen officiële of gerechtelijke berekening.',
    modelScopeNote:
      'Het model generic_v1 dient uitsluitend om verhoudingen en UI/UX te testen; afwijkingen door inkomensverschillen, zorg in natura, overheidsuitkeringen of nationaal recht zijn in generic_v1 niet opgenomen.',
    legalScopeNote:
      'ShareSketch geeft geen juridisch of fiscaal advies (RDG DE / RAO AT / BGFA CH). Alle waarden, aanwijzingen en links zijn vrijblijvende richtlijnen zonder garantie.',
    privacyTitle: 'Privacy & technische grenzen (AVG / revDSG)',
    privacyClientOnly:
      'Alle berekeningen en ontwerpen blijven lokaal in uw browser (IndexedDB / geheugen). Geen cookies, geen tracking, geen analytics, geen externe runtime-scripts.',
    privacyHostingNote:
      'Bij het laden van de statische pagina via GitHub Pages verwerkt de hostingprovider gangbare technische serverlogs (bv. IP-adres, tijdstip). Referrer-policy staat op no-referrer.',
    privacyFragmentCaveat:
      'Gedeelde links gebruiken het URL-fragment (#s=...), dat niet naar de server wordt verzonden. Ze blijven wel achter in browsergeschiedenis, chatapps, e-mails en schermafbeeldingen en kunnen niet worden ingetrokken.',
    privacyBirthDateNote:
      'Gebruik voor maximale dataminimalisatie bij voorkeur de leeftijdsgroep of enkel het geboortejaar (YYYY). Maand/dag (YYYY-MM / YYYY-MM-DD) worden meegegeven in de deellink.',
    privacyLlmRedaction:
      'ShareSketch uploadt nooit documenten. Gebruikt u de prompt-sjablonen bij een externe AI-dienst, verwijder dan eerst echte namen, adressen, rijksregister-/belastingnummers en IBAN’s.',
    privacyFxNote:
      'Optionele wisselkoers: pas na een expliciete klik op „ECB-dagkoers laden” vraagt de browser de publieke koers op via api.frankfurter.dev (IP-adres zonder referrer; geen inkomens- of scenariodata). Zonder klik gebeurt er geen extern verzoek.',
    jurisdictions: {
      generic: {
        label: 'Generiek model',
        originalTerm: 'generic_v1',
        note: 'Neutraal proportioneel model zonder nationale rechtsregels.',
        officialLinks: [],
      },
      AT: {
        label: 'Oostenrijk (ABGB / percentagemethode)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Vrijblijvende AT-schets (percentagemethode, Regelbedarf, Luxusgrenze, geen aftrek kinderbijslag).',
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
            label: 'oesterreich.gv.at: Alimentatie',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Duitsland (Düsseldorfer Tabelle)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Vrijblijvende DE-schets (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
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
        label: 'Zwitserland (tweetrapsmethode)',
        originalTerm: 'Kindesunterhalt (Bar- & Betreuungsunterhalt)',
        note: 'Vrijblijvende CH-schets (BGE 147 III 265, gezinstoelagen, Manko-bescherming).',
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
            label: 'BSV: Gezinstoelagen',
            url: 'https://www.bsv.admin.ch/bsv/de/home/sozialversicherungen/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / percentagemethode)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Vrijblijvende LI-schets (§ 140 ABGB FL, percentagemethode, Luxusgrenze, AHV-IV-FAK gezinstoelagen).',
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
            label: 'AHV-IV-FAK: Gezinstoelagen',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Luxemburg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Vrijblijvende LU-schets (proportioneel naar behoefte en draagkracht, geen wettelijke tabel, CAE-kinderbijslag).',
        officialLinks: [
          {
            label: 'Legilux: Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu: Alimentatie',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE: Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'België (Burgerlijk Wetboek BE / methode Renard)',
        originalTerm: 'Onderhoudsbijdrage / Contribution alimentaire (Art. 203 BW)',
        note: 'Vrijblijvende BE-schets (proportionele oriëntatie methode Renard, lokaal Kindergeld Ostbelgien DG bij BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice: Burgerlijk Wetboek (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien: Kindergeld (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal: Kinderbijslag',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italië (Codice Civile / Zuid-Tirol IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Vrijblijvende IT-schets (geen vaste tabel, INPS Assegno Unico & lokale toeslag Zuid-Tirol IT-BZ).',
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
            label: 'Provincie Bozen: Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'Frankrijk (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Vrijblijvende FR-schets (Table de référence, RSA socle, CAF vanaf 2 kinderen).',
        officialLinks: [
          { label: 'Légifrance: Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr: Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF: Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Nederland (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Vrijblijvende NL-schets (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl: BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl: Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB: Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Ierland (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Vrijblijvende IE-schets (geen wettelijke tabel, proportioneel, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information: Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie: Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malta (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Vrijblijvende MT-schets (geen wettelijke tabel, proportioneel, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Verenigd Koninkrijk (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Vrijblijvende UK-schets (CMS Basic / Basic Plus / Flat-rate, plafond £156.000/jaar, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK: Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK: Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'Verenigde Staten (Income Shares / staatsrecht)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Vrijblijvende VS-schets (staatsrecht; standaard Income Shares; lokaal US-TX/NY/CA/FL/IL/WA; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF: Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov: Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Federal Child Support Guidelines)',
        originalTerm: 'Child Support Guidelines (CA)',
        note: 'Vrijblijvende CA-schets (drempel CAD 14.400/jaar, s. 9 verrekening vanaf 40 %, s. 7 kosten, CRA CCB).',
        officialLinks: [
          { label: 'Justice Laws: Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca: Child support', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'CRA: Canada Child Benefit', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australië (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Vrijblijvende AU-schets (8-stappenformule, self-support amount, zorg-% → kosten-% curve, FTB Part A).',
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

export const BUNDLE_NL: LocaleBundle = {
  ui: UI_NL,
  legal: LEGAL_NL,
  formatWarning: (warning, ctx) => {
    const eu = formatEuWarningGroup1(warning, ctx, "bijzondere kosten apart");
    if (eu !== null) return eu;
    const { str, child, parent, fmtParentList } = ctx;
  switch (warning.code) {
    case 'generic_non_binding':
      return 'Vrijblijvend generiek proportioneel model (generic_v1).';
    case 'at_stub_placeholder':
      return 'Vrijblijvende AT-plaatshouder; er zijn nog geen Oostenrijkse rekenregels actief.';
    case 'local_region_not_exported':
      return str('region')
        ? `Regio ${str('region')} blijft strikt lokaal en wordt niet geëxporteerd in deellinks.`
        : 'De lokale regio wordt enkel lokaal opgeslagen en niet meegestuurd in deellinks.';
    case 'table_year_fallback':
      return `Geen tabel voor ${str('year')}; er wordt uitgeweken naar ${str('tableYear')}.`;
    case 'age_bracket_coarse_mapping':
      return child
        ? `${child}: leeftijdsgroep grof gekoppeld aan trede ${str('tier')} — vul een geboortedatum in voor de exacte indeling.`
        : warning.message;
    case 'age_tier_mid_year_transition':
      return child
        ? `${child}: leeftijdsdrempel in maand ${str('month')}/${str('year')} (naar rato gewogen).`
        : warning.message;
    case 'multi_parent_national_fallback':
      return child ? `${child}: bij 3+ ouders gebeurt een proportionele verrekening.` : warning.message;
    case 'at_existenzminimum_warning':
      return parent
        ? `${parent}: resterend inkomen daalt onder de AT-richtwaarde Existenzminimum (€${str('floorMonthly')}/mnd).`
        : warning.message;
    case 'at_familienbonus_plus_info':
      return `Fiscale noot (onderhoudsneutraal volgens OGH): Familienbonus Plus tot €${str('total')}/jaar (€${str('half')}/jaar elk bij 50/50) wijzigt de alimentatie niet. Unterhaltsabsetzbetrag: €${str('uab1')} / €${str('uab2')} / €${str('uab3')}/mnd.`;
    case 'at_anspannung_info':
      return str('triggered') === '1'
        ? `Opmerking fictief inkomen (${fmtParentList(str('parentIds'))}): bij nul of zeer laag inkomen zonder gegronde reden (§ 231 ABGB) kan een fictief inkomen worden toegerekend.`
        : 'Opmerking fictief inkomen (§ 231 ABGB): redelijke verdiencapaciteit wordt niet automatisch gesimuleerd.';
    case 'at_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (Sonderbedarf): uitzonderlijke uitgaven (beugel, bril, bijles) worden afzonderlijk verdeeld.';
    case 'at_adult_self_support_info':
      return 'Opmerking meerderjarigheid (18+): onderhoud loopt tot financiële zelfredzaamheid; eigen inkomen of beurzen kunnen het bedrag verlagen.';
    case 'de_above_table_cap':
      return child
        ? `${child}: inkomen ligt boven groep 15 van de Düsseldorfer Tabelle (begrensd op groep 15).`
        : warning.message;
    case 'de_bedarfskontrollbetrag_stepdown':
      return child
        ? `${child}: Bedarfskontrollbetrag toegepast — verlaagd van groep ${str('fromGroup')} naar groep ${str('toGroup')}.`
        : warning.message;
    case 'de_mangelfall_scaling':
      return parent
        ? `${parent}: tekort (Mangelfall) — bijdragen verlaagd tot ${str('pct')} % ter bescherming van de Selbstbehalt (€${str('sbMonthly')}/mnd).`
        : warning.message;
    case 'de_spousal_selbstbehalt_info':
      return `Schets partneralimentatie raakt de Selbstbehalt (€${str('sbMonthly')}/mnd).`;
    case 'de_anspannung_info':
      return str('triggered') === '1'
        ? `Opmerking arbeidsplicht (${fmtParentList(str('parentIds'))}): versterkte arbeidsplicht voor minderjarige kinderen (§ 1603(2) BGB).`
        : 'Opmerking arbeidsplicht (§ 1603(2) BGB): fictief inkomen wordt niet automatisch gesimuleerd.';
    case 'de_sonderbedarf_info':
      return 'Opmerking meer-/buitengewone kosten: extra kosten (opvang, beugel, schoolreizen) worden afzonderlijk gedeeld.';
    case 'ch_default_living_costs_used':
      return `Geschatte woon-/zorgverzekeringskosten gebruikt (${str('defaultMonthly')} CHF/mnd per volwassene). Vul werkelijke kosten in voor precisie.`;
    case 'ch_high_surplus_info':
      return child
        ? `${child}: overschot van het kind overschrijdt ${str('threshold')} CHF/mnd (spaarquote / grens controleren).`
        : warning.message;
    case 'ch_manko_detected':
      return child
        ? `${child}: Manko — bestaansminimum blijft beschermd (contant tekort ${str('barShortfall')} CHF/mnd, zorgtekort ${str('betreuungShortfall')} CHF/mnd).`
        : warning.message;
    case 'ch_cantonal_allowance_local':
      return `Kantonale gezinstoelagen (${str('region')}) lokaal toegepast; deellinks zonder regio gebruiken het federale minimum.`;
    case 'ch_anspannung_schulstufen_info':
      return str('triggered') === '1'
        ? `Opmerking hypothetisch inkomen (schooltrappenmodel, jongste kind ~${str('youngestAge')} j. → ${str('expectedPct')} %): wordt beoordeeld bij tekort.`
        : `Opmerking hypothetisch inkomen (schooltrappenmodel, jongste kind ~${str('youngestAge')} j. → ${str('expectedPct')} %): niet automatisch gesimuleerd.`;
    case 'ch_sonderbedarf_info':
      return 'Opmerking buitengewone kinderkosten (art. 286 lid 3 ZGB): onvoorziene grote kosten worden afzonderlijk verdeeld.';
    case 'at_fabo_maintenance_neutral':
      return 'Familienbonus Plus verhoogt enkel het nettoloon en wordt niet meegerekend voor alimentatie (OGH).';
    case 'at_combined_sv_differenz':
      return 'Bij gelijktijdige ASVG- en SVS-plicht kan een verschilbijdrage (max. HBGL) gelden.';
    case 'benefit_progression_hint':
      return 'Vervangingsinkomen naast belastbaar inkomen kan een progressievoorbehoud veroorzaken.';
    case 'de_tax_class_orientation':
      return `Belastingklasse ${str('taxClass')} is enkel ter oriëntatie; de jaarlijkse aanslag is doorslaggevend.`;
    case 'ch_tax_estimate_hint':
      return `Indicatief effectief belastingtarief gebruikt (${str('ratePct')} %). Vul uw gemeentetarief in om te verfijnen.`;
    case 'gross_net_fx_applied': {
      const curs = str('currencies');
      return curs && curs !== 'CHF'
        ? `Gemengde valuta (${curs}) zijn omgerekend naar ${str('currency')}.`
        : `Gemengde valuta zijn omgerekend naar ${str('currency')} tegen 1 CHF = ${str('fxRate')} EUR.`;
    }
    case 'at_spousal_sketch_info':
      return 'Schets partneralimentatie (AT): 33 % (eenverdiener) of 40 % samen minus eigen inkomen.';
    case 'de_spousal_sketch_info':
      return 'Schets partneralimentatie (DE): 45 % (werkend) of 50 % (niet-werkend) van het verschil na kinderalimentatie.';
    case 'ch_spousal_sketch_info':
      return 'Schets partneralimentatie (CH, tweetraps): dekt eerst het bestaansminimum van de ontvanger en deelt het overschot 50/50.';
    case 'ch_spousal_manko_info':
      return `Manko bij partneralimentatie (${parent}): het bestaansminimum blijft beschermd.`;
    case 'li_luxusgrenze_cap':
      return child ? `${child}: bedrag begrensd op de Liechtensteinse Luxusgrenze.` : warning.message;
    case 'li_wechselmodell_info':
      return child ? `${child}: co-ouderschap (FL) proportioneel verrekend.` : warning.message;
    case 'li_existenzminimum_warning':
      return parent
        ? `${parent}: resterend inkomen daalt onder de FL-richtwaarde Existenzminimum (${str('floorMonthly')} CHF/mnd).`
        : warning.message;
    case 'li_anspannung_info':
      return str('triggered') === '1'
        ? `Opmerking fictief inkomen FL (${fmtParentList(str('parentIds'))}): volgens § 140 ABGB FL kan fictief inkomen worden toegerekend.`
        : 'Opmerking fictief inkomen FL (§ 140 ABGB FL): niet automatisch gesimuleerd.';
    case 'li_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (FL): worden afzonderlijk verdeeld.';
    case 'li_spousal_sketch_info':
      return 'Schets partneralimentatie (LI): 33 % (eenverdiener) of 40 % samen minus eigen inkomen.';
    case 'lu_case_by_case_info':
      return 'Opmerking Luxemburg: geen wettelijke tabel — vrijblijvende proportionele schets (Code civil LU).';
    case 'lu_subsistence_warning':
      return parent
        ? `${parent}: bijdrage begrensd op ${str('pct')} % om het richtminimum (€${str('floorMonthly')}/mnd) te bewaren.`
        : warning.message;
    case 'lu_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (LU / frais extraordinaires): worden afzonderlijk verdeeld.';
    case 'lu_spousal_sketch_info':
      return 'Schets partneralimentatie (LU): 33 % van het inkomensverschil na kinderalimentatie.';
    case 'be_renard_info':
      return 'Opmerking België: geen bindende wettelijke tabel — vrijblijvende oriëntatie art. 203 BW / methode Renard.';
    case 'be_subsistence_warning':
      return parent
        ? `${parent}: bijdrage begrensd op ${str('pct')} % om het richtminimum (€${str('floorMonthly')}/mnd) te bewaren.`
        : warning.message;
    case 'be_regional_allowance_local':
      return `Kinderbijslag Ostbelgien DG (${str('region')}) lokaal toegepast; deellinks zonder regio gebruiken het nationale basisbedrag.`;
    case 'be_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (BE, art. 203bis BW): worden afzonderlijk verdeeld.';
    case 'be_spousal_sketch_info':
      return 'Schets partneralimentatie (BE, art. 301 BW): 33 % van het verschil na kinderalimentatie, max. 1/3 van het netto-inkomen.';
    case 'it_case_by_case_info':
      return 'Opmerking Italië: geen wettelijke tabel — vrijblijvende proportionele schets (art. 337-ter Codice Civile).';
    case 'it_subsistence_warning':
      return parent
        ? `${parent}: bijdrage begrensd op ${str('pct')} % om het richtminimum (€${str('floorMonthly')}/mnd) te bewaren.`
        : warning.message;
    case 'it_bz_regional_allowance_local':
      return `Regionale toeslag Zuid-Tirol (${str('region')}, +€70/mnd) lokaal toegepast; deellinks tonen enkel de nationale Assegno Unico.`;
    case 'it_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (IT / spese straordinarie): worden afzonderlijk verdeeld.';
    case 'it_spousal_sketch_info':
      return 'Schets partneralimentatie (IT): 30 % van het inkomensverschil na kinderalimentatie.';
    case 'fr_table_reference_info':
      return 'Opmerking Frankrijk: gebaseerd op de vrijblijvende Table de référence (revenu disponible boven RSA socle).';
    case 'fr_caf_from_two_children_info':
      return 'Opmerking CAF: basis-Allocations familiales gelden in Frankrijk pas vanaf 2 kinderen (0 € bij 1 kind).';
    case 'fr_subsistence_warning':
      return parent
        ? `${parent}: bijdrage begrensd op ${str('pct')} % om het RSA socle (€${str('floorMonthly')}/mnd) te bewaren.`
        : warning.message;
    case 'fr_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (FR / frais exceptionnels): worden afzonderlijk verdeeld.';
    case 'fr_spousal_sketch_info':
      return 'Schets partneralimentatie (FR): 30 % van het verschil na kinderalimentatie.';
    case 'nl_tremanormen_info':
      return 'Opmerking Nederland: vrijblijvende Tremanormen-schets (behoefte, draagkracht incl. 30 % woonbudget, zorgkorting).';
    case 'nl_draagkracht_shortfall':
      return child
        ? `${child}: gezamenlijke draagkracht dekt ${str('pct')} % van de behoefte (proportioneel begrensd).`
        : warning.message;
    case 'nl_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (NL): worden afzonderlijk gedeeld.';
    case 'nl_spousal_sketch_info':
      return 'Schets partneralimentatie (NL): 30 % van het verschil na kinderalimentatie (zonder duurbeperking).';
    case 'ie_case_by_case_info':
      return 'Opmerking Ierland: geen wettelijke tabel — vrijblijvende proportionele schets.';
    case 'ie_subsistence_warning':
      return parent
        ? `${parent}: bijdrage begrensd op ${str('pct')} % om het richtminimum (€${str('floorMonthly')}/mnd) te bewaren.`
        : warning.message;
    case 'ie_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (IE): worden afzonderlijk afgesproken.';
    case 'ie_spousal_sketch_info':
      return 'Schets partneralimentatie (IE): 30 % van het verschil na kinderalimentatie.';
    case 'mt_case_by_case_info':
      return 'Opmerking Malta: geen wettelijke tabel — vrijblijvende proportionele schets (Civil Code MT).';
    case 'mt_subsistence_warning':
      return parent
        ? `${parent}: bijdrage begrensd op ${str('pct')} % om het richtminimum (€${str('floorMonthly')}/mnd) te bewaren.`
        : warning.message;
    case 'mt_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (MT): worden afzonderlijk gedeeld.';
    case 'mt_spousal_sketch_info':
      return 'Schets partneralimentatie (MT): 30 % van het verschil na kinderalimentatie.';
    case 'uk_cms_info':
      return 'Opmerking VK: gebaseerd op de CMS-formule (Basic/Basic Plus; plafond £156.000/jaar; CMS rekent formeel met bruto).';
    case 'uk_cms_cap_info':
      return 'Opmerking CMS-plafond: inkomen overschrijdt £156.000/jaar (£3.000/week).';
    case 'uk_sonderbedarf_info':
      return 'Opmerking buitengewone kosten (VK): schoolgeld en bijzondere kosten vallen buiten CMS.';
    case 'uk_spousal_sketch_info':
      return 'Schets partneralimentatie (VK): 30 % van het verschil na kinderalimentatie.';
    case 'us_state_law_info':
      return 'Opmerking VS: kinderalimentatie is staatsrecht — standaard algemene Income Shares-schets (lokale regio bv. US-TX, US-NY, US-CA).';
    case 'us_state_guideline_local':
      return `Amerikaanse staatsrichtlijn (${str('region')}) lokaal toegepast; deellinks zonder regio gebruiken de algemene VS-schets.`;
    case 'us_subsistence_warning':
      return parent
        ? `${parent}: bijdrage begrensd op ${str('pct')} % om het zelfonderhoud ($${str('floorMonthly')}/mnd) te bewaren.`
        : warning.message;
    case 'us_sonderbedarf_info':
      return 'Opmerking extra kosten (VS / add-on expenses): medische en schoolkosten apart gedeeld.';
    case 'us_spousal_sketch_info':
      return 'Schets partneralimentatie (VS / alimony): 30 % van het verschil na kinderalimentatie.';
    case 'ca_guidelines_info':
      return 'Opmerking Canada: oriëntatie volgens Federal Child Support Guidelines (drempel CAD 14.400/jaar, s. 9 vanaf 40 %).';
    case 'ca_subsistence_warning':
      return 'Opmerking Canada: een inkomen ligt op of onder CAD 14.400/jaar.';
    case 'ca_sonderbedarf_info':
      return 'Opmerking s. 7 kosten (CA): buitengewone kosten naar inkomen verdeeld.';
    case 'ca_spousal_sketch_info':
      return 'Schets partneralimentatie (CA / SSAG): 30 % van het verschil na kinderalimentatie.';
    case 'au_services_australia_info':
      return 'Opmerking Australië: oriëntatie volgens de 8-stappenformule van Services Australia.';
    case 'au_self_support_warning':
      return 'Opmerking Australië: een inkomen ligt onder het self-support amount.';
    case 'au_sonderbedarf_info':
      return 'Opmerking extra kosten (AU): schoolgeld en bijzondere kosten apart geregeld.';
    case 'au_spousal_sketch_info':
      return 'Schets partneralimentatie (AU): 30 % van het verschil na kinderalimentatie.';
    case 'uk_gn_orientation_hint':
      return 'VK PAYE/NI-oriëntatie (Engeland/Wales/NI; Schotland wijkt af).';
    case 'us_gn_state_tax_hint':
      return 'Alleen federale IRS-belasting + FICA (staatsbelasting niet opgenomen).';
    case 'fr_gn_quotient_hint':
      return `FR-oriëntatie: quotient familial (${ctx.str('parts')} parts) en forfaitaire premies (~22 % / ~30 %).`;
    case 'nl_gn_korting_hint':
      return 'NL Box 1-oriëntatie incl. algemene heffingskorting, arbeidskorting en ondernemersaftrek.';
    case 'ca_gn_provincial_hint':
      return 'Alleen federale CRA-belasting + CPP/EI (provinciale belastingen niet opgenomen).';
    case 'au_gn_orientation_hint':
      return 'ATO-belasting + LITO + 2 % Medicare Levy (excl. superannuation en HELP).';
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
        'U bereidt geanonimiseerde JSON-gegevens voor de scenariorekenaar "ShareSketch" voor.',
        'Analyseer het bijgevoegde inkomensdocument (belastingaangifte, loonfiche, jaarrekening).',
        '',
        'STRIKTE PRIVACYREGELS:',
        '- Neem GEEN echte namen, adressen, rijksregister-/belastingnummers, werkgevers, IBAN’s of dossiernummers op.',
        '- Voeg GEEN velden "lang" of "region" toe.',
        '- Geef UITSLUITEND geldige JSON terug zonder begeleidende tekst.',
        '',
        'OPDRACHT:',
        `- Extraheer het referentiejaar ("year") en het netto jaarinkomen ("netAnnual" >= 0 geheel getal, incl. vaste eindejaarspremie/vakantiegeld indien van toepassing) voor "${safeParent}".`,
        '',
        'VERWACHT JSON-FORMAAT (deelimport):',
        ...schemaIncome,
      ].join('\n');
    case 'divorce_agreement':
      return [
        'U bereidt geanonimiseerde JSON-gegevens voor "ShareSketch" voor.',
        'Analyseer de bijgevoegde echtscheidingsakte, ouderschapsregeling of overeenkomst.',
        '',
        'STRIKTE PRIVACYREGELS:',
        '- Vervang alle personen door pseudoniemen: "parent_a", "parent_b", "parent_c" ... en "child_1", "child_2" ...',
        '- Neem GEEN echte namen, adressen, zaaknummers, IBAN’s of identificatienummers op.',
        '- Houd geboortedata minimaal: bij voorkeur "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") of enkel "YYYY" (optioneel "YYYY-MM").',
        '- Voeg GEEN velden "lang" of "region" toe.',
        '- Geef UITSLUITEND geldige JSON terug zonder extra tekst.',
        '',
        'VERWACHT JSON-FORMAAT (deelimport):',
        ...schemaDivorce,
        '',
        'OPMERKINGEN:',
        '- Verwijder "spousals" indien er geen partneralimentatie is.',
        '- Gebruik "payoutMode": "direct_to_child" voor rechtstreekse betaling aan een meerderjarig kind.',
        '- Gebruik bij nieuw samengestelde gezinnen (>2 ouders) "parentShares" (som = 1.0).',
      ].join('\n');
    case 'care_calendar':
      return [
        'U bereidt geanonimiseerde JSON-gegevens voor "ShareSketch" voor.',
        'Zet de zorgkalender om in genormaliseerde aandelen (som = 1.0, afgerond op 4 decimalen).',
        '',
        'STRIKTE PRIVACYREGELS:',
        '- Geen echte namen, plaatsen, scholen of privédetails.',
        '- Gebruik enkel "parent_a", "parent_b" (evt. "parent_c") en "child_1", "child_2" ...',
        '- Voeg GEEN velden "lang" of "region" toe.',
        '- Geef UITSLUITEND geldige JSON terug zonder extra tekst.',
        '',
        'VERWACHT JSON-FORMAAT (deelimport, 2 ouders):',
        ...schemaCare,
        '',
        'Bij 3+ ouders gebruikt u "parentShares" (som exact 1.0).',
      ].join('\n');
    case 'full_scenario':
      return [
        'U maakt een volledige, geanonimiseerde scenario-JSON voor "ShareSketch" (schema v: 2).',
        '',
        'STRIKTE PRIVACYREGELS:',
        '- GEEN echte namen, adressen, belasting-/rijksregisternummers, IBAN’s of dossiernummers.',
        '- GEEN velden "lang", "region" of "label".',
        '- Gebruik bij voorkeur "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") of "YYYY".',
        '- Geef UITSLUITEND geldige JSON terug zonder extra tekst.',
        '',
        'VERWACHT JSON-FORMAAT:',
        ...schemaFull,
        '',
        'Optioneel: "children", "extraParents", "spousal", "extraSpousals".',
      ].join('\n');
    case 'gross_net_private':
      return [
        'U bereidt een STRIKT LOKALE privé-JSON voor de Bruto→Netto-rekenaar in "ShareSketch" voor.',
        'Analyseer de bijgevoegde loonfiche, belastingaangifte of winst-en-verliesrekening.',
        '',
        'STRIKTE PRIVACYREGELS:',
        '- Neem GEEN echte namen, adressen, belasting-/rijksregisternummers, IBAN’s of werkgevers op.',
        '- Voeg GEEN velden "lang" of "region" toe.',
        '- Dit bestand is localOnly en wordt nooit gedeeld.',
        '- Geef UITSLUITEND geldige JSON terug zonder extra tekst.',
        '',
        'VERWACHT JSON-FORMAAT (Bruto→Netto privé):',
        ...schemaGrossNet,
        '',
        'Toegestane waarden voor "kind": "employed" | "self_employed" | "childcare_benefit" | "unemployment_benefit" | "other_taxable" | "other_net" ("basis": "gross" | "net").',
      ].join('\n');
  }
  },
};
