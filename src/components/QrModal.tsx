import { useEffect, useState } from 'react';
import { generateShareQrSvg, generateShareV2QrSvg, type QrExportResult } from '../codec/qrExport';
import type { V1ScenarioPayload } from '../domain/types';
import type { V2ScenarioPayload } from '../domain/v2Types';
import type { UiCatalog } from '../i18n/uiCatalog';

interface QrModalProps {
  payload: V2ScenarioPayload;
  baseUrl: string;
  ui: UiCatalog;
  onClose: () => void;
  onFallbackExportJson: () => void;
}

function toV1IfCompatible(payload: V2ScenarioPayload): V1ScenarioPayload | null {
  if (
    payload.modelId !== 'generic_v1' ||
    payload.currency !== undefined ||
    payload.child.birth !== undefined ||
    payload.child.payoutMode === 'direct_to_child' ||
    payload.child.parentShares !== undefined ||
    payload.child.ownIncomeAnnual !== undefined ||
    payload.child.childcareCostAnnual !== undefined ||
    payload.child.benefitRecipient !== undefined ||
    payload.parents.a.employmentStatus !== undefined ||
    payload.parents.a.livingCostAnnual !== undefined ||
    payload.parents.a.otherChildObligations !== undefined ||
    payload.parents.b.employmentStatus !== undefined ||
    payload.parents.b.livingCostAnnual !== undefined ||
    payload.parents.b.otherChildObligations !== undefined ||
    (payload.children?.length ?? 0) > 0 ||
    (payload.extraParents?.length ?? 0) > 0 ||
    payload.spousal?.enabled ||
    (payload.extraSpousals?.length ?? 0) > 0
  ) {
    return null;
  }
  const child: V1ScenarioPayload['child'] = {
    id: payload.child.id,
    careShareA: payload.child.careShareA,
  };
  if (payload.child.ageBracket !== undefined) child.ageBracket = payload.child.ageBracket;
  if (payload.child.c !== undefined) child.c = payload.child.c;
  if (payload.child.cp !== undefined) child.cp = payload.child.cp;
  return {
    v: 1,
    modelId: 'generic_v1',
    year: payload.year,
    child,
    parents: {
      a: { ...payload.parents.a },
      b: { ...payload.parents.b },
    },
  };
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
