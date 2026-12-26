import { LEGAL_CORE, resolveJurisdictionKey, type JurisdictionKey, type JurisdictionNotice, type LegalCatalog, type LegalReferenceLink } from './coreLegalCatalog';
import { registerLegalCatalogs } from './localeLoader';
import type { Locale } from './locale';
import { LEGAL_EXTRA } from './locales/legalExtra';
import { LEGAL_EXTRA_2 } from './locales/legalExtra2';
import { EU3_BG } from './locales/eu3/bg';
import { EU3_CS } from './locales/eu3/cs';
import { EU3_EL } from './locales/eu3/el';
import { EU3_ET } from './locales/eu3/et';
import { EU3_HU } from './locales/eu3/hu';
import { EU3_LT } from './locales/eu3/lt';
import { EU3_LV } from './locales/eu3/lv';
import { EU3_PL } from './locales/eu3/pl';
import { EU3_PT } from './locales/eu3/pt';
import { EU3_RO } from './locales/eu3/ro';
import { EU3_SK } from './locales/eu3/sk';

export type { JurisdictionKey, JurisdictionNotice, LegalCatalog, LegalReferenceLink };
export { resolveJurisdictionKey };

const LEGAL_EU3 = {
  pl: EU3_PL.legal,
  cs: EU3_CS.legal,
  sk: EU3_SK.legal,
  hu: EU3_HU.legal,
  ro: EU3_RO.legal,
  bg: EU3_BG.legal,
  pt: EU3_PT.legal,
  el: EU3_EL.legal,
  et: EU3_ET.legal,
  lv: EU3_LV.legal,
  lt: EU3_LT.legal,
};

export const LEGAL_CATALOG: Readonly<Record<Locale, LegalCatalog>> = {
  ...LEGAL_CORE,
  ...LEGAL_EXTRA,
  ...LEGAL_EXTRA_2,
  ...LEGAL_EU3,
};

registerLegalCatalogs(LEGAL_EXTRA);
registerLegalCatalogs(LEGAL_EXTRA_2);
registerLegalCatalogs(LEGAL_EU3);
