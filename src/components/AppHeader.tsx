import { COUNTRY_MANIFESTS } from '../domain/countryRegistry';
import type { RulesetModelId } from '../domain/v2Types';
import type { LocalCountryDetection } from '../i18n/detectCountry';
import { SUPPORTED_LOCALES, type Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';
import type { StorageBackend } from '../storage/scenarioStore';

interface AppHeaderProps {
  ui: UiCatalog;
  locale: Locale;
  activeModelId: RulesetModelId;
  primaryCountry: string;
  normalizedLocalRegion?: string;
  storageBackend: StorageBackend | null;
  detectedLocal: LocalCountryDetection;
  effectiveTheme: 'light' | 'dark';
  onModelChange: (modelId: RulesetModelId) => void;
  onLocaleChange: (locale: Locale) => void;
  onToggleTheme: () => void;
  onReset: () => void;
}

const LEGACY_OPTION_KEYS: Readonly<Partial<Record<RulesetModelId, keyof UiCatalog>>> = {
  at_v1: 'modelAtV1Option',
  de_v1: 'modelDeV1Option',
  ch_v1: 'modelChV1Option',
  li_v1: 'modelLiV1Option',
  be_v1: 'modelBeV1Option',
  dk_v1: 'modelDkV1Option',
  es_v1: 'modelEsV1Option',
  fi_v1: 'modelFiV1Option',
  fr_v1: 'modelFrV1Option',
  hr_v1: 'modelHrV1Option',
  ie_v1: 'modelIeV1Option',
  is_v1: 'modelIsV1Option',
  it_v1: 'modelItV1Option',
  lu_v1: 'modelLuV1Option',
  me_v1: 'modelMeV1Option',
  mt_v1: 'modelMtV1Option',
  nl_v1: 'modelNlV1Option',
  no_v1: 'modelNoV1Option',
  ba_v1: 'modelBaV1Option',
  rs_v1: 'modelRsV1Option',
  se_v1: 'modelSeV1Option',
  si_v1: 'modelSiV1Option',
  uk_v1: 'modelUkV1Option',
  au_v1: 'modelAuV1Option',
  ca_v1: 'modelCaV1Option',
  nz_v1: 'modelNzV1Option',
  us_v1: 'modelUsV1Option',
};

export function AppHeader({
  ui,
  locale,
  activeModelId,
  primaryCountry,
  normalizedLocalRegion,
  storageBackend,
  detectedLocal,
  effectiveTheme,
  onModelChange,
  onLocaleChange,
  onToggleTheme,
  onReset,
}: AppHeaderProps) {
  const allNational = COUNTRY_MANIFESTS.map((m) => {
    const uiKey = LEGACY_OPTION_KEYS[m.modelId];
    return {
      id: m.modelId,
      group: m.group,
      label: uiKey ? ui[uiKey] : locale === 'de' ? m.modelLabelDe : m.modelLabelEn,
    };
  });
  const rec =
    detectedLocal.source !== 'fallback'
      ? allNational.find((opt) => opt.id === detectedLocal.modelId)
      : undefined;
  const remaining = rec ? allNational.filter((opt) => opt.id !== rec.id) : allNational;
  const dach = remaining.filter((opt) => opt.group === 'dach');
  const europe = remaining.filter((opt) => opt.group === 'europe');
  const global = remaining.filter((opt) => opt.group === 'global');

  return (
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
          value={activeModelId}
          onChange={(e) => onModelChange(e.target.value as RulesetModelId)}
        >
          <option value="generic_v1">{ui.modelGenericOption}</option>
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
        </select>
        <select
          className="model-select lang-select"
          aria-label={ui.languageLabel}
          value={locale}
          onChange={(e) => onLocaleChange(e.target.value as Locale)}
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
          onClick={onToggleTheme}
        >
          {effectiveTheme === 'dark' ? `☾ ${ui.themeDark}` : `☀ ${ui.themeLight}`}
        </button>
        <button type="button" className="btn btn-sm" onClick={onReset}>
          {ui.resetButton}
        </button>
      </div>
    </header>
  );
}
