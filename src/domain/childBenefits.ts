import { deriveAgeInfoForYear } from './birthDate';
import type { RulesetContext, V2RulesetCalculationResult } from './rulesetAdapter';
import { registerChildBenefitsCalculator } from './rulesetRegistry';
import {
  AT_BASE_PCT,
  AT_LUXUSGRENZE_MULTIPLIER,
  classifyAtAgeTier,
  classifyAtRegelbedarfTier,
  resolveAtTable,
} from './rulesets/tables/atTables';
import { resolveAuFtbPartABaseAnnual, resolveAuTable } from './rulesets/tables/auTables';
import { resolveBaTable } from './rulesets/tables/baTables';
import { resolveBeKindergeldMonthly, resolveBeTable } from './rulesets/tables/beTables';
import { resolveHrTable } from './rulesets/tables/hrTables';
import { resolveMeTable } from './rulesets/tables/meTables';
import { resolveRsTable } from './rulesets/tables/rsTables';
import { resolveSiTable } from './rulesets/tables/siTables';
import { resolveYearTable } from './rulesets/declarativeRuleset';
import { PL_TABLES } from './rulesets/tables/plTables';
import { CZ_TABLES } from './rulesets/tables/czTables';
import { SK_TABLES } from './rulesets/tables/skTables';
import { HU_TABLES } from './rulesets/tables/huTables';
import { PT_TABLES } from './rulesets/tables/ptTables';
import { GR_TABLES } from './rulesets/tables/grTables';
import { CY_TABLES } from './rulesets/tables/cyTables';
import { RO_TABLES } from './rulesets/tables/roTables';
import { BG_TABLES } from './rulesets/tables/bgTables';
import { EE_TABLES } from './rulesets/tables/eeTables';
import { LV_TABLES } from './rulesets/tables/lvTables';
import { LT_TABLES } from './rulesets/tables/ltTables';
import { resolveCaCcbAnnual, resolveCaTable } from './rulesets/tables/caTables';
import { resolveChFamilienzulageMonthly, resolveChTable } from './rulesets/tables/chTables';
import { resolveDeTable } from './rulesets/tables/deTables';
import { resolveDkTable, resolveDkYdelseMonthly } from './rulesets/tables/dkTables';
import { resolveEsComplementoMonthly, resolveEsTable } from './rulesets/tables/esTables';
import { resolveFiLapsilisaMonthly, resolveFiTable } from './rulesets/tables/fiTables';
import { resolveFrCafMonthlyPerChild, resolveFrTable } from './rulesets/tables/frTables';
import { resolveIeChildBenefitMonthly, resolveIeTable } from './rulesets/tables/ieTables';
import { resolveIsBarnabaturAnnual, resolveIsTable } from './rulesets/tables/isTables';
import { resolveItAssegnoUnicoMonthly, resolveItTable } from './rulesets/tables/itTables';
import {
  classifyLiAgeTier,
  LI_BASE_PCT,
  LI_LUXUSGRENZE_MULTIPLIER,
  resolveLiFamilienzulageMonthly,
  resolveLiTable,
} from './rulesets/tables/liTables';
import { resolveLuAllocationFamilialeMonthly, resolveLuTable } from './rulesets/tables/luTables';
import { resolveMtAllowanceMonthly, resolveMtTable } from './rulesets/tables/mtTables';
import { resolveNlKinderbijslagMonthly, resolveNlTable } from './rulesets/tables/nlTables';
import { resolveNoBarnetrygdMonthly, resolveNoTable } from './rulesets/tables/noTables';
import { resolveNzFamilyTaxCreditAnnual, resolveNzTable } from './rulesets/tables/nzTables';
import { resolveSeBarnbidragMonthly, resolveSeTable } from './rulesets/tables/seTables';
import { resolveUkChildBenefitAnnual, resolveUkTable } from './rulesets/tables/ukTables';
import { resolveUsCtcAnnual, resolveUsTable } from './rulesets/tables/usTables';
import type { AgeBracket } from './types';
import { settleParentDeltas } from './v2Engine';
import {
  getAllV2Children,
  getAllV2Parents,
  type BenefitRecipient,
  type CurrencyCode,
  type DirectedTransfer,
  type NormalizedV2Child,
  type V2ScenarioPayload,
} from './v2Types';

