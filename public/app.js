import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, getRedirectResult, signOut }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, getDocs, collection } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import * as V from "./verbs.js";
import { TOPICS, TOPIC, CATEGORIES } from "./grammar.js";
import * as DC from "./decl.js";
import { WORDS, WORD, BANDS, acceptedEn, acceptedDe } from "./words.js";
import * as S from "./store.js";
import { SENTENCES, SENT, LEVELS, LEVEL } from "./sentences.js";

// ───────── helpers
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2600); }

const LV_NAMES = ["New", "Learning", "Growing", "Known", "Mastered"];
const legend = () => `<div class="legend">${LV_NAMES.map((n, i) => `<span><i class="dot lv${i}"></i>${n}</span>`).join("")}</div>`;
function stackBar(c, cls = "") {
  const tot = c.reduce((a, b) => a + b, 0) || 1;
  return `<div class="bar ${cls}">${[4, 3, 2, 1].map(i => c[i] ? `<span class="lv${i}" style="width:${c[i] / tot * 100}%"></span>` : "").join("")}</div>`;
}
const countLevels = ids => { const c = [0, 0, 0, 0, 0]; for (const id of ids) c[S.level(id)]++; return c; };
const knownPct = c => pct(c[3] + c[4], c.reduce((a, b) => a + b, 0));

// ───────── item ids
const vid = (inf, t, p) => `v:${inf}:${t}:${p}`;
function verbIds(infs, tenses) {
  const out = [];
  for (const t of tenses) for (const inf of infs) for (const p of V.personsFor(t, inf)) out.push(vid(inf, t, p));
  return out;
}
const ALL_TENSES = V.TENSES.map(t => t.id);
const ALL_VERBS = V.VERBS.map(v => v.inf);
const declIds = () => {
  const out = [];
  for (const d of DC.DETS) for (const c of DC.CASES) for (const g of DC.GENDERS) if (!(d.noPlural && g.k === "pl")) out.push(`d:${d.k}:${g.k}:${c.k}`);
  return out;
};
const wordIds = (dir, [a, b] = [0, 500]) => WORDS.slice(a, b).map(w => (dir === "en-de" ? "x" : "w") + w.id.slice(1));
const wordOf = id => WORD["w" + id.slice(1)];
const sentIds = (dir, level = 0) => SENTENCES.filter(s => !level || s.level === level).map(s => (dir === "en-de" ? "t:" : "s:") + s.id);
const isSent = item => item.kind === "s" || item.kind === "t";

function itemFromId(id) {
  const kind = id[0];
  if (kind === "v") {
    const [, inf, t, p] = id.split(":");
    const conj = V.VERB[inf] && V.conjugate(inf)[t];
    const f = conj && conj[+p];
    return f ? { id, kind, inf, t, p: +p, a: f.a, d: f.d } : null;
  }
  if (kind === "g") {
    const [, topic] = id.split(":");
    const t = TOPIC[topic]; const it = t && t.items.find(x => x.id === id);
    return it ? { id, kind, topic, q: it.q, a: it.a, d: it.a.join(" / "), x: it.x } : null;
  }
  if (kind === "d") {
    const [, det, g, c] = id.split(":");
    const adj = pick(DC.ADJS), noun = DC.randomNoun(g);
    const r = DC.decline(det, g, c, adj, noun);
    return r ? { id, kind, det, g, c, adj, noun, a: r.a, d: r.d, x: declHint(det, g, c) } : null;
  }
  if (kind === "s" || kind === "t") {
    const s = SENT[id.slice(2)];
    if (!s) return null;
    return kind === "s" ? { id, kind, s, a: s.en, d: s.en[0] } : { id, kind, s, a: s.de, d: s.de[0] };
  }
  if (kind === "w" || kind === "x") {
    const w = wordOf(id);
    if (!w) return null;
    return kind === "w"
      ? { id, kind, w, a: acceptedEn(w), d: w.en }
      : { id, kind, w, a: acceptedDe(w, S.settings().needArticle), d: w.de };
  }
  return null;
}
function declHint(det, g, c) {
  const D = DC.DETS.find(d => d.k === det);
  const what = { weak: "weak endings (-e / -en): the article already shows the case", mixed: "mixed endings: where ein has no ending, the adjective shows the gender (-er/-es)", strong: "strong endings: no article, so the adjective carries the case ending" }[D.type];
  return `${DC.CASES.find(x => x.k === c).lab}, ${DC.GENDERS.find(x => x.k === g).lab} – ${what}.`;
}

// ───────── answer checking
const norm = s => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[„“”"]/g, "").replace(/[.!?¡¿,;:]+$/g, "").replace(/\s+/g, " ").trim();
const plain = s => s.replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ]/g, "");
const translit = s => s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
function check(input, accepted) {
  const x = norm(input);
  const vars = [x, x.replace(/^dass /, ""), x.replace(/^(ich|du|er|sie|es|wir|ihr|man|er\/sie\/es) /, ""), x.replace(/^dass (ich|du|er|sie|es|wir|ihr|man) /, "")];
  const acc = accepted.map(norm);
  if (acc.some(a => vars.includes(a))) return "ok";
  const tv = vars.map(translit);
  if (acc.some(a => tv.includes(translit(a)))) return "ok"; // ae/oe/ue/ss are correct spellings too
  const pv = vars.map(plain);
  if (acc.some(a => pv.includes(plain(a)))) return "accent";
  return "no";
}
const normEn = s => norm(s).replace(/\([^)]*\)/g, "").replace(/^(to|the|a|an) /, "").replace(/\s+/g, " ").trim();
function checkEn(input, accepted) {
  const acc = accepted.map(normEn);
  const tries = [input, ...input.split(/[,;/]/)].map(normEn).filter(Boolean);
  return tries.some(t => acc.includes(t)) ? "ok" : "no";
}
const checkItem = (item, val) => (isSent(item) ? checkSent(val, item.a, item.kind === "s").r : item.kind === "w" ? checkEn(val, item.a) : check(val, item.a));

// ───────── whole-sentence checking: exact match after normalising, otherwise "close"/"no" and the learner decides
const CONTR = { "i'm": "i am", "you're": "you are", "he's": "he is", "she's": "she is", "it's": "it is", "that's": "that is", "there's": "there is",
  "what's": "what is", "where's": "where is", "who's": "who is", "here's": "here is", "we're": "we are", "they're": "they are", "i've": "i have", "you've": "you have",
  "we've": "we have", "they've": "they have", "i'd": "i would", "you'd": "you would", "he'd": "he would", "she'd": "she would", "we'd": "we would", "they'd": "they would",
  "i'll": "i will", "you'll": "you will", "he'll": "he will", "she'll": "she will", "it'll": "it will", "we'll": "we will", "they'll": "they will",
  "don't": "do not", "doesn't": "does not", "didn't": "did not", "isn't": "is not", "aren't": "are not", "wasn't": "was not", "weren't": "were not",
  "haven't": "have not", "hasn't": "has not", "hadn't": "had not", "won't": "will not", "can't": "can not", "cannot": "can not", "couldn't": "could not",
  "shouldn't": "should not", "wouldn't": "would not", "mustn't": "must not", "let's": "let us", "weather's": "weather is", "mum": "mother", "mom": "mother",
  im: "i am", ive: "i have", youre: "you are", theyre: "they are", thats: "that is", whats: "what is", dont: "do not", doesnt: "does not",
  didnt: "did not", isnt: "is not", arent: "are not", wasnt: "was not", werent: "were not", havent: "have not", hasnt: "has not", cant: "can not",
  couldnt: "could not", shouldnt: "should not", wouldnt: "would not", wont: "will not" };
