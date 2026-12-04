// German conjugation engine: regular (weak) rules + per-verb data for strong, mixed and irregular verbs.
// A raw form is a string; alternatives are separated by "|" (e.g. "stünde|stände").

export const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
export const IMP_PERSONS = [null, "du", null, "wir", "ihr", "Sie"];
const REFL = ["mich", "dich", "sich", "uns", "euch", "sich"];

export const TENSES = [
  { id: "pres", name: "Präsens", mood: "Indikativ",
    info: "Stem + <b>-e, -st, -t, -en, -t, -en</b>. Stems in <b>-t/-d</b> (and e.g. <i>öffn-, rechn-</i>) add an <b>e</b>: <i>du arbeitest, er öffnet</i>. Stems in <b>-s/-ß/-z</b> just add <b>-t</b> for du: <i>du heißt, du sitzt</i>.<br>Many strong verbs change the vowel in <b>du</b> and <b>er/sie/es</b> only: <b>a → ä</b> (<i>fährt, schläft</i>), <b>e → i/ie</b> (<i>gibt, nimmt, liest, sieht</i>), <b>au → äu</b> (<i>läuft</i>).<br>Separable prefixes go to the end: <i>ich stehe um 7 auf</i>.<br>Use: now, habits, and the future with a time word (<i>Morgen fahre ich nach Berlin</i>)." },
  { id: "perf", name: "Perfekt", mood: "Indikativ", compound: "pres",
    info: "<b>haben/sein</b> (Präsens) + <b>Partizip II</b> at the end of the clause.<br><b>sein</b> for movement from A to B (<i>gehen, fahren, fliegen, kommen</i>), change of state (<i>werden, sterben, einschlafen, aufstehen</i>) and <i>sein, bleiben, passieren</i>. Everything else, including all reflexive verbs, takes <b>haben</b>.<br>Use: the everyday spoken past." },
  { id: "prt", name: "Präteritum", mood: "Indikativ",
    info: "Weak verbs: stem + <b>-te, -test, -te, -ten, -tet, -ten</b> (<i>machte, arbeitete</i>). Strong verbs change the stem vowel and have <b>no ending</b> for ich and er/sie/es: <i>ich ging, er kam, wir gingen</i>. Mixed verbs do both: <i>brachte, dachte, kannte, wusste</i>.<br>Use: written narrative; in speech mostly <i>war, hatte</i>, the modal verbs and <i>es gab</i>." },
  { id: "plq", name: "Plusquamperfekt", mood: "Indikativ", compound: "prt",
    info: "<b>hatte/war</b> + Partizip II.<br>Use: a past before another past: <i>Als ich ankam, war der Zug schon abgefahren.</i> Very common after <b>nachdem</b>." },
  { id: "fut1", name: "Futur I", mood: "Indikativ",
    info: "<b>werden</b> (werde, wirst, wird, werden, werdet, werden) + infinitive at the end.<br>Use: promises, predictions, intentions (<i>Ich werde dich anrufen</i>) and probability now (<i>Er wird wohl krank sein</i> = he's probably ill). For plans with a time word the Präsens is more natural." },
  { id: "fut2", name: "Futur II", mood: "Indikativ",
    info: "<b>werden</b> + Partizip II + <b>haben/sein</b>.<br>Use: done before a future moment (<i>Bis Freitag werde ich es geschafft haben</i>) and past probability (<i>Er wird den Zug verpasst haben</i>)." },
  { id: "k2", name: "Konjunktiv II", mood: "Konjunktiv",
    info: "Most verbs: <b>würde + infinitive</b> (<i>ich würde gern kommen</i>).<br>Always the one-word form for <b>sein → wäre, haben → hätte, werden → würde</b> and the modals: <b>könnte, müsste, dürfte, sollte, wollte, möchte</b>; also common: <i>wüsste, käme, ginge, gäbe, bräuchte, fände, ließe</i>. Strong verbs: Präteritum stem + umlaut + <b>-e</b> (<i>kam → käme</i>).<br>Use: wishes, polite requests (<i>Könnten Sie…? Ich hätte gern…</i>), unreal conditions (<i>Wenn ich Zeit hätte, würde ich mitkommen</i>), advice (<i>Du solltest…</i>)." },
  { id: "k2p", name: "Konjunktiv II Vergangenheit", mood: "Konjunktiv", compound: "k2aux",
    info: "<b>hätte/wäre</b> + Partizip II.<br>Use: unreal past – regrets and missed chances: <i>Wenn ich das gewusst hätte, wäre ich gekommen.</i> With modals: <i>Du hättest anrufen sollen</i> (double infinitive)." },
  { id: "k1", name: "Konjunktiv I", mood: "Konjunktiv",
    info: "Stem + <b>-e</b>: <i>er komme, sie habe, er könne, sie wisse</i>; <b>sein → sei</b> (all persons: sei, sei(e)st, sei, seien, seiet, seien).<br>Use: reported speech in news and formal writing: <i>Der Minister sagte, er sei nicht informiert worden.</i> Where Konjunktiv I looks like the Präsens, Konjunktiv II is used instead. Practised here in the <b>er/sie/es</b> form, where it is actually used." },
  { id: "imp", name: "Imperativ", mood: "Imperativ",
    info: "<b>du</b>: stem (± -e): <i>komm!, mach!, warte!</i>; <b>e → i/ie</b> verbs keep the change (<i>gib!, nimm!, lies!, sieh!</i>) but <b>a → ä</b> verbs don't (<i>fahr!, schlaf!</i>). <b>ihr</b> = Präsens without the pronoun (<i>kommt!</i>). <b>Sie</b> and <b>wir</b>: infinitive + pronoun (<i>Kommen Sie! Gehen wir!</i>). <b>sein</b>: <i>sei!, seid!, seien Sie!</i><br>Separable prefixes go last: <i>Steh auf! Ruf mich an!</i>" },
  { id: "pp", name: "Partizip II", mood: "Infinite Formen", single: true,
    info: "Weak: <b>ge- + stem + -t</b> (<i>gemacht, gearbeitet</i>). Strong: <b>ge- + (changed) stem + -en</b> (<i>gegangen, gesehen, geschrieben</i>).<br><b>No ge-</b> with inseparable prefixes (<i>be-, emp-, ent-, er-, ge-, miss-, ver-, zer-</i>: <i>bekommen, verstanden</i>) and verbs in <b>-ieren</b> (<i>studiert</i>). Separable verbs put <b>ge</b> after the prefix: <i>aufgestanden, eingekauft</i>." },
];
export const TENSE = Object.fromEntries(TENSES.map(t => [t.id, t]));
export const LEARN_ORDER = ["pres", "perf", "pp", "prt", "imp", "k2", "fut1", "plq", "k2p", "k1", "fut2"];

