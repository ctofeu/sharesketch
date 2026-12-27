import {
  getAllV2Children,
  getAllV2Parents,
  type CurrencyCode,
  type V2ScenarioPayload,
} from './v2Types';

export interface SpecialNeedsParentShare {
  parentId: string;
  sharePct: number;
  annualAmount: number;
  monthlyAmount: number;
}

export interface SpecialNeedsChildSplit {
  childId: string;
  totalAnnual: number;
  totalMonthly: number;
  shares: readonly SpecialNeedsParentShare[];
}

export interface SpecialNeedsSummary {
  currency: CurrencyCode;
  items: readonly SpecialNeedsChildSplit[];
  totalAnnual: number;
  totalMonthly: number;
  totalsByParent: Readonly<Record<string, number>>;
}

function round2(value: number): number {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function round1(value: number): number {
  const rounded = Math.round(value * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Pure income-proportional split of optional per-child Sonderbedarf / Mehrbedarf.
 * Falls back to equal shares across participating parents when all net incomes are 0.
 * Kept strictly separate from ongoing child support transfers.
 */
export function computeSpecialNeedsSummary(
  payload: V2ScenarioPayload,
  currency: CurrencyCode,
): SpecialNeedsSummary {
  const allParents = getAllV2Parents(payload);
  const parentMap = new Map(allParents.map((p) => [p.id, p]));
  const allChildren = getAllV2Children(payload);

  const items: SpecialNeedsChildSplit[] = [];
  const totalsByParent: Record<string, number> = {};
  let totalAnnual = 0;

  for (const child of allChildren) {
    if (child.parentIds.length < 2) continue;
    const amount = child.specialNeedsAnnual ?? 0;
    if (!Number.isFinite(amount) || amount <= 0) continue;

    const cleanAmount = round2(amount);
    const parentIds = child.parentIds;
    const totalIncome = parentIds.reduce(
      (sum, pid) => sum + Math.max(0, parentMap.get(pid)?.netAnnual ?? 0),
      0,
    );

    let allocatedSum = 0;
    const shares: SpecialNeedsParentShare[] = parentIds.map((pid, idx) => {
      const ratio =
        totalIncome > 0
          ? Math.max(0, parentMap.get(pid)?.netAnnual ?? 0) / totalIncome
          : 1 / Math.max(1, parentIds.length);
      const annualShare =
        idx === parentIds.length - 1
          ? round2(Math.max(0, cleanAmount - allocatedSum))
          : round2(cleanAmount * ratio);
      allocatedSum += annualShare;
      totalsByParent[pid] = round2((totalsByParent[pid] ?? 0) + annualShare);
      return {
        parentId: pid,
        sharePct: round1(ratio * 100),
        annualAmount: annualShare,
        monthlyAmount: round2(annualShare / 12),
      };
    });

    totalAnnual = round2(totalAnnual + cleanAmount);
    items.push({
      childId: child.id,
      totalAnnual: cleanAmount,
      totalMonthly: round2(cleanAmount / 12),
      shares,
    });
  }

  return {
    currency,
    items,
    totalAnnual,
    totalMonthly: round2(totalAnnual / 12),
    totalsByParent,
  };
}
