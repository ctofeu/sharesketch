import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  parsePresetHash,
  resolvePresetHashAction,
  type ParsedPresetHash,
} from './codec/presetHash';
import { encodeShareUrl, exportScenarioJson } from './codec/shareCodec';
import { decodeShareV2Hash, encodeShareV2Url, exportScenarioV2Json } from './codec/v2ShareCodec';
import { PrintSummarySheet } from './components/PrintSummarySheet';
import { ResultPanel } from './components/ResultPanel';
import { ScenarioForm } from './components/ScenarioForm';
import { ScenarioSlotsBar } from './components/ScenarioSlotsBar';
import { ShareBar } from './components/ShareBar';
import { SpartanCalculator } from './components/SpartanCalculator';

const GrossNetModal = lazy(() =>
  import('./components/GrossNetModal').then((m) => ({ default: m.GrossNetModal })),
);
const JsonImportModal = lazy(() =>
  import('./components/JsonImportModal').then((m) => ({ default: m.JsonImportModal })),
);
const PrivacyLegalModal = lazy(() =>
  import('./components/PrivacyLegalModal').then((m) => ({ default: m.PrivacyLegalModal })),
);
const PromptLibraryModal = lazy(() =>
  import('./components/PromptLibraryModal').then((m) => ({ default: m.PromptLibraryModal })),
);
const QrModal = lazy(() =>
  import('./components/QrModal').then((m) => ({ default: m.QrModal })),
);
import { getImprintLinkLabel } from './i18n/imprintLabel';
import { computeNextAgeTransitions } from './domain/ageTransitions';
import { NEW_EU_COUNTRY_MANIFESTS } from './domain/countryRegistry';
import { buildExampleScenario, type ExampleScenarioId } from './domain/exampleScenarios';
import { computeSpecialNeedsSummary } from './domain/specialNeeds';
import {
  compactCountryForPayload,
  expandCountryFromPayload,
  normalizeCountryPeriods,
  normalizeRegionCode,
} from './domain/countryPeriods';
import type { RulesetModelId } from './domain/v2Types';
import {
  calculateWithLoadedAdapter,
  computeLoadedChildBenefitsSummary,
  isChildBenefitsLoaded,
  isV2RulesetLoaded,
  loadChildBenefitsCalculator,
  loadV2RulesetAdapter,
} from './domain/rulesetRegistry';
import {
  buildScopedExportPayload,
  encodeExportScopeKey,
  listAvailableExportScopes,
  type ExportScope,
} from './domain/scopedExport';
import { mergePartialImport, type V2PartialImportPayload } from './domain/partialImport';
import {
  DEFAULT_COUNTRY,
  DEFAULT_SCENARIO_ID,
  type AgeBracket,
  type CountryPeriod,
  type LocalScenarioRecord,
  type V1ScenarioPayload,
} from './domain/types';
import { migrateV1ToV2, toV1IfCompatible } from './domain/v2Migration';
import {
  carryOverNationalToGeneric,
  removeChildAndRenumber,
  removeParentAndRenumber,
  removeSpousalAndRenumber,
} from './domain/v2Mutations';
import {
  createDefaultGrossNetInput,
  type GrossNetCountry,
  type GrossNetInput,
  type GrossNetScenarioContext,
} from './domain/grossNet/types';
import { deriveAgeInfoForYear } from './domain/birthDate';
import {
  getAllV2Children,
  createDefaultV2Scenario,
  getAllV2Parents,
  getAllV2Spousals,
  nextChildId,
  nextParentId,
  type BenefitRecipient,
  type ChildPayoutMode,
  type CurrencyCode,
  type SpousalSupportInput,
  type V2ChildEntry,
  type V2ParentInput,
  type V2ScenarioPayload,
} from './domain/v2Types';
import {
  canRedoSlot,
  canUndoSlot,
  createHistoryMap,
  initSlotHistory,
  recordSlotChange,
  redoSlotHistory,
  removeSlotHistory,
  undoSlotHistory,
  type DraftSnapshot,
  type SlotHistoryMap,
} from './hooks/useSlotHistory';
import {
  clearCountryHintDismissed,
  detectLocalCountry,
  readCountryHintDismissed,
  writeCountryHintDismissed,
} from './i18n/detectCountry';
import { detectInitialLocale, SUPPORTED_LOCALES, writeStoredLocale, type Locale } from './i18n/locale';
import {
  applyThemeToDocument,
  readStoredTheme,
  resolveEffectiveTheme,
  toggleThemePreference,
  writeStoredTheme,
  type EffectiveTheme,
  type ThemePreference,
} from './i18n/theme';
import { getUiCatalog, isLocaleLoaded, loadLocaleResources } from './i18n/localeLoader';
import { clearFxRateCache } from './services/ecbFxRates';
import {
  createGrossNetStore,
  type GrossNetStore,
} from './storage/grossNetStore';
import { createTabSyncClient, type TabSyncClient } from './storage/tabSync';
import {
  createNextSlotId,
  createScenarioStore,
  exportStoreBackupJson,
  importStoreBackupJson,
  nextDuplicateSlotLabel,
  sanitizeSlotLabel,
  type ScenarioStore,
  type StorageBackend,
} from './storage/scenarioStore';