// i: infinitive  en: meaning  aux: h | s | sh (sein, also haben) | hs
// pres: 6 forms (irregulars)  pv: changed stem for du + er/sie/es (fähr, gib, lies, hält)
// prt: Präteritum ich-form (ging, brachte)  pp: Partizip II  k2: Konjunktiv II ich-form (käme, könnte)
// k2only: no "würde" alternative  imp: du imperative  noImp  sep: separable prefix + base: base verb
// refl: reflexive (i = "sich …", base = verb without sich)  hidden: helper verb not listed
const D = [
  { i: "sein", en: "to be", aux: "s", pres: "bin bist ist sind seid sind", prt: "war", pp: "gewesen", k2: "wäre", k2only: true, k1: "sei sei(e)st sei seien seiet seien", imp: "sei", impIhr: "seid", impSie: "seien" },
  { i: "haben", en: "to have", aux: "h", pres: "habe hast hat haben habt haben", prt: "hatte", pp: "gehabt", k2: "hätte", k2only: true, imp: "hab|habe" },
  { i: "werden", en: "to become; will", aux: "s", pres: "werde wirst wird werden werdet werden", prt: "wurde", pp: "geworden", k2: "würde", k2only: true, imp: "werde|werd" },
  { i: "können", en: "can, to be able to", aux: "h", pres: "kann kannst kann können könnt können", prt: "konnte", pp: "gekonnt", k2: "könnte", k2only: true, noImp: true },
  { i: "müssen", en: "must, to have to", aux: "h", pres: "muss musst muss müssen müsst müssen", prt: "musste", pp: "gemusst", k2: "müsste", k2only: true, noImp: true },
  { i: "sagen", en: "to say", aux: "h" },
  { i: "machen", en: "to do, make", aux: "h" },
  { i: "geben", en: "to give", aux: "h", pv: "gib", prt: "gab", pp: "gegeben", k2: "gäbe" },
  { i: "kommen", en: "to come", aux: "s", prt: "kam", pp: "gekommen", k2: "käme" },
  { i: "sollen", en: "should, to be supposed to", aux: "h", pres: "soll sollst soll sollen sollt sollen", prt: "sollte", pp: "gesollt", k2: "sollte", k2only: true, noImp: true },
  { i: "wollen", en: "to want", aux: "h", pres: "will willst will wollen wollt wollen", prt: "wollte", pp: "gewollt", k2: "wollte", k2only: true, noImp: true },
  { i: "gehen", en: "to go, walk", aux: "s", prt: "ging", pp: "gegangen", k2: "ginge" },
  { i: "wissen", en: "to know (a fact)", aux: "h", pres: "weiß weißt weiß wissen wisst wissen", prt: "wusste", pp: "gewusst", k2: "wüsste", noImp: true },
  { i: "sehen", en: "to see", aux: "h", pv: "sieh", prt: "sah", pp: "gesehen", k2: "sähe", imp: "sieh|siehe" },
  { i: "lassen", en: "to let, leave", aux: "h", pv: "läss", prt: "ließ", pp: "gelassen", k2: "ließe" },
  { i: "stehen", en: "to stand", aux: "h", prt: "stand", pp: "gestanden", k2: "stünde|stände" },
  { i: "finden", en: "to find; to think (opinion)", aux: "h", prt: "fand", pp: "gefunden", k2: "fände" },
  { i: "bleiben", en: "to stay, remain", aux: "s", prt: "blieb", pp: "geblieben", k2: "bliebe" },
  { i: "liegen", en: "to lie, be located", aux: "h", prt: "lag", pp: "gelegen", k2: "läge" },
  { i: "heißen", en: "to be called", aux: "h", prt: "hieß", pp: "geheißen" },
  { i: "denken", en: "to think", aux: "h", prt: "dachte", pp: "gedacht", k2: "dächte" },
  { i: "nehmen", en: "to take", aux: "h", pv: "nimm", prt: "nahm", pp: "genommen", k2: "nähme" },
  { i: "tun", en: "to do", aux: "h", pres: "tue tust tut tun tut tun", prt: "tat", pp: "getan", k2: "täte" },
  { i: "dürfen", en: "may, to be allowed to", aux: "h", pres: "darf darfst darf dürfen dürft dürfen", prt: "durfte", pp: "gedurft", k2: "dürfte", k2only: true, noImp: true },
  { i: "glauben", en: "to believe", aux: "h" },
  { i: "halten", en: "to hold; to stop", aux: "h", pv: "hält", prt: "hielt", pp: "gehalten", k2: "hielte" },
  { i: "mögen", en: "to like", aux: "h", pres: "mag magst mag mögen mögt mögen", prt: "mochte", pp: "gemocht", k2: "möchte", k2only: true, noImp: true },
  { i: "zeigen", en: "to show", aux: "h" },
  { i: "sprechen", en: "to speak", aux: "h", pv: "sprich", prt: "sprach", pp: "gesprochen" },
  { i: "bringen", en: "to bring", aux: "h", prt: "brachte", pp: "gebracht", k2: "brächte" },
  { i: "leben", en: "to live", aux: "h" },
  { i: "fahren", en: "to drive, go (by vehicle)", aux: "sh", pv: "fähr", prt: "fuhr", pp: "gefahren", k2: "führe" },
  { i: "fragen", en: "to ask", aux: "h" },
  { i: "kennen", en: "to know (a person, place)", aux: "h", prt: "kannte", pp: "gekannt" },
  { i: "spielen", en: "to play", aux: "h" },
  { i: "arbeiten", en: "to work", aux: "h" },
  { i: "brauchen", en: "to need", aux: "h", k2: "bräuchte|brauchte" },
  { i: "lernen", en: "to learn", aux: "h" },
  { i: "verstehen", en: "to understand", aux: "h", prt: "verstand", pp: "verstanden", k2: "verstünde|verstände" },
  { i: "bekommen", en: "to get, receive", aux: "h", prt: "bekam", pp: "bekommen", k2: "bekäme" },
  { i: "beginnen", en: "to begin", aux: "h", prt: "begann", pp: "begonnen" },
  { i: "schreiben", en: "to write", aux: "h", prt: "schrieb", pp: "geschrieben" },
  { i: "laufen", en: "to run, walk", aux: "s", pv: "läuf", prt: "lief", pp: "gelaufen" },
  { i: "erzählen", en: "to tell (a story)", aux: "h" },
  { i: "versuchen", en: "to try", aux: "h" },
  { i: "erklären", en: "to explain", aux: "h" },
  { i: "sitzen", en: "to sit", aux: "h", prt: "saß", pp: "gesessen", k2: "säße" },
  { i: "ziehen", en: "to pull; to move", aux: "h", prt: "zog", pp: "gezogen" },
  { i: "fallen", en: "to fall", aux: "s", pv: "fäll", prt: "fiel", pp: "gefallen" },
  { i: "gehören", en: "to belong (to)", aux: "h" },
  { i: "treffen", en: "to meet; to hit", aux: "h", pv: "triff", prt: "traf", pp: "getroffen" },
  { i: "suchen", en: "to look for", aux: "h" },
  { i: "tragen", en: "to carry; to wear", aux: "h", pv: "träg", prt: "trug", pp: "getragen" },
  { i: "lesen", en: "to read", aux: "h", pv: "lies", prt: "las", pp: "gelesen" },
  { i: "verlieren", en: "to lose", aux: "h", prt: "verlor", pp: "verloren" },
  { i: "helfen", en: "to help", aux: "h", pv: "hilf", prt: "half", pp: "geholfen" },
  { i: "essen", en: "to eat", aux: "h", pv: "iss", prt: "aß", pp: "gegessen" },
  { i: "trinken", en: "to drink", aux: "h", prt: "trank", pp: "getrunken" },
  { i: "schlafen", en: "to sleep", aux: "h", pv: "schläf", prt: "schlief", pp: "geschlafen" },
  { i: "hören", en: "to hear, listen", aux: "h" },
  { i: "kaufen", en: "to buy", aux: "h" },
  { i: "wohnen", en: "to live (reside)", aux: "h" },
  { i: "warten", en: "to wait", aux: "h" },
  { i: "anfangen", en: "to start", aux: "h", sep: "an", base: "fangen" },
  { i: "aufstehen", en: "to get up", aux: "s", sep: "auf", base: "stehen" },
  { i: "ankommen", en: "to arrive", aux: "s", sep: "an", base: "kommen" },
  { i: "anrufen", en: "to call (phone)", aux: "h", sep: "an", base: "rufen" },
  { i: "einkaufen", en: "to go shopping", aux: "h", sep: "ein", base: "kaufen" },
  { i: "einladen", en: "to invite", aux: "h", sep: "ein", base: "laden" },
  { i: "aussehen", en: "to look (appear)", aux: "h", sep: "aus", base: "sehen" },
  { i: "fernsehen", en: "to watch TV", aux: "h", sep: "fern", base: "sehen" },
  { i: "mitbringen", en: "to bring along", aux: "h", sep: "mit", base: "bringen" },
  { i: "vorstellen", en: "to introduce; (sich) imagine", aux: "h", sep: "vor", base: "stellen" },
  { i: "aufmachen", en: "to open", aux: "h", sep: "auf", base: "machen" },
  { i: "zurückkommen", en: "to come back", aux: "s", sep: "zurück", base: "kommen" },
  { i: "kennenlernen", en: "to get to know, meet", aux: "h", sep: "kennen", base: "lernen" },
  { i: "umziehen", en: "to move (house)", aux: "s", sep: "um", base: "ziehen" },
  { i: "öffnen", en: "to open", aux: "h" },
  { i: "vergessen", en: "to forget", aux: "h", pv: "vergiss", prt: "vergaß", pp: "vergessen" },
  { i: "bezahlen", en: "to pay", aux: "h" },
  { i: "verkaufen", en: "to sell", aux: "h" },
  { i: "studieren", en: "to study (at university)", aux: "h" },
  { i: "reden", en: "to talk", aux: "h" },
  { i: "fühlen", en: "to feel", aux: "h" },
  { i: "schließen", en: "to close", aux: "h", prt: "schloss", pp: "geschlossen" },
  { i: "gewinnen", en: "to win", aux: "h", prt: "gewann", pp: "gewonnen" },
  { i: "rufen", en: "to call, shout", aux: "h", prt: "rief", pp: "gerufen" },
  { i: "stellen", en: "to put (upright)", aux: "h" },
  { i: "legen", en: "to put (flat), lay", aux: "h" },
  { i: "setzen", en: "to set, put", aux: "h" },
  { i: "kochen", en: "to cook", aux: "h" },
  { i: "lachen", en: "to laugh", aux: "h" },
  { i: "reisen", en: "to travel", aux: "s" },
  { i: "passieren", en: "to happen", aux: "s" },
  { i: "fliegen", en: "to fly", aux: "s", prt: "flog", pp: "geflogen" },
  { i: "schwimmen", en: "to swim", aux: "sh", prt: "schwamm", pp: "geschwommen" },
  { i: "sterben", en: "to die", aux: "s", pv: "stirb", prt: "starb", pp: "gestorben" },
  { i: "werfen", en: "to throw", aux: "h", pv: "wirf", prt: "warf", pp: "geworfen" },
  { i: "waschen", en: "to wash", aux: "h", pv: "wäsch", prt: "wusch", pp: "gewaschen" },
  { i: "singen", en: "to sing", aux: "h", prt: "sang", pp: "gesungen" },
  { i: "steigen", en: "to climb, rise", aux: "s", prt: "stieg", pp: "gestiegen" },
  { i: "empfehlen", en: "to recommend", aux: "h", pv: "empfiehl", prt: "empfahl", pp: "empfohlen" },
  { i: "bieten", en: "to offer", aux: "h", prt: "bot", pp: "geboten" },
  { i: "schneiden", en: "to cut", aux: "h", prt: "schnitt", pp: "geschnitten" },
  { i: "rennen", en: "to run, race", aux: "s", prt: "rannte", pp: "gerannt" },
  { i: "wachsen", en: "to grow", aux: "s", pv: "wächs", prt: "wuchs", pp: "gewachsen" },
  { i: "bitten", en: "to ask (for), request", aux: "h", prt: "bat", pp: "gebeten" },
  { i: "entscheiden", en: "to decide", aux: "h", prt: "entschied", pp: "entschieden" },
  { i: "vergleichen", en: "to compare", aux: "h", prt: "verglich", pp: "verglichen" },
  { i: "beschreiben", en: "to describe", aux: "h", prt: "beschrieb", pp: "beschrieben" },
  { i: "erreichen", en: "to reach", aux: "h" },
  { i: "bedeuten", en: "to mean", aux: "h" },
  { i: "benutzen", en: "to use", aux: "h" },
  { i: "schicken", en: "to send", aux: "h" },
  { i: "wandern", en: "to hike", aux: "s" },
  { i: "ändern", en: "to change", aux: "h" },
  { i: "sammeln", en: "to collect", aux: "h" },
  { i: "sich freuen", en: "to be glad, look forward", aux: "h", refl: true, base: "freuen" },
  { i: "sich erinnern", en: "to remember", aux: "h", refl: true, base: "erinnern" },
  { i: "sich setzen", en: "to sit down", aux: "h", refl: true, base: "setzen" },
  { i: "sich fühlen", en: "to feel (well, ill…)", aux: "h", refl: true, base: "fühlen" },
  { i: "sich interessieren", en: "to be interested", aux: "h", refl: true, base: "interessieren" },
  { i: "sich anziehen", en: "to get dressed", aux: "h", refl: true, sep: "an", base: "ziehen" },
  { i: "fangen", en: "to catch", aux: "h", pv: "fäng", prt: "fing", pp: "gefangen", hidden: true },
  { i: "laden", en: "to load", aux: "h", pv: "läd", prt: "lud", pp: "geladen", hidden: true },
];
const DEF = Object.fromEntries(D.map(d => [d.i, d]));
const defOf = inf => DEF[inf] || { i: inf };

