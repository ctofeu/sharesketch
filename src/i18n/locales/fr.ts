import type { LegalCatalog } from '../coreLegalCatalog';
import { formatEuWarningGroup1, getGroup1PromptSchemas, type LocaleBundle } from './bundleTypes';
import type { UiCatalog } from '../uiCatalog';

export const UI_FR: UiCatalog = {
  appTitle: 'ShareSketch',
  appSubtitle: 'Simulateur de scénarios et de compensation (local et pseudonymisé)',
  modelBadge: 'Modèle : generic_v1',
  languageLabel: 'Langue',
  resetButton: 'Réinitialiser',
  storageBadgeIndexedDb: 'Enregistré localement (IndexedDB)',
  storageBadgeMemory: 'Mémoire vive uniquement (secours)',
  sectionInputs: 'Saisies (année de référence)',
  sectionResult: 'Compensation & sens du flux',
  yearLabel: 'Année de référence',
  ageBracketLabel: 'Tranche d’âge (optionnel)',
  ageBracketNone: 'Non précisée',
  parentALabel: 'Parent A (parent_a)',
  parentBLabel: 'Parent B (parent_b)',
  netAnnualLabel: 'Revenu net annuel total',
  pctLabel: 'Pourcentage pour l’enfant (%)',
  contributionPreview: 'Contribution calculée',
  careShareLabel: 'Répartition de garde (total 100 %)',
  careSharePresets: 'Préréglages',
  careShareFieldA: 'parent_a (part / %)',
  careShareFieldB: 'parent_b (part / %)',
  countrySectionTitle: 'Pays, région & déménagement',
  countrySectionHint: 'Détermine la devise, les repères régionaux locaux et les éventuels déménagements en cours d’année.',
  primaryCountryLabel: 'Pays (ISO-2)',
  midYearSwitchToggle: 'Changement de pays en cours d’année (optionnel, cp)',
  period1Label: 'Période 1',
  period2Label: 'Période 2',
  fromMonthLabel: 'De (AAAA-MM)',
  toMonthLabel: 'À (AAAA-MM)',
  regionLocalLabel: 'Région (p. ex. CH-GE, BE-WLG)',
  regionLocalBadge: 'Local uniquement',
  regionLocalPlaceholder: 'CH-GE',
  flowTitle: 'Sens du flux',
  flowBalanced: 'Équilibré',
  flowAToB: 'parent_a → parent_b',
  flowBToA: 'parent_b → parent_a',
  annualAmountLabel: 'Compensation annuelle totale',
  monthlyToggleLabel: 'Afficher l’équivalent mensuel (÷ 12) à titre indicatif',
  monthlySecondaryLabel: 'Repère mensuel (÷ 12, non contraignant)',
  breakdownTitle: 'Détail du calcul (generic_v1)',
  breakdownContributionA: 'Contribution parent_a',
  breakdownContributionB: 'Contribution parent_b',
  breakdownTotalDemand: 'Besoin total (contributionA + contributionB)',
  breakdownExpectedA: 'Attendu selon la garde (parent_a)',
  breakdownExpectedB: 'Attendu selon la garde (parent_b)',
  breakdownDeltaA: 'deltaA (contributionA − expectedByCareA)',
  deltaFormulaNote: 'Positif : parent_a verse à parent_b · Négatif : parent_b verse à parent_a',
  shareBarTitle: 'Partage & export',
  btnExportJson: 'Exporter JSON',
  btnImportJson: 'Importer JSON',
  btnCopyUrl: 'Copier le lien URL',
  btnShowQr: 'Afficher le QR-Code',
  statusUrlCopied: 'Lien de partage copié dans le presse-papiers.',
  statusUrlCompacted: 'Lien copié (cp raccourci pour respecter la limite de 2500 caractères).',
  statusUrlTooLong: 'L’URL dépasse 2500 caractères — veuillez exporter en JSON.',
  statusJsonExported: 'Scénario JSON exporté (sans lang/region).',
  statusJsonImported: 'Scénario JSON chargé avec succès.',
  statusLoadedFromHash: 'Scénario chargé depuis le fragment d’URL.',
  statusHashInvalid: 'Impossible de charger le lien URL (format invalide).',
  statusMemoryFallback: 'IndexedDB est bloqué — les données restent uniquement en mémoire vive.',
  statusClipboardError: 'Copie impossible. Veuillez copier le lien depuis la fenêtre QR.',
  qrModalTitle: 'Partager par QR-Code',
  qrModalSubtitle: 'Même URL que « Copier le lien URL » (correction d’erreur L).',
  qrCharCount: 'Longueur',
  qrCompactedNotice: 'Remarque : les changements de pays en cours d’année (cp) ont été retirés pour respecter la limite de 2500 caractères.',
  qrTooLongTitle: 'URL trop longue pour un QR-Code',
  qrTooLongBody: 'Ce scénario dépasse la limite sûre de 2500 caractères. Utilisez l’export JSON en solution de repli.',
  qrFallbackExportJson: 'Exporter en JSON',
  qrClose: 'Fermer',
  importModalTitle: 'Importer JSON',
  importModalSubtitle: 'Validation stricte (v: 1, v: 2 ou import partiel partial: true ; sans lang/region/noms).',
  importFileLabel: 'Choisir un fichier JSON',
  importPasteLabel: 'Ou coller directement le JSON',
  importPastePlaceholder: '{"v":1,"modelId":"generic_v1",...}',
  importSubmit: 'Valider & charger',
  importCancel: 'Annuler',
  importErrorPrefix: 'Import refusé :',
  jurisdictionLabel: 'Contexte',
  originalTermLabel: 'Terme d’origine',
  localRegionBadgePrefix: 'Région (locale uniquement)',
  backupSectionLabel: 'Sauvegarde locale du store (locale uniquement — exclue de #s= / QR)',
  btnExportBackup: 'Backup store (JSON)',
  btnImportBackup: 'Charger un backup',
  statusBackupExported: 'Sauvegarde locale (JSON) exportée (inclut la région locale ; non destinée au partage #s=/QR).',
  statusBackupImported: 'Sauvegarde locale chargée.',
  statusBackupInvalid: 'Sauvegarde locale invalide.',
  privacyFootNote: 'Client-only · Aucun nom réel, aucun envoi serveur · La langue n’est pas incluse dans le lien.',
  calcTitle: 'Calculatrice',
  calcPlaceholder: 'p. ex. (48000 * 0,2) - (16800 * 0,57)',
  calcEvalLabel: 'Calculer',
  calcClearLabel: 'Effacer',
  calcFormulaToggle: 'Insérer la formule du résultat',
  calcError: 'Expression invalide ou division par 0.',
  directToChildToggle: 'Paiement direct à child_1 (p. ex. 18+ / ménage propre)',
  directToChildHint: 'Tous les parents concernés versent leur part directement à child_1 — la clé de garde est inactive dans ce mode.',
  directToChildSummary: 'Versement direct à child_1',
  directToChildTotalLabel: 'Montant total versé à child_1 (an)',
  childFlowBadge: 'Pension enfant',
  spousalSectionTitle: 'Pension entre ex-époux (optionnel)',
  spousalActiveBadge: 'Actif',
  spousalEnableToggle: 'Inclure une pension entre ex-époux comme poste séparé',
  spousalModeLabel: 'Mode de calcul',
  spousalModeManual: 'Montant annuel fixe',
  spousalModeDiffPct: 'Différence de revenus (%)',
  spousalManualAmountLabel: 'Montant annuel',
  spousalManualPayerLabel: 'Sens du paiement',
  spousalDiffPctLabel: 'Part de la différence nette après pension enfant (%)',
  spousalDisclaimerNote: 'Esquisse non contraignante — les règles varient fortement selon le pays.',
  spousalFlowTitle: 'Pension entre ex-époux (séparée)',
  spousalBaseA: 'Base après pension enfant (parent_a)',
  spousalBaseB: 'Base après pension enfant (parent_b)',
  netSummaryTitle: 'Total informatif (parent_a ↔ parent_b)',
  netSummaryNote: 'À titre purement informatif — pension enfant et pension entre ex-époux restent juridiquement distinctes.',
  btnAddChild: '+ Ajouter un enfant',
  btnRemoveChild: 'Retirer l’enfant',
  totalContributionPreview: 'Somme tous les enfants',
  perChildBreakdownTitle: 'Détail par enfant',
  betweenParentsSummaryTitle: 'Compensation entre parents (parent_a ↔ parent_b)',
  childCountBadge: 'Enfants',
  slotsTitle: 'Variantes',
  slotDefaultPrefix: 'Variante',
  slotLabelPlaceholder: 'Libellé (local, p. ex. Variante A)',
  slotLabelAria: 'Libellé local du scénario',
  btnDuplicateSlot: '+ Dupliquer',
  btnDeleteSlot: 'Supprimer la variante',
  btnCompareSlots: 'Comparer',
  compareTitle: 'Comparaison (Δ = Comparée − Active)',
  compareWithLabel: 'Avec :',
  compareMetric: 'Indicateur',
  compareOffsetLabel: 'Solde A↔B',
  slotsLocalOnlyHint: 'Les variantes et libellés restent strictement locaux (exclus du lien/QR).',
  btnAddParent: '+ Parent',
  btnRemoveParent: 'Retirer le parent',
  participatingParentsLabel: 'Parents participants (min. 2)',
  multiParentCareLabel: 'Parts de garde (total 100 %)',
  btnEqualSplit: 'Égalitaire',
  careShareSumLabel: 'Somme',
  interParentFlowTitle: 'Compensation',
  btnConvertToPercent: 'Convertir en %',
  ratioModeBadge: 'Ratio',
  btnUndo: 'Annuler',
  btnRedo: 'Rétablir',
  cashSummaryAllChildren: 'Solde (tous les enfants)',
  cashPaysPrefix: 'verse',
  cashReceivesPrefix: 'reçoit',
  breakdownTotalDemandMulti: 'Besoin total (toutes contributions)',
  breakdownInKindSuffix: 'garde incluse',
  sectionInputsBase: 'Saisies',
  ageModeBracket: 'Tranche d’âge',
  ageModeBirth: 'Date de naissance',
  birthYearLabel: 'Année',
  birthMonthLabel: 'Mois (opt.)',
  birthDayLabel: 'Jour (opt.)',
  birthOptionalNone: '–',
  birthDerivedAgeUnit: 'ans',
  birthMidYearSwitch: 'Changement en cours d’année',
  birthPrivacyHint: 'Remarque : la date de naissance est transmise dans le lien ; préférez la tranche d’âge ou l’année seule pour minimiser les données.',
  spousalTabLabel: 'Pension ex-époux',
  btnAddSpousalTab: '+ Pension ex-époux',
  btnRemoveSpousalTab: 'Retirer la pension ex-époux',
  spousalSelectSecondHint: 'Veuillez sélectionner un deuxième parent pour la pension entre ex-époux.',
  spousalChildDeductionLabel: 'Déduction pension enfant',
  spousalPostChildBaseLabel: 'Base après pension enfant',
  btnPromptLibrary: 'Modèles / Prompts',
  promptModalTitle: 'Bibliothèque de prompts IA',
  promptModalSubtitle: 'Prompts prêts à copier pour avis d’impôt, jugement ou calendrier — sortie JSON anonymisée.',
  promptPrivacyWarning: 'Important : masquez noms réels, adresses, numéros fiscaux/AVS et IBAN avant tout envoi vers un service IA externe !',
  promptTargetParentLabel: 'Parent cible',
  promptCopyBtn: 'Copier le prompt',
  promptCopiedBtn: 'Copié !',
  promptOpenImportBtn: 'Aller à l’import JSON',
  promptBadgePartial: 'Import partiel (partial: true)',
  promptBadgeFull: 'Import complet (v: 2)',
  statusPartialImported: 'Import partiel intégré dans la variante active.',
  importPartialHint: 'Accepte aussi les blocs Markdown (```json ... ```) et les imports partiels ("partial": true).',
  btnPrivacyLegal: 'Confidentialité & mentions légales',
  privacyModalTitle: 'Confidentialité, droit & sources officielles',
  privacyLinksHeading: 'Liens officiels (législation & organismes)',
  btnClearAllLocalData: 'Effacer toutes les données locales',
  statusAllLocalDataCleared: 'Toutes les données locales ont été effacées.',
  modelSelectLabel: 'Modèle de calcul',
  modelGenericOption: 'Générique – autres pays (generic_v1)',
  modelAtV1Option: 'Autriche (at_v1 · brouillon)',
  modelDeV1Option: 'Allemagne (de_v1 · brouillon)',
  modelChV1Option: 'Suisse (ch_v1 · brouillon)',
  modelLiV1Option: 'Liechtenstein (li_v1 · brouillon)',
  modelLuV1Option: 'Luxembourg (lu_v1 · brouillon)',
  modelBeV1Option: 'Belgique (be_v1 · brouillon)',
  modelItV1Option: 'Italie (it_v1 · brouillon)',
  modelFrV1Option: 'France (fr_v1 · brouillon)',
  modelNlV1Option: 'Pays-Bas (nl_v1 · brouillon)',
  modelIeV1Option: 'Irlande (ie_v1 · brouillon)',
  modelMtV1Option: 'Malte (mt_v1 · brouillon)',
  modelUkV1Option: 'Royaume-Uni (uk_v1 · brouillon)',
  modelUsV1Option: 'États-Unis (us_v1 · brouillon)',
  modelCaV1Option: 'Canada (ca_v1 · brouillon)',
  modelAuV1Option: 'Australie (au_v1 · brouillon)',
  nationalChildDetailsTitle: 'Détails optionnels (enfant)',
  childOwnIncomeLabel: 'Revenu propre de l’enfant / an',
  childcareCostLabel: 'Frais de garde externe / an',
  benefitRecipientLabel: 'Bénéficiaire des allocations',
  benefitRecipientDefault: 'Défaut (parent gardien)',
  benefitRecipientSplit: 'Partagé',
  employmentStatusLabel: 'Statut professionnel',
  employmentEmployed: 'Actif',
  employmentNotEmployed: 'Sans emploi',
  livingCostAnnualLabel: 'Logement & assurance maladie / an',
  otherChildObligationsLabel: 'Autres enfants hors scénario',
  autoObligationsLabel: 'Comptés depuis les onglets',
  autoObligationsHint: 'Les enfants et ex-époux des onglets ci-dessus sont comptés automatiquement.',
  obligationChildSingular: 'enfant',
  obligationChildPlural: 'enfants',
  obligationSpousalSingular: 'ex-époux',
  obligationSpousalPlural: 'ex-époux',
  warningsTitle: 'Remarques & avertissements',
  shortfallTitle: 'Déficit / Manko / Seuil vital',
  traceTitle: 'Étapes de calcul (Trace)',
  promptBadgePrivate: 'Local uniquement (Brut→Net)',
  btnOpenGrossNet: 'Brut→Net',
  grossNetTriggerTitle: 'Ouvrir la calculatrice privée Brut-Net pour ce parent (locale)',
  grossNetModalTitle: 'Calculatrice privée Brut-Net',
  grossNetModalSubtitle: 'Pour ce parent uniquement — optionnelle, locale et exclue du lien de partage.',
  grossNetPrivacyBanner: 'Privé et strictement local : jamais inclus dans #s=, QR-Code, JSON partagé ou backup standard.',
  grossNetDisclaimer: 'Esquisse non contraignante — valeur indicative, ne constitue ni un conseil fiscal ni juridique.',
  grossNetCountryLabel: 'Pays fiscal',
  grossNetYearLabel: 'Année',
  grossNetModeEmployed: 'Salarié',
  grossNetModeSelfEmployed: 'Indépendant',
  grossNetModeCombined: 'Combiné',
  grossNetEmployedGrossLabel: 'Brut annuel (salarié)',
  grossNetPaymentsLabel: 'Mensualités / an',
  grossNetMonthlyHintPrefix: 'équivaut à env.',
  grossNetProfitModeLabel: 'Détermination du bénéfice',
  grossNetProfitDirect: 'Directe',
  grossNetProfitRevExp: 'Recettes − dépenses',
  grossNetProfitThreeYear: 'Moyenne 3 ans',
  grossNetProfitAnnualLabel: 'Bénéfice annuel (avant impôts/cot.)',
  grossNetRevenueLabel: 'Recettes / an',
  grossNetExpensesLabel: 'Dépenses / an',
  grossNetYearProfitLabel: 'Année',
  grossNetReliefsTitle: 'Allègements fiscaux & ajustements',
  grossNetExtraDeductibleLabel: 'Autres déductions / an',
  grossNetExtraCreditLabel: 'Autres crédits d’impôt / an',
  grossNetCustomMaintAdjLabel: 'Ajustement pension (+/−) / an',
  grossNetCustomMaintAdjHint: 'p. ex. dettes professionnelles (−) ou revenus accessoires (+).',
  grossNetAtFaboModeLabel: 'Familienbonus Plus',
  grossNetAtFaboNone: 'Aucun',
  grossNetAtFaboHalf: 'Moitié (50 %)',
  grossNetAtFaboFull: 'Complet (100 %)',
  grossNetAtChildrenU18Label: 'Enfants < 18 ans',
  grossNetAtChildren18PlusLabel: 'Enfants 18+ ans',
  grossNetAtUhabChildrenLabel: 'Unterhaltsabsetzbetrag (enfants)',
  grossNetAtSingleParentLabel: 'AVAB / AEAB (monoparental)',
  grossNetAtPendlerpauschaleLabel: 'Pendlerpauschale / an',
  grossNetAtPendlereuroLabel: 'Pendlereuro / an',
  grossNetAtGrundfreibetragLabel: 'Appliquer l’abattement 15 % (§ 10 EStG)',
  grossNetAtCustomSvLabel: 'Cotisations sociales propres / an (optionnel)',
  grossNetDeTaxClassLabel: 'Classe fiscale (repère)',
  grossNetDeSingleParentChildrenLabel: 'Enfants au foyer (§ 24b)',
  grossNetDeChurchTaxLabel: 'Impôt ecclésiastique',
  grossNetDeKvZusatzLabel: 'Cotisation maladie add. (%)',
  grossNetDePvChildrenLabel: 'Enfants (assurance dépendance)',
  grossNetDeWorkExpensesModeLabel: 'Frais professionnels',
  grossNetDeWorkExpensesAuto: '5 % (50–150 €/mois)',
  grossNetDeWorkExpensesCustom: 'Montant personnalisé',
  grossNetDeWorkExpensesNone: 'Aucun',
  grossNetDeCustomWorkExpensesLabel: 'Frais professionnels propres / an',
  grossNetDeSelfVorsorgeLabel: 'Prévoyance / santé (indépendant) / an',
  grossNetChAgeBandLabel: 'Tranche d’âge LPP',
  grossNetChTaxRateOverrideLabel: 'Taux effectif d’imposition (%) (optionnel)',
  grossNetChTaxRatePlaceholder: 'Estimation',
  grossNetChPillar3aLabel: 'Pilier 3a / an',
  grossNetChChildDeductionLabel: 'Enfants (déduction fiscale)',
  grossNetChCustomBvgLabel: 'Cotisation LPP propre / an (optionnel)',
  grossNetActualNetTitle: 'Net versé (incl. bonus fiscaux)',
  grossNetMaintNetTitle: 'Net annuel retenu pour l’entretien',
  grossNetPerMonthSuffix: '/ mois',
  grossNetPerYearSuffix: '/ an',
  grossNetDeltaLabel: 'Écart entretien vs net versé',
  grossNetWaterfallTitle: 'Détail des étapes de calcul',
  grossNetStepGrossTotal: 'Brut / bénéfice total',
  grossNetStepSocialSecurity: 'Cotisations sociales / prévoyance',
  grossNetStepGrundfreibetrag: 'Abattement de base (15 %)',
  grossNetStepPendlerpauschale: 'Forfait trajet domicile-travail',
  grossNetStepEntlastungsbetrag: 'Allègement monoparental (§ 24b)',
  grossNetStepPillar3a: 'Pilier 3a',
  grossNetStepChildDeduction: 'Déduction enfant (estimation)',
  grossNetStepExtraDeductible: 'Autres déductions',
  grossNetStepTaxableBase: 'Base imposable',
  grossNetStepIncomeTax: 'Impôt sur le revenu',
  grossNetStepTaxCredits: 'Crédits d’impôt appliqués',
  grossNetStepFamilienbonusPlus: 'dont Familienbonus Plus',
  grossNetStepUnterhaltsabsetzbetrag: 'dont Unterhaltsabsetzbetrag',
  grossNetStepWorkExpenses: 'Frais professionnels',
  grossNetStepCustomMaintAdj: 'Ajustement personnalisé',
  grossNetBtnExportPrivate: 'Export privé (JSON)',
  grossNetBtnImportPrivate: 'Import privé',
  grossNetBtnDeletePrivate: 'Supprimer les données privées',
  grossNetBtnApplyMaintenance: 'Appliquer le net d’entretien',
  grossNetBtnApplyActual: 'Appliquer le net versé',
  grossNetImportFileLabel: 'Choisir un fichier JSON privé',
  grossNetImportPastePlaceholder: '{"kind":"sharesketch_gross_net_private","v":1,"localOnly":true,...}',
  grossNetImportSubmit: 'Valider & charger',
  grossNetStatusExported: 'JSON privé Brut-Net téléchargé (local uniquement).',
  grossNetStatusImported: 'JSON privé Brut-Net chargé avec succès.',
  grossNetStatusDeleted: 'Données privées supprimées pour ce parent.',
  grossNetStatusApplied: 'Revenu net annuel appliqué au scénario.',
  gnPrivacyOneLine: 'Local uniquement pour ce parent — exclu du lien, QR-Code et backup.',
  gnPositionsHeading: 'Postes de revenus',
  gnPositionsHint: 'Montant × nombre (p. ex. 14, 12, 6, 4,5 ou 1)',
  gnPositionTypeLabel: 'Type de poste',
  gnKindEmployed: 'Salarié',
  gnKindSelfEmployed: 'Indépendant',
  gnKindChildcare: 'Allocation parentale / garde',
  gnKindUnemployment: 'Chômage / indemnités',
  gnKindOtherTaxable: 'Autre (imposable)',
  gnKindOtherNet: 'Autre (net)',
  gnBasisGross: 'Brut',
  gnBasisNet: 'Net',
  gnBtnRemovePosition: 'Retirer le poste',
  gnAddPositionLabel: 'Ajouter :',
  gnQuickAddChildcare: 'Alloc. parentale',
  gnQuickAddUnemployment: 'Chômage',
  gnOverviewHeading: 'Synthèse (parts & contribution nette)',
  gnColPosition: 'Poste',
  gnColShare: 'Part',
  gnColNetYear: 'Net / an',
  gnColNetMonth: 'Net / mois',
  gnOverviewTotalLabel: 'Total (entretien)',
  gnActualNetInline: 'Net versé (comparaison)',
  gnBtnApplyNet: 'Appliquer le net',
  compareCurrencyMismatchPrefix: 'Devises différentes',
  compareCurrencyMismatchSuffix: '— les écarts ne sont pas compensés.',
  scenarioCurrencyLabel: 'Devise',
  countryLockedHint: 'Lié au modèle sélectionné en haut. Changez de modèle en haut pour modifier.',
  regionHintAt: 'Informatif uniquement (AT-1 à AT-9) — barèmes fédéraux.',
  regionHintDe: 'Gère localement certains repères (DE-SN dépendance, DE-BY/DE-BW église).',
  regionHintCh: 'Gère localement les allocations familiales et l’impôt indicatif (14 cantons : ZH, GE, ZG, VD, BS, BE, AG, LU, SG, TI, BL, VS, TG, FR).',
  regionHintLi: 'Informatif uniquement — allocations AHV-IV-FAK nationales.',
  regionHintLu: 'Informatif uniquement — allocations familiales CAE nationales.',
  regionHintBe: 'Avec BE-WLG ou BE-DG, applique localement l’allocation d’Ostbelgien (DG).',
  regionHintIt: 'Avec IT-BZ, ajoute localement le Landeskindergeld du Tyrol du Sud (+70 €/mois).',
  regionHintFr: 'Informatif uniquement — les allocations familiales CAF s’appliquent à l’échelle nationale.',
  regionHintNl: 'Informatif uniquement — la Kinderbijslag (SVB) s’applique à l’échelle nationale.',
  regionHintIe: 'Informatif uniquement — le Child Benefit (DSP) s’applique à l’échelle nationale.',
  regionHintMt: 'Informatif uniquement — la Children’s Allowance s’applique à l’échelle nationale.',
  regionHintGb: 'Informatif uniquement (GB-ENG/SCT/WLS/NIR) — barème CMS applicable au Royaume-Uni.',
  regionHintUs: 'Active localement les règles par État US (US-TX, US-NY, US-CA, US-FL, US-IL, US-WA).',
  regionHintCa: 'Code de province facultatif (CA-ON, CA-QC, CA-BC, CA-AB ; jamais partagé).',
  regionHintAu: 'Code d’État facultatif (AU-NSW, AU-VIC, AU-QLD, AU-WA ; jamais partagé).',
  regionHintGeneric: 'Code régional local optionnel (ISO-3166-2), jamais partagé.',
  midYearSwitchExplanation: 'Documente un déménagement en cours d’année (p. ex. AT → DE dès juillet) dans le scénario partagé.',
  gnFxRateLabel: 'Taux de change (1 CHF =)',
  gnConvertToScenarioLabel: 'Conversion vers la devise du scénario',
  gnBtnApplyConvertedLabel: 'Appliquer en {currency}',
  gnApproxCountryNotice: 'Note : pour {country}, le calculateur Brut→Net utilise actuellement l’approximation {engine} (ajustez via des positions nettes ou déductions si besoin).',
  currencySwitchWarnPrefix: 'Devise modifiée',
  currencySwitchWarnSuffix: 'Les montants existants n’ont pas été convertis automatiquement — veuillez vérifier.',
  gnBtnFetchEcbLatest: 'Cours BCE du jour',
  gnBtnFetchEcbYearAvg: 'Moy. BCE',
  gnFxLoading: 'Chargement…',
  gnFxQuoteLatestPrefix: 'Cours de référence BCE du',
  gnFxQuoteAvgPrefix: 'Moyenne annuelle BCE',
  gnFxOptInHint: 'Requête uniquement au clic (api.frankfurter.dev / BCE ; aucune donnée de revenu envoyée).',
  gnFxFetchErrorPrefix: 'Échec du chargement (saisie manuelle conservée) :',
  gnFieldAmountLabel: 'Montant',
  gnFieldMultiplierLabel: 'Nombre / an',
  carryOverNoticePrefix: 'Les taux indicatifs de',
  carryOverNoticeSuffix: 'ont été repris dans le modèle générique.',
  taxCreditRecipientLabel: 'Répartition Familienbonus Plus',
  taxCreditRecipientSplit: 'Partagé (50 / 50)',
  benefitsCardTitle: 'Mesures fiscales & allocations pour l’enfant',
  benefitsColMeasure: 'Mesure',
  benefitsColAnnual: 'Montant / an',
  benefitsColRecipient: 'Versé à',
  benefitsPayoutTotalsLabel: 'Total versé',
  benefitsPoolCheckbox: 'Calcul alternatif : pot commun enfant (allocations + % parents attribués à l’enfant)',
  benefitsPoolHint: 'Toutes les allocations et contributions parentales alimentent d’abord le budget enfant, puis sont réparties selon la garde.',
  benefitsPoolResultTitle: 'Résultat pot commun enfant (alternatif)',
  benefitsPoolFormulaLabel: 'Contributions parents + allocations = pot enfant',
  benefitLabelAtFbhKab: 'Familienbeihilfe + Kinderabsetzbetrag',
  benefitLabelAtSchulstart: 'Schulstartgeld (6–15 ans)',
  benefitLabelAtFabo: 'Familienbonus Plus',
  benefitLabelAtUhab: 'Unterhaltsabsetzbetrag',
  benefitLabelDeKindergeld: 'Kindergeld',
  benefitLabelChFamilienzulage: 'Allocation familiale (CH)',
  benefitLabelLiFamilienzulage: 'Allocation familiale (AHV-IV-FAK)',
  benefitLabelLuAllocation: 'Allocation familiale (CAE)',
  benefitLabelBeKindergeld: 'Allocations familiales / Kindergeld',
  benefitLabelItAssegnoUnico: 'Assegno Unico Universale (INPS)',
  benefitLabelItBzLandeskindergeld: 'Landeskindergeld Tyrol du Sud (IT-BZ)',
  benefitLabelFrCaf: 'Allocations familiales (CAF, dès 2 enfants)',
  benefitLabelNlKinderbijslag: 'Kinderbijslag (SVB)',
  benefitLabelIeChildBenefit: 'Child Benefit (DSP)',
  benefitLabelMtAllowance: 'Children’s Allowance (MT)',
  benefitLabelUkChildBenefit: 'Child Benefit (HMRC)',
  benefitLabelUsCtc: 'Child Tax Credit (IRS)',
  benefitLabelCaCcb: 'Allocation canadienne pour enfants (ARC)',
  benefitLabelAuFtb: 'Family Tax Benefit Part A (AU)',
  btnPrintPdf: 'Imprimer / PDF',
  printSheetTitle: 'ShareSketch — Synthèse du scénario (non contraignante)',
  printGeneratedOn: 'Généré le',
  printParentsHeading: 'Parents & revenus',
  printChildrenHeading: 'Enfants & garde',
  printResultsHeading: 'Compensation & flux financiers',
  printColAge: 'Âge / naissance',
  printColCare: 'Garde',
  printPrivateExcludedNote: 'Remarque : les données privées Brut-Net sont exclues de cette impression par confidentialité.',
  printQrCaption: 'Scanner le scénario',
  printQrTooLongNote: 'QR ignoré (> 2500 caractères — utiliser l’export JSON)',
  chBreakdownTitle: 'Ventilation CH (Barunterhalt vs Betreuungsunterhalt)',
  chColBarunterhalt: 'Barunterhalt (direct)',
  chColBetreuungsunterhalt: 'Betreuungsunterhalt (prise en charge)',
  chColSurplus: 'Part d’excédent',
  chMankoShortfallPrefix: 'Déficit Manko',
  spousalNationalModeLabel: 'Modèle national (esquisse)',
  spousalSketchAt33: 'Esquisse AT : 33 % (revenu unique)',
  spousalSketchAt40: 'Esquisse AT : 40 % combiné − revenu propre',
  spousalSketchDe45: 'Esquisse DE : 45 % de l’écart (9/20, actif)',
  spousalSketchDe50: 'Esquisse DE : 50 % de l’écart (sans emploi)',
  spousalSketchChTwoStage: 'Esquisse CH : deux étapes (minimum vital + excédent 50/50)',
  spousalSketchLi33: 'Esquisse LI : 33 % (revenu unique)',
  spousalSketchLi40: 'Esquisse LI : 40 % combiné − revenu propre',
  spousalSketchLu33: 'Esquisse LU : 33 % de l’écart après pension enfant',
  spousalSketchBe33: 'Esquisse BE : 33 % de l’écart (max. 1/3 net, Art. 301 CC)',
  spousalSketchIt30: 'Esquisse IT : 30 % de l’écart après pension enfant',
  spousalSketchFr30: 'Esquisse FR : 30 % de l’écart après pension enfant',
  spousalSketchNl30: 'Esquisse NL : 30 % de l’écart (partneralimentatie)',
  spousalSketchIe30: 'Esquisse IE : 30 % de l’écart après pension enfant',
  spousalSketchMt30: 'Esquisse MT : 30 % de l’écart après pension enfant',
  spousalSketchUk30: 'Esquisse UK : 30 % de l’écart après pension enfant',
  spousalSketchUs30: 'Esquisse US : 30 % de l’écart (alimony)',
  spousalSketchCa30: 'Esquisse CA : 30 % de l’écart (SSAG)',
  spousalSketchAu30: 'Esquisse AU : 30 % de l’écart (spousal maintenance)',
  spousalNationalSwitchManualHint: 'Passez sur « Montant annuel fixe » ci-dessus pour saisir une valeur libre.',
  spousalDiffPresetsLabel: 'Repères :',
  childSpecialNeedsLabel: 'Frais extraordinaires / an (optionnel, séparé)',
  specialNeedsCardTitle: 'Frais extraordinaires (proportionnel aux revenus, séparé)',
  specialNeedsCardHint: 'p. ex. crèche, orthodontie, lunettes ou sorties scolaires — répartis au prorata des revenus, hors pension courante.',
  specialNeedsColTotal: 'Montant / an',
  specialNeedsColSplit: 'Répartition',
  specialNeedsTotalsLabel: 'Total par parent',
  skipToMainLabel: 'Aller au contenu principal',
  themeToggleLabel: 'Changer de thème',
  themeLight: 'Clair',
  themeDark: 'Sombre',
  expandLabel: 'afficher',
  collapseLabel: 'réduire',
  deltaPositivePrefix: 'Positif',
  deltaNegativePrefix: 'Négatif',
  exportScopeLabel: 'Périmètre d’export',
  exportScopeAll: 'Tout (scénario complet)',
  exportScopeGroupChildren: 'Un seul enfant',
  exportScopeGroupParents: 'Focus parent',
  exportScopeChildPrefix: 'Uniquement',
  exportScopeParentPrefix: 'Focus',
  exportScopeIncludedPrefix: 'Inclut :',
  exportScopeExcludedPrefix: 'Exclu :',
  exportScopeRenumberHint: 'Les identifiants sont renumérotés de manière anonyme (aucune donnée de tiers).',
  exportScopeObligationsHint: 'Les enfants exclus sont comptés anonymement comme obligations supplémentaires.',
  exportScopeQrBadge: 'Extrait filtré',
  exampleSelectPlaceholder: 'Charger un exemple…',
  exampleResidenz: 'Garde principale (1 enfant)',
  exampleWechselmodell: 'Garde alternée 50/50 (2 enfants)',
  examplePatchwork: 'Famille recomposée (3 parents, 2 enfants)',
  statusExampleLoaded: 'Exemple chargé (annulable).',
  grossNetUsHohLabel: 'Statut Head of Household (US)',
  grossNetFrChildPartsLabel: 'Quotient familial — parts enfants (0–6)',
  modelEsV1Option: 'Espagne (es_v1 · brouillon)',
  modelNzV1Option: 'Nouvelle-Zélande (nz_v1 · brouillon)',
  modelDkV1Option: 'Danemark (dk_v1 · brouillon)',
  modelSeV1Option: 'Suède (se_v1 · brouillon)',
  modelNoV1Option: 'Norvège (no_v1 · brouillon)',
  modelFiV1Option: 'Finlande (fi_v1 · brouillon)',
  modelIsV1Option: 'Islande (is_v1 · brouillon)',
  benefitLabelEsInfancia: 'Complemento de Ayuda para la Infancia (ES)',
  benefitLabelNzFtc: 'Family Tax Credit (IRD NZ)',
  benefitLabelDkYdelse: 'Børne- og ungeydelse (DK)',
  benefitLabelSeBarnbidrag: 'Barnbidrag (SE)',
  benefitLabelNoBarnetrygd: 'Barnetrygd (NO)',
  benefitLabelFiLapsilisa: 'Lapsilisä (FI)',
  benefitLabelIsBarnabatur: 'Barnabætur (IS)',
  spousalSketchEs30: 'Esquisse ES: 30 % (pensión compensatoria)',
  spousalSketchNz30: 'Esquisse NZ: 30 % (spousal maintenance)',
  spousalSketchDk30: 'Esquisse DK: 30 % (ægtefællebidrag)',
  spousalSketchSe30: 'Esquisse SE: 30 % (underhåll till make)',
  spousalSketchNo30: 'Esquisse NO: 30 % (ektefellebidrag)',
  spousalSketchFi30: 'Esquisse FI: 30 % (puolison elatusapu)',
  spousalSketchIs30: 'Esquisse IS: 30 % (makalífeyrir)',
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
  ageTransitionTitle: 'Prochain palier d’âge',
  ageTransitionAgeSuffix: 'ans',
  ageTransitionFromPrefix: 'dès',
  countryHintPrefix: "Pays détecté (local) :",
  countryHintSwitchButton: "Passer à {model}",
  countryHintRecommendedGroup: "Recommandé (local)",
  incomeInputModeLabel: "Saisie",
  incomeInputAnnual: "An",
  incomeInputMonthly: "Mois",
  netMonthlyLabel: "Revenu net / mois",
  modelGroupDach: "DACH & Liechtenstein",
  modelGroupEurope: "Europe",
  modelGroupGlobal: "International",
  emptyStartHint: "Aucun revenu saisi — entrez vos valeurs à gauche ou testez un exemple non contraignant :",
  statusResetWithUndo: "Brouillon réinitialisé.",
  shareFallbackLabel: "Copier le lien manuellement :",
  btnNativeShare: "Partager…",
  nativeShareText: "ShareSketch — esquisse anonymisée (non contraignante)",
  statusPresetSlotsFull: "Les 10 brouillons locaux sont pleins — supprimez-en un pour ouvrir un nouveau formulaire vide.",
  tableSourceLinkLabel: "Inspecter la table de calcul sur GitHub",
  statusUpdatedInOtherTab: "Les brouillons ont été mis à jour dans un autre onglet.",
  btnReloadStore: "Recharger",
};