const sentNorm = (s, en) => {
  const x = norm(s).replace(/[.,!?;:…()]/g, " ").replace(/\s+/g, " ").trim();
  return en ? x.split(" ").map(w => CONTR[w] || w).join(" ").replace(/'/g, "") : x.replace(/-/g, " ").replace(/\s+/g, " ");
};
function editSim(a, b) { // word-level similarity 0..1
  const A = a.split(" "), B = b.split(" ");
  const d = Array.from({ length: A.length + 1 }, (_, i) => [i, ...Array(B.length).fill(0)]);
  for (let j = 1; j <= B.length; j++) d[0][j] = j;
  for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
  return 1 - d[A.length][B.length] / Math.max(A.length, B.length);
}
function checkSent(input, accepted, en) {
  const x = sentNorm(input, en), acc = accepted.map(a => sentNorm(a, en));
  if (acc.includes(x)) return { r: "ok", best: accepted[acc.indexOf(x)] };
  if (!en && acc.some(a => translit(a) === translit(x))) return { r: "ok", best: accepted[acc.findIndex(a => translit(a) === translit(x))] }; // ae/oe/ue/ss are fine
  if (!en && acc.some(a => plain(a) === plain(x))) return { r: "accent", best: accepted[acc.findIndex(a => plain(a) === plain(x))] };
  const sims = acc.map(a => editSim(plain(x), plain(a)));
  const i = sims.indexOf(Math.max(...sims));
  return { r: sims[i] >= 0.75 ? "close" : "no", best: accepted[i] };
}
// the model answer with the words the learner missed highlighted
function diffHtml(given, target, en) {
  const toks = w => plain(sentNorm(w, en)).split(" ").filter(Boolean);
  const g = toks(given), words = target.split(/\s+/), t = [], owner = [];
  words.forEach((w, i) => toks(w).forEach(x => { t.push(x); owner.push(i); }));
  const L = Array.from({ length: g.length + 1 }, () => Array(t.length + 1).fill(0));
  for (let i = g.length - 1; i >= 0; i--) for (let j = t.length - 1; j >= 0; j--) L[i][j] = g[i] === t[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const hit = new Set();
  for (let i = 0, j = 0; i < g.length && j < t.length;) { if (g[i] === t[j]) { hit.add(j); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  const missed = new Set(owner.filter((o, j) => !hit.has(j)));
  return words.map((w, i) => (missed.has(i) ? `<mark class="miss">${esc(w)}</mark>` : esc(w))).join(" ");
}
function sentFeedback(item, r, val) {
  const { best } = checkSent(val, item.a, item.kind === "s");
  const others = item.a.filter(a => a !== best).slice(0, 2);
  const title = r === "accent" ? "Almost – watch the umlauts" : r === "close" ? "Very close" : "Compare with the model answer";
  return `<div class="fb ${r === "no" ? "no" : "acc"}"><h3>${title}</h3><div class="right">${diffHtml(val, best, item.kind === "s")}</div>
    ${others.length ? `<div class="x">Also right: ${others.map(esc).join(" · ")}</div>` : ""}
    <div class="x">Same meaning as yours? Then count it as right.</div></div>`;
}


// ───────── sentence templates for "Sentences" mode (subject first, so the whole verb form fills the gap)
const SUBJ = ["ich", "du", "er", "wir", "ihr", "sie"];
const TPL = {
  pres: "Jeden Tag dasselbe: {s} ___. ({inf})",
  perf: "Und gestern Abend? Na ja, {s} ___. ({inf})",
  prt: "Es war ein kalter Morgen im Jahr 1890. {S} ___. ({inf})",
  plq: "Als ich endlich ankam, war es zu spät: {s} ___. ({inf})",
  fut1: "Mein Versprechen für nächstes Jahr: {s} ___. ({inf})",
  fut2: "Keine Sorge, bis morgen Abend ist alles fertig: {s} ___. ({inf})",
  k2: "Stell dir vor, wir hätten mehr Zeit: {s} ___. ({inf})",
  k2p: "Leider war keine Zeit. Aber mit mehr Zeit? Ganz klar: {s} ___. ({inf})",
  k1: "Laut Zeitung sagte der Sprecher, {s} ___. ({inf})",
  imp: "({s}) ___!",
};
const ALSO = { perf: ["prt"], prt: ["perf"], fut1: ["pres"] };

// ───────── multiple choice distractors
const RELATED = { pres: ["prt", "k1", "k2"], perf: ["plq", "k2p"], prt: ["pres", "k2", "perf"], plq: ["perf", "k2p"], fut1: ["k2", "pres"],
  fut2: ["k2p", "fut1"], k2: ["prt", "fut1"], k2p: ["plq", "perf"], k1: ["pres", "k2"], imp: ["pres"], pp: [] };
function distractors(item) {
  const right = new Set(item.a.map(norm));
  const pool = [];
  if (item.kind === "v") {
    const c = V.conjugate(item.inf);
    const reg = V.regularGuess(item.inf);
    if (item.t === "perf") { pool.push(reg.perf[item.p], reg.perfPP[item.p]); }
    if (reg[item.t] && reg[item.t][item.p]) pool.unshift(reg[item.t][item.p]);
    if (item.t === "pp") { pool.push(reg.pp[0]); const pp = item.a[0]; pool.push(/ge/.test(pp) ? pp.replace("ge", "") : "ge" + pp); }
    (c[item.t] || []).forEach((f, p) => f && p !== item.p && pool.push(f.a[0]));
    for (const t of RELATED[item.t] || []) { const f = c[t] && (c[t][item.p] || c[t].find(Boolean)); if (f) pool.push(f.a[0]); }
  } else if (item.kind === "g") {
    const t = TOPIC[item.topic];
    (t.opts || []).forEach(o => pool.push(o));
    shuffle(t.items).forEach(it => pool.push(it.a[0]));
  } else if (item.kind === "d") {
    for (const d of shuffle(DC.DETS.filter(d => d.k === item.det))) for (const c of shuffle(DC.CASES)) for (const g of [item.g]) {
      const r = DC.decline(d.k, g, c.k, item.adj, item.noun); if (r) pool.push(r.a[0]);
    }
    for (const g of shuffle(DC.GENDERS)) { const r = DC.decline(item.det, g.k, item.c, item.adj, item.noun); if (r) pool.push(r.a[0]); }
  } else if (item.kind === "w" || item.kind === "x") {
    const near = shuffle(WORDS.filter(w => w !== item.w && w.kind === item.w.kind && Math.abs(w.rank - item.w.rank) < 120));
    near.forEach(w => pool.push(item.kind === "w" ? w.en : w.de));
  } else if (isSent(item)) {
    const len = x => x.en[0].split(" ").length, L = len(item.s);
    const near = shuffle(SENTENCES.filter(x => x !== item.s && x.level === item.s.level)).sort((a, b) => Math.abs(len(a) - L) - Math.abs(len(b) - L)).slice(0, 8);
    shuffle(near).forEach(x => pool.push(item.kind === "s" ? x.en[0] : x.de[0]));
  }
  const out = [], seen = new Set(right);
  for (const x of pool) { if (!x) continue; const n = norm(x); if (!seen.has(n)) { seen.add(n); out.push(x); } if (out.length >= 3) break; }
  return out;
}

// ───────── Firebase
const fb = initializeApp(firebaseConfig);
const auth = getAuth(fb);
const db = getFirestore(fb);
let user = null;
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });
const standalone = window.navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
async function signIn() {
  try {
    if (standalone) await signInWithRedirect(auth, provider);
    else await signInWithPopup(auth, provider);
  } catch (e) {
    if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) await signInWithRedirect(auth, provider);
    else if (e && e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") toast("Sign-in failed: " + (e.code || "error"));
  }
}
getRedirectResult(auth).catch(e => toast("Sign-in failed: " + (e.code || "error")));
// Progress lives under users/{uid}/deChunks and deMeta, separate from the Italian app.
onAuthStateChanged(auth, async u => {
  user = u;
  if (u) {
    localStorage.setItem("grammatik-mode", "cloud");
    $(".welcome")?.remove();
    try {
      const snap = await getDocs(collection(db, "users", u.uid, "deChunks"));
      const chunks = {}; snap.forEach(d => (chunks[d.id] = d.data().items));
      const meta = await getDoc(doc(db, "users", u.uid, "deMeta", "main"));
      S.mergeRemote(chunks, meta.exists() ? meta.data() : null);
    } catch (e) {
      console.warn(e);
      if (e && e.code === "permission-denied") {
        toast(`${u.email} doesn't have access to this app.`);
        await signOut(auth);
        return;
      }
      toast("Sync failed – progress stays on this device.");
    }
    S.attachRemote({
      saveChunk: (c, items) => setDoc(doc(db, "users", u.uid, "deChunks", c), { items }),
      saveMeta: m => setDoc(doc(db, "users", u.uid, "deMeta", "main"), m),
    });
  } else {
    S.attachRemote(null);
    if (!localStorage.getItem("grammatik-mode")) showWelcome();
  }
  if (!sess) render();
});
function showWelcome() {
  if ($(".welcome")) return;
  const w = document.createElement("div");
  w.className = "welcome";
  w.innerHTML = `<img src="icon-512.png" alt=""><h1>Grammatik</h1>
    <p>German tenses, cases, declensions and the 500 most common words – with a tracker for what you know.</p>
    <div style="height:22px"></div>
    <button class="btn white" data-act="signin">Sign in with Google</button>
    <button class="link" data-act="local">Continue without an account</button>`;
  document.body.append(w);
}

// ───────── router
const routes = {
  "": viewHome, verbs: viewVerbs, verb: viewVerb, tense: viewTense, grammar: viewGrammar,
  topic: viewTopic, decl: viewDecl, words: viewWords, sentences: viewSentences, progress: viewProgress, struggling: viewStruggling,
};
const TAB_OF = { "": "home", verbs: "verbs", verb: "verbs", tense: "verbs", grammar: "grammar", topic: "grammar", decl: "grammar", words: "words", sentences: "words", progress: "progress", struggling: "progress" };
function render() {
  const [name, arg] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  const fn = routes[name] || viewHome;
  $("#view").innerHTML = fn(arg);
  const tab = TAB_OF[name] || "home";
  document.querySelectorAll(".tabbar a").forEach(a => a.classList.toggle("on", a.dataset.tab === tab));
  after[name]?.(arg);
}
const after = {};
window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
S.onChange(() => { if (!sess && !$(".sheet")) { const y = scrollY; render(); scrollTo(0, y); } });

// ───────── views
function nextLesson() {
  const top = ALL_VERBS.slice(0, 25);
  for (const t of V.LEARN_ORDER) {
    const c = countLevels(verbIds(top, [t]));
    if (knownPct(c) < 70) return { t, c };
  }
  return null;
}
function nextBand() {
  for (let i = 0; i < BANDS.length; i++) { const c = countLevels(wordIds("de-en", BANDS[i])); if (knownPct(c) < 70) return { i, c }; }
  return null;
}
const bandName = i => `${BANDS[i][0] + 1}–${BANDS[i][1]}`;
function nextTopic() {
  return TOPICS.find(t => knownPct(countLevels(t.items.map(i => i.id))) < 70);
}
function dueIds() { const now = Date.now(); return Object.keys(S.all()).filter(id => S.isDue(id, now) && itemFromIdCheap(id)).sort((a, b) => S.get(a).d - S.get(b).d); }
const itemFromIdCheap = id => !/^[vgdwxst]:/.test(id) ? false : id[0] === "w" || id[0] === "x" ? !!wordOf(id) : id[0] === "s" || id[0] === "t" ? !!SENT[id.slice(2)] : true;

function viewHome() {
  const done = S.log()[S.today()] || 0, goal = S.settings().goal;
  const due = dueIds().length;
  const nl = nextLesson(), nt = nextTopic(), nb = nextBand();
  const weak = Object.keys(S.all()).filter(S.struggling).length;
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return `
  <div class="top"><div><h1>${hello}!</h1><div class="sub">${user ? esc(user.displayName?.split(" ")[0] || "") + " · " : ""}${S.streak()} 🔥 day streak</div></div>
    <div class="ring" style="--p:${Math.min(100, pct(done, goal))};--ring:var(--plum-2);--ring-in:var(--card);background:conic-gradient(var(--plum-2) ${Math.min(100, pct(done, goal))}%, var(--lv0) 0)"><div style="font-size:13px">${done}/${goal}</div></div></div>

  <div class="heroes"><div class="card hero">
    <h2>${due ? `${due} to review` : "All caught up ✨"}</h2>
    <p>${due ? "Things you're about to forget – a quick review keeps them fresh." : "Nothing is due right now. Learn something new below."}</p>
    <div class="btn-row"><button class="btn white" data-act="review" ${due ? "" : "disabled"}>Review now</button></div>
  </div>

  ${nl ? `<div class="card hero mocha">
    <div class="pill" style="background:rgba(255,255,255,.2);color:#fff">Next lesson</div>
    <h2 style="margin-top:10px">${V.TENSE[nl.t].name}</h2>
    <p>Top 25 verbs · ${knownPct(nl.c)}% known</p>
    <div class="btn-row"><button class="btn white" data-act="learn" data-t="${nl.t}">Learn</button><a class="btn small" style="background:rgba(255,255,255,.18);color:#fff" href="#/tense/${nl.t}">Rules</a></div>
  </div>` : ""}

  ${nb ? `<div class="card hero mocha">
    <div class="pill" style="background:rgba(255,255,255,.2);color:#fff">Next words</div>
    <h2 style="margin-top:10px">Top words ${bandName(nb.i)}</h2>
    <p>${knownPct(nb.c)}% known</p>
    <div class="btn-row"><button class="btn white" data-act="learn-words" data-b="${nb.i}">Learn</button><a class="btn small" style="background:rgba(255,255,255,.18);color:#fff" href="#/words">Word list</a></div>
  </div>` : ""}</div>

  <div class="sec">Practise</div>
  <div class="grid2 tiles">
    <button class="card tile" data-act="custom"><div class="em">🎯</div><h3>Custom practice</h3><p>Pick tenses, verbs and mode</p></button>
    <button class="card tile" data-act="words-test"><div class="em">📝</div><h3>Words test</h3><p>Top 500 words</p></button>
    <a class="card tile" href="#/decl"><div class="em">🧩</div><h3>Declension</h3><p>einem neuen Wagen & co.</p></a>
    <button class="card tile" data-act="irregular"><div class="em">🌪️</div><h3>Strong verbs</h3><p>Only the irregular forms</p></button>
    <button class="card tile" data-act="sent-test"><div class="em">🗣️</div><h3>Sentences test</h3><p>Translate German ⇄ English</p></button>
    <a class="card tile" href="#/sentences"><div class="em">📖</div><h3>Sentence list</h3><p>240 sentences in 6 levels</p></a>
    <button class="card tile" data-act="level-check"><div class="em">📏</div><h3>Level check</h3><p>How many of the 500 do you know?</p></button>
    <button class="card tile" data-act="weak" ${weak ? "" : "disabled"}><div class="em">🩹</div><h3>Weak spots</h3><p>${weak} things to fix</p></button>
  </div>
  ${nt ? `<div class="sec">Suggested grammar</div>
  <a class="card tile row" href="#/topic/${nt.id}"><div class="grow"><h3 style="margin:0">${esc(nt.title)}</h3><p>${esc(nt.sub)}</p></div><span class="chev">›</span></a>` : ""}
  `;
}

let verbFilter = "all", verbQuery = "", verbsTab = "verbs";
const TYPE_LABEL = { weak: "weak", strong: "strong", mixed: "mixed", modal: "modal", irregular: "irregular" };
function viewVerbs() {
  if (verbsTab === "tenses") return viewTenses();
  const filters = [["all", "All"], ["strong", "Strong"], ["weak", "Weak"], ["mixed", "Mixed & irregular"], ["modal", "Modal"], ["sep", "Separable"], ["refl", "Reflexive"], ["sein", "Perfekt with sein"]];
  return `<div class="top"><div><h1>Verbs</h1><div class="sub">${ALL_VERBS.length} common verbs · tap one for every tense</div></div></div>
  <div class="seg"><button class="on">Verbs</button><button data-act="vtab" data-v="tenses">Tenses</button></div>
  <input class="search" id="vq" placeholder="Search a verb… (German or English)" value="${esc(verbQuery)}" autocomplete="off" autocapitalize="off">
  <div class="chips">${filters.map(([k, n]) => `<button class="chip ${verbFilter === k ? "on" : ""}" data-act="vfilter" data-v="${k}">${n}</button>`).join("")}</div>
  <div class="list" id="vlist">${verbRows()}</div>`;
}
function verbRows() {
  const q = plain(verbQuery.toLowerCase().trim());
  const rows = V.VERBS.filter(v => {
    const k = V.verbKind(v.inf);
    if (verbFilter === "strong" && k.type !== "strong") return false;
    if (verbFilter === "weak" && k.type !== "weak") return false;
    if (verbFilter === "mixed" && !["mixed", "irregular"].includes(k.type)) return false;
    if (verbFilter === "modal" && k.type !== "modal") return false;
    if (verbFilter === "sep" && !k.separable) return false;
    if (verbFilter === "refl" && !k.reflexive) return false;
    if (verbFilter === "sein" && !k.aux.includes("s")) return false;
    return !q || plain(v.inf).includes(q) || v.en.toLowerCase().includes(q);
  });
  if (!rows.length) return `<div class="empty">No verbs match.</div>`;
  return rows.map(v => {
    const k = V.verbKind(v.inf);
    const c = countLevels(verbIds([v.inf], ALL_TENSES));
    return `<a class="li" href="#/verb/${encodeURIComponent(v.inf)}"><span class="rank">${v.rank + 1}</span><div class="grow"><div class="t">${v.inf} ${k.type !== "weak" ? `<span class="pill irr">${TYPE_LABEL[k.type]}</span>` : ""}</div><div class="s">${esc(v.en)}</div></div><div class="mini">${stackBar(c, "thin")}</div><span class="chev">›</span></a>`;
  }).join("");
}
after.verbs = () => {
  const q = $("#vq"); if (!q) return;
  q.addEventListener("input", () => { verbQuery = q.value; $("#vlist").innerHTML = verbRows(); });
};

function viewTenses() {
  const moods = [...new Set(V.TENSES.map(t => t.mood))];
  return `<div class="top"><div><h1>Tenses</h1><div class="sub">Rules, endings and the irregulars of each tense</div></div></div>
  <div class="seg"><button data-act="vtab" data-v="verbs">Verbs</button><button class="on">Tenses</button></div>
  ${legend()}
  ${moods.map(m => `<div class="sec">${m}</div><div class="list">${V.TENSES.filter(t => t.mood === m).map(t => {
    const c = countLevels(verbIds(ALL_VERBS, [t.id]));
    return `<a class="li" href="#/tense/${t.id}"><div class="grow"><div class="t">${t.name}</div><div class="s">${c[3] + c[4]} of ${c.reduce((a, b) => a + b, 0)} forms known</div>${stackBar(c, "thin")}</div><span class="chev">›</span></a>`;
  }).join("")}</div>`).join("")}`;
}

function conjTable(inf, t, { hl = -1, dots = true, title = "" } = {}) {
  const c = V.conjugate(inf)[t];
  if (!c) return "";
  const irr = V.irregularCells(inf)[t] || [];
  const T = V.TENSE[t];
  return `<div class="conj"><div class="conj-head"><div><div class="mood">${T.mood}</div><h3>${title || T.name}</h3></div>
    <button class="btn ghost small" data-act="practise" data-inf="${esc(inf)}" data-t="${t}">Practise</button></div>
    <table>${c.map((f, p) => f ? `<tr class="${p === hl ? "hl" : ""}"><td class="p">${V.personLabel(t, p) || ""}</td><td class="f"><span class="${irr[p] ? "irrf" : ""}">${esc(f.d)}</span></td>${dots ? `<td class="m"><i class="dot lv${S.level(vid(inf, t, p))}"></i></td>` : ""}</tr>` : "").join("")}</table></div>`;
}

function viewVerb(inf) {
  const v = V.VERB[inf];
  if (!v) return `<a class="back" href="#/verbs">‹ Verbs</a><div class="empty">Verb not found.</div>`;
  const k = V.verbKind(inf);
  const c = countLevels(verbIds([inf], ALL_TENSES));
  const pill = s => `<span class="pill" style="background:rgba(255,255,255,.18);color:#fff">${s}</span>`;
  const pp = V.conjugate(inf).pp[0].d;
  return `<a class="back" href="#/verbs">‹ Verbs</a>
  <div class="card hero"><div class="row"><div class="grow"><h1 style="font-size:34px">${esc(inf)}</h1><p>${esc(v.en)}</p></div><div class="ring" style="--p:${knownPct(c)}"><div>${knownPct(c)}%</div></div></div>
    <div class="chips wrap" style="margin-top:12px">
      ${pill(TYPE_LABEL[k.type])}${pill("Perfekt: " + V.AUX_NAME[k.aux])}${k.separable ? pill("separable") : ""}${k.reflexive ? pill("reflexive") : ""}</div>
    <p class="small" style="margin-top:10px">${esc(V.conjugate(inf).pres[2].d)} · ${esc(V.conjugate(inf).prt[2].d)} · ${esc(V.conjugate(inf).perf[2].d)}</p>
    ${k.irrTenses.length ? `<p class="small" style="margin-top:4px">Irregular in: ${k.irrTenses.map(t => V.TENSE[t].name).join(", ")}</p>` : ""}
    <div class="btn-row"><button class="btn white" data-act="custom" data-inf="${esc(inf)}">Practise this verb</button></div></div>
  ${legend()}<p class="muted small"><span class="irrf">Highlighted</span> forms don't follow the regular (weak) pattern. Partizip II: <b>${esc(pp)}</b></p>
  <div class="conj-grid">${V.TENSES.filter(t => !t.single).map(t => conjTable(inf, t.id)).join("")}</div>`;
}

function viewTense(t) {
  const T = V.TENSE[t];
  if (!T) return `<a class="back" href="#/verbs">‹ Tenses</a><div class="empty">Tense not found.</div>`;
  const irr = V.VERBS.filter(v => (V.irregularCells(v.inf)[t] || []).some(Boolean));
  const c = countLevels(verbIds(ALL_VERBS, [t]));
  const models = T.single ? [] : T.compound || t === "fut2" ? ["machen", "gehen", "aufstehen"] : ["machen", "arbeiten", "fahren", "aufstehen"];
  const sample = inf => { const f = V.conjugate(inf)[t]; if (!f) return "—"; const i = f.findIndex(Boolean); return f[i].d; };
  const showIrr = !T.compound && !["fut1", "fut2"].includes(t);
  return `<a class="back" href="#/verbs" data-act="vtab" data-v="tenses">‹ Tenses</a>
  <div class="top"><div><div class="sub">${T.mood}</div><h1>${T.name}</h1></div></div>
  <div class="info">${T.info}</div>
  <div class="btn-row"><button class="btn" data-act="learn" data-t="${t}">Learn (top 25)</button><button class="btn ghost" data-act="custom" data-t="${t}">Customise</button></div>
  <div class="sec">Your progress</div><div class="card tight">${stackBar(c)}${legend()}<p class="small">${c[3] + c[4]} known · ${c[1] + c[2]} learning · ${c[0]} not seen yet</p></div>
  ${models.length ? `<div class="sec">Models</div><div class="conj-grid">${models.map(m => conjTable(m, t, { dots: false, title: m })).join("")}</div>` : ""}
  ${showIrr ? `<div class="sec">Irregular in this tense (${irr.length})</div>
  <div class="list">${irr.map(v => `<a class="li" href="#/verb/${encodeURIComponent(v.inf)}"><div class="grow"><div class="t">${esc(v.inf)}</div><div class="s">${esc(sample(v.inf))}</div></div><span class="chev">›</span></a>`).join("") || `<div class="empty">None – every verb is regular here!</div>`}</div>` : ""}`;
}

function viewGrammar() {
  const dC = countLevels(declIds());
  return `<div class="top"><div><h1>Grammar</h1><div class="sub">Short rules, then practice</div></div></div>
  <a class="card hero tile" href="#/decl"><div class="row"><div class="grow"><h2>🧩 Declension trainer</h2><p>Article + adjective + noun in every case: <b>einem neuen Wagen</b>, <b>keine alten Bücher</b>, <b>des großen Hauses</b>.</p></div><div class="ring" style="--p:${knownPct(dC)}"><div>${knownPct(dC)}%</div></div></div></a>
  ${CATEGORIES.map(cat => `<div class="sec">${cat.icon} ${cat.name}</div><div class="list">${TOPICS.filter(t => t.cat === cat.id).map(t => {
    const p = knownPct(countLevels(t.items.map(i => i.id)));
    return `<a class="li" href="#/topic/${t.id}"><div class="ring sm" style="--p:${p}"><div>${p}%</div></div><div class="grow"><div class="t">${esc(t.title)}</div><div class="s">${esc(t.sub)}</div></div><span class="chev">›</span></a>`;
  }).join("")}</div>`).join("")}`;
}

function viewTopic(id) {
  const t = TOPIC[id];
  if (!t) return `<a class="back" href="#/grammar">‹ Grammar</a><div class="empty">Topic not found.</div>`;
  const c = countLevels(t.items.map(i => i.id));
  return `<a class="back" href="#/grammar">‹ Grammar</a>
  <div class="top"><div><div class="sub">${esc(CATEGORIES.find(c => c.id === t.cat).name)}</div><h1>${esc(t.title)}</h1></div></div>
  <div class="card notes">${t.notes}</div>
  <div class="btn-row" style="margin-bottom:8px"><button class="btn" data-act="topic" data-id="${t.id}">Practise</button><button class="btn ghost" data-act="topic" data-id="${t.id}" data-mode="flip">Cards</button></div>
  <div class="sec">Sentences (${t.items.length})</div>
  <div class="card tight">${stackBar(c)}${legend()}</div>
  <div class="list">${t.items.map(i => `<div class="li"><i class="dot lv${S.level(i.id)}"></i><div class="grow"><div>${esc(i.q).replaceAll("___", "<b>___</b>")}</div><div class="s">→ ${esc(i.a.join(" / "))}</div></div></div>`).join("")}</div>`;
}

// ───────── declension trainer
let decl = { det: "ein", g: "m", c: "dat", adj: "neu", noun: 1 };
const nounsFor = g => (g === "pl" ? [...DC.NOUNS.m, ...DC.NOUNS.f, ...DC.NOUNS.n] : DC.NOUNS[g]);
function viewDecl() {
  const list = nounsFor(decl.g);
  if (decl.noun >= list.length) decl.noun = 0;
  const noun = list[decl.noun];
  const D = DC.DETS.find(d => d.k === decl.det);
  if (D.noPlural && decl.g === "pl") decl.g = "m";
  const r = DC.decline(decl.det, decl.g, decl.c, decl.adj, noun);
  const sel = (k, opts) => `<select class="sel" data-decl="${k}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(decl[k]) === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
  // full table: this determiner + adjective, one sample noun per gender
  const sampleNoun = g => (g === decl.g ? noun : DC.NOUNS[g === "pl" ? "n" : g][0]);
  const grid = `<div class="tbl-wrap"><table class="tbl"><tr><th></th>${DC.GENDERS.map(g => `<th>${g.lab}</th>`).join("")}</tr>${DC.CASES.map(c => `<tr><td><b>${c.lab}</b></td>${DC.GENDERS.map(g => {
    const x = DC.decline(decl.det, g.k, c.k, decl.adj, sampleNoun(g.k));
    return `<td>${x ? esc(x.a[0]).replace(new RegExp(`(${decl.adj})(\\w*)`), "$1<b>$2</b>") : "—"}</td>`;
  }).join("")}</tr>`).join("")}</table></div>`;
  const case_ = DC.CASES.find(c => c.k === decl.c);
  return `<a class="back" href="#/grammar">‹ Grammar</a>
  <div class="top"><div><h1>Declension</h1><div class="sub">article + adjective + noun → the right endings</div></div></div>
  <div class="card combo-out"><div class="res">${r ? esc(r.d) : "—"}</div><div class="how">${esc(case_.ex.replace("___", r ? r.d : "…"))} · ${esc(D.type)} adjective endings</div></div>
  <div class="grid2">
    <div class="field"><label class="sec">Article</label>${sel("det", DC.DETS.map(d => [d.k, d.lab]))}</div>
    <div class="field"><label class="sec">Case</label>${sel("c", DC.CASES.map(c => [c.k, `${c.lab} (${c.q})`]))}</div>
    <div class="field"><label class="sec">Gender</label>${sel("g", DC.GENDERS.filter(g => !(D.noPlural && g.k === "pl")).map(g => [g.k, g.lab]))}</div>
    <div class="field"><label class="sec">Adjective</label>${sel("adj", DC.ADJS.map(a => [a, a]))}</div>
    <div class="field"><label class="sec">Noun</label>${sel("noun", list.map((n, i) => [i, decl.g === "pl" ? n[2] : `${DC.ARTICLE[decl.g]} ${n[0]}`]))}</div>
  </div>
  <div class="btn-row"><button class="btn" data-act="decl-quiz">Quiz: 15 phrases</button><button class="btn ghost" data-act="decl-quiz" data-det="${decl.det}">Only “${esc(D.lab)}”</button></div>
  <div class="sec">All forms · ${esc(D.lab)} + ${esc(decl.adj)}</div>
  <div class="card tight">${grid}</div>
  <div class="card notes"><p><b>The rule:</b> the case/gender signal (<i>-r, -e, -s, -n, -m</i>) must appear once. After <b>der/dieser</b> the article shows it, so the adjective only takes <b>-e</b> or <b>-en</b>. After <b>ein/kein/mein</b> three forms have no ending (m. nom., n. nom./akk.), so the adjective takes over: <i>ein neu<b>er</b> Wagen, ein neu<b>es</b> Auto</i>. With <b>no article</b> the adjective takes the article's ending: <i>heiß<b>er</b> Tee, mit kalt<b>em</b> Wasser</i> (but genitive m./n. <i>-en</i>). Dative plural nouns add <b>-n</b>; masculine/neuter genitive nouns add <b>-(e)s</b>.</p></div>`;
}
after.decl = () => document.querySelectorAll("[data-decl]").forEach(s => s.addEventListener("change", () => {
  const k = s.dataset.decl;
  decl[k] = k === "noun" ? +s.value : s.value;
  if (k === "g") decl.noun = 0;
  const y = scrollY; render(); scrollTo(0, y);
}));

// ───────── words
let wordDir = "de-en", wordBand = -1, wordQuery = "";
function viewWords() {
  const c1 = countLevels(wordIds("de-en")), c2 = countLevels(wordIds("en-de"));
  const bands = [[-1, "All 500"], ...BANDS.map((_, i) => [i, bandName(i)])];
  return `<div class="top"><div><h1>Words</h1><div class="sub">The 500 most common German words</div></div></div>
  <div class="card hero"><div class="row"><div class="grow"><h2>📝 Words test</h2><p>${c1[3] + c1[4]} known German → English · ${c2[3] + c2[4]} known English → German</p></div><div class="ring" style="--p:${knownPct(c1)}"><div>${knownPct(c1)}%</div></div></div>
    <div class="btn-row"><button class="btn white" data-act="words-test">Start a test</button><button class="btn small" style="background:rgba(255,255,255,.18);color:#fff" data-act="level-check">Level check</button></div></div>
  <a class="card tile row" href="#/sentences"><div class="em">🗣️</div><div class="grow"><h3 style="margin:0">Sentences test</h3><p>Translate whole sentences, German ⇄ English</p></div><span class="chev">›</span></a>
  <div class="seg"><button class="${wordDir === "de-en" ? "on" : ""}" data-act="wdir" data-v="de-en">German → English</button><button class="${wordDir === "en-de" ? "on" : ""}" data-act="wdir" data-v="en-de">English → German</button></div>
  <input class="search" id="wq" placeholder="Search… (German or English)" value="${esc(wordQuery)}" autocomplete="off" autocapitalize="off">
  <div class="chips">${bands.map(([k, n]) => `<button class="chip ${wordBand === k ? "on" : ""}" data-act="wband" data-v="${k}">${n}</button>`).join("")}</div>
  ${wordBand >= 0 ? `<div class="card tight">${stackBar(countLevels(wordIds(wordDir, BANDS[wordBand])))}${legend()}<div class="btn-row"><button class="btn small" data-act="learn-words" data-b="${wordBand}">Practise ${bandName(wordBand)}</button></div></div>` : legend()}
  <div class="list" id="wlist">${wordRows()}</div>`;
}
function wordRows() {
  const q = plain(norm(wordQuery));
  const [a, b] = wordBand >= 0 ? BANDS[wordBand] : [0, 500];
  const rows = WORDS.slice(a, b).filter(w => !q || plain(w.de.toLowerCase()).includes(q) || w.en.toLowerCase().includes(q));
  if (!rows.length) return `<div class="empty">No words match.</div>`;
  const pre = wordDir === "en-de" ? "x" : "w";
  return rows.map(w => `<div class="li"><span class="rank">${w.rank + 1}</span><div class="grow"><div class="t">${esc(w.de)}</div><div class="s">${esc(w.en)}</div></div><i class="dot lv${S.level(pre + w.id.slice(1))}" title="${wordDir}"></i></div>`).join("");
}
after.words = () => {
  const q = $("#wq"); if (!q) return;
  q.addEventListener("input", () => { wordQuery = q.value; $("#wlist").innerHTML = wordRows(); });
};

let wcfg = { band: 0, dir: "de-en", mode: "mix", n: 20 };
function drawWordsConfig() {
  const bands = [[-1, "All 500"], ...BANDS.map((_, i) => [i, bandName(i)])];
  const modes = [["mix", "Mix"], ["type", "Type"], ["mc", "Multiple choice"], ["flip", "Cards"]];
  const ids = wordIds(wcfg.dir, wcfg.band >= 0 ? BANDS[wcfg.band] : [0, 500]);
  $("#sheet-root").innerHTML = `<div class="sheet-bg" data-act="close-sheet"></div><div class="sheet"><div class="grab"></div>
    <h2>Words test</h2>
    <label class="sec">Words</label><div class="chips wrap">${bands.map(([k, l]) => `<button class="chip ${wcfg.band === k ? "on" : ""}" data-act="wcfg-b" data-v="${k}">${l}</button>`).join("")}</div>
    <label class="sec">Direction</label><div class="chips wrap">${[["de-en", "German → English"], ["en-de", "English → German"]].map(([k, l]) => `<button class="chip ${wcfg.dir === k ? "on" : ""}" data-act="wcfg-d" data-v="${k}">${l}</button>`).join("")}</div>
    <label class="sec">Mode</label><div class="chips wrap">${modes.map(([k, l]) => `<button class="chip ${wcfg.mode === k ? "on" : ""}" data-act="wcfg-m" data-v="${k}">${l}</button>`).join("")}</div>
    <p class="muted small">${{ mix: "Multiple choice for new words, typing once you know them.", type: "Type each answer – best for really memorising.", mc: "Pick from four options.", flip: "Reveal the answer, then say if you knew it." }[wcfg.mode]}${wcfg.dir === "en-de" ? (S.settings().needArticle ? " Nouns need their article (der/die/das)." : " Articles are optional – turn on “Require articles” in Settings to drill genders.") : ""}</p>
    <label class="sec">Length</label><div class="chips wrap">${[20, 50, 100].map(n => `<button class="chip ${wcfg.n === n ? "on" : ""}" data-act="wcfg-n" data-v="${n}">${n}</button>`).join("")}</div>
    <div style="height:16px"></div>
    <button class="btn block" data-act="wcfg-go">Start · ${Math.min(wcfg.n, ids.length)} words</button></div>`;
}

// ───────── sentences
let sentDir = "de-en", sentLevel = 0;
function viewSentences() {
  const c1 = countLevels(sentIds("de-en")), c2 = countLevels(sentIds("en-de"));
  const levels = [[0, "All"], ...LEVELS.map(l => [l.id, `${l.icon} ${l.name}`])];
  const list = SENTENCES.filter(s => !sentLevel || s.level === sentLevel);
  const pre = sentDir === "en-de" ? "t:" : "s:";
  return `<a class="back" href="#/words">‹ Words</a>
  <div class="top"><div><h1>Sentences</h1><div class="sub">${SENTENCES.length} everyday sentences to translate, both ways</div></div></div>
  <div class="card hero"><div class="row"><div class="grow"><h2>🗣️ Sentences test</h2><p>${c1[3] + c1[4]} known German → English · ${c2[3] + c2[4]} known English → German</p></div><div class="ring" style="--p:${knownPct(c1)}"><div>${knownPct(c1)}%</div></div></div>
    <div class="btn-row"><button class="btn white" data-act="sent-test">Start a test</button></div></div>
  <p class="muted small">Typed answers are accepted when they match one of the model translations (contractions like <i>I'm / I am</i> count either way, and so do ae/oe/ue/ss for ä/ö/ü/ß). If yours is different, you'll see the model answer with the differences marked, and you decide whether to count it.</p>
  <div class="seg"><button class="${sentDir === "de-en" ? "on" : ""}" data-act="sdir" data-v="de-en">German → English</button><button class="${sentDir === "en-de" ? "on" : ""}" data-act="sdir" data-v="en-de">English → German</button></div>
  <div class="chips">${levels.map(([k, n]) => `<button class="chip ${sentLevel === k ? "on" : ""}" data-act="slevel" data-v="${k}">${esc(n)}</button>`).join("")}</div>
  ${sentLevel ? `<div class="card tight"><p class="small" style="margin:0 0 8px">${esc(LEVEL[sentLevel].sub)}</p>${stackBar(countLevels(sentIds(sentDir, sentLevel)))}${legend()}<div class="btn-row"><button class="btn small" data-act="learn-sent" data-l="${sentLevel}">Practise this level</button></div></div>` : legend()}
  <div class="list">${list.map(s => `<div class="li"><i class="dot lv${S.level(pre + s.id)}"></i><div class="grow"><div class="t">${esc(sentDir === "de-en" ? s.de[0] : s.en[0])}</div><div class="s">${esc(sentDir === "de-en" ? s.en[0] : s.de[0])}</div></div></div>`).join("")}</div>`;
}
let scfg = { level: 0, dir: "de-en", mode: "mix", n: 10 };
function drawSentConfig() {
  const levels = [[0, "All levels"], ...LEVELS.map(l => [l.id, `${l.icon} ${l.name}`])];
  const modes = [["mix", "Mix"], ["type", "Type"], ["mc", "Multiple choice"], ["flip", "Cards"]];
  const ids = sentIds(scfg.dir, scfg.level);
  $("#sheet-root").innerHTML = `<div class="sheet-bg" data-act="close-sheet"></div><div class="sheet"><div class="grab"></div>
    <h2>Sentences test</h2>
    <label class="sec">Level</label><div class="chips wrap">${levels.map(([k, l]) => `<button class="chip ${scfg.level === k ? "on" : ""}" data-act="scfg-l" data-v="${k}">${esc(l)}</button>`).join("")}</div>
    <label class="sec">Direction</label><div class="chips wrap">${[["de-en", "German → English"], ["en-de", "English → German"]].map(([k, l]) => `<button class="chip ${scfg.dir === k ? "on" : ""}" data-act="scfg-d" data-v="${k}">${l}</button>`).join("")}</div>
    <label class="sec">Mode</label><div class="chips wrap">${modes.map(([k, l]) => `<button class="chip ${scfg.mode === k ? "on" : ""}" data-act="scfg-m" data-v="${k}">${l}</button>`).join("")}</div>
    <p class="muted small">${{ mix: "Multiple choice for new sentences, typing once you know them.", type: "Type the whole translation – if it differs from the model answer, you decide whether it counts.", mc: "Pick the right translation from four.", flip: "Translate in your head, reveal, then say if you got it." }[scfg.mode]}</p>
    <label class="sec">Length</label><div class="chips wrap">${[10, 20, 40].map(n => `<button class="chip ${scfg.n === n ? "on" : ""}" data-act="scfg-n" data-v="${n}">${n}</button>`).join("")}</div>
    <div style="height:16px"></div>
    <button class="btn block" data-act="scfg-go">Start · ${Math.min(scfg.n, ids.length)} sentences</button></div>`;
}
function selfGrade(ok) {
  const q = sess.queue[sess.i];
  if (!q.retry) grade(q.item, ok);
  $("#ans").classList.add(ok ? "ok" : "no");
  document.querySelector(".selfgrade").outerHTML = `<button class="btn block" data-act="next" id="go" style="margin-top:12px">Continue</button>`;
  $("#go").focus();
}

function viewProgress() {
  const items = S.all();
  const ids = Object.keys(items);
  const c = countLevels(ids);
  const answers = Object.values(S.log()).reduce((a, b) => a + b, 0);
  const days = []; const d = new Date(); d.setDate(d.getDate() - (7 * 17 + d.getDay()));
  for (let i = 0; i < 7 * 18; i++) { const k = d.toLocaleDateString("sv"); const n = S.log()[k] || 0; days.push(`<i class="${n ? "h" + Math.min(4, Math.ceil(n / Math.max(1, S.settings().goal / 4))) : ""}" title="${k}: ${n}"></i>`); d.setDate(d.getDate() + 1); }
  const weak = ids.filter(S.struggling).length;
  const set = S.settings();
  const row = (label, href, ids) => { const tc = countLevels(ids); return `<a class="li" href="${href}"><div class="grow"><div class="row"><div class="t grow">${label}</div><div class="s">${knownPct(tc)}%</div></div>${stackBar(tc, "thin")}</div></a>`; };
  return `<div class="top"><div><h1>Progress</h1><div class="sub">What you know and what still slips</div></div></div>
  <div class="card"><div class="stats4">
    <div class="stat"><b>${c[3] + c[4]}</b><span>known</span></div><div class="stat"><b>${c[1] + c[2]}</b><span>learning</span></div>
    <div class="stat"><b>${S.streak()}</b><span>day streak</span></div><div class="stat"><b>${answers}</b><span>answers</span></div></div></div>
  <div class="card"><h2 style="font-size:16px;margin-bottom:10px">Activity</h2><div class="heat">${days.join("")}</div></div>
  ${weak ? `<a class="card tile row" href="#/struggling"><div class="em">🩹</div><div class="grow"><h3 style="margin:0">To fix</h3><p>${weak} things you got wrong last time</p></div><span class="chev">›</span></a>` : ""}
  <div class="sec">Words</div>${legend()}
  <div class="list">${row("German → English · all 500", "#/words", wordIds("de-en"))}${row("English → German · all 500", "#/words", wordIds("en-de"))}
    ${BANDS.map((b, i) => row(`Top ${bandName(i)} (German → English)`, "#/words", wordIds("de-en", b))).join("")}</div>
  <div class="sec">Sentences</div>
  <div class="list">${row("German → English · all 240", "#/sentences", sentIds("de-en"))}${row("English → German · all 240", "#/sentences", sentIds("en-de"))}
    ${LEVELS.map(l => row(`${l.icon} ${esc(l.name)} (German → English)`, "#/sentences", sentIds("de-en", l.id))).join("")}</div>
  <div class="sec">Tenses</div>
  <div class="list">${V.TENSES.map(t => row(t.name, `#/tense/${t.id}`, verbIds(ALL_VERBS, [t.id]))).join("")}</div>
  <div class="sec">Verbs</div>
  <div class="card tight"><div class="vgrid">${V.VERBS.map(v => `<a href="#/verb/${encodeURIComponent(v.inf)}" style="--p:${knownPct(countLevels(verbIds([v.inf], ALL_TENSES)))}">${esc(v.inf)}</a>`).join("")}</div></div>
  <div class="sec">Grammar</div>
  <div class="list">${TOPICS.map(t => row(esc(t.title), `#/topic/${t.id}`, t.items.map(i => i.id))).join("")}
    ${row("Declension trainer", "#/decl", declIds())}</div>
  <div class="sec">Settings</div>
  <div class="card">
    <div class="toggle"><div><b>Daily goal</b><div class="muted small">answers per day</div></div><div class="chips">${[10, 20, 30, 50].map(g => `<button class="chip ${set.goal === g ? "on" : ""}" data-act="goal" data-v="${g}">${g}</button>`).join("")}</div></div>
    <div class="toggle"><div><b>Strict umlauts</b><div class="muted small">mussen ≠ müssen (ae/oe/ue/ss always count)</div></div><button class="switch ${set.strict ? "on" : ""}" data-act="strict" aria-label="Strict umlauts"></button></div>
    <div class="toggle"><div><b>Require articles</b><div class="muted small">English → German: “der Tisch”, not just “Tisch”</div></div><button class="switch ${set.needArticle ? "on" : ""}" data-act="needArticle" aria-label="Require articles"></button></div>
    <div class="toggle"><div><b>Account</b><div class="muted small">${user ? "Synced as " + esc(user.email) : "Progress is only on this device"}</div></div>${user ? `<button class="btn ghost small" data-act="signout">Sign out</button>` : `<button class="btn small" data-act="signin">Sign in</button>`}</div>
    <div class="toggle"><div><b>Reset</b><div class="muted small">Forget all progress</div></div><button class="btn ghost small" data-act="reset">Reset</button></div>
  </div>`;
}

function viewStruggling() {
  const ids = Object.keys(S.all()).filter(S.struggling).sort((a, b) => (S.get(b).w - S.get(b).r) - (S.get(a).w - S.get(a).r));
  const items = ids.map(itemFromId).filter(Boolean);
  return `<a class="back" href="#/progress">‹ Progress</a>
  <div class="top"><div><h1>To fix</h1><div class="sub">${items.length} things you got wrong last time</div></div></div>
  <div class="btn-row" style="margin-bottom:12px"><button class="btn" data-act="weak" ${items.length ? "" : "disabled"}>Practise these</button></div>
  <div class="list">${items.map(it => `<div class="li"><i class="dot lv${S.level(it.id)}"></i><div class="grow"><div class="t">${esc(promptText(it))}</div><div class="s">→ ${esc(it.d)} · ✗${S.get(it.id).w} ✓${S.get(it.id).r}</div></div></div>`).join("") || `<div class="empty">Nothing here – sehr gut!</div>`}</div>`;
}
const detLab = det => DC.DETS.find(d => d.k === det).lab;
function declPrompt(it) {
  const n = it.g === "pl" ? `${it.noun[2]} (pl.)` : `${it.noun[0]} (${DC.ARTICLE[it.g]})`;
  return `${detLab(it.det)} + ${it.adj} + ${n} · ${DC.CASES.find(c => c.k === it.c).lab}`;
}
function promptText(it) {
  if (it.kind === "v") { const pl = V.personLabel(it.t, it.p); return `${it.inf} · ${V.TENSE[it.t].name}${pl ? " · " + pl : ""}`; }
  if (it.kind === "g") return it.q;
  if (it.kind === "d") return declPrompt(it);
  if (it.kind === "w") return it.w.de;
  if (it.kind === "x") return it.w.en;
  return it.id;
}

// ───────── practice config sheet
let cfg = { tenses: ["pres"], scope: "top25", mode: "mix", n: 20, inf: null };
function openConfig(over = {}) {
  cfg = { ...cfg, inf: null, ...over };
  if (over.inf) cfg.scope = "this";
  else if (cfg.scope === "this" && !cfg.inf) cfg.scope = "top25";
  drawConfig();
}
function drawConfig() {
  const scopes = [["top25", "Top 25"], ["top50", "Top 50"], ["all", "All"], ["irr", "Irregular forms"], ["reg", "Weak"], ["sep", "Separable"], ...(cfg.inf ? [["this", cfg.inf]] : [])];
  const modes = [["mix", "Mix"], ["type", "Type"], ["mc", "Multiple choice"], ["flip", "Cards"], ["sentence", "Sentences"]];
  const ids = configIds();
  $("#sheet-root").innerHTML = `<div class="sheet-bg" data-act="close-sheet"></div><div class="sheet"><div class="grab"></div>
    <h2>Custom practice</h2>
    <label class="sec">Tenses</label><div class="chips wrap">${V.TENSES.map(t => `<button class="chip ${cfg.tenses.includes(t.id) ? "on" : ""}" data-act="cfg-t" data-v="${t.id}">${t.name}</button>`).join("")}
      <button class="chip" data-act="cfg-t" data-v="*">${cfg.tenses.length === ALL_TENSES.length ? "None" : "All"}</button></div>
    <label class="sec">Verbs</label><div class="chips wrap">${scopes.map(([k, l]) => `<button class="chip ${cfg.scope === k ? "on" : ""}" data-act="cfg-s" data-v="${esc(k)}">${esc(l)}</button>`).join("")}</div>
    <label class="sec">Mode</label><div class="chips wrap">${modes.map(([k, l]) => `<button class="chip ${cfg.mode === k ? "on" : ""}" data-act="cfg-m" data-v="${k}">${l}</button>`).join("")}</div>
    <p class="muted small">${{ mix: "Starts with multiple choice, moves to typing as you get better.", type: "Type each form – best for really memorising.", mc: "Pick from four options.", flip: "Reveal the answer, then say if you knew it.", sentence: "Fill a sentence – the tense isn't named, you work it out from context." }[cfg.mode]}</p>
    <label class="sec">Length</label><div class="chips wrap">${[10, 20, 40].map(n => `<button class="chip ${cfg.n === n ? "on" : ""}" data-act="cfg-n" data-v="${n}">${n}</button>`).join("")}</div>
    <div style="height:16px"></div>
    <button class="btn block" data-act="cfg-go" ${ids.length ? "" : "disabled"}>Start · ${Math.min(cfg.n, ids.length)} questions</button></div>`;
}
function scopeVerbs(scope) {
  if (scope === "top25") return ALL_VERBS.slice(0, 25);
  if (scope === "top50") return ALL_VERBS.slice(0, 50);
  if (scope === "irr") return ALL_VERBS.filter(v => V.verbKind(v).irregular);
  if (scope === "reg") return ALL_VERBS.filter(v => !V.verbKind(v).irregular);
  if (scope === "sep") return ALL_VERBS.filter(v => V.verbKind(v).separable);
  if (scope === "this" && cfg.inf) return [cfg.inf];
  return ALL_VERBS;
}
function configIds() {
  let tenses = cfg.tenses;
  if (cfg.mode === "sentence") tenses = tenses.filter(t => TPL[t]);
  let ids = verbIds(scopeVerbs(cfg.scope), tenses);
  if (cfg.scope === "irr") ids = ids.filter(id => { const [, inf, t, p] = id.split(":"); const irr = V.irregularCells(inf)[t]; return irr && irr[+p]; });
  return ids;
}
const closeSheet = () => ($("#sheet-root").innerHTML = "");

// ───────── sessions
let sess = null;
function chooseIds(ids, n) {
  const now = Date.now();
  const due = shuffle(ids.filter(id => S.isDue(id, now)));
  const fresh = ids.filter(id => !S.get(id));
  const rest = ids.filter(id => S.get(id) && !S.isDue(id, now)).sort((a, b) => S.get(a).b - S.get(b).b || S.get(a).d - S.get(b).d);
  const out = due.slice(0, n);
  for (const id of fresh) { if (out.length >= n) break; out.push(id); }
  for (const id of rest) { if (out.length >= n) break; out.push(id); }
  return out;
}
function startSession(ids, { mode = "mix", title = "", intro = true, estimate = false } = {}) {
  const items = ids.map(itemFromId).filter(Boolean);
  if (!items.length) { toast("Nothing to practise here yet."); return; }
  // group fresh verb items behind an intro card for their verb+tense
  const queue = [], freshGroups = new Map(), others = [];
  for (const it of items) {
    if (intro && it.kind === "v" && !S.get(it.id)) {
      const k = it.inf + ":" + it.t;
      if (!freshGroups.has(k)) freshGroups.set(k, []);
      freshGroups.get(k).push(it);
    } else others.push(it);
  }
  for (const [k, list] of freshGroups) {
    const [inf, t] = k.split(":");
    queue.push({ intro: true, inf, t });
    shuffle(list).forEach(it => queue.push({ item: it }));
  }
  const mixed = [...queue];
  for (const it of estimate ? others : shuffle(others)) mixed.splice(estimate ? mixed.length : Math.random() * (mixed.length + 1) | 0, 0, { item: it });
  // keep intros before their items
  const final = [], waiting = new Set(), seenIntro = new Set();
  for (const q of mixed) if (q.intro) waiting.add(q.inf + ":" + q.t);
  for (const q of mixed) {
    if (q.intro) { if (!seenIntro.has(q.inf + ":" + q.t)) { final.push(q); seenIntro.add(q.inf + ":" + q.t); } continue; }
    const k = q.item.kind === "v" ? q.item.inf + ":" + q.item.t : "";
    if (waiting.has(k) && !seenIntro.has(k)) { final.push({ intro: true, inf: q.item.inf, t: q.item.t }); seenIntro.add(k); }
    final.push(q);
  }
  sess = { queue: final, i: 0, mode, title, total: items.length, graded: new Map(), retried: new Set(), done: 0, estimate };
  closeSheet();
  document.body.classList.add("practising");
  drawCard();
}
function endSession(force) {
  if (!force && sess && sess.graded.size) return drawSummary();
  sess = null;
  $("#overlay").innerHTML = "";
  document.body.classList.remove("practising");
  render();
}
function modeFor(item) {
  const m = sess.mode;
  if (m === "sentence") return item.kind === "v" && TPL[item.t] ? "sentence" : "type";
  if (m !== "mix") return m === "mc" && distractors(item).length < 2 ? "type" : m;
  const lv = S.level(item.id);
  if (lv <= 1 && distractors(item).length >= 2) return "mc";
  if (item.kind === "v" && lv >= 3 && TPL[item.t] && Math.random() < .5) return "sentence";
  return "type";
}

function cardFront(item, mode) {
  const lv = S.level(item.id);
  const dots = `<div class="lv">${[1, 2, 3, 4].map(i => `<i class="dot ${lv >= i ? "lv" + i : "lv0"}"></i>`).join("")}</div>`;
  if (item.kind === "v") {
    const T = V.TENSE[item.t], v = V.VERB[item.inf];
    const pl = V.personLabel(item.t, item.p);
    if (mode === "sentence") {
      const subj = item.t === "imp" ? V.IMP_PERSONS[item.p] : (item.p === 2 ? pick(["er", "sie"]) : SUBJ[item.p]);
      const s = TPL[item.t].replace("{s}", subj).replace("{S}", subj[0].toUpperCase() + subj.slice(1)).replace("{inf}", item.inf).replace("___", `<span class="gap"></span>`);
      return `<div class="qcard"><div class="tense">Which tense fits?</div><div class="sentence">${s}</div><div class="en">${esc(v.en)}</div>${dots}</div>`;
    }
    return `<div class="qcard"><div class="tense">${T.name}</div><div class="verb">${esc(item.inf)}</div><div class="en">${esc(v.en)}</div>${pl ? `<div class="person">${pl}</div>` : ""}${dots}</div>`;
  }
  if (item.kind === "g") {
    const t = TOPIC[item.topic];
    return `<div class="qcard"><div class="tense">${esc(t.title)}</div><div class="sentence">${esc(item.q).replaceAll("___", '<span class="gap"></span>')}</div>${dots}</div>`;
  }
  if (item.kind === "d") {
    const c = DC.CASES.find(x => x.k === item.c);
    const n = item.g === "pl" ? `${item.noun[2]} <span class="muted">(plural)</span>` : `${item.noun[0]} <span class="muted">(${DC.ARTICLE[item.g]})</span>`;
    return `<div class="qcard"><div class="tense">${c.lab} · ${c.q}</div><div class="sentence">${esc(c.ex).replace("___", '<span class="gap"></span>')}</div>
      <div class="person">${esc(detLab(item.det))} + ${esc(item.adj)} + ${n}</div>${dots}</div>`;
  }
  if (isSent(item)) {
    const L = LEVEL[item.s.level];
    const txt = item.kind === "s" ? item.s.de[0] : item.s.en[0];
    const hint = item.kind === "t" && item.s.hint ? `<div class="hint">use ${esc(item.s.hint)}</div>` : "";
    return `<div class="qcard"><div class="tense">${item.kind === "s" ? "German → English" : "English → German"} · ${esc(L.name)}</div><div class="sentence">${esc(txt)}</div>${hint}${dots}</div>`;
  }
  if (item.kind === "w") {
    return `<div class="qcard"><div class="tense">German → English · #${item.w.rank + 1}</div><div class="verb">${esc(item.w.de)}</div>${dots}</div>`;
  }
  const hint = item.w.art ? (S.settings().needArticle ? "noun – with der/die/das" : "noun") : item.w.kind === "verb" ? "verb" : "";
  return `<div class="qcard"><div class="tense">English → German · #${item.w.rank + 1}</div><div class="verb" style="font-size:30px">${esc(item.w.en)}</div>${hint ? `<div class="hint">${hint}</div>` : ""}${dots}</div>`;
}

const ACCENTS = ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"];
function drawCard() {
  const q = sess.queue[sess.i];
  if (!q) return drawSummary();
  const prog = pct(sess.done, sess.total);
  const head = `<div class="pbar"><button class="x" data-act="quit" aria-label="Close">✕</button><div class="bar"><span style="width:${prog}%"></span></div></div>`;
  let body = "";
  if (q.intro) {
    const v = V.VERB[q.inf], T = V.TENSE[q.t];
    body = `<div class="qcard intro"><div class="tense">New · ${T.name}</div><div class="verb">${esc(q.inf)}</div><div class="en">${esc(v.en)}</div>${conjTable(q.inf, q.t, { dots: false }).replace(/<button[^>]*>Practise<\/button>/, "")}</div>
      <button class="btn block" data-act="next" id="go">Got it</button>`;
    $("#overlay").innerHTML = `<div class="practice">${head}<div class="pbody">${body}</div></div>`;
    $("#go").focus();
    return;
  }
  const item = q.item;
  const mode = q.forceMode || modeFor(item);
  q.mode = mode;
  body = cardFront(item, mode);
  if (mode === "mc") {
    const opts = shuffle([item.kind === "w" ? item.d : item.a[0], ...distractors(item)]);
    const long = opts.some(o => o.length > 16);
    body += `<div class="opts ${long ? "one" : ""}">${opts.map(o => `<button class="opt" data-act="mc" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  } else if (mode === "flip") {
    body += `<div id="flip"><button class="btn block" data-act="reveal">Show the answer</button></div>`;
  } else {
    body += `<input id="ans" class="answer" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="${item.kind === "w" || item.kind === "s" ? "In English" : item.kind === "t" ? "In German" : "Your answer"}">
      ${item.kind === "w" || item.kind === "s" ? "" : `<div class="accents">${ACCENTS.map(c => `<button data-ins="${c}" tabindex="-1">${c}</button>`).join("")}</div>`}
      <div id="fbslot"><button class="btn block" data-act="check">Check</button><div class="btn-row" style="justify-content:center"><button class="btn ghost small" data-act="dunno">I don't know</button></div></div>`;
  }
  $("#overlay").innerHTML = `<div class="practice">${head}<div class="pbody">${body}</div></div>`;
  const inp = $("#ans");
  if (inp) {
    inp.focus();
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); if (inp.readOnly) { if ($("#go")) next(); } else answer(inp.value); } });
  }
}