// ───────── building blocks
const elern = inf => /[^aeiouäöü]e[lr]n$/.test(inf) || /^(ändern|feiern)$/.test(inf);
const stemOf = inf => inf === "tun" ? "tu" : elern(inf) ? inf.slice(0, -1) : inf.slice(0, -2);
const needE = s => /([td]|chn|[^aeiouäöülrhmn][mn])$/.test(s);
const sib = s => /(s|ß|x|z)$/.test(s);
const NO_GE = /^(be|emp|ent|er|ge|miss|ver|zer)/;
const alts = (s, f) => s.split("|").map(f).join("|");

function weakPP(inf) {
  const st = stemOf(inf), end = needE(st) ? "et" : "t";
  return (NO_GE.test(inf) && inf !== "geben" || /ieren$/.test(inf) ? "" : "ge") + st + end;
}
function prtForms(prt, st) {
  return [0, 1, 2, 3, 4, 5].map(p => alts(prt, x => {
    if (/e$/.test(x)) return [x, x + "st", x, x + "n", x + "t", x + "n"][p];
    const td = /[td]$/.test(x), s = sib(x) || /sch$/.test(x);
    return [x, x + (td || s ? "est" : "st"), x, x + "en", x + (td ? "et" : "t"), x + "en"][p];
  }));
}
function k2Forms(k2) {
  return [0, 1, 2, 3, 4, 5].map(p => alts(k2, x => {
    if (/te$/.test(x) || x === "würde") return [x, x + "st", x, x + "n", x + "t", x + "n"][p];
    const b = x.slice(0, -1); // käm
    if (/[tdsßxz]$/.test(b)) return [x, x + "st", x, x + "n", x + "t", x + "n"][p]; // fändest, säßest
    return [x, `${b}st|${x}st`, x, x + "n", `${b}t|${x}t`, x + "n"][p];
  }).split("|").filter((v, i, a) => a.indexOf(v) === i).join("|"));
}