const LEGAL_FR: LegalCatalog = {
    nonBindingDisclaimer:
      'Ébauche de scénario (sans engagement) — ne constitue pas un conseil juridique ni un calcul officiel ou judiciaire.',
    modelScopeNote:
      'Le modèle generic_v1 sert uniquement à tester les proportions et l’ergonomie ; les écarts liés aux différences de revenus, à la prise en charge en nature, aux prestations publiques ou au droit national ne sont pas modélisés dans generic_v1.',
    legalScopeNote:
      'ShareSketch ne fournit aucun conseil juridique ou fiscal (RDG DE / RAO AT / BGFA CH). Toutes les valeurs, notes et liens sont fournis à titre indicatif, sans garantie.',
    privacyTitle: 'Confidentialité & limites techniques (RGPD / nLPD)',
    privacyClientOnly:
      'Tous les calculs et brouillons restent localement dans votre navigateur (IndexedDB / mémoire vive). Aucun cookie, aucun suivi, aucune analyse, aucun script externe à l’exécution.',
    privacyHostingNote:
      'Lors du chargement de la page statique via GitHub Pages, l’hébergeur traite des journaux serveur techniques usuels (p. ex. adresse IP, horodatage). La politique de référent est fixée à no-referrer.',
    privacyFragmentCaveat:
      'Les liens partagés utilisent le fragment d’URL (#s=...), qui n’est pas transmis au serveur. Toutefois, ils restent dans l’historique du navigateur, les messageries, les e-mails et les captures d’écran et ne peuvent pas être révoqués.',
    privacyBirthDateNote:
      'Pour une minimisation maximale des données, privilégiez la tranche d’âge ou l’année de naissance seule (YYYY). Le mois/jour (YYYY-MM / YYYY-MM-DD) sont inclus dans les liens partagés.',
    privacyLlmRedaction:
      'ShareSketch ne téléverse jamais vos documents. Si vous utilisez les modèles de prompts avec un service d’IA externe, masquez impérativement les noms, adresses, numéros fiscaux/sécurité sociale et IBAN avant l’envoi.',
    privacyFxNote:
      'Récupération optionnelle des taux de change : ce n’est qu’après un clic explicite sur « Charger le taux BCE du jour » que le navigateur interroge api.frankfurter.dev (adresse IP transmise sans référent ; aucune donnée de revenu ou de scénario). Sans clic, aucune requête externe n’est émise.',
    jurisdictions: {
      generic: {
        label: 'Modèle générique',
        originalTerm: 'generic_v1',
        note: 'Modèle proportionnel neutre sans règles juridiques nationales.',
        officialLinks: [],
      },
      AT: {
        label: 'Autriche (ABGB / méthode des pourcentages)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Ébauche AT sans engagement (méthode des pourcentages, Regelbedarf, Luxusgrenze, pas de déduction des allocations familiales).',
        officialLinks: [
          {
            label: 'RIS : ABGB § 231',
            url: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=231',
          },
          {
            label: 'RIS : Ehegesetz',
            url: 'https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001871',
          },
          {
            label: 'oesterreich.gv.at : Pension alimentaire',
            url: 'https://www.oesterreich.gv.at/themen/familie_und_partnerschaft/scheidung/Seite.100020.html',
          },
        ],
      },
      DE: {
        label: 'Allemagne (Barème de Düsseldorf)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Ébauche DE sans engagement (Düsseldorfer Tabelle, Kindergeld, Selbstbehalt / Mangelfall).',
        officialLinks: [
          {
            label: 'BMJ : BGB § 1601',
            url: 'https://www.gesetze-im-internet.de/bgb/__1601.html',
          },
          {
            label: 'BMJ : BGB § 1612b (Kindergeld)',
            url: 'https://www.gesetze-im-internet.de/bgb/__1612b.html',
          },
          {
            label: 'OLG Düsseldorf : Düsseldorfer Tabelle',
            url: 'https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/',
          },
        ],
      },
      CH: {
        label: 'Suisse (méthode en deux étapes)',
        originalTerm: 'Entretien de l’enfant (convenable / prise en charge)',
        note: 'Ébauche CH sans engagement (ATF 147 III 265, allocations familiales, protection contre le manco).',
        officialLinks: [
          {
            label: 'Fedlex : Code civil (RS 210)',
            url: 'https://www.fedlex.admin.ch/eli/cc/24/233_245_233/fr',
          },
          {
            label: 'Fedlex : LAFam (RS 836.2)',
            url: 'https://www.fedlex.admin.ch/eli/cc/2008/756/fr',
          },
          {
            label: 'OFAS : Allocations familiales',
            url: 'https://www.bsv.admin.ch/bsv/fr/home/assurances-sociales/famz.html',
          },
        ],
      },
      LI: {
        label: 'Liechtenstein (ABGB FL / méthode des pourcentages)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt (FL)',
        note: 'Ébauche LI sans engagement (§ 140 ABGB FL, méthode des pourcentages, Luxusgrenze, allocations familiales AHV-IV-FAK).',
        officialLinks: [
          {
            label: 'gesetze.li : ABGB FL',
            url: 'https://www.gesetze.li/konso/1003.001',
          },
          {
            label: 'gesetze.li : EheG FL',
            url: 'https://www.gesetze.li/konso/1974.020',
          },
          {
            label: 'AHV-IV-FAK : Allocations familiales',
            url: 'https://www.ahv.li/fak/familienzulagen',
          },
        ],
      },
      LU: {
        label: 'Luxembourg (Code civil LU)',
        originalTerm: 'Pension alimentaire (LU)',
        note: 'Ébauche LU sans engagement (proportionnelle aux besoins et aux ressources, sans barème légal, allocation familiale CAE).',
        officialLinks: [
          {
            label: 'Legilux : Code civil LU',
            url: 'https://legilux.public.lu/eli/etat/leg/code/civil',
          },
          {
            label: 'guichet.public.lu : Pension alimentaire',
            url: 'https://guichet.public.lu/fr/citoyens/famille/separation-divorce/divorce/pension-alimentaire.html',
          },
          {
            label: 'CAE : Allocation familiale',
            url: 'https://cae.public.lu/fr/allocations/allocation-familiale.html',
          },
        ],
      },
      BE: {
        label: 'Belgique (Code civil BE / méthode Renard)',
        originalTerm: 'Contribution alimentaire (Art. 203 CC)',
        note: 'Ébauche BE sans engagement (orientation proportionnelle méthode Renard, allocation locale Communauté germanophone pour BE-WLG/BE-DG).',
        officialLinks: [
          {
            label: 'eJustice : Code civil (Art. 203)',
            url: 'https://www.ejustice.just.fgov.be/',
          },
          {
            label: 'Ostbelgien : Kindergeld (DG)',
            url: 'https://ostbelgienfamilie.be/',
          },
          {
            label: 'Famiwal : Allocations familiales',
            url: 'https://www.famiwal.be/',
          },
        ],
      },
      IT: {
        label: 'Italie (Codice Civile / Tyrol du Sud IT-BZ)',
        originalTerm: 'Assegno di mantenimento (Art. 337-ter CC)',
        note: 'Ébauche IT sans engagement (sans barème légal, Assegno Unico INPS & allocation régionale locale IT-BZ).',
        officialLinks: [
          {
            label: 'Normattiva : Codice Civile',
            url: 'https://www.normattiva.it/',
          },
          {
            label: 'INPS : Assegno Unico',
            url: 'https://www.inps.it/',
          },
          {
            label: 'Province de Bolzano : Landeskindergeld',
            url: 'https://familia.provincia.bz.it/',
          },
        ],
      },
      FR: {
        label: 'France (Code civil / Table de référence)',
        originalTerm: 'Pension alimentaire (Art. 371-2 Code civil)',
        note: 'Ébauche FR sans engagement (Table de référence Ministère de la Justice, RSA socle, CAF dès 2 enfants).',
        officialLinks: [
          { label: 'Légifrance : Code civil', url: 'https://www.legifrance.gouv.fr/' },
          { label: 'service-public.fr : Pension alimentaire', url: 'https://www.service-public.fr/particuliers/vosdroits/F991' },
          { label: 'CAF : Allocations familiales', url: 'https://www.caf.fr/' },
        ],
      },
      NL: {
        label: 'Pays-Bas (Tremanormen / Burgerlijk Wetboek)',
        originalTerm: 'Kinderalimentatie (Tremanormen)',
        note: 'Ébauche NL sans engagement (behoefte, draagkracht, zorgkorting, SVB Kinderbijslag).',
        officialLinks: [
          { label: 'wetten.overheid.nl : BW Boek 1', url: 'https://wetten.overheid.nl/' },
          { label: 'rechtspraak.nl : Tremanormen', url: 'https://www.rechtspraak.nl/' },
          { label: 'SVB : Kinderbijslag', url: 'https://www.svb.nl/' },
        ],
      },
      IE: {
        label: 'Irlande (Family Law / Maintenance)',
        originalTerm: 'Child maintenance (IE)',
        note: 'Ébauche IE sans engagement (sans barème légal, proportionnelle, DSP Child Benefit).',
        officialLinks: [
          { label: 'Irish Statute Book', url: 'https://www.irishstatutebook.ie/' },
          { label: 'Citizens Information : Maintenance', url: 'https://www.citizensinformation.ie/en/birth-family-relationships/separation-and-divorce/maintenance-orders-and-agreements/' },
          { label: 'gov.ie : Child Benefit', url: 'https://www.gov.ie/en/service/f14140-child-benefit/' },
        ],
      },
      MT: {
        label: 'Malte (Civil Code MT / Maintenance)',
        originalTerm: 'Maintenance (Civil Code MT)',
        note: 'Ébauche MT sans engagement (sans barème légal, proportionnelle, Children’s Allowance).',
        officialLinks: [
          { label: 'Legislation Malta', url: 'https://legislation.mt/' },
          { label: 'Social Security MT', url: 'https://socialsecurity.gov.mt/' },
          { label: 'servizz.gov.mt', url: 'https://www.servizz.gov.mt/' },
        ],
      },
      GB: {
        label: 'Royaume-Uni (CMS / Child Maintenance)',
        originalTerm: 'Child Maintenance Service (CMS)',
        note: 'Ébauche UK sans engagement (CMS Basic / Basic Plus / Flat-rate, plafond £156 000/an, HMRC Child Benefit).',
        officialLinks: [
          { label: 'legislation.gov.uk', url: 'https://www.legislation.gov.uk/' },
          { label: 'GOV.UK : Child maintenance', url: 'https://www.gov.uk/calculate-child-maintenance' },
          { label: 'GOV.UK : Child Benefit', url: 'https://www.gov.uk/child-benefit' },
        ],
      },
      US: {
        label: 'États-Unis (Income Shares / droit des États)',
        originalTerm: 'Child Support Guidelines (US)',
        note: 'Ébauche US sans engagement (droit des États ; défaut Income Shares ; local US-TX/NY/CA/FL/IL/WA ; IRS Child Tax Credit).',
        officialLinks: [
          { label: 'ACF : Child Support', url: 'https://www.acf.hhs.gov/css' },
          { label: 'usa.gov : Child support', url: 'https://www.usa.gov/child-support' },
          { label: 'IRS : Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
        ],
      },
      CA: {
        label: 'Canada (Lignes directrices fédérales)',
        originalTerm: 'Federal Child Support Guidelines (CA)',
        note: 'Ébauche CA sans engagement (seuil CAD 14 400/an, compensation art. 9 dès 40 %, frais art. 7, ACE/CCB).',
        officialLinks: [
          { label: 'Justice Laws : Federal Guidelines', url: 'https://laws-lois.justice.gc.ca/' },
          { label: 'justice.gc.ca : Pension alimentaire', url: 'https://www.justice.gc.ca/eng/fl-df/child-enfant/' },
          { label: 'ARC : Allocation canadienne pour enfants', url: 'https://www.canada.ca/en/revenue-agency/services/child-family-benefits/canada-child-benefit-overview.html' },
        ],
      },
      AU: {
        label: 'Australie (Services Australia 8-Step Formula)',
        originalTerm: 'Child Support Assessment (AU)',
        note: 'Ébauche AU sans engagement (formule en 8 étapes, self-support amount, courbe care-% → cost-%, FTB Part A).',
        officialLinks: [
          { label: 'Federal Register of Legislation', url: 'https://www.legislation.gov.au/' },
          { label: 'Services Australia : Child support', url: 'https://www.servicesaustralia.gov.au/child-support' },
          { label: 'Services Australia : FTB Part A', url: 'https://www.servicesaustralia.gov.au/family-tax-benefit' },
        ],
      },
      ES: { label: 'Spain (CGPJ Tablas orientadoras)', originalTerm: 'Tablas orientadoras CGPJ (ES)', note: 'Non-binding ES orientation (mínimo vital, IMV Complemento Infancia).', officialLinks: [{ label: 'BOE (ES)', url: 'https://www.boe.es/' }, { label: 'CGPJ: Tablas', url: 'https://www.poderjudicial.es/' }, { label: 'Seguridad Social', url: 'https://www.seg-social.es/' }] },
      NZ: { label: 'New Zealand (IRD Child Support Formula)', originalTerm: 'IRD Child Support Formula (NZ)', note: 'Non-binding NZ orientation (living allowance, Family Tax Credit).', officialLinks: [{ label: 'NZ Legislation', url: 'https://www.legislation.govt.nz/' }, { label: 'IRD: Child support', url: 'https://www.ird.govt.nz/child-support' }, { label: 'Work and Income', url: 'https://www.workandincome.govt.nz/' }] },
      DK: { label: 'Denmark (Familieretshuset)', originalTerm: 'Normalbidrag / Børnebidrag (DK)', note: 'Non-binding DK orientation (Normalbidrag, Børne- og ungeydelse).', officialLinks: [{ label: 'Retsinformation', url: 'https://www.retsinformation.dk/' }, { label: 'Familieretshuset', url: 'https://familieretshuset.dk/' }, { label: 'borger.dk', url: 'https://www.borger.dk/' }] },
      SE: { label: 'Sweden (Försäkringskassan)', originalTerm: 'Underhållsbidrag (SE)', note: 'Non-binding SE orientation (schablonbelopp, förbehållsbelopp, barnbidrag).', officialLinks: [{ label: 'Riksdagen', url: 'https://www.riksdagen.se/' }, { label: 'Försäkringskassan', url: 'https://www.forsakringskassan.se/' }, { label: 'Domstol.se', url: 'https://www.domstol.se/' }] },
      NO: { label: 'Norway (NAV Kostnadsmodellen)', originalTerm: 'Kostnadsmodellen (NO)', note: 'Non-binding NO orientation (bidragsevne floor, barnetrygd).', officialLinks: [{ label: 'Lovdata', url: 'https://lovdata.no/' }, { label: 'NAV: Barnebidrag', url: 'https://www.nav.no/barnebidrag' }] },
      FI: { label: 'Finland (Elatusapu guidelines)', originalTerm: 'Elatusapu (FI)', note: 'Non-binding FI orientation (elatuskyky reserve, Kela lapsilisä).', officialLinks: [{ label: 'Finlex', url: 'https://www.finlex.fi/' }, { label: 'Oikeusministeriö', url: 'https://oikeusministerio.fi/' }, { label: 'Kela: Lapsilisä', url: 'https://www.kela.fi/lapsilisa' }] },
      IS: { label: 'Iceland (Meðlag / Sýslumaður)', originalTerm: 'Meðlag (IS)', note: 'Non-binding IS orientation (base meðlag + aukið meðlag, barnabætur).', officialLinks: [{ label: 'Alþingi', url: 'https://www.althingi.is/' }, { label: 'Ísland.is', url: 'https://island.is/' }, { label: 'Tryggingastofnun', url: 'https://www.tr.is/' }] },
      HR: { label: 'Croatia (Obiteljski zakon)', originalTerm: 'Obiteljski zakon (HR)', note: 'Non-binding HR orientation (17%/20%/22% of avg net wage, doplatak za djecu).', officialLinks: [{ label: 'Zakon.hr', url: 'https://www.zakon.hr/' }, { label: 'MROSP', url: 'https://mrosp.gov.hr/' }, { label: 'HZMO', url: 'https://www.mirovinsko.hr/' }] },
      BA: { label: 'Bosnia & Herzegovina (Porodični zakon)', originalTerm: 'Porodični zakon (BA)', note: 'Non-binding BA orientation (FBiH/RS/Brčko: 17%/20%/23%, 50% cap).', officialLinks: [{ label: 'FBiH Government', url: 'https://fbihvlada.gov.ba/' }, { label: 'RS Assembly', url: 'https://www.narodnaskupstinars.net/' }, { label: 'FMRSP', url: 'https://fmrsp.gov.ba/' }] },
      RS: { label: 'Serbia (Porodični zakon Art. 162)', originalTerm: 'Porodični zakon (RS)', note: 'Non-binding RS orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Paragraf.rs', url: 'https://www.paragraf.rs/' }, { label: 'MinRZS', url: 'https://www.minrzs.gov.rs/' }, { label: 'eUprava', url: 'https://euprava.gov.rs/' }] },
      ME: { label: 'Montenegro (Porodični zakon CG Art. 265)', originalTerm: 'Porodični zakon CG (ME)', note: 'Non-binding ME orientation (15–50% range, 50% cap).', officialLinks: [{ label: 'Skupština CG', url: 'https://www.skupstina.me/' }, { label: 'Gov.me', url: 'https://www.gov.me/' }] },
      SI: { label: 'Slovenia (Družinski zakonik)', originalTerm: 'Družinski zakonik (SI)', note: 'Non-binding SI proportional needs-and-resources orientation.', officialLinks: [{ label: 'PISRS', url: 'https://www.pisrs.si/' }, { label: 'Gov.si', url: 'https://www.gov.si/' }] },
    },
};