function feedbackHtml(item, result, given) {
  const cls = result === "ok" ? "ok" : result === "accent" ? "acc" : "no";
  const title = result === "ok" ? pick(["Richtig!", "Genau!", "Super!", "Perfekt!", "Sehr gut!"]) : result === "accent" ? "Almost – watch the umlaut" : "Not quite";
  let extra = "";
  if (item.kind === "v") {
    if (result !== "ok" && given) {
      const c = V.conjugate(item.inf);
      const hit = V.TENSES.find(t => c[t.id] && c[t.id].some(f => f && f.a.some(a => norm(a) === norm(given))));
      if (hit && hit.id !== item.t) extra = `<div class="x">“${esc(given)}” is the <b>${hit.name}</b>.</div>`;
    }
    if (result !== "ok" || sess.queue[sess.i].mode === "sentence") extra += conjTable(item.inf, item.t, { hl: item.p, dots: false }).replace(/<button[^>]*>Practise<\/button>/, "");
  }
  if (item.kind === "x" && item.w.art && result === "ok") extra += `<div class="x">${esc(item.w.de)}</div>`;
  if (item.kind === "w" && result === "ok" && item.a.length > 1) extra += `<div class="x">${esc(item.w.en)}</div>`;
  if (isSent(item) && item.a.length > 1) extra += `<div class="x">${result === "ok" ? "Also right" : "Or"}: ${item.a.slice(1, 3).map(esc).join(" · ")}</div>`;
  if (item.x) extra += `<div class="x">💡 ${esc(item.x)}</div>`;
  const showRight = !(result === "ok" && (item.a.length === 1 || item.kind === "w" || item.kind === "x" || isSent(item)));
  return `<div class="fb ${cls}"><h3>${title}</h3>${showRight ? `<div class="right">${esc(item.d)}</div>` : ""}${extra}</div>`;
}