// Finite forms of a plain verb (no separable prefix, no reflexive pronoun).
function raw(v) {
  const inf = v.i, st = stemOf(inf), el = elern(inf), e = needE(st);
  const r = {};
  if (v.pres) r.pres = v.pres.split(" ");
  else {
    const ich = el ? (inf.endsWith("eln") ? inf.slice(0, -3) + "le" : `${st}e|${inf.slice(0, -3)}re`) : st + "e";
    let du, er;
    if (v.pv) { du = v.pv + (sib(v.pv) ? "t" : "st"); er = /t$/.test(v.pv) ? v.pv : v.pv + "t"; }
    else { du = st + (e ? "est" : sib(st) ? "t" : "st"); er = st + (e ? "et" : "t"); }
    r.pres = [ich, du, er, inf, st + (e ? "et" : "t"), inf];
  }
  r.prt = prtForms(v.prt || st + (e ? "ete" : "te"), st);
  r.pp = [v.pp || weakPP(inf)];
  if (v.k2) r.k2syn = k2Forms(v.k2);
  r.k1 = v.k1 ? v.k1.split(" ").map(x => x.replace("(e)", "") + (x.includes("(e)") ? "|" + x.replace("(e)", "e") : "")) : [null, null, el ? r.pres[0].split("|")[0] : st + "e", null, null, null];
  if (!v.noImp) {
    let du = v.imp;
    if (!du) {
      const iChange = v.pv && !/[äöü]/.test(v.pv) && v.pv !== st;
      if (iChange) du = v.pv;
      else if (el) du = r.pres[0];
      else if (e) du = st + "e";
      else du = `${st}|${st}e`;
    }
    const sieForm = v.impSie || inf;
    r.imp = [null, du, null, sieForm, v.impIhr || r.pres[4], sieForm];
  }
  return r;
}

