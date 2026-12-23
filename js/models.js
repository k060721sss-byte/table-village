/* 탁자위의 마을 — 3D 모형 세우기: 집 · 건물 · 잡동사니 · 기차 (모형은 tools/blender/ 에서 구워 assets/models.bin 에 담는다) */
'use strict';

/* ───────── 집과 건물 ───────── */
const NOFLAG = ['shrine', 'mini', 'castle', 'altar', 'totem', 'stairs', 'runway', 'sunlamp', 'lift', 'shop', 'park']; // 레벨 깃발(5레벨마다 하나, 넷까지)을 안 다는 것
const LOWK = ['well', 'ranch', 'granary', 'kiln', 'bakery']; // 5레벨 전에는 소박한 모습
// 지붕 색: 초가·기와는 정해진 색, 나머지는 집마다 고른 색
function roofTint(h, tier) { return tier > 6 ? new THREE.Color(h.roof).multiplyScalar(1.05) : tier === 4 ? new THREE.Color(0x5d6d84) : new THREE.Color(h.roof).multiplyScalar(tier === 6 ? .62 : tier === 5 ? .85 : 1.12); }
function makeHouse(h) { const tier = houseTier(h.lv), v = W.houses.indexOf(h), show = tier === 9 && v % 5 === 1 ? 8 : tier === 9 && v % 5 === 3 ? 7 : tier, o = raise(MD['house' + show] ? 'house' + show : 'house6', roofTint(h, tier).getHex(), 13); o.tier = tier; if (tier > 7) o.tall = [1, 1, .8, 1, 1.14, .88, 1.05][Math.max(0, v) % 7]; return o; } // 아파트는 집마다 높이가 조금씩 다르다
// 모형 하나를 세운다: built 다 지은 모습, site 비계. 짓는 동안에는 같은 모형을 아래부터 잘라 보여 준다
function raise(name, tint, r, lv) {
  const g = new THREE.Group(), mat = gmat({ tint, thin: MD[name] && MD[name].two }), built = gmodel(name, mat, lv), site = gmodel('scaffold', gshare('scaffold', {}));
  const deck = mesh(new THREE.BoxGeometry(1, .7, 1), lam(0xb98d58), 0, 0, 0); site.add(deck);
  g.add(built, site); world3.R.add(g); const H = MD[name][0].h; site.children[0].scale.set(r / 13, clamp(H * .8 / 20, .5, 1.9), r / 13);
  return { g, built, site, deck, mat, name, r, H, P: built.P, was: true };
}
function makeBld(b) {
  const r = Math.min(bR(b.kind), 24), k = b.kind, lv = b.lv, low = lv < 5 && LOWK.includes(k), nth = k === 'shop' || k === 'park' ? ofKind(k).length && ofKind(k).indexOf(b) >= 0 ? ofKind(k).indexOf(b) : ofKind(k).length : 0;
  let name = k === 'shop' ? 'shop' + nth % 3 : k + (low ? '_lo' : ''); if (!MD[name]) { needCity(); name = 'smithy'; } // 모형이 아직 안 왔으면 잠깐 다른 모습
  const o = raise(name, k === 'shop' ? [0xe4573d, 0x3d7be4, 0x2fa67a, 0xf0b040, 0x7a4fc9][nth % 5] : k === 'park' ? [0xe46aa5, 0xf0b040, 0x7a6ae0, 0xe4573d][nth % 4] : 0xffffff, r, k === 'altar' ? Math.min(6, Math.floor(lv / 4)) : k === 'totem' ? (lv < 10 ? 0 : lv < 15 ? 1 : 2) : k === 'rack' ? (lv < 5 ? 0 : 1) : k === 'stairs' ? Math.min(3, lv - 1) : undefined), P = o.P, { built } = o;
  const small = (n, c, r0, h) => { const m = new THREE.InstancedMesh(new THREE.CapsuleGeometry(r0, h, 2, 6), lam(0xffffff), n); for (let q = 0; q < n; q++) m.setColorAt(q, col.set(c(q))); m.frustumCulled = false; m.castShadow = true; built.add(m); return m; };
  if (k === 'shrine') shrineInto(built, o);
  if (P.bell) o.bell = P.bell; if (P.spin) o.spin = P.spin; if (P.turn) o.turn = P.turn; if (P.float) o.float = P.float; if (P.ship) { o.ship = P.ship; o.shipFl = P.flame; P.flame.castShadow = false; }
  if (P.wheel) { // 관람차: 객차 여덟은 늘 똑바로 매달린다
    P.cab.removeFromParent(); const c = o.cabs = new THREE.InstancedMesh(P.cab.geometry, o.mat, 8), cc = [0xe4573d, 0x3d7be4, 0xe4b23d, 0x2fa67a, 0xe46aa5, 0x7a4fc9, 0xd9783a, 0x3fb0c9]; cc.forEach((q, i) => c.setColorAt(i, col.set(q))); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; built.add(c); o.wheel = P.wheel; delete P.cab;
  }
  if (k === 'light') {
    const bm = new THREE.Group(), bmM = new THREE.MeshBasicMaterial({ color: 0xffeaa0, alphaMap: beamTex(), transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }); for (const s of [0, Math.PI]) { const c = mesh(new THREE.ConeGeometry(20, 130, 14, 1, true).translate(0, -65, 0).rotateZ(Math.PI / 2), bmM, 0, 0, 0, false); c.rotation.y = s; c.receiveShadow = false; bm.add(c); } bm.position.y = 45.6; built.add(bm); o.beam = bm; o.beamM = bmM;
  }
  if (k === 'stairs') { o.steps = [17, 20, 23, 26][Math.min(3, lv - 1)]; P.top.position.y = o.steps * 2.5 + 4; o.climb = true; }
  if (k === 'mini') o.folk = small(6, () => pick(TUNICS), .34, .6);
  if (BLD[k].at >= 36 && cityOk()) cityInto(b, o);
  if (k === 'castle') { built.scale.setScalar(1.15); if (!hasBld('wing')) { P.wing.removeFromParent(); delete P.wing; } }
  return o;
}
// 등대 빛: 멀어질수록 옅게
let beamT = null; const beamTex = () => beamT || (beamT = canvasTex(4, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#8a8a8a'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, false));
// 영주님 깃발의 펄럭이는 천 (왕관 무늬)
function shrineInto(built, o) {
  const tex = canvasTex(192, 120, (x, w, h) => {
    x.scale(1.5, 1.5); x.fillStyle = '#c8392b'; x.fillRect(0, 0, 128, 80); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, 9, 80); x.strokeStyle = '#ffd24a'; x.lineWidth = 3; x.strokeRect(5, 5, 118, 70);
    x.fillStyle = '#ffd24a'; x.beginPath(); x.moveTo(36, 54); x.lineTo(33, 26); x.lineTo(50, 40); x.lineTo(64, 18); x.lineTo(78, 40); x.lineTo(95, 26); x.lineTo(92, 54); x.closePath(); x.fill(); x.fillRect(36, 57, 56, 5); x.fillStyle = '#c8392b'; for (const k of [48, 64, 80]) { x.beginPath(); x.arc(k, 49, 2.6, 0, TAU); x.fill(); }
  });
  const FW = 22, FH = 14, fgeo = new THREE.PlaneGeometry(FW, FH, 12, 2).translate(FW / 2, 0, 0), flag = mesh(fgeo, lam(0xffffff, { map: tex, side: THREE.DoubleSide }), .8, 42, 0); built.add(flag);
  Object.assign(o, { cloth: flag, base: Float32Array.from(fgeo.attributes.position.array), FW });
}

/* 잡동사니: 탁자 가장자리에 놓이는 큰 물건들. 바닥(y=0)에 앉힌다 */
// 탁자 둘레의 자리: 아래쪽 줄, 위쪽 줄 (머그·메모·연필 자리는 비운다)
const relicRow = () => ST() < 46 ? 13 : 18; // 기념품이 생기면 촘촘히 놓는다
function relicSlot(i) { const n = relicRow(), k = i % n, top = i >= n; return top ? { x: 34 + k * (W.BW - 80) / (n - 1), y: -34 } : { x: 185 + k * (W.BW - 205) / (n - 1), y: W.BH + 36 }; }
function buildRelics() {
  const w = world3; if (w.relG) w.relG.removeFromParent();
  w.relG = new THREE.Group(); w.R.add(w.relG); w.relPos = [];
  RELICS.forEach((r, i) => { if (!W.g.relics[r.id] || !MD['r_' + r.id]) return; const s = relicSlot(i), g = gmodel('r_' + r.id, gshare('prop', { bare: 1 })); g.position.set(s.x, -BOARD_T, s.y); g.rotation.y = Math.sin(i * 7.3) * .5; g.scale.setScalar(1.12); w.relG.add(g); w.relPos.push({ r, x: s.x, y: s.y }); });
}

/* 장난감 기차: 판 둘레를 도는 철길과 기차 */
function makeTrain(R) {
  const g = new THREE.Group(), wd = lam(0x7a4c2a), st = lam(0xaab2bc), m = 11, x0 = -m, x1 = W.BW + m, y0 = -m, y1 = W.BH + m, tr = new THREE.Group(); const L0 = 2 * (x1 - x0 + y1 - y0), n = Math.floor(L0 / 13);
  const at = u => { let d = ((u % 1) + 1) % 1 * L0; const w = x1 - x0, h = y1 - y0; if (d < w) return [x0 + d, y1, 0]; d -= w; if (d < h) return [x1, y1 - d, Math.PI / 2]; d -= h; if (d < w) return [x1 - d, y0, Math.PI]; d -= w; return [x0, y0 + d, -Math.PI / 2]; };
  const tie = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, .8, 10), wd, n); for (let k = 0; k < n; k++) { const [x, y, a] = at(k / n); dmy.position.set(x, -BOARD_T + .4, y); dmy.rotation.set(0, a, 0); dmy.scale.set(1, 1, 1); dmy.updateMatrix(); tie.setMatrixAt(k, dmy.matrix); } g.add(tie);
  for (const s of [-2.8, 2.8]) { for (const y of [y0, y1]) g.add(mesh(new THREE.BoxGeometry(x1 - x0 + s * (y === y1 ? 2 : -2) * (y === y1 ? 1 : 1), .9, .9), st, (x0 + x1) / 2, -BOARD_T + 1.2, y + s, false)); for (const x of [x0, x1]) g.add(mesh(new THREE.BoxGeometry(.9, .9, y1 - y0), st, x + s, -BOARD_T + 1.2, (y0 + y1) / 2, false)); }
  const cars = [gmodel('engine', gshare('prop', { bare: 1 }))]; for (const c of [0x3d7be4, 0xe4b23d, 0x2fa67a]) cars.push(gmodel('car', gshare('car' + c, { bare: 1, tint: c })));
  cars.forEach(c => g.add(c)); R.add(g); return { g, cars, at, L0, u: 0 };
}

