import type { Locale } from './locale';

export type JurisdictionKey = 'generic' | 'AT' | 'DE' | 'CH';

export interface JurisdictionNotice {
  label: string;
  originalTerm: string;
  note: string;
}

export interface LegalCatalog {
  nonBindingDisclaimer: string;
  modelScopeNote: string;
  jurisdictions: Readonly<Record<JurisdictionKey, JurisdictionNotice>>;
}

/**
 * Strictly separated legal/disclaimer and jurisdiction catalog.
 * UI strings live in `uiCatalog.ts`; legal notices and original-language
 * jurisdiction terminology are maintained independently here.
 */
export const LEGAL_CATALOG: Readonly<Record<Locale, LegalCatalog>> = {
  de: {
    nonBindingDisclaimer:
      'Szenario-Entwurf (unverbindlich) — kein Rechtsrat, keine behördliche oder gerichtliche Berechnung.',
    modelScopeNote:
      'Das Modell generic_v1 dient nur zum Testen von Proportionen und UI/UX; Abweichungen durch Einkommensgefälle, Naturalunterhalt, Transferleistungen oder Landesrecht sind in V1 nicht abgebildet.',
    jurisdictions: {
      generic: {
        label: 'Generisches Modell',
        originalTerm: 'generic_v1',
        note: 'Neutrales Proportionsmodell ohne landesrechtliche Regeln.',
      },
      AT: {
        label: 'Österreich (V1 nutzt generic_v1)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'Länderspezifische AT-Regeln (z. B. Familienbeihilfe, Prozentmethode, Regelbedarf) sind nicht Teil von V1.',
      },
      DE: {
        label: 'Deutschland (V1 nutzt generic_v1)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'Länderspezifische DE-Regeln (z. B. Düsseldorfer Tabelle, Kindergeld) sind nicht Teil von V1.',
      },
      CH: {
        label: 'Schweiz (V1 nutzt generic_v1)',
        originalTerm: 'Kindesunterhalt (Bar- & Betreuungsunterhalt)',
        note: 'Kantonale bzw. CH-spezifische Regeln sind nicht Teil von V1.',
      },
    },
  },
  en: {
    nonBindingDisclaimer:
      'Scenario draft (non-binding) — not legal advice, not an official or court calculation.',
    modelScopeNote:
      'The generic_v1 model is strictly for testing proportions and UI/UX; deviations from income disparities, in-kind maintenance, public transfers, or national law are not modeled in V1.',
    jurisdictions: {
      generic: {
        label: 'Generic model',
        originalTerm: 'generic_v1',
        note: 'Neutral proportional model with no national legal rules.',
      },
      AT: {
        label: 'Austria (V1 runs generic_v1)',
        originalTerm: 'Kindesunterhalt / Naturalunterhalt',
        note: 'AT-specific legal rules (e.g. family allowance, percentage method) are outside V1 scope.',
      },
      DE: {
        label: 'Germany (V1 runs generic_v1)',
        originalTerm: 'Kindesunterhalt / Bar- & Betreuungsunterhalt',
        note: 'DE-specific legal rules (e.g. Düsseldorf Table, child benefit) are outside V1 scope.',
      },
      CH: {
        label: 'Switzerland (V1 runs generic_v1)',
        originalTerm: 'Kindesunterhalt (Bar- & Betreuungsunterhalt)',
        note: 'Cantonal and CH-specific legal rules are outside V1 scope.',
      },
    },
  },
};

export function resolveJurisdictionKey(isoCountry: string | undefined): JurisdictionKey {
  if (!isoCountry) return 'generic';
  const upper = isoCountry.trim().toUpperCase();
  if (upper === 'AT' || upper === 'DE' || upper === 'CH') return upper;
  return 'generic';
}
