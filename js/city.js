/* 탁자위의 마을 — 36단계부터의 도시: 돌길 · 가로등 · 자동차 · 하늘에서 내려온 물건 · 비행기 항로 · 의자와 다리 · 집사 · 후 불기 · 도장 */
'use strict';

/* ───────── 모형 받기 ─────────
   36단계부터 쓰는 모형은 assets/models2.bin 에 따로 있다. 30단계쯤부터 뒤에서 미리 받는다 */
let cityReq = null;
const cityOk = () => !!MD.hotel;
function needCity() {
  if (cityOk() || cityReq) return cityReq;
  return cityReq = loadModels(fetch(`assets/models2.bin?v=${window.VER || ''}`)).then(() => { // 급한 대로 세워 둔 비계를 진짜 모형으로
    if (!world3) return; for (const o of world3.blds.values()) o.dirty = true;
    cityDirty(); for (const [h, o] of world3.houses) if (o.tier > 6) { o.g.removeFromParent(); freeG(o.g); world3.houses.delete(h); } buildRelics();
  }).catch(e => { cityReq = null; console.warn('도시 모형', e); });
}

/* ───────── 정해진 자리 ───────── */
const BRX = () => relicSlot(relicRow() + relicRow() / 2 - 1).x / 2 + relicSlot(relicRow() + relicRow() / 2).x / 2; // 다리는 위쪽 잡동사니 줄의 가운데 틈으로
const spotFix = k => k === 'runway' ? { x: -32, y: W.BH * .42 } : k === 'sunlamp' ? { x: W.BW + 37, y: 112 } : { x: W.BW + 46, y: W.BH * .62 };
const CHAIR = () => ({ x: BRX(), y: -392, top: -50 }); // 의자 앉는 자리 (세상 좌표 x, z, 높이)
const lit = () => hasBld('power') && !W.quests.some(q => q.type === 'blackout'); // 밤에 불이 들어오나
const blackout = () => W.quests.some(q => q.type === 'blackout');

/* ───────── 돌길 ─────────
   건물 문 앞마다 모닥불 둘레 광장에서 뻗은 길로 잇는다. 이미 난 길을 따라가는 것이 더 싸서 저절로 큰길이 생긴다 */