interface StatusBanner {
  tone: 'info' | 'ok' | 'warn' | 'error';
  text: string;
  actionKind?: 'undo' | 'reload_store';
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
  if (base.child.birth !== undefined) child.birth = base.child.birth;
  if (base.child.payoutMode === 'direct_to_child') child.payoutMode = 'direct_to_child';
  if (base.child.parentShares) child.parentShares = { ...base.child.parentShares };
  if (base.child.parentPcts) child.parentPcts = { ...base.child.parentPcts };
  if (base.child.ownIncomeAnnual !== undefined) child.ownIncomeAnnual = base.child.ownIncomeAnnual;
  if (base.child.childcareCostAnnual !== undefined) child.childcareCostAnnual = base.child.childcareCostAnnual;
  if (base.child.specialNeedsAnnual !== undefined) child.specialNeedsAnnual = base.child.specialNeedsAnnual;
  if (base.child.benefitRecipient !== undefined) child.benefitRecipient = base.child.benefitRecipient;
  if (base.child.taxCreditRecipient !== undefined && base.child.taxCreditRecipient !== 'split') {
    child.taxCreditRecipient = base.child.taxCreditRecipient;
  }
  if (compacted.c !== undefined) child.c = compacted.c;
  if (compacted.cp !== undefined) child.cp = compacted.cp;
  return {
    v: 2,
    modelId: base.modelId,
    year: base.year,
    ...(base.currency ? { currency: base.currency } : {}),
    ...(base.childBenefitsPoolMode === true ? { childBenefitsPoolMode: true } : {}),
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
    ...(base.extraSpousals && base.extraSpousals.length > 0
      ? { extraSpousals: base.extraSpousals.map((s) => ({ ...s })) }
      : {}),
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
  const [theme, setTheme] = useState<ThemePreference>(() => readStoredTheme());
  const [effectiveTheme, setEffectiveTheme] = useState<EffectiveTheme>(() =>
    resolveEffectiveTheme(readStoredTheme()),
  );
  const [localeRevision, setLocaleRevision] = useState(0);
  const [rulesetRevision, setRulesetRevision] = useState(0);
  const ui = useMemo(() => {
    void localeRevision;
    return getUiCatalog(locale);
  }, [locale, localeRevision]);

  useEffect(() => {
    if (isLocaleLoaded(locale)) return;
    let cancelled = false;
    loadLocaleResources(locale).then(() => {
      if (!cancelled) setLocaleRevision((r) => r + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    applyThemeToDocument(theme);
    setEffectiveTheme(resolveEffectiveTheme(theme));
    if (theme !== 'system') {
      writeStoredTheme(theme);
    }
    if (theme === 'system' && typeof window.matchMedia === 'function') {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = (e: MediaQueryListEvent) => {
        setEffectiveTheme(e.matches ? 'dark' : 'light');
      };
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    }
    return undefined;
  }, [theme]);

  const detectedLocal = useMemo(() => detectLocalCountry(), []);
  const [countryHintDismissed, setCountryHintDismissed] = useState<boolean>(() =>
    readCountryHintDismissed(),
  );
  const [loadedFromHash, setLoadedFromHash] = useState<boolean>(false);

  const initialPayload = useMemo<V2ScenarioPayload>(() => {
    const base = createDefaultV2Scenario();
    if (detectedLocal.currency !== 'EUR') {
      return {
        ...base,
        currency: detectedLocal.currency,
        child: { ...base.child, c: detectedLocal.country },
      };
    }
    return {
      ...base,
      child: { ...base.child, c: detectedLocal.country },
    };
  }, [detectedLocal]);
  const [activeSlotId, setActiveSlotId] = useState<string>(DEFAULT_SCENARIO_ID);
  const [slots, setSlots] = useState<LocalScenarioRecord[]>(() => [
    buildLocalRecord(DEFAULT_SCENARIO_ID, initialPayload, [[detectedLocal.country]], '', ''),
  ]);
  const [draft, setDraft] = useState<DraftSnapshot>(() => ({
    payload: initialPayload,
    countryPeriods: [[detectedLocal.country]],
    localRegion: '',
    localLabel: '',
  }));
  const [historyMap, setHistoryMap] = useState<SlotHistoryMap>(() =>
    initSlotHistory(createHistoryMap(), DEFAULT_SCENARIO_ID, {
      payload: initialPayload,
      countryPeriods: [[detectedLocal.country]],
      localRegion: '',
      localLabel: '',
    }),
  );

  const [showMonthly, setShowMonthly] = useState<boolean>(false);
  const [exportScope, setExportScope] = useState<ExportScope>({ kind: 'all' });
  const [storageBackend, setStorageBackend] = useState<StorageBackend | null>(null);
  const [banner, setBanner] = useState<StatusBanner | null>(null);
  const [fallbackShareUrl, setFallbackShareUrl] = useState<string | null>(null);
  const [isQrOpen, setIsQrOpen] = useState<boolean>(false);
  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);
  const [isPromptsOpen, setIsPromptsOpen] = useState<boolean>(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(false);
  const [grossNetModalParentId, setGrossNetModalParentId] = useState<string | null>(null);
  const [grossNetInitialInput, setGrossNetInitialInput] = useState<GrossNetInput | null>(null);
  const [grossNetHasSaved, setGrossNetHasSaved] = useState<boolean>(false);
  const [savedGrossNetParentIds, setSavedGrossNetParentIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [printQr, setPrintQr] = useState<{ dataUrl: string | null; tooLong: boolean }>({
    dataUrl: null,
    tooLong: false,
  });
  const [printTrigger, setPrintTrigger] = useState<number>(0);

  const storeRef = useRef<ScenarioStore | null>(null);
  const grossNetStoreRef = useRef<GrossNetStore | null>(null);
  const tabSyncRef = useRef<TabSyncClient | null>(null);
  const hydratedRef = useRef<boolean>(false);
  const slotsRef = useRef<LocalScenarioRecord[]>(slots);
  slotsRef.current = slots;
  const activeDraftRef = useRef<DraftSnapshot>(draft);
  activeDraftRef.current = draft;
  const activeSlotIdRef = useRef<string>(activeSlotId);
  activeSlotIdRef.current = activeSlotId;

  const { payload, countryPeriods, localRegion, localLabel } = draft;

  useEffect(() => {
    const needsAdapter = !isV2RulesetLoaded(payload.modelId);
    const needsBenefits =
      (payload.modelId !== 'generic_v1' || payload.childBenefitsPoolMode === true) &&
      !isChildBenefitsLoaded();
    if (!needsAdapter && !needsBenefits) return;
    let cancelled = false;
    const tasks: Promise<unknown>[] = [];
    if (needsAdapter) tasks.push(loadV2RulesetAdapter(payload.modelId));
    if (needsBenefits) tasks.push(loadChildBenefitsCalculator());
    Promise.all(tasks).then(() => {
      if (!cancelled) setRulesetRevision((r) => r + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [payload.modelId, payload.childBenefitsPoolMode]);

  const activeModelId = payload.modelId;
  const primaryCountry = countryPeriods[0]?.[0] ?? payload.child.c ?? DEFAULT_COUNTRY;
  const normalizedLocalRegion = normalizeRegionCode(localRegion);
  const v2Result = useMemo(() => {
    void rulesetRevision;
    return calculateWithLoadedAdapter(payload, { localRegion: normalizedLocalRegion });
  }, [payload, normalizedLocalRegion, rulesetRevision]);
  const activeCurrency: CurrencyCode = v2Result.currency;
  const childBenefits = useMemo(() => {
    void rulesetRevision;
    return computeLoadedChildBenefitsSummary(payload, v2Result, {
      localRegion: normalizedLocalRegion,
    });
  }, [payload, v2Result, normalizedLocalRegion, rulesetRevision]);
  const specialNeeds = useMemo(
    () => computeSpecialNeedsSummary(payload, activeCurrency),
    [payload, activeCurrency],
  );
  const ageTransitions = useMemo(() => computeNextAgeTransitions(payload), [payload]);

  const availableExportScopes = useMemo(
    () => listAvailableExportScopes(payload),
    [payload],
  );
  const effectiveExportScope: ExportScope = useMemo(() => {
    const key = encodeExportScopeKey(exportScope);
    if (key === 'all') return { kind: 'all' };
    return availableExportScopes.some((s) => encodeExportScopeKey(s) === key)
      ? exportScope
      : { kind: 'all' };
  }, [availableExportScopes, exportScope]);
  const scopedExport = useMemo(
    () => buildScopedExportPayload(payload, effectiveExportScope),
    [payload, effectiveExportScope],
  );
  const exportPayload = scopedExport.payload;
  const exportResult = useMemo(() => {
    void rulesetRevision;
    return scopedExport.summary.isFiltered
      ? calculateWithLoadedAdapter(exportPayload, { localRegion: normalizedLocalRegion })
      : v2Result;
  }, [scopedExport.summary.isFiltered, exportPayload, normalizedLocalRegion, v2Result, rulesetRevision]);
  const exportChildBenefits = useMemo(() => {
    void rulesetRevision;
    return scopedExport.summary.isFiltered
      ? computeLoadedChildBenefitsSummary(exportPayload, exportResult, {
          localRegion: normalizedLocalRegion,
        })
      : childBenefits;
  }, [
    scopedExport.summary.isFiltered,
    exportPayload,
    exportResult,
    normalizedLocalRegion,
    childBenefits,
    rulesetRevision,
  ]);
  const exportSpecialNeeds = useMemo(
    () =>
      scopedExport.summary.isFiltered
        ? computeSpecialNeedsSummary(exportPayload, exportResult.currency)
        : specialNeeds,
    [scopedExport.summary.isFiltered, exportPayload, exportResult.currency, specialNeeds],
  );
  const exportAgeTransitions = useMemo(
    () => (scopedExport.summary.isFiltered ? computeNextAgeTransitions(exportPayload) : ageTransitions),
    [scopedExport.summary.isFiltered, exportPayload, ageTransitions],
  );

  useEffect(() => {
    setPrintQr({ dataUrl: null, tooLong: false });
  }, [exportPayload]);

  useEffect(() => {
    if (printTrigger === 0) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        window.print();
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [printTrigger]);

  const upsertSlotInState = useCallback((record: LocalScenarioRecord) => {
    setSlots((prev) => {
      const idx = prev.findIndex((s) => s.id === record.id);
      if (idx === -1) return [...prev, record];
      const next = [...prev];
      next[idx] = record;
      return next;
    });
  }, []);

  const commitDraftChange = useCallback(
    (updater: (prev: DraftSnapshot) => DraftSnapshot, coalesceKey?: string) => {
      setDraft((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        setHistoryMap((hMap) =>
          recordSlotChange(hMap, activeSlotId, next, { coalesceKey }),
        );
        return next;
      });
    },
    [activeSlotId],
  );

  const applyRecordToEditor = useCallback((record: LocalScenarioRecord, seedHistory: boolean) => {
    const upgraded = record.payload.v === 1 ? migrateV1ToV2(record.payload) : record.payload;
    const nextDraft: DraftSnapshot = {
      payload: upgraded,
      countryPeriods:
        record.localMeta.countryPeriods.length > 0
          ? record.localMeta.countryPeriods
          : expandCountryFromPayload(upgraded as unknown as V1ScenarioPayload, DEFAULT_COUNTRY),
      localRegion: record.localMeta.region ?? '',
      localLabel: record.localMeta.label ?? '',
    };
    setActiveSlotId(record.id);
    setDraft(nextDraft);
    setHistoryMap((hMap) =>
      seedHistory || !(record.id in hMap) ? initSlotHistory(hMap, record.id, nextDraft) : hMap,
    );
  }, []);

  const applyImportedPayload = useCallback(
    (nextPayload: V2ScenarioPayload) => {
      const expanded = expandCountryFromPayload(
        nextPayload as unknown as V1ScenarioPayload,
        DEFAULT_COUNTRY,
      );
      const compacted = withCompactedCountryV2(nextPayload, expanded);
      commitDraftChange((prev) => ({
        ...prev,
        payload: compacted,
        countryPeriods: expanded,
      }));
    },
    [commitDraftChange],
  );

  useEffect(() => {
    document.documentElement.lang = locale;
    writeStoredLocale(locale);
  }, [locale]);

  const applyPresetHashToSlots = useCallback(
    (
      baseSlots: readonly LocalScenarioRecord[],
      preset: ParsedPresetHash,
      activeLocaleForMsg: Locale,
    ): LocalScenarioRecord[] => {
      if (preset.locale) {
        setLocale(preset.locale);
      }
      if (preset.modelId !== undefined || preset.forceNew) {
        setLoadedFromHash(true);
      }
      const res = resolvePresetHashAction(baseSlots, preset, {
        country: detectedLocal.country,
        currency: detectedLocal.currency,
      });

      if (res.action === 'locale_only') {
        return [...baseSlots];
      }
      if (res.action === 'slots_full') {
        const effectiveLocale = preset.locale ?? activeLocaleForMsg;
        setBanner({ tone: 'warn', text: getUiCatalog(effectiveLocale).statusPresetSlotsFull });
        return [...baseSlots];
      }
      if (res.action === 'select_existing') {
        const target = baseSlots.find((s) => s.id === res.slotId);
        if (target) {
          setSlots([...baseSlots]);
          applyRecordToEditor(target, true);
        }
        return [...baseSlots];
      }
      if (res.action === 'reuse_blank') {
        const nextSlots = baseSlots.map((s) => (s.id === res.slotId ? res.record : s));
        setSlots(nextSlots);
        applyRecordToEditor(res.record, true);
        if (nextSlots.length > 1) {
          void storeRef.current?.save(res.record);
        }
        return nextSlots;
      }
      const nextSlots = [...baseSlots, res.record];
      setSlots(nextSlots);
      applyRecordToEditor(res.record, true);
      void storeRef.current?.save(res.record);
      return nextSlots;
    },
    [applyRecordToEditor, detectedLocal.country, detectedLocal.currency],
  );

  // Initialize local store and load from URL hash (priority) or local storage
  useEffect(() => {
    let active = true;
    const init = async () => {
      const [store, gnStore] = await Promise.all([
        createScenarioStore(),
        createGrossNetStore(),
      ]);
      if (!active) return;
      storeRef.current = store;
      grossNetStoreRef.current = gnStore;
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
          applyRecordToEditor(targetRecord, true);
          setSlots(existingSlots.length > 0 ? existingSlots : [targetRecord]);
          upsertSlotInState(targetRecord);
          setLoadedFromHash(true);
          setBanner({ tone: 'info', text: getUiCatalog(locale).statusLoadedFromHash });
          hydratedRef.current = true;
          return;
        }
        setBanner({ tone: 'error', text: getUiCatalog(locale).statusHashInvalid });
      }

      const preset = parsePresetHash(hash);
      if (preset) {
        const seedSlots = existingSlots.length > 0 ? existingSlots : slotsRef.current;
        if (existingSlots.length > 0 && preset.modelId === undefined && !preset.forceNew) {
          const primary =
            existingSlots.find((s) => s.id === DEFAULT_SCENARIO_ID) ?? existingSlots[0];
          setSlots(existingSlots);
          applyRecordToEditor(primary, true);
        }
        applyPresetHashToSlots(seedSlots, preset, locale);
        hydratedRef.current = true;
        return;
      }

      if (existingSlots.length > 0) {
        const primary =
          existingSlots.find((s) => s.id === DEFAULT_SCENARIO_ID) ?? existingSlots[0];
        setSlots(existingSlots);
        applyRecordToEditor(primary, true);
      } else if (store.backend === 'memory') {
        setBanner({ tone: 'warn', text: getUiCatalog(locale).statusMemoryFallback });
      }

      hydratedRef.current = true;
    };

    void init();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyPresetHashToSlots, applyRecordToEditor, upsertSlotInState]);

  // React to hash navigation in the same tab
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (!hash) return;
      if (hash.includes('s=')) {
        const decoded = decodeShareV2Hash(hash);
        if (decoded.ok) {
          applyImportedPayload(decoded.payload);
          setBanner({ tone: 'info', text: ui.statusLoadedFromHash });
        } else {
          setBanner({ tone: 'error', text: ui.statusHashInvalid });
        }
        return;
      }
      const preset = parsePresetHash(hash);
      if (preset) {
        const curDraft = activeDraftRef.current;
        const curId = activeSlotIdRef.current;
        const flushed = buildLocalRecord(
          curId,
          curDraft.payload,
          curDraft.countryPeriods,
          curDraft.localRegion,
          curDraft.localLabel,
        );
        const currentSlots = slotsRef.current.some((s) => s.id === curId)
          ? slotsRef.current.map((s) => (s.id === curId ? flushed : s))
          : [...slotsRef.current, flushed];
        applyPresetHashToSlots(currentSlots, preset, locale);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [applyImportedPayload, applyPresetHashToSlots, locale, ui.statusHashInvalid, ui.statusLoadedFromHash]);

  const applyRecordToEditorRef = useRef(applyRecordToEditor);
  applyRecordToEditorRef.current = applyRecordToEditor;
  const uiRef = useRef(ui);
  uiRef.current = ui;

  useEffect(() => {
    const client = createTabSyncClient(() => {
      setBanner({
        tone: 'info',
        text: uiRef.current.statusUpdatedInOtherTab,
        actionKind: 'reload_store',
      });
    });
    tabSyncRef.current = client;
    return () => {
      client.close();
      tabSyncRef.current = null;
    };
  }, []);

  const handleReloadStoreFromOtherTab = async () => {
    if (!storeRef.current) return;
    const latest = await storeRef.current.list();
    if (latest.length === 0) {
      setBanner(null);
      return;
    }
    setSlots(latest);
    const match = latest.find((s) => s.id === activeSlotIdRef.current) ?? latest[0];
    applyRecordToEditorRef.current(match, true);
    setBanner(null);
  };

  // Persist active pseudonymized scenario locally after hydration (history stays strictly in RAM)
  useEffect(() => {
    if (!hydratedRef.current || !storeRef.current) return;
    const record = buildLocalRecord(activeSlotId, payload, countryPeriods, localRegion, localLabel);
    upsertSlotInState(record);
    const timer = window.setTimeout(() => {
      void storeRef.current?.save(record).then(() => {
        tabSyncRef.current?.notifyUpdated();
      });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [activeSlotId, payload, countryPeriods, localRegion, localLabel, upsertSlotInState]);

  const handleUndo = useCallback(() => {
    setHistoryMap((prev) => {
      const res = undoSlotHistory(prev, activeSlotId);
      if (res.snapshot) {
        setDraft(res.snapshot);
      }
      return res.map;
    });
  }, [activeSlotId]);

  const handleRedo = useCallback(() => {
    setHistoryMap((prev) => {
      const res = redoSlotHistory(prev, activeSlotId);
      if (res.snapshot) {
        setDraft(res.snapshot);
      }
      return res.map;
    });
  }, [activeSlotId]);

  // Keyboard shortcuts for per-slot Undo/Redo (preserving native undo in calculator/modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isQrOpen || isImportOpen || grossNetModalParentId !== null) return;
      const target = e.target as HTMLElement | null;
      if (target && target.id === 'spartan-calc-input') return;
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        if (canUndoSlot(historyMap, activeSlotId)) {
          e.preventDefault();
          handleUndo();
        }
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        if (canRedoSlot(historyMap, activeSlotId)) {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSlotId, grossNetModalParentId, handleRedo, handleUndo, historyMap, isImportOpen, isQrOpen]);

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
    setExportScope({ kind: 'all' });
    applyRecordToEditor(target, false);
  };

  const handleDuplicateSlot = () => {
    const current = flushActiveRecord();
    const nextId = createNextSlotId(slots.map((s) => s.id));
    const existingLabels = slots.map(
      (s, idx) => s.localMeta.label ?? `${ui.slotDefaultPrefix} ${idx + 1}`,
    );
    const activeIndex = Math.max(
      0,
      slots.findIndex((s) => s.id === activeSlotId),
    );
    const currentName =
      sanitizeSlotLabel(localLabel) ?? `${ui.slotDefaultPrefix} ${activeIndex + 1}`;
    const copyLabel = nextDuplicateSlotLabel(currentName, existingLabels);
    const cloned: LocalScenarioRecord = {
      id: nextId,
      updatedAt: Date.now(),
      payload: current.payload,
      localMeta: {
        ...current.localMeta,
        label: copyLabel,
      },
    };
    upsertSlotInState(cloned);
    void storeRef.current?.save(cloned);
    applyRecordToEditor(cloned, true);
  };

  const refreshSavedGrossNetIds = useCallback(async (slotId: string) => {
    const gnStore = grossNetStoreRef.current;
    if (!gnStore) {
      setSavedGrossNetParentIds(new Set());
      return;
    }
    const ids = await gnStore.listParentIdsForSlot(slotId);
    setSavedGrossNetParentIds(new Set(ids));
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    void refreshSavedGrossNetIds(activeSlotId);
  }, [activeSlotId, refreshSavedGrossNetIds]);

  const buildGrossNetContext = useCallback(
    (parentId: string): GrossNetScenarioContext => {
      const countryRaw: string =
        payload.modelId === 'at_v1'
          ? 'AT'
          : payload.modelId === 'de_v1'
            ? 'DE'
            : payload.modelId === 'ch_v1'
              ? 'CH'
              : payload.modelId === 'li_v1'
                ? 'LI'
                : payload.modelId === 'fr_v1'
                  ? 'FR'
                  : payload.modelId === 'nl_v1'
                    ? 'NL'
                    : payload.modelId === 'uk_v1'
                      ? 'UK'
                      : payload.modelId === 'us_v1'
                        ? 'US'
                        : payload.modelId === 'ca_v1'
                          ? 'CA'
                          : payload.modelId === 'au_v1'
                            ? 'AU'
                            : payload.modelId === 'nz_v1'
                              ? 'NZ'
                              : payload.modelId === 'es_v1'
                                ? 'ES'
                                : payload.modelId === 'dk_v1'
                                  ? 'DK'
                                  : payload.modelId === 'se_v1'
                                    ? 'SE'
                                    : payload.modelId === 'no_v1'
                                      ? 'NO'
                                      : payload.modelId === 'fi_v1'
                                        ? 'FI'
                                        : payload.modelId === 'be_v1'
                                          ? 'BE'
                                          : payload.modelId === 'it_v1'
                                            ? 'IT'
                                            : payload.modelId === 'lu_v1'
                                              ? 'LU'
                                              : payload.modelId === 'ie_v1'
                                                ? 'IE'
                                                : payload.modelId === 'mt_v1'
                                                  ? 'MT'
                                                  : payload.modelId === 'is_v1'
                                                    ? 'IS'
                                                    : payload.modelId === 'hr_v1'
                                                      ? 'HR'
                                                      : payload.modelId === 'ba_v1'
                                                        ? 'BA'
                                                        : payload.modelId === 'rs_v1'
                                                          ? 'RS'
                                                          : payload.modelId === 'me_v1'
                                                            ? 'ME'
                                                            : payload.modelId === 'si_v1'
                                                              ? 'SI'
                                                              : countryPeriods[0]?.[0] ?? payload.child.c ?? DEFAULT_COUNTRY;
      const country: GrossNetCountry =
        countryRaw === 'DE'
          ? 'DE'
          : countryRaw === 'CH'
            ? 'CH'
            : countryRaw === 'LI'
              ? 'LI'
              : countryRaw === 'FR'
                ? 'FR'
                : countryRaw === 'NL'
                  ? 'NL'
                  : countryRaw === 'UK' || countryRaw === 'GB'
                    ? 'UK'
                    : countryRaw === 'US'
                      ? 'US'
                      : countryRaw === 'CA'
                        ? 'CA'
                        : countryRaw === 'AU'
                          ? 'AU'
                          : countryRaw === 'NZ'
                            ? 'NZ'
                            : countryRaw === 'ES'
                              ? 'ES'
                              : countryRaw === 'DK'
                                ? 'DK'
                                : countryRaw === 'SE'
                                  ? 'SE'
                                  : countryRaw === 'NO'
                                    ? 'NO'
                                    : countryRaw === 'FI'
                                      ? 'FI'
                                      : countryRaw === 'BE'
                                        ? 'BE'
                                        : countryRaw === 'IT'
                                          ? 'IT'
                                          : countryRaw === 'LU'
                                            ? 'LU'
                                            : countryRaw === 'IE'
                                              ? 'IE'
                                              : countryRaw === 'MT'
                                                ? 'MT'
                                                : countryRaw === 'IS'
                                                  ? 'IS'
                                                  : countryRaw === 'HR'
                                                    ? 'HR'
                                                    : countryRaw === 'BA'
                                                      ? 'BA'
                                                      : countryRaw === 'RS'
                                                        ? 'RS'
                                                        : countryRaw === 'ME'
                                                          ? 'ME'
                                                          : countryRaw === 'SI'
                                                            ? 'SI'
                                                            : 'AT';

      const children = getAllV2Children(payload);
      let childrenUnder18Count = 0;
      let children18PlusCount = 0;
      let isPrimaryCarerAnyChild = false;
      for (const ch of children) {
        if (!ch.parentIds.includes(parentId)) continue;
        const share = ch.parentShares[parentId] ?? 0;
        if (share >= 0.5) isPrimaryCarerAnyChild = true;
        if (ch.birth) {
          const info = deriveAgeInfoForYear(ch.birth, payload.year);
          if (info && info.ageAtYearEnd >= 18) children18PlusCount += 1;
          else childrenUnder18Count += 1;
        } else if (ch.ageBracket === '19+') {
          children18PlusCount += 1;
        } else {
          childrenUnder18Count += 1;
        }
      }

      const totals = v2Result.parentTotals[parentId];
      const isCashPayerAnyChild = Boolean(totals && totals.totalCashOutgoing > 0);

      return {
        slotId: activeSlotId,
        parentId,
        country,
        scenarioCountry:
          payload.modelId === 'at_v1'
            ? 'AT'
            : payload.modelId === 'de_v1'
              ? 'DE'
              : payload.modelId === 'ch_v1'
                ? 'CH'
                : payload.modelId === 'li_v1'
                  ? 'LI'
                  : payload.modelId === 'lu_v1'
                    ? 'LU'
                    : payload.modelId === 'be_v1'
                      ? 'BE'
                      : payload.modelId === 'it_v1'
                        ? 'IT'
                        : payload.modelId === 'fr_v1'
                          ? 'FR'
                          : payload.modelId === 'nl_v1'
                            ? 'NL'
                            : payload.modelId === 'ie_v1'
                              ? 'IE'
                              : payload.modelId === 'mt_v1'
                                ? 'MT'
                                : payload.modelId === 'uk_v1'
                                  ? 'GB'
                                  : payload.modelId === 'us_v1'
                                    ? 'US'
                                : payload.modelId === 'ca_v1'
                                  ? 'CA'
                                  : payload.modelId === 'au_v1'
                                    ? 'AU'
                                    : payload.modelId === 'es_v1'
                                      ? 'ES'
                                      : payload.modelId === 'nz_v1'
                                        ? 'NZ'
                                        : payload.modelId === 'dk_v1'
                                          ? 'DK'
                                          : payload.modelId === 'se_v1'
                                            ? 'SE'
                                            : payload.modelId === 'no_v1'
                                              ? 'NO'
                                              : payload.modelId === 'fi_v1'
                                                ? 'FI'
                                                : payload.modelId === 'is_v1'
                                                  ? 'IS'
                                                  : payload.modelId === 'hr_v1'
                                                    ? 'HR'
                                                    : payload.modelId === 'ba_v1'
                                                      ? 'BA'
                                                      : payload.modelId === 'rs_v1'
                                                        ? 'RS'
                                                        : payload.modelId === 'me_v1'
                                                          ? 'ME'
                                                          : payload.modelId === 'si_v1'
                                                            ? 'SI'
                                                            : countryPeriods[0]?.[0] ?? payload.child.c ?? DEFAULT_COUNTRY,
        year: payload.year,
        currency: activeCurrency,
        ...(normalizedLocalRegion ? { localRegion: normalizedLocalRegion } : {}),
        childrenUnder18Count,
        children18PlusCount,
        isPrimaryCarerAnyChild,
        isCashPayerAnyChild,
      };
    },
    [activeCurrency, activeSlotId, countryPeriods, normalizedLocalRegion, payload, v2Result.parentTotals],
  );

  const handleOpenGrossNet = useCallback(
    async (parentId: string) => {
      const ctx = buildGrossNetContext(parentId);
      const saved = await grossNetStoreRef.current?.load(activeSlotId, parentId);
      if (saved) {
        setGrossNetInitialInput({ ...saved, year: payload.year });
        setGrossNetHasSaved(true);
      } else {
        setGrossNetInitialInput(createDefaultGrossNetInput(ctx));
        setGrossNetHasSaved(false);
      }
      setGrossNetModalParentId(parentId);
    },
    [activeSlotId, buildGrossNetContext, payload.year],
  );

  const handleSaveGrossNet = useCallback(
    (parentId: string, nextInput: GrossNetInput) => {
      void grossNetStoreRef.current?.save(activeSlotId, parentId, nextInput).then(() => {
        void refreshSavedGrossNetIds(activeSlotId);
      });
      setGrossNetHasSaved(true);
    },
    [activeSlotId, refreshSavedGrossNetIds],
  );

  const handleDeleteGrossNet = useCallback(
    (parentId: string) => {
      void grossNetStoreRef.current?.delete(activeSlotId, parentId).then(() => {
        void refreshSavedGrossNetIds(activeSlotId);
      });
      setGrossNetHasSaved(false);
    },
    [activeSlotId, refreshSavedGrossNetIds],
  );

  const handleDeleteSlot = (slotId: string) => {
    if (slots.length <= 1) return;
    const remaining = slots.filter((s) => s.id !== slotId);
    setSlots(remaining);
    setHistoryMap((prev) => removeSlotHistory(prev, slotId));
    void storeRef.current?.delete(slotId);
    void grossNetStoreRef.current?.deleteBySlot(slotId);
    if (slotId === activeSlotId) {
      applyRecordToEditor(remaining[0], false);
    }
  };

  const handleModelChange = (modelId: RulesetModelId) => {
    const prevModelId = payload.modelId;
    const prevIsNational = prevModelId !== 'generic_v1';
    const prevCurrency = activeCurrency;
    const nextCurrency: CurrencyCode =
      modelId === 'ch_v1' || modelId === 'li_v1'
        ? 'CHF'
        : modelId === 'uk_v1'
          ? 'GBP'
          : modelId === 'us_v1'
            ? 'USD'
            : modelId === 'ca_v1'
              ? 'CAD'
              : modelId === 'au_v1'
                ? 'AUD'
                : modelId === 'nz_v1'
                  ? 'NZD'
                  : modelId === 'dk_v1'
                    ? 'DKK'
                    : modelId === 'se_v1'
                      ? 'SEK'
                      : modelId === 'no_v1'
                        ? 'NOK'
                        : modelId === 'is_v1'
                          ? 'ISK'
                          : modelId === 'ba_v1'
                            ? 'BAM'
                            : modelId === 'rs_v1'
                              ? 'RSD'
                              : modelId === 'at_v1' ||
                              modelId === 'de_v1' ||
                              modelId === 'lu_v1' ||
                              modelId === 'be_v1' ||
                              modelId === 'it_v1' ||
                              modelId === 'fr_v1' ||
                              modelId === 'nl_v1' ||
                              modelId === 'ie_v1' ||
                              modelId === 'mt_v1' ||
                              modelId === 'es_v1' ||
                              modelId === 'fi_v1' ||
                              modelId === 'hr_v1' ||
                              modelId === 'me_v1' ||
                              modelId === 'si_v1'
                            ? 'EUR'
                            : prevIsNational
                              ? prevCurrency
                              : countryPeriods[0]?.[0] === 'CH' || countryPeriods[0]?.[0] === 'LI'
                                ? 'CHF'
                                : countryPeriods[0]?.[0] === 'GB'
                                  ? 'GBP'
                                  : countryPeriods[0]?.[0] === 'US'
                                    ? 'USD'
                                    : countryPeriods[0]?.[0] === 'CA'
                                      ? 'CAD'
                                      : countryPeriods[0]?.[0] === 'AU'
                                        ? 'AUD'
                                        : countryPeriods[0]?.[0] === 'NZ'
                                          ? 'NZD'
                                          : countryPeriods[0]?.[0] === 'DK'
                                            ? 'DKK'
                                            : countryPeriods[0]?.[0] === 'SE'
                                              ? 'SEK'
                                              : countryPeriods[0]?.[0] === 'NO'
                                                ? 'NOK'
                                                : countryPeriods[0]?.[0] === 'IS'
                                                  ? 'ISK'
                                                  : countryPeriods[0]?.[0] === 'BA'
                                                    ? 'BAM'
                                                    : countryPeriods[0]?.[0] === 'RS'
                                                      ? 'RSD'
                                                      : 'EUR';
    const hasNonZeroIncome = getAllV2Parents(payload).some((p) => p.netAnnual > 0);

    commitDraftChange((prev) => {
      if (modelId === 'generic_v1' && prev.payload.modelId !== 'generic_v1') {
        const carried = carryOverNationalToGeneric(prev.payload, v2Result);
        const carriedCountry = carried.child.c ?? prev.countryPeriods[0]?.[0] ?? DEFAULT_COUNTRY;
        const nextPeriods: CountryPeriod[] =
          prev.countryPeriods.length >= 2
            ? [[carriedCountry, prev.countryPeriods[0][1], prev.countryPeriods[0][2]], prev.countryPeriods[1]]
            : [[carriedCountry]];
        return {
          ...prev,
          countryPeriods: nextPeriods,
          payload: withCompactedCountryV2(carried, nextPeriods),
        };
      }

      const nextCountry =
        modelId === 'at_v1'
          ? 'AT'
          : modelId === 'de_v1'
            ? 'DE'
            : modelId === 'ch_v1'
              ? 'CH'
              : modelId === 'li_v1'
                ? 'LI'
                : modelId === 'lu_v1'
                  ? 'LU'
                  : modelId === 'be_v1'
                    ? 'BE'
                    : modelId === 'it_v1'
                      ? 'IT'
                      : modelId === 'fr_v1'
                        ? 'FR'
                        : modelId === 'nl_v1'
                          ? 'NL'
                          : modelId === 'ie_v1'
                            ? 'IE'
                            : modelId === 'mt_v1'
                              ? 'MT'
                              : modelId === 'uk_v1'
                                ? 'GB'
                                : modelId === 'us_v1'
                                  ? 'US'
                                  : modelId === 'ca_v1'
                                    ? 'CA'
                                    : modelId === 'au_v1'
                                      ? 'AU'
                                      : modelId === 'es_v1'
                                        ? 'ES'
                                        : modelId === 'nz_v1'
                                          ? 'NZ'
                                          : modelId === 'dk_v1'
                                            ? 'DK'
                                            : modelId === 'se_v1'
                                              ? 'SE'
                                              : modelId === 'no_v1'
                                                ? 'NO'
                                                : modelId === 'fi_v1'
                                                  ? 'FI'
                                                  : modelId === 'is_v1'
                                                    ? 'IS'
                                                    : modelId === 'hr_v1'
                                                      ? 'HR'
                                                      : modelId === 'ba_v1'
                                                        ? 'BA'
                                                        : modelId === 'rs_v1'
                                                          ? 'RS'
                                                          : modelId === 'me_v1'
                                                            ? 'ME'
                                                            : modelId === 'si_v1'
                                                              ? 'SI'
                                                              : prev.countryPeriods[0]?.[0] ?? DEFAULT_COUNTRY;
      const nextPeriods: CountryPeriod[] =
        prev.countryPeriods.length >= 2
          ? [[nextCountry, prev.countryPeriods[0][1], prev.countryPeriods[0][2]], prev.countryPeriods[1]]
          : [[nextCountry]];
      const nextPayload: V2ScenarioPayload = {
        ...prev.payload,
        modelId,
      };
      delete nextPayload.currency;
      return {
        ...prev,
        countryPeriods: nextPeriods,
        payload: withCompactedCountryV2(nextPayload, nextPeriods),
      };
    });

    if (modelId === 'generic_v1' && prevIsNational) {
      setBanner({
        tone: 'info',
        text: `${ui.carryOverNoticePrefix} ${prevModelId} ${ui.carryOverNoticeSuffix}`,
      });
    } else if (prevCurrency !== nextCurrency && hasNonZeroIncome) {
      setBanner({
        tone: 'warn',
        text: `${ui.currencySwitchWarnPrefix} (${prevCurrency} → ${nextCurrency}). ${ui.currencySwitchWarnSuffix}`,
      });
    }
  };

  const handleCurrencyChange = (nextCurrency: CurrencyCode) => {
    if (payload.modelId !== 'generic_v1') return;
    const prevCurrency = activeCurrency;
    const hasNonZeroIncome = getAllV2Parents(payload).some((p) => p.netAnnual > 0);
    commitDraftChange((prev) => {
      const nextPayload: V2ScenarioPayload = { ...prev.payload };
      const baseCountry = prev.countryPeriods[0]?.[0] ?? DEFAULT_COUNTRY;
      if (
        nextCurrency === 'EUR' &&
        baseCountry !== 'CH' &&
        baseCountry !== 'LI' &&
        baseCountry !== 'GB' &&
        baseCountry !== 'US' &&
        baseCountry !== 'CA' &&
        baseCountry !== 'AU' &&
        baseCountry !== 'NZ' &&
        baseCountry !== 'DK' &&
        baseCountry !== 'SE' &&
        baseCountry !== 'NO' &&
        baseCountry !== 'IS' &&
        baseCountry !== 'BA' &&
        baseCountry !== 'RS'
      ) {
        delete nextPayload.currency;
      } else {
        nextPayload.currency = nextCurrency;
      }
      return { ...prev, payload: nextPayload };
    });
    if (prevCurrency !== nextCurrency && hasNonZeroIncome) {
      setBanner({
        tone: 'warn',
        text: `${ui.currencySwitchWarnPrefix} (${prevCurrency} → ${nextCurrency}). ${ui.currencySwitchWarnSuffix}`,
      });
    }
  };

  const handleParentExtraChange = (
    parentId: string,
    patch: Partial<Pick<V2ParentInput, 'employmentStatus' | 'livingCostAnnual' | 'otherChildObligations'>>,
  ) => {
    commitDraftChange(
      (prev) => {
        const applyPatch = <T extends V2ParentInput>(target: T): T => {
          const next: V2ParentInput = { ...target };
          if ('employmentStatus' in patch) {
            if (patch.employmentStatus === 'not_employed') next.employmentStatus = 'not_employed';
            else delete next.employmentStatus;
          }
          if ('livingCostAnnual' in patch) {
            if (patch.livingCostAnnual !== undefined && patch.livingCostAnnual > 0) {
              next.livingCostAnnual = patch.livingCostAnnual;
            } else {
              delete next.livingCostAnnual;
            }
          }
          if ('otherChildObligations' in patch) {
            if (patch.otherChildObligations !== undefined && patch.otherChildObligations > 0) {
              next.otherChildObligations = Math.round(patch.otherChildObligations);
            } else {
              delete next.otherChildObligations;
            }
          }
          return next as T;
        };

        if (parentId === 'parent_a') {
          return {
            ...prev,
            payload: { ...prev.payload, parents: { ...prev.payload.parents, a: applyPatch(prev.payload.parents.a) } },
          };
        }
        if (parentId === 'parent_b') {
          return {
            ...prev,
            payload: { ...prev.payload, parents: { ...prev.payload.parents, b: applyPatch(prev.payload.parents.b) } },
          };
        }
        return {
          ...prev,
          payload: {
            ...prev.payload,
            extraParents: (prev.payload.extraParents ?? []).map((p) =>
              p.id === parentId ? applyPatch(p) : p,
            ),
          },
        };
      },
      `pextra:${parentId}`,
    );
  };

  const handleToggleChildBenefitsPool = (enabled: boolean) => {
    commitDraftChange((prev) => {
      const next: V2ScenarioPayload = { ...prev.payload };
      if (enabled) next.childBenefitsPoolMode = true;
      else delete next.childBenefitsPoolMode;
      return { ...prev, payload: next };
    });
  };

  const handleChildExtraChange = (
    childIndex: number,
    patch: {
      ownIncomeAnnual?: number;
      childcareCostAnnual?: number;
      specialNeedsAnnual?: number;
      benefitRecipient?: BenefitRecipient | undefined;
      taxCreditRecipient?: BenefitRecipient | undefined;
    },
  ) => {
    commitDraftChange(
      (prev) => {
        const applyPatch = <T extends V2ChildEntry>(target: T): T => {
          const next: V2ChildEntry = { ...target };
          if ('ownIncomeAnnual' in patch) {
            if (patch.ownIncomeAnnual !== undefined && patch.ownIncomeAnnual > 0) {
              next.ownIncomeAnnual = patch.ownIncomeAnnual;
            } else {
              delete next.ownIncomeAnnual;
            }
          }
          if ('childcareCostAnnual' in patch) {
            if (patch.childcareCostAnnual !== undefined && patch.childcareCostAnnual > 0) {
              next.childcareCostAnnual = patch.childcareCostAnnual;
            } else {
              delete next.childcareCostAnnual;
            }
          }
          if ('specialNeedsAnnual' in patch) {
            if (patch.specialNeedsAnnual !== undefined && patch.specialNeedsAnnual > 0) {
              next.specialNeedsAnnual = patch.specialNeedsAnnual;
            } else {
              delete next.specialNeedsAnnual;
            }
          }
          if ('benefitRecipient' in patch) {
            if (patch.benefitRecipient) next.benefitRecipient = patch.benefitRecipient;
            else delete next.benefitRecipient;
          }
          if ('taxCreditRecipient' in patch) {
            if (patch.taxCreditRecipient && patch.taxCreditRecipient !== 'split') {
              next.taxCreditRecipient = patch.taxCreditRecipient;
            } else {
              delete next.taxCreditRecipient;
            }
          }
          return next as T;
        };

        if (childIndex === 0) {
          return {
            ...prev,
            payload: { ...prev.payload, child: applyPatch(prev.payload.child) },
          };
        }
        const extras = [...(prev.payload.children ?? [])];
        if (!extras[childIndex - 1]) return prev;
        extras[childIndex - 1] = applyPatch(extras[childIndex - 1]);
        return { ...prev, payload: { ...prev.payload, children: extras } };
      },
      `cextra:${childIndex}`,
    );
  };

  const handleYearChange = (year: number) => {
    commitDraftChange((prev) => ({ ...prev, payload: { ...prev.payload, year } }), 'year');
  };

  const handleAgeBracketChange = (childIndex: number, ageBracket: AgeBracket | undefined) => {
    commitDraftChange((prev) => {
      if (childIndex === 0) {
        const child: V2ScenarioPayload['child'] = { ...prev.payload.child };
        delete child.birth;
        if (ageBracket !== undefined) child.ageBracket = ageBracket;
        else delete child.ageBracket;
        return { ...prev, payload: { ...prev.payload, child } };
      }
      const extras = [...(prev.payload.children ?? [])];
      const target = extras[childIndex - 1];
      if (!target) return prev;
      const updated: V2ChildEntry = { ...target };
      delete updated.birth;
      if (ageBracket !== undefined) updated.ageBracket = ageBracket;
      else delete updated.ageBracket;
      extras[childIndex - 1] = updated;
      return { ...prev, payload: { ...prev.payload, children: extras } };
    });
  };

  const handleChildBirthChange = (childIndex: number, birth: string | undefined) => {
    commitDraftChange(
      (prev) => {
        if (childIndex === 0) {
          const child: V2ScenarioPayload['child'] = { ...prev.payload.child };
          if (birth !== undefined) {
            child.birth = birth;
            delete child.ageBracket;
          } else {
            delete child.birth;
          }
          return { ...prev, payload: { ...prev.payload, child } };
        }
        const extras = [...(prev.payload.children ?? [])];
        const target = extras[childIndex - 1];
        if (!target) return prev;
        const updated: V2ChildEntry = { ...target };
        if (birth !== undefined) {
          updated.birth = birth;
          delete updated.ageBracket;
        } else {
          delete updated.birth;
        }
        extras[childIndex - 1] = updated;
        return { ...prev, payload: { ...prev.payload, children: extras } };
      },
      `birth:${childIndex}`,
    );
  };

  const handleParentNetChange = (parentId: string, value: number) => {
    commitDraftChange(
      (prev) => {
        if (parentId === 'parent_a') {
          return {
            ...prev,
            payload: {
              ...prev.payload,
              parents: { ...prev.payload.parents, a: { ...prev.payload.parents.a, netAnnual: value } },
            },
          };
        }
        if (parentId === 'parent_b') {
          return {
            ...prev,
            payload: {
              ...prev.payload,
              parents: { ...prev.payload.parents, b: { ...prev.payload.parents.b, netAnnual: value } },
            },
          };
        }
        return {
          ...prev,
          payload: {
            ...prev.payload,
            extraParents: (prev.payload.extraParents ?? []).map((p) =>
              p.id === parentId ? { ...p, netAnnual: value } : p,
            ),
          },
        };
      },
      `net:${parentId}`,
    );
  };

  const handleChildPctChange = (childIndex: number, parentId: string, value: number) => {
    commitDraftChange(
      (prev) => {
        if (childIndex === 0) {
          if (parentId === 'parent_a') {
            return {
              ...prev,
              payload: {
                ...prev.payload,
                parents: { ...prev.payload.parents, a: { ...prev.payload.parents.a, pct: value } },
              },
            };
          }
          if (parentId === 'parent_b') {
            return {
              ...prev,
              payload: {
                ...prev.payload,
                parents: { ...prev.payload.parents, b: { ...prev.payload.parents.b, pct: value } },
              },
            };
          }
          return {
            ...prev,
            payload: {
              ...prev.payload,
              child: {
                ...prev.payload.child,
                parentPcts: { ...(prev.payload.child.parentPcts ?? {}), [parentId]: value },
              },
            },
          };
        }
        const extras = [...(prev.payload.children ?? [])];
        const target = extras[childIndex - 1];
        if (!target) return prev;
        if (parentId === 'parent_a') extras[childIndex - 1] = { ...target, pctA: value };
        else if (parentId === 'parent_b') extras[childIndex - 1] = { ...target, pctB: value };
        else {
          extras[childIndex - 1] = {
            ...target,
            parentPcts: { ...(target.parentPcts ?? {}), [parentId]: value },
          };
        }
        return { ...prev, payload: { ...prev.payload, children: extras } };
      },
      `pct:${childIndex}:${parentId}`,
    );
  };

  const handleCareShareAChange = (childIndex: number, careShareA: number) => {
    commitDraftChange(
      (prev) => {
        if (childIndex === 0) {
          return { ...prev, payload: { ...prev.payload, child: { ...prev.payload.child, careShareA } } };
        }
        const extras = [...(prev.payload.children ?? [])];
        const target = extras[childIndex - 1];
        if (!target) return prev;
        extras[childIndex - 1] = { ...target, careShareA };
        return { ...prev, payload: { ...prev.payload, children: extras } };
      },
      `care:${childIndex}`,
    );
  };

  const handleChildParentSharesChange = (childIndex: number, shares: Record<string, number>) => {
    commitDraftChange(
      (prev) => {
        const keys = Object.keys(shares);
        const isStandardAB =
          keys.length === 2 && keys.includes('parent_a') && keys.includes('parent_b');
        if (childIndex === 0) {
          const nextChild = { ...prev.payload.child };
          if (isStandardAB) {
            delete nextChild.parentShares;
            nextChild.careShareA = shares.parent_a;
          } else {
            nextChild.parentShares = shares;
          }
          return { ...prev, payload: { ...prev.payload, child: nextChild } };
        }
        const extras = [...(prev.payload.children ?? [])];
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
        return { ...prev, payload: { ...prev.payload, children: extras } };
      },
      `care:${childIndex}`,
    );
  };

  const handleAddParent = () => {
    commitDraftChange((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        extraParents: [
          ...(prev.payload.extraParents ?? []),
          { id: nextParentId(prev.payload), netAnnual: 0, pct: 0 },
        ],
      },
    }));
  };

  const handleRemoveParent = (parentId: string) => {
    const prevParentIds = getAllV2Parents(payload).map((p) => p.id);
    commitDraftChange((prev) => ({
      ...prev,
      payload: removeParentAndRenumber(prev.payload, parentId),
    }));
    void grossNetStoreRef.current
      ?.remapAfterParentRemoval(activeSlotId, parentId, prevParentIds)
      .then(() => refreshSavedGrossNetIds(activeSlotId));
  };

  const handlePayoutModeChange = (childIndex: number, mode: ChildPayoutMode) => {
    commitDraftChange((prev) => {
      if (childIndex === 0) {
        const child: V2ScenarioPayload['child'] = { ...prev.payload.child };
        if (mode === 'direct_to_child') child.payoutMode = 'direct_to_child';
        else delete child.payoutMode;
        return { ...prev, payload: { ...prev.payload, child } };
      }
      const extras = [...(prev.payload.children ?? [])];
      const target = extras[childIndex - 1];
      if (!target) return prev;
      const updated: V2ChildEntry = { ...target };
      if (mode === 'direct_to_child') updated.payoutMode = 'direct_to_child';
      else delete updated.payoutMode;
      extras[childIndex - 1] = updated;
      return { ...prev, payload: { ...prev.payload, children: extras } };
    });
  };

  const handleAddChild = () => {
    commitDraftChange((prev) => {
      const id = nextChildId(prev.payload);
      const entry: V2ChildEntry = {
        id,
        careShareA: 0.5,
        pctA: 0,
        pctB: 0,
      };
      return {
        ...prev,
        payload: {
          ...prev.payload,
          children: [...(prev.payload.children ?? []), entry],
        },
      };
    });
  };

  const handleRemoveChild = (childIndex: number) => {
    commitDraftChange((prev) => ({
      ...prev,
      payload: removeChildAndRenumber(prev.payload, childIndex),
    }));
  };

  const handleAddSpousal = () => {
    commitDraftChange((prev) => {
      const allParents = getAllV2Parents(prev.payload);
      const existingPairs = new Set(
        getAllV2Spousals(prev.payload).map((s) => `${s.spouseIds[0]}|${s.spouseIds[1]}`),
      );
      let chosenPair: [string, string] = ['parent_a', 'parent_b'];
      outer: for (let i = 0; i < allParents.length; i++) {
        for (let j = i + 1; j < allParents.length; j++) {
          const key = `${allParents[i].id}|${allParents[j].id}`;
          if (!existingPairs.has(key)) {
            chosenPair = [allParents[i].id, allParents[j].id];
            break outer;
          }
        }
      }
      const isStandard = chosenPair[0] === 'parent_a' && chosenPair[1] === 'parent_b';
      const entry: SpousalSupportInput = {
        enabled: true,
        mode: 'income_diff_pct',
        diffPct: 0,
        ...(!isStandard ? { parentIds: chosenPair } : {}),
      };
      if (!prev.payload.spousal?.enabled) {
        return {
          ...prev,
          payload: { ...prev.payload, spousal: entry },
        };
      }
      return {
        ...prev,
        payload: {
          ...prev.payload,
          extraSpousals: [...(prev.payload.extraSpousals ?? []), entry],
        },
      };
    });
  };

  const handleUpdateSpousal = (spousalIndex: number, spousal: SpousalSupportInput) => {
    commitDraftChange(
      (prev) => {
        if (spousalIndex === 0) {
          return {
            ...prev,
            payload: {
              ...prev.payload,
              spousal: { ...spousal },
            },
          };
        }
        const extras = [...(prev.payload.extraSpousals ?? [])];
        if (!extras[spousalIndex - 1]) return prev;
        extras[spousalIndex - 1] = { ...spousal };
        return {
          ...prev,
          payload: {
            ...prev.payload,
            extraSpousals: extras,
          },
        };
      },
      `spousal:${spousalIndex}`,
    );
  };

  const handleRemoveSpousal = (spousalIndex: number) => {
    commitDraftChange((prev) => ({
      ...prev,
      payload: removeSpousalAndRenumber(prev.payload, spousalIndex),
    }));
  };

  const handleCountryPeriodsChange = (periods: CountryPeriod[]) => {
    commitDraftChange(
      (prev) => ({
        ...prev,
        countryPeriods: periods,
        payload: withCompactedCountryV2(prev.payload, periods),
      }),
      'countryPeriods',
    );
  };

  const handleLocalRegionChange = (region: string) => {
    commitDraftChange((prev) => ({ ...prev, localRegion: region }), 'region');
  };

  const handleRenameActiveSlot = (label: string) => {
    commitDraftChange((prev) => ({ ...prev, localLabel: label }), 'label');
  };

  const buildFreshLocalDraft = (): DraftSnapshot => {
    const base = createDefaultV2Scenario();
    const fresh: V2ScenarioPayload =
      detectedLocal.currency !== 'EUR'
        ? {
            ...base,
            currency: detectedLocal.currency,
            child: { ...base.child, c: detectedLocal.country },
          }
        : {
            ...base,
            child: { ...base.child, c: detectedLocal.country },
          };
    return {
      payload: fresh,
      countryPeriods: [[detectedLocal.country]],
      localRegion: '',
      localLabel: '',
    };
  };

  const handleReset = () => {
    const hadContent =
      payload.modelId !== 'generic_v1' ||
      getAllV2Parents(payload).some((p) => p.netAnnual > 0) ||
      getAllV2Children(payload).length > 1 ||
      getAllV2Spousals(payload).length > 0;
    const freshDraft = buildFreshLocalDraft();
    commitDraftChange(() => freshDraft);
    setShowMonthly(false);
    setExportScope({ kind: 'all' });
    setFallbackShareUrl(null);
    setBanner(
      hadContent
        ? { tone: 'info', text: ui.statusResetWithUndo, actionKind: 'undo' }
        : null,
    );
    setLoadedFromHash(false);
    if (window.location.hash) {
      window.history.replaceState(null, '', getBaseUrlWithoutHash());
    }
    const freshRecord = buildLocalRecord(
      activeSlotId,
      freshDraft.payload,
      freshDraft.countryPeriods,
      '',
      '',
    );
    upsertSlotInState(freshRecord);
    if (slots.length <= 1) {
      void storeRef.current?.delete(activeSlotId);
    } else {
      void storeRef.current?.save(freshRecord);
    }
  };

  const handleExportJson = () => {
    const v1Compat = toV1IfCompatible(exportPayload);
    const json = v1Compat
      ? exportScenarioJson(v1Compat, true)
      : exportScenarioV2Json(exportPayload, true);
    const scopeSuffix =
      effectiveExportScope.kind === 'child'
        ? `-${effectiveExportScope.childId}`
        : effectiveExportScope.kind === 'parent'
          ? `-${effectiveExportScope.parentId}`
          : '';
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sharesketch-${exportPayload.year}${scopeSuffix}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBanner({ tone: 'ok', text: ui.statusJsonExported });
  };

  const handleCopyUrl = async () => {
    const base = getBaseUrlWithoutHash();
    const v1Compat = toV1IfCompatible(exportPayload);
    const encoded = v1Compat
      ? encodeShareUrl(v1Compat, base)
      : encodeShareV2Url(exportPayload, base);
    if (!encoded.ok) {
      setBanner({ tone: 'warn', text: ui.statusUrlTooLong });
      return;
    }
    try {
      await navigator.clipboard.writeText(encoded.url);
      setFallbackShareUrl(null);
      setBanner({
        tone: encoded.compactedCp ? 'warn' : 'ok',
        text: encoded.compactedCp ? ui.statusUrlCompacted : ui.statusUrlCopied,
      });
    } catch {
      setFallbackShareUrl(encoded.url);
      setBanner({ tone: 'warn', text: ui.statusClipboardError });
    }
  };

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    const base = getBaseUrlWithoutHash();
    const v1Compat = toV1IfCompatible(exportPayload);
    const encoded = v1Compat
      ? encodeShareUrl(v1Compat, base)
      : encodeShareV2Url(exportPayload, base);
    if (!encoded.ok) {
      setBanner({ tone: 'warn', text: ui.statusUrlTooLong });
      return;
    }
    try {
      await navigator.share({
        title: ui.appTitle,
        text: ui.nativeShareText,
        url: encoded.url,
      });
      setFallbackShareUrl(null);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setFallbackShareUrl(encoded.url);
      setBanner({ tone: 'warn', text: ui.statusClipboardError });
    }
  };

  const handlePrint = async () => {
    const baseUrl = getBaseUrlWithoutHash();
    const v1Compat = toV1IfCompatible(exportPayload);
    try {
      const { generateShareQrSvg, generateShareV2QrSvg } = await import('./codec/qrExport');
      const res = v1Compat
        ? await generateShareQrSvg(v1Compat, baseUrl)
        : await generateShareV2QrSvg(exportPayload, baseUrl);
      if (res.ok) {
        setPrintQr({
          dataUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(res.svg)}`,
          tooLong: false,
        });
      } else {
        setPrintQr({ dataUrl: null, tooLong: true });
      }
    } catch {
      setPrintQr({ dataUrl: null, tooLong: false });
    } finally {
      setPrintTrigger((n) => n + 1);
    }
  };

  const handleImportJsonSuccess = (imported: V2ScenarioPayload) => {
    applyImportedPayload(imported);
    setBanner({ tone: 'ok', text: ui.statusJsonImported });
  };

  const handleImportPartial = (partial: V2PartialImportPayload): boolean => {
    const merged = mergePartialImport(payload, partial);
    if (!merged.ok) {
      setBanner({
        tone: 'error',
        text: `${ui.importErrorPrefix} ${merged.issues.map((i) => i.message).join('; ')}`,
      });
      return false;
    }
    applyImportedPayload(merged.payload);
    setBanner({ tone: 'ok', text: ui.statusPartialImported });
    return true;
  };

  const handleClearAllLocalData = () => {
    void storeRef.current?.clear();
    void grossNetStoreRef.current?.clear();
    clearFxRateCache();
    clearCountryHintDismissed();
    setCountryHintDismissed(false);
    setLoadedFromHash(false);
    setSavedGrossNetParentIds(new Set());
    setGrossNetModalParentId(null);
    if (window.location.hash) {
      window.history.replaceState(null, '', getBaseUrlWithoutHash());
    }
    const freshDraft = buildFreshLocalDraft();
    const freshRecord = buildLocalRecord(
      DEFAULT_SCENARIO_ID,
      freshDraft.payload,
      freshDraft.countryPeriods,
      '',
      '',
    );
    setSlots([freshRecord]);
    setActiveSlotId(DEFAULT_SCENARIO_ID);
    setDraft(freshDraft);
    setHistoryMap(initSlotHistory(createHistoryMap(), DEFAULT_SCENARIO_ID, freshDraft));
    setShowMonthly(false);
    setExportScope({ kind: 'all' });
    setBanner({ tone: 'ok', text: ui.statusAllLocalDataCleared });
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
    const upgraded = record.payload.v === 1 ? migrateV1ToV2(record.payload) : record.payload;
    commitDraftChange(() => ({
      payload: upgraded,
      countryPeriods:
        record.localMeta.countryPeriods.length > 0
          ? record.localMeta.countryPeriods
          : expandCountryFromPayload(upgraded as unknown as V1ScenarioPayload, DEFAULT_COUNTRY),
      localRegion: record.localMeta.region ?? '',
      localLabel: record.localMeta.label ?? '',
    }));
    setBanner({ tone: 'ok', text: ui.statusBackupImported });
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {ui.skipToMainLabel}
      </a>
      <header className="app-header">
        <div className="brand-group">
          <div className="brand-title-row">
            <h1>{ui.appTitle}</h1>
            <span className="badge badge-model">
              {activeModelId} · {primaryCountry}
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
          <select
            className="model-select"
            aria-label={ui.modelSelectLabel}
            value={payload.modelId}
            onChange={(e) => handleModelChange(e.target.value as RulesetModelId)}
          >
            <option value="generic_v1">{ui.modelGenericOption}</option>
            {(() => {
              const dachIds = new Set<RulesetModelId>(['at_v1', 'de_v1', 'ch_v1', 'li_v1']);
              const globalIds = new Set<RulesetModelId>(['us_v1', 'ca_v1', 'au_v1', 'nz_v1']);
              const allNational: Array<{ id: RulesetModelId; label: string }> = [
                { id: 'at_v1', label: ui.modelAtV1Option },
                { id: 'de_v1', label: ui.modelDeV1Option },
                { id: 'ch_v1', label: ui.modelChV1Option },
                { id: 'li_v1', label: ui.modelLiV1Option },
                { id: 'be_v1', label: ui.modelBeV1Option },
                { id: 'dk_v1', label: ui.modelDkV1Option },
                { id: 'es_v1', label: ui.modelEsV1Option },
                { id: 'fi_v1', label: ui.modelFiV1Option },
                { id: 'fr_v1', label: ui.modelFrV1Option },
                { id: 'hr_v1', label: ui.modelHrV1Option },
                { id: 'ie_v1', label: ui.modelIeV1Option },
                { id: 'is_v1', label: ui.modelIsV1Option },
                { id: 'it_v1', label: ui.modelItV1Option },
                { id: 'lu_v1', label: ui.modelLuV1Option },
                { id: 'me_v1', label: ui.modelMeV1Option },
                { id: 'mt_v1', label: ui.modelMtV1Option },
                { id: 'nl_v1', label: ui.modelNlV1Option },
                { id: 'no_v1', label: ui.modelNoV1Option },
                { id: 'ba_v1', label: ui.modelBaV1Option },
                { id: 'rs_v1', label: ui.modelRsV1Option },
                { id: 'se_v1', label: ui.modelSeV1Option },
                { id: 'si_v1', label: ui.modelSiV1Option },
                { id: 'uk_v1', label: ui.modelUkV1Option },
                { id: 'au_v1', label: ui.modelAuV1Option },
                { id: 'ca_v1', label: ui.modelCaV1Option },
                { id: 'nz_v1', label: ui.modelNzV1Option },
                { id: 'us_v1', label: ui.modelUsV1Option },
                ...NEW_EU_COUNTRY_MANIFESTS.map((m) => ({
                  id: m.modelId,
                  label: locale === 'de' ? m.modelLabelDe : m.modelLabelEn,
                })),
              ];
              const rec =
                detectedLocal.source !== 'fallback'
                  ? allNational.find((opt) => opt.id === detectedLocal.modelId)
                  : undefined;
              const remaining = rec
                ? allNational.filter((opt) => opt.id !== rec.id)
                : allNational;
              const dach = remaining.filter((opt) => dachIds.has(opt.id));
              const global = remaining.filter((opt) => globalIds.has(opt.id));
              const europe = remaining.filter(
                (opt) => !dachIds.has(opt.id) && !globalIds.has(opt.id),
              );
              return (
                <>
                  {rec && (
                    <optgroup label={ui.countryHintRecommendedGroup}>
                      <option value={rec.id}>{rec.label}</option>
                    </optgroup>
                  )}
                  {dach.length > 0 && (
                    <optgroup label={ui.modelGroupDach}>
                      {dach.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {europe.length > 0 && (
                    <optgroup label={ui.modelGroupEurope}>
                      {europe.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {global.length > 0 && (
                    <optgroup label={ui.modelGroupGlobal}>
                      {global.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </>
              );
            })()}
          </select>
          <select
            className="model-select lang-select"
            aria-label={ui.languageLabel}
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
          >
            {SUPPORTED_LOCALES.map((loc) => (
              <option key={loc.code} value={loc.code}>
                {loc.nativeLabel}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-sm"
            aria-label={`${ui.themeToggleLabel}: ${
              effectiveTheme === 'dark' ? ui.themeDark : ui.themeLight
            }`}
            aria-pressed={effectiveTheme === 'dark'}
            title={ui.themeToggleLabel}
            onClick={() => setTheme((cur) => toggleThemePreference(cur))}
          >
            {effectiveTheme === 'dark' ? `☾ ${ui.themeDark}` : `☀ ${ui.themeLight}`}
          </button>
          <button type="button" className="btn btn-sm" onClick={handleReset}>
            {ui.resetButton}
          </button>
        </div>
      </header>

      {payload.modelId === 'generic_v1' &&
        detectedLocal.source !== 'fallback' &&
        !countryHintDismissed &&
        !loadedFromHash && (
          <div className="status-banner info country-hint-banner" role="status">
            <span>
              {ui.countryHintPrefix} <strong>{detectedLocal.country}</strong> (
              {detectedLocal.currency})
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  setCountryHintDismissed(true);
                  writeCountryHintDismissed(true);
                  handleModelChange(detectedLocal.modelId);
                }}
              >
                {ui.countryHintSwitchButton.replace('{model}', detectedLocal.modelId)}
              </button>
              <button
                type="button"
                className="banner-dismiss"
                onClick={() => {
                  setCountryHintDismissed(true);
                  writeCountryHintDismissed(true);
                }}
                aria-label="Dismiss"
              >
                ×
              </button>
            </div>
          </div>
        )}

      {banner && (
        <div className={`status-banner ${banner.tone}`} role="status">
          <span>{banner.text}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
            {banner.actionKind === 'undo' && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  handleUndo();
                  setBanner(null);
                }}
              >
                {ui.btnUndo}
              </button>
            )}
            {banner.actionKind === 'reload_store' && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  void handleReloadStoreFromOtherTab();
                }}
              >
                {ui.btnReloadStore}
              </button>
            )}
            <button
              type="button"
              className="banner-dismiss"
              onClick={() => setBanner(null)}
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <ScenarioSlotsBar
        slots={slots}
        activeSlotId={activeSlotId}
        activeLabel={localLabel}
        currency={activeCurrency}
        canUndo={canUndoSlot(historyMap, activeSlotId)}
        canRedo={canRedoSlot(historyMap, activeSlotId)}
        locale={locale}
        ui={ui}
        onSelectSlot={handleSelectSlot}
        onDuplicateSlot={handleDuplicateSlot}
        onRenameActiveSlot={handleRenameActiveSlot}
        onDeleteSlot={handleDeleteSlot}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onLoadExample={(id: ExampleScenarioId) => {
          commitDraftChange((prev) => {
            const built = buildExampleScenario(id, prev.payload.modelId, prev.payload.year);
            return {
              ...prev,
              countryPeriods: built.countryPeriods,
              payload: built.payload,
            };
          });
          setBanner({ tone: 'info', text: ui.statusExampleLoaded });
        }}
      />

      <main id="main-content" className="main-grid">
        <ScenarioForm
          payload={payload}
          result={v2Result}
          currency={activeCurrency}
          countryPeriods={countryPeriods}
          localRegion={localRegion}
          locale={locale}
          ui={ui}
          onYearChange={handleYearChange}
          onAgeBracketChange={handleAgeBracketChange}
          onChildBirthChange={handleChildBirthChange}
          onParentNetChange={handleParentNetChange}
          onParentExtraChange={handleParentExtraChange}
          onChildExtraChange={handleChildExtraChange}
          onChildPctChange={handleChildPctChange}
          onCareShareAChange={handleCareShareAChange}
          onChildParentSharesChange={handleChildParentSharesChange}
          onAddParent={handleAddParent}
          onRemoveParent={handleRemoveParent}
          onPayoutModeChange={handlePayoutModeChange}
          onAddChild={handleAddChild}
          onRemoveChild={handleRemoveChild}
          onAddSpousal={handleAddSpousal}
          onUpdateSpousal={handleUpdateSpousal}
          onRemoveSpousal={handleRemoveSpousal}
          onCountryPeriodsChange={handleCountryPeriodsChange}
          onLocalRegionChange={handleLocalRegionChange}
          onCurrencyChange={handleCurrencyChange}
          savedGrossNetParentIds={savedGrossNetParentIds}
          onOpenGrossNet={(pid) => {
            void handleOpenGrossNet(pid);
          }}
        />

        <ResultPanel
          result={v2Result}
          modelId={activeModelId}
          primaryCountry={primaryCountry}
          localRegion={normalizedLocalRegion}
          showMonthly={showMonthly}
          onToggleMonthly={setShowMonthly}
          childBenefits={childBenefits}
          specialNeeds={specialNeeds}
          ageTransitions={ageTransitions}
          onToggleChildBenefitsPool={handleToggleChildBenefitsPool}
          isAllIncomesZero={getAllV2Parents(payload).every((p) => p.netAnnual === 0)}
          onLoadExample={(id: ExampleScenarioId) => {
            commitDraftChange((prev) => {
              const built = buildExampleScenario(id, prev.payload.modelId, prev.payload.year);
              return {
                ...prev,
                countryPeriods: built.countryPeriods,
                payload: built.payload,
              };
            });
            setBanner({ tone: 'info', text: ui.statusExampleLoaded });
          }}
          locale={locale}
          ui={ui}
        />
      </main>

      <ShareBar
        ui={ui}
        locale={locale}
        availableScopes={availableExportScopes}
        activeScope={effectiveExportScope}
        scopedSummary={scopedExport.summary}
        onChangeScope={setExportScope}
        onOpenPrompts={() => setIsPromptsOpen(true)}
        onExportJson={handleExportJson}
        onOpenImportJson={() => setIsImportOpen(true)}
        onCopyUrl={() => {
          void handleCopyUrl();
        }}
        onNativeShare={
          canNativeShare
            ? () => {
                void handleNativeShare();
              }
            : undefined
        }
        fallbackShareUrl={fallbackShareUrl}
        onDismissFallbackUrl={() => setFallbackShareUrl(null)}
        onOpenQr={() => setIsQrOpen(true)}
        onPrint={() => {
          void handlePrint();
        }}
        onExportBackup={handleExportStoreBackup}
        onImportBackup={handleImportStoreBackup}
      />

      <SpartanCalculator payload={payload} showMonthly={showMonthly} ui={ui} />

      <footer className="app-footer">
        <span>{ui.privacyFootNote}</span>{' '}
        <button
          type="button"
          className="footer-link-btn"
          onClick={() => setIsPrivacyOpen(true)}
        >
          {ui.btnPrivacyLegal}
        </button>
        <span aria-hidden="true">·</span>
        <a
          href="./impressum.html"
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="footer-link-btn"
        >
          {getImprintLinkLabel(locale)}
        </a>
      </footer>

      <Suspense fallback={null}>
        {isQrOpen && (
          <QrModal
            payload={exportPayload}
            baseUrl={getBaseUrlWithoutHash()}
            isScoped={scopedExport.summary.isFiltered}
            ui={ui}
            onClose={() => setIsQrOpen(false)}
            onFallbackExportJson={handleExportJson}
          />
        )}

        {isImportOpen && (
          <JsonImportModal
            ui={ui}
            onImport={handleImportJsonSuccess}
            onImportPartial={handleImportPartial}
            onClose={() => setIsImportOpen(false)}
          />
        )}

        {isPromptsOpen && (
          <PromptLibraryModal
            parentIds={getAllV2Parents(payload).map((p) => p.id)}
            locale={locale}
            ui={ui}
            onOpenImport={() => setIsImportOpen(true)}
            onClose={() => setIsPromptsOpen(false)}
          />
        )}

        {isPrivacyOpen && (
          <PrivacyLegalModal
            locale={locale}
            ui={ui}
            onClearAllLocalData={handleClearAllLocalData}
            onClose={() => setIsPrivacyOpen(false)}
          />
        )}

        {grossNetModalParentId && grossNetInitialInput && (
          <GrossNetModal
            context={buildGrossNetContext(grossNetModalParentId)}
            initialInput={grossNetInitialInput}
            hasSavedRecord={grossNetHasSaved}
            locale={locale}
            ui={ui}
            onSaveInput={(nextInput) => handleSaveGrossNet(grossNetModalParentId, nextInput)}
            onDeletePrivate={() => handleDeleteGrossNet(grossNetModalParentId)}
            onApplyNet={(netAnnual, nextInput) => {
              handleSaveGrossNet(grossNetModalParentId, nextInput);
              handleParentNetChange(grossNetModalParentId, netAnnual);
              setGrossNetModalParentId(null);
              setBanner({ tone: 'ok', text: ui.grossNetStatusApplied });
            }}
            onClose={() => setGrossNetModalParentId(null)}
          />
        )}
      </Suspense>

      <PrintSummarySheet
        payload={exportPayload}
        result={exportResult}
        childBenefits={exportChildBenefits}
        specialNeeds={exportSpecialNeeds}
        ageTransitions={exportAgeTransitions}
        primaryCountry={primaryCountry}
        localRegion={normalizedLocalRegion}
        localLabel={scopedExport.summary.isFiltered ? undefined : localLabel}
        locale={locale}
        ui={ui}
        qrDataUrl={printQr.dataUrl}
        qrTooLong={printQr.tooLong}
      />
    </div>
  );
}

export default App;
