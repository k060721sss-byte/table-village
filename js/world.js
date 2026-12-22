/* 탁자위의 마을 3D — 월드 생성 · 지형 텍스처 */
'use strict';

/* ───────── 월드 생성 ───────── */
// 타일 (x, y)의 지형은 노이즈 좌표 (x - W.ox, y - W.oy)로 정해진다. 탁자가 넓어져도 원래 땅은 그대로 이어진다.
let NZ = null;
function noiseFor(seed) { if (!NZ || NZ.seed !== seed) NZ = { seed, n1: makeNoise(seed), n2: makeNoise(seed + 77) }; return NZ; }
function genTile(w, i, x, y) {
  const { n1, n2 } = noiseFor(w.seed), nx = x - w.ox, ny = y - w.oy;
  const h = fbm(n1, nx * .11 + 3, ny * .11 + 5);
  w.hgt[i] = h; w.vr[i] = R() * 2 - 1;
  w.type[i] = h < w.wT ? 2 : h < w.sT ? 1 : h > w.hT ? 4 : 0;
  w.base[i] = clamp(.42 + (fbm(n2, nx * .09, ny * .09) - .5) * .7, .18, .78);
}
function finishTiles(w, isNew) {
  const { GW, n } = w;
  for (let i = 0; i < n; i++) if (w.type[i] === 2 && isNew(i)) {
    const x = i % GW, y = (i / GW) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const j = idx(x + dx, y + dy); if (j >= 0 && w.type[j] !== 2 && isNew(j)) w.base[j] = Math.min(.85, w.base[j] + .05);
    }
  }
  for (let i = 0; i < n; i++) if (isNew(i)) { w.moist[i] = w.type[i] === 2 ? 1 : w.base[i]; w.fuel[i] = (w.type[i] === 0 || w.type[i] === 4) ? 1 : 0; }
}
function newArrays(n) {
  return { type: new Uint8Array(n), moist: new Float32Array(n), base: new Float32Array(n), fire: new Float32Array(n), fuel: new Float32Array(n),
    burnt: new Float32Array(n), crater: new Float32Array(n), cw: new Float32Array(n), hgt: new Float32Array(n), vr: new Float32Array(n), wear: new Float32Array(n) };
}
const TILE_ARRAYS = ['type', 'moist', 'base', 'fire', 'fuel', 'burnt', 'crater', 'cw', 'hgt', 'vr', 'wear'];
function baseWorld(GW, GH) {
  const n = GW * GH;
  return Object.assign({
    GW, GH, n, BW: GW * TS, BH: GH * TS, M: 64, seed: 0, ox: 0, oy: 0,
    trees: [], bushes: [], houses: [], fields: [], blds: [], people: [], animals: [], rocks: [], parts: [], bolts: [], meteors: [], graves: [], tufts: [],
    cloud: { x: 0, y: 0, tx: 0, ty: 0, on: false, a: 0 }, shadows: [],
    time: DAY * .07, clock: 0, fireCount: 0, dirty: true, redrawT: 0, flash: 0, shake: 0,
    chron: [], popHist: [], g: newG(), quests: [], ev: null, dance: 0, faith: 80, lastAct: 0, idleWarned: false, dayNum: 1, lakeTiles: 0, level: 0, sessions: 1, total: 0, created: Date.now(),
    st: { births: 0, deaths: 0, maxPop: 2, houses: 0, throws: 0, bolts: 0, meteors: 0, blesses: 0, rain: 0, seeds: 0, sheep: 0, wolves: 0, humans: 0, ext: 0, kills: 0, offtable: 0, coffee: 0, cause: {} },
    logCd: {},
  }, newArrays(n));
}
function genWorld() {
  const portrait = false; // 화면 방향과 상관없이 탁자는 항상 가로
  const GW = portrait ? 24 : 52, GH = portrait ? 36 : 32, n = GW * GH;
  const w = W = baseWorld(GW, GH);
  w.seed = (R() * 1e9) | 0;
  // 높이 기준값 (처음 땅의 분포로 정하고, 넓어진 땅에도 같은 기준을 쓴다)
  const { n1 } = noiseFor(w.seed), hs = [];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) hs.push(fbm(n1, x * .11 + 3, y * .11 + 5));
  hs.sort((a, b) => a - b);
  w.wT = hs[Math.floor(n * .09)]; w.sT = hs[Math.floor(n * .13)]; w.hT = hs[Math.floor(n * .9)];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) genTile(w, y * GW + x, x, y);
  finishTiles(w, () => true);

  // 마을 자리: 가운데에 가깝고 물과 떨어진 풀밭
  let best = -1, bs = 1e9;
  for (let i = 0; i < n; i++) {
    if (w.type[i] !== 0) continue;
    const x = i % GW, y = (i / GW) | 0;
    let pen = 0;
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const j = idx(x + dx, y + dy); if (j < 0 || w.type[j] === 2) pen += 6; }
    const s = hyp(x - GW / 2, (y - GH / 2) * 1.1) + pen;
    if (s < bs) { bs = s; best = i; }
  }
  const cx = ((best % GW) + .5) * TS, cy = (((best / GW) | 0) + .5) * TS;
  V = { name: pick(VNAMES), cx, cy };
  populate(() => true, portrait ? 10 : 15);
  // 처음 두 사람
  w.people.push(newPerson(cx - 14, cy + 8, false));
  w.people.push(newPerson(cx + 14, cy + 6, false));
  finishWorld();
}
// 나무·덤불·바위·양 뿌리기 (inNew(i): 이번에 새로 생긴 타일인지)
function populate(inNew, nBush) {
  const w = W, { GW, n } = w, { n2 } = noiseFor(w.seed), cx = V.cx, cy = V.cy;
  for (let i = 0; i < n; i++) {
    if (!inNew(i) || (w.type[i] !== 0 && w.type[i] !== 4)) continue;
    const x = i % GW, y = (i / GW) | 0, f = fbm(n2, (x - w.ox) * .16 + 10, (y - w.oy) * .16 + 3);
    if ((f > .56 && R() < .42) || R() < .022) {
      const tx = (x + .5) * TS + rand(-5, 5), ty = (y + .5) * TS + rand(-5, 5);
      if (hyp(tx - cx, ty - cy) < 72) continue;
      if (w.trees.some(t => hyp(t.x - tx, t.y - ty) < 11)) continue;
      w.trees.push(newTree(tx, ty, rand(.55, 1), w.type[i] === 4 || R() < .3));
    }
  }
  for (let k = 0, c = 0; k < nBush * 14 && c < nBush; k++) {
    const i = (R() * n) | 0; if (!inNew(i)) continue;
    const x = ((i % GW) + R()) * TS, y = (((i / GW) | 0) + R()) * TS;
    if (!onBoard(x, y, 14) || !groundOk(x, y) || hyp(x - cx, y - cy) < 60) continue;
    if (w.trees.some(t => hyp(t.x - x, t.y - y) < 12) || w.bushes.some(b => hyp(b.x - x, b.y - y) < 16)) continue;
    w.bushes.push({ x, y, berries: 3, t: 0 }); c++;
  }
  for (let i = 0; i < n; i++) if (inNew(i) && w.type[i] === 4 && R() < (w.ox ? .12 : .22)) {
    const x = ((i % GW) + .5) * TS + rand(-4, 4), y = (((i / GW) | 0) + .5) * TS + rand(-4, 4);
    if (!w.trees.some(t => hyp(t.x - x, t.y - y) < 9)) w.rocks.push(newRock(x, y));
  }
  for (let k = 0, c = 0; k < 200 && c < 5; k++) {
    const i = (R() * n) | 0; if (!inNew(i)) continue;
    const x = ((i % GW) + .5) * TS, y = (((i / GW) | 0) + .5) * TS;
    if (!onBoard(x, y, 16) || !groundOk(x, y) || hyp(x - cx, y - cy) < 80) continue;
    w.animals.push(newAnimal('sheep', x, y)); c++;
  }
}
// 저장된 것을 불러온 뒤에도 부르는 마무리 (잔디결, 구름 그림자, 탁자 소품, 지형 캔버스)
function finishWorld() {
  const w = W, { GW, n } = w, portrait = w.GH > w.GW;
  w.tufts = [];
  for (let i = 0; i < n; i++) if (w.type[i] === 0 || w.type[i] === 4) for (let k = 0; k < 3; k++)
    w.tufts.push([i, ((i % GW) + R()) * TS, (((i / GW) | 0) + R()) * TS, rand(-1.5, 1.5)]);
  w.shadows = [];
  for (let k = 0; k < 3; k++) w.shadows.push({ x: rand(-200, w.BW), y: rand(0, w.BH), r: rand(60, 110), v: rand(5, 9) });
  w.mug = { x: w.BW + 32, y: portrait ? -26 : 30, r: 22 };
  w.memoR = { x: -58, y: w.BH - 60, w: 46, h: 46 };
  w.rock0 = w.rock0 || w.rocks.length;
  initTerrainCanvas();
}
// 탁자보 펼치기: 사방으로 (ax, ay) 타일씩 땅이 늘어난다
function expandBoard(ax, ay) {
  const o = W, GW = o.GW + ax * 2, GH = o.GH + ay * 2, n = GW * GH, A = newArrays(n);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x, ox = x - ax, oy = y - ay;
    if (ox >= 0 && oy >= 0 && ox < o.GW && oy < o.GH) { const j = oy * o.GW + ox; for (const k of TILE_ARRAYS) A[k][i] = o[k][j]; }
  }
  const dx = ax * TS, dy = ay * TS;
  Object.assign(o, A, { GW, GH, n, BW: GW * TS, BH: GH * TS, ox: o.ox + ax, oy: o.oy + ay });
  const isNew = i => { const x = i % GW, y = (i / GW) | 0; return x < ax || y < ay || x >= GW - ax || y >= GH - ay; };
  for (let i = 0; i < n; i++) if (isNew(i)) genTile(o, i, i % GW, (i / GW) | 0);
  finishTiles(o, isNew);
  const seen = new Set();
  const mv = e => { if (!e || seen.has(e)) return; seen.add(e); e.x += dx; e.y += dy; if (e.tx !== undefined) { e.tx += dx; e.ty += dy; } if (e.sleepSpot) e.sleepSpot = null; };
  for (const arr of [o.trees, o.bushes, o.houses, o.fields, o.blds, o.rocks, o.people, o.animals, o.graves]) arr.forEach(mv);
  for (const p of o.people) { releaseTask(p); }
  V.cx += dx; V.cy += dy; o.cloud.x += dx; o.cloud.y += dy; o.cloud.tx += dx; o.cloud.ty += dy;
  o.parts = []; o.bolts = []; o.meteors = [];
  o.rock0 = 0; populate(isNew, 8); o.rock0 = o.rocks.length;
  finishWorld();
  W.hDirty = true; W.dirty = true;
}
const idx = (x, y) => (x < 0 || y < 0 || x >= W.GW || y >= W.GH) ? -1 : y * W.GW + x;
const tileAt = (x, y) => idx(Math.floor(x / TS), Math.floor(y / TS));
const onBoard = (x, y, m = 0) => x >= m && y >= m && x <= W.BW - m && y <= W.BH - m;
const onTable = (x, y) => x >= -W.M && y >= -W.M && x <= W.BW + W.M && y <= W.BH + W.M;
function groundOk(x, y) { const i = tileAt(x, y); return i >= 0 && W.type[i] !== 2 && W.fire[i] < .05 && W.cw[i] < .3; }
function newTree(x, y, g, pine) {
  const puffs = []; for (let k = 0; k < 4; k++) puffs.push([rand(-4, 4), rand(-3, 2), rand(.55, .8)]);
  return { x, y, growth: g, pine, puffs, burning: 0, charred: false, charT: 0, res: null, sway: R() * TAU };
}
function newRock(x, y) { const pts = []; const s = rand(3.5, 6.5); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; pts.push([Math.cos(a) * s * rand(.8, 1.15), Math.sin(a) * s * .62 * rand(.8, 1.15)]); } return { x, y, s, pts }; }
function newAnimal(kind, x, y) {
  return { kind, id: ++uid, x, y, z: 0, vx: 0, vy: 0, vz: 0, face: R() < .5 ? -1 : 1, walk: 0, tx: x, ty: y, t: rand(0, 3),
    hp: 1, life: kind === 'wolf' ? 80 : 0, atk: 0, eat: 0, target: null, held: false, air: false, falling: false, fallT: 0, daze: 0, swim: false, moving: false, gone: false, bubble: null };
}
function uniqueName() {
  const used = new Set(W.people.map(p => p.name));
  const free = NAMES.filter(n => !used.has(n));
  if (free.length) return pick(free);
  const b = pick(NAMES), sfx = EN_ON ? ['', '', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'] : null;
  const nm = k => EN_ON ? b + (sfx[k] || ' ' + k) : b + ' ' + k + '세';
  let k = 2; while (used.has(nm(k))) k++; return nm(k);
}
function newPerson(x, y, child) {
  return { kind: 'p', id: ++uid, name: uniqueName(), x, y, z: 0, vx: 0, vy: 0, vz: 0, task: null, hp: 1, age: child ? 0 : 1,
    love: .3, fear: .1, carry: null, q: null, home: null, face: 1, walk: 0, bubble: null, daze: 0, inside: false, held: false, air: false, falling: false, fallT: 0,
    tunic: pick(TUNICS), hair: pick(HAIRS), skin: pick(SKINS), burn: 0, swim: false, speak: rand(4, 12), moving: false, gone: false, char: 0, kneel: 0, fleeT: 0, born: W ? W.clock : 0 };
}

/* ───────── 지형 그리기 ───────── */
let lowC, lowX, terC, terX, grainPat;
let TQ = 2;
function initTerrainCanvas() {
  lowC = document.createElement('canvas'); lowC.width = W.GW; lowC.height = W.GH; lowX = lowC.getContext('2d');
  TQ = Math.min(2, 2048 / Math.max(W.BW, W.BH));
  terC = document.createElement('canvas'); terC.width = Math.round(W.BW * TQ); terC.height = Math.round(W.BH * TQ); terX = terC.getContext('2d');
  const g = document.createElement('canvas'); g.width = g.height = 96; const gx = g.getContext('2d');
  for (let k = 0; k < 900; k++) { gx.fillStyle = R() < .5 ? `rgba(0,0,0,${rand(.03, .09)})` : `rgba(255,255,230,${rand(.03, .08)})`; gx.fillRect(R() * 96, R() * 96, rand(.6, 2), rand(.6, 2)); }
  grainPat = terX.createPattern(g, 'repeat');
  W.dirty = true;
}
const C = { dry: [206, 188, 100], lush: [92, 160, 70], sand: [228, 210, 152], dirt: [152, 118, 80], burnt: [58, 50, 46], hill: [140, 148, 104],
  wD: [44, 116, 168], wS: [98, 178, 208], fire: [255, 118, 40], road: [184, 150, 104], road2: [170, 162, 148] };
// 계절 색: g 땅, a 세기, leaf 나뭇잎 네 단계 (없으면 여름 초록)
const TINT = { spring: { g: [150, 196, 96], a: .28, leaf: [0xd98aa8, 0xe8a2bc, 0xf2b9cd, 0xf9d3df] }, summer: null,
  autumn: { g: [204, 160, 74], a: .42, leaf: [0xa8482a, 0xc8642c, 0xdc8a34, 0xe8ae48] }, winter: { g: [238, 243, 248], a: .8, leaf: [0x8fa39c, 0xb4c4c2, 0xd6e0e2, 0xf4f8fa] } };
let seasonTint = null;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function tileRGB(i) {
  const t = W.type[i]; let c;
  if (t === 2) { c = mix(C.wS, C.wD, clamp((W.wT - W.hgt[i]) * 9 + .25, 0, 1)); return c; }
  if (t === 1) c = C.sand;
  else if (t === 3) c = mix(C.dirt, [112, 86, 60], W.crater[i] * .6);
  else { c = mix(C.dry, C.lush, clamp((W.moist[i] - .15) / .55, 0, 1)); if (t === 4) c = mix(c, C.hill, .55); if (seasonTint) c = mix(c, seasonTint.g, seasonTint.a * (.8 + W.vr[i] * .25)); }
  const v = 1 + W.vr[i] * .05; c = [c[0] * v, c[1] * v, c[2] * v];
  if (W.wear[i] > .25 && t !== 3) c = mix(c, W.level >= 16 ? C.road2 : C.road, clamp((W.wear[i] - .25) * 1.6, 0, .85));
  if (W.cw[i] > 0) c = mix(c, C.wS, clamp(W.cw[i], 0, 1) * .75);
  if (W.burnt[i] > 0) c = mix(c, C.burnt, clamp(W.burnt[i] * 1.25, 0, 1) * .92);
  if (W.fire[i] > 0) c = mix(c, C.fire, W.fire[i] * .6);
  return c;
}
function renderTerrain() {
  const { GW, GH, n } = W, id = lowX.createImageData(GW, GH), d = id.data;
  for (let i = 0; i < n; i++) { const c = tileRGB(i); d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
  lowX.putImageData(id, 0, 0);
  terX.setTransform(1, 0, 0, 1, 0, 0);
  terX.imageSmoothingEnabled = true; terX.imageSmoothingQuality = 'high';
  terX.drawImage(lowC, 0, 0, GW, GH, 0, 0, terC.width, terC.height);
  terX.setTransform(TQ, 0, 0, TQ, 0, 0);
  // 잔디결
  terX.beginPath();
  for (const [i, x, y, s] of W.tufts) {
    if (W.type[i] === 3 || W.type[i] === 2 || W.burnt[i] > .4 || W.wear[i] > .5) continue;
    terX.moveTo(x, y); terX.lineTo(x + s, y - 3);
    terX.moveTo(x + 1.5, y); terX.lineTo(x + 1.5 + s * .5, y - 2.4);
  }
  terX.strokeStyle = 'rgba(30,60,20,.2)'; terX.lineWidth = .7; terX.stroke();
  // 재
  terX.fillStyle = 'rgba(20,18,16,.35)';
  for (let i = 0; i < n; i++) if (W.burnt[i] > .3) { const x = (i % GW) * TS, y = ((i / GW) | 0) * TS; for (let k = 0; k < 3; k++) terX.fillRect(x + ((i * 7 + k * 5) % 15), y + ((i * 3 + k * 11) % 15), 1.4, 1.4); }
  // 물가 반짝임 테두리
  terX.strokeStyle = 'rgba(255,255,255,.12)'; terX.lineWidth = 1;
  terX.fillStyle = grainPat; terX.setTransform(1, 0, 0, 1, 0, 0); terX.fillRect(0, 0, terC.width, terC.height);
  W.dirty = false;
  onTerrainRedraw();
}
