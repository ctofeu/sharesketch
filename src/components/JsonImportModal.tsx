import { useEffect, useState, type ChangeEvent } from 'react';
import {
  importScenarioOrPartialJson,
  type V2PartialImportPayload,
} from '../domain/partialImport';
import type { V2ScenarioPayload } from '../domain/v2Types';
import type { ValidationIssue } from '../domain/validation';
import type { UiCatalog } from '../i18n/uiCatalog';

interface JsonImportModalProps {
  ui: UiCatalog;
  onImport: (payload: V2ScenarioPayload) => void;
  onImportPartial: (partial: V2PartialImportPayload) => boolean;
  onClose: () => void;
}

export function JsonImportModal({
  ui,
  onImport,
  onImportPartial,
  onClose,
}: JsonImportModalProps) {
  const [rawJson, setRawJson] = useState('');
  const [issues, setIssues] = useState<ValidationIssue[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setRawJson(text);
      setIssues([]);
    } catch {
      setIssues([{ path: '', code: 'read_error', message: 'Could not read the selected file.' }]);
    }
  };

  const handleValidateAndLoad = () => {
    const result = importScenarioOrPartialJson(rawJson);
    if (!result.ok) {
      setIssues(result.issues);
      return;
    }
    if (result.kind === 'partial') {
      const mergedOk = onImportPartial(result.partial);
      if (mergedOk) onClose();
      return;
    }
    onImport(result.payload);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="import-modal-title">{ui.importModalTitle}</h2>
            <p className="modal-subtitle">{ui.importModalSubtitle}</p>
          </div>
        </div>

        <div className="field">
          <label htmlFor="json-file-input">{ui.importFileLabel}</label>
          <input
            id="json-file-input"
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
          />
        </div>

        <div className="field">
          <label htmlFor="json-paste-input">{ui.importPasteLabel}</label>
          <textarea
            id="json-paste-input"
            rows={7}
            value={rawJson}
            placeholder={ui.importPastePlaceholder}
            onChange={(e) => {
              setRawJson(e.target.value);
              if (issues.length > 0) setIssues([]);
            }}
          />
          <span className="hint-text">{ui.importPartialHint}</span>
        </div>

        {issues.length > 0 && (
          <div className="status-banner error" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <strong>{ui.importErrorPrefix}</strong>
            <ul className="issue-list">
              {issues.map((issue, idx) => (
                <li key={`${issue.path}-${idx}`}>
                  {issue.path ? <code>{issue.path}: </code> : null}
                  {issue.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            {ui.importCancel}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleValidateAndLoad}>
            {ui.importSubmit}
          </button>
        </div>
      </div>
    </div>
  );
}
