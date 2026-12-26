import { deriveAgeInfoForYear } from '../birthDate';
import type {
  RulesetContext,
  RulesetTraceStep,
  RulesetWarning,
  V2RulesetAdapter,
  V2RulesetCalculationResult,
} from '../rulesetAdapter';
import type { IsoCountry } from '../types';
import {
  getAllV2Children,
  getAllV2Parents,
  type CurrencyCode,
  type NormalizedV2Child,
  type SpousalSketchCode,
  type V2ChildCalculation,
  type V2ChildParentBreakdown,
  type V2ExtraParent,
  type V2ScenarioPayload,
} from '../v2Types';
import {
  assembleRulesetResult,
  computeMultiParentFallbackChild,
  makeDirectedTransfer,
  normZero,
  RULESET_EPSILON,
} from './shared';

export interface DeclarativeYearTableBase {
  readonly year: number;
  readonly subsistenceFloorMonthly?: number;
}

export interface DeclarativeChildCalcContext<TTable extends DeclarativeYearTableBase> {
  readonly table: TTable;
  readonly child: NormalizedV2Child;
  readonly childIndex: number;
  readonly totalChildren: number;
  readonly age: number;
  readonly p1: string;
  readonly p2: string;
  readonly share1: number;
  readonly share2: number;
  readonly netAnnual1: number;
  readonly netAnnual2: number;
  readonly obligations1: number;
  readonly obligations2: number;
  readonly otherChildObligations1: number;
  readonly otherChildObligations2: number;
  readonly floorAnnual: number;
  readonly ownIncomeAnnual: number;
  readonly childCountByParent: Readonly<Record<string, number>>;
}

export interface DeclarativeRulesetSpec<TTable extends DeclarativeYearTableBase> {
  readonly modelId: V2RulesetAdapter['modelId'];
  readonly country: IsoCountry;
  readonly currency: CurrencyCode;
  readonly legalBasis: string;
  readonly tables: Readonly<Record<number, TTable>>;
  /** Optional accessor when a table uses a jurisdiction-specific floor field name. */
  readonly getSubsistenceFloorMonthly?: (table: TTable) => number;
  /** Optional override for the top-level jurisdiction info warning (defaults to `eu_national_model_info`). */
  readonly infoWarning?: (table: TTable) => RulesetWarning;
  /** Optional override for the subsistence floor warning (defaults to `eu_subsistence_floor_warning`). */
  readonly subsistenceWarning?: (table: TTable, floorMonthly: number) => RulesetWarning;
  /** Optional override for the special-needs info warning (defaults to `eu_special_needs_info`). */
  readonly specialNeedsWarning?: () => RulesetWarning;
  /** Optional override for the spousal sketch info warning (defaults to `eu_spousal_sketch_info`). */
  readonly spousalWarning?: (spousalPctLabel: number) => RulesetWarning;
  /** Optional trace code prefix (defaults to `spec.modelId`). */
  readonly traceCodePrefix?: string;
  /** Optional trace label builder (defaults to `<childId> (<country>)`). */
  readonly traceLabel?: (childId: string) => string;
  /** Optional statutory hard cap on total outgoing child support per parent as share of netAnnual (e.g. 0.5 for 50%). */
  readonly maxTotalNetShareForParent?: (
    table: TTable,
    parentChildCount: number,
  ) => number | undefined;
  /** Optional non-deductible child benefit name (emits `eu_benefit_non_deductible_info`). */
  readonly nonDeductibleBenefitName?: string;
  /** Spousal support post-child difference ratio (default 0.30). */
  readonly spousalRate?: number;
  /** Optional spousal sketch code (e.g. 'pl_30'). */
  readonly spousalSketchCode?: SpousalSketchCode;
  /**
   * Computes raw annual contributions `[c1, c2]` (before `direct_to_child` / care-share settlement
   * and before optional total-parent statutory cap). Optional `totalDemand` overrides `c1 + c2`.
   */
  readonly computeChildContribution: (
    ctx: DeclarativeChildCalcContext<TTable>,
  ) => { c1: number; c2: number; totalDemand?: number; formula?: string };
}

export function resolveYearTable<TTable extends { readonly year: number }>(
  tables: Readonly<Record<number, TTable>>,
  year: number,
): { table: TTable; fallbackUsed: boolean } {
  if (year in tables) {
    return { table: tables[year], fallbackUsed: false };
  }
  const years = Object.keys(tables).map(Number).sort((a, b) => a - b);
  const nearest = years.reduce((best, cur) =>
    Math.abs(cur - year) < Math.abs(best - year) ? cur : best,
  );
  return { table: tables[nearest], fallbackUsed: true };
}

