import type { ExtraLocale2 } from '../localeLoader';
import type { PromptTemplateId } from '../promptTemplates';

const INTRO: Readonly<Record<ExtraLocale2, { prefix: string; rules: string }>> = {
  "es": {
    "prefix": "Prepara un JSON estrictamente anonimizado para la calculadora ShareSketch.",
    "rules": "NO incluyas nombres reales, direcciones, IBAN ni NIF. Usa solo parent_a/b y child_1."
  },
  "da": {
    "prefix": "Forbered anonymiserede JSON-data til ShareSketch-beregneren.",
    "rules": "Medtag IKKE rigtige navne, adresser, CPR eller IBAN. Brug kun parent_a/b og child_1."
  },
  "sv": {
    "prefix": "Skapa anonymiserad JSON-data för kalkylatorn ShareSketch.",
    "rules": "Ta INTE med riktiga namn, adresser, personnummer eller IBAN. Använd endast parent_a/b och child_1."
  },
  "nb": {
    "prefix": "Forbered anonymiserte JSON-data for ShareSketch-kalkulatoren.",
    "rules": "IKKE ta med ekte navn, adresser, fødselsnummer eller IBAN. Bruk kun parent_a/b og child_1."
  },
  "fi": {
    "prefix": "Laadi anonymisoitu JSON-tieto ShareSketch-laskuria varten.",
    "rules": "ÄLÄ sisällytä oikeita nimiä, osoitteita, henkilötunnuksia tai IBAN-numeroita. Käytä vain parent_a/b ja child_1."
  },
  "is": {
    "prefix": "Undirbúðu nafnlaus JSON-gögn fyrir ShareSketch reiknivélina.",
    "rules": "EKKI setja raunveruleg nöfn, heimilisföng, kennitölu eða IBAN. Notaðu aðeins parent_a/b og child_1."
  },
  "hr": {
    "prefix": "Pripremi strogo anonimizirane JSON podatke za kalkulator ShareSketch.",
    "rules": "NE uključuj stvarna imena, adrese, OIB ni IBAN. Koristi samo parent_a/b i child_1."
  },
  "bs": {
    "prefix": "Pripremi strogo anonimizirane JSON podatke za kalkulator ShareSketch.",
    "rules": "NE uključuj stvarna imena, adrese, JMBG ni IBAN. Koristi samo parent_a/b i child_1."
  },
  "sr": {
    "prefix": "Pripremi strogo anonimizovane JSON podatke za kalkulator ShareSketch.",
    "rules": "NE uključuj prava imena, adrese, JMBG ni IBAN. Koristi samo parent_a/b i child_1."
  },
  "sl": {
    "prefix": "Pripravi strogo anonimizirane podatke JSON za kalkulator ShareSketch.",
    "rules": "NE vključuj pravih imen, naslovov, EMŠO ali IBAN. Uporabi samo parent_a/b in child_1."
  }
};

export function renderExtraLocalePrompt2(
  id: PromptTemplateId,
  locale: ExtraLocale2,
  safeParent: string,
): string {
  const { prefix, rules } = INTRO[locale];
  if (id === 'gross_net_private') {
    return [
      prefix,
      rules,
      'LOCAL ONLY: sharesketch_gross_net_private (never put in share links).',
      '{ "kind": "sharesketch_gross_net_private", "v": 1, "localOnly": true, "input": { "country": "AT", "year": 2026, "positions": [{ "id": "pos_1", "kind": "employed", "basis": "gross", "amount": 0, "multiplier": 12 }], "extraTaxDeductibleAnnual": 0, "extraTaxCreditAnnual": 0, "customMaintenanceAdjustmentAnnual": 0 } }',
    ].join('\n\n');
  }
  if (id === 'income_doc') {
    return [
      prefix,
      rules,
      `{ "v": 2, "partial": true, "year": 2026, "parents": { "${safeParent}": { "netAnnual": 0 } } }`,
    ].join('\n\n');
  }
  if (id === 'care_calendar') {
    return [
      prefix,
      rules,
      '{ "v": 2, "partial": true, "children": [{ "id": "child_1", "careShareA": 0.5 }] }',
    ].join('\n\n');
  }
  if (id === 'divorce_agreement') {
    return [
      prefix,
      rules,
      '{ "v": 2, "partial": true, "year": 2026, "children": [{ "id": "child_1", "birth": "2016", "careShareA": 0.5, "payoutMode": "between_parents" }] }',
    ].join('\n\n');
  }
  return [
    prefix,
    rules,
    '{ "v": 2, "modelId": "generic_v1", "year": 2026, "child": { "id": "child_1", "ageBracket": "3-9", "careShareA": 0.5 }, "parents": { "a": { "netAnnual": 0, "pct": 20 }, "b": { "netAnnual": 0, "pct": 20 } } }',
  ].join('\n\n');
}
