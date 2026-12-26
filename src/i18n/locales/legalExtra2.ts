import { LEGAL_CORE, type LegalCatalog } from '../coreLegalCatalog';
import type { ExtraLocale2 } from '../localeLoader';

export const LEGAL_EXTRA_2: Readonly<Record<ExtraLocale2, LegalCatalog>> = {
  es: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Esbozo de escenario (no vinculante) — no es asesoramiento legal ni cálculo oficial o judicial.",
    legalScopeNote: "ShareSketch no presta asesoramiento legal ni fiscal. Todos los valores son orientativos sin garantía.",
    privacyTitle: "Privacidad y límites técnicos (RGPD)",
  },
  da: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Scenarieudkast (uforpligtende) — ikke juridisk rådgivning eller officiel beregning.",
    legalScopeNote: "ShareSketch yder ikke juridisk eller skattemæssig rådgivning. Alle tal er vejledende.",
    privacyTitle: "Privatliv og tekniske rammer (GDPR)",
  },
  sv: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Scenarioutkast (ej bindande) — inte juridisk rådgivning eller officiell beräkning.",
    legalScopeNote: "ShareSketch ger ingen juridisk eller skattemässig rådgivning. Alla värden är vägledande.",
    privacyTitle: "Integritet & tekniska gränser (GDPR)",
  },
  nb: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Scenarioutkast (uforpliktende) — ikke juridisk rådgivning eller offisiell beregning.",
    legalScopeNote: "ShareSketch gir ikke juridisk eller skattemessig rådgivning. Alle tall er veiledende.",
    privacyTitle: "Personvern og tekniske grenser (GDPR)",
  },
  fi: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Skenaarioluonnos (ei-sitova) — ei oikeudellista neuvontaa eikä virallista laskelmaa.",
    legalScopeNote: "ShareSketch ei tarjoa oikeudellista tai veroneuvontaa. Arvot ovat suuntaa-antavia.",
    privacyTitle: "Tietosuoja ja tekniset rajat (GDPR)",
  },
  is: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Sviðsmynd (óbindandi) — ekki lögfræðiráðgjöf né opinber útreikningur.",
    legalScopeNote: "ShareSketch veitir ekki lögfræði- eða skattaráðgjöf. Allar tölur eru til viðmiðunar.",
    privacyTitle: "Persónuvernd og tæknimörk (GDPR)",
  },
  hr: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Nacrt scenarija (neobvezujuće) — nije pravni savjet niti službeni ili sudski izračun.",
    legalScopeNote: "ShareSketch ne pruža pravno ni porezno savjetovanje. Svi iznosi su orijentacijski.",
    privacyTitle: "Privatnost i tehnička ograničenja (GDPR)",
  },
  bs: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Nacrt scenarija (neobavezujuće) — nije pravni savjet niti službeni ili sudski obračun.",
    legalScopeNote: "ShareSketch ne pruža pravno ni porezno savjetovanje. Svi iznosi su orijentacioni.",
    privacyTitle: "Privatnost i tehnička ograničenja (GDPR)",
  },
  sr: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Nacrt scenarija (neobavezujuće) — nije pravni savet niti službeni ili sudski obračun.",
    legalScopeNote: "ShareSketch ne pruža pravno ni poresko savetovanje. Svi iznosi su orijentacioni.",
    privacyTitle: "Privatnost i tehnička ograničenja (GDPR)",
  },
  sl: {
    ...LEGAL_CORE.en,
    nonBindingDisclaimer: "Osnutek scenarija (nezavezujoče) — ni pravni nasvet niti uradni ali sodni izračun.",
    legalScopeNote: "ShareSketch ne nudi pravnega ali davčnega svetovanja. Vsi zneski so informativni.",
    privacyTitle: "Zasebnost in tehnične omejitve (GDPR)",
  },
};
