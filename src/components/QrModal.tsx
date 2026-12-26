import { useEffect, useState } from 'react';
import { generateShareQrSvg, generateShareV2QrSvg, type QrExportResult } from '../codec/qrExport';
import { toV1IfCompatible } from '../domain/v2Migration';
import type { V2ScenarioPayload } from '../domain/v2Types';
import type { UiCatalog } from '../i18n/uiCatalog';

interface QrModalProps {
  payload: V2ScenarioPayload;
  baseUrl: string;
  isScoped?: boolean;
  ui: UiCatalog;
  onClose: () => void;
  onFallbackExportJson: () => void;
}

export function QrModal({
  payload,
  baseUrl,
  isScoped,
  ui,
  onClose,
  onFallbackExportJson,
}: QrModalProps) {
  const [qrResult, setQrResult] = useState<QrExportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const v1Compatible = toV1IfCompatible(payload);
    const promise = v1Compatible
      ? generateShareQrSvg(v1Compatible, baseUrl)
      : generateShareV2QrSvg(payload, baseUrl);
    promise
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
          {(qrResult || isScoped) && (
            <div className="gross-net-badges">
              {isScoped && (
                <span className="badge badge-local">{ui.exportScopeQrBadge}</span>
              )}
              {qrResult && (
                <span className={`badge ${qrResult.ok ? 'badge-model' : 'badge-memory'}`}>
                  {ui.qrCharCount}: {qrResult.length} / {qrResult.maxLength}
                </span>
              )}
            </div>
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