export function approxAgeYears(child: NormalizedV2Child, referenceYear: number): number {
  if (child.birth) {
    const info = deriveAgeInfoForYear(child.birth, referenceYear);
    if (info) return info.ageAtYearEnd;
  }
  if (child.ageBracket === '0-2') return 1;
  if (child.ageBracket === '3-9') return 6;
  if (child.ageBracket === '10-18') return 14;
  return 18;
}

export function createDeclarativeRulesetAdapter<TTable extends DeclarativeYearTableBase>(
  spec: DeclarativeRulesetSpec<TTable>,
): V2RulesetAdapter {
  const calculate = (
    payload: V2ScenarioPayload,
    _context?: RulesetContext,
  ): V2RulesetCalculationResult => {
    const { table, fallbackUsed } = resolveYearTable(spec.tables, payload.year);
    const warnings: RulesetWarning[] = [];
    const trace: RulesetTraceStep[] = [];

    if (fallbackUsed) {
      warnings.push({
        code: 'table_year_fallback',
        severity: 'warning',
        message: `No ${spec.country} reference table for ${payload.year}; using ${table.year}.`,
        params: { year: payload.year, tableYear: table.year },
      });
    }

    warnings.push(
      spec.infoWarning
        ? spec.infoWarning(table)
        : {
            code: 'eu_national_model_info',
            severity: 'info',
            message: `${spec.country} orientation based on ${spec.legalBasis}.`,
            originalTerm: spec.legalBasis,
            params: { country: spec.country, basis: spec.legalBasis },
          },
    );

    if (spec.nonDeductibleBenefitName) {
      warnings.push({
        code: 'eu_benefit_non_deductible_info',
        severity: 'info',
        message: `${spec.country}: ${spec.nonDeductibleBenefitName} is not deducted from parent maintenance.`,
        originalTerm: spec.nonDeductibleBenefitName,
        params: { country: spec.country, benefitName: spec.nonDeductibleBenefitName },
      });
    }

    const allParents = getAllV2Parents(payload);
    const parentMap = new Map<string, V2ExtraParent>(allParents.map((p) => [p.id, p]));
    const allChildren = getAllV2Children(payload);
    const childCountByParent: Record<string, number> = {};
    const contribByParent: Record<string, number> = {};
    for (const p of allParents) {
      childCountByParent[p.id] = 0;
      contribByParent[p.id] = 0;
    }
    for (const child of allChildren) {
      for (const pid of child.parentIds) {
        childCountByParent[pid] = (childCountByParent[pid] ?? 0) + 1;
      }
    }

    const floorMonthly = spec.getSubsistenceFloorMonthly
      ? spec.getSubsistenceFloorMonthly(table)
      : (table.subsistenceFloorMonthly ?? 0);
    const floorAnnual = floorMonthly * 12;
    let floorWarned = false;
    const perChild: V2ChildCalculation[] = [];

    for (let idx = 0; idx < allChildren.length; idx++) {
      const child = allChildren[idx];
      if (child.parentIds.length >= 3) {
        warnings.push({
          code: 'multi_parent_national_fallback',
          severity: 'warning',
          message: `${child.id}: 3+ parents use proportional fallback settlement.`,
          params: { childId: child.id },
        });
        const fb = computeMultiParentFallbackChild(child, parentMap);
        for (const pid of child.parentIds) {
          contribByParent[pid] += fb.parentBreakdown[pid]?.contribution ?? 0;
        }
        perChild.push(fb);
        continue;
      }

      const [p1, p2] = child.parentIds;
      const share1 = child.parentShares[p1] ?? 0;
      const share2 = child.parentShares[p2] ?? 0;
      const netAnnual1 = Math.max(0, parentMap.get(p1)?.netAnnual ?? 0);
      const netAnnual2 = Math.max(0, parentMap.get(p2)?.netAnnual ?? 0);
      const otherChildObligations1 = parentMap.get(p1)?.otherChildObligations ?? 0;
      const otherChildObligations2 = parentMap.get(p2)?.otherChildObligations ?? 0;
      const obligations1 = (childCountByParent[p1] ?? 0) + otherChildObligations1;
      const obligations2 = (childCountByParent[p2] ?? 0) + otherChildObligations2;

      if (
        !floorWarned &&
        ((netAnnual1 > 0 && netAnnual1 <= floorAnnual) ||
          (netAnnual2 > 0 && netAnnual2 <= floorAnnual))
      ) {
        floorWarned = true;
        warnings.push(
          spec.subsistenceWarning
            ? spec.subsistenceWarning(table, floorMonthly)
            : {
                code: 'eu_subsistence_floor_warning',
                severity: 'warning',
                message: `${spec.country}: Income at or below subsistence floor (${floorMonthly} ${spec.currency}/mo).`,
                params: {
                  country: spec.country,
                  floorMonthly,
                  currency: spec.currency,
                },
              },
        );
      }

      const raw = spec.computeChildContribution({
        table,
        child,
        childIndex: idx,
        totalChildren: allChildren.length,
        age: approxAgeYears(child, payload.year),
        p1,
        p2,
        share1,
        share2,
        netAnnual1,
        netAnnual2,
        obligations1: Math.max(1, obligations1),
        obligations2: Math.max(1, obligations2),
        otherChildObligations1,
        otherChildObligations2,
        floorAnnual,
        ownIncomeAnnual: Math.max(0, child.ownIncomeAnnual ?? 0),
        childCountByParent,
      });

      const c1 = normZero(Math.max(0, raw.c1));
      const c2 = normZero(Math.max(0, raw.c2));
      const totalDemand = normZero(Math.max(0, raw.totalDemand ?? c1 + c2));
      const exp1 = normZero(totalDemand * share1);
      const exp2 = normZero(totalDemand * share2);
      const delta1 = normZero(c1 - exp1);
      const delta2 = normZero(c2 - exp2);

      const transfers = [];
      let direction: V2ChildCalculation['direction'] = 'balanced';
      if (child.payoutMode === 'direct_to_child') {
        if (c1 >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(p1, child.id, 'child', c1, child.id));
        }
        if (c2 >= RULESET_EPSILON) {
          transfers.push(makeDirectedTransfer(p2, child.id, 'child', c2, child.id));
        }
        direction = 'direct_to_child';
      } else if (delta1 >= RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(p1, p2, 'child', delta1, child.id));
        direction = p1 === 'parent_a' && p2 === 'parent_b' ? 'a_to_b' : 'multi_parent';
      } else if (delta1 <= -RULESET_EPSILON) {
        transfers.push(makeDirectedTransfer(p2, p1, 'child', normZero(-delta1), child.id));
        direction = p1 === 'parent_a' && p2 === 'parent_b' ? 'b_to_a' : 'multi_parent';
      }

      contribByParent[p1] += c1;
      contribByParent[p2] += c2;

      const parentBreakdown: Record<string, V2ChildParentBreakdown> = {
        [p1]: {
          pct: netAnnual1 > 0 ? Math.round((c1 / netAnnual1) * 1000) / 10 : 0,
          contribution: c1,
          careShare: share1,
          expectedByCare: exp1,
          delta: delta1,
        },
        [p2]: {
          pct: netAnnual2 > 0 ? Math.round((c2 / netAnnual2) * 1000) / 10 : 0,
          contribution: c2,
          careShare: share2,
          expectedByCare: exp2,
          delta: delta2,
        },
      };

      trace.push({
        code: `${spec.traceCodePrefix ?? spec.modelId}_child_${child.id}`,
        label: spec.traceLabel ? spec.traceLabel(child.id) : `${child.id} (${spec.country})`,
        value: totalDemand,
        formula: raw.formula ?? `${Math.round(c1)} + ${Math.round(c2)} ${spec.currency}/yr`,
      });

      perChild.push({
        childId: child.id,
        ...(child.ageBracket !== undefined ? { ageBracket: child.ageBracket } : {}),
        payoutMode: child.payoutMode,
        pctA: parentBreakdown.parent_a?.pct ?? 0,
        pctB: parentBreakdown.parent_b?.pct ?? 0,
        contributionA: parentBreakdown.parent_a?.contribution ?? 0,
        contributionB: parentBreakdown.parent_b?.contribution ?? 0,
        totalDemand,
        careShareA: parentBreakdown.parent_a?.careShare ?? 0,
        careShareB: parentBreakdown.parent_b?.careShare ?? 0,
        expectedByCareA: parentBreakdown.parent_a?.expectedByCare ?? 0,
        expectedByCareB: parentBreakdown.parent_b?.expectedByCare ?? 0,
        deltaA: parentBreakdown.parent_a?.delta ?? 0,
        direction,
        transfers,
        parentBreakdown,
      });
    }

    // Optional statutory hard cap per parent (e.g., HU 50%, RO 25%/33.3%/50%)
    if (spec.maxTotalNetShareForParent) {
      for (const p of allParents) {
        const count =
          (childCountByParent[p.id] ?? 0) + (p.otherChildObligations ?? 0);
        const capShare = spec.maxTotalNetShareForParent(table, Math.max(1, count));
        if (capShare === undefined || p.netAnnual <= RULESET_EPSILON) continue;
        const maxAnnual = normZero(p.netAnnual * capShare);
        const totalOut = perChild
          .flatMap((c) => c.transfers.filter((t) => t.from === p.id))
          .reduce((s, t) => s + t.annualAmount, 0);
        if (totalOut > maxAnnual + RULESET_EPSILON) {
          const factor = maxAnnual / totalOut;
          warnings.push({
            code: 'eu_statutory_cap_applied',
            severity: 'warning',
            message: `${p.id}: ${spec.country} statutory cap (${Math.round(capShare * 1000) / 10}%) applied to outgoing child support.`,
            params: {
              parentId: p.id,
              country: spec.country,
              capPct: Math.round(capShare * 1000) / 10,
            },
          });
          let newTotal = 0;
          for (let idx = 0; idx < perChild.length; idx++) {
            const c = perChild[idx];
            const updatedTransfers = c.transfers.map((t) =>
              t.from === p.id
                ? makeDirectedTransfer(t.from, t.to, t.category, t.annualAmount * factor, t.childId)
                : t,
            );
            const updatedBreakdown: Record<string, V2ChildParentBreakdown> = {};
            for (const [bid, info] of Object.entries(c.parentBreakdown)) {
              if (bid === p.id) {
                const scaled = normZero(info.contribution * factor);
                newTotal += scaled;
                updatedBreakdown[bid] = { ...info, contribution: scaled };
              } else {
                updatedBreakdown[bid] = { ...info };
              }
            }
            perChild[idx] = {
              ...c,
              transfers: updatedTransfers,
              parentBreakdown: updatedBreakdown,
              contributionA: updatedBreakdown.parent_a?.contribution ?? 0,
              contributionB: updatedBreakdown.parent_b?.contribution ?? 0,
              totalDemand: normZero(
                Object.values(updatedBreakdown).reduce((s, b) => s + b.contribution, 0),
              ),
            };
          }
          contribByParent[p.id] = normZero(newTotal);
        }
      }
    }

    warnings.push(
      spec.specialNeedsWarning
        ? spec.specialNeedsWarning()
        : {
            code: 'eu_special_needs_info',
            severity: 'info',
            message: `${spec.country}: Extraordinary / special child expenses are handled separately.`,
            params: { country: spec.country },
          },
    );

    const spousalRate = spec.spousalRate ?? 0.3;
    const spousalPctLabel = Math.round(spousalRate * 100);
    const sketchCode: SpousalSketchCode | undefined = spec.spousalSketchCode;

    return assembleRulesetResult({
      modelId: spec.modelId,
      currency: spec.currency,
      payload,
      allParents,
      perChild,
      childCountByParent,
      contribByParent,
      warnings,
      trace,
      computeSpousalAnnual: (sf, ss, bf, bs) => {
        const diff = Math.abs(bf - bs);
        const spousalWarn = spec.spousalWarning
          ? spec.spousalWarning(spousalPctLabel)
          : {
              code: 'eu_spousal_sketch_info',
              severity: 'info' as const,
              message: `${spec.country} spousal support sketch: ${spousalPctLabel}% of post-child difference.`,
              params: { country: spec.country, pct: spousalPctLabel },
            };
        if (!warnings.some((w) => w.code === spousalWarn.code)) {
          warnings.push(spousalWarn);
        }
        return {
          payer: bf >= bs ? sf : ss,
          annualAmount: normZero(diff * spousalRate),
          ...(sketchCode ? { sketchCode } : {}),
        };
      },
    });
  };

  return {
    modelId: spec.modelId,
    supportedCountries: [spec.country],
    defaultCurrency: spec.currency,
    calculate,
    warnings: (p, ctx) => calculate(p, ctx).warnings,
  };
}
