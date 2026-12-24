import type { UiCatalog } from '../i18n/uiCatalog';

interface ShareBarProps {
  ui: UiCatalog;
  onExportJson: () => void;
  onOpenImportJson: () => void;
  onCopyUrl: () => void;
  onOpenQr: () => void;
}

export function ShareBar({
  ui,
  onExportJson,
  onOpenImportJson,
  onCopyUrl,
  onOpenQr,
}: ShareBarProps) {
  return (
    <section className="share-bar" aria-label={ui.shareBarTitle}>
      <span className="share-bar-title">{ui.shareBarTitle}</span>
      <div className="share-actions">
        <button type="button" className="btn" onClick={onExportJson}>
          {ui.btnExportJson}
        </button>
        <button type="button" className="btn" onClick={onOpenImportJson}>
          {ui.btnImportJson}
        </button>
        <button type="button" className="btn btn-primary" onClick={onCopyUrl}>
          {ui.btnCopyUrl}
        </button>
        <button type="button" className="btn" onClick={onOpenQr}>
          {ui.btnShowQr}
        </button>
      </div>
    </section>
  );
}
