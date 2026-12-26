import { useEffect, useState } from 'react';
import {
  daysInMonth,
  deriveAgeInfoForYear,
  formatBirthDate,
  parseBirthDate,
} from '../domain/birthDate';
import {
  SUPPORTED_CH_CANTON_CODES,
  SUPPORTED_US_STATE_CODES,
} from '../domain/regionCodes';
import { AGE_BRACKETS, type AgeBracket, type CountryPeriod } from '../domain/types';
import {
  addParentToChildShares,
  removeParentFromChildShares,
} from '../domain/v2Mutations';
import {
  getAllV2Children,
  getAllV2Parents,
  getAllV2Spousals,
  MAX_CHILDREN,
  MAX_PARENTS,
  MAX_SPOUSALS,
  type BenefitRecipient,
  type ChildPayoutMode,
  type CurrencyCode,
  type EmploymentStatus,
  type SpousalSupportInput,
  type V2CalculationResult,
  type V2ParentInput,
  type V2ParentTotals,
  type V2ScenarioPayload,
} from '../domain/v2Types';
import { applyWheelStep, useWheelStep } from '../hooks/useWheelStep';
import {
  compareNaturalId,
  formatChildName,
  formatFlowArrow,
  formatParentName,
} from '../i18n/entityLabels';
import { formatCurrency, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';
import { CareShareControl } from './CareShareControl';
import { MultiParentCareControl } from './MultiParentCareControl';
import { WheelNumberInput } from './WheelNumberInput';

interface ScenarioFormProps {
  payload: V2ScenarioPayload;
  result: V2CalculationResult;
  currency: CurrencyCode;
  countryPeriods: CountryPeriod[];
  localRegion: string;
  locale: Locale;
  ui: UiCatalog;
  onYearChange: (year: number) => void;
  onAgeBracketChange: (childIndex: number, ageBracket: AgeBracket | undefined) => void;
  onChildBirthChange: (childIndex: number, birth: string | undefined) => void;
  onParentNetChange: (parentId: string, value: number) => void;
  onParentExtraChange: (
    parentId: string,
    patch: Partial<Pick<V2ParentInput, 'employmentStatus' | 'livingCostAnnual' | 'otherChildObligations'>>,
  ) => void;
  onChildExtraChange: (
    childIndex: number,
    patch: {
      ownIncomeAnnual?: number;
      childcareCostAnnual?: number;
      specialNeedsAnnual?: number;
      benefitRecipient?: BenefitRecipient | undefined;
      taxCreditRecipient?: BenefitRecipient | undefined;
    },
  ) => void;
  onChildPctChange: (childIndex: number, parentId: string, value: number) => void;
  onCareShareAChange: (childIndex: number, careShareA: number) => void;
  onChildParentSharesChange: (childIndex: number, shares: Record<string, number>) => void;
  onAddParent: () => void;
  onRemoveParent: (parentId: string) => void;
  onPayoutModeChange: (childIndex: number, mode: ChildPayoutMode) => void;
  onAddChild: () => void;
  onRemoveChild: (childIndex: number) => void;
  onAddSpousal: () => void;
  onUpdateSpousal: (spousalIndex: number, spousal: SpousalSupportInput) => void;
  onRemoveSpousal: (spousalIndex: number) => void;
  onCountryPeriodsChange: (periods: CountryPeriod[]) => void;
  onLocalRegionChange: (region: string) => void;
  onCurrencyChange?: (currency: CurrencyCode) => void;
  savedGrossNetParentIds?: ReadonlySet<string>;
  onOpenGrossNet?: (parentId: string) => void;
}

function regionSuggestionsForCountry(code: string): readonly string[] {
  switch (code) {
    case 'CH':
      return SUPPORTED_CH_CANTON_CODES;
    case 'BE':
      return ['BE-DG', 'BE-WLG'];
    case 'IT':
      return ['IT-BZ'];
    case 'AT':
      return ['AT-1', 'AT-2', 'AT-3', 'AT-4', 'AT-5', 'AT-6', 'AT-7', 'AT-8', 'AT-9'];
    case 'DE':
      return ['DE-BW', 'DE-BY', 'DE-BE', 'DE-HH', 'DE-HE', 'DE-NI', 'DE-NW', 'DE-SN'];
    case 'GB':
      return ['GB-ENG', 'GB-SCT', 'GB-WLS', 'GB-NIR'];
    case 'US':
      return SUPPORTED_US_STATE_CODES;
    case 'CA':
      return ['CA-ON', 'CA-QC', 'CA-BC', 'CA-AB'];
    case 'AU':
      return ['AU-NSW', 'AU-VIC', 'AU-QLD', 'AU-WA'];
    case 'BA':
      return ['BA-BIH', 'BA-SRP', 'BA-BRC'];
    default:
      return [];
  }
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function formatParentCashSummary(
  totals: V2ParentTotals | undefined,
  locale: Locale,
  currency: CurrencyCode,
  ui: UiCatalog,
): string {
  if (!totals || (totals.totalCashOutgoing === 0 && totals.totalCashIncoming === 0)) {
    return formatCurrency(0, locale, currency);
  }
  if (totals.totalCashOutgoing > 0 && totals.totalCashIncoming > 0) {
    return `${ui.cashPaysPrefix} ${formatCurrency(totals.totalCashOutgoing, locale, currency)} · ${ui.cashReceivesPrefix} ${formatCurrency(totals.totalCashIncoming, locale, currency)}`;
  }
  if (totals.totalCashOutgoing > 0) {
    return `${ui.cashPaysPrefix} ${formatCurrency(totals.totalCashOutgoing, locale, currency)}`;
  }
  return `${ui.cashReceivesPrefix} ${formatCurrency(totals.totalCashIncoming, locale, currency)}`;
}

export function ScenarioForm({
  payload,
  result,
  currency,
  countryPeriods,
  localRegion,
  locale,
  ui,
  onYearChange,
  onAgeBracketChange,
  onChildBirthChange,
  onParentNetChange,
  onParentExtraChange,
  onChildExtraChange,
  onChildPctChange,
  onCareShareAChange,
  onChildParentSharesChange,
  onAddParent,
  onRemoveParent,
  onPayoutModeChange,
  onAddChild,
  onRemoveChild,
  onAddSpousal,
  onUpdateSpousal,
  onRemoveSpousal,
  onCountryPeriodsChange,
  onLocalRegionChange,
  onCurrencyChange,
  savedGrossNetParentIds,
  onOpenGrossNet,
}: ScenarioFormProps) {
  const [yearDraft, setYearDraft] = useState<string>(() => String(payload.year));
  const [activeChildIndex, setActiveChildIndex] = useState<number>(0);
  const [activeSpousalIndex, setActiveSpousalIndex] = useState<number>(0);
  const [activeTabKind, setActiveTabKind] = useState<'child' | 'spousal'>('child');
  const [expandedInactiveParents, setExpandedInactiveParents] = useState<Record<string, boolean>>({});
  const [ageModeByChild, setAgeModeByChild] = useState<Record<string, 'bracket' | 'birth'>>({});
  const [birthYearDraft, setBirthYearDraft] = useState<string>('');
  const [pendingSingleSpouse, setPendingSingleSpouse] = useState<string | null>(null);
  const [incomeInputPeriod, setIncomeInputPeriod] = useState<'annual' | 'monthly'>('annual');

  const allParents = getAllV2Parents(payload);
  const allChildren = getAllV2Children(payload);
  const allSpousals = getAllV2Spousals(payload);
  const safeChildIndex = Math.min(activeChildIndex, allChildren.length - 1);
  const safeSpousalIndex =
    allSpousals.length > 0 ? Math.min(activeSpousalIndex, allSpousals.length - 1) : 0;
  const activeChild = allChildren[safeChildIndex];
  const activeChildResult = result.childSupport.perChild[safeChildIndex];
  const isNationalModel = payload.modelId !== 'generic_v1' && payload.modelId !== 'at_stub';
  const usesOtherChildObligations =
    payload.modelId === 'at_v1' ||
    payload.modelId === 'de_v1' ||
    payload.modelId === 'li_v1' ||
    payload.modelId === 'fr_v1' ||
    payload.modelId === 'nl_v1' ||
    payload.modelId === 'uk_v1' ||
    payload.modelId === 'us_v1' ||
    payload.modelId === 'ca_v1' ||
    payload.modelId === 'au_v1' ||
    payload.modelId === 'nz_v1' ||
    payload.modelId === 'hr_v1';
  const usesChildcareCost =
    payload.modelId === 'de_v1' ||
    payload.modelId === 'ch_v1' ||
    payload.modelId === 'lu_v1' ||
    payload.modelId === 'be_v1' ||
    payload.modelId === 'it_v1' ||
    payload.modelId === 'fr_v1' ||
    payload.modelId === 'nl_v1' ||
    payload.modelId === 'ie_v1' ||
    payload.modelId === 'mt_v1' ||
    payload.modelId === 'us_v1' ||
    payload.modelId === 'ca_v1';
  const hasActiveRegionalEffect =
    payload.modelId === 'ch_v1' ||
    payload.modelId === 'be_v1' ||
    payload.modelId === 'it_v1' ||
    payload.modelId === 'us_v1';
  const showBenefitRecipient = isNationalModel || payload.childBenefitsPoolMode === true;
  const showTaxCreditRecipient =
    payload.modelId === 'at_v1' ||
    payload.modelId === 'at_stub' ||
    (payload.modelId === 'generic_v1' &&
      payload.childBenefitsPoolMode === true &&
      (countryPeriods[0]?.[0] ?? 'AT') === 'AT');
  const fmt = (amount: number) => formatCurrency(amount, locale, currency);
  const ageWheelRef = useWheelStep<HTMLSelectElement>((deltaSteps) => {
    const currentIndex = ageOptions.indexOf(activeChild.ageBracket);
    const safeIndex = currentIndex >= 0 ? currentIndex : 0;
    const nextIndex = applyWheelStep(safeIndex, deltaSteps, {
      step: 1,
      min: 0,
      max: ageOptions.length - 1,
      decimals: 0,
    });
    onAgeBracketChange(safeChildIndex, ageOptions[nextIndex]);
  });

  const formatAutoObligations = (pid: string): string => {
    const childCount = allChildren.filter((c) => c.parentIds.includes(pid)).length;
    const spousalCount = allSpousals.filter((s) => s.spouseIds.includes(pid)).length;
    const parts: string[] = [
      `${childCount} ${childCount === 1 ? ui.obligationChildSingular : ui.obligationChildPlural}`,
    ];
    if (spousalCount > 0) {
      parts.push(
        `${spousalCount} ${spousalCount === 1 ? ui.obligationSpousalSingular : ui.obligationSpousalPlural}`,
      );
    }
    return parts.join(' · ');
  };

  const renderNetFieldHeader = (htmlFor: string, parentId: string) => (
    <div className="net-field-header">
      <label htmlFor={htmlFor}>
        {incomeInputPeriod === 'monthly' ? ui.netMonthlyLabel : ui.netAnnualLabel} ({currency})
      </label>
      {onOpenGrossNet && (
        <button
          type="button"
          className={`btn-inline-calc${savedGrossNetParentIds?.has(parentId) ? ' has-saved' : ''}`}
          title={ui.grossNetTriggerTitle}
          onClick={() => onOpenGrossNet(parentId)}
        >
          {ui.btnOpenGrossNet}
        </button>
      )}
    </div>
  );

  const renderIncomePeriodHint = (netAnnual: number) => {
    if (netAnnual <= 0) return null;
    if (incomeInputPeriod === 'monthly') {
      return (
        <span className="hint-text income-period-hint">
          = {fmt(netAnnual)} {ui.grossNetPerYearSuffix}
        </span>
      );
    }
    return (
      <span className="hint-text income-period-hint">
        ≈ {fmt(netAnnual / 12)} {ui.grossNetPerMonthSuffix}
      </span>
    );
  };

  const renderNationalParentFields = (pid: string, parentData: V2ParentInput) => {
    if (!isNationalModel) return null;
    return (
      <>
        {payload.modelId === 'de_v1' && (
          <div className="field">
            <label htmlFor={`${pid}-employment`}>{ui.employmentStatusLabel}</label>
            <select
              id={`${pid}-employment`}
              value={parentData.employmentStatus ?? 'employed'}
              onChange={(e) =>
                onParentExtraChange(pid, {
                  employmentStatus: e.target.value as EmploymentStatus,
                })
              }
            >
              <option value="employed">{ui.employmentEmployed}</option>
              <option value="not_employed">{ui.employmentNotEmployed}</option>
            </select>
          </div>
        )}
        {payload.modelId === 'ch_v1' && (
          <div className="field">
            <label htmlFor={`${pid}-living`}>
              {ui.livingCostAnnualLabel} ({currency})
            </label>
            <WheelNumberInput
              id={`${pid}-living`}
              min={0}
              step={100}
              shiftStep={1000}
              value={parentData.livingCostAnnual ?? 0}
              onValueChange={(next) =>
                onParentExtraChange(pid, { livingCostAnnual: next })
              }
            />
          </div>
        )}
        {usesOtherChildObligations && (
          <>
            <div className="parent-card-preview">
              <span>{ui.autoObligationsLabel}</span>
              <strong>{formatAutoObligations(pid)}</strong>
            </div>
            <div className="field">
              <label htmlFor={`${pid}-other-obl`}>{ui.otherChildObligationsLabel}</label>
              <WheelNumberInput
                id={`${pid}-other-obl`}
                min={0}
                max={20}
                step={1}
                value={parentData.otherChildObligations ?? 0}
                onValueChange={(next) =>
                  onParentExtraChange(pid, { otherChildObligations: Math.round(next) })
                }
              />
              <span className="hint-text">{ui.autoObligationsHint}</span>
            </div>
          </>
        )}
      </>
    );
  };
  const activeSpousal = allSpousals[safeSpousalIndex];
  const activeSpousalResult = result.spousalSupport.claims[safeSpousalIndex];
  const hasMultipleChildren = allChildren.length > 1;
  const hasMultipleSpousals = allSpousals.length > 1;
  const hasExtraParents = allParents.length > 2;

  const spousalEnabled = allSpousals.length > 0;
  const spousalMode = activeSpousal?.mode ?? 'income_diff_pct';
  const spousalManualAnnual = activeSpousal?.manualAnnual ?? 0;
  const spousalDiffPct = activeSpousal?.diffPct ?? 20;
  const activeSpouseIds: readonly [string, string] = activeSpousal?.spouseIds ?? [
    'parent_a',
    'parent_b',
  ];
  const [spouseFirst, spouseSecond] = activeSpouseIds;
  const spousalManualPayer =
    activeSpousal?.manualPayer === spouseSecond ? spouseSecond : spouseFirst;
  const spouseIdsKey = activeSpouseIds.join('|');

  const parsedBirth = activeChild.birth ? parseBirthDate(activeChild.birth) : null;
  const activeAgeMode: 'bracket' | 'birth' =
    ageModeByChild[activeChild.id] ?? (activeChild.birth ? 'birth' : 'bracket');
  const birthAgeInfo = activeChild.birth
    ? deriveAgeInfoForYear(activeChild.birth, payload.year)
    : null;
  const maxBirthDay =
    parsedBirth && parsedBirth.month !== undefined
      ? daysInMonth(parsedBirth.year, parsedBirth.month)
      : 0;

  useEffect(() => {
    setYearDraft(String(payload.year));
  }, [payload.year]);

  useEffect(() => {
    if (activeChildIndex > allChildren.length - 1) {
      setActiveChildIndex(Math.max(0, allChildren.length - 1));
    }
  }, [activeChildIndex, allChildren.length]);

  useEffect(() => {
    if (activeSpousalIndex > Math.max(0, allSpousals.length - 1)) {
      setActiveSpousalIndex(Math.max(0, allSpousals.length - 1));
    }
  }, [activeSpousalIndex, allSpousals.length]);

  useEffect(() => {
    setExpandedInactiveParents({});
  }, [safeChildIndex, safeSpousalIndex, activeTabKind]);

  useEffect(() => {
    if (!spousalEnabled && activeTabKind === 'spousal') {
      setActiveTabKind('child');
    }
  }, [spousalEnabled, activeTabKind]);

  useEffect(() => {
    setBirthYearDraft(parsedBirth ? String(parsedBirth.year) : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChild.id, parsedBirth?.year]);

  useEffect(() => {
    if (activeTabKind !== 'spousal' || !hasExtraParents) {
      setPendingSingleSpouse(null);
    }
  }, [activeTabKind, hasExtraParents, safeSpousalIndex, spouseIdsKey]);

  const ageOptions: readonly (AgeBracket | undefined)[] = [undefined, ...AGE_BRACKETS];

  const yearWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const nextYear = applyWheelStep(payload.year, deltaSteps, {
      step: 1,
      min: 1900,
      max: 2200,
      decimals: 0,
    });
    onYearChange(nextYear);
    setYearDraft(String(nextYear));
  });

  const birthYearWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const baseYear = parsedBirth?.year ?? payload.year - 10;
    const nextYear = applyWheelStep(baseYear, deltaSteps, {
      step: 1,
      min: 1900,
      max: 2200,
      decimals: 0,
    });
    const formatted = formatBirthDate({
      year: nextYear,
      month: parsedBirth?.month,
      day: parsedBirth?.day,
    });
    setBirthYearDraft(String(nextYear));
    if (formatted) onChildBirthChange(safeChildIndex, formatted);
  }, activeTabKind === 'child' && activeAgeMode === 'birth');

  const birthMonthWheelRef = useWheelStep<HTMLSelectElement>((deltaSteps) => {
    if (!parsedBirth) return;
    const cur = parsedBirth.month ?? 0;
    const next = applyWheelStep(cur, deltaSteps, { step: 1, min: 0, max: 12, decimals: 0 });
    const formatted = formatBirthDate({
      year: parsedBirth.year,
      month: next === 0 ? null : next,
      day: next === 0 ? null : parsedBirth.day,
    });
    if (formatted) onChildBirthChange(safeChildIndex, formatted);
  }, activeTabKind === 'child' && activeAgeMode === 'birth' && parsedBirth !== null);

  const birthDayWheelRef = useWheelStep<HTMLSelectElement>((deltaSteps) => {
    if (!parsedBirth || parsedBirth.month === undefined) return;
    const cur = parsedBirth.day ?? 0;
    const next = applyWheelStep(cur, deltaSteps, { step: 1, min: 0, max: maxBirthDay, decimals: 0 });
    const formatted = formatBirthDate({
      year: parsedBirth.year,
      month: parsedBirth.month,
      day: next === 0 ? null : next,
    });
    if (formatted) onChildBirthChange(safeChildIndex, formatted);
  }, activeTabKind === 'child' && activeAgeMode === 'birth' && maxBirthDay > 0);

  const buildSpousalPatch = (
    override: Partial<SpousalSupportInput>,
    nextPair?: readonly [string, string],
  ): SpousalSupportInput => {
    const rawPair = nextPair ?? activeSpouseIds;
    const sorted = [...rawPair].sort(compareNaturalId);
    const pair: [string, string] = [sorted[0], sorted[1]];
    const isStandard = pair[0] === 'parent_a' && pair[1] === 'parent_b';
    const nextMode = override.mode ?? spousalMode;
    const base: SpousalSupportInput = {
      enabled: true,
      mode: nextMode,
      ...(!isStandard ? { parentIds: pair } : {}),
    };
    if (nextMode === 'manual') {
      const candidatePayer = override.manualPayer ?? spousalManualPayer;
      base.manualAnnual = override.manualAnnual ?? spousalManualAnnual;
      base.manualPayer =
        candidatePayer === pair[0] || candidatePayer === pair[1] ? candidatePayer : pair[0];
    } else {
      base.diffPct = override.diffPct ?? spousalDiffPct;
    }
    return base;
  };

  const spousalManualWheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    const next = applyWheelStep(spousalManualAnnual, deltaSteps, {
      step: event.shiftKey ? 1000 : 100,
      min: 0,
      decimals: 0,
    });
    onUpdateSpousal(safeSpousalIndex, buildSpousalPatch({ mode: 'manual', manualAnnual: next }));
  }, activeTabKind === 'spousal' && spousalEnabled && spousalMode === 'manual');

  const spousalDiffWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const next = applyWheelStep(spousalDiffPct, deltaSteps, {
      step: 1,
      min: 0,
      max: 100,
      decimals: 1,
    });
    onUpdateSpousal(
      safeSpousalIndex,
      buildSpousalPatch({ mode: 'income_diff_pct', diffPct: next }),
    );
  }, activeTabKind === 'spousal' && spousalEnabled && spousalMode === 'income_diff_pct');

  const isDirectToChild = activeChild.payoutMode === 'direct_to_child';
  const isStandardAB =
    activeChild.parentIds.length === 2 &&
    activeChild.parentIds.includes('parent_a') &&
    activeChild.parentIds.includes('parent_b');
  const activeParentPair = activeChild.parentIds.length === 2 ? activeChild.parentIds : null;

  const hasMidYearSwitch = countryPeriods.length >= 2;
  const period1: CountryPeriod = countryPeriods[0] ?? ['AT'];
  const period2: CountryPeriod = countryPeriods[1] ?? ['DE', `${payload.year}-07`, `${payload.year}-12`];
  const regionSuggestions = regionSuggestionsForCountry(period1[0]);

  const renderRegionField = () => (
    <div className="field">
      <label htmlFor="region-local">
        <span>{ui.regionLocalLabel}</span>
        <span className="badge badge-local">{ui.regionLocalBadge}</span>
      </label>
      <input
        id="region-local"
        type="text"
        list={regionSuggestions.length > 0 ? 'region-suggestions' : undefined}
        maxLength={6}
        value={localRegion}
        placeholder={
          regionSuggestions.length > 0 ? regionSuggestions[0] : ui.regionLocalPlaceholder
        }
        onChange={(e) => onLocalRegionChange(e.target.value.toUpperCase())}
      />
      {regionSuggestions.length > 0 && (
        <datalist id="region-suggestions">
          {regionSuggestions.map((code) => (
            <option key={code} value={code} />
          ))}
        </datalist>
      )}
      <span className="hint-text">
        {period1[0] === 'AT'
          ? ui.regionHintAt
          : period1[0] === 'DE'
            ? ui.regionHintDe
            : period1[0] === 'CH'
              ? ui.regionHintCh
              : period1[0] === 'LI'
                ? ui.regionHintLi
                : period1[0] === 'LU'
                  ? ui.regionHintLu
                  : period1[0] === 'BE'
                    ? ui.regionHintBe
                    : period1[0] === 'IT'
                      ? ui.regionHintIt
                      : period1[0] === 'FR'
                        ? ui.regionHintFr
                        : period1[0] === 'NL'
                          ? ui.regionHintNl
                          : period1[0] === 'IE'
                            ? ui.regionHintIe
                            : period1[0] === 'MT'
                              ? ui.regionHintMt
                              : period1[0] === 'GB'
                                ? ui.regionHintGb
                                : period1[0] === 'US'
                                  ? ui.regionHintUs
                                  : period1[0] === 'CA'
                                    ? ui.regionHintCa
                                    : period1[0] === 'AU'
                                      ? ui.regionHintAu
                                      : ui.regionHintGeneric}
      </span>
    </div>
  );

  const handlePrimaryCountryChange = (raw: string) => {
    const code = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    if (!hasMidYearSwitch) {
      onCountryPeriodsChange([[code || 'AT']]);
    } else {
      onCountryPeriodsChange([[code || 'AT', period1[1], period1[2]], period2]);
    }
  };

  const handleToggleMidYear = (enabled: boolean) => {
    if (enabled) {
      const p1Country = period1[0] || 'AT';
      const p2Country = p1Country === 'DE' ? 'AT' : 'DE';
      onCountryPeriodsChange([
        [p1Country, `${payload.year}-01`, `${payload.year}-06`],
        [p2Country, `${payload.year}-07`, `${payload.year}-12`],
      ]);
    } else {
      onCountryPeriodsChange([[period1[0] || 'AT']]);
    }
  };

  const handlePeriodUpdate = (index: 0 | 1, part: 0 | 1 | 2, raw: string) => {
    const next: CountryPeriod[] = [[...period1], [...period2]];
    if (part === 0) {
      next[index][0] = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    } else {
      next[index][part] = raw.trim() || undefined;
    }
    onCountryPeriodsChange(next);
  };

  const handleToggleParentParticipation = (parentId: string, included: boolean) => {
    if (included) {
      if (activeChild.parentIds.includes(parentId)) return;
      // New parent joins with share = 0; existing shares stay untouched
      onChildParentSharesChange(
        safeChildIndex,
        addParentToChildShares(activeChild.parentShares, parentId),
      );
    } else {
      const next = removeParentFromChildShares(activeChild.parentShares, parentId);
      if (next) {
        setExpandedInactiveParents((prev) => ({ ...prev, [parentId]: false }));
        onChildParentSharesChange(safeChildIndex, next);
      }
    }
  };

  const toggleInactiveParentExpanded = (parentId: string) => {
    setExpandedInactiveParents((prev) => ({
      ...prev,
      [parentId]: !prev[parentId],
    }));
  };

  const displayedSpouseIds: readonly string[] = pendingSingleSpouse
    ? [pendingSingleSpouse]
    : activeSpouseIds;

  const handleToggleSpouseParticipation = (parentId: string, included: boolean) => {
    if (!hasExtraParents) return;
    if (included) {
      if (displayedSpouseIds.includes(parentId)) return;
      if (pendingSingleSpouse) {
        const pair = [pendingSingleSpouse, parentId].sort(compareNaturalId) as [string, string];
        setPendingSingleSpouse(null);
        onUpdateSpousal(safeSpousalIndex, buildSpousalPatch({}, pair));
      } else {
        const pair = [activeSpouseIds[0], parentId].sort(compareNaturalId) as [string, string];
        onUpdateSpousal(safeSpousalIndex, buildSpousalPatch({}, pair));
      }
    } else {
      if (displayedSpouseIds.length <= 1) return;
      const remaining = displayedSpouseIds.find((id) => id !== parentId);
      if (remaining) {
        setPendingSingleSpouse(remaining);
        setExpandedInactiveParents((prev) => ({ ...prev, [parentId]: false }));
      }
    }
  };

  const parentAIncluded = activeChild.parentIds.includes('parent_a');
  const parentBIncluded = activeChild.parentIds.includes('parent_b');
  const isParentACollapsed = hasExtraParents && !parentAIncluded && !expandedInactiveParents.parent_a;
  const isParentBCollapsed = hasExtraParents && !parentBIncluded && !expandedInactiveParents.parent_b;
  const collapseToggleLabel = (collapsed: boolean, name: string) =>
    `${name}: ${collapsed ? ui.expandLabel : ui.collapseLabel}`;
  const activeChildLabel = formatChildName(activeChild.id, locale);
  const spouseFlowAToBLabel = formatFlowArrow(spouseFirst, spouseSecond, locale);
  const spouseFlowBToALabel = formatFlowArrow(spouseSecond, spouseFirst, locale);

  return (
    <section className="panel" aria-labelledby="inputs-heading">
      <div className="panel-heading" style={{ flexWrap: 'wrap' }}>
        <h2 id="inputs-heading" className="panel-heading-inline">
          <span>{ui.sectionInputsBase} (</span>
          <input
            ref={yearWheelRef}
            id="scenario-year"
            className="heading-year-input"
            type="number"
            min={1900}
            max={2200}
            step={1}
            aria-label={ui.yearLabel}
            value={yearDraft}
            onChange={(e) => {
              const raw = e.target.value;
              setYearDraft(raw);
              if (raw.trim() === '') return;
              const num = Number(raw);
              if (Number.isInteger(num) && num >= 1900 && num <= 2200) {
                onYearChange(num);
              }
            }}
            onBlur={() => {
              const num = Number(yearDraft);
              if (yearDraft.trim() === '' || !Number.isFinite(num)) {
                setYearDraft(String(payload.year));
                return;
              }
              const clamped = Math.round(clamp(num, 1900, 2200));
              onYearChange(clamped);
              setYearDraft(String(clamped));
            }}
          />
          <span>)</span>
        </h2>
        <div className="header-actions" style={{ gap: 6 }}>
          <div className="segmented-toggle" role="group" aria-label={ui.incomeInputModeLabel}>
            <button
              type="button"
              className={incomeInputPeriod === 'annual' ? 'active' : ''}
              aria-pressed={incomeInputPeriod === 'annual'}
              onClick={() => setIncomeInputPeriod('annual')}
            >
              {ui.incomeInputAnnual}
            </button>
            <button
              type="button"
              className={incomeInputPeriod === 'monthly' ? 'active' : ''}
              aria-pressed={incomeInputPeriod === 'monthly'}
              onClick={() => setIncomeInputPeriod('monthly')}
            >
              {ui.incomeInputMonthly}
            </button>
          </div>
          {allParents.length < MAX_PARENTS && (
            <button type="button" className="btn btn-sm" onClick={onAddParent}>
              {ui.btnAddParent}
            </button>
          )}
        </div>
      </div>

      <div className="child-tabs-section">
        <div className="tab-strip">
          <div className="tab-list-inner" role="tablist" aria-label={ui.childCountBadge}>
          {allChildren.map((child, idx) => (
            <div
              key={child.id}
              role="presentation"
              className={`tab-item ${activeTabKind === 'child' && idx === safeChildIndex ? 'active' : ''}`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTabKind === 'child' && idx === safeChildIndex}
                className="tab-btn"
                onClick={() => {
                  setActiveTabKind('child');
                  setActiveChildIndex(idx);
                }}
              >
                {formatChildName(child.id, locale)}
                {child.ageBracket ? ` (${child.ageBracket})` : ''}
                {child.payoutMode === 'direct_to_child' ? ' →' : ''}
              </button>
              {hasMultipleChildren && (
                <button
                  type="button"
                  className="tab-close"
                  aria-label={`${ui.btnRemoveChild} ${formatChildName(child.id, locale)}`}
                  title={ui.btnRemoveChild}
                  onClick={() => {
                    onRemoveChild(idx);
                    if (safeChildIndex >= allChildren.length - 1 && safeChildIndex > 0) {
                      setActiveChildIndex(safeChildIndex - 1);
                    } else if (idx < safeChildIndex && safeChildIndex > 0) {
                      setActiveChildIndex(safeChildIndex - 1);
                    }
                  }}
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {allSpousals.map((sp, idx) => {
            const label = hasMultipleSpousals
              ? `${ui.spousalTabLabel} ${idx + 1}`
              : ui.spousalTabLabel;
            return (
              <div
                key={sp.id}
                role="presentation"
                className={`tab-item tab-spousal ${activeTabKind === 'spousal' && idx === safeSpousalIndex ? 'active' : ''}`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTabKind === 'spousal' && idx === safeSpousalIndex}
                  className="tab-btn"
                  onClick={() => {
                    setActiveTabKind('spousal');
                    setActiveSpousalIndex(idx);
                  }}
                >
                  {label}
                </button>
                <button
                  type="button"
                  className="tab-close"
                  aria-label={`${ui.btnRemoveSpousalTab} ${label}`}
                  title={ui.btnRemoveSpousalTab}
                  onClick={() => {
                    onRemoveSpousal(idx);
                    if (allSpousals.length <= 1) {
                      setActiveTabKind('child');
                      setActiveSpousalIndex(0);
                    } else if (safeSpousalIndex >= allSpousals.length - 1 && safeSpousalIndex > 0) {
                      setActiveSpousalIndex(safeSpousalIndex - 1);
                    } else if (idx < safeSpousalIndex && safeSpousalIndex > 0) {
                      setActiveSpousalIndex(safeSpousalIndex - 1);
                    }
                  }}
                >
                  ×
                </button>
              </div>
            );
          })}
          </div>
          {allChildren.length < MAX_CHILDREN && (
            <button
              type="button"
              className="tab-add-btn"
              onClick={() => {
                onAddChild();
                setActiveChildIndex(allChildren.length);
                setActiveTabKind('child');
              }}
            >
              {ui.btnAddChild}
            </button>
          )}
          {allSpousals.length < MAX_SPOUSALS && (
            <button
              type="button"
              className="tab-add-btn tab-add-spousal"
              onClick={() => {
                onAddSpousal();
                setActiveSpousalIndex(allSpousals.length);
                setActiveTabKind('spousal');
              }}
            >
              {ui.btnAddSpousalTab}
            </button>
          )}
        </div>

        <div className="child-tab-panel" role="tabpanel">
          {activeTabKind === 'child' ? (
            <>
              <div className="field">
                <div className="age-field-header">
                  <label htmlFor={activeAgeMode === 'bracket' ? 'child-age-bracket' : 'child-birth-year'}>
                    {hasMultipleChildren
                      ? `${activeAgeMode === 'bracket' ? ui.ageBracketLabel : ui.ageModeBirth} (${activeChildLabel})`
                      : activeAgeMode === 'bracket'
                        ? ui.ageBracketLabel
                        : ui.ageModeBirth}
                  </label>
                  <div className="segmented-toggle" role="group" aria-label={ui.ageBracketLabel}>
                    <button
                      type="button"
                      className={activeAgeMode === 'bracket' ? 'active' : ''}
                      aria-pressed={activeAgeMode === 'bracket'}
                      onClick={() => {
                        setAgeModeByChild((prev) => ({ ...prev, [activeChild.id]: 'bracket' }));
                        if (activeChild.birth !== undefined) {
                          onChildBirthChange(safeChildIndex, undefined);
                        }
                      }}
                    >
                      {ui.ageModeBracket}
                    </button>
                    <button
                      type="button"
                      className={activeAgeMode === 'birth' ? 'active' : ''}
                      aria-pressed={activeAgeMode === 'birth'}
                      onClick={() => {
                        setAgeModeByChild((prev) => ({ ...prev, [activeChild.id]: 'birth' }));
                      }}
                    >
                      {ui.ageModeBirth}
                    </button>
                  </div>
                </div>

                {activeAgeMode === 'bracket' ? (
                  <select
                    ref={ageWheelRef}
                    id="child-age-bracket"
                    value={activeChild.ageBracket ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      onAgeBracketChange(safeChildIndex, val ? (val as AgeBracket) : undefined);
                    }}
                  >
                    <option value="">{ui.ageBracketNone}</option>
                    {AGE_BRACKETS.map((bracket) => (
                      <option key={bracket} value={bracket}>
                        {bracket}
                      </option>
                    ))}
                  </select>
                ) : (
                  <>
                    <div className="birth-date-grid">
                      <div className="field">
                        <label htmlFor="child-birth-year">{ui.birthYearLabel}</label>
                        <input
                          ref={birthYearWheelRef}
                          id="child-birth-year"
                          type="number"
                          min={1900}
                          max={2200}
                          step={1}
                          placeholder={String(payload.year - 10)}
                          value={birthYearDraft}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setBirthYearDraft(raw);
                            if (raw.trim() === '') {
                              onChildBirthChange(safeChildIndex, undefined);
                              return;
                            }
                            const num = Number(raw);
                            if (Number.isInteger(num) && num >= 1900 && num <= 2200) {
                              const formatted = formatBirthDate({
                                year: num,
                                month: parsedBirth?.month,
                                day: parsedBirth?.day,
                              });
                              if (formatted) onChildBirthChange(safeChildIndex, formatted);
                            }
                          }}
                          onBlur={() => {
                            if (birthYearDraft.trim() === '') {
                              onChildBirthChange(safeChildIndex, undefined);
                              return;
                            }
                            const num = Number(birthYearDraft);
                            if (!Number.isFinite(num)) {
                              setBirthYearDraft(parsedBirth ? String(parsedBirth.year) : '');
                              return;
                            }
                            const clamped = Math.round(clamp(num, 1900, 2200));
                            setBirthYearDraft(String(clamped));
                            const formatted = formatBirthDate({
                              year: clamped,
                              month: parsedBirth?.month,
                              day: parsedBirth?.day,
                            });
                            if (formatted) onChildBirthChange(safeChildIndex, formatted);
                          }}
                        />
                      </div>

                      <div className="field">
                        <label htmlFor="child-birth-month">{ui.birthMonthLabel}</label>
                        <select
                          ref={birthMonthWheelRef}
                          id="child-birth-month"
                          disabled={!parsedBirth}
                          value={parsedBirth?.month ?? ''}
                          onChange={(e) => {
                            if (!parsedBirth) return;
                            const val = e.target.value;
                            const month = val ? Number(val) : null;
                            const formatted = formatBirthDate({
                              year: parsedBirth.year,
                              month,
                              day: month ? parsedBirth.day : null,
                            });
                            if (formatted) onChildBirthChange(safeChildIndex, formatted);
                          }}
                        >
                          <option value="">{ui.birthOptionalNone}</option>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                            <option key={m} value={m}>
                              {String(m).padStart(2, '0')}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field">
                        <label htmlFor="child-birth-day">{ui.birthDayLabel}</label>
                        <select
                          ref={birthDayWheelRef}
                          id="child-birth-day"
                          disabled={!parsedBirth || parsedBirth.month === undefined}
                          value={parsedBirth?.day ?? ''}
                          onChange={(e) => {
                            if (!parsedBirth || parsedBirth.month === undefined) return;
                            const val = e.target.value;
                            const formatted = formatBirthDate({
                              year: parsedBirth.year,
                              month: parsedBirth.month,
                              day: val ? Number(val) : null,
                            });
                            if (formatted) onChildBirthChange(safeChildIndex, formatted);
                          }}
                        >
                          <option value="">{ui.birthOptionalNone}</option>
                          {Array.from({ length: maxBirthDay }, (_, i) => i + 1).map((d) => (
                            <option key={d} value={d}>
                              {String(d).padStart(2, '0')}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {birthAgeInfo && (
                      <div className="birth-derived-row">
                        <span className="badge badge-model">
                          {birthAgeInfo.crossesBracketMidYear
                            ? `${birthAgeInfo.ageAtYearStart}→${birthAgeInfo.ageAtYearEnd} ${ui.birthDerivedAgeUnit} (${birthAgeInfo.bracketAtYearStart} → ${birthAgeInfo.bracketAtYearEnd})`
                            : `${birthAgeInfo.ageAtYearEnd} ${ui.birthDerivedAgeUnit} (${birthAgeInfo.bracketAtYearEnd})`}
                        </span>
                        {birthAgeInfo.crossesBracketMidYear && birthAgeInfo.switchMonth !== undefined && (
                          <span className="badge badge-local">
                            {ui.birthMidYearSwitch}: {String(birthAgeInfo.switchMonth).padStart(2, '0')}/{payload.year}
                          </span>
                        )}
                      </div>
                    )}
                    {parsedBirth?.month !== undefined && (
                      <p className="hint-text">{ui.birthPrivacyHint}</p>
                    )}
                  </>
                )}
              </div>

              <div className="parent-grid">
        <div
          className={`parent-card parent-a ${hasExtraParents && !parentAIncluded ? 'inactive-parent' : ''} ${isParentACollapsed ? 'collapsed-parent' : ''}`}
        >
          <div className="parent-card-title-row">
            <label className="parent-card-heading-label">
              {hasExtraParents && (
                <input
                  type="checkbox"
                  checked={parentAIncluded}
                  disabled={parentAIncluded && activeChild.parentIds.length <= 2}
                  aria-label={`${ui.participatingParentsLabel}: ${formatParentName('parent_a', locale)}`}
                  onChange={(e) => handleToggleParentParticipation('parent_a', e.target.checked)}
                />
              )}
              <h3 className="parent-card-title">{formatParentName('parent_a', locale)}</h3>
            </label>
            {hasExtraParents && (
              <div className="parent-card-actions">
                {!parentAIncluded && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-expanded={!isParentACollapsed}
                    aria-label={collapseToggleLabel(isParentACollapsed, formatParentName('parent_a', locale))}
                    title={collapseToggleLabel(isParentACollapsed, formatParentName('parent_a', locale))}
                    onClick={() => toggleInactiveParentExpanded('parent_a')}
                  >
                    {isParentACollapsed ? '▸' : '▾'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm"
                  aria-label={`${ui.btnRemoveParent} ${formatParentName('parent_a', locale)}`}
                  title={ui.btnRemoveParent}
                  onClick={() => onRemoveParent('parent_a')}
                >
                  ×
                </button>
              </div>
            )}
          </div>
          {isParentACollapsed ? (
            <div className="parent-collapsed-meta">
              <span>{fmt(payload.parents.a.netAnnual)}</span>
              {hasMultipleChildren && (
                <span>
                  {' · '}
                  {formatParentCashSummary(result.parentTotals.parent_a, locale, currency, ui)}
                </span>
              )}
            </div>
          ) : (
            <>
              <div className="field">
                {renderNetFieldHeader('parent-a-net', 'parent_a')}
                <WheelNumberInput
                  id="parent-a-net"
                  min={0}
                  step={incomeInputPeriod === 'monthly' ? 50 : 100}
                  shiftStep={incomeInputPeriod === 'monthly' ? 250 : 1000}
                  decimals={incomeInputPeriod === 'monthly' ? 2 : 0}
                  value={
                    incomeInputPeriod === 'monthly'
                      ? Math.round((payload.parents.a.netAnnual / 12) * 100) / 100
                      : payload.parents.a.netAnnual
                  }
                  onValueChange={(next) =>
                    onParentNetChange(
                      'parent_a',
                      incomeInputPeriod === 'monthly' ? Math.round(next * 12) : next,
                    )
                  }
                />
                {renderIncomePeriodHint(payload.parents.a.netAnnual)}
              </div>
              {!isNationalModel && (
                <div className="field">
                  <label htmlFor="parent-a-pct">
                    {hasMultipleChildren ? `${ui.pctLabel} (${activeChildLabel})` : ui.pctLabel}
                  </label>
                  <WheelNumberInput
                    id="parent-a-pct"
                    min={0}
                    max={100}
                    step={0.5}
                    decimals={1}
                    value={activeChild.parentPcts.parent_a ?? payload.parents.a.pct}
                    disabled={!parentAIncluded}
                    onValueChange={(next) =>
                      onChildPctChange(safeChildIndex, 'parent_a', clamp(next, 0, 100))
                    }
                  />
                </div>
              )}
              {renderNationalParentFields('parent_a', payload.parents.a)}
              <div className="parent-card-preview">
                <span>{hasMultipleChildren ? `${ui.contributionPreview} (${activeChildLabel})` : ui.contributionPreview}</span>
                <strong>{fmt(activeChildResult?.parentBreakdown.parent_a?.contribution ?? 0)}</strong>
              </div>
              {hasMultipleChildren && (
                <div className="parent-card-preview">
                  <span>{ui.cashSummaryAllChildren}</span>
                  <strong>{formatParentCashSummary(result.parentTotals.parent_a, locale, currency, ui)}</strong>
                </div>
              )}
            </>
          )}
        </div>

        <div
          className={`parent-card parent-b ${hasExtraParents && !parentBIncluded ? 'inactive-parent' : ''} ${isParentBCollapsed ? 'collapsed-parent' : ''}`}
        >
          <div className="parent-card-title-row">
            <label className="parent-card-heading-label">
              {hasExtraParents && (
                <input
                  type="checkbox"
                  checked={parentBIncluded}
                  disabled={parentBIncluded && activeChild.parentIds.length <= 2}
                  aria-label={`${ui.participatingParentsLabel}: ${formatParentName('parent_b', locale)}`}
                  onChange={(e) => handleToggleParentParticipation('parent_b', e.target.checked)}
                />
              )}
              <h3 className="parent-card-title">{formatParentName('parent_b', locale)}</h3>
            </label>
            {hasExtraParents && (
              <div className="parent-card-actions">
                {!parentBIncluded && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-expanded={!isParentBCollapsed}
                    aria-label={collapseToggleLabel(isParentBCollapsed, formatParentName('parent_b', locale))}
                    title={collapseToggleLabel(isParentBCollapsed, formatParentName('parent_b', locale))}
                    onClick={() => toggleInactiveParentExpanded('parent_b')}
                  >
                    {isParentBCollapsed ? '▸' : '▾'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm"
                  aria-label={`${ui.btnRemoveParent} ${formatParentName('parent_b', locale)}`}
                  title={ui.btnRemoveParent}
                  onClick={() => onRemoveParent('parent_b')}
                >
                  ×
                </button>
              </div>
            )}
          </div>
          {isParentBCollapsed ? (
            <div className="parent-collapsed-meta">
              <span>{fmt(payload.parents.b.netAnnual)}</span>
              {hasMultipleChildren && (
                <span>
                  {' · '}
                  {formatParentCashSummary(result.parentTotals.parent_b, locale, currency, ui)}
                </span>
              )}
            </div>
          ) : (
            <>
              <div className="field">
                {renderNetFieldHeader('parent-b-net', 'parent_b')}
                <WheelNumberInput
                  id="parent-b-net"
                  min={0}
                  step={incomeInputPeriod === 'monthly' ? 50 : 100}
                  shiftStep={incomeInputPeriod === 'monthly' ? 250 : 1000}
                  decimals={incomeInputPeriod === 'monthly' ? 2 : 0}
                  value={
                    incomeInputPeriod === 'monthly'
                      ? Math.round((payload.parents.b.netAnnual / 12) * 100) / 100
                      : payload.parents.b.netAnnual
                  }
                  onValueChange={(next) =>
                    onParentNetChange(
                      'parent_b',
                      incomeInputPeriod === 'monthly' ? Math.round(next * 12) : next,
                    )
                  }
                />
                {renderIncomePeriodHint(payload.parents.b.netAnnual)}
              </div>
              {!isNationalModel && (
                <div className="field">
                  <label htmlFor="parent-b-pct">
                    {hasMultipleChildren ? `${ui.pctLabel} (${activeChildLabel})` : ui.pctLabel}
                  </label>
                  <WheelNumberInput
                    id="parent-b-pct"
                    min={0}
                    max={100}
                    step={0.5}
                    decimals={1}
                    value={activeChild.parentPcts.parent_b ?? payload.parents.b.pct}
                    disabled={!parentBIncluded}
                    onValueChange={(next) =>
                      onChildPctChange(safeChildIndex, 'parent_b', clamp(next, 0, 100))
                    }
                  />
                </div>
              )}
              {renderNationalParentFields('parent_b', payload.parents.b)}
              <div className="parent-card-preview">
                <span>{hasMultipleChildren ? `${ui.contributionPreview} (${activeChildLabel})` : ui.contributionPreview}</span>
                <strong>{fmt(activeChildResult?.parentBreakdown.parent_b?.contribution ?? 0)}</strong>
              </div>
              {hasMultipleChildren && (
                <div className="parent-card-preview">
                  <span>{ui.cashSummaryAllChildren}</span>
                  <strong>{formatParentCashSummary(result.parentTotals.parent_b, locale, currency, ui)}</strong>
                </div>
              )}
            </>
          )}
        </div>

        {(payload.extraParents ?? []).map((ep) => {
          const isIncluded = activeChild.parentIds.includes(ep.id);
          const isCollapsed = !isIncluded && !expandedInactiveParents[ep.id];
          const epLabel = formatParentName(ep.id, locale);
          return (
            <div
              key={ep.id}
              className={`parent-card parent-extra ${!isIncluded ? 'inactive-parent' : ''} ${isCollapsed ? 'collapsed-parent' : ''}`}
            >
              <div className="parent-card-title-row">
                <label className="parent-card-heading-label">
                  <input
                    type="checkbox"
                    checked={isIncluded}
                    disabled={isIncluded && activeChild.parentIds.length <= 2}
                    aria-label={`${ui.participatingParentsLabel}: ${epLabel}`}
                    onChange={(e) => handleToggleParentParticipation(ep.id, e.target.checked)}
                  />
                  <h3 className="parent-card-title">{epLabel}</h3>
                </label>
                <div className="parent-card-actions">
                  {!isIncluded && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      aria-expanded={!isCollapsed}
                      aria-label={collapseToggleLabel(isCollapsed, epLabel)}
                      title={collapseToggleLabel(isCollapsed, epLabel)}
                      onClick={() => toggleInactiveParentExpanded(ep.id)}
                    >
                      {isCollapsed ? '▸' : '▾'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-label={`${ui.btnRemoveParent} ${epLabel}`}
                    title={ui.btnRemoveParent}
                    onClick={() => onRemoveParent(ep.id)}
                  >
                    ×
                  </button>
                </div>
              </div>
              {isCollapsed ? (
                <div className="parent-collapsed-meta">
                  <span>{fmt(ep.netAnnual)}</span>
                  {hasMultipleChildren && (
                    <span>
                      {' · '}
                      {formatParentCashSummary(result.parentTotals[ep.id], locale, currency, ui)}
                    </span>
                  )}
                </div>
              ) : (
                <>
                  <div className="field">
                    {renderNetFieldHeader(`${ep.id}-net`, ep.id)}
                    <WheelNumberInput
                      id={`${ep.id}-net`}
                      min={0}
                      step={incomeInputPeriod === 'monthly' ? 50 : 100}
                      shiftStep={incomeInputPeriod === 'monthly' ? 250 : 1000}
                      decimals={incomeInputPeriod === 'monthly' ? 2 : 0}
                      value={
                        incomeInputPeriod === 'monthly'
                          ? Math.round((ep.netAnnual / 12) * 100) / 100
                          : ep.netAnnual
                      }
                      onValueChange={(next) =>
                        onParentNetChange(
                          ep.id,
                          incomeInputPeriod === 'monthly' ? Math.round(next * 12) : next,
                        )
                      }
                    />
                    {renderIncomePeriodHint(ep.netAnnual)}
                  </div>
                  {!isNationalModel && (
                    <div className="field">
                      <label htmlFor={`${ep.id}-pct`}>
                        {hasMultipleChildren ? `${ui.pctLabel} (${activeChildLabel})` : ui.pctLabel}
                      </label>
                      <WheelNumberInput
                        id={`${ep.id}-pct`}
                        min={0}
                        max={100}
                        step={0.5}
                        decimals={1}
                        value={activeChild.parentPcts[ep.id] ?? ep.pct}
                        disabled={!isIncluded}
                        onValueChange={(next) =>
                          onChildPctChange(safeChildIndex, ep.id, clamp(next, 0, 100))
                        }
                      />
                    </div>
                  )}
                  {renderNationalParentFields(ep.id, ep)}
                  <div className="parent-card-preview">
                    <span>{hasMultipleChildren ? `${ui.contributionPreview} (${activeChildLabel})` : ui.contributionPreview}</span>
                    <strong>{fmt(activeChildResult?.parentBreakdown[ep.id]?.contribution ?? 0)}</strong>
                  </div>
                  {hasMultipleChildren && (
                    <div className="parent-card-preview">
                      <span>{ui.cashSummaryAllChildren}</span>
                      <strong>{formatParentCashSummary(result.parentTotals[ep.id], locale, currency, ui)}</strong>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={isDirectToChild}
          onChange={(e) =>
            onPayoutModeChange(
              safeChildIndex,
              e.target.checked ? 'direct_to_child' : 'between_parents',
            )
          }
        />
        {ui.directToChildToggle.replace('child_1', activeChildLabel)}
      </label>

      {isDirectToChild ? (
        <div className="direct-child-notice" role="note">
          {ui.directToChildHint.replace('child_1', activeChildLabel)}
        </div>
      ) : activeParentPair ? (
        <CareShareControl
          careShareA={activeChild.parentShares[activeParentPair[0]] ?? activeChild.careShareA}
          parentALabel={isStandardAB ? undefined : activeParentPair[0]}
          parentBLabel={isStandardAB ? undefined : activeParentPair[1]}
          onChange={(nextShare) => {
            if (isStandardAB) {
              onCareShareAChange(safeChildIndex, nextShare);
            } else {
              onChildParentSharesChange(safeChildIndex, {
                [activeParentPair[0]]: nextShare,
                [activeParentPair[1]]: Math.round((1 - nextShare) * 10000) / 10000,
              });
            }
          }}
          locale={locale}
          ui={ui}
        />
      ) : (
        <MultiParentCareControl
          parentIds={activeChild.parentIds}
          parentShares={activeChild.parentShares}
          onChange={(nextShares) => onChildParentSharesChange(safeChildIndex, nextShares)}
          locale={locale}
          ui={ui}
        />
      )}

      <details className="country-details">
        <summary>{ui.nationalChildDetailsTitle}</summary>
        <div className="country-details-body">
          <div className="field">
            <label htmlFor="child-special-needs">
              {ui.childSpecialNeedsLabel} ({currency})
            </label>
            <WheelNumberInput
              id="child-special-needs"
              min={0}
              step={100}
              shiftStep={500}
              value={activeChild.specialNeedsAnnual ?? 0}
              onValueChange={(next) =>
                onChildExtraChange(safeChildIndex, { specialNeedsAnnual: next })
              }
            />
          </div>
          {isNationalModel && (
            <div className={usesChildcareCost ? 'field-row-2' : 'field'}>
              <div className="field">
                <label htmlFor="child-own-income">
                  {ui.childOwnIncomeLabel} ({currency})
                </label>
                <WheelNumberInput
                  id="child-own-income"
                  min={0}
                  step={100}
                  shiftStep={1000}
                  value={activeChild.ownIncomeAnnual ?? 0}
                  onValueChange={(next) =>
                    onChildExtraChange(safeChildIndex, { ownIncomeAnnual: next })
                  }
                />
              </div>
              {usesChildcareCost && (
                <div className="field">
                  <label htmlFor="child-care-cost">
                    {ui.childcareCostLabel} ({currency})
                  </label>
                  <WheelNumberInput
                    id="child-care-cost"
                    min={0}
                    step={100}
                    shiftStep={1000}
                    value={activeChild.childcareCostAnnual ?? 0}
                    onValueChange={(next) =>
                      onChildExtraChange(safeChildIndex, { childcareCostAnnual: next })
                    }
                  />
                </div>
              )}
            </div>
          )}
          {(showBenefitRecipient || showTaxCreditRecipient) && (
            <div className={showBenefitRecipient && showTaxCreditRecipient ? 'field-row-2' : 'field'}>
              {showBenefitRecipient && (
                <div className="field">
                  <label htmlFor="child-benefit-recipient">{ui.benefitRecipientLabel}</label>
                  <select
                    id="child-benefit-recipient"
                    value={activeChild.benefitRecipient ?? ''}
                    onChange={(e) =>
                      onChildExtraChange(safeChildIndex, {
                        benefitRecipient: e.target.value || undefined,
                      })
                    }
                  >
                    <option value="">{ui.benefitRecipientDefault}</option>
                    {activeChild.parentIds.map((pid) => (
                      <option key={pid} value={pid}>
                        {formatParentName(pid, locale)}
                      </option>
                    ))}
                    <option value="split">{ui.benefitRecipientSplit}</option>
                    <option value="child">{activeChildLabel}</option>
                  </select>
                </div>
              )}
              {showTaxCreditRecipient && (
                <div className="field">
                  <label htmlFor="child-tax-credit-recipient">{ui.taxCreditRecipientLabel}</label>
                  <select
                    id="child-tax-credit-recipient"
                    value={activeChild.taxCreditRecipient ?? 'split'}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChildExtraChange(safeChildIndex, {
                        taxCreditRecipient: val === 'split' ? undefined : val,
                      });
                    }}
                  >
                    <option value="split">{ui.taxCreditRecipientSplit}</option>
                    {activeChild.parentIds.map((pid) => (
                      <option key={pid} value={pid}>
                        {formatParentName(pid, locale)}
                      </option>
                    ))}
                    <option value="child">{activeChildLabel}</option>
                  </select>
                </div>
              )}
            </div>
          )}
        </div>
      </details>
            </>
          ) : (
            <>
              <div className="parent-grid">
                {allParents.map((p) => {
                  const isIncluded = displayedSpouseIds.includes(p.id);
                  const isCollapsed = hasExtraParents && !isIncluded && !expandedInactiveParents[p.id];
                  const pLabel = formatParentName(p.id, locale);
                  const pTotals = result.parentTotals[p.id];
                  const cardTone =
                    p.id === 'parent_a'
                      ? 'parent-a'
                      : p.id === 'parent_b'
                        ? 'parent-b'
                        : 'parent-extra';
                  return (
                    <div
                      key={p.id}
                      className={`parent-card ${cardTone} ${hasExtraParents && !isIncluded ? 'inactive-parent' : ''} ${isCollapsed ? 'collapsed-parent' : ''}`}
                    >
                      <div className="parent-card-title-row">
                        <label className="parent-card-heading-label">
                          {hasExtraParents && (
                            <input
                              type="checkbox"
                              checked={isIncluded}
                              disabled={isIncluded && displayedSpouseIds.length <= 1}
                              aria-label={`${ui.spousalTabLabel}: ${pLabel}`}
                              onChange={(e) =>
                                handleToggleSpouseParticipation(p.id, e.target.checked)
                              }
                            />
                          )}
                          <h3 className="parent-card-title">{pLabel}</h3>
                        </label>
                        {hasExtraParents && (
                          <div className="parent-card-actions">
                            {!isIncluded && (
                              <button
                                type="button"
                                className="btn btn-sm"
                                aria-expanded={!isCollapsed}
                                aria-label={collapseToggleLabel(isCollapsed, pLabel)}
                                title={collapseToggleLabel(isCollapsed, pLabel)}
                                onClick={() => toggleInactiveParentExpanded(p.id)}
                              >
                                {isCollapsed ? '▸' : '▾'}
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-sm"
                              aria-label={`${ui.btnRemoveParent} ${pLabel}`}
                              title={ui.btnRemoveParent}
                              onClick={() => onRemoveParent(p.id)}
                            >
                              ×
                            </button>
                          </div>
                        )}
                      </div>
                      {isCollapsed ? (
                        <div className="parent-collapsed-meta">
                          <span>{fmt(p.netAnnual)}</span>
                        </div>
                      ) : (
                        <>
                          <div className="field">
                            {renderNetFieldHeader(`spousal-${p.id}-net`, p.id)}
                            <WheelNumberInput
                              id={`spousal-${p.id}-net`}
                              min={0}
                              step={100}
                              shiftStep={1000}
                              value={p.netAnnual}
                              onValueChange={(next) => onParentNetChange(p.id, next)}
                            />
                          </div>
                          <div className="parent-card-preview">
                            <span>{ui.spousalChildDeductionLabel}</span>
                            <strong>
                              {fmt(pTotals?.totalChildContribution ?? 0)}
                            </strong>
                          </div>
                          <div className="parent-card-preview">
                            <span>{ui.spousalPostChildBaseLabel}</span>
                            <strong>{fmt(pTotals?.postChildBase ?? 0)}</strong>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              {pendingSingleSpouse && (
                <div className="direct-child-notice" role="note">
                  {ui.spousalSelectSecondHint}
                </div>
              )}

              <div className="spousal-mode-row" role="group" aria-label={ui.spousalModeLabel}>
                <button
                  type="button"
                  className={`btn btn-sm ${spousalMode === 'income_diff_pct' ? 'btn-primary' : ''}`}
                  onClick={() =>
                    onUpdateSpousal(
                      safeSpousalIndex,
                      buildSpousalPatch({ mode: 'income_diff_pct' }),
                    )
                  }
                >
                  {isNationalModel ? ui.spousalNationalModeLabel : ui.spousalModeDiffPct}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${spousalMode === 'manual' ? 'btn-primary' : ''}`}
                  onClick={() =>
                    onUpdateSpousal(safeSpousalIndex, buildSpousalPatch({ mode: 'manual' }))
                  }
                >
                  {ui.spousalModeManual}
                </button>
              </div>

              {spousalMode === 'manual' ? (
                <div className="field-row-2">
                  <div className="field">
                    <label htmlFor="spousal-manual-amount">
                      {ui.spousalManualAmountLabel} ({currency})
                    </label>
                    <input
                      ref={spousalManualWheelRef}
                      id="spousal-manual-amount"
                      type="number"
                      min={0}
                      step={100}
                      value={spousalManualAnnual}
                      onChange={(e) =>
                        onUpdateSpousal(
                          safeSpousalIndex,
                          buildSpousalPatch({
                            mode: 'manual',
                            manualAnnual: Math.max(0, Number(e.target.value) || 0),
                          }),
                        )
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="spousal-manual-payer">{ui.spousalManualPayerLabel}</label>
                    <select
                      id="spousal-manual-payer"
                      value={spousalManualPayer}
                      onChange={(e) =>
                        onUpdateSpousal(
                          safeSpousalIndex,
                          buildSpousalPatch({
                            mode: 'manual',
                            manualPayer: e.target.value,
                          }),
                        )
                      }
                    >
                      <option value={spouseFirst}>{spouseFlowAToBLabel}</option>
                      <option value={spouseSecond}>{spouseFlowBToALabel}</option>
                    </select>
                  </div>
                </div>
              ) : isNationalModel ? (
                <div className="direct-child-notice" role="note">
                  <strong>
                    {activeSpousalResult?.sketchCode === 'at_33'
                      ? ui.spousalSketchAt33
                      : activeSpousalResult?.sketchCode === 'at_40'
                        ? ui.spousalSketchAt40
                        : activeSpousalResult?.sketchCode === 'de_45'
                          ? ui.spousalSketchDe45
                          : activeSpousalResult?.sketchCode === 'de_50'
                            ? ui.spousalSketchDe50
                            : activeSpousalResult?.sketchCode === 'li_33'
                              ? ui.spousalSketchLi33
                              : activeSpousalResult?.sketchCode === 'li_40'
                                ? ui.spousalSketchLi40
                                : activeSpousalResult?.sketchCode === 'lu_33'
                                  ? ui.spousalSketchLu33
                                  : activeSpousalResult?.sketchCode === 'be_33'
                                    ? ui.spousalSketchBe33
                                    : activeSpousalResult?.sketchCode === 'it_30'
                                      ? ui.spousalSketchIt30
                                      : activeSpousalResult?.sketchCode === 'fr_30'
                                        ? ui.spousalSketchFr30
                                        : activeSpousalResult?.sketchCode === 'nl_30'
                                          ? ui.spousalSketchNl30
                                          : activeSpousalResult?.sketchCode === 'ie_30'
                                            ? ui.spousalSketchIe30
                                            : activeSpousalResult?.sketchCode === 'mt_30'
                                              ? ui.spousalSketchMt30
                                              : activeSpousalResult?.sketchCode === 'uk_30'
                                                ? ui.spousalSketchUk30
                                                : activeSpousalResult?.sketchCode === 'us_30'
                                                  ? ui.spousalSketchUs30
                                                : activeSpousalResult?.sketchCode === 'ca_30'
                                                  ? ui.spousalSketchCa30
                                                  : activeSpousalResult?.sketchCode === 'au_30'
                                                    ? ui.spousalSketchAu30
                                                    : activeSpousalResult?.sketchCode === 'es_30'
                                                      ? ui.spousalSketchEs30
                                                      : activeSpousalResult?.sketchCode === 'nz_30'
                                                        ? ui.spousalSketchNz30
                                                        : activeSpousalResult?.sketchCode === 'dk_30'
                                                          ? ui.spousalSketchDk30
                                                          : activeSpousalResult?.sketchCode === 'se_30'
                                                            ? ui.spousalSketchSe30
                                                            : activeSpousalResult?.sketchCode === 'no_30'
                                                              ? ui.spousalSketchNo30
                                                              : activeSpousalResult?.sketchCode === 'fi_30'
                                                                ? ui.spousalSketchFi30
                                                                : activeSpousalResult?.sketchCode === 'is_30'
                                                                  ? ui.spousalSketchIs30
                                                                  : activeSpousalResult?.sketchCode === 'hr_30'
                                                                    ? ui.spousalSketchHr30
                                                                    : activeSpousalResult?.sketchCode === 'ba_30'
                                                                      ? ui.spousalSketchBa30
                                                                      : activeSpousalResult?.sketchCode === 'rs_30'
                                                                        ? ui.spousalSketchRs30
                                                                        : activeSpousalResult?.sketchCode === 'me_30'
                                                                          ? ui.spousalSketchMe30
                                                                          : activeSpousalResult?.sketchCode === 'si_30'
                                                                            ? ui.spousalSketchSi30
                                                                            : ui.spousalSketchChTwoStage}
                  </strong>
                  <p className="hint-text" style={{ margin: '4px 0 0' }}>
                    {formatParentName(spouseFirst, locale)}:{' '}
                    {fmt(activeSpousalResult?.postChildBaseA ?? 0)} ·{' '}
                    {formatParentName(spouseSecond, locale)}:{' '}
                    {fmt(activeSpousalResult?.postChildBaseB ?? 0)}
                  </p>
                  <p className="hint-text" style={{ margin: '4px 0 0' }}>
                    {ui.spousalNationalSwitchManualHint}
                  </p>
                </div>
              ) : (
                <div className="field">
                  <label htmlFor="spousal-diff-pct">{ui.spousalDiffPctLabel}</label>
                  <input
                    ref={spousalDiffWheelRef}
                    id="spousal-diff-pct"
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={spousalDiffPct}
                    onChange={(e) =>
                      onUpdateSpousal(
                        safeSpousalIndex,
                        buildSpousalPatch({
                          mode: 'income_diff_pct',
                          diffPct: clamp(Number(e.target.value) || 0, 0, 100),
                        }),
                      )
                    }
                  />
                  <div className="gn-quick-add" style={{ paddingTop: 4 }}>
                    <span className="hint-text">{ui.spousalDiffPresetsLabel}</span>
                    {[33, 40, 45].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        className={`btn btn-sm ${spousalDiffPct === pct ? 'btn-primary' : ''}`}
                        onClick={() =>
                          onUpdateSpousal(
                            safeSpousalIndex,
                            buildSpousalPatch({
                              mode: 'income_diff_pct',
                              diffPct: pct,
                            }),
                          )
                        }
                      >
                        {pct} %
                      </button>
                    ))}
                  </div>
                  <p className="hint-text">
                    {formatParentName(spouseFirst, locale)}:{' '}
                    {fmt(activeSpousalResult?.postChildBaseA ?? 0)} ·{' '}
                    {formatParentName(spouseSecond, locale)}:{' '}
                    {fmt(activeSpousalResult?.postChildBaseB ?? 0)}
                  </p>
                </div>
              )}

              <p className="hint-text">{ui.spousalDisclaimerNote}</p>
            </>
          )}
        </div>
      </div>

      {hasActiveRegionalEffect && (
        <div className="inline-region-bar">{renderRegionField()}</div>
      )}

      <details className="country-details">
        <summary>{ui.countrySectionTitle}</summary>
        <div className="country-details-body">
          <p className="hint-text">{ui.countrySectionHint}</p>

          <div className={hasActiveRegionalEffect ? 'field' : 'field-row-2'}>
            <div className="field">
              <label htmlFor="country-primary">{ui.primaryCountryLabel}</label>
              {isNationalModel ? (
                <div className="static-value-box">
                  {period1[0]} · {currency}
                </div>
              ) : (
                <div className="gn-country-currency-pair">
                  <input
                    id="country-primary"
                    type="text"
                    maxLength={2}
                    value={period1[0]}
                    placeholder="AT"
                    onChange={(e) => handlePrimaryCountryChange(e.target.value)}
                  />
                  {onCurrencyChange && (
                    <select
                      aria-label={ui.scenarioCurrencyLabel}
                      value={currency}
                      onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                    >
                      <option value="EUR">EUR</option>
                      <option value="CHF">CHF</option>
                      <option value="GBP">GBP</option>
                      <option value="USD">USD</option>
                      <option value="CAD">CAD</option>
                      <option value="AUD">AUD</option>
                      <option value="NZD">NZD</option>
                      <option value="DKK">DKK</option>
                      <option value="SEK">SEK</option>
                      <option value="NOK">NOK</option>
                      <option value="ISK">ISK</option>
                      <option value="BAM">BAM</option>
                      <option value="RSD">RSD</option>
                    </select>
                  )}
                </div>
              )}
              {isNationalModel && <span className="hint-text">{ui.countryLockedHint}</span>}
            </div>

            {!hasActiveRegionalEffect && renderRegionField()}
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={hasMidYearSwitch}
              onChange={(e) => handleToggleMidYear(e.target.checked)}
            />
            {ui.midYearSwitchToggle}
          </label>
          <p className="hint-text" style={{ margin: 0 }}>{ui.midYearSwitchExplanation}</p>

          {hasMidYearSwitch && (
            <>
              <div className="period-grid">
                <div className="field">
                  <label htmlFor="cp1-country">{ui.period1Label}</label>
                  <input
                    id="cp1-country"
                    type="text"
                    maxLength={2}
                    value={period1[0]}
                    onChange={(e) => handlePeriodUpdate(0, 0, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp1-from">{ui.fromMonthLabel}</label>
                  <input
                    id="cp1-from"
                    type="text"
                    placeholder="2026-01"
                    value={period1[1] ?? ''}
                    onChange={(e) => handlePeriodUpdate(0, 1, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp1-to">{ui.toMonthLabel}</label>
                  <input
                    id="cp1-to"
                    type="text"
                    placeholder="2026-06"
                    value={period1[2] ?? ''}
                    onChange={(e) => handlePeriodUpdate(0, 2, e.target.value)}
                  />
                </div>
              </div>

              <div className="period-grid">
                <div className="field">
                  <label htmlFor="cp2-country">{ui.period2Label}</label>
                  <input
                    id="cp2-country"
                    type="text"
                    maxLength={2}
                    value={period2[0]}
                    onChange={(e) => handlePeriodUpdate(1, 0, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp2-from">{ui.fromMonthLabel}</label>
                  <input
                    id="cp2-from"
                    type="text"
                    placeholder="2026-07"
                    value={period2[1] ?? ''}
                    onChange={(e) => handlePeriodUpdate(1, 1, e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="cp2-to">{ui.toMonthLabel}</label>
                  <input
                    id="cp2-to"
                    type="text"
                    placeholder="2026-12"
                    value={period2[2] ?? ''}
                    onChange={(e) => handlePeriodUpdate(1, 2, e.target.value)}
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </details>
    </section>
  );
}
