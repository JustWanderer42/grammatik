// Progress store: spaced repetition state per item, kept in localStorage and synced to Firestore.
const KEY = "grammatik-v1";
const DAY = 86400000;
// box → days until next review
export const INTERVALS = [0, 0.17, 1, 3, 7, 16, 35, 80];
export const KNOWN_BOX = 4;

let data = load();
let remote = null; // { saveChunk(name, payload), saveMeta(payload) }
let timer = null;
const listeners = new Set();

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)) || {};
    return { items: d.items || {}, log: d.log || {}, settings: { goal: 30, strict: false, needArticle: false, ...(d.settings || {}) }, dirty: d.dirty || [], metaDirty: !!d.metaDirty };
  } catch { return { items: {}, log: {}, settings: { goal: 30, strict: false, needArticle: false }, dirty: [], metaDirty: false }; }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
}
export const onChange = fn => (listeners.add(fn), () => listeners.delete(fn));
const emit = () => listeners.forEach(fn => fn());

export const chunkOf = id => (id.startsWith("v:") ? "v_" + id.split(":")[1] : id.split(":")[0] + (id.startsWith("g:") ? "_" + id.split(":")[1] : ""));
export const get = id => data.items[id];
export const all = () => data.items;
export const settings = () => data.settings;
export const log = () => data.log;
export const today = () => new Date().toLocaleDateString("sv"); // YYYY-MM-DD local

export function level(id) {
  const s = data.items[id];
  if (!s) return 0;           // new
  if (s.b >= 6) return 4;     // mastered
  if (s.b >= KNOWN_BOX) return 3; // known
  if (s.b >= 2) return 2;     // growing
  return 1;                   // learning
}
export const isDue = (id, now = Date.now()) => { const s = data.items[id]; return !!s && s.d <= now; };
export const struggling = id => { const s = data.items[id]; return !!s && s.s === 0 && s.b < KNOWN_BOX; };

export function grade(id, ok) {
  const now = Date.now();
  const s = data.items[id] || { b: 0, r: 0, w: 0 };
  if (ok) { s.b = Math.min(s.b + 1, INTERVALS.length - 1); s.r++; }
  else { s.b = 1; s.w++; }
  s.s = ok ? 1 : 0;
  s.l = now;
  s.d = now + INTERVALS[s.b] * DAY;
  data.items[id] = s;
  const t = today();
  data.log[t] = (data.log[t] || 0) + 1;
  markDirty(chunkOf(id));
  data.metaDirty = true;
  persist(); emit(); schedule();
}
export function setSetting(k, v) { data.settings[k] = v; data.metaDirty = true; persist(); emit(); schedule(); }
export function resetAll() {
  const chunks = new Set(Object.keys(data.items).map(chunkOf));
  data.items = {}; data.log = {};
  chunks.forEach(markDirty); data.metaDirty = true;
  persist(); emit(); schedule();
}
function markDirty(c) { if (!data.dirty.includes(c)) data.dirty.push(c); }

export function streak() {
  let n = 0; const d = new Date();
  if (!data.log[today()]) d.setDate(d.getDate() - 1); // today not done yet doesn't break the streak
  while (data.log[d.toLocaleDateString("sv")]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---- sync
export function attachRemote(r) { remote = r; if (r) schedule(0); }
function schedule(ms = 1500) { if (!remote) return; clearTimeout(timer); timer = setTimeout(flush, ms); }
export async function flush() {
  if (!remote || !navigator.onLine) return;
  const chunks = [...data.dirty];
  try {
    for (const c of chunks) {
      const items = {};
      for (const [id, s] of Object.entries(data.items)) if (chunkOf(id) === c) items[id] = s;
      await remote.saveChunk(c, items);
      data.dirty = data.dirty.filter(x => x !== c);
    }
    if (data.metaDirty) { await remote.saveMeta({ log: data.log, settings: data.settings }); data.metaDirty = false; }
    persist();
  } catch (e) { console.warn("sync failed", e); schedule(15000); }
}
// Merge what's in the cloud with what's on this device: the most recently practised version of each item wins.
export function mergeRemote(chunks, meta) {
  const seen = new Set();
  for (const [c, items] of Object.entries(chunks)) {
    for (const [id, s] of Object.entries(items || {})) {
      seen.add(id);
      const mine = data.items[id];
      if (!mine || (s.l || 0) > (mine.l || 0)) data.items[id] = s;
      else if ((mine.l || 0) > (s.l || 0)) markDirty(c);
    }
  }
  for (const id of Object.keys(data.items)) if (!seen.has(id)) markDirty(chunkOf(id));
  if (meta) {
    for (const [d, n] of Object.entries(meta.log || {})) data.log[d] = Math.max(data.log[d] || 0, n);
    if (meta.settings) data.settings = { ...data.settings, ...meta.settings };
  }
  data.metaDirty = true;
  persist(); emit(); schedule(500);
}
window.addEventListener("online", () => schedule(0));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
