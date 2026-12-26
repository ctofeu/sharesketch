import { UI_CORE, type UiCatalog } from './coreCatalog';
import { registerUiCatalogs } from './localeLoader';
import type { Locale } from './locale';
import { UI_FR } from './locales/fr';
import { UI_IT } from './locales/it';
import { UI_LB } from './locales/lb';
import { UI_NL } from './locales/nl';
import { UI_RM } from './locales/rm';

export type { UiCatalog };

const UI_EXTRA = {
  fr: UI_FR,
  it: UI_IT,
  nl: UI_NL,
  lb: UI_LB,
  rm: UI_RM,
};

export const UI_CATALOG: Readonly<Record<Locale, UiCatalog>> = {
  ...UI_CORE,
  ...UI_EXTRA,
};

registerUiCatalogs(UI_EXTRA);