export const BUNDLE_FR: LocaleBundle = {
  ui: UI_FR,
  legal: LEGAL_FR,
  formatWarning: (warning, ctx) => {
    const eu = formatEuWarningGroup1(warning, ctx, "frais exceptionnels séparés");
    if (eu !== null) return eu;
    const { str, child, parent, fmtParentList } = ctx;
  switch (warning.code) {
    case 'generic_non_binding':
      return 'Modèle proportionnel générique sans engagement (generic_v1).';
    case 'at_stub_placeholder':
      return 'Espace réservé AT sans engagement ; aucune règle autrichienne n’est encore active.';
    case 'local_region_not_exported':
      return str('region')
        ? `La région ${str('region')} reste strictement locale et n’est pas exportée dans les liens partagés.`
        : 'La région locale est stockée localement et exclue des liens partagés.';
    case 'table_year_fallback':
      return `Aucun barème disponible pour ${str('year')} ; utilisation de ${str('tableYear')} par défaut.`;
    case 'age_bracket_coarse_mapping':
      return child
        ? `${child} : tranche d’âge rattachée approximativement au palier ${str('tier')} — saisissez la date de naissance pour plus de précision.`
        : warning.message;
    case 'age_tier_mid_year_transition':
      return child
        ? `${child} : changement de tranche d’âge au mois ${str('month')}/${str('year')} (pondéré au prorata mensuel).`
        : warning.message;
    case 'multi_parent_national_fallback':
      return child ? `${child} : à partir de 3 parents, compensation proportionnelle.` : warning.message;
    case 'at_existenzminimum_warning':
      return parent
        ? `${parent} : le revenu restant après pension alimentaire passe sous le seuil indicatif AT Existenzminimum (${str('floorMonthly')} €/mois).`
        : warning.message;
    case 'at_familienbonus_plus_info':
      return `Note fiscale (neutre selon l’OGH) : le Familienbonus Plus jusqu’à ${str('total')} €/an (${str('half')} €/an chacun en 50/50 via L 1k) ne modifie pas la pension. Unterhaltsabsetzbetrag : ${str('uab1')} / ${str('uab2')} / ${str('uab3')} €/mois.`;
    case 'at_anspannung_info':
      return str('triggered') === '1'
        ? `Note revenu imputé (${fmtParentList(str('parentIds'))}) : en cas de revenu nul ou anormalement bas sans motif valable, le droit autrichien (§ 231 ABGB) peut imputer un revenu fictif.`
        : 'Note revenu imputé (Anspannungsgrundsatz, § 231 ABGB) : un revenu fictif peut être retenu en cas de baisse volontaire (non simulé automatiquement).';
    case 'at_sonderbedarf_info':
      return 'Note besoins extraordinaires (Sonderbedarf) : les frais exceptionnels (orthodontie, lunettes, soutien scolaire) se partagent séparément.';
    case 'at_adult_self_support_info':
      return 'Note majorité (18+) : l’entretien se poursuit jusqu’à l’autonomie financière ; les revenus propres ou bourses peuvent réduire la contribution.';
    case 'de_above_table_cap':
      return child
        ? `${child} : le revenu dépasse le groupe 15 de la Düsseldorfer Tabelle (plafonné au groupe 15).`
        : warning.message;
    case 'de_bedarfskontrollbetrag_stepdown':
      return child
        ? `${child} : Bedarfskontrollbetrag appliqué — rétrogradation du groupe ${str('fromGroup')} au groupe ${str('toGroup')}.`
        : warning.message;
    case 'de_mangelfall_scaling':
      return parent
        ? `${parent} : insuffisance de ressources (Mangelfall) — montants réduits à ${str('pct')} % pour préserver le Selbstbehalt (${str('sbMonthly')} €/mois).`
        : warning.message;
    case 'de_spousal_selbstbehalt_info':
      return `L’ébauche de pension entre ex-époux atteint le Selbstbehalt (${str('sbMonthly')} €/mois).`;
    case 'de_anspannung_info':
      return str('triggered') === '1'
        ? `Note obligation de travail (${fmtParentList(str('parentIds'))}) : obligation renforcée envers les enfants mineurs (§ 1603(2) BGB) — revenu fictif possible.`
        : 'Note obligation de travail (§ 1603(2) BGB) : une capacité de gain raisonnable peut être imputée (non simulée automatiquement).';
    case 'de_sonderbedarf_info':
      return 'Note besoins supplémentaires/exceptionnels : les frais réguliers (crèche) et exceptionnels (orthodontie, voyages) se répartissent à part.';
    case 'ch_default_living_costs_used':
      return `Estimation indicative des frais de logement/assurance maladie utilisée (${str('defaultMonthly')} CHF/mois par adulte). Saisissez les coûts réels pour affiner.`;
    case 'ch_high_surplus_info':
      return child
        ? `${child} : l’excédent de l’enfant dépasse ${str('threshold')} CHF/mois (vérifier la part d’épargne / le plafond).`
        : warning.message;
    case 'ch_manko_detected':
      return child
        ? `${child} : manco — minimum vital protégé (déficit direct ${str('barShortfall')} CHF/mois, prise en charge ${str('betreuungShortfall')} CHF/mois).`
        : warning.message;
    case 'ch_cantonal_allowance_local':
      return `Allocations familiales cantonales (${str('region')}) appliquées localement ; les liens partagés sans région utilisent le minimum fédéral.`;
    case 'ch_anspannung_schulstufen_info':
      return str('triggered') === '1'
        ? `Note revenu hypothétique (modèle des paliers scolaires, plus jeune enfant ~${str('youngestAge')} ans → ${str('expectedPct')} % d’activité) : un revenu hypothétique peut être examiné en cas de manco.`
        : `Note revenu hypothétique (modèle des paliers scolaires, plus jeune enfant ~${str('youngestAge')} ans → ${str('expectedPct')} % d’activité) : non simulé automatiquement.`;
    case 'ch_sonderbedarf_info':
      return 'Note frais extraordinaires (art. 286 al. 3 CC) : les dépenses imprévues majeures (p. ex. orthodontie) se partagent séparément.';
    case 'at_fabo_maintenance_neutral':
      return 'Le Familienbonus Plus augmente uniquement le salaire net perçu et reste exclu du net servant au calcul alimentaire (OGH).';
    case 'at_combined_sv_differenz':
      return 'En cas de cumul ASVG+SVS, une cotisation différentielle plafonnée au HBGL peut s’appliquer ; ajustez les cotisations sociales si besoin.';
    case 'benefit_progression_hint':
      return 'Les indemnités de remplacement combinées à un revenu imposable peuvent déclencher une réserve de progressivité.';
    case 'de_tax_class_orientation':
      return `La classe fiscale ${str('taxClass')} est purement indicative ; seule l’imposition annuelle fait foi.`;
    case 'ch_tax_estimate_hint':
      return `Taux d’imposition effectif indicatif utilisé (${str('ratePct')} %). Saisissez votre taux communal pour affiner.`;
    case 'gross_net_fx_applied': {
      const curs = str('currencies');
      return curs && curs !== 'CHF'
        ? `Des devises mixtes (${curs}) ont été converties en ${str('currency')}.`
        : `Des devises mixtes ont été converties en ${str('currency')} au taux 1 CHF = ${str('fxRate')} EUR.`;
    }
    case 'at_spousal_sketch_info':
      return 'Ébauche pension entre époux (AT) : 33 % (revenu unique) ou 40 % du total moins revenu propre (sans faute ni facteurs particuliers).';
    case 'de_spousal_sketch_info':
      return 'Ébauche pension entre époux (DE) : 45 % (actif, 9/20) ou 50 % (inactif) de l’écart après entretien des enfants.';
    case 'ch_spousal_sketch_info':
      return 'Ébauche pension entre époux (CH, 2 étapes) : couvre d’abord le minimum vital du créancier puis partage l’excédent 50/50 (minimum vital du débiteur protégé).';
    case 'ch_spousal_manko_info':
      return `Manco sur l’entretien entre époux (${parent}) : le minimum vital reste protégé ; le déficit ne peut pas être couvert intégralement.`;
    case 'li_luxusgrenze_cap':
      return child ? `${child} : montant plafonné à la Luxusgrenze du Liechtenstein.` : warning.message;
    case 'li_wechselmodell_info':
      return child ? `${child} : garde partagée (FL) réglée par compensation proportionnelle.` : warning.message;
    case 'li_existenzminimum_warning':
      return parent
        ? `${parent} : le solde après entretien passe sous le seuil indicatif FL Existenzminimum (${str('floorMonthly')} CHF/mois).`
        : warning.message;
    case 'li_anspannung_info':
      return str('triggered') === '1'
        ? `Note revenu imputé FL (${fmtParentList(str('parentIds'))}) : selon § 140 ABGB FL, un revenu fictif peut être retenu en cas de revenu nul ou très bas.`
        : 'Note revenu imputé FL (§ 140 ABGB FL) : la capacité de gain raisonnable n’est pas simulée automatiquement.';
    case 'li_sonderbedarf_info':
      return 'Note besoins extraordinaires (FL) : les frais exceptionnels sont exclus du pourcentage et se partagent séparément.';
    case 'li_spousal_sketch_info':
      return 'Ébauche pension entre époux (LI) : 33 % (revenu unique) ou 40 % cumulé moins revenu propre.';
    case 'lu_case_by_case_info':
      return 'Note Luxembourg : il n’existe pas de barème légal fixe — les montants suivent une ébauche proportionnelle indicative (Code civil LU).';
    case 'lu_subsistence_warning':
      return parent
        ? `${parent} : contribution réduite à ${str('pct')} % afin de préserver le plancher indicatif (${str('floorMonthly')} €/mois).`
        : warning.message;
    case 'lu_sonderbedarf_info':
      return 'Note frais extraordinaires (LU) : les dépenses exceptionnelles des enfants se répartissent séparément.';
    case 'lu_spousal_sketch_info':
      return 'Ébauche pension entre époux (LU) : 33 % de l’écart de revenu après entretien des enfants.';
    case 'be_renard_info':
      return 'Note Belgique : aucun barème légal contraignant — les montants suivent une orientation indicative art. 203 CC / méthode Renard.';
    case 'be_subsistence_warning':
      return parent
        ? `${parent} : contribution réduite à ${str('pct')} % afin de préserver le plancher indicatif (${str('floorMonthly')} €/mois).`
        : warning.message;
    case 'be_regional_allowance_local':
      return `Allocation familiale Ostbelgien DG (${str('region')}) appliquée localement ; les liens partagés sans région utilisent le montant national de base.`;
    case 'be_sonderbedarf_info':
      return 'Note frais extraordinaires (BE, art. 203bis CC) : les frais exceptionnels sont partagés séparément.';
    case 'be_spousal_sketch_info':
      return 'Ébauche pension entre époux (BE, art. 301 CC) : 33 % de l’écart après entretien des enfants, plafonnée à 1/3 du net.';
    case 'it_case_by_case_info':
      return 'Note Italie : aucun barème légal fixe — les montants suivent une ébauche proportionnelle indicative (art. 337-ter Codice Civile).';
    case 'it_subsistence_warning':
      return parent
        ? `${parent} : contribution réduite à ${str('pct')} % afin de préserver le plancher indicatif (${str('floorMonthly')} €/mois).`
        : warning.message;
    case 'it_bz_regional_allowance_local':
      return `Allocation régionale Tyrol du Sud (${str('region')}, +70 €/mois) appliquée localement ; les liens partagés affichent uniquement l’Assegno Unico national.`;
    case 'it_sonderbedarf_info':
      return 'Note dépenses extraordinaires (IT / spese straordinarie) : les frais exceptionnels se répartissent séparément.';
    case 'it_spousal_sketch_info':
      return 'Ébauche pension entre époux (IT) : 30 % de l’écart après entretien des enfants.';
    case 'fr_table_reference_info':
      return 'Note France : valeurs basées sur la Table de référence non contraignante du ministère de la Justice (revenu disponible au-dessus du RSA socle).';
    case 'fr_caf_from_two_children_info':
      return 'Note CAF : les allocations familiales de base débutent à partir de 2 enfants à charge (0 € pour un enfant unique).';
    case 'fr_subsistence_warning':
      return parent
        ? `${parent} : montant réduit à ${str('pct')} % afin de préserver le RSA socle (${str('floorMonthly')} €/mois).`
        : warning.message;
    case 'fr_sonderbedarf_info':
      return 'Note frais exceptionnels (FR) : dépenses extraordinaires partagées séparément.';
    case 'fr_spousal_sketch_info':
      return 'Ébauche prestation compensatoire (FR) : 30 % de l’écart après entretien des enfants.';
    case 'nl_tremanormen_info':
      return 'Note Pays-Bas : esquisse indicative selon les Tremanormen (behoefte, draagkracht avec 30 % woonbudget, zorgkorting).';
    case 'nl_draagkracht_shortfall':
      return child
        ? `${child} : la draagkracht cumulée couvre ${str('pct')} % des besoins (plafonné au prorata).`
        : warning.message;
    case 'nl_sonderbedarf_info':
      return 'Note frais extraordinaires (NL / buitengewone kosten) : partagés séparément.';
    case 'nl_spousal_sketch_info':
      return 'Ébauche partneralimentatie (NL) : 30 % de l’écart après entretien des enfants.';
    case 'ie_case_by_case_info':
      return 'Note Irlande : aucun barème légal fixe — esquisse proportionnelle indicative.';
    case 'ie_subsistence_warning':
      return parent
        ? `${parent} : contribution réduite à ${str('pct')} % pour préserver le plancher indicatif (${str('floorMonthly')} €/mois).`
        : warning.message;
    case 'ie_sonderbedarf_info':
      return 'Note frais extraordinaires (IE) : convenus ou répartis séparément.';
    case 'ie_spousal_sketch_info':
      return 'Ébauche pension entre époux (IE) : 30 % de l’écart après entretien des enfants.';
    case 'mt_case_by_case_info':
      return 'Note Malte : aucun barème légal fixe — esquisse proportionnelle indicative (Civil Code MT).';
    case 'mt_subsistence_warning':
      return parent
        ? `${parent} : contribution réduite à ${str('pct')} % pour préserver le plancher indicatif (${str('floorMonthly')} €/mois).`
        : warning.message;
    case 'mt_sonderbedarf_info':
      return 'Note frais extraordinaires (MT) : répartis séparément.';
    case 'mt_spousal_sketch_info':
      return 'Ébauche pension entre époux (MT) : 30 % de l’écart après entretien des enfants.';
    case 'uk_cms_info':
      return 'Note UK : valeurs selon la formule CMS (Basic/Basic Plus ; plafond 156 000 £/an ; le CMS utilise formellement le revenu brut).';
    case 'uk_cms_cap_info':
      return 'Note plafond CMS : le revenu dépasse 156 000 £/an (3 000 £/semaine) — tout complément requiert un accord ou une décision.';
    case 'uk_sonderbedarf_info':
      return 'Note frais spéciaux (UK) : frais scolaires et dépenses extraordinaires séparés des taux CMS.';
    case 'uk_spousal_sketch_info':
      return 'Ébauche pension entre époux (UK) : 30 % de l’écart après entretien des enfants.';
    case 'us_state_law_info':
      return 'Note USA : la pension relève du droit de chaque État — esquisse générale Income Shares par défaut (région locale p. ex. US-TX, US-NY, US-CA).';
    case 'us_state_guideline_local':
      return `Règle d’État US (${str('region')}) appliquée localement ; les liens partagés sans région utilisent la base générale US.`;
    case 'us_subsistence_warning':
      return parent
        ? `${parent} : contribution réduite à ${str('pct')} % pour préserver la réserve minimale ($${str('floorMonthly')}/mois).`
        : warning.message;
    case 'us_sonderbedarf_info':
      return 'Note frais additionnels (US / add-on expenses) : frais médicaux et scolaires partagés séparément.';
    case 'us_spousal_sketch_info':
      return 'Ébauche pension entre époux (US / alimony) : 30 % de l’écart après entretien des enfants.';
    case 'ca_guidelines_info':
      return 'Note Canada : orientation d’après les Federal Child Support Guidelines (seuil CAD 14 400/an, compensation art. 9 dès 40 %).';
    case 'ca_subsistence_warning':
      return 'Note Canada : un revenu parental est au niveau ou sous le seuil CAD 14 400/an.';
    case 'ca_sonderbedarf_info':
      return 'Note frais art. 7 (CA) : frais extraordinaires partagés proportionnellement aux revenus.';
    case 'ca_spousal_sketch_info':
      return 'Ébauche pension entre époux (CA / SSAG) : 30 % de l’écart après entretien des enfants.';
    case 'au_services_australia_info':
      return 'Note Australie : orientation d’après la formule en 8 étapes de Services Australia.';
    case 'au_self_support_warning':
      return 'Note Australie : un revenu parental est sous le self-support amount.';
    case 'au_sonderbedarf_info':
      return 'Note frais extraordinaires (AU) : frais scolaires et majeurs convenus séparément.';
    case 'au_spousal_sketch_info':
      return 'Ébauche pension entre époux (AU) : 30 % de l’écart après entretien des enfants.';
    case 'uk_gn_orientation_hint':
      return 'Orientation PAYE/NI UK (Angleterre/Pays de Galles/NI ; l’Écosse diffère).';
    case 'us_gn_state_tax_hint':
      return 'Impôt fédéral IRS + FICA uniquement (impôts d’État non modélisés).';
    case 'fr_gn_quotient_hint':
      return `Orientation FR : quotient familial (${ctx.str('parts')} parts) et cotisations forfaitaires (~22 % / ~30 %).`;
    case 'nl_gn_korting_hint':
      return 'Orientation NL Box 1 incluant heffingskortingen et déductions indépendants.';
    case 'ca_gn_provincial_hint':
      return 'Impôt fédéral ARC + RPC/AE uniquement (impôts provinciaux / RRQ non modélisés).';
    case 'au_gn_orientation_hint':
      return 'Impôt ATO + LITO + 2 % Medicare Levy (hors superannuation et HELP).';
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
        'Vous préparez des données JSON anonymisées pour le calculateur de scénarios « ShareSketch ».',
        'Analysez le justificatif de revenus joint (avis d’imposition, fiche de paie, bilan annuel).',
        '',
        'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
        '- N’incluez AUCUN nom réel, adresse, numéro fiscal/sécurité sociale, employeur, IBAN ou numéro de dossier.',
        '- N’ajoutez PAS les champs « lang » ou « region ».',
        '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
        '',
        'TÂCHE :',
        `- Extrayez l’année de référence ("year") et le revenu net annuel ("netAnnual" >= 0 entier, primes régulières incluses) pour "${safeParent}".`,
        '',
        'FORMAT JSON ATTENDU (import partiel) :',
        ...schemaIncome,
      ].join('\n');
    case 'divorce_agreement':
      return [
        'Vous préparez des données JSON anonymisées pour le calculateur de scénarios « ShareSketch ».',
        'Analysez la convention de divorce, de garde ou l’accord joint.',
        '',
        'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
        '- Remplacez toutes les personnes par des pseudonymes : "parent_a", "parent_b", "parent_c" ... et "child_1", "child_2" ...',
        '- N’incluez AUCUN nom réel, adresse, numéro de dossier, IBAN ou identifiant.',
        '- Limitez les dates de naissance : privilégiez "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") ou "YYYY" seul (optionnel "YYYY-MM").',
        '- N’ajoutez PAS les champs « lang » ou « region ».',
        '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
        '',
        'FORMAT JSON ATTENDU (import partiel) :',
        ...schemaDivorce,
        '',
        'REMARQUES :',
        '- Supprimez "spousals" s’il n’y a pas de pension entre époux.',
        '- Utilisez "payoutMode": "direct_to_child" pour un versement direct à un enfant majeur.',
        '- Pour une famille recomposée (>2 parents), utilisez "parentShares" (somme = 1.0).',
      ].join('\n');
    case 'care_calendar':
      return [
        'Vous préparez des données JSON anonymisées pour le calculateur « ShareSketch ».',
        'Convertissez le calendrier de garde en parts normalisées (somme = 1.0, arrondies à 4 décimales).',
        '',
        'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
        '- Aucun nom réel, lieu, école ou détail privé.',
        '- Utilisez uniquement "parent_a", "parent_b" (et "parent_c") et "child_1", "child_2" ...',
        '- N’ajoutez PAS les champs « lang » ou « region ».',
        '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
        '',
        'FORMAT JSON ATTENDU (import partiel, 2 parents) :',
        ...schemaCare,
        '',
        'À partir de 3 parents, utilisez "parentShares" (somme exactement 1.0).',
      ].join('\n');
    case 'full_scenario':
      return [
        'Vous créez un JSON de scénario complet et anonymisé pour « ShareSketch » (schéma v: 2).',
        '',
        'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
        '- AUCUN nom réel, adresse, numéro fiscal/social, IBAN ou numéro de dossier.',
        '- AUCUN champ "lang", "region" ou "label".',
        '- Privilégiez "ageBracket" ("0-2" | "3-9" | "10-18" | "19+") ou "YYYY".',
        '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
        '',
        'FORMAT JSON ATTENDU :',
        ...schemaFull,
        '',
        'Optionnel : "children", "extraParents", "spousal", "extraSpousals".',
      ].join('\n');
    case 'gross_net_private':
      return [
        'Vous préparez un JSON privé STRICTEMENT LOCAL pour le calculateur Brut→Net de « ShareSketch ».',
        'Analysez la fiche de paie, l’avis d’imposition ou le compte de résultat joint.',
        '',
        'RÈGLES STRICTES DE CONFIDENTIALITÉ :',
        '- N’incluez AUCUN nom réel, adresse, numéro fiscal/social, IBAN ou employeur.',
        '- N’ajoutez PAS les champs « lang » ou « region ».',
        '- Ce fichier est localOnly et ne sera jamais partagé.',
        '- Renvoyez UNIQUEMENT un JSON valide sans texte autour.',
        '',
        'FORMAT JSON ATTENDU (Brut→Net privé) :',
        ...schemaGrossNet,
        '',
        'Valeurs autorisées pour "kind" : "employed" | "self_employed" | "childcare_benefit" | "unemployment_benefit" | "other_taxable" | "other_net" ("basis": "gross" | "net").',
      ].join('\n');
  }
  },
};
