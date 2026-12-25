import { useEffect, useState } from 'react';
import { formatParentName } from '../i18n/entityLabels';
import type { Locale } from '../i18n/locale';
import {
  PROMPT_TEMPLATES,
  renderPromptTemplate,
  type PromptTemplateId,
} from '../i18n/promptTemplates';
import type { UiCatalog } from '../i18n/uiCatalog';

interface PromptLibraryModalProps {
  parentIds: readonly string[];
  locale: Locale;
  ui: UiCatalog;
  onOpenImport: () => void;
  onClose: () => void;
}

export function PromptLibraryModal({
  parentIds,
  locale,
  ui,
  onOpenImport,
  onClose,
}: PromptLibraryModalProps) {
  const [activeId, setActiveId] = useState<PromptTemplateId>('income_doc');
  const [targetParent, setTargetParent] = useState<string>(parentIds[0] ?? 'parent_a');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    setCopied(false);
  }, [activeId, targetParent, locale]);

  const activeTemplate =
    PROMPT_TEMPLATES.find((t) => t.id === activeId) ?? PROMPT_TEMPLATES[0];
  const promptText = renderPromptTemplate(activeTemplate.id, locale, targetParent);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <div>
            <h2 id="prompt-modal-title">{ui.promptModalTitle}</h2>
            <p className="modal-subtitle">{ui.promptModalSubtitle}</p>
          </div>
          <span className={`badge ${activeTemplate.kind === 'partial' || activeTemplate.kind === 'private' ? 'badge-local' : 'badge-model'}`}>
            {activeTemplate.kind === 'partial'
              ? ui.promptBadgePartial
              : activeTemplate.kind === 'private'
                ? ui.promptBadgePrivate
                : ui.promptBadgeFull}
          </span>
        </div>

        <div className="disclaimer-box" role="note">
          <strong>{ui.promptPrivacyWarning}</strong>
        </div>

        <div className="tab-strip" role="tablist" aria-label={ui.promptModalTitle}>
          {PROMPT_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className={`tab-item ${tpl.id === activeId ? 'active' : ''}`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={tpl.id === activeId}
                className="tab-btn"
                onClick={() => setActiveId(tpl.id)}
              >
                {tpl.title[locale]}
              </button>
            </div>
          ))}
        </div>

        <p className="hint-text">{activeTemplate.description[locale]}</p>

        {activeTemplate.supportsTargetParent && (
          <div className="field" style={{ maxWidth: 240 }}>
            <label htmlFor="prompt-target-parent">{ui.promptTargetParentLabel}</label>
            <select
              id="prompt-target-parent"
              value={targetParent}
              onChange={(e) => setTargetParent(e.target.value)}
            >
              {parentIds.map((pid) => (
                <option key={pid} value={pid}>
                  {formatParentName(pid, locale)} ({pid})
                </option>
              ))}
            </select>
          </div>
        )}

        <textarea
          className="prompt-textarea"
          readOnly
          rows={11}
          value={promptText}
          aria-label={activeTemplate.title[locale]}
          onFocus={(e) => e.currentTarget.select()}
        />

        <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              onClose();
              onOpenImport();
            }}
          >
            {ui.promptOpenImportBtn}
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-primary" onClick={() => { void handleCopy(); }}>
              {copied ? ui.promptCopiedBtn : ui.promptCopyBtn}
            </button>
            <button type="button" className="btn" onClick={onClose}>
              {ui.qrClose}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
