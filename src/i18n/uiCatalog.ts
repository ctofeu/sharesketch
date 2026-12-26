import { UI_CORE, type UiCatalog } from './coreCatalog';
import { registerUiCatalogs } from './localeLoader';
import type { Locale } from './locale';
import { UI_BS } from './locales/bs';
import { UI_DA } from './locales/da';
import { UI_ES } from './locales/es';
import { UI_FI } from './locales/fi';
import { UI_FR } from './locales/fr';
import { UI_HR } from './locales/hr';
import { UI_IS } from './locales/is';
import { UI_IT } from './locales/it';
import { UI_LB } from './locales/lb';
import { UI_NB } from './locales/nb';
import { UI_NL } from './locales/nl';
import { UI_RM } from './locales/rm';
import { UI_SL } from './locales/sl';
import { UI_SR } from './locales/sr';
import { UI_SV } from './locales/sv';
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

export type { UiCatalog };

const UI_EXTRA = {
  fr: UI_FR,
  it: UI_IT,
  nl: UI_NL,
  lb: UI_LB,
  rm: UI_RM,
  es: UI_ES,
  da: UI_DA,
  sv: UI_SV,
  nb: UI_NB,
  fi: UI_FI,
  is: UI_IS,
  hr: UI_HR,
  bs: UI_BS,
  sr: UI_SR,
  sl: UI_SL,
  pl: EU3_PL.ui,
  cs: EU3_CS.ui,
  sk: EU3_SK.ui,
  hu: EU3_HU.ui,
  ro: EU3_RO.ui,
  bg: EU3_BG.ui,
  pt: EU3_PT.ui,
  el: EU3_EL.ui,
  et: EU3_ET.ui,
  lv: EU3_LV.ui,
  lt: EU3_LT.ui,
};

export const UI_CATALOG: Readonly<Record<Locale, UiCatalog>> = {
  ...UI_CORE,
  ...UI_EXTRA,
};

registerUiCatalogs(UI_EXTRA);
