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
  const site = s => ({ x: r1(s.x), y: r1(s.y), b: s.built ? 1 : 0, p: r2(s.progress), wi: s.woodIn, si: s.stoneIn || 0, ask: s.ask ? 1 : 0 });
  return {
    v: 1, GW: w.GW, GH: w.GH, seed: w.seed, ox: w.ox, oy: w.oy, wT: w.wT, sT: w.sT, hT: w.hT, tiles,
    time: r1(w.time), dayNum: w.dayNum, faith: r1(w.faith), level: w.level, lakeTiles: w.lakeTiles, rock0: w.rock0, bellDay: w.bellDay || 0,
    total: Math.round(w.total + w.clock - (w.savedClock || 0)), sessions: w.sessions, created: w.created, saved: Date.now(),
    st: w.st, chron: w.chron.slice(-80), popHist: w.popHist.slice(-300),
    V: { name: V.name, cx: r1(V.cx), cy: r1(V.cy), wood: Math.floor(V.wood), food: Math.floor(V.food), stone: Math.floor(V.stone), known: V.known || {} },
    trees: w.trees.map(t => [r1(t.x), r1(t.y), r2(t.growth), t.pine ? 1 : 0, t.charred ? 1 : 0]),
    bushes: w.bushes.map(b => [r1(b.x), r1(b.y), b.berries]),
    rocks: w.rocks.map(r => [r1(r.x), r1(r.y), r1(r.s)]),
    fields: w.fields.filter(f => !f.gone).map(f => Object.assign(site(f), { g: r2(f.growth) })),
    houses: houses.map(h => Object.assign(site(h), { roof: h.roof, tier: h.tier || 0, upg: h.upg ? 1 : 0, hp: r2(h.hp) })),
    blds: w.blds.filter(b => !b.gone).map(b => Object.assign(site(b), { k: b.kind, rot: r2(b.rot || 0) })),
    shrine: V.shrine && !V.shrine.gone ? site(V.shrine) : null,
    people: w.people.filter(p => !p.gone && !p.falling).map(p => ({
      n: p.name, x: r1(clamp(p.x, -40, w.BW + 40)), y: r1(clamp(p.y, -40, w.BH + 40)), a: r2(p.age), h: r2(p.hunger), hp: r2(p.hp), l: r2(p.love), f: r2(p.fear),
      t: p.tunic, hr: p.hair, s: p.skin, home: houses.indexOf(p.home), c: p.char > 0 ? 1 : 0, tr: p.traveler ? 1 : 0 })),
    animals: w.animals.filter(a => !a.gone && !a.falling && a.kind === 'sheep').map(a => [r1(clamp(a.x, 0, w.BW)), r1(clamp(a.y, 0, w.BH)), r2(a.lamb || 0)]),
  };
}

function restore(d) {
  const w = W = baseWorld(d.GW, d.GH);
  Object.assign(w, { seed: d.seed, ox: d.ox, oy: d.oy, wT: d.wT, sT: d.sT, hT: d.hT, time: d.time, dayNum: d.dayNum, faith: d.faith, level: d.level || 0,
    lakeTiles: d.lakeTiles || 0, rock0: d.rock0, bellDay: d.bellDay, total: d.total || 0, sessions: (d.sessions || 1) + 1, created: d.created || Date.now(),
    st: Object.assign(w.st, d.st), chron: d.chron || [], popHist: d.popHist || [] });
  w.type.set(unb64(d.tiles.type));
  for (const [k, [lo, hi]] of Object.entries(TILE_ENC)) if (d.tiles[k]) { const u = unb64(d.tiles[k]); for (let i = 0; i < w.n; i++) w[k][i] = lo + u[i] / 255 * (hi - lo); }
  const hb = unb64(d.tiles.hgt), h16 = new Uint16Array(hb.buffer, hb.byteOffset, hb.byteLength / 2);
  for (let i = 0; i < w.n; i++) w.hgt[i] = h16[i] / 65535;
  V = Object.assign({ sites: [], shrine: null, known: {}, cool: {} }, d.V); V.cool = {};
  const site = (s, kind, extra) => {
    const B = BUILD[kind];
    const o = Object.assign({ kind, x: s.x, y: s.y, built: !!s.b, progress: s.p, woodIn: s.wi, woodNeed: B.wood, stoneIn: s.si || 0, stoneNeed: B.stone, buildTime: B.time, gone: false, res: null }, extra);
    if (!o.built) { V.sites.push(o); if (s.ask) { o.ask = true; o.askT = 0; o.askAge = 0; } }
    return o;
  };
  w.trees = d.trees.map(([x, y, g, pine, ch]) => { const t = newTree(x, y, g, !!pine); t.charred = !!ch; return t; });
  w.bushes = d.bushes.map(([x, y, b]) => ({ x, y, berries: b, t: 0 }));
  w.rocks = d.rocks.map(([x, y, s]) => { const r = newRock(x, y); r.s = s; return r; });
  w.fields = d.fields.map(f => site(f, 'field', { growth: f.g }));
  w.houses = d.houses.map(h => { const o = site(h, 'house', { roof: h.roof, tier: h.tier || 0, hp: h.hp || 1, burning: false }); if (h.upg) { const kn = V.known.upgrade; V.known.upgrade = false; startUpgrade(o); V.known.upgrade = kn; if (h.ask) Object.assign(o, { ask: true, askT: 0, askAge: 0 }); } return o; });
  w.blds = (d.blds || []).map(b => site(b, b.k, { rot: b.rot || 0 }));
  if (d.shrine) V.shrine = site(d.shrine, 'shrine');
  w.people = d.people.map(q => {
    const p = newPerson(q.x, q.y, q.a < 1);
    Object.assign(p, { name: q.n, age: q.a, hunger: q.h, hp: q.hp, love: q.l, fear: q.f, tunic: q.t, hair: q.hr, skin: q.s, char: q.c ? 10 : 0, traveler: !!q.tr, born: 0 });
    p.home = q.home >= 0 ? w.houses[q.home] || null : null;
    return p;
  });
  w.animals = d.animals.map(([x, y, l]) => { const a = newAnimal('sheep', x, y); if (l) a.lamb = l; return a; });
  finishWorld();
}

function saveGame() {
  if (!W || !started || window.VISIT) return false;
  try { const d = snapshot(); localStorage.setItem(SAVE_KEY, JSON.stringify(d)); W.total = d.total; W.savedClock = W.clock; return true; }
  catch (e) { console.warn('저장 실패', e); return false; }
}
function loadSave() {
  try { const s = localStorage.getItem(SAVE_KEY); if (!s) return null; const d = JSON.parse(s); return d && d.v === 1 ? d : null; }
  catch (e) { return null; }
}
// HUD 💾: 저장하고 5분만 홈으로
function saveAndExit() {
  const ok = saveGame();
  toast(ok ? '💾 저장했어요<small>다음에 와서 이어서 다스리세요</small>' : '저장하지 못했어요 🥲', 1400);
  if (ok) setTimeout(() => { location.href = '/'; }, 900);
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
let saveT = 20;
function autosave(dt) { saveT -= dt; if (saveT <= 0) { saveT = 20; saveGame(); } }
addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
addEventListener('pagehide', () => saveGame());