function grade(item, ok) {
  if (!sess.graded.has(item.id)) { sess.graded.set(item.id, ok); S.grade(item.id, ok); sess.done++; }
  if (!ok && !sess.retried.has(item.id) && !sess.estimate) {
    sess.retried.add(item.id);
    const at = Math.min(sess.queue.length, sess.i + 3 + (Math.random() * 3 | 0));
    sess.queue.splice(at, 0, { item, forceMode: "type", retry: true });
  }
}
function answer(val) {
  const q = sess.queue[sess.i], item = q.item;
  if (!val.trim()) return;
  let r = checkItem(item, val);
  if (q.mode === "sentence" && r === "no" && ALSO[item.t]) {
    const c = V.conjugate(item.inf);
    if (ALSO[item.t].some(t => c[t] && c[t][item.p] && check(val, c[t][item.p].a) !== "no")) r = "ok";
  }
  const strict = S.settings().strict;
  const ok = r === "ok" || (r === "accent" && !strict);
  if (isSent(item) && !ok) { // free translation: show the model answer and let the learner judge
    const inp = $("#ans"); inp.readOnly = true;
    $("#fbslot").innerHTML = sentFeedback(item, r, val) + `<div class="grid2 selfgrade" style="margin-top:12px"><button class="btn ghost" data-act="self-no">I was wrong</button><button class="btn" data-act="self-ok">Count it as right</button></div>`;
    const acc = document.querySelector(".accents"); if (acc) acc.style.display = "none";
    return;
  }
  if (!q.retry) grade(item, ok);
  const inp = $("#ans"); inp.readOnly = true; inp.classList.add(ok ? "ok" : "no");
  $("#fbslot").innerHTML = feedbackHtml(item, r === "accent" && strict ? "no" : r, val) + `<button class="btn block" data-act="next" id="go" style="margin-top:12px">Continue</button>`;
  const acc = document.querySelector(".accents"); if (acc) acc.style.display = "none";
  inp.focus();
}
function next() { sess.i++; drawCard(); }