function rawOf(inf) {
  const v = defOf(inf);
  if (v.base) return raw(defOf(v.base));
  return raw(v);
}

const AUXF = {};
const auxForms = () => AUXF.h ? AUXF : Object.assign(AUXF, {
  h: { pres: raw(DEF.haben).pres, prt: raw(DEF.haben).prt, k2aux: k2Forms("hätte"), inf: "haben" },
  s: { pres: raw(DEF.sein).pres, prt: raw(DEF.sein).prt, k2aux: k2Forms("wäre"), inf: "sein" },
});
const WERDEN = ["werde", "wirst", "wird", "werden", "werdet", "werden"];
const WUERDE = ["würde", "würdest", "würde", "würden", "würdet", "würden"];

const words = (...p) => p.filter(Boolean).join(" ");
const cell = (finite, ...rest) => finite.split("|").map(f => words(f, ...rest));

const cache = new Map();
export function conjugate(inf) {
  if (cache.has(inf)) return cache.get(inf);
  const v = defOf(inf);
  const r = rawOf(inf);
  const sep = v.sep || "", refl = !!v.refl;
  const fullInf = v.base ? sep + v.base : inf;
  const pp = sep + r.pp[0];
  const aux = v.aux || "h";
  const auxes = aux.split("");
  const R = p => (refl ? REFL[p] : "");
  const out = {};
  const mk = list => ({ a: list, d: list.join(" / ") });

  // simple tenses
  for (const t of ["pres", "prt", "k1"]) {
    out[t] = r[t].map((f, p) => f == null ? null : mk(cell(f, R(p), sep)));
  }
  // Konjunktiv II: one-word form and/or würde + infinitive
  out.k2 = PERSONS.map((_, p) => {
    const wuerde = words(WUERDE[p], R(p), fullInf);
    const syn = r.k2syn ? cell(r.k2syn[p], R(p), sep) : [];
    if (v.k2only) return mk(syn);
    const bv = v.base ? defOf(v.base) : v;
    const prtWeak = !bv.prt && !bv.pres ? cell(r.prt[p], R(p), sep) : []; // weak Konj. II = Präteritum (accepted, not shown)
    return { a: [...syn, wuerde, ...prtWeak], d: syn.length ? `${syn[0]} / ${wuerde}` : wuerde };
  });
  // compound tenses
  const comp = (tenseKey, p) => auxes.map(a => cell(auxForms()[a][tenseKey][p], R(p), pp)).flat();
  out.perf = PERSONS.map((_, p) => mk(comp("pres", p)));
  out.plq = PERSONS.map((_, p) => mk(comp("prt", p)));
  out.k2p = PERSONS.map((_, p) => mk(comp("k2aux", p)));
  out.fut1 = PERSONS.map((_, p) => mk([words(WERDEN[p], R(p), fullInf)]));
  out.fut2 = PERSONS.map((_, p) => mk(auxes.map(a => words(WERDEN[p], R(p), pp, auxForms()[a].inf))));
  // imperative: du / wir / ihr / Sie
  out.imp = r.imp ? r.imp.map((f, p) => {
    if (f == null) return null;
    const pron = p === 3 ? "wir" : p === 5 ? "Sie" : "";
    const rp = refl ? { 1: "dich", 3: "uns", 4: "euch", 5: "sich" }[p] : "";
    return mk(cell(f, pron, rp, sep));
  }) : null;
  out.pp = [mk([pp])];
  out.aux = aux;
  cache.set(inf, out);
  return out;
}

