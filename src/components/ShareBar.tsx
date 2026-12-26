import { useRef, type ChangeEvent } from 'react';
import type { UiCatalog } from '../i18n/uiCatalog';

interface ShareBarProps {
  ui: UiCatalog;
  onOpenPrompts: () => void;
  onExportJson: () => void;
  onOpenImportJson: () => void;
  onCopyUrl: () => void;
  onOpenQr: () => void;
  onPrint: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
}

export function ShareBar({
  ui,
  onOpenPrompts,
  onExportJson,
  onOpenImportJson,
  onCopyUrl,
  onOpenQr,
  onPrint,
  onExportBackup,
  onImportBackup,
}: ShareBarProps) {
  const backupInputRef = useRef<HTMLInputElement>(null);

  const handleBackupFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      onImportBackup(text);
    } catch {
      onImportBackup('');
    }
  };

  return (
    <section className="share-bar" aria-label={ui.shareBarTitle}>
      <div className="share-row">
        <span className="share-bar-title">{ui.shareBarTitle}</span>
        <div className="share-actions">
          <button type="button" className="btn" onClick={onOpenPrompts}>
            {ui.btnPromptLibrary}
          </button>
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
          <button type="button" className="btn" onClick={onPrint}>
            {ui.btnPrintPdf}
          </button>
        </div>
      </div>

      <details className="share-backup-details">
        <summary>{ui.backupSectionLabel}</summary>
        <div className="share-backup-row">
          <div className="share-actions">
            <button type="button" className="btn btn-sm" onClick={onExportBackup}>
              {ui.btnExportBackup}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => backupInputRef.current?.click()}
            >
              {ui.btnImportBackup}
            </button>
            <input
              ref={backupInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              aria-label={ui.btnImportBackup}
              onChange={(e) => {
                void handleBackupFileChange(e);
              }}
            />
          </div>
        </div>
      </details>
    </section>
  );
}
