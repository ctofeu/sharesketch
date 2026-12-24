import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { decodeShareHash, encodeShareUrl, exportScenarioJson } from './codec/shareCodec';
import { JsonImportModal } from './components/JsonImportModal';
import { QrModal } from './components/QrModal';
import { ResultPanel } from './components/ResultPanel';
import { ScenarioForm } from './components/ScenarioForm';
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
  createDefaultScenario,
  DEFAULT_COUNTRY,
  DEFAULT_SCENARIO_ID,
  type AgeBracket,
  type CountryPeriod,
  type V1ScenarioPayload,
} from './domain/types';
import { detectInitialLocale, writeStoredLocale, type Locale } from './i18n/locale';
import { UI_CATALOG } from './i18n/uiCatalog';
import {
  createScenarioStore,
  exportStoreBackupJson,
  importStoreBackupJson,
  type ScenarioStore,
  type StorageBackend,
} from './storage/scenarioStore';

interface StatusBanner {
  tone: 'info' | 'ok' | 'warn' | 'error';
  text: string;
}

function withCompactedCountry(
  base: V1ScenarioPayload,
  periods: readonly CountryPeriod[],
): V1ScenarioPayload {
  const compacted = compactCountryForPayload(periods, DEFAULT_COUNTRY);
  const child: V1ScenarioPayload['child'] = {
    id: base.child.id,
    careShareA: base.child.careShareA,
  };
  if (base.child.ageBracket !== undefined) child.ageBracket = base.child.ageBracket;
  if (compacted.c !== undefined) child.c = compacted.c;
  if (compacted.cp !== undefined) child.cp = compacted.cp;
  return {
    ...base,
    child,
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

  const [payload, setPayload] = useState<V1ScenarioPayload>(() => createDefaultScenario());
  const [countryPeriods, setCountryPeriods] = useState<CountryPeriod[]>([[DEFAULT_COUNTRY]]);
  const [localRegion, setLocalRegion] = useState<string>('');
  const [showMonthly, setShowMonthly] = useState<boolean>(false);
  const [storageBackend, setStorageBackend] = useState<StorageBackend | null>(null);
  const [banner, setBanner] = useState<StatusBanner | null>(null);
  const [isQrOpen, setIsQrOpen] = useState<boolean>(false);
  const [isImportOpen, setIsImportOpen] = useState<boolean>(false);

  const storeRef = useRef<ScenarioStore | null>(null);
  const hydratedRef = useRef<boolean>(false);

  const applyImportedPayload = useCallback((nextPayload: V1ScenarioPayload) => {
    const expanded = expandCountryFromPayload(nextPayload, DEFAULT_COUNTRY);
    setPayload(withCompactedCountry(nextPayload, expanded));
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

      const hash = window.location.hash;
      if (hash && hash.includes('s=')) {
        const decoded = decodeShareHash(hash);
        if (decoded.ok) {
          applyImportedPayload(decoded.payload);
          setBanner({ tone: 'info', text: UI_CATALOG[locale].statusLoadedFromHash });
          hydratedRef.current = true;
          return;
        }
        setBanner({ tone: 'error', text: UI_CATALOG[locale].statusHashInvalid });
      }

      const saved = await store.load(DEFAULT_SCENARIO_ID);
      if (!active) return;
      if (saved) {
        setPayload(saved.payload);
        setCountryPeriods(
          saved.localMeta.countryPeriods.length > 0
            ? saved.localMeta.countryPeriods
            : expandCountryFromPayload(saved.payload, DEFAULT_COUNTRY),
        );
        setLocalRegion(saved.localMeta.region ?? '');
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
  }, [applyImportedPayload]);

  // React to hash navigation in the same tab
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash;
      if (!hash || !hash.includes('s=')) return;
      const decoded = decodeShareHash(hash);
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

  // Persist pseudonymized scenario locally after hydration
  useEffect(() => {
    if (!hydratedRef.current || !storeRef.current) return;
    const region = normalizeRegionCode(localRegion);
    const timer = window.setTimeout(() => {
      void storeRef.current?.save({
        id: DEFAULT_SCENARIO_ID,
        updatedAt: Date.now(),
        payload,
        localMeta: {
          countryPeriods: normalizeCountryPeriods(countryPeriods),
          ...(region ? { region } : {}),
        },
      });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [payload, countryPeriods, localRegion]);

  const activeAdapter = useMemo(
    () => getRulesetAdapter(payload.modelId) ?? genericV1Adapter,
    [payload.modelId],
  );
  const result = useMemo(() => activeAdapter.calculate(payload), [activeAdapter, payload]);
  const primaryCountry = countryPeriods[0]?.[0] ?? payload.child.c ?? DEFAULT_COUNTRY;
  const normalizedLocalRegion = normalizeRegionCode(localRegion);

  const handleYearChange = (year: number) => {
    setPayload((prev) => ({ ...prev, year }));
  };

  const handleAgeBracketChange = (ageBracket: AgeBracket | undefined) => {
    setPayload((prev) => {
      const child: V1ScenarioPayload['child'] = {
        id: prev.child.id,
        careShareA: prev.child.careShareA,
      };
      if (ageBracket !== undefined) child.ageBracket = ageBracket;
      if (prev.child.c !== undefined) child.c = prev.child.c;
      if (prev.child.cp !== undefined) child.cp = prev.child.cp;
      return { ...prev, child };
    });
  };

  const handleParentChange = (parent: 'a' | 'b', field: 'netAnnual' | 'pct', value: number) => {
    setPayload((prev) => ({
      ...prev,
      parents: {
        ...prev.parents,
        [parent]: {
          ...prev.parents[parent],
          [field]: value,
        },
      },
    }));
  };

  const handleCareShareAChange = (careShareA: number) => {
    setPayload((prev) => ({
      ...prev,
      child: {
        ...prev.child,
        careShareA,
      },
    }));
  };

  const handleCountryPeriodsChange = (periods: CountryPeriod[]) => {
    setCountryPeriods(periods);
    setPayload((prev) => withCompactedCountry(prev, periods));
  };

  const handleReset = () => {
    const fresh = createDefaultScenario();
    setPayload(fresh);
    setCountryPeriods([[DEFAULT_COUNTRY]]);
    setLocalRegion('');
    setShowMonthly(false);
    setBanner(null);
    if (window.location.hash) {
      window.history.replaceState(null, '', getBaseUrlWithoutHash());
    }
    void storeRef.current?.delete(DEFAULT_SCENARIO_ID);
  };

  const handleExportJson = () => {
    const json = exportScenarioJson(payload, true);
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
    const encoded = encodeShareUrl(payload, getBaseUrlWithoutHash());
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

  const handleImportJsonSuccess = (imported: V1ScenarioPayload) => {
    applyImportedPayload(imported);
    setBanner({ tone: 'ok', text: ui.statusJsonImported });
  };

  const handleExportStoreBackup = () => {
    const json = exportStoreBackupJson(
      {
        id: DEFAULT_SCENARIO_ID,
        updatedAt: Date.now(),
        payload,
        localMeta: {
          countryPeriods: normalizeCountryPeriods(countryPeriods),
          ...(normalizedLocalRegion ? { region: normalizedLocalRegion } : {}),
        },
      },
      true,
    );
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
    setPayload(record.payload);
    setCountryPeriods(
      record.localMeta.countryPeriods.length > 0
        ? record.localMeta.countryPeriods
        : expandCountryFromPayload(record.payload, DEFAULT_COUNTRY),
    );
    setLocalRegion(record.localMeta.region ?? '');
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

      <main className="main-grid">
        <ScenarioForm
          payload={payload}
          result={result}
          countryPeriods={countryPeriods}
          localRegion={localRegion}
          locale={locale}
          ui={ui}
          onYearChange={handleYearChange}
          onAgeBracketChange={handleAgeBracketChange}
          onParentChange={handleParentChange}
          onCareShareAChange={handleCareShareAChange}
          onCountryPeriodsChange={handleCountryPeriodsChange}
          onLocalRegionChange={setLocalRegion}
        />

        <ResultPanel
          result={result}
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