// Which cells differ from what the regular (weak) pattern would give – for highlighting irregular forms.
const regCache = new Map();
const plainBase = inf => { const v = defOf(inf); return v.base || inf; };
export function regularGuess(inf) { // the "wrong regular" forms – good multiple-choice distractors
  const v = defOf(inf), b = plainBase(inf);
  const r = raw({ i: b });
  const sep = v.sep || "";
  const refl = !!v.refl;
  const out = {};
  for (const t of ["pres", "prt"]) out[t] = r[t].map((f, p) => f && cell(f, refl ? REFL[p] : "", sep)[0]);
  const pp = sep + r.pp[0];
  out.pp = [pp];
  out.perf = PERSONS.map((_, p) => words(auxForms()[v.aux === "s" ? "h" : "s"].pres[p], refl ? REFL[p] : "", conjugate(inf).pp[0].a[0])); // wrong auxiliary
  out.perfPP = PERSONS.map((_, p) => words(auxForms()[(v.aux || "h")[0]].pres[p], refl ? REFL[p] : "", pp)); // weak participle
  return out;
}
export function irregularCells(inf) {
  if (regCache.has(inf)) return regCache.get(inf);
  const v = defOf(inf);
  const mine = rawOf(inf), reg = raw({ i: plainBase(inf) });
  const ppIrr = mine.pp[0] !== reg.pp[0];
  const res = {};
  for (const t of TENSES) {
    if (["perf", "plq", "k2p", "fut2"].includes(t.id)) { res[t.id] = PERSONS.map(() => ppIrr); continue; }
    if (t.id === "pp") { res.pp = [ppIrr]; continue; }
    if (t.id === "fut1") { res.fut1 = PERSONS.map(() => false); continue; }
    if (t.id === "k2") { res.k2 = PERSONS.map(() => !!mine.k2syn); continue; }
    const a = mine[t.id], b = reg[t.id];
    res[t.id] = a ? a.map((s, p) => s != null && (!b || s !== b[p])) : null;
  }
  regCache.set(inf, res);
  return res;
}

