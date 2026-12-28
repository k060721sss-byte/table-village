/* 탁자위의 마을 3D — 저장 · 불러오기 (마을은 브라우저에 남고, 다음에 와도 이어진다) */
'use strict';

const SAVE_KEY = 'tv_save_v1';
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
// 0~1 범위 배열은 1바이트로, 높이는 2바이트로 줄여 담는다
const TILE_ENC = { moist: [0, 1], base: [0, 1], fuel: [0, 1], burnt: [0, 1], crater: [0, 1], cw: [0, 1], vr: [-1, 1], wear: [0, 1] };

function snapshot() {
  const w = W, tiles = { type: b64(w.type) };
  for (const [k, [lo, hi]] of Object.entries(TILE_ENC)) tiles[k] = b64(Uint8Array.from(w[k], v => clamp(Math.round((v - lo) / (hi - lo) * 255), 0, 255)));
  tiles.hgt = b64(new Uint8Array(Uint16Array.from(w.hgt, v => clamp(Math.round(v * 65535), 0, 65535)).buffer));
  const houses = w.houses.filter(h => !h.gone);
  const site = s => { const o = { x: r1(s.x), y: r1(s.y), b: s.built ? 1 : 0, lv: s.lv, pe: Math.round(s.pend) }; if (!s.built) Object.assign(o, { t0: Math.round(s.t0), t1: Math.round(s.t1), ln: Math.round(s.len), ct: Math.round(s.cut || 0), fx: s.fix ? 1 : 0 }); return o; };
  return {
    v: 2, GW: w.GW, GH: w.GH, seed: w.seed, ox: w.ox, oy: w.oy, wT: w.wT, sT: w.sT, hT: w.hT, tiles,
    time: r1(w.time), dayNum: w.dayNum, faith: r1(w.faith), level: w.level, lakeTiles: w.lakeTiles, rock0: w.rock0, bellDay: w.bellDay || 0,
    total: Math.round(w.total + w.clock - (w.savedClock || 0)), sessions: w.sessions, created: w.created, saved: Date.now(),
    st: w.st, chron: w.chron.slice(-80), popHist: w.popHist.slice(-300),
    g: Object.assign({}, w.g, { coin: Math.floor(w.g.coin), mood: r1(w.g.mood), gift: Math.round(w.g.gift) }), found: w.found || {},
    V: { name: V.name, cx: r1(V.cx), cy: r1(V.cy) },
    trees: w.trees.map(t => [r1(t.x), r1(t.y), r2(t.growth), t.pine ? 1 : 0, t.charred ? 1 : 0]),
    bushes: w.bushes.map(b => [r1(b.x), r1(b.y), b.berries]),
    rocks: w.rocks.map(r => [r1(r.x), r1(r.y), r1(r.s)]),
    fields: w.fields.map(site),
    houses: houses.map(h => Object.assign(site(h), { roof: h.roof })),
    blds: w.blds.filter(b => !b.gone).map(b => Object.assign(site(b), { k: b.kind, rot: r2(b.rot || 0) })),
    people: w.people.filter(p => !p.gone && !p.falling && !p.thief && !p.expel).map(p => ({
      n: p.name, x: r1(clamp(p.x, -40, w.BW + 40)), y: r1(clamp(p.y, -40, w.BH + 40)), a: r2(p.age), hp: r2(p.hp), l: r2(p.love), f: r2(p.fear),
      t: p.tunic, hr: p.hair, s: p.skin, home: houses.indexOf(p.home), c: p.char > 0 ? 1 : 0, tr: p.traveler ? 1 : 0 })),
    animals: w.animals.filter(a => !a.gone && !a.falling && !a.q && a.kind === 'sheep').map(a => [r1(clamp(a.x, 0, w.BW)), r1(clamp(a.y, 0, w.BH)), r2(a.lamb || 0)]),
  };
}