let roadT = 0, ROAD = null; // { paths: [{ p: [[x, y]…], j: 이어진 길, ji: 그 길의 몇 번째 점 }], mask }
function cityDirty() { roadT = .6; }
const LANES = [[.5, .95], [.93, .82], [.07, .78], [.93, .2], [.08, .16], [.3, .95], [.7, .95], [.93, .5], [.35, .06], [.66, .06], [.06, .5], [.82, .95]];
const onRoad = (x, y) => { if (!ROAD || !ROAD.mask) return false; const i = tileAt(x, y); return i >= 0 && ROAD.mask[i] > 0; };
function roadNodes() {
  const l = allB().filter(b => b.kind !== 'field' && !BLD[b.kind].fix).map(b => ({ x: b.x, y: Math.min(W.BH - 6, b.y + bR(b.kind) * .86 + 5), b }));
  if (hasBld('runway')) l.push({ x: 7, y: spotFix('runway').y + 60 }); if (hasBld('lift')) l.push({ x: W.BW - 7, y: spotFix('lift').y }); if (W.g.done.bridge1) l.push({ x: BRX(), y: 6 });
  return l.sort((a, b) => hyp(a.x - V.cx, a.y - V.cy) - hyp(b.x - V.cx, b.y - V.cy));
}
function planRoads() {
  const { GW, GH, n } = W, block = new Uint8Array(n), soft = new Float32Array(n), mask = new Uint8Array(n), own = new Map(), paths = [];
  for (let i = 0; i < n; i++) if (W.type[i] === 2) block[i] = 2;
  for (const b of allB()) { if (BLD[b.kind].fix) continue; const r = bR(b.kind) * .92; for (let ty = Math.max(0, (b.y - r) / TS | 0); ty <= Math.min(GH - 1, (b.y + r) / TS | 0); ty++) for (let tx = Math.max(0, (b.x - r) / TS | 0); tx <= Math.min(GW - 1, (b.x + r) / TS | 0); tx++) { const d = hyp((tx + .5) * TS - b.x, (ty + .5) * TS - b.y) / r; if (d < 1) { const i = ty * GW + tx; soft[i] = Math.max(soft[i], d < .55 ? 9 : 2.5); } } }
  const cell = (x, y) => clamp(y / TS | 0, 0, GH - 1) * GW + clamp(x / TS | 0, 0, GW - 1), pos = i => [(i % GW + .5) * TS, ((i / GW | 0) + .5) * TS];
  // 광장: 모닥불을 도는 둥근 길
  const ring = []; for (let k = 0; k <= 28; k++) { const a = k / 28 * TAU; ring.push([V.cx + Math.cos(a) * 31, V.cy + Math.sin(a) * 27]); }
  paths.push({ p: ring, loop: true }); ring.forEach((p, k) => { const c = cell(...p); if (!own.has(c)) own.set(c, [0, k]); mask[c] = 1; });
  const D = new Float32Array(n), from = new Int32Array(n), DIR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
  // to가 있으면 그 칸까지, 없으면 가까운 길까지 잇는다
  const link = (nd, to) => {
    const s = cell(nd.x, nd.y), goal = to ? cell(to.x, to.y) : -1; if (to ? goal === s : own.has(s)) return; D.fill(1e9); from.fill(-1); D[s] = 0; let end = -1; const B = [[s]]; // 거리(×4)별 통에 담아 가까운 것부터
    for (let d = 0; d < B.length && end < 0; d++) for (const i of B[d] || []) {
      if (Math.round(D[i] * 4) < d || end >= 0) continue; if (to ? i === goal : own.has(i)) { end = i; break; }
      const x = i % GW, y = i / GW | 0;
      for (const [dx, dy, c] of DIR) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue; const j = Y * GW + X; if (block[j] && !own.has(j)) continue; if (dx && dy && (block[y * GW + X] || block[Y * GW + x])) continue; const v = D[i] + c * (Math.min(X, Y, GW - 1 - X, GH - 1 - Y) < 1 ? 1.6 : 1) * (to && own.has(j) ? .45 : 1) + soft[j] + (i === s && dy < 0 ? 1 : 0); if (v < D[j] - 1e-4) { D[j] = v; from[j] = i; const q = Math.max(d, Math.round(v * 4)); (B[q] = B[q] || []).push(j); } }
    }
    if (end < 0) return; // 섬처럼 막힌 곳은 길 없이 둔다
    const cs = []; for (let i = end; i >= 0; i = from[i]) cs.push(i); cs.reverse(); const [j, ji] = own.get(end) || [-1, 0], pt = cs.map(pos); pt[0] = [nd.x, nd.y]; pt[pt.length - 1] = j < 0 ? [to.x, to.y] : paths[j].p[Math.min(ji, paths[j].p.length - 1)];
    // 모서리를 둥글게 깎고 고른 간격으로
    let q = pt; for (let k = 0; k < 2; k++) { const o = [q[0]]; for (let i = 0; i < q.length - 1; i++) { const [a, b] = [q[i], q[i + 1]]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } o.push(q[q.length - 1]); q = o; }
    const p = [q[0]]; for (const a of q.slice(1)) { const b = p[p.length - 1]; if (hyp(a[0] - b[0], a[1] - b[1]) > 4.5) p.push(a); } p[p.length - 1] = q[q.length - 1]; if (p.length < 2) return;
    const id = paths.push({ p, j, ji: j < 0 ? 0 : Math.min(ji, paths[j].p.length - 1) }) - 1; p.forEach((a, k) => { const c = cell(...a); mask[c] = 1; if (!own.has(c)) own.set(c, [id, k]); });
  };
  for (const nd of roadNodes()) link(nd);
  // 둘레길: 39단계부터 한 토막씩 늘어 큰 고리가 되고, 그 뒤로 바깥 골목이 뻗는다. 다음 단계를 더할 때는 LANES에 골목만 더하면 된다
  const at = (x, y) => { let best = null, bd = 1e9; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const X = x + dx * TS, Y = y + dy * TS; if (X < 20 || Y < 20 || X > W.BW - 20 || Y > W.BH - 16 || block[cell(X, Y)] || soft[cell(X, Y)]) continue; const d = hyp(dx, dy); if (d < bd) { bd = d; best = { x: X, y: Y }; } } return best; };
  const N = 14, R = []; for (let k = 0; k <= N; k++) { const a = Math.PI / 2 + (k % N) / N * TAU; R.push(at(W.BW * (.5 + Math.cos(a) * .34), W.BH * (.5 + Math.sin(a) * .36))); }
  const st = ST(); for (let k = 0; k < Math.min(N, st - 38); k++) { const [a, b] = [R[k], R[k + 1]]; if (!a || !b) continue; if (k === 0) link(a); link(a, b); }
  LANES.slice(0, Math.max(0, st - 43)).forEach(([x, y]) => { const a = at(W.BW * x, W.BH * y); if (a) link(a); });
  return { paths, mask };
}
const ROADW = 6.4; // 길 너비의 절반
function buildRoads() {
  const w3 = world3; if (w3.road) { w3.road.removeFromParent(); w3.road.geometry.dispose(); w3.road = null; } w3.lampP = w3.cars = w3.nooks = null; ROAD = null;
  if (!hasBld('road')) return; ROAD = planRoads();
  const P = [], C = [], U = [], I = [];
  for (const { p } of ROAD.paths) {
    const base = P.length / 3; p.forEach((a, k) => {
      const b = p[Math.max(0, k - 1)], c = p[Math.min(p.length - 1, k + 1)]; let dx = c[0] - b[0], dy = c[1] - b[1]; const l = hyp(dx, dy) || 1; dx /= l; dy /= l;
      for (const [o, al] of [[-1.16, 0], [-.92, 1], [0, 1], [.92, 1], [1.16, 0]]) { const x = a[0] - dy * o * ROADW, y = a[1] + dx * o * ROADW; P.push(x, groundH(clamp(x, 1, W.BW - 1), clamp(y, 1, W.BH - 1)) + .55, y); C.push(1, 1, 1, al); U.push(x / 40, y / 40); }
      if (k) for (let q = 0; q < 4; q++) { const s = base + (k - 1) * 5 + q; I.push(s, s + 1, s + 5, s + 1, s + 6, s + 5); }
    });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  { const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); }
  w3.road = new THREE.Mesh(g, w3.roadM || (w3.roadM = Object.assign(lam(0xffffff, { map: cobble(), vertexColors: true, transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))));
  w3.road.receiveShadow = true; w3.road.renderOrder = 1; w3.R.add(w3.road);
  // 길 위의 나무·덤불·바위는 비킨다
  const near = o => onRoad(o.x, o.y) && !(o.res); W.trees = W.trees.filter(t => !near(t)); W.bushes = W.bushes.filter(o => !near(o)); W.rocks = W.rocks.filter(o => !near(o));
  for (let i = 0; i < W.n; i++) if (ROAD.mask[i]) W.wear[i] = Math.max(W.wear[i], .3); W.dirty = true;
  if (cityOk()) growNooks();
  // 가로등 자리: 길을 따라, 건물과 다른 등에서 떨어져서
  const L = w3.lampP = []; for (const { p, loop } of ROAD.paths) { let d = loop ? 30 : 14; for (let k = 1; k < p.length; k++) { const [x0, y0] = p[k - 1], [x1, y1] = p[k], l = hyp(x1 - x0, y1 - y0) || 1; d += l; if (d < 46) continue; const s = L.length % 2 ? 1 : -1, x = x1 - (y1 - y0) / l * s * 9, y = y1 + (x1 - x0) / l * s * 9; if (x < 5 || y < 5 || x > W.BW - 5 || y > W.BH - 5 || !groundOk(x, y) || nookAt(x, y, 13) || L.some(o => hyp(o.x - x, o.y - y) < 36) || allB().some(b => hyp(b.x - x, b.y - y) < bR(b.kind) * .82) || hyp(x - V.cx, y - V.cy) < 24) continue; d = 0; L.push({ x, y, a: Math.atan2(y - y1, x1 - x) }); if (L.length >= 160) break; } }
}
let glowT = null; const glowTex = () => glowT || (glowT = canvasTex(64, 64, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#8a8a8a'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, false));
let cobT = null; const cobble = () => cobT || (cobT = (() => { // 이어 붙는 자갈 무늬
  const t = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#8d7a62'; x.fillRect(0, 0, w, h); const N = 8, s = w / N;
    for (let r = 0; r < N; r++) for (let c = -1; c <= N; c++) { const cx = (c + (r % 2 ? .5 : 0) + .5) * s, cy = (r + .5) * s, sd = (Math.sin(((c + N) % N) * 12.9 + r * 78.2) * 43758.5) % 1, k = Math.abs(sd), v = 196 + k * 38 | 0; x.fillStyle = `rgb(${v},${v - 12},${v - 34})`; x.beginPath(); x.roundRect(cx - s * (.42 + k * .05), cy - s * .42, s * (.84 + k * .1), s * .84, s * .26); x.fill(); x.fillStyle = 'rgba(255,250,235,.35)'; x.beginPath(); x.roundRect(cx - s * .32, cy - s * .34, s * .6, s * .22, s * .1); x.fill(); }
  }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})());

/* ───────── 저절로 들어서는 동네 ─────────
   길을 깔면 길가 빈자리에 작은 집들이 단계마다 늘어난다. 누를 수 없는 풍경이고, 그 자리에 건물을 지으면 비켜 준다 */
const NOOKC = [0xe4573d, 0x3d7be4, 0x2fa67a, 0xf0b040, 0xd0705a, 0x5a7a9a, 0x9a5ac0, 0xe48a5a].map(c => new THREE.Color(c));
function growNooks() {
  const w3 = world3, L = w3.nooks = [], want = Math.min(210, (ST() - 37) * 12), cand = [], big = allB().filter(b => !BLD[b.kind].fix);
  for (const { p, loop } of ROAD.paths) if (!loop) { let d = 8; for (let k = 2; k < p.length - 1; k++) { const [x0, y0] = p[k - 1], [x1, y1] = p[k], l = hyp(x1 - x0, y1 - y0) || 1; d += l; if (d < 12) continue; d = 0; for (const s of [-1, 1]) { const x = x1 - (y1 - y0) / l * s * 23, y = y1 + (x1 - x0) / l * s * 23; cand.push({ x, y, a: Math.atan2(x1 - x, y1 - y), d: hyp(x - V.cx, (y - V.cy) * 1.2) }); } } }
  cand.sort((a, b) => a.d - b.d); for (const c of cand) {
    if (L.length >= want) break; if (c.x < 16 || c.y < 16 || c.x > W.BW - 16 || c.y > W.BH - 14 || !groundOk(c.x, c.y) || !okArea(c.x, c.y, 11)) continue;
    if (onRoad(c.x, c.y) || L.some(o => hyp(o.x - c.x, o.y - c.y) < 27) || big.some(b => hyp(b.x - c.x, (b.y - c.y) * 1.1) < bR(b.kind) + 15) || hyp(c.x - V.cx, c.y - V.cy) < 60) continue;
    let bad = false; for (const { p } of ROAD.paths) { for (const [x, y] of p) if (Math.abs(x - c.x) < 17 && hyp(x - c.x, y - c.y) < 16.5) { bad = true; break; } if (bad) break; } if (bad) continue;
    const h = Math.abs(Math.sin(c.x * 12.9 + c.y * 78.2) * 43758.5) % 1; c.k = h < .34 ? 0 : h < .56 ? 1 : h < .7 ? 2 : h < .85 ? 3 : 4; c.c = NOOKC[(h * 977 | 0) % 8]; c.a = Math.round(c.a / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(Math.abs(c.a) - Math.PI) < .1) c.a = h < .5 ? .5 : -.5; c.s = 1.16 + h * .16; L.push(c);
  }
  const hit = o => L.some(c => hyp(o.x - c.x, o.y - c.y) < 15); W.trees = W.trees.filter(o => !hit(o)); W.bushes = W.bushes.filter(o => !hit(o)); W.rocks = W.rocks.filter(o => o.res || !hit(o)); w3.nookSet = null;
}
const NONOOK = [];
function cityNooks(dk) {
  const w3 = world3; if ((!ROAD || !w3.nooks) && !w3.chH) { if (w3.nookI) w3.nookI.forEach(m => { m.count = 0; }); return; }
  if (!w3.nookI) w3.nookI = [0, 1, 2, 3, 4].map(k => ginst(w3.R, 'nook' + k, 110, { thin: 1 }));
  const list = w3.nooks || NONOOK; if (w3.nookSet !== list) { w3.nookSet = list; const n = [0, 0, 0, 0, 0]; for (const c of w3.chH ? list.concat(w3.chH) : list) setI(w3.nookI[c.k], n[c.k]++, c.x, c.h !== undefined ? c.h : groundH(c.x, c.y) - .3, c.y, c.s, c.s, c.s, c.a, c.c); n.forEach((v, k) => doneI(w3.nookI[k], v)); }
  const g = dk > .15 && !blackout() ? lit() ? 1.3 : .5 : 0; for (const m of w3.nookI) m.material.U.uGlow.value = g;
}
const nookAt = (x, y, r) => !!(world3 && world3.nooks && world3.nooks.some(c => hyp(c.x - x, c.y - y) < r));

/* ───────── 가로등 · 자동차 ───────── */
const CARC = [0xe4573d, 0x3d7be4, 0xf0b040, 0x2fa67a, 0xf4ecd8, 0x7a4fc9, 0xe46aa5];
function cityStreet(dt, dk) {
  const w3 = world3; if (!ROAD || !w3.lampP || !hasBld('power') || !cityOk()) { for (const m of [w3.lampI, w3.poolI, w3.carI]) if (m) m.count = 0; return; }
  if (!w3.lampI) {
    w3.lampI = ginst(w3.R, 'street', 190, {}); const add = (c, n) => { const m = mkI(w3.R, w3.blobGeo, new THREE.MeshBasicMaterial({ color: c, alphaMap: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), n, false); m.receiveShadow = false; m.renderOrder = 2; return m; };
    w3.poolI = add(0xffb452, 210); w3.carI = ginst(w3.R, 'auto', 20, {});
    w3.lampSet = null;
  }
  const on = lit() ? clamp((dk - .1) * 3, 0, 1) : 0; w3.lampI.material.U.uGlow.value = on ? 1.4 : 0; w3.carI.material.U.uGlow.value = on ? 1.3 : 0; w3.poolI.material.opacity = on * .5; w3.poolI.visible = on > 0;
  if (w3.lampSet !== w3.lampP) { w3.lampSet = w3.lampP; w3.lampP.forEach((o, k) => { const g = groundH(o.x, o.y); setI(w3.lampI, k, o.x, g - .2, o.y, 1.5, 1.5, 1.5, o.a, 0xffffff); setI(w3.poolI, k, o.x + Math.cos(o.a) * 4, g + 1, o.y - Math.sin(o.a) * 4, 27, 1, 24, 0, 0xffffff); }); doneI(w3.lampI, w3.lampP.length); doneI(w3.poolI, w3.lampP.length); }
  // 자동차: 길 끝까지 가서 잠깐 섰다가 돌아온다. 갈림길에서는 마음대로
  const R0 = ROAD.paths, want = Math.min(16, 4 + Math.floor((ST() - 40) * 1.2), R0.length); if (!w3.cars) w3.cars = [];
  while (w3.cars.length < want) { const k = 1 + ((R() * (R0.length - 1)) | 0); w3.cars.push({ r: k, u: 0, d: 1, v: rand(20, 30), w: rand(0, 5), x: R0[k].p[0][0], y: R0[k].p[0][1], a: 0, c: CARC[w3.cars.length % CARC.length] }); }
  let n = 0; for (const c of w3.cars) {
    const r = R0[c.r]; if (!r) { w3.cars = null; break; } if (c.w > 0) c.w -= dt; else {
      const i0 = clamp(Math.floor(c.u), 0, r.p.length - 2), seg = hyp(r.p[i0 + 1][0] - r.p[i0][0], r.p[i0 + 1][1] - r.p[i0][1]) || 1, u0 = c.u; c.u += c.d * c.v * dt / seg; const L = r.p.length - 1;
      if (r.loop) { if (c.u >= L) c.u -= L; if (c.u < 0) c.u += L; }
      else if (c.u <= 0) { c.u = 0; c.d = 1; c.w = rand(2, 6); }
      else if (c.u >= L && r.j < 0) { c.u = L; c.d = -1; c.w = rand(1, 4); } else if (c.u >= L) { c.r = r.j; c.u = r.ji; c.d = R0[r.j].loop || R() < .65 ? -1 : 1; if (R0[r.j].loop) c.d = 1; c.from = R0.indexOf(r); }
      const now = R0[c.r]; if (now === r) for (let k = 1; k < R0.length; k++) if (R0[k].j === c.r && k !== c.from && (u0 - R0[k].ji) * (c.u - R0[k].ji) < 0 && R() < .34) { c.from = c.r; c.r = k; c.u = R0[k].p.length - 1.001; c.d = -1; break; }
    }
    const q = R0[c.r], i = clamp(Math.floor(c.u), 0, q.p.length - 2), f = clamp(c.u - i, 0, 1), [ax, ay] = q.p[i], [bx, by] = q.p[i + 1], l = hyp(bx - ax, by - ay) || 1, ux = (bx - ax) / l * c.d, uy = (by - ay) / l * c.d, tx = lerp(ax, bx, f) - uy * 2.7, ty = lerp(ay, by, f) + ux * 2.7, e = Math.min(1, dt * 7);
    c.x = lerp(c.x, tx, e); c.y = lerp(c.y, ty, e); let da = Math.atan2(ux, uy) - c.a; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; c.a += da * Math.min(1, dt * 6);
    setI(w3.carI, n, c.x, groundH(c.x, c.y) + .7, c.y, 1.05, 1.05, 1.05, c.a, c.c); if (on) setI(w3.poolI, w3.lampP.length + n, c.x + Math.sin(c.a) * 11, groundH(c.x, c.y) + 1.1, c.y + Math.cos(c.a) * 11, 8, 1, 8, 0, 0xffffff); n++;
  }
  doneI(w3.carI, n); if (on) doneI(w3.poolI, w3.lampP.length + n);
}

/* ───────── 의자와 다리 ───────── */
// 의자가 놓이고 · 불이 켜지고 · 마을이 되는 날에는 눈길을 한 번 그쪽으로 돌렸다가 돌아온다
let peekB = null, peekT = 0;
function chairPeek(dt) {
  const st = ST(), g = W.g; if (peekB) { if (!camTween && (ptrs.size || hyp(C3.tx - CHAIR().x, C3.ty + 170) > 20)) { peekB = null; return; } if ((peekT -= dt) <= 0) { camTween = { t: 0, from: { ...C3 }, to: peekB, dur: 1.4 }; peekB = null; } return; }
  const n = st >= 51 ? 51 : st >= 46 ? 46 : st >= 41 ? 41 : 0; if (!n || (g.peek || 0) >= n || cardOn || sheet || placing || W.ev || ptrs.size || GD.hush > 0 || lookT > 0 || W.clock - W.lastAct < 6) return; // 둘러보거나 뭔가 하는 중이면 기다린다
  g.peek = n; if (st > n + 1) return; peekB = { ...C3 }; peekT = 5; camTween = { t: 0, from: { ...C3 }, to: { tx: CHAIR().x, ty: -170, dist: C3.fitD * .62, pitch: .62, yaw: 0 }, dur: 1.8 };
  if (n === 41) { discover('chair'); SFX.thud(); W.shake = 8; log(T2('쿵. 탁자 옆에 <b>커다란 의자</b>가 놓였다.', 'Thud. A <b>giant chair</b> now stands beside the table.'), 'gold'); }
  else log(n === 46 ? T2('의자 위에 <b>불빛</b>이 켜졌다. 누가 산다.', '<b>Lights</b> on the chair. Someone lives there.') : T2('의자 위가 어느새 <b>마을</b>이 되었다.', 'The chair has become a <b>village</b>.'), 'gold');
}
function cityChair(dt, dk) {
  const w3 = world3, st = ST(); if (st < 41 || !cityOk()) return; const C = CHAIR(), key = (st >= 55 ? 4 : st >= 51 ? 3 : st >= 46 ? 2 : 1) + (W.g.done.bridge1 ? 'b' : '');
  if (w3.chairK !== key) { // 의자 위 마을은 단계마다 커진다
    w3.chairK = key; if (w3.chairG) { w3.chairG.removeFromParent(); } w3.nookSet = null; const g = w3.chairG = new THREE.Group(); g.position.set(C.x, C.top, C.y); w3.R.add(g); const ch = gmodel('chair', gshare('prop', { bare: 1 })); ch.scale.setScalar(3); g.add(ch);
    const n = [0, 0, 5, 11, 17][+key[0]], L = w3.chL = []; w3.chH = []; // 집은 길가 집과 한꺼번에 그린다
    for (let k = 0; k < n; k++) { const [x, y] = [[-34, -30], [34, -30], [-34, 12], [34, 12], [0, -34], [-68, -36], [68, -36], [-68, 6], [68, 6], [-66, 46], [66, 46], [-34, -66], [34, -66], [0, -72], [-70, -72], [70, -72], [-36, 50]][k], q = [0, 1, 4, 0, 2, 1, 0, 3, 0, 1, 0, 0, 3, 2, 0, 1, 3][k]; w3.chH.push({ k: q, x: C.x + x, y: C.y + y, h: C.top + 7, s: 1.12, a: Math.sin(k * 5) * .22, c: NOOKC[k % 4] }); L.push([C.x + x, C.y + y]); }
    if (n) { const f = gmodel('campfire', gshare('camp', {})); f.position.set(0, 7, 4); g.add(f); const p = gmodel('pole', gshare('pole', {})); p.position.set(-10, 7, 10); p.scale.setScalar(1.4); g.add(p); }
    if (!w3.chGlow) { w3.chGlow = mkI(w3.R, w3.blobGeo, new THREE.MeshBasicMaterial({ color: 0xffb452, alphaMap: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 40, false); w3.chGlow.receiveShadow = false; w3.chGlow.renderOrder = 2; }
    L.forEach(([x, y], k) => setI(w3.chGlow, k, x, C.top + 8.6, y + 10, 26, 1, 20, 0, 0xffffff)); if (n) setI(w3.chGlow, L.length, C.x, C.top + 9, C.y + 4, 34, 1, 30, 0, 0xffffff); doneI(w3.chGlow, n ? L.length + 1 : 0); w3.chN = n;
  }
  w3.chGlow.material.opacity = dk * .75; w3.chGlow.visible = dk > .1 && w3.chN > 0;
  for (let k = 0; k < Math.min(9, w3.chN / 2); k++) { const a = T * (.12 + k * .02) + k * 2, r = 24 + k * 7; w3.guests.push({ id: k * 5 + 2, c: TUNICS[k % TUNICS.length], x: C.x + Math.cos(a) * r, y: C.top + 7 + Math.abs(Math.sin(T * 7 + k)) * .5, z: C.y + 6 + Math.sin(a) * r * .8, yaw: -a, k: 1 }); }
  cityBridge(dt, C);
}
// 자 두 개로 놓는 다리. 공사 중에는 이쪽에서 조금씩 밀어 나간다
const brAt = (u, C) => ({ x: C.x, z: lerp(-56, C.y + 100, u), y: lerp(-BOARD_T + 1, C.top + 5, u) + Math.sin(u * Math.PI) * 5 });
function cityBridge(dt, C) {
  const w3 = world3, g = W.g, pj = g.proj, pr = k => g.done[k] ? 1 : pj && pj.kind === k ? clamp((nowMs() - pj.t0) / Math.max(1, pj.t1 - pj.t0), .02, 1) : 0, a = pr('bridge1'), b = pr('bridge2'); if (!a) { if (w3.brG) w3.brG.visible = false; return; }
  if (!w3.brG) { const G = w3.brG = new THREE.Group(), M = gshare('span', {}); w3.R.add(G); w3.span = [0, 1].map(() => { const s = gmodel('span', M); G.add(s); return s; }); const t = gmodel('gate', M); t.scale.setScalar(1.28); t.position.set(C.x, -BOARD_T, -52); G.add(t); w3.gateO = t; const t2 = w3.gate2 = gmodel('gate', M); t2.position.set(C.x, C.top + 1, C.y + 92); G.add(t2); }
  w3.brG.visible = true; G_ALL.span.U.uGlow.value = darkness() > .15 ? 1.4 : 0; w3.gate2.visible = b >= 1;
  [a, b].forEach((p, k) => { const s = w3.span[k]; s.visible = p > 0; if (!p) return; const A = brAt(k * .5, C), B = brAt(k * .5 + .5, C), L = hyp(B.z - A.z, B.y - A.y), z = lerp(A.z, B.z, p / 2), y = lerp(A.y, B.y, p / 2); s.position.set(C.x, y, z); s.rotation.x = Math.atan2(B.y - A.y, -(B.z - A.z)); s.scale.set(1.75, 1.75, L * p / 75); });
  const end = b >= 1 ? 1 : a >= 1 ? .47 : 0; if (!end) return; // 건너다니는 사람들
  const n = b >= 1 ? 8 : 3; for (let k = 0; k < n; k++) { const v = (T * (.028 + k % 3 * .004) + k / n) % 1, u = (v < .5 ? v * 2 : 2 - v * 2) * end, q = brAt(u, C); w3.guests.push({ id: k * 7 + 3, c: TUNICS[(k * 3) % TUNICS.length], x: q.x + (v < .5 ? 4.4 : -4.4) + Math.sin(k) * 1.4, y: q.y + 2.2 + Math.abs(Math.sin(T * 7 + k)) * .4, z: q.z, yaw: v < .5 ? Math.PI : 0, k: 1 }); }
}

/* ───────── 비행기 항로 ─────────
   행선지만 한 번 고르면 된다. 게임을 하는 동안 저절로 오간다 */
const routeOf = id => ROUTES.find(r => r.id === id && ST() >= r.at) || ROUTES[0];
const FARP = { sill: [-1000, 380, -500], shelf: [300, 420, -1300], drawer: [1700, 200, -900] };
const TRIPSAY = {
  sill: [T2('화분 마을이 또 물을 기다린다고 한다.', 'The flowerpot is waiting for water again.'), T2('해가 너무 잘 들어서 다들 선글라스를 썼다.', 'So sunny that everyone wears shades.'), T2('창밖을 보고 온 사람이 말이 없어졌다.', 'One of them saw outside and has gone quiet.')],
  shelf: [T2('책장 사람들은 속삭이면서 싸운다.', 'Shelf people argue in whispers.'), T2('3쪽까지만 읽힌 책이 제일 높은 자리에 있었다.', 'The book read up to page 3 has the best seat.'), T2('먼지가 눈처럼 쌓여 눈싸움을 하고 왔다.', 'So dusty they had a snowball fight.')],
  drawer: [T2('서랍 안은 늘 밤이라 아침 인사가 없다.', 'It is always night in the drawer. No one says good morning.'), T2('안 쓰는 충전기가 숲을 이루고 있었다.', 'Old chargers have grown into a forest.'), T2('쿵 하고 닫히는 바람에 하루 늦었다.', 'It slammed shut. They got back a day late.')],
  chair: [T2('방석이 푹신해서 다들 뛰면서 걷는다.', 'The cushion is so soft that everyone bounces.'), T2('저쪽 이장도 5분만 쉰다고 했다.', 'Their elder also said "just five minutes".'), T2('누가 앉을까 봐 늘 하늘을 본다고 한다.', 'They always watch the sky, in case someone sits.')],
};
function setRoute(id) { const g = W.g; if (g.route === id) return; g.route = id; SFX.tick(); const r = routeOf(id); toast(K2('{i} 다음 비행기부터 <b>{n}</b>으로', '{i} The next plane goes to <b>{n}</b>', { i: r.ico, n: r.name }), 1800); saveGame(); }
let flyWait = 4;
function updPlane(dt) {
  const g = W.g; if (!hasBld('runway')) return; const n = nowMs();
  if (g.fly) { if (n >= g.fly.t1) landPlane(); return; }
  flyWait -= dt; if (flyWait > 0) return; const r = routeOf(g.route || (g.route = 'sill')); g.fly = { to: r.id, t0: n, t1: n + r.min * 60000 }; if (started) SFX.paper();
}
function landPlane() {
  const g = W.g, r = routeOf(g.fly.to), s = spotFix('runway'), q = toScreen(s.x + 20, s.y, 10), x = clamp(q.x, 60, VW - 60), y = clamp(q.y, 120, VH - 150), first = !(g.tot.route || (g.tot.route = {}))[r.id]; g.fly = null; flyWait = 9; g.trips++; g.tot.route[r.id] = (g.tot.route[r.id] || 0) + 1; count('trip'); discover('trip');
  reward(r.pay * (hasLaw('wave') ? 1.5 : 1), x, y, 8); SFX.chime(); log(K2('비행기가 <b>{n}</b>에서 돌아왔다. {s}', 'A plane came back from <b>{n}</b>. {s}', { n: r.name, s: pick(TRIPSAY[r.id]) }), 'good');
  const own = RELICS.filter(o => o.from === r.id), rest = own.filter(o => !g.relics[o.id]); if (first || R() < (rest.length ? .34 : .08)) setTimeout(() => gainRelic(pick(rest.length ? rest : own).id), 900); else if (first || R() < .4) toast(`${r.ico} <b>${r.name}</b><small>${pick(TRIPSAY[r.id])}</small>`, 3000);
}
function routeHtml() { // 활주로를 누르면 나오는 행선지 고르기
  const g = W.g, f = g.fly, cur = g.route || 'sill';
  return `<p class="rd">${f ? K2('✈️ {n}에 다녀오는 중 · {t}', '✈️ On the way to {n} · {t}', { n: routeOf(f.to).name, t: dur(f.t1 - nowMs()) }) : T2('✈️ 곧 떠나요', '✈️ Leaving soon')}</p>` + ROUTES.filter(r => ST() >= r.at).map(r => { const own = RELICS.filter(o => o.from === r.id), n = own.filter(o => g.relics[o.id]).length; return `<div class="brow${r.id === cur ? ' want' : ''}"><i class="bi">${r.ico}</i><div class="bt"><b>${r.name}</b> <small>${K2('{m}분 · 기념품 {a}/{b}', '{m} min · souvenirs {a}/{b}', { m: r.min, a: n, b: own.length })}</small><p>${pick2(TRIPSAY[r.id], g.trips)}</p></div><div class="ba">${r.id === cur ? `<span class="maxed">${T2('다니는 중', 'On route')}</span>` : `<button class="act" data-route="${r.id}">${T2('여기로', 'Go here')}</button>`}</div></div>`; }).join('');
}
const pick2 = (l, k) => l[k % l.length];
function cityPlane(dt, dk) {
  const w3 = world3, g = W.g; if (!hasBld('runway') || !cityOk()) return; const s = spotFix('runway'), base = -BOARD_T + 5, f = g.fly;
  if (!w3.planeO) { w3.planeO = gmodel('plane', gshare('prop', { bare: 1 })); w3.planeO.scale.setScalar(1.1); w3.R.add(w3.planeO); } const o = w3.planeO, P0 = [s.x + 2, base, s.y + 84], P1 = [s.x + 2, base, s.y - 78]; o.visible = true;
  const C = CHAIR(), far = id => id === 'chair' ? [C.x + 46, C.top + 14, C.y + 30] : FARP[id], OUT = 15000;
  const place = (t, id) => { // t 0~1: 활주로 → 하늘 → 행선지
    if (t < .24) { const u = t / .24, e = u * u; return [P0[0], base, lerp(P0[2], P1[2], e)]; }
    const u = (t - .24) / .76, F = far(id), M = [P1[0] - 10, Math.max(170, F[1] * .7), P1[2] - 260], v = 1 - u, w = id === 'chair' ? u * u * (3 - 2 * u) : u; const k = 1 - w; return [0, 1, 2].map(i => k * k * P1[i] + 2 * k * w * M[i] + w * w * F[i]);
  };
  let p, q; if (!f) { p = P0; o.position.set(...p); o.rotation.set(0, Math.PI, 0); return; }
  const n = nowMs(), a = n - f.t0, b = f.t1 - n;
  if (a < OUT) { p = place(a / OUT, f.to); q = place(Math.min(1, a / OUT + .004), f.to); } else if (b < OUT) { p = place(b / OUT, f.to); q = place(Math.max(0, b / OUT - .004), f.to); } else if (f.to === 'chair') { o.position.set(...far('chair')); o.rotation.set(0, Math.PI, 0); return; } else { o.visible = false; return; }
  o.position.set(...p); const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], h = hyp(dx, dz) || 1e-6; o.rotation.set(0, 0, 0); o.rotation.order = 'YXZ'; if (h + Math.abs(dy) > 1e-4) { o.rotation.y = Math.atan2(dx, dz); o.rotation.x = -Math.atan2(dy, h); } o.rotation.z = p[1] > base + 4 ? Math.sin(T * 1.7) * .16 : 0;
  if (p[1] > base + 6 && R() < dt * 14) part('mote', p[0], p[2], { z: p[1] - groundH(p[0], p[2]), vz: -4, max: 1.4, c: '#ffffff', s: 1.6 });
}

/* ───────── 건물마다 다른 움직임 ───────── */
function cityInto(b, o) { // makeBld 가 부른다: 유리, 전광판 화면, 스탠드 빛, 줄과 바구니
  const k = b.kind, P = o.P, B = o.built; o.city = k;
  if (k === 'runway') { B.scale.setScalar(2); }
  if (k === 'sunlamp') B.rotation.y = Math.PI + 1.4;
  if (k === 'globe') { const m = new THREE.MeshPhongMaterial({ color: 0xdff2fa, transparent: true, opacity: .2, shininess: 140, specular: 0xffffff, depthWrite: false }), s = mesh(new THREE.SphereGeometry(17, 30, 20), m, 0, 19.8, 0, false); s.receiveShadow = false; s.renderOrder = 4; B.add(s); o.snow = Array.from({ length: 26 }, (_, i) => ({ a: i * 2.4, r: 3 + (i * 37 % 100) / 9, u: i / 26 })); const f = o.flake = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.36, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 26); f.frustumCulled = false; B.add(f); }
  if (k === 'phone') { const c = o.scr = document.createElement('canvas'); c.width = 448; c.height = 214; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const h = new THREE.Group(); h.position.set(0, 6.6, -2); h.rotation.x = -.12; const s = mesh(new THREE.PlaneGeometry(55, 26), new THREE.MeshBasicMaterial({ map: t }), 0, 14.5, 1.95, false); s.receiveShadow = false; h.add(s); B.add(h); o.scrT = t; o.scrN = -1; }
  if (k === 'sunlamp') { const cone = mesh(new THREE.ConeGeometry(1, 1, 30, 1, true).translate(0, -.5, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0b8, alphaMap: beamTex(), transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), 0, 0, 0, false); cone.receiveShadow = false; const pool = mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd890, alphaMap: glowTex(), transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }), 0, 0, 0, false); pool.receiveShadow = false; pool.renderOrder = 2; pool.scale.set(250, 1, 220); o.pool = pool; o.cone = cone; }
  if (k === 'lift') { const r = o.rope = mesh(new THREE.BoxGeometry(.5, 1, .5).translate(0, -.5, 0), lam(0xe8dcc0), 24, 30, 0, false); B.add(r); const bk = o.bask = gmodel('basket', gshare('prop', { bare: 1 })); B.add(bk); }
}
const PHS = [ // 전광판에 나오는 것
  (x, w, h) => { x.fillStyle = '#101a2c'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '84px Jua, sans-serif'; const p = phase() * 24 + 6, H = Math.floor(p % 24), m = Math.floor(p % 1 * 6) * 10; x.fillText(`${H}:${String(m).padStart(2, '0')}`, w / 2, h / 2 - 8); x.font = '26px Jua, sans-serif'; x.fillStyle = '#9ec4e8'; x.fillText(T2('5분만 더', 'just 5 more min'), w / 2, h - 34); },
  (x, w, h) => { x.fillStyle = '#c8392b'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd24a'; x.font = '50px Jua, sans-serif'; x.fillText(V.name, w / 2, h / 2 - 26); x.font = '30px Jua, sans-serif'; x.fillStyle = '#fff'; x.fillText(K2('사람 {n}명 살아요', 'Home of {n}', { n: popNow() }), w / 2, h / 2 + 40); },
  (x, w, h) => { x.fillStyle = '#ffe07a'; x.fillRect(0, 0, w, h); x.font = '90px sans-serif'; x.fillText('🍠', w * .22, h / 2); x.fillStyle = '#5a3a1a'; x.font = '42px Jua, sans-serif'; x.fillText(T2('고구마', 'SWEET'), w * .63, h / 2 - 26); x.fillText(T2('오늘도 있음', 'POTATO'), w * .63, h / 2 + 32); },
  (x, w, h) => { x.fillStyle = '#20a060'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(w * .2, h * .24, w * .5, h * .36); x.fillRect(w * .71, h * .34, 12, h * .16); x.fillStyle = '#ff5a4a'; x.fillRect(w * .2 + 8, h * .24 + 8, 16, h * .36 - 16); x.fillStyle = '#fff'; x.font = '32px Jua, sans-serif'; x.fillText(T2('배터리 1% (사흘째)', 'Battery 1% (day 3)'), w / 2, h * .8); },
];
function cityAnim(b, o, dt, dk) {
  const P = o.P;
  if (P.hourH) { const h = phase() * TAU; P.hourH.rotation.z = -h * 2; P.minH.rotation.z = -h * 24; }
  if (P.disc) P.disc.rotation.y += dt * (W.dance > 0 ? 2.6 : .7);
  if (o.flake) { o.snow.forEach((s, i) => { s.u = (s.u + dt * .07) % 1; const r = s.r * Math.min(1, Math.sin(s.u * Math.PI) + .3); dmy.position.set(Math.cos(s.a + T * .2) * r, 33 - s.u * 22, Math.sin(s.a + T * .2) * r); dmy.rotation.set(0, 0, 0); dmy.scale.setScalar(1); dmy.updateMatrix(); o.flake.setMatrixAt(i, dmy.matrix); }); o.flake.instanceMatrix.needsUpdate = true; }
  if (o.scrT) { const n = Math.floor(T / 7) % PHS.length, k = n * 100 + (n ? 0 : Math.floor(T) % 60); if (o.scrN !== k) { o.scrN = k; const x = o.scr.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; PHS[n](x, 448, 214); o.scrT.needsUpdate = true; } }
  if (o.cone) { const on = b.built ? clamp((dk - .1) * 2.4, 0, 1) : 0; o.cone.visible = on > 0; o.cone.material.opacity = on * .13; if (!o.pool.parent) { world3.R.add(o.pool, o.cone); const a = 3.14159 + 1.4, H = [b.x + (15 * Math.cos(a) + 3 * Math.sin(a)) * BS, 86 * BS - BOARD_T, b.y + (3 * Math.cos(a) - 15 * Math.sin(a)) * BS], G = [b.x - 190, 4, b.y + 110]; o.pool.position.set(...G); o.cone.position.set(...H); o.cone.lookAt(...G); const L = Math.hypot(H[0] - G[0], H[1] - G[1], H[2] - G[2]); o.cone.scale.set(120, 120, L); } o.pool.visible = on > 0; o.pool.material.opacity = on * .5; }
  if (o.bask) { const u = (T / 26) % 1, z = u < .4 ? u / .4 : u < .5 ? 1 : u < .9 ? 1 - (u - .5) / .4 : 0, e = z * z * (3 - 2 * z), y = lerp(14, -238, e); o.bask.position.set(24, y - 14, 0); o.rope.scale.y = 30 - y; const sp = u < .4 ? 1 : u >= .5 && u < .9 ? -1 : 0; if (P.drum) P.drum.rotation.z += sp * dt * 3; }
}

/* ───────── 하늘에서 내려온 물건 ───────── */
function cityFall(dt) {
  for (const b of W.blds) if (b.fall > 0) { b.fall = Math.max(0, b.fall - dt / .75); if (b.fall === 0) { SFX.boom(); W.shake = Math.max(W.shake, 13); const r = bR(b.kind); part('ring', b.x, b.y, { max: .7, s: r * 3, c: 'rgba(255,240,200,.9)', grow: true }); burst(b.x, b.y, 26, 'dust', () => { const a = rand(0, TAU); return { x: b.x + Math.cos(a) * r * .8, y: b.y + Math.sin(a) * r * .7, vx: Math.cos(a) * 70, vy: Math.sin(a) * 50, vz: rand(10, 50), max: 1.1, s: 3.4, c: 'rgba(230,210,170,.85)' }; }); for (const p of W.people) if (free(p) && hyp(p.x - b.x, p.y - b.y) < r + 60) { p.air = true; p.soft = true; p.safe = true; p.vz = rand(90, 150); p.vx = (p.x - b.x) * .8; p.vy = (p.y - b.y) * .6; if (R() < .4) say(p, pick([T2('우와아!', 'Whoa!'), T2('선물이다!', 'A gift!'), T2('크다!!', 'So big!!')]), 1.6); } } }
}
const fallH = b => b.fall > 0 ? 620 * b.fall * b.fall : 0;

/* ───────── 새 명령 ───────── */
function blow(x, y) { // 후 불기: 탁자 위로 올라온 것이 날아가고, 연이 뜨고, 불이 꺼진다
  count('blow'); W.st.blows = (W.st.blows || 0) + 1; nz(1.1, 700, .5, 'bandpass', 240); W.shake = Math.max(W.shake, 4);
  for (let k = 0; k < 46; k++) { const oy = rand(-90, 90); part('dust', x - 260 + rand(0, 160), y + oy, { z: rand(6, 40), vx: rand(300, 520), vy: oy * .4, vz: rand(-4, 14), max: rand(.7, 1.2), s: rand(1.5, 3.5), c: 'rgba(255,255,255,.5)' }); }
  for (const t of W.trees) if (hyp(t.x - x, t.y - y) < 230) { t.shake = 1.2; if (t.burning) t.burning = 0; } for (const h of W.houses) if (h.burning && hyp(h.x - x, h.y - y) < 180) h.burning = false; forTiles(x, y, 170, i => { if (W.fire[i] > 0) { W.fire[i] = 0; W.burnt[i] = .6; } });
  let n = 0; for (const p of [...W.people, ...W.animals]) if (!p.gone && !p.inside && !p.held && !p.air && !p.falling && !p.q && hyp(p.x - x, p.y - y) < 120) { p.air = true; p.soft = true; p.safe = true; p.vz = rand(70, 130); p.vx = p.x < W.BW - 130 ? rand(60, 120) : rand(-40, 0); p.vy = rand(-20, 20); if (p.kind === 'p' && n++ < 4) say(p, pick([T2('바람이다!', 'Wind!'), T2('커피 냄새가 나!', 'Smells like coffee!'), T2('내 모자!', 'My hat!')]), 1.6); }
  const e = W.ev; if (e && !e.leave) { const o = e.o[0]; if (o) floatTxt(...evXY(o), '💨', '#fff', 30); for (const q of e.o) if (!q.hit) { q.hit = true; e.hits++; } e.hits = Math.max(e.hits, e.need || 0); if (e.type === 'cat') { e.leave = .01; SFX.meow(); evPay(e, 1); } else if (e.type === 'dice') { evPay(e, .8); e.t = 0; } else endEvent(); }
  qTool('blow', x, y);
}
let stampFx = null;
function stampAt(x, y) { // 도장: 둘레 건물이 1분치 세금을 바로 낸다
  const g = W.g, left = g.stampAt + 60000 - nowMs(); stampFx = { x, y, t: 0 }; count('stamp'); W.st.stamps = (W.st.stamps || 0) + 1;
  setTimeout(() => { SFX.slap(); W.shake = Math.max(W.shake, 8); part('ring', x, y, { max: .6, s: 90, c: 'rgba(255,120,100,.9)', grow: true }); if (left > 0) floatTxt(...Object.values(toScreen(x, y, 30)).slice(0, 2), T2('세금은 조금 뒤에', 'Taxes again soon'), '#fff', 14); else { g.stampAt = nowMs(); let k = 0; for (const b of allB()) if (b.built && hyp(b.x - x, b.y - y) < 150) { b.pend += incOf(b); setTimeout(() => collect(b, true), 90 + 50 * k++); } } for (const p of W.people) if (free(p) && hyp(p.x - x, p.y - y) < 130 && R() < .4) { p.cheer = 2; if (R() < .4) say(p, pick([T2('참 잘했대!', 'We did great!'), T2('영주님 글씨다', "The lord's handwriting"), T2('도장 받았다!', 'Stamped!')]), 1.8); } qTool('stamp', x, y); }, 170);
}
function cityStamp(dt) {
  const w3 = world3, s = stampFx; if (!s) return; s.t += dt;
  if (!w3.stampO) {
    const G = w3.stampO = new THREE.Group(), w = lam(0xb5763f), r = lam(0xd8433a); G.add(mesh(new THREE.CylinderGeometry(22, 22, 7, 28), r, 0, 3.5, 0), mesh(new THREE.CylinderGeometry(19, 21, 8, 28), w, 0, 11, 0), mesh(new THREE.CylinderGeometry(6, 9, 22, 18), w, 0, 26, 0), mesh(new THREE.SphereGeometry(11, 18, 12), w, 0, 42, 0)); w3.R.add(G);
    const t = canvasTex(256, 256, (x, w, h) => { x.strokeStyle = x.fillStyle = '#d8332a'; x.lineWidth = 13; x.beginPath(); x.arc(128, 128, 112, 0, TAU); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(128, 128, 96, 0, TAU); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '62px Jua, sans-serif'; x.save(); x.translate(128, 128); x.rotate(-.12); x.fillText(T2('참', 'GOOD'), 0, -34); x.font = T2('56px', '62px') + ' Jua, sans-serif'; x.fillText(T2('잘했어요', 'JOB'), 0, 30); x.restore(); });
    const d = w3.stampD = new THREE.Mesh(w3.blobGeo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); d.renderOrder = 1; w3.R.add(d);
  }
  const g = groundH(s.x, s.y), u = s.t; w3.stampO.visible = u < 1.1; w3.stampO.position.set(s.x, g + (u < .17 ? 260 * (1 - u / .17) : u < .5 ? 0 : 420 * Math.pow((u - .5) / .6, 2)), s.y);
  w3.stampD.visible = u > .17; w3.stampD.position.set(s.x, g + 2, s.y); w3.stampD.scale.setScalar(24); w3.stampD.material.opacity = clamp((16 - u) / 3, 0, .85); if (u > 16) { w3.stampD.visible = false; stampFx = null; }
}

/* ───────── 집사: 짓기 창에서 한꺼번에 올리기 (36단계부터) ───────── */
function stewardKeep() { // 할 일에 있는 새 건물 값은 남겨 둔다
  const g = goals().find(o => !o.ok && o.g[0] === 'n' && canBuildMore(o.g[1])); return g && !(BLD[g.g[1]].min >= .5 && curSite()) ? buildCost(g.g[1]) : 0;
}
function stewardPlan() { // 지금 돈으로 어디까지 올릴 수 있나: [건물, 새 레벨…], 값
  const gk = goalKinds(), L = allB().filter(b => b.built && b.lv < lvCap(b.kind, ST())).map(b => ({ b, lv: b.lv })), out = []; let c = W.g.coin - stewardKeep(), sum = 0;
  for (let k = 0; k < 900; k++) { let best = null, bc = 0, bs = 1e99; for (const o of L) if (o.lv < lvCap(o.b.kind, ST())) { const p = costOf(o.b.kind, o.lv + 1), s = p * (gk.has(o.b.kind) ? .25 : 1); if (p <= c && s < bs) { bs = s; bc = p; best = o; } } if (!best) break; best.lv++; c -= bc; sum += bc; } for (const o of L) if (o.lv > o.b.lv) out.push(o);
  return { l: out, n: out.reduce((a, o) => a + o.lv - o.b.lv, 0), c: sum };
}
let stewP = null, stewT = 0;
function stewardRow() {
  if (ST() < 36 || window.VISIT) return ''; if (!stewP || T - stewT > .9) { stewP = stewardPlan(); stewT = T; } const p = stewP, k = stewardKeep();
  return `<i class="bi">🧑‍💼</i><div class="bt"><b>${T2('집사', 'Steward')}</b><p>${k ? K2('할 일에 쓸 🪙 {n}{n:은/는} 남겨 둘게요', 'I will keep 🪙 {n} for your to-do list', { n: fmt(k) }) : T2('싼 것부터 차례로 올려 둘게요', 'I will start with the cheapest')}</p></div><div class="ba">${p.n ? `<button class="act" data-steward="1">${K2('한꺼번에 {n}번', 'All at once ×{n}', { n: p.n })}<b class="pr">🪙 ${fmt(p.c)}</b></button>` : `<span class="maxed">${allB().some(b => b.built && b.lv < lvCap(b.kind, ST())) ? T2('돈을 모으는 중', 'Saving up') : T2('다 올렸어요', 'All done')}</span>`}</div>`;
}
function stewardGo() {
  const p = stewardPlan(); if (!p.n) return; W.g.coin -= p.c; econT = 0; stewP = null; let k = 0;
  for (const o of p.l.sort((a, b) => hyp(a.b.x - V.cx, a.b.y - V.cy) - hyp(b.b.x - V.cx, b.b.y - V.cy))) { const b = o.b; b.lv = o.lv; setTimeout(() => { if (b.gone) return; b.pop = .35; if (k++ % 2 === 0) SFX.coin(Math.min(20, k)); burst(b.x, b.y, 4, 'mote', () => ({ x: b.x + rand(-10, 10), z: rand(4, 24), vz: rand(25, 50), max: 1, c: '#ffd34a', s: 1.7 })); }, 40 + p.l.indexOf(o) * 45); }
  SFX.jackpot(); log(K2('집사가 건물을 <b>{n}번</b> 올렸다.', 'The steward made <b>{n}</b> improvements.', { n: p.n }), 'good'); saveGame(); updateHud();
}

/* ───────── 매 프레임 ───────── */
const CITYP = { road: () => { cityDirty(); roadT = .01; log(T2('건물마다 길이 이어졌다.', 'Every building is linked by road.'), 'good'); }, bridge1: () => cityDirty(), bridge2: () => { discover('bridge'); cityDirty(); const C = CHAIR(); camTo(C.x, -150, .6); } };
let hallT = 60, calcDay = 0;
function updCity(dt) {
  if (ST() < 36) return; cityFall(dt); if (roadT > 0 && (roadT -= dt) <= 0) buildRoads(); if (window.VISIT) return; updPlane(dt); chairPeek(dt);
  if (hasBld('cityhall') && (hallT -= dt) <= 0) { hallT = 60; const b = ofKind('cityhall')[0], s = toScreen(b.x, b.y, groundH(b.x, b.y) + bTop(b)); reward(.1, s.x, s.y, 2); }
  if (hasBld('calc') && phase() > .06 && phase() < .3 && calcDay !== W.dayNum) { if (calcDay) { const b = W.blds.find(b => b.kind === 'calc'), s = toScreen(b.x, b.y, 40); reward(.25, clamp(s.x, 40, VW - 40), clamp(s.y, 100, VH - 120), 4); } calcDay = W.dayNum; }
}
function cityDraw(dt, dk) { // render3D 가 부른다
  if (ST() < 36) return; if (!cityOk()) { needCity(); return; } const w3 = world3; if (hasBld('road') && !w3.road && roadT <= 0) roadT = .01; if (!started && roadT > 0 && (roadT -= dt) <= 0) buildRoads();
  cityNooks(dk); cityStreet(dt, dk); cityChair(dt, dk); cityPlane(dt, dk); cityStamp(dt); cityKite(dt);
}
/* 연 (소원) */
function cityKite(dt) {
  const w3 = world3, q = W.quests.find(q => q.type === 'kite'); if (q && q.p) w3.kiteP = q.p; const p = w3.kiteP; if (!p) { if (w3.kite) w3.kite.visible = false; return; }
  if (!w3.kite) { const s = new THREE.Shape(); s.moveTo(0, 9); s.lineTo(6.5, 1); s.lineTo(0, -10); s.lineTo(-6.5, 1); const g = w3.kite = new THREE.Group(); g.add(mesh(new THREE.ShapeGeometry(s), lam(0xe4573d, { side: THREE.DoubleSide }), 0, 0, 0)); for (let k = 0; k < 4; k++) g.add(mesh(new THREE.BoxGeometry(2.6, 1.4, .3), lam([0x3d7be4, 0xffd24a, 0x2fa67a, 0xe46aa5][k]), Math.sin(k) * 1.5, -13 - k * 3.4, 0)); w3.R.add(g); w3.kiteL = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(6, 3)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 })); w3.kiteL.frustumCulled = false; w3.R.add(w3.kiteL); w3.kiteH = 0; }
  if (p.gone || (!q && (w3.kiteT = (w3.kiteT || 0) + dt) > 26)) { w3.kiteP = null; w3.kiteT = 0; w3.kiteH = 0; w3.kite.visible = w3.kiteL.visible = false; return; } if (q) w3.kiteT = 0;
  w3.kiteH = lerp(w3.kiteH, q ? 0 : 1, Math.min(1, dt * .9)); const h = w3.kiteH, y0 = groundH(p.x, p.y) + 9, x = p.x + 14 + h * 60 + Math.sin(T * 1.3) * 9 * h, y = y0 + 1 + h * 96 + Math.sin(T * 2.1) * 5 * h, z = p.y + 5 - h * 30; w3.kite.visible = w3.kiteL.visible = true; w3.kite.position.set(x, y, z); w3.kite.rotation.set(h < .2 ? -1.2 : -.3, 0, h < .2 ? .8 : -.35 + Math.sin(T * 1.7) * .25);
  const a = w3.kiteL.geometry.attributes.position; a.setXYZ(0, p.x + 2, y0, p.y); a.setXYZ(1, x, y, z); a.needsUpdate = true;
}
