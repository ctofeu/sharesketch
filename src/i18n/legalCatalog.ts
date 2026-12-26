import { LEGAL_CORE, resolveJurisdictionKey, type JurisdictionKey, type JurisdictionNotice, type LegalCatalog, type LegalReferenceLink } from './coreLegalCatalog';
import { registerLegalCatalogs } from './localeLoader';
import type { Locale } from './locale';
import { LEGAL_EXTRA } from './locales/legalExtra';
import { LEGAL_EXTRA_2 } from './locales/legalExtra2';

export type { JurisdictionKey, JurisdictionNotice, LegalCatalog, LegalReferenceLink };
export { resolveJurisdictionKey };

export const LEGAL_CATALOG: Readonly<Record<Locale, LegalCatalog>> = {
  ...LEGAL_CORE,
  ...LEGAL_EXTRA,
  ...LEGAL_EXTRA_2,
};

registerLegalCatalogs(LEGAL_EXTRA);
registerLegalCatalogs(LEGAL_EXTRA_2);
