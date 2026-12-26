import { useEffect } from 'react';
import { getLegalCatalog } from '../i18n/localeLoader';
import type { Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';

interface PrivacyLegalModalProps {
  locale: Locale;
  ui: UiCatalog;
  onClearAllLocalData: () => void;
  onClose: () => void;
}

export function PrivacyLegalModal({
  locale,
  ui,
  onClearAllLocalData,
  onClose,
}: PrivacyLegalModalProps) {
  const legal = getLegalCatalog(locale);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const officialGroups = (['AT', 'DE', 'CH', 'LI', 'LU', 'BE', 'IT', 'FR', 'NL', 'IE', 'MT', 'GB', 'US', 'CA', 'AU', 'ES', 'NZ', 'DK', 'SE', 'NO', 'FI', 'IS', 'HR', 'BA', 'RS', 'ME', 'SI'] as const).map((code) => ({
    code,
    links: legal.jurisdictions[code].officialLinks,
  }));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <div>
            <h2 id="privacy-modal-title">{ui.privacyModalTitle}</h2>
            <p className="modal-subtitle">{legal.privacyTitle}</p>
          </div>
        </div>

        <div className="disclaimer-box" role="note">
          <strong>{legal.nonBindingDisclaimer}</strong>
          <span>{legal.legalScopeNote}</span>
        </div>

        <ul className="legal-section-list">
          <li>{legal.privacyClientOnly}</li>
          <li>{legal.privacyHostingNote}</li>
          <li>{legal.privacyFragmentCaveat}</li>
          <li>{legal.privacyBirthDateNote}</li>
          <li>{legal.privacyLlmRedaction}</li>
          <li>{legal.privacyFxNote}</li>
        </ul>

        <div>
          <h3 className="panel-heading" style={{ fontSize: '0.88rem', marginBottom: 6 }}>
            {ui.privacyLinksHeading}
          </h3>
          <div className="legal-links-groups">
            {officialGroups.map((group) => (
              <div key={group.code} className="legal-links-group">
                <span className="badge badge-model">{group.code}</span>
                <div className="legal-links-row">
                  {group.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="legal-ext-link"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={() => {
              onClearAllLocalData();
              onClose();
            }}
          >
            {ui.btnClearAllLocalData}
          </button>
          <button type="button" className="btn" onClick={onClose}>
            {ui.qrClose}
          </button>
        </div>
      </div>
    </div>
  );
}
