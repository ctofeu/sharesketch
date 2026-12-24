import { useEffect, useState } from 'react';
import { generateShareQrSvg, type QrExportResult } from '../codec/qrExport';
import type { V1ScenarioPayload } from '../domain/types';
import type { UiCatalog } from '../i18n/uiCatalog';

interface QrModalProps {
  payload: V1ScenarioPayload;
  baseUrl: string;
  ui: UiCatalog;
  onClose: () => void;
  onFallbackExportJson: () => void;
}

export function QrModal({
  payload,
  baseUrl,
  ui,
  onClose,
  onFallbackExportJson,
}: QrModalProps) {
  const [qrResult, setQrResult] = useState<QrExportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    generateShareQrSvg(payload, baseUrl)
      .then((res) => {
        if (active) setQrResult(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'QR generation failed.');
      });
    return () => {
      active = false;
    };
  }, [payload, baseUrl]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const svgDataUrl =
    qrResult && qrResult.ok
      ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrResult.svg)}`
      : null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="qr-modal-title">{ui.qrModalTitle}</h2>
            <p className="modal-subtitle">{ui.qrModalSubtitle}</p>
          </div>
          {qrResult && (
            <span className={`badge ${qrResult.ok ? 'badge-model' : 'badge-memory'}`}>
              {ui.qrCharCount}: {qrResult.length} / {qrResult.maxLength}
            </span>
          )}
        </div>

        {error && <div className="status-banner error">{error}</div>}

        {qrResult && qrResult.ok && svgDataUrl && (
          <>
            {qrResult.compactedCp && (
              <div className="status-banner warn">{ui.qrCompactedNotice}</div>
            )}
            <div className="qr-frame">
              <img src={svgDataUrl} alt={ui.qrModalTitle} />
            </div>
            <textarea
              className="qr-url-preview"
              readOnly
              rows={3}
              value={qrResult.url}
              aria-label="Share URL"
              onFocus={(e) => e.currentTarget.select()}
            />
          </>
        )}

        {qrResult && !qrResult.ok && (
          <div className="status-banner warn" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <strong>{ui.qrTooLongTitle}</strong>
            <span>{ui.qrTooLongBody}</span>
          </div>
        )}

        <div className="modal-actions">
          {qrResult && !qrResult.ok && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onFallbackExportJson();
                onClose();
              }}
            >
              {ui.qrFallbackExportJson}
            </button>
          )}
          <button type="button" className="btn" onClick={onClose}>
            {ui.qrClose}
          </button>
        </div>
      </div>
    </div>
  );
}
