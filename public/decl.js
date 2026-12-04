// Declension builder: article word + adjective + noun in the four cases.
export const CASES = [
  { k: "nom", lab: "Nominativ", q: "wer? was?", ex: "___ ist hier." },
  { k: "akk", lab: "Akkusativ", q: "wen? was?", ex: "Ich sehe ___." },
  { k: "dat", lab: "Dativ", q: "wem?", ex: "Wir sprechen von ___." },
  { k: "gen", lab: "Genitiv", q: "wessen?", ex: "Das ist die Farbe ___." },
];
export const GENDERS = [
  { k: "m", lab: "masculine" }, { k: "f", lab: "feminine" }, { k: "n", lab: "neuter" }, { k: "pl", lab: "plural" },
];
const ORDER = { m: 0, f: 1, n: 2, pl: 3 };
const CI = { nom: 0, akk: 1, dat: 2, gen: 3 };

// [nom, akk, dat, gen] × [m, f, n, pl]
const DER = [["der", "die", "das", "die"], ["den", "die", "das", "die"], ["dem", "der", "dem", "den"], ["des", "der", "des", "der"]];
const DIES = [["er", "e", "es", "e"], ["en", "e", "es", "e"], ["em", "er", "em", "en"], ["es", "er", "es", "er"]];
const EIN = [["", "e", "", "e"], ["en", "e", "", "e"], ["em", "er", "em", "en"], ["es", "er", "es", "er"]];
const WEAK = [["e", "e", "e", "en"], ["en", "e", "e", "en"], ["en", "en", "en", "en"], ["en", "en", "en", "en"]];
const MIXED = [["er", "e", "es", "en"], ["en", "e", "es", "en"], ["en", "en", "en", "en"], ["en", "en", "en", "en"]];
const STRONG = [["er", "e", "es", "e"], ["en", "e", "es", "e"], ["em", "er", "em", "en"], ["en", "er", "en", "er"]];

export const DETS = [
  { k: "der", lab: "der/die/das", art: (c, g) => DER[c][g], adj: WEAK, type: "weak" },
  { k: "dies", lab: "dieser", art: (c, g) => "dies" + DIES[c][g], adj: WEAK, type: "weak" },
  { k: "ein", lab: "ein", art: (c, g) => "ein" + EIN[c][g], adj: MIXED, type: "mixed", noPlural: true },
  { k: "kein", lab: "kein", art: (c, g) => "kein" + EIN[c][g], adj: MIXED, type: "mixed" },
  { k: "mein", lab: "mein", art: (c, g) => "mein" + EIN[c][g], adj: MIXED, type: "mixed" },
  { k: "zero", lab: "(no article)", art: () => "", adj: STRONG, type: "strong" },
];

// noun: [singular, genitive singular (alternatives with |), plural]
export const NOUNS = {
  m: [["Tisch", "Tisches|Tischs", "Tische"], ["Wagen", "Wagens", "Wagen"], ["Hund", "Hundes|Hunds", "Hunde"], ["Film", "Films|Filmes", "Filme"],
    ["Stuhl", "Stuhls|Stuhles", "Stühle"], ["Garten", "Gartens", "Gärten"], ["Computer", "Computers", "Computer"], ["Freund", "Freundes|Freunds", "Freunde"], ["Koffer", "Koffers", "Koffer"]],
  f: [["Lampe", "Lampe", "Lampen"], ["Tasche", "Tasche", "Taschen"], ["Stadt", "Stadt", "Städte"], ["Wohnung", "Wohnung", "Wohnungen"],
    ["Katze", "Katze", "Katzen"], ["Blume", "Blume", "Blumen"], ["Jacke", "Jacke", "Jacken"], ["Freundin", "Freundin", "Freundinnen"]],
  n: [["Haus", "Hauses", "Häuser"], ["Buch", "Buches|Buchs", "Bücher"], ["Auto", "Autos", "Autos"], ["Kind", "Kindes|Kinds", "Kinder"],
    ["Fenster", "Fensters", "Fenster"], ["Zimmer", "Zimmers", "Zimmer"], ["Bild", "Bildes|Bilds", "Bilder"], ["Fahrrad", "Fahrrads|Fahrrades", "Fahrräder"]],
};
export const ADJS = ["neu", "alt", "groß", "klein", "schön", "rot", "billig", "modern", "ruhig", "gut"];
const pick = a => a[Math.random() * a.length | 0];

// nouns usable in the plural: pick from any gender
const nounForms = (noun, c, g) => {
  if (g === 3) {
    const pl = noun[2];
    return c === 2 && !/[ns]$/.test(pl) ? pl + "n" : pl; // dative plural -n
  }
  return c === 3 ? noun[1] : noun[0];
};

export function decline(det, gk, ck, adj, noun) {
  const D = DETS.find(d => d.k === det);
  const g = ORDER[gk], c = CI[ck];
  if (!D || (D.noPlural && g === 3)) return null;
  const art = D.art(c, g);
  const end = D.adj[c][g];
  const nf = nounForms(noun, c, g);
  const answers = nf.split("|").map(n => [art, adj + end, n].filter(Boolean).join(" "));
  return { a: answers, d: answers[0], art, end };
}

export function randomNoun(gk) {
  if (gk === "pl") return pick([...NOUNS.m, ...NOUNS.f, ...NOUNS.n].filter(n => n[2] !== n[0] || Math.random() < .3));
  return pick(NOUNS[gk]);
}
export const genderOfNoun = noun => (NOUNS.m.includes(noun) ? "m" : NOUNS.f.includes(noun) ? "f" : "n");
export const ARTICLE = { m: "der", f: "die", n: "das" };