export type ChildBenefitCode =
  | 'at_familienbeihilfe_kab'
  | 'at_schulstartgeld'
  | 'at_familienbonus_plus'
  | 'at_unterhaltsabsetzbetrag'
  | 'de_kindergeld'
  | 'ch_familienzulage'
  | 'li_familienzulage'
  | 'lu_allocation_familiale'
  | 'be_kindergeld'
  | 'it_assegno_unico'
  | 'it_bz_landeskindergeld'
  | 'fr_allocations_familiales'
  | 'nl_kinderbijslag'
  | 'ie_child_benefit'
  | 'mt_childrens_allowance'
  | 'uk_child_benefit'
  | 'us_child_tax_credit'
  | 'ca_canada_child_benefit'
  | 'au_family_tax_benefit'
  | 'es_complemento_infancia'
  | 'nz_family_tax_credit'
  | 'dk_boerne_ungeydelse'
  | 'se_barnbidrag'
  | 'no_barnetrygd'
  | 'fi_lapsilisa'
  | 'is_barnabatur'
  | 'hr_doplatak_za_djecu'
  | 'ba_djeciji_dodatak'
  | 'rs_deciji_dodatak'
  | 'me_dodatak_za_djecu'
  | 'si_otroski_dodatek'
  | 'pl_rodzina_800'
  | 'cz_pridavek'
  | 'sk_pridavok'
  | 'hu_csaladi_potlek'
  | 'pt_abono_familia'
  | 'gr_a21_allowance'
  | 'cy_child_benefit'
  | 'ro_alocatie_stat'
  | 'bg_child_allowance'
  | 'ee_lapsetoetus'
  | 'lv_gimenes_pabalsts'
  | 'lt_vaiko_pinigai';

export interface ChildBenefitItem {
  code: ChildBenefitCode;
  childId: string;
  originalTerm: string;
  amountAnnual: number;
  amountMonthly: number;
  /** Fraction of payout received by each party (`parent_a`, ..., or `child`), summing to 1. */
  payoutShares: Readonly<Record<string, number>>;
}

export interface ChildBenefitPoolChildRow {
  childId: string;
  parentContributionsAnnual: number;
  benefitsAnnual: number;
  poolTotalAnnual: number;
  directChildTransfers: readonly DirectedTransfer[];
  interParentTransfers: readonly DirectedTransfer[];
}

type BenefitCountryCode =
  | 'AT'
  | 'DE'
  | 'CH'
  | 'LI'
  | 'LU'
  | 'BE'
  | 'IT'
  | 'FR'
  | 'NL'
  | 'IE'
  | 'MT'
  | 'GB'
  | 'US'
  | 'CA'
  | 'AU'
  | 'ES'
  | 'NZ'
  | 'DK'
  | 'SE'
  | 'NO'
  | 'FI'
  | 'IS'
  | 'HR'
  | 'BA'
  | 'RS'
  | 'ME'
  | 'SI'
  | 'PL'
  | 'CZ'
  | 'SK'
  | 'HU'
  | 'PT'
  | 'GR'
  | 'CY'
  | 'RO'
  | 'BG'
  | 'EE'
  | 'LV'
  | 'LT';

export interface ChildBenefitsSummary {
  country: BenefitCountryCode;
  currency: CurrencyCode;
  items: readonly ChildBenefitItem[];
  totalBenefitsAnnual: number;
  payoutTotalsByParty: Readonly<Record<string, number>>;
  poolEnabled: boolean;
  pool: {
    totalParentContributionsAnnual: number;
    totalBenefitsAnnual: number;
    totalPoolAnnual: number;
    perChild: readonly ChildBenefitPoolChildRow[];
    betweenParentsTransfer: DirectedTransfer | null;
    interParentTransfers: readonly DirectedTransfer[];
    directChildTransfers: readonly DirectedTransfer[];
  } | null;
}

const EPS = 1e-9;

