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
import { CountryRegionSection } from './scenarioForm/CountryRegionSection';
import { ParentCard } from './scenarioForm/ParentCard';
import { SpousalTabPanel } from './scenarioForm/SpousalTabPanel';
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
    patch: Partial<
      Pick<
        V2ParentInput,
        'employmentStatus' | 'livingCostAnnual' | 'otherChildObligations' | 'otherChildObligations10Plus'
      >
    >,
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
  const isNationalModel = payload.modelId !== 'generic_v1';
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
            {payload.modelId === 'at_v1' || payload.modelId === 'li_v1' ? (
              <div className="field-row-2">
                <div className="field">
                  <label htmlFor={`${pid}-other-obl`}>{ui.otherChildObligationsLabel} (&lt; 10)</label>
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
                </div>
                <div className="field">
                  <label htmlFor={`${pid}-other-obl-10p`}>{ui.otherChildObligationsLabel} (10+)</label>
                  <WheelNumberInput
                    id={`${pid}-other-obl-10p`}
                    min={0}
                    max={20}
                    step={1}
                    value={parentData.otherChildObligations10Plus ?? 0}
                    onValueChange={(next) =>
                      onParentExtraChange(pid, { otherChildObligations10Plus: Math.round(next) })
                    }
                  />
                </div>
              </div>
            ) : (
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
              </div>
            )}
            <span className="hint-text">{ui.autoObligationsHint}</span>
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
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label={ui.yearLabel}
            value={yearDraft}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                const nextYear = applyWheelStep(payload.year, e.key === 'ArrowUp' ? 1 : -1, {
                  step: 1,
                  min: 1900,
                  max: 2200,
                  decimals: 0,
                });
                onYearChange(nextYear);
                setYearDraft(String(nextYear));
              }
            }}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, '').replace(/^0+(\d)/, '$1').slice(0, 4);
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
                          type="text"
                          inputMode="numeric"
                          autoComplete="off"
                          placeholder={String(payload.year - 10)}
                          value={birthYearDraft}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                              e.preventDefault();
                              const baseYear = parsedBirth?.year ?? payload.year - 10;
                              const nextYear = applyWheelStep(baseYear, e.key === 'ArrowUp' ? 1 : -1, {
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
                            }
                          }}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/\D/g, '').replace(/^0+(\d)/, '$1').slice(0, 4);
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
                <ParentCard
                  parentId="parent_a"
                  parent={payload.parents.a}
                  cardClass="parent-a"
                  netInputId="parent-a-net"
                  pctInputId="parent-a-pct"
                  hasExtraParents={hasExtraParents}
                  isIncluded={parentAIncluded}
                  isCollapsed={isParentACollapsed}
                  disableUncheck={parentAIncluded && activeChild.parentIds.length <= 2}
                  hasMultipleChildren={hasMultipleChildren}
                  activeChildLabel={activeChildLabel}
                  isNationalModel={isNationalModel}
                  incomeInputPeriod={incomeInputPeriod}
                  pctValue={activeChild.parentPcts.parent_a ?? payload.parents.a.pct}
                  contribution={activeChildResult?.parentBreakdown.parent_a?.contribution ?? 0}
                  totals={result.parentTotals.parent_a}
                  locale={locale}
                  currency={currency}
                  ui={ui}
                  fmt={fmt}
                  collapseToggleLabel={collapseToggleLabel}
                  formatParentCashSummary={formatParentCashSummary}
                  renderNetFieldHeader={renderNetFieldHeader}
                  renderIncomePeriodHint={renderIncomePeriodHint}
                  renderNationalParentFields={renderNationalParentFields}
                  onToggleParticipation={handleToggleParentParticipation}
                  onToggleCollapsed={toggleInactiveParentExpanded}
                  onRemoveParent={onRemoveParent}
                  onNetChange={onParentNetChange}
                  onPctChange={(pid, next) =>
                    onChildPctChange(safeChildIndex, pid, clamp(next, 0, 100))
                  }
                />

                <ParentCard
                  parentId="parent_b"
                  parent={payload.parents.b}
                  cardClass="parent-b"
                  netInputId="parent-b-net"
                  pctInputId="parent-b-pct"
                  hasExtraParents={hasExtraParents}
                  isIncluded={parentBIncluded}
                  isCollapsed={isParentBCollapsed}
                  disableUncheck={parentBIncluded && activeChild.parentIds.length <= 2}
                  hasMultipleChildren={hasMultipleChildren}
                  activeChildLabel={activeChildLabel}
                  isNationalModel={isNationalModel}
                  incomeInputPeriod={incomeInputPeriod}
                  pctValue={activeChild.parentPcts.parent_b ?? payload.parents.b.pct}
                  contribution={activeChildResult?.parentBreakdown.parent_b?.contribution ?? 0}
                  totals={result.parentTotals.parent_b}
                  locale={locale}
                  currency={currency}
                  ui={ui}
                  fmt={fmt}
                  collapseToggleLabel={collapseToggleLabel}
                  formatParentCashSummary={formatParentCashSummary}
                  renderNetFieldHeader={renderNetFieldHeader}
                  renderIncomePeriodHint={renderIncomePeriodHint}
                  renderNationalParentFields={renderNationalParentFields}
                  onToggleParticipation={handleToggleParentParticipation}
                  onToggleCollapsed={toggleInactiveParentExpanded}
                  onRemoveParent={onRemoveParent}
                  onNetChange={onParentNetChange}
                  onPctChange={(pid, next) =>
                    onChildPctChange(safeChildIndex, pid, clamp(next, 0, 100))
                  }
                />

                {(payload.extraParents ?? []).map((ep) => {
                  const isIncluded = activeChild.parentIds.includes(ep.id);
                  const isCollapsed = !isIncluded && !expandedInactiveParents[ep.id];
                  return (
                    <ParentCard
                      key={ep.id}
                      parentId={ep.id}
                      parent={ep}
                      cardClass="parent-extra"
                      netInputId={`${ep.id}-net`}
                      pctInputId={`${ep.id}-pct`}
                      hasExtraParents={true}
                      isIncluded={isIncluded}
                      isCollapsed={isCollapsed}
                      disableUncheck={isIncluded && activeChild.parentIds.length <= 2}
                      hasMultipleChildren={hasMultipleChildren}
                      activeChildLabel={activeChildLabel}
                      isNationalModel={isNationalModel}
                      incomeInputPeriod={incomeInputPeriod}
                      pctValue={activeChild.parentPcts[ep.id] ?? ep.pct}
                      contribution={activeChildResult?.parentBreakdown[ep.id]?.contribution ?? 0}
                      totals={result.parentTotals[ep.id]}
                      locale={locale}
                      currency={currency}
                      ui={ui}
                      fmt={fmt}
                      collapseToggleLabel={collapseToggleLabel}
                      formatParentCashSummary={formatParentCashSummary}
                      renderNetFieldHeader={renderNetFieldHeader}
                      renderIncomePeriodHint={renderIncomePeriodHint}
                      renderNationalParentFields={renderNationalParentFields}
                      onToggleParticipation={handleToggleParentParticipation}
                      onToggleCollapsed={toggleInactiveParentExpanded}
                      onRemoveParent={onRemoveParent}
                      onNetChange={onParentNetChange}
                      onPctChange={(pid, next) =>
                        onChildPctChange(safeChildIndex, pid, clamp(next, 0, 100))
                      }
                    />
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
              <SpousalTabPanel
                allParents={allParents}
                parentTotals={result.parentTotals}
                displayedSpouseIds={displayedSpouseIds}
                hasExtraParents={hasExtraParents}
                expandedInactiveParents={expandedInactiveParents}
                pendingSingleSpouse={Boolean(pendingSingleSpouse)}
                safeSpousalIndex={safeSpousalIndex}
                spousalMode={spousalMode}
                spousalManualAnnual={spousalManualAnnual}
                spousalManualPayer={spousalManualPayer}
                spousalDiffPct={spousalDiffPct}
                spouseFirst={spouseFirst}
                spouseSecond={spouseSecond}
                spouseFlowAToBLabel={spouseFlowAToBLabel}
                spouseFlowBToALabel={spouseFlowBToALabel}
                isNationalModel={isNationalModel}
                activeSpousalResult={activeSpousalResult}
                currency={currency}
                locale={locale}
                ui={ui}
                fmt={fmt}
                collapseToggleLabel={collapseToggleLabel}
                renderNetFieldHeader={renderNetFieldHeader}
                buildSpousalPatch={buildSpousalPatch}
                onToggleSpouseParticipation={handleToggleSpouseParticipation}
                onToggleInactiveParentExpanded={toggleInactiveParentExpanded}
                onRemoveParent={onRemoveParent}
                onParentNetChange={onParentNetChange}
                onUpdateSpousal={onUpdateSpousal}
              />
            </>
          )}
        </div>
      </div>

      <CountryRegionSection
        ui={ui}
        currency={currency}
        isNationalModel={isNationalModel}
        hasActiveRegionalEffect={hasActiveRegionalEffect}
        hasMidYearSwitch={hasMidYearSwitch}
        period1={period1}
        period2={period2}
        renderRegionField={renderRegionField}
        onPrimaryCountryChange={handlePrimaryCountryChange}
        onCurrencyChange={onCurrencyChange}
        onToggleMidYear={handleToggleMidYear}
        onPeriodUpdate={handlePeriodUpdate}
      />
    </section>
  );
}