function drawSummary() {
  const total = sess.graded.size;
  const right = [...sess.graded.values()].filter(Boolean).length;
  const wrong = [...sess.graded.entries()].filter(([, ok]) => !ok).map(([id]) => itemFromId(id)).filter(Boolean);
  const p = pct(right, total);
  const emoji = p >= 90 ? "🏆" : p >= 70 ? "🌟" : p >= 40 ? "🌱" : "💪";
  sess.wrongIds = wrong.map(w => w.id);
  let est = "";
  if (sess.estimate && total) {
    // each band was sampled equally, so the share right in a band ≈ share known in that band
    const byBand = BANDS.map(() => [0, 0]);
    for (const [id, ok] of sess.graded) { const w = wordOf(id); if (!w) continue; const b = Math.min(4, w.rank / 100 | 0); byBand[b][1]++; if (ok) byBand[b][0]++; }
    const n = Math.round(byBand.reduce((a, [r, t]) => a + (t ? r / t * 100 : 0), 0));
    est = `<div class="card tight" style="margin:12px 0"><h2 style="font-size:28px;margin:0">≈ ${n} / 500</h2><p class="muted">words you probably know</p>
      ${byBand.map(([r, t], i) => `<div class="row small"><span class="grow">Top ${bandName(i)}</span><b>${r}/${t}</b></div>`).join("")}</div>`;
  }
  $("#overlay").innerHTML = `<div class="practice"><div class="pbody summary" style="margin-top:6vh">
    <div class="big">${emoji}</div><h2>${p >= 70 ? "Well done!" : "Keep going!"}</h2>
    <p class="muted">${right} / ${total} right on the first try · today ${S.log()[S.today()] || 0}/${S.settings().goal}</p>
    ${est}
    ${wrong.length ? `<div class="list mist">${wrong.map(it => `<div class="li"><div class="grow"><div class="t">${esc(promptText(it))}</div><div class="s">→ ${esc(it.d)}</div></div></div>`).join("")}</div>
    <button class="btn block caramel" data-act="redo">Practise the mistakes</button>` : ""}
    <button class="btn block" data-act="finish">Done</button></div></div>`;
}

