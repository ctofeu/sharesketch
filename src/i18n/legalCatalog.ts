import { LEGAL_CORE, resolveJurisdictionKey, type JurisdictionKey, type JurisdictionNotice, type LegalCatalog, type LegalReferenceLink } from './coreLegalCatalog';
import { registerLegalCatalogs } from './localeLoader';
import type { Locale } from './locale';
import { LEGAL_EXTRA } from './locales/legalExtra';

export type { JurisdictionKey, JurisdictionNotice, LegalCatalog, LegalReferenceLink };
export { resolveJurisdictionKey };

export const LEGAL_CATALOG: Readonly<Record<Locale, LegalCatalog>> = {
  ...LEGAL_CORE,
  ...LEGAL_EXTRA,
};

registerLegalCatalogs(LEGAL_EXTRA);