/* 예전 마을(v1: 8단계, 나무·돌·식량)을 지금 방식으로 옮긴다. 마을 모습은 그대로 두고 단계만 비슷한 자리로 */
function fromV1(d) {
  const lv = d.level || 0, st = [1, 3, 9, 14, 17, 20, 21, 22][Math.min(7, lv)], g = newG(), done = s => s && s.b, sh = d.shrine ? [Object.assign({ k: 'shrine' }, d.shrine)] : [];
  const o = Object.assign({}, d, { v: 2, level: st - 1, g });
  if (lv >= 3) g.done.exp1 = 1; if (lv >= 5) g.done.exp2 = 1; if (lv >= 6) g.done.exp3 = 1;
  const cap = (l, k) => l.filter(done).slice(0, BLD[k].max(MAX_ST)).map(s => ({ x: s.x, y: s.y, b: 1, lv: Math.max(1, lvCap(k, st) - 2), roof: s.roof }));
  o.houses = cap(d.houses, 'house'); o.fields = cap(d.fields, 'field');
  o.blds = [...(d.blds || []), ...sh].filter(b => done(b) && BLD[b.k]).map(b => ({ x: b.x, y: b.y, b: 1, k: b.k, rot: b.rot, lv: Math.max(1, Math.min(8, lvCap(b.k, st) - 2)) }));
  g.coin = Math.round(Q(st) * 6 + 60); g.seen = d.saved || nowMs(); g.hist = { 1: d.created || nowMs(), [st]: nowMs() }; g.moved = 1; return o;
}
/* 30단계짜리 저장(g.ver 없음)을 35단계로: 새 단계가 끼어든 만큼 뒤로 민다. 건물 레벨은 그대로 */
const upSt = s => s <= 3 ? s : s === 4 ? 5 : s === 5 ? 7 : s === 6 ? 9 : s === 7 ? 10 : s <= 28 ? s + 4 : s === 29 ? 34 : 35;
function toV3(d) {
  const a = (d.level || 0) + 1, b = upSt(a), g = Object.assign({}, d.g, { ver: 3, cnt: {}, laws: [], hist: {} });
  for (const k in d.g.hist || {}) g.hist[upSt(+k)] = d.g.hist[k]; g.coin = Math.round((g.coin || 0) * Q(b) / Q(a)); if (b >= 4) g.moved = 1;
  return Object.assign({}, d, { level: b - 1, g });
}
function restore(d) {
  if (d.v === 1) d = fromV1(d); if (d.g && !d.g.ver) d = toV3(d);
  const w = W = baseWorld(d.GW, d.GH);
  Object.assign(w, { seed: d.seed, ox: d.ox, oy: d.oy, wT: d.wT, sT: d.sT, hT: d.hT, time: d.time, dayNum: d.dayNum, faith: d.faith, level: d.level || 0,
    lakeTiles: d.lakeTiles || 0, rock0: d.rock0, bellDay: d.bellDay, total: d.total || 0, sessions: (d.sessions || 1) + 1, created: d.created || Date.now(),
    st: Object.assign(w.st, d.st), chron: d.chron || [], popHist: d.popHist || [] });
  w.type.set(unb64(d.tiles.type));
  for (const [k, [lo, hi]] of Object.entries(TILE_ENC)) if (d.tiles[k]) { const u = unb64(d.tiles[k]); for (let i = 0; i < w.n; i++) w[k][i] = lo + u[i] / 255 * (hi - lo); }
  const hb = unb64(d.tiles.hgt), h16 = new Uint16Array(hb.buffer, hb.byteOffset, hb.byteLength / 2);
  for (let i = 0; i < w.n; i++) w.hgt[i] = h16[i] / 65535;
  V = { name: d.V.name, cx: d.V.cx, cy: d.V.cy }; w.found = d.found || {};
  const base = newG(); w.g = Object.assign(base, d.g || {}, { tot: Object.assign(base.tot, d.g && d.g.tot) });
  const site = (s, kind, o) => newB(kind, s.x, s.y, s.lv || 1, Object.assign({ built: !!s.b, pend: s.pe || 0, t0: s.t0 || 0, t1: s.t1 || 0, len: s.ln || 0, cut: s.ct || 0, fix: !!s.fx }, o));
  w.trees = d.trees.map(([x, y, g, pine, ch]) => { const t = newTree(x, y, g, !!pine); t.charred = !!ch; return t; });
  w.bushes = d.bushes.map(([x, y, b]) => ({ x, y, berries: b, t: 0 }));
  w.rocks = d.rocks.map(([x, y, s]) => { const r = newRock(x, y); r.s = s; return r; });
  d.fields.forEach(f => site(f, 'field')); d.houses.forEach(h => site(h, 'house', { roof: h.roof })); (d.blds || []).forEach(b => BLD[b.k] && site(b, b.k, { rot: b.rot || 0 }));
  w.people = d.people.map(q => {
    const p = newPerson(q.x, q.y, q.a < 1);
    Object.assign(p, { name: q.n, age: q.a, hp: q.hp, love: q.l, fear: q.f, tunic: q.t, hair: q.hr, skin: q.s, char: q.c ? 10 : 0, traveler: !!q.tr, born: 0 });
    p.home = q.home >= 0 ? w.houses[q.home] || null : null;
    return p;
  });
  w.animals = d.animals.map(([x, y, l]) => { const a = newAnimal('sheep', x, y); if (l) a.lamb = l; return a; });
  finishWorld();
}

function saveGame() {
  if (!W || !started || window.VISIT || W.wiped) return false;
  try { const d = snapshot(); localStorage.setItem(SAVE_KEY, JSON.stringify(d)); W.total = d.total; W.savedClock = W.clock; return true; }
  catch (e) { console.warn('저장 실패', e); return false; }
}
function loadSave() {
  try { const s = localStorage.getItem(SAVE_KEY); if (!s) return null; const d = JSON.parse(s); return d && (d.v === 1 || d.v === 2) ? d : null; }
  catch (e) { return null; }
}
// HUD 💾: 저장하고 5분만 홈으로
function saveAndExit() {
  const ok = saveGame();
  toast(ok ? '💾 저장했어요<small>다음에 와서 이어서 다스리세요</small>' : '저장하지 못했어요 🥲', 1400);
  if (ok) setTimeout(() => { location.href = '/'; }, 900);
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
let saveT = 15;
function autosave(dt) { saveT -= dt; if (saveT <= 0) { saveT = 15; saveGame(); } }
addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
addEventListener('pagehide', () => saveGame());
// 5분만 계정에서 다른 기기의 마을을 받아 왔을 때 (메인 사이트 저장소의 account.js가 localStorage를 바꾼 뒤 보냄)
document.addEventListener('acct:changed', e => {
  if ((e.detail && !e.detail.includes('table-village')) || window.VISIT) return;
  try { found = JSON.parse(localStorage.getItem('tv_disc_v1') || '{}') || {}; } catch (_) { found = {}; }
  const d = loadSave();
  if (!W || (d && started && d.created === W.created && (d.total || 0) <= Math.round(W.total + W.clock - (W.savedClock || 0)))) return; // 지금 하던 마을 그대로
  if (started) { W.wiped = true; location.reload(); } // wiped: 나가면서 옛 마을로 덮어쓰지 않게
  else { newGame(); showStart(); }
});
