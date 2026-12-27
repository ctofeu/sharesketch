import { useRef, type ChangeEvent } from 'react';
import {
  decodeExportScopeKey,
  encodeExportScopeKey,
  type ExportScope,
  type ScopedExportSummary,
} from '../domain/scopedExport';
import { getDeclutterLabels } from '../i18n/declutterLabels';
import { formatChildName, formatParentName } from '../i18n/entityLabels';
import type { Locale } from '../i18n/locale';
import type { UiCatalog } from '../i18n/uiCatalog';

interface ShareBarProps {
  ui: UiCatalog;
  locale: Locale;
  availableScopes?: readonly ExportScope[];
  activeScope?: ExportScope;
  scopedSummary?: ScopedExportSummary;
  onChangeScope?: (scope: ExportScope) => void;
  onOpenPrompts: () => void;
  onExportJson: () => void;
  onOpenImportJson: () => void;
  onCopyUrl: () => void;
  onNativeShare?: () => void;
  fallbackShareUrl?: string | null;
  onDismissFallbackUrl?: () => void;
  onOpenQr: () => void;
  onPrint: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
}

export function ShareBar({
  ui,
  locale,
  availableScopes = [],
  activeScope = { kind: 'all' },
  scopedSummary,
  onChangeScope,
  onOpenPrompts,
  onExportJson,
  onOpenImportJson,
  onCopyUrl,
  onNativeShare,
  fallbackShareUrl,
  onDismissFallbackUrl,
  onOpenQr,
  onPrint,
  onExportBackup,
  onImportBackup,
}: ShareBarProps) {
  const backupInputRef = useRef<HTMLInputElement>(null);
  const declutter = getDeclutterLabels(locale);

  const childScopes = availableScopes.filter(
    (s): s is { kind: 'child'; childId: string } => s.kind === 'child',
  );
  const parentScopes = availableScopes.filter(
    (s): s is { kind: 'parent'; parentId: string } => s.kind === 'parent',
  );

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
          <button type="button" className="btn btn-primary" data-action="copy-url" onClick={onCopyUrl}>
            {ui.btnCopyUrl}
          </button>
          {onNativeShare && (
            <button type="button" className="btn" data-action="native-share" onClick={onNativeShare}>
              {ui.btnNativeShare}
            </button>
          )}
          <button type="button" className="btn" data-action="qr" onClick={onOpenQr}>
            {ui.btnShowQr}
          </button>
          <button type="button" className="btn" data-action="print" onClick={onPrint}>
            {ui.btnPrintPdf}
          </button>
        </div>
      </div>

      {fallbackShareUrl && (
        <div className="share-fallback-row" role="note">
          <label htmlFor="share-fallback-input" className="hint-text">
            {ui.shareFallbackLabel}
          </label>
          <input
            id="share-fallback-input"
            type="text"
            className="share-fallback-input"
            readOnly
            value={fallbackShareUrl}
            onFocus={(e) => e.currentTarget.select()}
          />
          {onDismissFallbackUrl && (
            <button
              type="button"
              className="banner-dismiss"
              aria-label="Dismiss"
              onClick={onDismissFallbackUrl}
            >
              ×
            </button>
          )}
        </div>
      )}

      {availableScopes.length > 0 && onChangeScope && (
        <div className="share-scope-row">
          <label htmlFor="export-scope-select" className="share-scope-label">
            <span>{ui.exportScopeLabel}</span>
            <select
              id="export-scope-select"
              className="model-select"
              value={encodeExportScopeKey(activeScope)}
              onChange={(e) => onChangeScope(decodeExportScopeKey(e.target.value))}
            >
              <option value="all">{ui.exportScopeAll}</option>
              {childScopes.length > 0 && (
                <optgroup label={ui.exportScopeGroupChildren}>
                  {childScopes.map((s) => (
                    <option key={encodeExportScopeKey(s)} value={encodeExportScopeKey(s)}>
                      {`${ui.exportScopeChildPrefix} ${formatChildName(s.childId, locale)}`}
                    </option>
                  ))}
                </optgroup>
              )}
              {parentScopes.length > 0 && (
                <optgroup label={ui.exportScopeGroupParents}>
                  {parentScopes.map((s) => (
                    <option key={encodeExportScopeKey(s)} value={encodeExportScopeKey(s)}>
                      {`${ui.exportScopeParentPrefix} ${formatParentName(s.parentId, locale)}`}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>

          {scopedSummary?.isFiltered && (
            <div className="share-scope-summary" role="note">
              <div>
                <strong>{ui.exportScopeIncludedPrefix}</strong>{' '}
                {[
                  ...scopedSummary.includedParentIds.map((id) => formatParentName(id, locale)),
                  ...scopedSummary.includedChildIds.map((id) => formatChildName(id, locale)),
                  ...(scopedSummary.includedSpousalCount > 0
                    ? [
                        `${scopedSummary.includedSpousalCount} ${
                          scopedSummary.includedSpousalCount === 1
                            ? ui.obligationSpousalSingular
                            : ui.obligationSpousalPlural
                        }`,
                      ]
                    : []),
                ].join(', ')}
                {' · '}
                <strong>{ui.exportScopeExcludedPrefix}</strong>{' '}
                {[
                  ...(scopedSummary.excludedParentIds.length > 0
                    ? [
                        ...scopedSummary.excludedParentIds.map((id) =>
                          formatParentName(id, locale),
                        ),
                      ]
                    : []),
                  ...(scopedSummary.excludedChildIds.length > 0
                    ? [
                        ...scopedSummary.excludedChildIds.map((id) =>
                          formatChildName(id, locale),
                        ),
                      ]
                    : []),
                  ...(scopedSummary.excludedSpousalCount > 0
                    ? [
                        `${scopedSummary.excludedSpousalCount} ${
                          scopedSummary.excludedSpousalCount === 1
                            ? ui.obligationSpousalSingular
                            : ui.obligationSpousalPlural
                        }`,
                      ]
                    : []),
                ].join(', ')}
              </div>
              <span className="hint-text">{ui.exportScopeRenumberHint}</span>
              {scopedSummary.addedExternalChildObligations && (
                <span className="hint-text">{ui.exportScopeObligationsHint}</span>
              )}
            </div>
          )}
        </div>
      )}

      <details className="share-backup-details">
        <summary>{declutter.advancedShareDetailsTitle}</summary>
        <div className="share-advanced-body">
          <div className="share-actions">
            <button type="button" className="btn btn-sm" data-action="prompts" onClick={onOpenPrompts}>
              {ui.btnPromptLibrary}
            </button>
            <button type="button" className="btn btn-sm" data-action="export-json" onClick={onExportJson}>
              {ui.btnExportJson}
            </button>
            <button type="button" className="btn btn-sm" data-action="import-json" onClick={onOpenImportJson}>
              {ui.btnImportJson}
            </button>
          </div>
          <div className="share-backup-row">
            <span className="hint-text">{ui.backupSectionLabel}:</span>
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
        </div>
      </details>
    </section>
  );
}