function round2(value: number): number {
  const r = Math.round(value * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

function resolveCountry(payload: V2ScenarioPayload): BenefitCountryCode {
  if (payload.modelId === 'at_v1') return 'AT';
  if (payload.modelId === 'de_v1') return 'DE';
  if (payload.modelId === 'ch_v1') return 'CH';
  if (payload.modelId === 'li_v1') return 'LI';
  if (payload.modelId === 'lu_v1') return 'LU';
  if (payload.modelId === 'be_v1') return 'BE';
  if (payload.modelId === 'it_v1') return 'IT';
  if (payload.modelId === 'fr_v1') return 'FR';
  if (payload.modelId === 'nl_v1') return 'NL';
  if (payload.modelId === 'ie_v1') return 'IE';
  if (payload.modelId === 'mt_v1') return 'MT';
  if (payload.modelId === 'uk_v1') return 'GB';
  if (payload.modelId === 'us_v1') return 'US';
  if (payload.modelId === 'ca_v1') return 'CA';
  if (payload.modelId === 'au_v1') return 'AU';
  if (payload.modelId === 'es_v1') return 'ES';
  if (payload.modelId === 'nz_v1') return 'NZ';
  if (payload.modelId === 'dk_v1') return 'DK';
  if (payload.modelId === 'se_v1') return 'SE';
  if (payload.modelId === 'no_v1') return 'NO';
  if (payload.modelId === 'fi_v1') return 'FI';
  if (payload.modelId === 'is_v1') return 'IS';
  if (payload.modelId === 'hr_v1') return 'HR';
  if (payload.modelId === 'ba_v1') return 'BA';
  if (payload.modelId === 'rs_v1') return 'RS';
  if (payload.modelId === 'me_v1') return 'ME';
  if (payload.modelId === 'si_v1') return 'SI';
  if (payload.modelId === 'pl_v1') return 'PL';
  if (payload.modelId === 'cz_v1') return 'CZ';
  if (payload.modelId === 'sk_v1') return 'SK';
  if (payload.modelId === 'hu_v1') return 'HU';
  if (payload.modelId === 'pt_v1') return 'PT';
  if (payload.modelId === 'gr_v1') return 'GR';
  if (payload.modelId === 'cy_v1') return 'CY';
  if (payload.modelId === 'ro_v1') return 'RO';
  if (payload.modelId === 'bg_v1') return 'BG';
  if (payload.modelId === 'ee_v1') return 'EE';
  if (payload.modelId === 'lv_v1') return 'LV';
  if (payload.modelId === 'lt_v1') return 'LT';
  const c = payload.child.c;
  if (
    c === 'DE' || c === 'CH' || c === 'LI' || c === 'LU' || c === 'BE' || c === 'IT' ||
    c === 'FR' || c === 'NL' || c === 'IE' || c === 'MT' || c === 'GB' || c === 'US' ||
    c === 'CA' || c === 'AU' || c === 'ES' || c === 'NZ' || c === 'DK' || c === 'SE' ||
    c === 'NO' || c === 'FI' || c === 'IS' || c === 'HR' || c === 'BA' || c === 'RS' || c === 'ME' || c === 'SI' ||
    c === 'PL' || c === 'CZ' || c === 'SK' || c === 'HU' || c === 'PT' || c === 'GR' || c === 'CY' || c === 'RO' || c === 'BG' ||
    c === 'EE' || c === 'LV' || c === 'LT'
  ) {
    return c;
  }
  return 'AT';
}

function representativeAgeForChild(child: NormalizedV2Child, year: number): number {
  if (child.birth) {
    const info = deriveAgeInfoForYear(child.birth, year);
    if (info) return info.ageAtYearEnd;
  }
  const bracket: AgeBracket | undefined = child.ageBracket;
  switch (bracket) {
    case '0-2':
      return 1;
    case '3-9':
      return 6;
    case '10-18':
      return 14;
    case '19+':
      return 20;
    default:
      return 10;
  }
}

function resolveRecipientShares(
  recipient: BenefitRecipient | undefined,
  child: NormalizedV2Child,
  fallbackMode: 'primary_carer' | 'split',
): Record<string, number> {
  const effective: BenefitRecipient =
    recipient !== undefined
      ? recipient
      : fallbackMode === 'split'
        ? 'split'
        : (() => {
            let best = child.parentIds[0];
            let bestShare = -1;
            for (const pid of child.parentIds) {
              const s = child.parentShares[pid] ?? 0;
              if (s > bestShare) {
                bestShare = s;
                best = pid;
              }
            }
            return best;
          })();

  if (effective === 'child') return { child: 1 };
  if (effective === 'split') {
    const share = 1 / child.parentIds.length;
    const out: Record<string, number> = {};
    for (const pid of child.parentIds) out[pid] = share;
    return out;
  }
  if (child.parentIds.includes(effective)) {
    return { [effective]: 1 };
  }
  return { [child.parentIds[0]]: 1 };
}

function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/**
 * Computes all active child-directed public & tax benefits (AT/DE/CH) with exact payout attribution,
 * plus the optional alternative Child-Pool settlement where benefits + parent percentages belong
 * to the child first and are allocated/settled by care share.
 */
export function computeChildBenefitsSummary(
  payload: V2ScenarioPayload,
  baseResult: V2RulesetCalculationResult,
  context?: RulesetContext,
): ChildBenefitsSummary {
  const country = resolveCountry(payload);
  const currency: CurrencyCode = baseResult.currency;
  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload).filter((c) => c.parentIds.length >= 2);

  const items: ChildBenefitItem[] = [];
  const payoutTotalsByParty: Record<string, number> = {};
  const addPayout = (party: string, amount: number) => {
    if (amount <= EPS) return;
    payoutTotalsByParty[party] = round2((payoutTotalsByParty[party] ?? 0) + amount);
  };

  const atTable = resolveAtTable(payload.year).table;
  const deTable = resolveDeTable(payload.year).table;
  const chTable = resolveChTable(payload.year).table;
  const liTable = resolveLiTable(payload.year).table;
  const luTable = resolveLuTable(payload.year).table;
  const beTable = resolveBeTable(payload.year).table;
  const itTable = resolveItTable(payload.year).table;
  const frTable = resolveFrTable(payload.year).table;
  const nlTable = resolveNlTable(payload.year).table;
  const ieTable = resolveIeTable(payload.year).table;
  const mtTable = resolveMtTable(payload.year).table;
  const ukTable = resolveUkTable(payload.year).table;
  const usTable = resolveUsTable(payload.year).table;
  const caTable = resolveCaTable(payload.year).table;
  const auTable = resolveAuTable(payload.year).table;
  const esTable = resolveEsTable(payload.year).table;
  const nzTable = resolveNzTable(payload.year).table;
  const dkTable = resolveDkTable(payload.year).table;
  const seTable = resolveSeTable(payload.year).table;
  const noTable = resolveNoTable(payload.year).table;
  const fiTable = resolveFiTable(payload.year).table;
  const isTable = resolveIsTable(payload.year).table;
  const hrTable = resolveHrTable(payload.year).table;
  const baTable = resolveBaTable(payload.year).table;
  const rsTable = resolveRsTable(payload.year).table;
  const meTable = resolveMeTable(payload.year).table;
  const siTable = resolveSiTable(payload.year).table;
  const plTable = resolveYearTable(PL_TABLES, payload.year).table;
  const czTable = resolveYearTable(CZ_TABLES, payload.year).table;
  const skTable = resolveYearTable(SK_TABLES, payload.year).table;
  const huTable = resolveYearTable(HU_TABLES, payload.year).table;
  const ptTable = resolveYearTable(PT_TABLES, payload.year).table;
  const grTable = resolveYearTable(GR_TABLES, payload.year).table;
  const cyTable = resolveYearTable(CY_TABLES, payload.year).table;
  const roTable = resolveYearTable(RO_TABLES, payload.year).table;
  const bgTable = resolveYearTable(BG_TABLES, payload.year).table;
  const eeTable = resolveYearTable(EE_TABLES, payload.year).table;
  const lvTable = resolveYearTable(LV_TABLES, payload.year).table;
  const ltTable = resolveYearTable(LT_TABLES, payload.year).table;
  const siblingBonusAt =
    atTable.geschwisterStaffelMonthly[Math.min(allChildren.length, 7) - 1] ?? 0;

  // Build active benefit items per child
  const benefitsByChild = new Map<string, ChildBenefitItem[]>();

  let cashPayerChildOrder = 0;
  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
    const age = representativeAgeForChild(child, payload.year);
    const childItems: ChildBenefitItem[] = [];

    if (country === 'AT') {
      const fbhBaseMo =
        age <= 2
          ? atTable.familienbeihilfeMonthly['0-2']
          : age <= 9
            ? atTable.familienbeihilfeMonthly['3-9']
            : age <= 18
              ? atTable.familienbeihilfeMonthly['10-18']
              : atTable.familienbeihilfeMonthly['19+'];
      const fbhKabAnnual = round2(
        (fbhBaseMo + siblingBonusAt + atTable.kinderabsetzbetragMonthly) * 12,
      );
      childItems.push({
        code: 'at_familienbeihilfe_kab',
        childId: child.id,
        originalTerm: 'Familienbeihilfe + Kinderabsetzbetrag',
        amountAnnual: fbhKabAnnual,
        amountMonthly: round2(fbhKabAnnual / 12),
        payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
      });

      if (age >= 6 && age <= 15) {
        const ssgAnnual = atTable.schulstartgeldAnnual;
        childItems.push({
          code: 'at_schulstartgeld',
          childId: child.id,
          originalTerm: 'Schulstartgeld',
          amountAnnual: ssgAnnual,
          amountMonthly: round2(ssgAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }

      const faboAnnual =
        age < 18
          ? atTable.familienbonusPlusAnnual.under18
          : atTable.familienbonusPlusAnnual.age18Plus;
      childItems.push({
        code: 'at_familienbonus_plus',
        childId: child.id,
        originalTerm: 'Familienbonus Plus',
        amountAnnual: faboAnnual,
        amountMonthly: round2(faboAnnual / 12),
        payoutShares: resolveRecipientShares(child.taxCreditRecipient, child, 'split'),
      });

      const baseChild = baseResult.childSupport.perChild[i];
      const cashTransfer = baseChild?.transfers.find((t) => t.annualAmount >= EPS);
      if (cashTransfer && cashTransfer.from !== 'child') {
        const rateIdx = Math.min(cashPayerChildOrder, 2);
        const uabAnnual = round2(atTable.unterhaltsabsetzbetragMonthlyInfo[rateIdx] * 12);
        cashPayerChildOrder += 1;
        childItems.push({
          code: 'at_unterhaltsabsetzbetrag',
          childId: child.id,
          originalTerm: 'Unterhaltsabsetzbetrag',
          amountAnnual: uabAnnual,
          amountMonthly: round2(uabAnnual / 12),
          payoutShares: { [cashTransfer.from]: 1 },
        });
      }
    } else if (country === 'DE') {
      const kgAnnual = round2(deTable.kindergeldMonthly * 12);
      childItems.push({
        code: 'de_kindergeld',
        childId: child.id,
        originalTerm: 'Kindergeld',
        amountAnnual: kgAnnual,
        amountMonthly: round2(kgAnnual / 12),
        payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
      });
    } else if (country === 'LI') {
      const liMonthly = resolveLiFamilienzulageMonthly(liTable, age, allChildren.length);
      const liAnnual = round2(liMonthly * 12);
      childItems.push({
        code: 'li_familienzulage',
        childId: child.id,
        originalTerm: 'Familienzulage (AHV-IV-FAK)',
        amountAnnual: liAnnual,
        amountMonthly: round2(liAnnual / 12),
        payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
      });
    } else if (country === 'LU') {
      const luMonthly = resolveLuAllocationFamilialeMonthly(luTable, age);
      const luAnnual = round2(luMonthly * 12);
      childItems.push({
        code: 'lu_allocation_familiale',
        childId: child.id,
        originalTerm: 'Allocation familiale (CAE)',
        amountAnnual: luAnnual,
        amountMonthly: round2(luAnnual / 12),
        payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
      });
    } else if (country === 'BE') {
      const beAllowance = resolveBeKindergeldMonthly(beTable, i, context?.localRegion);
      const beAnnual = round2(beAllowance.amountMonthly * 12);
      childItems.push({
        code: 'be_kindergeld',
        childId: child.id,
        originalTerm: beAllowance.regionalApplied
          ? 'Kindergeld (Ostbelgien DG)'
          : 'Kindergeld / Allocations familiales',
        amountAnnual: beAnnual,
        amountMonthly: round2(beAnnual / 12),
        payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
      });
    } else if (country === 'IT') {
      const auMonthly = resolveItAssegnoUnicoMonthly(itTable, age);
      if (auMonthly > 0) {
        const auAnnual = round2(auMonthly * 12);
        childItems.push({
          code: 'it_assegno_unico',
          childId: child.id,
          originalTerm: 'Assegno Unico Universale (INPS)',
          amountAnnual: auAnnual,
          amountMonthly: round2(auAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
      if (context?.localRegion?.trim().toUpperCase() === 'IT-BZ' && age < 18) {
        const bzAnnual = round2(itTable.southTyrolLandeskindergeldMonthly * 12);
        childItems.push({
          code: 'it_bz_landeskindergeld',
          childId: child.id,
          originalTerm: 'Südtiroler Landeskindergeld (IT-BZ)',
          amountAnnual: bzAnnual,
          amountMonthly: itTable.southTyrolLandeskindergeldMonthly,
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'FR') {
      const cafMonthly = resolveFrCafMonthlyPerChild(frTable, allChildren.length);
      if (cafMonthly > 0) {
        const cafAnnual = round2(cafMonthly * 12);
        childItems.push({
          code: 'fr_allocations_familiales',
          childId: child.id,
          originalTerm: 'Allocations familiales (CAF)',
          amountAnnual: cafAnnual,
          amountMonthly: round2(cafAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'NL') {
      const kbMonthly = resolveNlKinderbijslagMonthly(nlTable, age);
      if (kbMonthly > 0) {
        const kbAnnual = round2(kbMonthly * 12);
        childItems.push({
          code: 'nl_kinderbijslag',
          childId: child.id,
          originalTerm: 'Kinderbijslag (SVB)',
          amountAnnual: kbAnnual,
          amountMonthly: round2(kbAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'IE') {
      const cbMonthly = resolveIeChildBenefitMonthly(ieTable, age);
      if (cbMonthly > 0) {
        const cbAnnual = round2(cbMonthly * 12);
        childItems.push({
          code: 'ie_child_benefit',
          childId: child.id,
          originalTerm: 'Child Benefit (DSP)',
          amountAnnual: cbAnnual,
          amountMonthly: round2(cbAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'MT') {
      const mtMonthly = resolveMtAllowanceMonthly(mtTable, age);
      if (mtMonthly > 0) {
        const mtAnnual = round2(mtMonthly * 12);
        childItems.push({
          code: 'mt_childrens_allowance',
          childId: child.id,
          originalTerm: "Children's Allowance (MT)",
          amountAnnual: mtAnnual,
          amountMonthly: round2(mtAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'GB') {
      const cbAnnual = resolveUkChildBenefitAnnual(ukTable, i, age);
      if (cbAnnual > 0) {
        childItems.push({
          code: 'uk_child_benefit',
          childId: child.id,
          originalTerm: 'Child Benefit (HMRC)',
          amountAnnual: cbAnnual,
          amountMonthly: round2(cbAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'US') {
      const ctcAnnual = resolveUsCtcAnnual(usTable, age);
      if (ctcAnnual > 0) {
        childItems.push({
          code: 'us_child_tax_credit',
          childId: child.id,
          originalTerm: 'Child Tax Credit (IRS)',
          amountAnnual: ctcAnnual,
          amountMonthly: round2(ctcAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'CA') {
      const ccbAnnual = resolveCaCcbAnnual(caTable, age);
      if (ccbAnnual > 0) {
        childItems.push({
          code: 'ca_canada_child_benefit',
          childId: child.id,
          originalTerm: 'Canada Child Benefit (CRA)',
          amountAnnual: ccbAnnual,
          amountMonthly: round2(ccbAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'AU') {
      const ftbAnnual = resolveAuFtbPartABaseAnnual(auTable, age);
      if (ftbAnnual > 0) {
        childItems.push({
          code: 'au_family_tax_benefit',
          childId: child.id,
          originalTerm: 'Family Tax Benefit Part A (Services Australia)',
          amountAnnual: ftbAnnual,
          amountMonthly: round2(ftbAnnual / 12),
          payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
        });
      }
    } else if (country === 'ES') {
      const mo = resolveEsComplementoMonthly(esTable, age);
      if (mo > 0) childItems.push({ code: 'es_complemento_infancia', childId: child.id, originalTerm: 'Complemento de Ayuda para la Infancia', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'NZ') {
      const yr = resolveNzFamilyTaxCreditAnnual(nzTable, age);
      if (yr > 0) childItems.push({ code: 'nz_family_tax_credit', childId: child.id, originalTerm: 'Family Tax Credit (IRD)', amountAnnual: yr, amountMonthly: round2(yr / 12), payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'DK') {
      const mo = resolveDkYdelseMonthly(dkTable, age);
      if (mo > 0) childItems.push({ code: 'dk_boerne_ungeydelse', childId: child.id, originalTerm: 'Børne- og ungeydelse', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'SE') {
      const mo = resolveSeBarnbidragMonthly(seTable, age);
      if (mo > 0) childItems.push({ code: 'se_barnbidrag', childId: child.id, originalTerm: 'Barnbidrag (Försäkringskassan)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'NO') {
      const mo = resolveNoBarnetrygdMonthly(noTable, age);
      if (mo > 0) childItems.push({ code: 'no_barnetrygd', childId: child.id, originalTerm: 'Barnetrygd (NAV)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'FI') {
      const mo = resolveFiLapsilisaMonthly(fiTable, i, age);
      if (mo > 0) childItems.push({ code: 'fi_lapsilisa', childId: child.id, originalTerm: 'Lapsilisä (Kela)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'IS') {
      const yr = resolveIsBarnabaturAnnual(isTable, age);
      if (yr > 0) childItems.push({ code: 'is_barnabatur', childId: child.id, originalTerm: 'Barnabætur (IS)', amountAnnual: yr, amountMonthly: round2(yr / 12), payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'HR' && age < 18) {
      const mo = hrTable.doplatakMonthly;
      childItems.push({ code: 'hr_doplatak_za_djecu', childId: child.id, originalTerm: 'Doplatak za djecu (HR)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'BA' && age < 18) {
      const mo = baTable.djecijiDodatakMonthly;
      childItems.push({ code: 'ba_djeciji_dodatak', childId: child.id, originalTerm: 'Dječiji dodatak (BA)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'RS' && age < 18) {
      const mo = rsTable.decijiDodatakMonthly;
      childItems.push({ code: 'rs_deciji_dodatak', childId: child.id, originalTerm: 'Dečiji dodatak (RS)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'ME' && age < 18) {
      const mo = meTable.dodatakZaDjecuMonthly;
      childItems.push({ code: 'me_dodatak_za_djecu', childId: child.id, originalTerm: 'Dodatak za djecu (ME)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'SI' && age < 18) {
      const mo = siTable.otroskiDodatekMonthly;
      childItems.push({ code: 'si_otroski_dodatek', childId: child.id, originalTerm: 'Otroški dodatek (SI)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'PL' && age < 18) {
      const mo = plTable.rodzina800Monthly;
      childItems.push({ code: 'pl_rodzina_800', childId: child.id, originalTerm: 'Rodzina 800+ (PL)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'CZ' && age < 18) {
      const mo = age < 6 ? czTable.pridadekMonthly[0] : age < 15 ? czTable.pridadekMonthly[1] : czTable.pridadekMonthly[2];
      childItems.push({ code: 'cz_pridavek', childId: child.id, originalTerm: 'Přídavek na dítě (CZ)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'SK' && age < 18) {
      const mo = skTable.pridavokMonthly;
      childItems.push({ code: 'sk_pridavok', childId: child.id, originalTerm: 'Prídavok na dieťa (SK)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'HU' && age < 18) {
      const idx = Math.min(2, Math.max(0, allChildren.length - 1));
      const mo = huTable.csaladiPotlekMonthly[idx];
      childItems.push({ code: 'hu_csaladi_potlek', childId: child.id, originalTerm: 'Családi pótlék (HU)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'PT' && age < 18) {
      const mo = age < 3 ? ptTable.abonoUnder3Monthly : ptTable.abono3PlusMonthly;
      childItems.push({ code: 'pt_abono_familia', childId: child.id, originalTerm: 'Abono de Família (PT)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'GR' && age < 18) {
      const mo = grTable.a21ChildMonthly;
      childItems.push({ code: 'gr_a21_allowance', childId: child.id, originalTerm: 'Επίδομα Παιδιού A21 (GR)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'CY' && age < 18) {
      const mo = cyTable.childBenefitMonthly;
      childItems.push({ code: 'cy_child_benefit', childId: child.id, originalTerm: 'Επίδομα Τέκνου (CY)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'RO' && age < 18) {
      const mo = age < 2 ? roTable.alocatieUnder2Monthly : roTable.alocatie2PlusMonthly;
      childItems.push({ code: 'ro_alocatie_stat', childId: child.id, originalTerm: 'Alocație de stat (RO)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'BG' && age < 18) {
      const mo = bgTable.childAllowanceMonthly;
      childItems.push({ code: 'bg_child_allowance', childId: child.id, originalTerm: 'Месечна помощ за дете (BG)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'EE' && age < 19) {
      const mo = i >= 2 ? eeTable.lapsetoetus3PlusMonthly : eeTable.lapsetoetusFirst2Monthly;
      childItems.push({ code: 'ee_lapsetoetus', childId: child.id, originalTerm: 'Lapsetoetus (EE)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'LV' && age < 18) {
      const idx = Math.min(2, Math.max(0, allChildren.length - 1));
      const mo = lvTable.gimenesPabalstsMonthly[idx];
      childItems.push({ code: 'lv_gimenes_pabalsts', childId: child.id, originalTerm: 'Ģimenes valsts pabalsts (LV)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'LT' && age < 18) {
      const mo = ltTable.vaikoPinigaiMonthly;
      childItems.push({ code: 'lt_vaiko_pinigai', childId: child.id, originalTerm: 'Vaiko pinigai (LT)', amountAnnual: round2(mo * 12), amountMonthly: mo, payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer') });
    } else if (country === 'CH') {
      const fzMonthly = resolveChFamilienzulageMonthly(
        chTable,
        age,
        i,
        context?.localRegion,
      ).amountMonthly;
      const fzAnnual = round2(fzMonthly * 12);
      childItems.push({
        code: 'ch_familienzulage',
        childId: child.id,
        originalTerm: 'Familienzulage',
        amountAnnual: fzAnnual,
        amountMonthly: round2(fzAnnual / 12),
        payoutShares: resolveRecipientShares(child.benefitRecipient, child, 'primary_carer'),
      });
    }

    for (const item of childItems) {
      items.push(item);
      for (const [party, share] of Object.entries(item.payoutShares)) {
        addPayout(party, item.amountAnnual * share);
      }
    }
    benefitsByChild.set(child.id, childItems);
  }

  const totalBenefitsAnnual = round2(items.reduce((acc, item) => acc + item.amountAnnual, 0));

  if (!payload.childBenefitsPoolMode) {
    return {
      country,
      currency,
      items,
      totalBenefitsAnnual,
      payoutTotalsByParty,
      poolEnabled: false,
      pool: null,
    };
  }

  // Alternative Child-Pool calculation
  const perChild: ChildBenefitPoolChildRow[] = [];
  const directChildTransfers: DirectedTransfer[] = [];
  const pairSignedFlows = new Map<string, { low: string; high: string; signed: number }>();
  let totalParentContributionsAnnual = 0;
  let totalPoolAnnual = 0;

  for (let i = 0; i < allChildren.length; i++) {
    const child = allChildren[i];
    const age = representativeAgeForChild(child, payload.year);
    const childItems = benefitsByChild.get(child.id) ?? [];
    const baseChild = baseResult.childSupport.perChild[i];

    // 1. Each participating parent's own income-percentage contribution C_p
    const contribs: Record<string, number> = {};
    for (const pid of child.parentIds) {
      const parentNet = parentMap.get(pid)?.netAnnual ?? 0;
      const breakdown = baseChild?.parentBreakdown[pid];
      if (payload.modelId === 'at_v1') {
        const tier = classifyAtAgeTier(age);
        const rbTier = classifyAtRegelbedarfTier(age);
        const luxCap =
          atTable.regelbedarfMonthly[rbTier] * 12 * AT_LUXUSGRENZE_MULTIPLIER[tier];
        const effectivePct =
          breakdown && breakdown.pct > 0 ? breakdown.pct : AT_BASE_PCT[tier];
        contribs[pid] = round2(Math.min(luxCap, parentNet * (effectivePct / 100)));
      } else if (payload.modelId === 'li_v1') {
        const tier = classifyLiAgeTier(age);
        const luxCap =
          liTable.regelbedarfMonthly[tier] * 12 * LI_LUXUSGRENZE_MULTIPLIER[tier];
        const effectivePct =
          breakdown && breakdown.pct > 0 ? breakdown.pct : LI_BASE_PCT[tier];
        contribs[pid] = round2(Math.min(luxCap, parentNet * (effectivePct / 100)));
      } else {
        contribs[pid] = round2(breakdown?.contribution ?? 0);
      }
    }

    // 2. Per-party benefit payouts R_p and R_child
    const receivedByParent: Record<string, number> = {};
    for (const pid of child.parentIds) receivedByParent[pid] = 0;
    let receivedByChild = 0;
    let childBenefitsTotal = 0;
    for (const item of childItems) {
      childBenefitsTotal += item.amountAnnual;
      for (const [party, share] of Object.entries(item.payoutShares)) {
        const val = item.amountAnnual * share;
        if (party === 'child') receivedByChild += val;
        else if (party in receivedByParent) receivedByParent[party] += val;
      }
    }

    const parentContribSum = round2(
      Object.values(contribs).reduce((acc, v) => acc + v, 0),
    );
    const poolTotalAnnual = round2(parentContribSum + childBenefitsTotal);
    totalParentContributionsAnnual = round2(totalParentContributionsAnnual + parentContribSum);
    totalPoolAnnual = round2(totalPoolAnnual + poolTotalAnnual);

    if (child.payoutMode === 'direct_to_child') {
      const childDirect: DirectedTransfer[] = [];
      for (const pid of child.parentIds) {
        const send = round2((contribs[pid] ?? 0) + (receivedByParent[pid] ?? 0));
        if (send >= EPS) {
          const transfer: DirectedTransfer = {
            from: pid,
            to: child.id,
            category: 'child',
            annualAmount: send,
            monthlyAmount: round2(send / 12),
            childId: child.id,
          };
          childDirect.push(transfer);
          directChildTransfers.push(transfer);
        }
      }
      perChild.push({
        childId: child.id,
        parentContributionsAnnual: parentContribSum,
        benefitsAnnual: round2(childBenefitsTotal),
        poolTotalAnnual,
        directChildTransfers: childDirect,
        interParentTransfers: [],
      });
    } else {
      const poolForParents = poolTotalAnnual - receivedByChild;
      const deltas: Record<string, number> = {};
      for (const pid of child.parentIds) {
        const share = child.parentShares[pid] ?? 0;
        deltas[pid] = (contribs[pid] ?? 0) + (receivedByParent[pid] ?? 0) - poolForParents * share;
      }
      const transfers = settleParentDeltas(deltas, child.id);
      for (const t of transfers) {
        const key = pairKey(t.from, t.to);
        const [low, high] = t.from < t.to ? [t.from, t.to] : [t.to, t.from];
        const cur = pairSignedFlows.get(key) ?? { low, high, signed: 0 };
        cur.signed += t.from === low ? t.annualAmount : -t.annualAmount;
        pairSignedFlows.set(key, cur);
      }
      perChild.push({
        childId: child.id,
        parentContributionsAnnual: parentContribSum,
        benefitsAnnual: round2(childBenefitsTotal),
        poolTotalAnnual,
        directChildTransfers: [],
        interParentTransfers: transfers,
      });
    }
  }

  const interParentTransfers: DirectedTransfer[] = [];
  for (const { low, high, signed } of pairSignedFlows.values()) {
    if (Math.abs(signed) < EPS) continue;
    const from = signed > 0 ? low : high;
    const to = signed > 0 ? high : low;
    const amount = round2(Math.abs(signed));
    interParentTransfers.push({
      from,
      to,
      category: 'child',
      annualAmount: amount,
      monthlyAmount: round2(amount / 12),
    });
  }

  const betweenParentsTransfer =
    interParentTransfers.find(
      (t) =>
        (t.from === 'parent_a' && t.to === 'parent_b') ||
        (t.from === 'parent_b' && t.to === 'parent_a'),
    ) ?? null;

  return {
    country,
    currency,
    items,
    totalBenefitsAnnual,
    payoutTotalsByParty,
    poolEnabled: true,
    pool: {
      totalParentContributionsAnnual,
      totalBenefitsAnnual,
      totalPoolAnnual,
      perChild,
      betweenParentsTransfer,
      interParentTransfers,
      directChildTransfers,
    },
  };
}

registerChildBenefitsCalculator(computeChildBenefitsSummary);
