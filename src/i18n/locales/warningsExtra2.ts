import type { RulesetWarning } from '../../domain/rulesetAdapter';
import type { ExtraLocale2, WarningFormatterCtx } from '../localeLoader';

const MESSAGES: Readonly<Record<ExtraLocale2, Record<string, string>>> = {
  "es": {
    "generic_non_binding": "Modelo proporcional genérico no vinculante (generic_v1).",
    "at_stub_placeholder": "Marcador AT no vinculante sin fórmulas legales activas.",
    "local_region_not_exported": "La región local se guarda solo en este dispositivo y nunca se comparte.",
    "at_anspannung_info": "Nota sobre capacidad de ganancia imputada (AT, § 231 ABGB): no se simula automáticamente.",
    "de_anspannung_info": "Nota sobre obligación laboral intensificada (DE, § 1603 BGB): no se simula automáticamente.",
    "ch_anspannung_schulstufen_info": "Nota sobre ingreso hipotético (CH): no se simula automáticamente.",
    "at_familienbonus_plus_info": "Nota fiscal (AT): Familienbonus Plus no modifica la pensión de alimentos (OGH).",
    "gross_net_fx_applied": "Se convirtieron monedas mixtas a la divisa del cálculo.",
    "at_spousal_sketch_info": "Esbozo pensión entre cónyuges (AT): 33 % o 40 % menos ingresos propios.",
    "de_spousal_sketch_info": "Esbozo pensión entre cónyuges (DE): 45 % o 50 % de la diferencia tras alimentos infantiles.",
    "ch_spousal_sketch_info": "Esbozo pensión entre cónyuges (CH): método en dos etapas protegiendo el mínimo vital.",
    "ch_spousal_manko_info": "Déficit (Manko CH): el mínimo vital del pagador permanece protegido.",
    "es_cgpj_info": "Referencia de España basada en las Tablas orientadoras del CGPJ (no vinculante).",
    "es_subsistence_warning": "Aviso: los ingresos están en o por debajo del mínimo vital orientativo.",
    "es_sonderbedarf_info": "Gastos extraordinarios (ES): se reparten por separado.",
    "es_spousal_sketch_info": "Esbozo pensión compensatoria (ES): 30 % de la diferencia.",
    "fallbackSuffix": "orientación no vinculante según tabla de referencia."
  },
  "da": {
    "generic_non_binding": "Uforpligtende generisk proportionsmodel (generic_v1).",
    "at_stub_placeholder": "Uforpligtende AT-pladsholder uden aktive lovformler.",
    "local_region_not_exported": "Lokal region gemmes kun lokalt og deles aldrig.",
    "at_anspannung_info": "Bemærkning om skønnet indtægtsevne (AT, § 231 ABGB): simuleres ikke automatisk.",
    "de_anspannung_info": "Bemærkning om skærpet arbejdspligt (DE, § 1603 BGB): simuleres ikke automatisk.",
    "ch_anspannung_schulstufen_info": "Bemærkning om hypotetisk indkomst (CH): simuleres ikke automatisk.",
    "at_familienbonus_plus_info": "Skattenote (AT): Familienbonus Plus ændrer ikke børnebidraget (OGH).",
    "gross_net_fx_applied": "Blandede valutaer blev omregnet til beregningsvalutaen.",
    "at_spousal_sketch_info": "Skitse ægtefællebidrag (AT): 33 % eller 40 % minus egen indkomst.",
    "de_spousal_sketch_info": "Skitse ægtefællebidrag (DE): 45 % eller 50 % af forskellen efter børnebidrag.",
    "ch_spousal_sketch_info": "Skitse ægtefællebidrag (CH): totrinsmetode med beskyttet eksistensminimum.",
    "ch_spousal_manko_info": "Manko (CH): betalerens eksistensminimum forbliver beskyttet.",
    "dk_familieretshuset_info": "Danmark-orientering baseret på Familieretshusets Normalbidrag (7/7 = 0 DKK).",
    "fallbackSuffix": "uforpligtende vejledning efter referencetabel."
  },
  "sv": {
    "generic_non_binding": "Ej bindande generisk proportionsmodell (generic_v1).",
    "at_stub_placeholder": "Ej bindande AT-platshållare utan aktiva lagregler.",
    "local_region_not_exported": "Lokal region lagras endast lokalt och delas aldrig.",
    "at_anspannung_info": "Notering om fiktiv inkomst (AT, § 231 ABGB): simuleras inte automatiskt.",
    "de_anspannung_info": "Notering om förvärvsplikt (DE, § 1603 BGB): simuleras inte automatiskt.",
    "ch_anspannung_schulstufen_info": "Notering om hypotetisk inkomst (CH): simuleras inte automatiskt.",
    "at_familienbonus_plus_info": "Skattenot (AT): Familienbonus Plus ändrar inte underhållsbidraget (OGH).",
    "gross_net_fx_applied": "Blandade valutor räknades om till beräkningsvalutan.",
    "at_spousal_sketch_info": "Skiss makebidrag (AT): 33 % eller 40 % minus egen inkomst.",
    "de_spousal_sketch_info": "Skiss makebidrag (DE): 45 % eller 50 % av skillnaden efter barnunderhåll.",
    "ch_spousal_sketch_info": "Skiss makebidrag (CH): tvåstegsmodell med skyddat existensminimum.",
    "ch_spousal_manko_info": "Underskott (Manko CH): betalarens existensminimum skyddas.",
    "se_forsakringskassan_info": "Sverige-orientering enligt Försäkringskassans schablonbelopp.",
    "fallbackSuffix": "ej bindande vägledning enligt referenstabell."
  },
  "nb": {
    "generic_non_binding": "Uforpliktende generisk proporsjonsmodell (generic_v1).",
    "at_stub_placeholder": "Uforpliktende AT-plassholder uten aktive lovregler.",
    "local_region_not_exported": "Lokal region lagres kun lokalt og deles aldri.",
    "at_anspannung_info": "Merknad om skjønnsmessig inntekt (AT, § 231 ABGB): simuleres ikke automatisk.",
    "de_anspannung_info": "Merknad om arbeidsplikt (DE, § 1603 BGB): simuleres ikke automatisk.",
    "ch_anspannung_schulstufen_info": "Merknad om hypotetisk inntekt (CH): simuleres ikke automatisk.",
    "at_familienbonus_plus_info": "Skattemerknad (AT): Familienbonus Plus endrer ikke barnebidraget (OGH).",
    "gross_net_fx_applied": "Blandede valutaer ble omregnet til beregningsvalutaen.",
    "at_spousal_sketch_info": "Skisse ektefellebidrag (AT): 33 % eller 40 % minus egen inntekt.",
    "de_spousal_sketch_info": "Skisse ektefellebidrag (DE): 45 % eller 50 % av forskjellen etter barnebidrag.",
    "ch_spousal_sketch_info": "Skisse ektefellebidrag (CH): totrinnsmetode med vernet eksistensminimum.",
    "ch_spousal_manko_info": "Underskudd (Manko CH): betalers eksistensminimum er vernet.",
    "no_nav_info": "Norge-orientering basert på NAV Kostnadsmodellen.",
    "fallbackSuffix": "uforpliktende veiledning etter referansetabell."
  },
  "fi": {
    "generic_non_binding": "Ei-sitova yleinen suhteellinen malli (generic_v1).",
    "at_stub_placeholder": "Ei-sitova AT-paikkamerkki ilman aktiivisia laskentasääntöjä.",
    "local_region_not_exported": "Paikallinen alue tallennetaan vain laitteelle eikä sitä jaeta.",
    "at_anspannung_info": "Huomio laskennallisesta tulosta (AT, § 231 ABGB): ei simuloida automaattisesti.",
    "de_anspannung_info": "Huomio työvelvollisuudesta (DE, § 1603 BGB): ei simuloida automaattisesti.",
    "ch_anspannung_schulstufen_info": "Huomio hypoteettisesta tulosta (CH): ei simuloida automaattisesti.",
    "at_familienbonus_plus_info": "Verohuomio (AT): Familienbonus Plus ei muuta elatusapua (OGH).",
    "gross_net_fx_applied": "Sekavaluutat muunnettiin laskentavaluuttaan.",
    "at_spousal_sketch_info": "Luonnos puolison elatusavusta (AT): 33 % tai 40 % vähennettynä omilla tuloilla.",
    "de_spousal_sketch_info": "Luonnos puolison elatusavusta (DE): 45 % tai 50 % erotuksesta.",
    "ch_spousal_sketch_info": "Luonnos puolison elatusavusta (CH): kaksivaiheinen malli turvaten toimeentulominimin.",
    "ch_spousal_manko_info": "Vaje (Manko CH): maksajan toimeentulominimi pysyy suojattuna.",
    "fi_elatusapu_info": "Suomen suuntaa-antava elatusapu-ohjeistus.",
    "fallbackSuffix": "ei-sitova suuntaa-antava ohjeistus."
  },
  "is": {
    "generic_non_binding": "Óbindandi almennt hlutfallslíkan (generic_v1).",
    "at_stub_placeholder": "Óbindandi AT-staðgengill án virkra lagareglna.",
    "local_region_not_exported": "Staðbundið svæði vistast aðeins hér og er aldrei deilt.",
    "at_anspannung_info": "Athugasemd um áætlaða tekjugetu (AT, § 231 ABGB): ekki hermt sjálfvirkt.",
    "de_anspannung_info": "Athugasemd um atvinnuskyldu (DE, § 1603 BGB): ekki hermt sjálfvirkt.",
    "ch_anspannung_schulstufen_info": "Athugasemd um áætlaðar tekjur (CH): ekki hermt sjálfvirkt.",
    "at_familienbonus_plus_info": "Skattaathugasemd (AT): Familienbonus Plus breytir ekki meðlagi (OGH).",
    "gross_net_fx_applied": "Blönduðum gjaldmiðlum var breytt í reiknigjaldmiðil.",
    "at_spousal_sketch_info": "Drög að makalífeyri (AT): 33 % eða 40 % að frádregnum eigin tekjum.",
    "de_spousal_sketch_info": "Drög að makalífeyri (DE): 45 % eða 50 % af mismuni eftir barnalífeyri.",
    "ch_spousal_sketch_info": "Drög að makalífeyri (CH): tvískipt aðferð sem verndar lágmarksframfærslu.",
    "ch_spousal_manko_info": "Halli (Manko CH): lágmarksframfærsla greiðanda er vernduð.",
    "is_medlag_info": "Íslands-viðmið byggt á grunnmeðlagi og auknu meðlagi.",
    "fallbackSuffix": "óbindandi viðmiðun samkvæmt töflu."
  },
  "hr": {
    "generic_non_binding": "Neobvezujući generički proporcionalni model (generic_v1).",
    "at_stub_placeholder": "Neobvezujući AT rezervirani model bez zakonskih formula.",
    "local_region_not_exported": "Lokalna regija pohranjuje se isključivo lokalno i ne dijeli se.",
    "at_anspannung_info": "Napomena o fiktivnom prihodu (AT, § 231 ABGB): ne simulira se automatski.",
    "de_anspannung_info": "Napomena o pojačanoj obvezi rada (DE, § 1603 BGB): ne simulira se automatski.",
    "ch_anspannung_schulstufen_info": "Napomena o hipotetskom prihodu (CH): ne simulira se automatski.",
    "at_familienbonus_plus_info": "Porezna napomena (AT): Familienbonus Plus ne mijenja uzdržavanje (OGH).",
    "gross_net_fx_applied": "Mješovite valute preračunate su u valutu izračuna.",
    "at_spousal_sketch_info": "Nacrt uzdržavanja bračnog druga (AT): 33 % ili 40 % minus vlastiti prihod.",
    "de_spousal_sketch_info": "Nacrt uzdržavanja bračnog druga (DE): 45 % ili 50 % razlike nakon uzdržavanja djeteta.",
    "ch_spousal_sketch_info": "Nacrt uzdržavanja bračnog druga (CH): dvostupanjski model uz zaštitu egzistencijalnog minimuma.",
    "ch_spousal_manko_info": "Manjak (Manko CH): egzistencijalni minimum obveznika ostaje zaštićen.",
    "hr_obiteljski_info": "Hrvatska orijentacija prema minimalnim iznosima Obiteljskog zakona (17/20/22 %).",
    "fallbackSuffix": "neobvezujuća orijentacija prema referentnoj tablici."
  },
  "bs": {
    "generic_non_binding": "Neobavezujući generički proporcionalni model (generic_v1).",
    "at_stub_placeholder": "Neobavezujući AT rezervirani model bez zakonskih formula.",
    "local_region_not_exported": "Lokalna regija se čuva isključivo lokalno i ne dijeli se.",
    "at_anspannung_info": "Napomena o fiktivnom prihodu (AT, § 231 ABGB): ne simulira se automatski.",
    "de_anspannung_info": "Napomena o obavezi rada (DE, § 1603 BGB): ne simulira se automatski.",
    "ch_anspannung_schulstufen_info": "Napomena o hipotetskom prihodu (CH): ne simulira se automatski.",
    "at_familienbonus_plus_info": "Porezna napomena (AT): Familienbonus Plus ne mijenja izdržavanje (OGH).",
    "gross_net_fx_applied": "Mješovite valute preračunate su u valutu obračuna.",
    "at_spousal_sketch_info": "Nacrt izdržavanja supružnika (AT): 33 % ili 40 % minus vlastiti prihod.",
    "de_spousal_sketch_info": "Nacrt izdržavanja supružnika (DE): 45 % ili 50 % razlike nakon dječijeg izdržavanja.",
    "ch_spousal_sketch_info": "Nacrt izdržavanja supružnika (CH): dvostepeni model uz zaštitu egzistencijalnog minimuma.",
    "ch_spousal_manko_info": "Manjak (Manko CH): egzistencijalni minimum obveznika ostaje zaštićen.",
    "ba_porodicni_info": "BiH orijentacija prema Porodičnom zakonu (FBiH/RS/Brčko, max. 50 %).",
    "fallbackSuffix": "neobavezujuća orijentacija prema referentnoj tabeli."
  },
  "sr": {
    "generic_non_binding": "Neobavezujući generički proporcionalni model (generic_v1).",
    "at_stub_placeholder": "Neobavezujući AT rezervisani model bez zakonskih formula.",
    "local_region_not_exported": "Lokalna regija se čuva isključivo lokalno i ne deli se.",
    "at_anspannung_info": "Napomena o fiktivnom prihodu (AT, § 231 ABGB): ne simulira se automatski.",
    "de_anspannung_info": "Napomena o obavezi rada (DE, § 1603 BGB): ne simulira se automatski.",
    "ch_anspannung_schulstufen_info": "Napomena o hipotetskom prihodu (CH): ne simulira se automatski.",
    "at_familienbonus_plus_info": "Poreska napomena (AT): Familienbonus Plus ne menja izdržavanje (OGH).",
    "gross_net_fx_applied": "Mešovite valute preračunate su u valutu obračuna.",
    "at_spousal_sketch_info": "Nacrt izdržavanja supružnika (AT): 33 % ili 40 % minus sopstveni prihod.",
    "de_spousal_sketch_info": "Nacrt izdržavanja supružnika (DE): 45 % ili 50 % razlike nakon dečijeg izdržavanja.",
    "ch_spousal_sketch_info": "Nacrt izdržavanja supružnika (CH): dvostepeni model uz zaštitu egzistencijalnog minimuma.",
    "ch_spousal_manko_info": "Manjak (Manko CH): egzistencijalni minimum obveznika ostaje zaštićen.",
    "rs_porodicni_info": "Srbija orijentacija prema Porodičnom zakonu čl. 162 (15–50 %).",
    "fallbackSuffix": "neobavezujuća orijentacija prema referentnoj tabeli."
  },
  "sl": {
    "generic_non_binding": "Nezavezujoč generični sorazmerni model (generic_v1).",
    "at_stub_placeholder": "Nezavezujoč nadomestni model AT brez zakonskih formul.",
    "local_region_not_exported": "Lokalna regija se shranjuje samo lokalno in se ne deli.",
    "at_anspannung_info": "Opomba o fiktivnem dohodku (AT, § 231 ABGB): ne simulira se samodejno.",
    "de_anspannung_info": "Opomba o delovni dolžnosti (DE, § 1603 BGB): ne simulira se samodejno.",
    "ch_anspannung_schulstufen_info": "Opomba o hipotetičnem dohodku (CH): ne simulira se samodejno.",
    "at_familienbonus_plus_info": "Davčna opomba (AT): Familienbonus Plus ne spremeni preživnine (OGH).",
    "gross_net_fx_applied": "Mešane valute so bile preračunane v valuto izračuna.",
    "at_spousal_sketch_info": "Osnutek preživnine za zakonca (AT): 33 % ali 40 % minus lastni dohodek.",
    "de_spousal_sketch_info": "Osnutek preživnine za zakonca (DE): 45 % ali 50 % razlike po otroški preživnini.",
    "ch_spousal_sketch_info": "Osnutek preživnine za zakonca (CH): dvostopenjski model z zaščito eksistenčnega minimuma.",
    "ch_spousal_manko_info": "Primanjkljaj (Manko CH): eksistenčni minimum plačnika ostane zaščiten.",
    "si_druzinski_info": "Slovenska orientacija po Družinskem zakoniku.",
    "fallbackSuffix": "nezavezujoča orientacija po referenčni tabeli."
  }
};

