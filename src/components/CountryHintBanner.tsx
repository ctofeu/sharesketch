import type { LocalCountryDetection } from '../i18n/detectCountry';
import type { UiCatalog } from '../i18n/uiCatalog';

interface CountryHintBannerProps {
  detectedLocal: LocalCountryDetection;
  ui: UiCatalog;
  onApply: () => void;
  onDismiss: () => void;
}

export function CountryHintBanner({
  detectedLocal,
  ui,
  onApply,
  onDismiss,
}: CountryHintBannerProps) {
  return (
    <div className="status-banner info country-hint-banner" role="status">
      <span>
        {ui.countryHintPrefix} <strong>{detectedLocal.country}</strong> (
        {detectedLocal.currency})
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
        <button type="button" className="btn btn-sm btn-primary" onClick={onApply}>
          {ui.countryHintSwitchButton.replace('{model}', detectedLocal.modelId)}
        </button>
        <button
          type="button"
          className="banner-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  );
}
