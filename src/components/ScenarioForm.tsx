import { useEffect, useState } from 'react';
import { AGE_BRACKETS, type AgeBracket, type CountryPeriod } from '../domain/types';
import {
  getAllV2Children,
  getAllV2Parents,
  MAX_CHILDREN,
  MAX_PARENTS,
  type ChildPayoutMode,
  type SpousalSupportInput,
  type V2CalculationResult,
  type V2ScenarioPayload,
} from '../domain/v2Types';
import { applyWheelStep, useWheelStep } from '../hooks/useWheelStep';
import { formatCurrency, formatPercent, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';
import { CareShareControl } from './CareShareControl';

interface ScenarioFormProps {
  payload: V2ScenarioPayload;
  result: V2CalculationResult;
  countryPeriods: CountryPeriod[];
  localRegion: string;
  locale: Locale;
  ui: UiCatalog;
  onYearChange: (year: number) => void;
  onAgeBracketChange: (childIndex: number, ageBracket: AgeBracket | undefined) => void;
  onParentNetChange: (parentId: string, value: number) => void;
  onChildPctChange: (childIndex: number, parentId: string, value: number) => void;
  onCareShareAChange: (childIndex: number, careShareA: number) => void;
  onChildParentSharesChange: (childIndex: number, shares: Record<string, number>) => void;
  onAddParent: () => void;
  onRemoveParent: (parentId: string) => void;
  onPayoutModeChange: (childIndex: number, mode: ChildPayoutMode) => void;
  onAddChild: () => void;
  onRemoveChild: (childIndex: number) => void;
  onSpousalChange: (spousal: SpousalSupportInput | undefined) => void;
  onCountryPeriodsChange: (periods: CountryPeriod[]) => void;
  onLocalRegionChange: (region: string) => void;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function equalSharesFor(parentIds: readonly string[]): Record<string, number> {
  const shares: Record<string, number> = {};
  const n = parentIds.length;
  const base = Math.floor((10000 / n)) / 10000;
  let remaining = 1;
  for (let i = 0; i < n; i++) {
    if (i === n - 1) {
      shares[parentIds[i]] = Math.round(remaining * 10000) / 10000;
    } else {
      shares[parentIds[i]] = base;
      remaining -= base;
    }
  }
  return shares;
}

export function ScenarioForm({
  payload,
  result,
  countryPeriods,
  localRegion,
  locale,
  ui,
  onYearChange,
  onAgeBracketChange,
  onParentNetChange,
  onChildPctChange,
  onCareShareAChange,
  onChildParentSharesChange,
  onAddParent,
  onRemoveParent,
  onPayoutModeChange,
  onAddChild,
  onRemoveChild,
  onSpousalChange,
  onCountryPeriodsChange,
  onLocalRegionChange,
}: ScenarioFormProps) {
  const [yearDraft, setYearDraft] = useState<string>(() => String(payload.year));
  const [activeChildIndex, setActiveChildIndex] = useState<number>(0);

  const allParents = getAllV2Parents(payload);
  const allChildren = getAllV2Children(payload);
  const safeChildIndex = Math.min(activeChildIndex, allChildren.length - 1);
  const activeChild = allChildren[safeChildIndex];
  const activeChildResult = result.childSupport.perChild[safeChildIndex];
  const hasMultipleChildren = allChildren.length > 1;
  const hasExtraParents = allParents.length > 2;

  useEffect(() => {
    setYearDraft(String(payload.year));
  }, [payload.year]);

  useEffect(() => {
    if (activeChildIndex > allChildren.length - 1) {
      setActiveChildIndex(Math.max(0, allChildren.length - 1));
    }
  }, [activeChildIndex, allChildren.length]);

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

  const parentANetWheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    const next = applyWheelStep(payload.parents.a.netAnnual, deltaSteps, {
      step: event.shiftKey ? 1000 : 100,
      min: 0,
      decimals: 0,
    });
    onParentNetChange('parent_a', next);
  });

  const parentAPctWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const next = applyWheelStep(activeChild.parentPcts.parent_a ?? payload.parents.a.pct, deltaSteps, {
      step: 0.5,
      min: 0,
      max: 100,
      decimals: 1,
    });
    onChildPctChange(safeChildIndex, 'parent_a', next);
  });

  const parentBNetWheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    const next = applyWheelStep(payload.parents.b.netAnnual, deltaSteps, {
      step: event.shiftKey ? 1000 : 100,
      min: 0,
      decimals: 0,
    });
    onParentNetChange('parent_b', next);
  });

  const parentBPctWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const next = applyWheelStep(activeChild.parentPcts.parent_b ?? payload.parents.b.pct, deltaSteps, {
      step: 0.5,
      min: 0,
      max: 100,
      decimals: 1,
    });
    onChildPctChange(safeChildIndex, 'parent_b', next);
  });

  const spousalEnabled = Boolean(payload.spousal?.enabled);
  const spousalMode = payload.spousal?.mode ?? 'income_diff_pct';
  const spousalManualAnnual = payload.spousal?.manualAnnual ?? 0;
  const spousalManualPayer: 'parent_a' | 'parent_b' = payload.spousal?.manualPayer ?? 'parent_a';
  const spousalDiffPct = payload.spousal?.diffPct ?? 20;

  const spousalManualWheelRef = useWheelStep<HTMLInputElement>((deltaSteps, event) => {
    const next = applyWheelStep(spousalManualAnnual, deltaSteps, {
      step: event.shiftKey ? 1000 : 100,
      min: 0,
      decimals: 0,
    });
    onSpousalChange({
      enabled: true,
      mode: 'manual',
      manualAnnual: next,
      manualPayer: spousalManualPayer,
    });
  }, spousalEnabled && spousalMode === 'manual');

  const spousalDiffWheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    const next = applyWheelStep(spousalDiffPct, deltaSteps, {
      step: 1,
      min: 0,
      max: 100,
      decimals: 1,
    });
    onSpousalChange({
      enabled: true,
      mode: 'income_diff_pct',
      diffPct: next,
    });
  }, spousalEnabled && spousalMode === 'income_diff_pct');

  const isDirectToChild = activeChild.payoutMode === 'direct_to_child';
  const isStandardAB =
    activeChild.parentIds.length === 2 &&
    activeChild.parentIds.includes('parent_a') &&
    activeChild.parentIds.includes('parent_b');
  const activeParentPair = activeChild.parentIds.length === 2 ? activeChild.parentIds : null;

  const hasMidYearSwitch = countryPeriods.length >= 2;
  const period1: CountryPeriod = countryPeriods[0] ?? ['AT'];
  const period2: CountryPeriod = countryPeriods[1] ?? ['DE', `${payload.year}-07`, `${payload.year}-12`];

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
    const currentIds = [...activeChild.parentIds];
    let nextIds: string[];
    if (included) {
      if (currentIds.includes(parentId)) return;
      nextIds = [...currentIds, parentId];
    } else {
      if (currentIds.length <= 2) return; // min 2 participating parents
      nextIds = currentIds.filter((id) => id !== parentId);
    }
    onChildParentSharesChange(safeChildIndex, equalSharesFor(nextIds));
  };

  const handleMultiParentSharePctChange = (parentId: string, rawPct: string) => {
    const num = Number(rawPct.replace(',', '.'));
    if (!Number.isFinite(num)) return;
    const clampedPct = clamp(num, 0, 100);
    const nextShares: Record<string, number> = { ...activeChild.parentShares };
    nextShares[parentId] = Math.round((clampedPct / 100) * 10000) / 10000;
    onChildParentSharesChange(safeChildIndex, nextShares);
  };

  const activeShareSumPct =
    Object.values(activeChild.parentShares).reduce((sum, v) => sum + v, 0) * 100;

  return (
    <section className="panel" aria-labelledby="inputs-heading">
      <div className="panel-heading" style={{ flexWrap: 'wrap' }}>
        <h2 id="inputs-heading" style={{ margin: 0, fontSize: '1rem' }}>
          {ui.sectionInputs}
        </h2>
        <div className="header-actions" style={{ gap: 6 }}>
          {allParents.length < MAX_PARENTS && (
            <button type="button" className="btn btn-sm" onClick={onAddParent}>
              {ui.btnAddParent}
            </button>
          )}
          {allChildren.length < MAX_CHILDREN && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                onAddChild();
                setActiveChildIndex(allChildren.length);
              }}
            >
              {ui.btnAddChild}
            </button>
          )}
        </div>
      </div>

      {hasMultipleChildren && (
        <div className="child-tabs" role="tablist" aria-label={ui.childCountBadge}>
          {allChildren.map((child, idx) => (
            <div
              key={child.id}
              className={`child-tab-pill ${idx === safeChildIndex ? 'active' : ''}`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={idx === safeChildIndex}
                className="child-tab-btn"
                onClick={() => setActiveChildIndex(idx)}
              >
                {child.id}
                {child.ageBracket ? ` (${child.ageBracket})` : ''}
                {child.payoutMode === 'direct_to_child' ? ' →' : ''}
              </button>
              {idx > 0 && (
                <button
                  type="button"
                  className="child-tab-remove"
                  aria-label={`${ui.btnRemoveChild} ${child.id}`}
                  title={ui.btnRemoveChild}
                  onClick={() => {
                    onRemoveChild(idx);
                    if (safeChildIndex >= idx && safeChildIndex > 0) {
                      setActiveChildIndex(safeChildIndex - 1);
                    }
                  }}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="field-row-2">
        <div className="field">
          <label htmlFor="scenario-year">{ui.yearLabel}</label>
          <input
            ref={yearWheelRef}
            id="scenario-year"
            type="number"
            min={1900}
            max={2200}
            step={1}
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
        </div>

        <div className="field">
          <label htmlFor="child-age-bracket">
            {hasMultipleChildren ? `${ui.ageBracketLabel} (${activeChild.id})` : ui.ageBracketLabel}
          </label>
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
        </div>
      </div>

      <div className="parent-grid">
        <div className="parent-card parent-a">
          <h3 className="parent-card-title">{ui.parentALabel}</h3>
          <div className="field">
            <label htmlFor="parent-a-net">{ui.netAnnualLabel}</label>
            <input
              ref={parentANetWheelRef}
              id="parent-a-net"
              type="number"
              min={0}
              step={100}
              value={payload.parents.a.netAnnual}
              onChange={(e) => onParentNetChange('parent_a', Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="field">
            <label htmlFor="parent-a-pct">
              {hasMultipleChildren ? `${ui.pctLabel} (${activeChild.id})` : ui.pctLabel}
            </label>
            <input
              ref={parentAPctWheelRef}
              id="parent-a-pct"
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={activeChild.parentPcts.parent_a ?? payload.parents.a.pct}
              disabled={!activeChild.parentIds.includes('parent_a')}
              onChange={(e) =>
                onChildPctChange(safeChildIndex, 'parent_a', clamp(Number(e.target.value) || 0, 0, 100))
              }
            />
          </div>
          <div className="parent-card-preview">
            <span>{hasMultipleChildren ? `${ui.contributionPreview} (${activeChild.id})` : ui.contributionPreview}</span>
            <strong>{formatCurrency(activeChildResult?.parentBreakdown.parent_a?.contribution ?? 0, locale)}</strong>
          </div>
          {hasMultipleChildren && (
            <div className="parent-card-preview">
              <span>{ui.totalContributionPreview}</span>
              <strong>{formatCurrency(result.parentTotals.parent_a?.totalChildContribution ?? 0, locale)}</strong>
            </div>
          )}
        </div>

        <div className="parent-card parent-b">
          <h3 className="parent-card-title">{ui.parentBLabel}</h3>
          <div className="field">
            <label htmlFor="parent-b-net">{ui.netAnnualLabel}</label>
            <input
              ref={parentBNetWheelRef}
              id="parent-b-net"
              type="number"
              min={0}
              step={100}
              value={payload.parents.b.netAnnual}
              onChange={(e) => onParentNetChange('parent_b', Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="field">
            <label htmlFor="parent-b-pct">
              {hasMultipleChildren ? `${ui.pctLabel} (${activeChild.id})` : ui.pctLabel}
            </label>
            <input
              ref={parentBPctWheelRef}
              id="parent-b-pct"
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={activeChild.parentPcts.parent_b ?? payload.parents.b.pct}
              disabled={!activeChild.parentIds.includes('parent_b')}
              onChange={(e) =>
                onChildPctChange(safeChildIndex, 'parent_b', clamp(Number(e.target.value) || 0, 0, 100))
              }
            />
          </div>
          <div className="parent-card-preview">
            <span>{hasMultipleChildren ? `${ui.contributionPreview} (${activeChild.id})` : ui.contributionPreview}</span>
            <strong>{formatCurrency(activeChildResult?.parentBreakdown.parent_b?.contribution ?? 0, locale)}</strong>
          </div>
          {hasMultipleChildren && (
            <div className="parent-card-preview">
              <span>{ui.totalContributionPreview}</span>
              <strong>{formatCurrency(result.parentTotals.parent_b?.totalChildContribution ?? 0, locale)}</strong>
            </div>
          )}
        </div>

        {(payload.extraParents ?? []).map((ep) => {
          const isIncluded = activeChild.parentIds.includes(ep.id);
          return (
            <div key={ep.id} className="parent-card parent-extra">
              <div className="parent-card-title-row">
                <h3 className="parent-card-title">{ep.id}</h3>
                <button
                  type="button"
                  className="btn btn-sm"
                  aria-label={`${ui.btnRemoveParent} ${ep.id}`}
                  title={ui.btnRemoveParent}
                  onClick={() => onRemoveParent(ep.id)}
                >
                  ×
                </button>
              </div>
              <div className="field">
                <label htmlFor={`${ep.id}-net`}>{ui.netAnnualLabel}</label>
                <input
                  id={`${ep.id}-net`}
                  type="number"
                  min={0}
                  step={100}
                  value={ep.netAnnual}
                  onChange={(e) => onParentNetChange(ep.id, Math.max(0, Number(e.target.value) || 0))}
                />
              </div>
              <div className="field">
                <label htmlFor={`${ep.id}-pct`}>
                  {hasMultipleChildren ? `${ui.pctLabel} (${activeChild.id})` : ui.pctLabel}
                </label>
                <input
                  id={`${ep.id}-pct`}
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={activeChild.parentPcts[ep.id] ?? ep.pct}
                  disabled={!isIncluded}
                  onChange={(e) =>
                    onChildPctChange(safeChildIndex, ep.id, clamp(Number(e.target.value) || 0, 0, 100))
                  }
                />
              </div>
              <div className="parent-card-preview">
                <span>{hasMultipleChildren ? `${ui.contributionPreview} (${activeChild.id})` : ui.contributionPreview}</span>
                <strong>{formatCurrency(activeChildResult?.parentBreakdown[ep.id]?.contribution ?? 0, locale)}</strong>
              </div>
              {hasMultipleChildren && (
                <div className="parent-card-preview">
                  <span>{ui.totalContributionPreview}</span>
                  <strong>{formatCurrency(result.parentTotals[ep.id]?.totalChildContribution ?? 0, locale)}</strong>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {hasExtraParents && (
        <div className="parent-participation-box">
          <span className="preset-label">
            {ui.participatingParentsLabel} ({activeChild.id}):
          </span>
          <div className="preset-row">
            {allParents.map((p) => {
              const checked = activeChild.parentIds.includes(p.id);
              const disableUncheck = checked && activeChild.parentIds.length <= 2;
              return (
                <label key={p.id} className="checkbox-label" style={{ fontSize: '0.8rem' }}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disableUncheck}
                    onChange={(e) => handleToggleParentParticipation(p.id, e.target.checked)}
                  />
                  {p.id}
                </label>
              );
            })}
          </div>
        </div>
      )}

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
        {hasMultipleChildren
          ? ui.directToChildToggle.replace('child_1', activeChild.id)
          : ui.directToChildToggle}
      </label>

      {isDirectToChild ? (
        <div className="direct-child-notice" role="note">
          {hasMultipleChildren
            ? ui.directToChildHint.replace('child_1', activeChild.id)
            : ui.directToChildHint}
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
        <div className="care-box">
          <div className="care-header">
            <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>{ui.multiParentCareLabel}</span>
            <div className="preset-row">
              <span
                className={`badge ${Math.abs(activeShareSumPct - 100) <= 0.2 ? 'badge-local' : 'badge-memory'}`}
              >
                {ui.careShareSumLabel}: {formatPercent(activeShareSumPct, locale)} %
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  onChildParentSharesChange(safeChildIndex, equalSharesFor(activeChild.parentIds))
                }
              >
                {ui.btnEqualSplit}
              </button>
            </div>
          </div>
          <div className="multi-care-grid">
            {activeChild.parentIds.map((pid) => (
              <div key={pid} className="field">
                <label htmlFor={`multi-care-${pid}`}>{pid} (%)</label>
                <input
                  id={`multi-care-${pid}`}
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round((activeChild.parentShares[pid] ?? 0) * 1000) / 10}
                  onChange={(e) => handleMultiParentSharePctChange(pid, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <details className="country-details spousal-details">
        <summary>
          <span>{ui.spousalSectionTitle}</span>
          {spousalEnabled && (
            <span className="badge badge-model" style={{ marginLeft: 8 }}>
              {ui.spousalActiveBadge}
            </span>
          )}
        </summary>
        <div className="country-details-body">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={spousalEnabled}
              onChange={(e) => {
                if (e.target.checked) {
                  onSpousalChange({
                    enabled: true,
                    mode: 'income_diff_pct',
                    diffPct: 20,
                  });
                } else {
                  onSpousalChange(undefined);
                }
              }}
            />
            {ui.spousalEnableToggle}
          </label>

          {spousalEnabled && (
            <>
              <div className="spousal-mode-row" role="group" aria-label={ui.spousalModeLabel}>
                <button
                  type="button"
                  className={`btn btn-sm ${spousalMode === 'income_diff_pct' ? 'btn-primary' : ''}`}
                  onClick={() =>
                    onSpousalChange({
                      enabled: true,
                      mode: 'income_diff_pct',
                      diffPct: spousalDiffPct,
                    })
                  }
                >
                  {ui.spousalModeDiffPct}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${spousalMode === 'manual' ? 'btn-primary' : ''}`}
                  onClick={() =>
                    onSpousalChange({
                      enabled: true,
                      mode: 'manual',
                      manualAnnual: spousalManualAnnual,
                      manualPayer: spousalManualPayer,
                    })
                  }
                >
                  {ui.spousalModeManual}
                </button>
              </div>

              {spousalMode === 'manual' ? (
                <div className="field-row-2">
                  <div className="field">
                    <label htmlFor="spousal-manual-amount">{ui.spousalManualAmountLabel}</label>
                    <input
                      ref={spousalManualWheelRef}
                      id="spousal-manual-amount"
                      type="number"
                      min={0}
                      step={100}
                      value={spousalManualAnnual}
                      onChange={(e) =>
                        onSpousalChange({
                          enabled: true,
                          mode: 'manual',
                          manualAnnual: Math.max(0, Number(e.target.value) || 0),
                          manualPayer: spousalManualPayer,
                        })
                      }
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="spousal-manual-payer">{ui.spousalManualPayerLabel}</label>
                    <select
                      id="spousal-manual-payer"
                      value={spousalManualPayer}
                      onChange={(e) =>
                        onSpousalChange({
                          enabled: true,
                          mode: 'manual',
                          manualAnnual: spousalManualAnnual,
                          manualPayer: e.target.value as 'parent_a' | 'parent_b',
                        })
                      }
                    >
                      <option value="parent_a">{ui.flowAToB}</option>
                      <option value="parent_b">{ui.flowBToA}</option>
                    </select>
                  </div>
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
                      onSpousalChange({
                        enabled: true,
                        mode: 'income_diff_pct',
                        diffPct: clamp(Number(e.target.value) || 0, 0, 100),
                      })
                    }
                  />
                  <p className="hint-text">
                    {ui.spousalBaseA}: {formatCurrency(result.spousalSupport.postChildBaseA, locale)} ·{' '}
                    {ui.spousalBaseB}: {formatCurrency(result.spousalSupport.postChildBaseB, locale)}
                  </p>
                </div>
              )}

              <p className="hint-text">{ui.spousalDisclaimerNote}</p>
            </>
          )}
        </div>
      </details>

      <details className="country-details">
        <summary>{ui.countrySectionTitle}</summary>
        <div className="country-details-body">
          <p className="hint-text">{ui.countrySectionHint}</p>

          <div className="field-row-2">
            <div className="field">
              <label htmlFor="country-primary">{ui.primaryCountryLabel}</label>
              <input
                id="country-primary"
                type="text"
                maxLength={2}
                value={period1[0]}
                placeholder="AT"
                onChange={(e) => handlePrimaryCountryChange(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="region-local">
                <span>{ui.regionLocalLabel}</span>
                <span className="badge badge-local">{ui.regionLocalBadge}</span>
              </label>
              <input
                id="region-local"
                type="text"
                maxLength={6}
                value={localRegion}
                placeholder={ui.regionLocalPlaceholder}
                onChange={(e) => onLocalRegionChange(e.target.value.toUpperCase())}
              />
            </div>
          </div>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={hasMidYearSwitch}
              onChange={(e) => handleToggleMidYear(e.target.checked)}
            />
            {ui.midYearSwitchToggle}
          </label>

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