export function formatExtraLocaleWarning2(
  warning: RulesetWarning,
  locale: ExtraLocale2,
  ctx: WarningFormatterCtx,
): string {
  const dict = MESSAGES[locale];
  const GN_LOCAL_PREFIX: Readonly<Record<ExtraLocale2, string>> = {
    es: 'orientación fiscal no vinculante',
    da: 'uforpligtende skatteorientering',
    sv: 'ej bindande skatteorientering',
    nb: 'uforpliktende skatteorientering',
    fi: 'ei-sitova vero-ohjeistus',
    is: 'óbindandi skattaviðmiðun',
    hr: 'neobvezujuća porezna orijentacija',
    bs: 'neobavezujuća porezna orijentacija',
    sr: 'neobavezujuća poreska orijentacija',
    sl: 'nezavezujoča davčna orientacija',
  };
  const GN_DETAILS: Readonly<Record<string, string>> = {
    be_gn_municipal_hint: 'BE · RSZ/ONSS + IPP + ~7 %',
    it_gn_irpef_hint: 'IT · INPS + IRPEF (23/35/43 %) + ~2 %',
    lu_gn_class1_hint: 'LU · Classe 1 (0–42 %) + 7 %',
    li_gn_orientation_hint: 'LI · AHV/IV/FAK/ALV + BVG',
    ie_gn_paye_usc_hint: 'IE · PAYE (20/40 %) + PRSI + USC',
    nz_gn_paye_acc_hint: 'NZ · PAYE (10,5–39 %) + ACC',
    mt_gn_orientation_hint: 'MT · Income Tax (0–35 %) + SSC',
    is_gn_orientation_hint: 'IS · Pension + Tekjuskattur/Útsvar',
    hr_gn_orientation_hint: 'HR · MIO (20 %) + Porez (20/30 %)',
    ba_gn_orientation_hint: 'BA · Doprinosi (31 %) + Porez (10 %)',
    rs_gn_orientation_hint: 'RS · Doprinosi (19,9 %) + Porez (10 %)',
    me_gn_orientation_hint: 'ME · Evropa sad 2.0 (PIO 10 % + 0/9/15 %)',
    si_gn_orientation_hint: 'SI · Prispevki (22,1 %) + Dohodnina (16–50 %)',
  };
  if (warning.code.startsWith('eu_')) {
    const c = ctx.str('country');
    switch (warning.code) {
      case 'eu_national_model_info':
        return `${c}: ${ctx.str('basis')} — ${dict.fallbackSuffix}`;
      case 'eu_subsistence_floor_warning':
        return `${c}: ${ctx.str('floorMonthly')} ${ctx.str('currency')}/mo — ${dict.fallbackSuffix}`;
      case 'eu_statutory_cap_applied':
        return `${ctx.parent ? `${ctx.parent}: ` : ''}${c} max. ${ctx.str('capPct')} % — ${dict.fallbackSuffix}`;
      case 'eu_benefit_non_deductible_info':
        return `${c}: ${ctx.str('benefitName')} — ${dict.fallbackSuffix}`;
      case 'eu_special_needs_info':
        return `${c}: ${dict.fallbackSuffix}`;
      case 'eu_spousal_sketch_info':
        return `${c}: ${ctx.str('pct')} % — ${dict.fallbackSuffix}`;
      case 'eu_gn_orientation_hint':
        return `${c}: ${ctx.str('summary')} — ${GN_LOCAL_PREFIX[locale]}.`;
    }
  }
  if (warning.code in GN_DETAILS) {
    return `${GN_DETAILS[warning.code]} — ${GN_LOCAL_PREFIX[locale]}.`;
  }
  if (warning.code in dict && warning.code !== 'fallbackSuffix') {
    const base = dict[warning.code];
    const who = ctx.parent || (ctx.str('parentIds') ? ctx.fmtParentList(ctx.str('parentIds')) : '');
    return who ? `${who}: ${base}` : base;
  }
  const term = warning.originalTerm ? `${warning.originalTerm} — ` : '';
  return `${term}${dict.fallbackSuffix}`;
}
