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
};

export const UI_CATALOG: Readonly<Record<Locale, UiCatalog>> = {
  ...UI_CORE,
  ...UI_EXTRA,
};

registerUiCatalogs(UI_EXTRA);
