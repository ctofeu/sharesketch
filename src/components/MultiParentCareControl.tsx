import { useEffect, useRef, useState } from 'react';
import { formatCalcNumber } from '../domain/calculator';
import { equalParentShares, normalizeParentRatioMap } from '../domain/v2Mutations';
import { applyWheelStep, useWheelStep } from '../hooks/useWheelStep';
import { formatParentName } from '../i18n/entityLabels';
import { formatPercent, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';

interface MultiParentCareControlProps {
  parentIds: readonly string[];
  parentShares: Readonly<Record<string, number>>;
  onChange: (nextNormalizedShares: Record<string, number>) => void;
  locale: Locale;
  ui: UiCatalog;
}

function toPctDrafts(
  parentIds: readonly string[],
  parentShares: Readonly<Record<string, number>>,
): Record<string, string> {
  const drafts: Record<string, string> = {};
  for (const pid of parentIds) {
    drafts[pid] = formatCalcNumber(Math.round((parentShares[pid] ?? 0) * 1000) / 10);
  }
  return drafts;
}

function parseDrafts(
  parentIds: readonly string[],
  drafts: Readonly<Record<string, string>>,
): Record<string, number> | null {
  const parsed: Record<string, number> = {};
  for (const pid of parentIds) {
    const raw = (drafts[pid] ?? '').trim().replace(',', '.');
    if (raw === '') {
      parsed[pid] = 0;
      continue;
    }
    const num = Number(raw);
    if (!Number.isFinite(num) || num < 0) return null;
    parsed[pid] = num;
  }
  return parsed;
}

interface RatioFieldProps {
  parentId: string;
  draft: string;
  effectiveShare: number;
  isRatioMode: boolean;
  locale: Locale;
  onDraftChange: (parentId: string, raw: string) => void;
  onWheel: (parentId: string, deltaSteps: number) => void;
}

function MultiParentRatioField({
  parentId,
  draft,
  effectiveShare,
  isRatioMode,
  locale,
  onDraftChange,
  onWheel,
}: RatioFieldProps) {
  const selectOnMouseUpRef = useRef(false);
  const wheelRef = useWheelStep<HTMLInputElement>((deltaSteps) => {
    onWheel(parentId, deltaSteps);
  });

  return (
    <div className="field">
      <label htmlFor={`multi-care-${parentId}`}>{formatParentName(parentId, locale)}</label>
      <input
        ref={wheelRef}
        id={`multi-care-${parentId}`}
        type="text"
        inputMode="decimal"
        value={draft}
        onFocus={(e) => {
          if (e.currentTarget.value === '0') {
            e.currentTarget.select();
            selectOnMouseUpRef.current = true;
          }
        }}
        onMouseUp={(e) => {
          if (selectOnMouseUpRef.current) {
            selectOnMouseUpRef.current = false;
            e.preventDefault();
          }
        }}
        onBlur={() => {
          selectOnMouseUpRef.current = false;
        }}
        onChange={(e) => onDraftChange(parentId, e.target.value.replace(/^0+(\d)/, '$1'))}
      />
      {isRatioMode && (
        <span className="multi-care-pct-hint">
          → {formatPercent(effectiveShare * 100, locale)} %
        </span>
      )}
    </div>
  );
}

export function MultiParentCareControl({
  parentIds,
  parentShares,
  onChange,
  locale,
  ui,
}: MultiParentCareControlProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    toPctDrafts(parentIds, parentShares),
  );

  const idsKey = parentIds.join('|');

  // Re-sync drafts when parent set changes or when external undo/redo/import alters normalized shares
  useEffect(() => {
    const parsed = parseDrafts(parentIds, drafts);
    const localNormalized = parsed ? normalizeParentRatioMap(parsed) : null;
    const matchesExternal =
      localNormalized !== null &&
      Object.keys(localNormalized).length === parentIds.length &&
      parentIds.every((id) => Math.abs((localNormalized[id] ?? 0) - (parentShares[id] ?? 0)) <= 0.002);

    if (!matchesExternal) {
      setDrafts(toPctDrafts(parentIds, parentShares));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey, parentShares]);

  const parsedCurrent = parseDrafts(parentIds, drafts);
  const rawSum = parsedCurrent
    ? Object.values(parsedCurrent).reduce((acc, v) => acc + v, 0)
    : 0;
  const isRatioMode = Math.abs(rawSum - 100) > 0.2;

  const applyDraftMap = (nextDrafts: Record<string, string>) => {
    setDrafts(nextDrafts);
    const parsed = parseDrafts(parentIds, nextDrafts);
    if (!parsed) return;
    const normalized = normalizeParentRatioMap(parsed);
    if (normalized) {
      onChange(normalized);
    }
  };

  const handleDraftChange = (parentId: string, raw: string) => {
    applyDraftMap({ ...drafts, [parentId]: raw });
  };

  const handleWheel = (parentId: string, deltaSteps: number) => {
    const raw = (drafts[parentId] ?? '0').trim().replace(',', '.');
    const cur = Number.isFinite(Number(raw)) && Number(raw) >= 0 ? Number(raw) : 0;
    const nextNum = applyWheelStep(cur, deltaSteps, { step: 1, min: 0, decimals: 2 });
    const nextDrafts = { ...drafts, [parentId]: formatCalcNumber(nextNum) };
    const parsed = parseDrafts(parentIds, nextDrafts);
    if (!parsed) return;
    if (!normalizeParentRatioMap(parsed)) return; // avoid 0/0/0
    applyDraftMap(nextDrafts);
  };

  const handleConvertToPercent = () => {
    const parsed = parseDrafts(parentIds, drafts);
    const normalized = parsed ? normalizeParentRatioMap(parsed) : null;
    if (!normalized) return;
    setDrafts(toPctDrafts(parentIds, normalized));
    onChange(normalized);
  };

  const handleEqualSplit = () => {
    const equal = equalParentShares(parentIds);
    setDrafts(toPctDrafts(parentIds, equal));
    onChange(equal);
  };

  return (
    <div className="care-box">
      <div className="care-header">
        <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>{ui.multiParentCareLabel}</span>
        <div className="preset-row">
          <span className={`badge ${isRatioMode ? 'badge-model' : 'badge-local'}`}>
            {isRatioMode
              ? `${ui.ratioModeBadge} (${ui.careShareSumLabel}: ${formatPercent(rawSum, locale)})`
              : `${ui.careShareSumLabel}: ${formatPercent(rawSum, locale)} %`}
          </span>
          {isRatioMode && rawSum > 0 && (
            <button type="button" className="btn btn-sm btn-primary" onClick={handleConvertToPercent}>
              {ui.btnConvertToPercent}
            </button>
          )}
          <button type="button" className="btn btn-sm" onClick={handleEqualSplit}>
            {ui.btnEqualSplit}
          </button>
        </div>
      </div>

      <div className="multi-care-grid">
        {parentIds.map((pid) => (
          <MultiParentRatioField
            key={pid}
            parentId={pid}
            draft={drafts[pid] ?? '0'}
            effectiveShare={parentShares[pid] ?? 0}
            isRatioMode={isRatioMode}
            locale={locale}
            onDraftChange={handleDraftChange}
            onWheel={handleWheel}
          />
        ))}
      </div>
    </div>
  );
}
