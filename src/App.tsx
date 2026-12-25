import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { encodeShareUrl, exportScenarioJson } from './codec/shareCodec';
import { decodeShareV2Hash, encodeShareV2Url, exportScenarioV2Json } from './codec/v2ShareCodec';
import { JsonImportModal } from './components/JsonImportModal';
import { QrModal } from './components/QrModal';
import { ResultPanel } from './components/ResultPanel';
import { ScenarioForm } from './components/ScenarioForm';
import { ScenarioSlotsBar } from './components/ScenarioSlotsBar';
import { ShareBar } from './components/ShareBar';
import { SpartanCalculator } from './components/SpartanCalculator';
import {
  compactCountryForPayload,
  expandCountryFromPayload,
  normalizeCountryPeriods,
  normalizeRegionCode,
} from './domain/countryPeriods';
import { genericV1Adapter, getRulesetAdapter } from './domain/rulesetAdapter';
import {
  DEFAULT_COUNTRY,
  DEFAULT_SCENARIO_ID,
  type AgeBracket,
  type CountryPeriod,
  type LocalScenarioRecord,
  type V1ScenarioPayload,
} from './domain/types';
import { calculateScenarioV2 } from './domain/v2Engine';
import { migrateV1ToV2 } from './domain/v2Migration';
import {
  createDefaultV2Scenario,
  nextChildId,
  nextParentId,
  type ChildPayoutMode,
  type SpousalSupportInput,
  type V2ChildEntry,
  type V2ScenarioPayload,
} from './domain/v2Types';
import { detectInitialLocale, writeStoredLocale, type Locale } from './i18n/locale';
import { UI_CATALOG } from './i18n/uiCatalog';
import {
  createNextSlotId,
  createScenarioStore,
  exportStoreBackupJson,
  importStoreBackupJson,
  sanitizeSlotLabel,
  type ScenarioStore,
  type StorageBackend,
} from './storage/scenarioStore';

interface StatusBanner {
  tone: 'info' | 'ok' | 'warn' | 'error';
  text: string;
}

function withCompactedCountryV2(
  base: V2ScenarioPayload,
  periods: readonly CountryPeriod[],
): V2ScenarioPayload {
  const compacted = compactCountryForPayload(periods, DEFAULT_COUNTRY);
  const child: V2ScenarioPayload['child'] = {
    id: base.child.id,
    careShareA: base.child.careShareA,
  };
  if (base.child.ageBracket !== undefined) child.ageBracket = base.child.ageBracket;
  if (base.child.payoutMode === 'direct_to_child') child.payoutMode = 'direct_to_child';
  if (base.child.parentShares) child.parentShares = { ...base.child.parentShares };
  if (base.child.parentPcts) child.parentPcts = { ...base.child.parentPcts };
  if (compacted.c !== undefined) child.c = compacted.c;
  if (compacted.cp !== undefined) child.cp = compacted.cp;
  return {
    v: 2,
    modelId: base.modelId,
    year: base.year,
    child,
    ...(base.children && base.children.length > 0 ? { children: base.children } : {}),
    parents: {
      a: { ...base.parents.a },
      b: { ...base.parents.b },
    },
    ...(base.extraParents && base.extraParents.length > 0
      ? { extraParents: base.extraParents }
      : {}),
    ...(base.spousal?.enabled ? { spousal: { ...base.spousal } } : {}),
  };
}

function toV1IfCompatible(payload: V2ScenarioPayload): V1ScenarioPayload | null {
  if (
    payload.modelId !== 'generic_v1' ||
    payload.child.payoutMode === 'direct_to_child' ||
    payload.child.parentShares !== undefined ||
    (payload.children?.length ?? 0) > 0 ||
    (payload.extraParents?.length ?? 0) > 0 ||
    payload.spousal?.enabled
  ) {
    return null;
  }
  const child: V1ScenarioPayload['child'] = {
    id: payload.child.id,
    careShareA: payload.child.careShareA,
  };
  if (payload.child.ageBracket !== undefined) child.ageBracket = payload.child.ageBracket;
  if (payload.child.c !== undefined) child.c = payload.child.c;
  if (payload.child.cp !== undefined) child.cp = payload.child.cp;
  return {
    v: 1,
    modelId: 'generic_v1',
    year: payload.year,
    child,
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
  };
}

