import type { RulesetWarning } from '../../domain/rulesetAdapter';
import type { ExtraLocale } from './legalExtra';

export interface WarningFormatCtx {
  str: (key: string) => string;
  child: string;
  parent: string;
  fmtParentList: (raw: string) => string;
}

export function formatExtraLocaleWarning(
  warning: RulesetWarning,
  locale: ExtraLocale,
  ctx: WarningFormatCtx,
): string {
  const { str, child, parent, fmtParentList } = ctx;

  if (warning.code.startsWith('eu_')) {
    const c = str('country');
    switch (warning.code) {
      case 'eu_national_model_info':
        return `${c}: ${str('basis')}`;
      case 'eu_subsistence_floor_warning':
        return `${c}: ${str('floorMonthly')} ${str('currency')}/mo`;
      case 'eu_statutory_cap_applied':
        return parent ? `${parent}: ${c} max. ${str('capPct')} %` : `${c}: max. ${str('capPct')} %`;
      case 'eu_benefit_non_deductible_info':
        return `${c}: ${str('benefitName')}`;
      case 'eu_special_needs_info':
        return `${c}: ${locale === 'fr' ? 'frais exceptionnels séparés' : locale === 'it' ? 'spese straordinarie separate' : locale === 'nl' ? 'bijzondere kosten apart' : locale === 'lb' ? 'aussergewéinlech Käschte separat' : 'spaisas extraordinarias separadas'}.`;
      case 'eu_spousal_sketch_info':
        return `${c}: ${str('pct')} %`;
      case 'eu_gn_orientation_hint':
        return `${c}: ${str('summary')}`;
    }
  }

  if (locale === 'fr') {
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
  }

  if (locale === 'it') {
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
  }

  if (locale === 'nl') {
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
  }

  if (locale === 'lb') {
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
  }

  // Romansh (rm)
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
}