export const VERBS = D.filter(d => !d.hidden).map((d, rank) => ({ inf: d.i, en: d.en, rank }));
export const VERB = Object.fromEntries(VERBS.map(v => [v.inf, v]));
const MODALS = ["können", "müssen", "sollen", "wollen", "dürfen", "mögen"];
export function verbKind(inf) {
  const v = defOf(inf), b = defOf(plainBase(inf));
  const irr = irregularCells(inf);
  const irrTenses = TENSES.filter(t => !t.compound && !["k2", "fut1", "fut2"].includes(t.id) && irr[t.id] && irr[t.id].some(Boolean)).map(t => t.id);
  const type = MODALS.includes(inf) ? "modal" : ["sein", "haben", "werden", "wissen", "tun"].includes(inf) ? "irregular"
    : !b.prt ? "weak" : /te$/.test(b.prt) ? "mixed" : "strong";
  return { irregular: type !== "weak", type, separable: !!v.sep, reflexive: !!v.refl, aux: v.aux || "h", irrTenses };
}
export function personLabel(tense, p) {
  if (TENSE[tense].single) return "";
  return tense === "imp" ? IMP_PERSONS[p] : PERSONS[p];
}
export function personsFor(tense, inf) {
  const c = conjugate(inf)[tense];
  if (!c) return [];
  return c.map((f, p) => (f ? p : -1)).filter(p => p >= 0);
}
export const AUX_NAME = { h: "haben", s: "sein", sh: "sein (also haben)", hs: "haben (also sein)" };