function buildLocalRecord(
  id: string,
  payload: V2ScenarioPayload,
  countryPeriods: readonly CountryPeriod[],
  localRegion: string,
  localLabel: string,
): LocalScenarioRecord {
  const v1Compat = toV1IfCompatible(payload);
  const region = normalizeRegionCode(localRegion);
  const label = sanitizeSlotLabel(localLabel);
  return {
    id,
    updatedAt: Date.now(),
    payload: v1Compat ?? payload,
    localMeta: {
      countryPeriods: normalizeCountryPeriods(countryPeriods),
      ...(label ? { label } : {}),
      ...(region ? { region } : {}),
    },
  };
}

function getBaseUrlWithoutHash(): string {
  const url = new URL(window.location.href);
  url.hash = '';
  return url.toString();
}

export function App() {
  const [locale, setLocale] = useState<Locale>(() => detectInitialLocale());
  const ui = UI_CATALOG[locale];

  const [activeSlotId, setActiveSlotId] = useState<string>(DEFAULT_SCENARIO_ID);
  const [slots, setSlots] = useState<LocalScenarioRecord[]>(() => [
    buildLocalRecord(DEFAULT_SCENARIO_ID, createDefaultV2Scenario(), [[DEFAULT_COUNTRY]], '', ''),
  ]);
  const [payload, setPayload] = useState<V2ScenarioPayload>(() => createDefaultV2Scenario());
  const [countryPeriods, setCountryPeriods] = useState<CountryPeriod[]>([[DEFAULT_COUNTRY]]);
  const [localRegion, setLocalRegion] = useState<string>('');
  const [localLabel, setLocalLabel] = useState<string>('');
  const [showMonthly, setShowMonthly] = useState<boolean>(false);
  const [storageBackend, setStorageBackend] = useState<StorageBackend | null>(null);
  const [banner, setBanner] = useState<StatusBanner | null>(null);
  const [isQrOpen, setIsQrOpen] = useState<boolean>(false);
  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);

  const storeRef = useRef<ScenarioStore | null>(null);
  const hydratedRef = useRef<boolean>(false);

  const upsertSlotInState = useCallback((record: LocalScenarioRecord) => {
    setSlots((prev) => {
      const idx = prev.findIndex((s) => s.id === record.id);
      if (idx === -1) return [...prev, record];
      const next = [...prev];
      next[idx] = record;
      return next;
    });
  }, []);

  const applyRecordToEditor = useCallback((record: LocalScenarioRecord) => {
    const upgraded = record.payload.v === 1 ? migrateV1ToV2(record.payload) : record.payload;
    setActiveSlotId(record.id);
    setPayload(upgraded);
    setCountryPeriods(
      record.localMeta.countryPeriods.length > 0
        ? record.localMeta.countryPeriods
        : expandCountryFromPayload(upgraded as unknown as V1ScenarioPayload, DEFAULT_COUNTRY),
    );
    setLocalRegion(record.localMeta.region ?? '');
    setLocalLabel(record.localMeta.label ?? '');
  }, []);

  const applyImportedPayload = useCallback((nextPayload: V2ScenarioPayload) => {
    const expanded = expandCountryFromPayload(nextPayload as unknown as V1ScenarioPayload, DEFAULT_COUNTRY);
    setPayload(withCompactedCountryV2(nextPayload, expanded));
    setCountryPeriods(expanded);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    writeStoredLocale(locale);
  }, [locale]);

  // Initialize local store and load from URL hash (priority) or local storage
  useEffect(() => {
    let active = true;
    const init = async () => {
      const store = await createScenarioStore();
      if (!active) return;
      storeRef.current = store;
      setStorageBackend(store.backend);

      const existingSlots = await store.list();
      if (!active) return;

      const hash = window.location.hash;
      if (hash && hash.includes('s=')) {
        const decoded = decodeShareV2Hash(hash);
        if (decoded.ok) {
          const expanded = expandCountryFromPayload(
            decoded.payload as unknown as V1ScenarioPayload,
            DEFAULT_COUNTRY,
          );
          const compacted = withCompactedCountryV2(decoded.payload, expanded);
          const targetRecord = buildLocalRecord(DEFAULT_SCENARIO_ID, compacted, expanded, '', '');
          applyRecordToEditor(targetRecord);
          setSlots(existingSlots.length > 0 ? existingSlots : [targetRecord]);
          upsertSlotInState(targetRecord);
          setBanner({ tone: 'info', text: UI_CATALOG[locale].statusLoadedFromHash });
          hydratedRef.current = true;
          return;
        }
        setBanner({ tone: 'error', text: UI_CATALOG[locale].statusHashInvalid });
      }

      if (existingSlots.length > 0) {
        const primary =
          existingSlots.find((s) => s.id === DEFAULT_SCENARIO_ID) ?? existingSlots[0];
        setSlots(existingSlots);
        applyRecordToEditor(primary);
      } else if (store.backend === 'memory') {
        setBanner({ tone: 'warn', text: UI_CATALOG[locale].statusMemoryFallback });
      }

      hydratedRef.current = true;
    };

    void init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyRecordToEditor, upsertSlotInState]);

  // React to hash navigation in the same tab
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (!hash || !hash.includes('s=')) return;
      const decoded = decodeShareV2Hash(hash);
      if (decoded.ok) {
        applyImportedPayload(decoded.payload);
        setBanner({ tone: 'info', text: ui.statusLoadedFromHash });
      } else {
        setBanner({ tone: 'error', text: ui.statusHashInvalid });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [applyImportedPayload, ui.statusHashInvalid, ui.statusLoadedFromHash]);

  // Persist active pseudonymized scenario locally after hydration
  useEffect(() => {
    if (!hydratedRef.current || !storeRef.current) return;
    const record = buildLocalRecord(activeSlotId, payload, countryPeriods, localRegion, localLabel);
    upsertSlotInState(record);
    const timer = window.setTimeout(() => {
      void storeRef.current?.save(record);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [activeSlotId, payload, countryPeriods, localRegion, localLabel, upsertSlotInState]);

  const activeAdapter = useMemo(
    () => getRulesetAdapter(payload.modelId) ?? genericV1Adapter,
    [payload.modelId],
  );
  const v2Result = useMemo(() => calculateScenarioV2(payload), [payload]);
  const primaryCountry = countryPeriods[0]?.[0] ?? payload.child.c ?? DEFAULT_COUNTRY;
  const normalizedLocalRegion = normalizeRegionCode(localRegion);

  const flushActiveRecord = useCallback((): LocalScenarioRecord => {
    const record = buildLocalRecord(activeSlotId, payload, countryPeriods, localRegion, localLabel);
    upsertSlotInState(record);
    void storeRef.current?.save(record);
    return record;
  }, [activeSlotId, payload, countryPeriods, localRegion, localLabel, upsertSlotInState]);

  const handleSelectSlot = (slotId: string) => {
    if (slotId === activeSlotId) return;
    flushActiveRecord();
    const target = slots.find((s) => s.id === slotId);
    if (!target) return;
    applyRecordToEditor(target);
  };

  const handleDuplicateSlot = () => {
    const current = flushActiveRecord();
    const nextId = createNextSlotId(slots.map((s) => s.id));
    const currentName = sanitizeSlotLabel(localLabel) ?? `${ui.slotDefaultPrefix} ${slots.length}`;
    const copyLabel = sanitizeSlotLabel(`${currentName} (2)`);
    const cloned: LocalScenarioRecord = {
      id: nextId,
      updatedAt: Date.now(),
      payload: current.payload,
      localMeta: {
        ...current.localMeta,
        ...(copyLabel ? { label: copyLabel } : {}),
      },
    };
    upsertSlotInState(cloned);
    void storeRef.current?.save(cloned);
    applyRecordToEditor(cloned);
  };

  const handleDeleteSlot = (slotId: string) => {
    if (slots.length <= 1) return;
    const remaining = slots.filter((s) => s.id !== slotId);
    setSlots(remaining);
    void storeRef.current?.delete(slotId);
    if (slotId === activeSlotId) {
      applyRecordToEditor(remaining[0]);
    }
  };

  const handleYearChange = (year: number) => {
    setPayload((prev) => ({ ...prev, year }));
  };

  const handleAgeBracketChange = (childIndex: number, ageBracket: AgeBracket | undefined) => {
    setPayload((prev) => {
      if (childIndex === 0) {
        const child: V2ScenarioPayload['child'] = {
          id: prev.child.id,
          careShareA: prev.child.careShareA,
        };
        if (ageBracket !== undefined) child.ageBracket = ageBracket;
        if (prev.child.payoutMode === 'direct_to_child') child.payoutMode = 'direct_to_child';
        if (prev.child.c !== undefined) child.c = prev.child.c;
        if (prev.child.cp !== undefined) child.cp = prev.child.cp;
        return { ...prev, child };
      }
      const extras = [...(prev.children ?? [])];
      const target = extras[childIndex - 1];
      if (!target) return prev;
      const updated: V2ChildEntry = { ...target };
      if (ageBracket !== undefined) {
        updated.ageBracket = ageBracket;
      } else {
        delete updated.ageBracket;
      }
      extras[childIndex - 1] = updated;
      return { ...prev, children: extras };
    });
  };

  const handleParentNetChange = (parentId: string, value: number) => {
    setPayload((prev) => {
      if (parentId === 'parent_a') {
        return {
          ...prev,
          parents: { ...prev.parents, a: { ...prev.parents.a, netAnnual: value } },
        };
      }
      if (parentId === 'parent_b') {
        return {
          ...prev,
          parents: { ...prev.parents, b: { ...prev.parents.b, netAnnual: value } },
        };
      }
      return {
        ...prev,
        extraParents: (prev.extraParents ?? []).map((p) =>
          p.id === parentId ? { ...p, netAnnual: value } : p,
        ),
      };
    });
  };

  const handleChildPctChange = (childIndex: number, parentId: string, value: number) => {
    setPayload((prev) => {
      if (childIndex === 0) {
        if (parentId === 'parent_a') {
          return { ...prev, parents: { ...prev.parents, a: { ...prev.parents.a, pct: value } } };
        }
        if (parentId === 'parent_b') {
          return { ...prev, parents: { ...prev.parents, b: { ...prev.parents.b, pct: value } } };
        }
        return {
          ...prev,
          child: {
            ...prev.child,
            parentPcts: { ...(prev.child.parentPcts ?? {}), [parentId]: value },
          },
        };
      }
      const extras = [...(prev.children ?? [])];
      const target = extras[childIndex - 1];
      if (!target) return prev;
      if (parentId === 'parent_a') {
        extras[childIndex - 1] = { ...target, pctA: value };
      } else if (parentId === 'parent_b') {
        extras[childIndex - 1] = { ...target, pctB: value };
      } else {
        extras[childIndex - 1] = {
          ...target,
          parentPcts: { ...(target.parentPcts ?? {}), [parentId]: value },
        };
      }
      return { ...prev, children: extras };
    });
  };

  const handleChildParentSharesChange = (childIndex: number, shares: Record<string, number>) => {
    setPayload((prev) => {
      const keys = Object.keys(shares);
      const isStandardAB =
        keys.length === 2 && keys.includes('parent_a') && keys.includes('parent_b');
      if (childIndex === 0) {
        const nextChild = { ...prev.child };
        if (isStandardAB) {
          delete nextChild.parentShares;
          nextChild.careShareA = shares.parent_a;
        } else {
          nextChild.parentShares = shares;
        }
        return { ...prev, child: nextChild };
      }
      const extras = [...(prev.children ?? [])];
      const target = extras[childIndex - 1];
      if (!target) return prev;
      const updated: V2ChildEntry = { ...target };
      if (isStandardAB) {
        delete updated.parentShares;
        updated.careShareA = shares.parent_a;
      } else {
        updated.parentShares = shares;
      }
      extras[childIndex - 1] = updated;
      return { ...prev, children: extras };
    });
  };

  const handleAddParent = () => {
    setPayload((prev) => ({
      ...prev,
      extraParents: [
        ...(prev.extraParents ?? []),
        { id: nextParentId(prev), netAnnual: 36000, pct: 20 },
      ],
    }));
  };

  const handleRemoveParent = (parentId: string) => {
    setPayload((prev) => {
      const nextExtras = (prev.extraParents ?? []).filter((p) => p.id !== parentId);
      const cleanChild = <T extends V2ChildEntry>(entry: T): T => {
        const copy: V2ChildEntry = { ...entry };
        if (copy.parentShares && parentId in copy.parentShares) {
          const rest = { ...copy.parentShares };
          delete rest[parentId];
          const remainingIds = Object.keys(rest);
          if (remainingIds.length < 2) {
            delete copy.parentShares;
          } else {
            const share = Math.round((1 / remainingIds.length) * 10000) / 10000;
            const normalized: Record<string, number> = {};
            let rem = 1;
            remainingIds.forEach((id, i) => {
              normalized[id] =
                i === remainingIds.length - 1 ? Math.round(rem * 10000) / 10000 : share;
              rem -= share;
            });
            copy.parentShares = normalized;
          }
        }
        if (copy.parentPcts && parentId in copy.parentPcts) {
          const restPcts = { ...copy.parentPcts };
          delete restPcts[parentId];
          if (Object.keys(restPcts).length === 0) {
            delete copy.parentPcts;
          } else {
            copy.parentPcts = restPcts;
          }
        }
        return copy as T;
      };

      const next: V2ScenarioPayload = {
        v: 2,
        modelId: prev.modelId,
        year: prev.year,
        child: cleanChild(prev.child),
        ...(prev.children && prev.children.length > 0
          ? { children: prev.children.map(cleanChild) }
          : {}),
        parents: { a: { ...prev.parents.a }, b: { ...prev.parents.b } },
        ...(prev.spousal?.enabled ? { spousal: { ...prev.spousal } } : {}),
      };
      if (nextExtras.length > 0) {
        next.extraParents = nextExtras;
      }
      return next;
    });
  };

  const handleCareShareAChange = (childIndex: number, careShareA: number) => {
    setPayload((prev) => {
      if (childIndex === 0) {
        return {
          ...prev,
          child: {
            ...prev.child,
            careShareA,
          },
        };
      }
      const extras = [...(prev.children ?? [])];
      const target = extras[childIndex - 1];
      if (!target) return prev;
      extras[childIndex - 1] = { ...target, careShareA };
      return { ...prev, children: extras };
    });
  };

  const handlePayoutModeChange = (childIndex: number, mode: ChildPayoutMode) => {
    setPayload((prev) => {
      if (childIndex === 0) {
        const child: V2ScenarioPayload['child'] = {
          id: prev.child.id,
          careShareA: prev.child.careShareA,
        };
        if (prev.child.ageBracket !== undefined) child.ageBracket = prev.child.ageBracket;
        if (mode === 'direct_to_child') child.payoutMode = 'direct_to_child';
        if (prev.child.c !== undefined) child.c = prev.child.c;
        if (prev.child.cp !== undefined) child.cp = prev.child.cp;
        return { ...prev, child };
      }
      const extras = [...(prev.children ?? [])];
      const target = extras[childIndex - 1];
      if (!target) return prev;
      const updated: V2ChildEntry = { ...target };
      if (mode === 'direct_to_child') {
        updated.payoutMode = 'direct_to_child';
      } else {
        delete updated.payoutMode;
      }
      extras[childIndex - 1] = updated;
      return { ...prev, children: extras };
    });
  };

  const handleAddChild = () => {
    setPayload((prev) => {
      const id = nextChildId(prev);
      const entry: V2ChildEntry = {
        id,
        careShareA: prev.child.careShareA,
        pctA: prev.parents.a.pct,
        pctB: prev.parents.b.pct,
      };
      return {
        ...prev,
        children: [...(prev.children ?? []), entry],
      };
    });
  };

  const handleRemoveChild = (childIndex: number) => {
    if (childIndex <= 0) return;
    setPayload((prev) => {
      const nextExtras = (prev.children ?? []).filter((_, idx) => idx !== childIndex - 1);
      const next: V2ScenarioPayload = {
        v: 2,
        modelId: prev.modelId,
        year: prev.year,
        child: { ...prev.child },
        parents: {
          a: { ...prev.parents.a },
          b: { ...prev.parents.b },
        },
        ...(prev.spousal?.enabled ? { spousal: { ...prev.spousal } } : {}),
      };
      if (nextExtras.length > 0) {
        next.children = nextExtras;
      }
      return next;
    });
  };

  const handleSpousalChange = (spousal: SpousalSupportInput | undefined) => {
    setPayload((prev) => {
      const next: V2ScenarioPayload = {
        v: 2,
        modelId: prev.modelId,
        year: prev.year,
        child: { ...prev.child },
        ...(prev.children && prev.children.length > 0 ? { children: prev.children } : {}),
        parents: {
          a: { ...prev.parents.a },
          b: { ...prev.parents.b },
        },
      };
      if (spousal?.enabled) {
        next.spousal = { ...spousal };
      }
      return next;
    });
  };

  const handleCountryPeriodsChange = (periods: CountryPeriod[]) => {
    setCountryPeriods(periods);
    setPayload((prev) => withCompactedCountryV2(prev, periods));
  };

  const handleReset = () => {
    const fresh = createDefaultV2Scenario();
    setPayload(fresh);
    setCountryPeriods([[DEFAULT_COUNTRY]]);
    setLocalRegion('');
    setLocalLabel('');
    setShowMonthly(false);
    setBanner(null);
    if (window.location.hash) {
      window.history.replaceState(null, '', getBaseUrlWithoutHash());
    }
    const freshRecord = buildLocalRecord(activeSlotId, fresh, [[DEFAULT_COUNTRY]], '', '');
    upsertSlotInState(freshRecord);
    if (slots.length <= 1) {
      void storeRef.current?.delete(activeSlotId);
    } else {
      void storeRef.current?.save(freshRecord);
    }
  };

  const handleExportJson = () => {
    const v1Compat = toV1IfCompatible(payload);
    const json = v1Compat ? exportScenarioJson(v1Compat, true) : exportScenarioV2Json(payload, true);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sharesketch-${payload.year}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBanner({ tone: 'ok', text: ui.statusJsonExported });
  };

  const handleCopyUrl = async () => {
    const base = getBaseUrlWithoutHash();
    const v1Compat = toV1IfCompatible(payload);
    const encoded = v1Compat ? encodeShareUrl(v1Compat, base) : encodeShareV2Url(payload, base);
    if (!encoded.ok) {
      setBanner({ tone: 'warn', text: ui.statusUrlTooLong });
      return;
    }
    try {
      await navigator.clipboard.writeText(encoded.url);
      setBanner({
        tone: encoded.compactedCp ? 'warn' : 'ok',
        text: encoded.compactedCp ? ui.statusUrlCompacted : ui.statusUrlCopied,
      });
    } catch {
      setBanner({ tone: 'warn', text: ui.statusClipboardError });
    }
  };

  const handleImportJsonSuccess = (imported: V2ScenarioPayload) => {
    applyImportedPayload(imported);
    setBanner({ tone: 'ok', text: ui.statusJsonImported });
  };

  const handleExportStoreBackup = () => {
    const record = buildLocalRecord(activeSlotId, payload, countryPeriods, localRegion, localLabel);
    const json = exportStoreBackupJson(record, true);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sharesketch-store-backup-${payload.year}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBanner({ tone: 'ok', text: ui.statusBackupExported });
  };

  const handleImportStoreBackup = (rawJson: string) => {
    const imported = importStoreBackupJson(rawJson);
    if (!imported.ok) {
      setBanner({ tone: 'error', text: `${ui.statusBackupInvalid} ${imported.error}` });
      return;
    }
    const { record } = imported;
    const restoredRecord: LocalScenarioRecord = {
      ...record,
      id: activeSlotId,
    };
    applyRecordToEditor(restoredRecord);
    upsertSlotInState(restoredRecord);
    void storeRef.current?.save(restoredRecord);
    setBanner({ tone: 'ok', text: ui.statusBackupImported });
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-group">
          <div className="brand-title-row">
            <h1>{ui.appTitle}</h1>
            <span className="badge badge-model">
              {activeAdapter.modelId} · {primaryCountry}
            </span>
            {normalizedLocalRegion && (
              <span className="badge badge-local">
                {ui.localRegionBadgePrefix}: {normalizedLocalRegion}
              </span>
            )}
            {storageBackend && (
              <span
                className={`badge ${
                  storageBackend === 'indexeddb' ? 'badge-local' : 'badge-memory'
                }`}
              >
                {storageBackend === 'indexeddb'
                  ? ui.storageBadgeIndexedDb
                  : ui.storageBadgeMemory}
              </span>
            )}
          </div>
          <p className="brand-subtitle">{ui.appSubtitle}</p>
        </div>

        <div className="header-actions">
          <div className="lang-toggle" role="group" aria-label={ui.languageLabel}>
            <button
              type="button"
              className={locale === 'de' ? 'active' : ''}
              onClick={() => setLocale('de')}
              aria-pressed={locale === 'de'}
            >
              DE
            </button>
            <button
              type="button"
              className={locale === 'en' ? 'active' : ''}
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
            >
              EN
            </button>
          </div>
          <button type="button" className="btn btn-sm" onClick={handleReset}>
            {ui.resetButton}
          </button>
        </div>
      </header>

      {banner && (
        <div className={`status-banner ${banner.tone}`} role="status">
          <span>{banner.text}</span>
          <button
            type="button"
            className="banner-dismiss"
            onClick={() => setBanner(null)}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      )}

      <ScenarioSlotsBar
        slots={slots}
        activeSlotId={activeSlotId}
        activeLabel={localLabel}
        locale={locale}
        ui={ui}
        onSelectSlot={handleSelectSlot}
        onDuplicateSlot={handleDuplicateSlot}
        onRenameActiveSlot={setLocalLabel}
        onDeleteSlot={handleDeleteSlot}
      />

      <main className="main-grid">
        <ScenarioForm
          payload={payload}
          result={v2Result}
          countryPeriods={countryPeriods}
          localRegion={localRegion}
          locale={locale}
          ui={ui}
          onYearChange={handleYearChange}
          onAgeBracketChange={handleAgeBracketChange}
          onParentNetChange={handleParentNetChange}
          onChildPctChange={handleChildPctChange}
          onCareShareAChange={handleCareShareAChange}
          onChildParentSharesChange={handleChildParentSharesChange}
          onAddParent={handleAddParent}
          onRemoveParent={handleRemoveParent}
          onPayoutModeChange={handlePayoutModeChange}
          onAddChild={handleAddChild}
          onRemoveChild={handleRemoveChild}
          onSpousalChange={handleSpousalChange}
          onCountryPeriodsChange={handleCountryPeriodsChange}
          onLocalRegionChange={setLocalRegion}
        />

        <ResultPanel
          result={v2Result}
          modelId={activeAdapter.modelId}
          primaryCountry={primaryCountry}
          localRegion={normalizedLocalRegion}
          showMonthly={showMonthly}
          onToggleMonthly={setShowMonthly}
          locale={locale}
          ui={ui}
        />
      </main>

      <ShareBar
        ui={ui}
        onExportJson={handleExportJson}
        onOpenImportJson={() => setIsImportOpen(true)}
        onCopyUrl={() => {
          void handleCopyUrl();
        }}
        onOpenQr={() => setIsQrOpen(true)}
        onExportBackup={handleExportStoreBackup}
        onImportBackup={handleImportStoreBackup}
      />

      <SpartanCalculator payload={payload} showMonthly={showMonthly} ui={ui} />

      <footer className="app-footer">{ui.privacyFootNote}</footer>

      {isQrOpen && (
        <QrModal
          payload={payload}
          baseUrl={getBaseUrlWithoutHash()}
          ui={ui}
          onClose={() => setIsQrOpen(false)}
          onFallbackExportJson={handleExportJson}
        />
      )}

      {isImportOpen && (
        <JsonImportModal
          ui={ui}
          onImport={handleImportJsonSuccess}
          onClose={() => setIsImportOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