// ───────── actions
const acts = {
  signin: () => signIn(),
  local: () => { localStorage.setItem("grammatik-mode", "local"); $(".welcome")?.remove(); },
  signout: async () => { await signOut(auth); localStorage.setItem("grammatik-mode", "local"); toast("Signed out – progress stays on this device."); render(); },
  review: () => startSession(dueIds().slice(0, 20), { title: "Review" }),
  learn: el => { const t = el.dataset.t; startSession(chooseIds(verbIds(ALL_VERBS.slice(0, 25), [t]), 15), { title: V.TENSE[t].name }); },
  "learn-words": el => startSession(chooseIds(wordIds("de-en", BANDS[+el.dataset.b]), 15), { intro: false }),
  "words-test": () => { closeSheet(); drawWordsConfig(); },
  "sent-test": () => { closeSheet(); drawSentConfig(); },
  "learn-sent": el => startSession(chooseIds(sentIds(sentDir, +el.dataset.l), 10), { intro: false }),
  sdir: el => { sentDir = el.dataset.v; render(); },
  slevel: el => { sentLevel = +el.dataset.v; render(); },
  "scfg-l": el => { scfg.level = +el.dataset.v; drawSentConfig(); },
  "scfg-d": el => { scfg.dir = el.dataset.v; drawSentConfig(); },
  "scfg-m": el => { scfg.mode = el.dataset.v; drawSentConfig(); },
  "scfg-n": el => { scfg.n = +el.dataset.v; drawSentConfig(); },
  "scfg-go": () => startSession(chooseIds(shuffle(sentIds(scfg.dir, scfg.level)), scfg.n), { mode: scfg.mode, intro: false }),
  "self-ok": () => selfGrade(true),
  "self-no": () => selfGrade(false),
  "level-check": () => startSession(BANDS.flatMap(b => shuffle(wordIds("de-en", b)).slice(0, 10)), { mode: "mc", intro: false, estimate: true }),
  custom: el => openConfig({ inf: el.dataset.inf || null, ...(el.dataset.t ? { tenses: [el.dataset.t] } : {}), ...(el.dataset.inf ? { tenses: ALL_TENSES.filter(t => V.conjugate(el.dataset.inf)[t]) } : {}) }),
  irregular: () => { cfg.scope = "irr"; openConfig({ tenses: ["pres", "prt", "perf", "imp"] }); },
  weak: () => startSession(shuffle(Object.keys(S.all()).filter(S.struggling)).slice(0, 20), { intro: false }),
  practise: el => startSession(chooseIds(verbIds([el.dataset.inf], [el.dataset.t]), 12)),
  topic: el => { const t = TOPIC[el.dataset.id]; startSession(chooseIds(t.items.map(i => i.id), 12), { mode: el.dataset.mode || "mix" }); },
  "decl-quiz": el => { const ids = declIds().filter(id => !el.dataset.det || id.split(":")[1] === el.dataset.det); startSession(chooseIds(shuffle(ids), 15), { mode: "type" }); },
  vtab: el => { verbsTab = el.dataset.v; if (!location.hash.startsWith("#/verbs")) location.hash = "#/verbs"; else render(); },
  vfilter: el => { verbFilter = el.dataset.v; render(); },
  wdir: el => { wordDir = el.dataset.v; render(); },
  wband: el => { wordBand = +el.dataset.v; render(); },
  goal: el => S.setSetting("goal", +el.dataset.v),
  strict: () => S.setSetting("strict", !S.settings().strict),
  needArticle: () => S.setSetting("needArticle", !S.settings().needArticle),
  reset: () => { if (confirm("Forget all progress on every device? This can't be undone.")) S.resetAll(); },
  "close-sheet": closeSheet,
  "cfg-t": el => { const v = el.dataset.v; if (v === "*") cfg.tenses = cfg.tenses.length === ALL_TENSES.length ? [] : [...ALL_TENSES]; else cfg.tenses = cfg.tenses.includes(v) ? cfg.tenses.filter(x => x !== v) : [...cfg.tenses, v]; drawConfig(); },
  "cfg-s": el => { cfg.scope = el.dataset.v; drawConfig(); },
  "cfg-m": el => { cfg.mode = el.dataset.v; drawConfig(); },
  "cfg-n": el => { cfg.n = +el.dataset.v; drawConfig(); },
  "cfg-go": () => startSession(chooseIds(configIds(), cfg.n), { mode: cfg.mode, intro: cfg.mode !== "flip" }),
  "wcfg-b": el => { wcfg.band = +el.dataset.v; drawWordsConfig(); },
  "wcfg-d": el => { wcfg.dir = el.dataset.v; drawWordsConfig(); },
  "wcfg-m": el => { wcfg.mode = el.dataset.v; drawWordsConfig(); },
  "wcfg-n": el => { wcfg.n = +el.dataset.v; drawWordsConfig(); },
  "wcfg-go": () => startSession(chooseIds(shuffle(wordIds(wcfg.dir, wcfg.band >= 0 ? BANDS[wcfg.band] : [0, 500])), wcfg.n), { mode: wcfg.mode, intro: false }),
  quit: () => endSession(false),
  finish: () => endSession(true),
  redo: () => { const ids = sess.wrongIds; sess = null; startSession(ids, { mode: "type", intro: false }); },
  next: () => next(),
  check: () => answer($("#ans").value),
  dunno: () => { const q = sess.queue[sess.i]; if (!q.retry) grade(q.item, false); const inp = $("#ans"); inp.readOnly = true; inp.classList.add("no");
    $("#fbslot").innerHTML = feedbackHtml(q.item, "no", "") + `<button class="btn block" data-act="next" id="go" style="margin-top:12px">Continue</button>`;
    const acc = document.querySelector(".accents"); if (acc) acc.style.display = "none"; $("#go").focus(); },
  reveal: () => { const q = sess.queue[sess.i];
    $("#flip").innerHTML = `<div class="qcard"><div class="flipback">${esc(q.item.d)}</div>${q.item.x ? `<div class="hint">${esc(q.item.x)}</div>` : ""}</div>
      <div class="grid2" style="margin-top:12px"><button class="btn ghost" data-act="flip-no">Didn't know</button><button class="btn" data-act="flip-yes">Knew it</button></div>`; },
  "flip-yes": () => { const q = sess.queue[sess.i]; if (!q.retry) grade(q.item, true); next(); },
  "flip-no": () => { const q = sess.queue[sess.i]; if (!q.retry) grade(q.item, false); next(); },
  mc: el => {
    const q = sess.queue[sess.i], item = q.item;
    if (document.querySelector(".opt.ok, .opt.no")) return;
    const isRight = v => (item.kind === "w" || isSent(item) ? v === item.d : check(v, item.a) === "ok");
    const ok = isRight(el.dataset.v);
    if (!q.retry) grade(item, ok);
    document.querySelectorAll(".opt").forEach(b => { if (isRight(b.dataset.v)) b.classList.add("ok"); else if (b === el) b.classList.add("no"); });
    const fbHtml = feedbackHtml(item, ok ? "ok" : "no", el.dataset.v);
    document.querySelector(".opts").insertAdjacentHTML("afterend", fbHtml + `<button class="btn block" data-act="next" id="go">Continue</button>`);
    $("#go").focus();
  },
};
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]");
  if (el && !el.disabled) { e.preventDefault(); acts[el.dataset.act]?.(el); }
});
// umlaut keys keep the keyboard open
document.addEventListener("pointerdown", e => {
  const b = e.target.closest("[data-ins]"); if (!b) return;
  e.preventDefault();
  const inp = $("#ans"); if (!inp || inp.readOnly) return;
  const s = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? s;
  inp.value = inp.value.slice(0, s) + b.dataset.ins + inp.value.slice(en);
  inp.setSelectionRange(s + 1, s + 1); inp.focus();
});
document.addEventListener("keydown", e => {
  if (!sess || e.target.id === "ans") return;
  if (e.key === "Enter" && $("#go")) { e.preventDefault(); $("#go").click(); }
});

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
render();
