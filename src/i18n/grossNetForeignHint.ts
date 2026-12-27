import type { Locale } from './locale';

const GROSS_NET_FOREIGN_HINT: Readonly<Record<Locale, string>> = {
  de: 'Alle Brutto-Positionen werden nach dem oben gewählten Steuerland gerechnet. Bereits im Ausland versteuerte Einkünfte am besten direkt als „Netto“ (in beliebiger Währung) eintragen.',
  en: 'All gross positions are calculated under the tax country selected above. For income already taxed abroad, enter it directly as “Net” (in any currency).',
  fr: 'Tous les montants bruts sont calculés selon le pays fiscal choisi ci-dessus. Pour un revenu déjà imposé à l’étranger, saisissez-le directement en « Net » (dans n’importe quelle devise).',
  it: 'Tutte le voci lorde sono calcolate secondo il Paese fiscale selezionato sopra. Per i redditi già tassati all’estero, inserirli direttamente come «Netto» (in qualsiasi valuta).',
  nl: 'Alle brutoposten worden berekend volgens het hierboven gekozen belastingland. Inkomsten die al in het buitenland zijn belast, vult u het best direct als ‘Netto’ in (in elke valuta).',
  lb: 'All Brutto-Positioune ginn nom uewe gewielte Steierland gerechent. Akommes, dat schonn am Ausland versteiert gouf, am beschten direkt als „Netto“ (an iergendenger Währung) androen.',
  rm: 'Tut las posiziuns bruttas vegnan calculadas tenor il pajais fiscal tschernì survart. Entradas gia taxadas a l’exteriur èsi il meglier d’inditgar directamain sco «Netto» (en mintga valuta).',
  es: 'Todas las partidas brutas se calculan según el país fiscal seleccionado arriba. Los ingresos ya gravados en el extranjero conviene introducirlos directamente como «Neto» (en cualquier divisa).',
  da: 'Alle bruttoposter beregnes efter det skatteland, der er valgt ovenfor. Indkomst, der allerede er beskattet i udlandet, indtastes bedst direkte som “Netto” (i valgfri valuta).',
  sv: 'Alla bruttoposter beräknas enligt det skatteland som valts ovan. Inkomster som redan beskattats utomlands anges bäst direkt som ”Netto” (i valfri valuta).',
  nb: 'Alle bruttoposter beregnes etter skattelandet som er valgt over. Inntekt som allerede er beskattet i utlandet, bør føres direkte som «Netto» (i valgfri valuta).',
  fi: 'Kaikki bruttoerät lasketaan yllä valitun veromaan mukaan. Ulkomailla jo verotetut tulot kannattaa syöttää suoraan ”Netto”-arvona (missä tahansa valuutassa).',
  is: 'Allar brúttóliðir eru reiknaðir samkvæmt skattlandinu sem valið er hér að ofan. Tekjur sem þegar hafa verið skattlagðar erlendis er best að skrá beint sem „Nettó“ (í hvaða gjaldmiðli sem er).',
  hr: 'Sve bruto stavke računaju se prema poreznoj državi odabranoj gore. Prihode koji su već oporezovani u inozemstvu najbolje je unijeti izravno kao „Neto“ (u bilo kojoj valuti).',
  bs: 'Sve bruto stavke računaju se prema poreznoj državi odabranoj gore. Prihode koji su već oporezovani u inostranstvu najbolje je unijeti direktno kao „Neto“ (u bilo kojoj valuti).',
  sr: 'Све бруто ставке рачунају се према пореској држави изабраној горе. Приходе који су већ опорезовани у иностранству најбоље је унети директно као „Нето“ (у било којој валути).',
  sl: 'Vse bruto postavke se izračunajo po zgoraj izbrani davčni državi. Dohodke, ki so že obdavčeni v tujini, je najbolje vnesti neposredno kot »Neto« (v kateri koli valuti).',
  pl: 'Wszystkie pozycje brutto obliczane są według wybranego powyżej kraju podatkowego. Dochody opodatkowane już za granicą najlepiej wpisać bezpośrednio jako „Netto” (w dowolnej walucie).',
  cs: 'Všechny hrubé položky se počítají podle výše zvolené daňové země. Příjmy již zdaněné v zahraničí je nejlepší zadat přímo jako „Čistý“ (v libovolné měně).',
  sk: 'Všetky hrubé položky sa počítajú podľa vyššie zvolenej daňovej krajiny. Príjmy už zdanené v zahraničí je najlepšie zadať priamo ako „Čistý“ (v ľubovoľnej mene).',
  hu: 'Minden bruttó tétel a fent kiválasztott adóország szerint számítódik. A külföldön már leadózott jövedelmet célszerű közvetlenül „Nettó” tételként megadni (tetszőleges pénznemben).',
  ro: 'Toate sumele brute se calculează conform țării fiscale selectate mai sus. Veniturile deja impozitate în străinătate este recomandat să fie introduse direct ca „Net” (în orice monedă).',
  bg: 'Всички брутни позиции се изчисляват според избраната по-горе данъчна държава. Доходите, вече обложени в чужбина, най-добре въведете директно като „Нето“ (в произволна валута).',
  pt: 'Todas as rubricas brutas são calculadas segundo o país fiscal selecionado acima. Para rendimentos já tributados no estrangeiro, é preferível inseri-los diretamente como «Líquido» (em qualquer moeda).',
  el: 'Όλα τα μικτά ποσά υπολογίζονται με βάση τη φορολογική χώρα που έχει επιλεγεί παραπάνω. Για εισοδήματα που έχουν ήδη φορολογηθεί στο εξωτερικό, καταχωρίστε τα απευθείας ως «Καθαρό» (σε οποιοδήποτε νόμισμα).',
  et: 'Kõik brutosummad arvutatakse ülalt valitud maksuriigi alusel. Välismaal juba maksustatud tulu on kõige parem sisestada otse „Neto” summana (mis tahes valuutas).',
  lv: 'Visas bruto pozīcijas tiek aprēķinātas pēc augstāk izvēlētās nodokļu valsts. Ārvalstīs jau apliktos ienākumus vislabāk ievadīt tieši kā “Neto” (jebkurā valūtā).',
  lt: 'Visos bruto sumos skaičiuojamos pagal aukščiau pasirinktą mokesčių šalį. Užsienyje jau apmokestintas pajamas geriausia įvesti tiesiogiai kaip „Neto“ (bet kuria valiuta).',
};

export function getGrossNetForeignHint(locale: Locale): string {
  return GROSS_NET_FOREIGN_HINT[locale] ?? GROSS_NET_FOREIGN_HINT.en;
}