/* ───────── 모형 다루기 ───────── */
// 지우기: 모형 파일에서 온 모양과 같이 쓰는 재질은 남긴다
function freeG(g) { g.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.keep) return; if (m.map) m.map.dispose(); m.dispose(); }); }); }
// 자리·크기·공사 모습 맞추기
function syncB(b, o) {
  const drop = BLD[b.kind].drop; o.g.position.set(b.x, groundH(b.x, b.y) + fallH(b), b.y); o.g.visible = !(placing && placing.b === b);
  o.site.visible = !b.built && !fallH(b) && !BLD[b.kind].fix;
  if (o.was !== b.built) { // 공사 중에는 자르는 재질로
    o.was = b.built; if (!b.built && !o.cutM) o.cutM = gmat({ tint: o.mat.U.uTint.value.getHex(), cut: 1 });
    o.built.children.forEach(c => { const main = c === o.P.main; if (main) { c.material = b.built ? o.mat : o.cutM; c.castShadow = b.built; } else c.visible = b.built || !!drop; });
  }
  const s = bScale(b), k = b.pop > 0 ? Math.sin(b.pop * 26) * Math.min(1, b.pop * 2.6) * .22 : 0; o.g.scale.set(s * (1 - k * .5), s * (1 + k) * (o.tall || 1), s * (1 - k * .5));
  if (!b.built && drop) { const p = prog(b); o.cutM.U.uCut.value = 1e9; o.deck.visible = o.site.visible; o.deck.position.set(0, o.H * (.15 + .75 * p), 0); o.deck.scale.set(o.r * 1.7, 1, o.r * 1.4); } // 통째로 내려온 물건: 비계를 두르고 고친다
  else if (!b.built) {
    const p = prog(b), k1 = b.kind === 'castle' ? 1.15 : 1, h = Math.max(.6, o.H * Math.min(1, p * 1.04)), q = gband(o.name, h); o.cutM.U.uCut.value = o.g.position.y + h * s * k1;
    o.deck.visible = p > .03 && p < .97; o.deck.position.set((q[0] + q[1]) / 2 * k1, (h - .3) * k1, (q[2] + q[3]) / 2 * k1); o.deck.scale.set(Math.max(.1, (q[1] - q[0] - 1.6) * k1), 1, Math.max(.1, (q[3] - q[2] - 1.6) * k1));
  }
}
function animB(b, o, dt, dk) {
  if (o.city) cityAnim(b, o, dt, dk);
  if (o.spin) o.spin.rotation.z -= dt * (1.2 + Math.sin(T * .3) * .4);
  if (o.bell) { const p = phase(); o.bell.rotation.z = W.bellDay === W.dayNum && p < .22 ? Math.sin(T * 6) * .35 * Math.max(0, (.22 - p) / .15) : 0; }
  o.mat.U.uGlow.value = dk > .15 && !blackout() ? 1.15 : 0;
  if (o.cloth) { const pa = o.cloth.geometry.attributes.position, c = o.base; for (let i = 0; i < pa.count; i++) { const u = c[i * 3] / o.FW; pa.array[i * 3 + 2] = Math.sin(T * 5 - u * 4) * 2.2 * u; } pa.needsUpdate = true; o.cloth.geometry.computeVertexNormals(); }
  if (o.wheel) { const a0 = o.wheel.rotation.z += dt * .22; for (let k = 0; k < 8; k++) { const a = a0 + k * Math.PI / 4; dmy.position.set(Math.cos(a) * 22, 32 + Math.sin(a) * 22, 0); dmy.rotation.set(0, 0, Math.sin(T * 1.1 + k) * .05); dmy.scale.setScalar(1); dmy.updateMatrix(); o.cabs.setMatrixAt(k, dmy.matrix); } o.cabs.instanceMatrix.needsUpdate = true; }
  if (o.turn) o.turn.rotation.y = Math.sin(T * .15) * 1.6;
  if (o.float) { o.float.position.y = 6 + Math.sin(T * .8) * 5; o.float.rotation.y = T * .15; }
  if (o.beam) { o.beam.visible = dk > .2; o.beam.rotation.y = T * .7; o.beamM.opacity = dk * .34; }
  const walk = (m, n, f) => { for (let k = 0; k < n; k++) { dmy.position.set(...f(k)); dmy.rotation.set(0, 0, 0); dmy.scale.setScalar(1); dmy.updateMatrix(); m.setMatrixAt(k, dmy.matrix); } m.instanceMatrix.needsUpdate = true; };
  if (o.climb) for (let k = 0; k < 3; k++) { const n = o.steps - 4, u = (T * .55 + k * n / 3) % n, a = u * .42, z = o.g.scale.x, q = o.g.position; world3.guests.push({ id: k * 3 + 1, c: TUNICS[k * 2], x: q.x + Math.cos(a) * 9 * z, y: q.y + (3 + u * 2.5 + Math.abs(Math.sin(T * 7 + k)) * .4) * z, z: q.z + Math.sin(a) * 9 * z, yaw: -a, k: .42 * z * clamp(Math.min(u, n - u) * 2, .01, 1) }); } // 구름에 닿기 전에 사라진다
  if (o.folk) walk(o.folk, 6, k => { const a = T * (.25 + k * .05) + k * 1.7; return [Math.cos(a) * (3 + k), 16 + Math.abs(Math.sin(T * 6 + k)) * .3, Math.sin(a) * (2.4 + k * .7)]; });
  if (o.ship) { // 2분마다 천장까지 다녀온다
    const c = T % 120, u = c < 14 ? c : 0; o.shipFl.visible = u > 0 && (u < 7 || u > 9); if (c < .05 + dt) SFX.firework();
    o.ship.position.y = u < 7 ? 420 * Math.pow(u / 7, 3) : 420 * Math.pow((14 - u) / 7, 2); if (u > 0 && u < 5) part('smoke', b.x + rand(-6, 6), b.y + rand(-4, 4), { z: 4 + o.ship.position.y * .5, vz: 8, vx: rand(-20, 20), max: 2.2, s: 4, c: 'rgba(240,236,228,.7)' });
  }
}
// 짓거나 옮길 자리의 미리보기
function ghostOf(kind, b) {
  const g = new THREE.Group(), body = new THREE.Group(), r = bR(kind); let o;
  const t = Object.assign({ kind, x: 0, y: 0, lv: newLv(kind, ST()), roof: ROOFS[0], rot: 0 }, b || {});
  if (kind === 'field') { const f = gmodel('field', gmat({ ghost: 1 })); f.scale.setScalar(BS); body.add(f); const c = ginst(body, 'crop', 27, gmat({ ghost: 1 })); for (let k = 0; k < 27; k++) setI(c, k, ((k % 7) * 3.9 - 11.5) * BS, .9, (Math.floor(k / 7) * 4.3 - 6.4) * BS, 1.7, 5, 1.7, k, col.set(0x8cc84c)); doneI(c, 27); }
  else { o = kind === 'house' ? makeHouse(t) : makeBld(t); o.g.removeFromParent(); o.site.visible = false; o.g.scale.setScalar(bScale(t)); o.mat.transparent = true; o.mat.opacity = .85; if (o.beam) o.beam.visible = false; if (o.shipFl) o.shipFl.visible = false; if (o.float) o.float.position.y = 6; if (o.wheel) animB(t, o, 0, 0); if (kind === 'castle') o.built.scale.setScalar(1.15); body.add(o.g); }
  const ring = mesh(new THREE.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7dff8a, transparent: true, opacity: .95, depthTest: false, depthWrite: false }), 0, 1.4, 0, false); ring.scale.setScalar(r + 4); ring.renderOrder = 6;
  g.add(body, ring); g.userData = { body, ring }; return g;
}
