/* 탁자위의 마을 3D — 3D 월드 만들기 · 매 프레임 동기화 · 2D 오버레이 */
'use strict';

/* ───────── 3D 월드 ───────── */
let terTex, fireC, fireX, fireTex, waterC, waterX, waterTex, terMesh, terGeo;
const dmy = new THREE.Object3D(), col = new THREE.Color(), col2 = new THREE.Color();
const WHITE = new THREE.Color(0xffffff);
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function woodTex() {
  return canvasTex(512, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#c48d58'); g.addColorStop(1, '#a66f3e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 64; k++) {
      const yy = k * h / 64 + rand(-2, 2); x.strokeStyle = `rgba(80,45,20,${rand(.05, .16)})`; x.lineWidth = rand(.8, 2.4);
      x.beginPath(); x.moveTo(0, yy); for (let xx = 0; xx <= w; xx += 16) x.lineTo(xx, yy + Math.sin(xx * .013 + k) * 3 + Math.sin(xx * .05 + k * 2) * 1.2); x.stroke();
    }
    x.strokeStyle = 'rgba(255,230,190,.1)'; x.lineWidth = 3;
    for (let k = 0; k < 10; k++) { const yy = rand(0, h); x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy + rand(-6, 6)); x.stroke(); }
  });
}
function blobTex() {
  return canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, false);
}
function lam(c, o = {}) { return new THREE.MeshLambertMaterial(Object.assign({ color: c }, o)); }
function mesh(geo, mat, x = 0, y = 0, z = 0, shadow = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; return m; }
function mkI(R, geo, mat, cap, shadow = true) {
  const m = new THREE.InstancedMesh(geo, mat, cap);
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false;
  for (let i = 0; i < cap; i++) m.setColorAt(i, WHITE);
  m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.count = 0; R.add(m); return m;
}
function setI(m, k, x, y, z, sx, sy, sz, ry, c) {
  if (k >= m.instanceMatrix.count) return;
  dmy.position.set(x, y, z); dmy.rotation.set(0, ry || 0, 0); dmy.scale.set(sx, sy, sz); dmy.updateMatrix();
  m.setMatrixAt(k, dmy.matrix); if (c !== undefined) m.setColorAt(k, typeof c === 'number' ? col.set(c) : c);
}
function doneI(m, n) { m.count = Math.min(n, m.instanceMatrix.count); m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }

function build3D() {
  if (world3) {
    scene.remove(world3.R);
    world3.R.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
  }
  const R = new THREE.Group(); scene.add(R);
  const w3 = world3 = { R, houses: new Map(), blds: new Map(), sprites: new Map(), rings: [], fireWas: 1 };
  const { BW, BH, M } = W;
  computeHeights();
  // 바닥
  const floor = mesh(new THREE.PlaneGeometry(9000, 9000), lam(0x2a1f19), BW / 2, -330, BH / 2, false); floor.rotation.x = -Math.PI / 2; R.add(floor);
  // 탁자
  const wood = woodTex(); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(1.6, 1.2);
  const tw = BW + M * 2, td = BH + M * 2;
  const side = lam(0x7a4c2a), top = lam(0xffffff, { map: wood });
  const table = mesh(new THREE.BoxGeometry(tw, 30, td), [side, side, top, side, side, side], BW / 2, -BOARD_T - 15, BH / 2); table.castShadow = false; R.add(table);
  for (const [lx, lz] of [[-M + 30, -M + 30], [BW + M - 30, -M + 30], [-M + 30, BH + M - 30], [BW + M - 30, BH + M - 30]])
    R.add(mesh(new THREE.BoxGeometry(34, 300, 34), side, lx, -BOARD_T - 30 - 150, lz, false));
  // 판 옆면
  const soil = canvasTex(256, 32, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6b4a2e'); g.addColorStop(1, '#3f2a19'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#4f7a35'; x.fillRect(0, 0, w, 3);
    for (let k = 0; k < 60; k++) { x.fillStyle = `rgba(170,150,130,${rand(.3, .6)})`; x.beginPath(); x.arc(rand(0, w), rand(6, h), rand(.6, 1.6), 0, TAU); x.fill(); }
  });
  soil.wrapS = THREE.RepeatWrapping; soil.repeat.set(BW / 120, 1);
  const soilM = lam(0xffffff, { map: soil }), hide = new THREE.MeshBasicMaterial({ visible: false });
  R.add(mesh(new THREE.BoxGeometry(BW, BOARD_T, BH), [soilM, soilM, hide, soilM, soilM, soilM], BW / 2, -BOARD_T / 2, BH / 2));
  // 지형
  terTex = new THREE.CanvasTexture(terC); terTex.colorSpace = THREE.SRGBColorSpace; terTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  fireC = document.createElement('canvas'); fireC.width = W.GW; fireC.height = W.GH; fireX = fireC.getContext('2d');
  fireTex = new THREE.CanvasTexture(fireC); fireTex.colorSpace = THREE.SRGBColorSpace;
  waterC = document.createElement('canvas'); waterC.width = W.GW; waterC.height = W.GH; waterX = waterC.getContext('2d');
  waterTex = new THREE.CanvasTexture(waterC);
  terGeo = new THREE.PlaneGeometry(BW, BH, W.GW * 2, W.GH * 2); terGeo.rotateX(-Math.PI / 2); terGeo.translate(BW / 2, 0, BH / 2);
  terMesh = mesh(terGeo, lam(0xffffff, { map: terTex, emissiveMap: fireTex, emissive: 0xffffff }), 0, 0, 0, false); R.add(terMesh);
  const water = mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshPhongMaterial({ color: 0x3a98cc, transparent: true, opacity: .72, alphaMap: waterTex, shininess: 110, specular: 0xbfd8e8, depthWrite: false }), BW / 2, WATER_Y, BH / 2, false);
  water.rotation.x = -Math.PI / 2; water.receiveShadow = true; R.add(water);
  updateHeights();
  // 머그
  const mug = new THREE.Group(), mr = W.mug.r, white = new THREE.MeshPhongMaterial({ color: 0xf4f0e6, shininess: 70 });
  mug.position.set(W.mug.x, -BOARD_T, W.mug.y);
  mug.add(mesh(new THREE.CylinderGeometry(mr, mr * .93, 44, 36, 1, true), white, 0, 22, 0));
  mug.add(mesh(new THREE.CylinderGeometry(mr - 2, mr * .93 - 2, 43.5, 36, 1, true), lam(0xd9d2c2, { side: THREE.BackSide }), 0, 22.3, 0, false));
  const rim = mesh(new THREE.TorusGeometry(mr - 1, 1.1, 8, 40), white, 0, 44, 0); rim.rotation.x = Math.PI / 2; mug.add(rim);
  const coffee = mesh(new THREE.CircleGeometry(mr - 2, 36), new THREE.MeshPhongMaterial({ color: 0x3a2010, shininess: 140, specular: 0x886655 }), 0, 37, 0, false); coffee.rotation.x = -Math.PI / 2; mug.add(coffee);
  const handle = mesh(new THREE.TorusGeometry(10, 2.8, 10, 24, Math.PI), white, mr - 1, 22, 0); handle.rotation.z = -Math.PI / 2; mug.add(handle);
  R.add(mug);
  // 연필
  const pen = new THREE.Group(); pen.position.set(40, -BOARD_T + 3.6, BH + 40); pen.rotation.y = .06;
  const pb = mesh(new THREE.CylinderGeometry(3.6, 3.6, 100, 6), lam(0xf2c230), 50, 0, 0); pb.rotation.z = Math.PI / 2; pen.add(pb);
  const pt = mesh(new THREE.ConeGeometry(3.6, 13, 6), lam(0xf3d9b0), 106.5, 0, 0); pt.rotation.z = -Math.PI / 2; pen.add(pt);
  const pg = mesh(new THREE.ConeGeometry(1.2, 4, 6), lam(0x333333), 112, 0, 0); pg.rotation.z = -Math.PI / 2; pen.add(pg);
  const pe = mesh(new THREE.CylinderGeometry(3.6, 3.6, 8, 8), lam(0xe8a4a0), -4, 0, 0); pe.rotation.z = Math.PI / 2; pen.add(pe);
  R.add(pen);
  // 메모
  const mt = canvasTex(128, 128, (x, w, h) => {
    x.fillStyle = '#fff07a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f5e05a'; x.fillRect(0, 0, w, 16);
    x.strokeStyle = 'rgba(60,50,120,.6)'; x.lineWidth = 2;
    for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(12, 34 + k * 22); for (let xx = 0; xx < 90 - k * 12; xx += 6) x.lineTo(12 + xx, 34 + k * 22 + Math.sin(xx + k) * 3); x.stroke(); }
  });
  const memoTop = lam(0xffffff, { map: mt }), memoSide = lam(0xf0dd60);
  const memo = mesh(new THREE.BoxGeometry(W.memoR.w, .8, W.memoR.h), [memoSide, memoSide, memoTop, memoSide, memoSide, memoSide], W.memoR.x + W.memoR.w / 2, -BOARD_T + .4, W.memoR.y + W.memoR.h / 2);
  memo.rotation.y = .08; R.add(memo);
  // 인스턴스
  const flat = c => lam(c, { flatShading: true });
  w3.trunk = mkI(R, new THREE.CylinderGeometry(1, 1.25, 1, 6).translate(0, .5, 0), flat(0xffffff), 1000);
  w3.puff = mkI(R, new THREE.IcosahedronGeometry(1, 1), flat(0xffffff), 4000);
  w3.pine = mkI(R, new THREE.ConeGeometry(1, 1, 7).translate(0, .5, 0), flat(0xffffff), 3000);
  w3.bush = mkI(R, new THREE.IcosahedronGeometry(1, 1), flat(0xffffff), 300);
  w3.berry = mkI(R, new THREE.SphereGeometry(1, 6, 4), lam(0xffffff), 300, false);
  w3.rock = mkI(R, new THREE.DodecahedronGeometry(1, 0), flat(0xffffff), 600);
  w3.box = mkI(R, new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), lam(0xffffff), 2500);
  w3.log = mkI(R, new THREE.CylinderGeometry(1, 1, 1, 7).rotateZ(Math.PI / 2), flat(0xffffff), 300);
  w3.ball = mkI(R, new THREE.SphereGeometry(1, 8, 6), lam(0xffffff), 300, false);
  // 그림자 원판
  w3.blob = blobTex();
  w3.blobGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  // 모닥불 불꽃
  w3.flame = new THREE.Group();
  w3.flameA = mesh(new THREE.ConeGeometry(3.4, 9, 7).translate(0, 4.5, 0), new THREE.MeshBasicMaterial({ color: 0xff7a28 }), 0, 0, 0, false);
  w3.flameB = mesh(new THREE.ConeGeometry(2, 6, 7).translate(0, 3, 0), new THREE.MeshBasicMaterial({ color: 0xffe08a }), 0, 0, 0, false);
  w3.flame.add(w3.flameA, w3.flameB); R.add(w3.flame);
  // 구름
  w3.cloud = new THREE.Group(); w3.cloudMat = lam(0xf2f5fa, { transparent: true, flatShading: true });
  for (const [dx, dy, dz, r] of [[-26, 2, 4, 15], [-10, 8, -4, 19], [10, 6, -2, 18], [27, 0, 4, 14], [0, -2, 10, 17], [-16, -4, 12, 12], [17, -3, 12, 12]])
    w3.cloud.add(mesh(new THREE.IcosahedronGeometry(r, 1), w3.cloudMat, dx, dy, dz, true));
  w3.cloud.visible = false; R.add(w3.cloud);
  // 구름 그림자
  w3.cshadow = [0, 1, 2].map(() => { const m = new THREE.Mesh(w3.blobGeo || new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: w3.blob, transparent: true, opacity: .1, depthWrite: false, depthTest: false })); m.renderOrder = 1; R.add(m); return m; });
  // 손 그림자
  w3.hand = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0a0602, alphaMap: handTex(), transparent: true, opacity: 0, depthWrite: false, depthTest: false })); w3.hand.renderOrder = 1; w3.hand.visible = false; R.add(w3.hand);
  w3.pilTex = canvasTex(4, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#000'); g.addColorStop(.35, '#555'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, false);
  // 커서 고리
  w3.cursor = mesh(new THREE.RingGeometry(.93, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false, depthTest: false }), 0, 0, 0, false);
  w3.cursor.visible = false; w3.cursor.renderOrder = 5; R.add(w3.cursor);
  // 파티클
  const CAP = 1400, pg2 = new THREE.BufferGeometry();
  w3.pPos = new Float32Array(CAP * 3); w3.pCol = new Float32Array(CAP * 4); w3.pSize = new Float32Array(CAP);
  pg2.setAttribute('position', new THREE.BufferAttribute(w3.pPos, 3).setUsage(THREE.DynamicDrawUsage));
  pg2.setAttribute('acolor', new THREE.BufferAttribute(w3.pCol, 4).setUsage(THREE.DynamicDrawUsage));
  pg2.setAttribute('size', new THREE.BufferAttribute(w3.pSize, 1).setUsage(THREE.DynamicDrawUsage));
  w3.pMat = new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 600 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec4 acolor;attribute float size;uniform float uScale;varying vec4 vC;void main(){vC=acolor;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.,size*uScale/-mv.z);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'varying vec4 vC;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);if(r>.5)discard;gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(.5,.3,r));}',
  });
  w3.points = new THREE.Points(pg2, w3.pMat); w3.points.frustumCulled = false; w3.points.renderOrder = 4; w3.pCap = CAP; R.add(w3.points);
  w3.bolts = new Map(); w3.mets = new Map();
  w3.qring = [0, 1, 2, 3].map(() => { const m = mesh(new THREE.RingGeometry(.86, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true, depthWrite: false, depthTest: false }), 0, 0, 0, false); m.renderOrder = 3; m.visible = false; R.add(m); return m; });
  buildRelics();
}
function updateHeights() {
  computeHeights();
  const pos = terGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, hAt(pos.getX(i), pos.getZ(i)));
  pos.needsUpdate = true; terGeo.computeVertexNormals();
  updWaterMask();
}
function updWaterMask() {
  const id = waterX.createImageData(W.GW, W.GH), d = id.data;
  for (let i = 0; i < W.n; i++) { const v = W.type[i] === 2 ? 255 : W.cw[i] > 0 ? Math.min(255, W.cw[i] * 230) : 0; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  waterX.putImageData(id, 0, 0); waterTex.needsUpdate = true;
}
function onTerrainRedraw() { if (!world3) return; terTex.needsUpdate = true; updWaterMask(); }
function updFireMap() {
  if (!W.fireCount && !world3.fireWas) return;
  world3.fireWas = W.fireCount;
  const id = fireX.createImageData(W.GW, W.GH), d = id.data;
  for (let i = 0; i < W.n; i++) { const f = W.fire[i]; d[i * 4] = 255 * f; d[i * 4 + 1] = 110 * f; d[i * 4 + 2] = 25 * f; d[i * 4 + 3] = 255; }
  fireX.putImageData(id, 0, 0); fireTex.needsUpdate = true;
}

/* 스프라이트 (2D 인물) — 같은 모습은 한 번만 그려 텍스처를 나눠 쓴다 */
const SPR_W = 26, SPR_H = 34, SPR_FOOT = 5, SPR_PX = 3, SPR_CAP = 700;
let SPRITE = false;
const sprCache = new Map();
function sprKey(e) {
  const af = Math.floor(T * 10) % 6;
  if (e.kind === 'p') {
    const t = e.task && e.task.type;
    const working = t && ((t === 'chop' && e.task.ph === 1) || (t === 'quarry' && e.task.ph === 1) || (t === 'build' && !e.moving && !e.carry));
    const anim = e.held || working || e.daze > 0;
    return ['p', e.tunic, e.hair, e.skin, e.age < 1 ? Math.round(e.age * 4) : 9, e.face, e.swim ? 1 : 0, t === 'sleep' && !e.moving ? 1 : 0,
      e.moving ? Math.floor(((e.walk % TAU) + TAU) % TAU / TAU * 6) : 'x', e.praying || e.kneel > 0 ? 1 : 0, t === 'flee' ? 1 : 0, working ? t : 0, e.sick ? 1 : 0, e.thief ? 1 : 0,
      e.held ? 1 : 0, e.carry || 0, e.char > 0 ? 1 : 0, e.daze > 0 ? 1 : 0, e.love > .5 ? 1 : 0, anim ? af : 0, hasLaw('hat') && e.age >= 1 ? 1 + e.id % 5 : 0].join('|');
  }
  return [e.kind, e.lamb ? Math.round(e.lamb * 3) : 0, e.face, e.swim ? 1 : 0, e.moving ? Math.floor(((e.walk * 1.4 % TAU) + TAU) % TAU / TAU * 6) : 'x',
    e.held ? 1 : 0, e.daze > 0 ? 1 : 0, e.kind === 'wolf' ? af + (darkness() > .2 ? 'n' : 'd') : e.held ? af : 0].join('|');
}
function sprTex(e) {
  const key = sprKey(e); let c = sprCache.get(key);
  if (c) { sprCache.delete(key); sprCache.set(key, c); return c; }
  const cv2 = document.createElement('canvas'); cv2.width = SPR_W * SPR_PX; cv2.height = SPR_H * SPR_PX;
  const x = cv2.getContext('2d'); x.setTransform(SPR_PX, 0, 0, SPR_PX, SPR_W / 2 * SPR_PX, (SPR_H - SPR_FOOT) * SPR_PX);
  const proxy = Object.create(e); proxy.x = 0; proxy.y = 0; proxy.z = 0;
  if (e.moving) proxy.walk = (Math.floor(((e.walk % TAU) + TAU) % TAU / TAU * 6) + .5) / 6 * TAU / (e.kind === 'p' ? 1 : 1.4);
  const keepT = T; T = (Math.floor(T * 10) % 6) / 10;
  const keep = ctx; ctx = x; SPRITE = true;
  try { if (e.kind === 'p') drawPerson(proxy); else drawAnimal(proxy); } finally { SPRITE = false; ctx = keep; T = keepT; }
  const tex = new THREE.CanvasTexture(cv2); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  sprCache.set(key, tex);
  if (sprCache.size > SPR_CAP) { const old = sprCache.keys().next().value; sprCache.get(old).dispose(); sprCache.delete(old); }
  return tex;
}
function makeSprite(e) {
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, alphaTest: .3 }));
  spr.center.set(.5, SPR_FOOT / SPR_H); spr.scale.set(SPR_W * SPR_SCALE, SPR_H * SPR_SCALE, 1);
  const sh = new THREE.Mesh(world3.blobGeo, new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: world3.blob, transparent: true, opacity: .3, depthWrite: false }));
  sh.renderOrder = 2;
  world3.R.add(spr, sh);
  const s = { spr, sh };
  world3.sprites.set(e, s); return s;
}

/* 파티클 색 */
const colCache = new Map();
function rgba(s) {
  let c = colCache.get(s); if (c) return c;
  if (s[0] === '#') { let h = s.slice(1); if (h.length === 3) h = h.split('').map(q => q + q).join(''); const n = parseInt(h, 16); c = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, 1]; }
  else { const m = s.match(/[\d.]+/g).map(Number); c = [m[0] / 255, m[1] / 255, m[2] / 255, m[3] === undefined ? 1 : m[3]]; }
  colCache.set(s, c); return c;
}

/* 매 프레임 동기화 */
let shTick = 0;
function render3D(dt) {
  const w3 = world3; if (!w3) return;
  if (W.hDirty) updateHeights();
  updFireMap();
  const dk = darkness(), nf = dk / .62;
  // 빛
  const ph = phase(), dusk = ph > .66 && ph < .84 ? Math.sin((ph - .66) / .18 * Math.PI) : 0;
  sun.intensity = lerp(2.4, .18, nf); hemi.intensity = lerp(1.15, .32, nf);
  sun.color.setRGB(1, lerp(.94, .7, dusk), lerp(.85, .55, dusk));
  hemi.color.setRGB(lerp(.9, .35, nf), lerp(.94, .42, nf), 1);
  sun.position.set(W.BW / 2 - 90 - (ph < .8 ? Math.cos(ph / .8 * Math.PI) : -Math.cos((ph - .8) / .2 * Math.PI)) * 440, 700, W.BH / 2 + 380); sun.target.position.set(W.BW / 2, 0, W.BH / 2); sun.target.updateMatrixWorld();
  scene.background.setRGB(lerp(.15, .06, nf), lerp(.11, .06, nf), lerp(.085, .1, nf)); scene.fog.color.copy(scene.background);
  const fl = .85 + Math.sin(T * 11) * .08 + Math.sin(T * 17) * .07;
  const cgh = groundH(V.cx, V.cy);
  campLight.position.set(V.cx, cgh + 14, V.cy); campLight.intensity = (.5 + nf * 3.2) * fl;
  if (W.fireCount) {
    let sx = 0, sy = 0, k = 0; for (let i = 0; i < W.n; i++) if (W.fire[i] > .2) { sx += (i % W.GW); sy += (i / W.GW) | 0; k++; }
    if (k) { fireLight.position.set((sx / k + .5) * TS, 30, (sy / k + .5) * TS); fireLight.intensity = Math.min(5, k * .18) * (.5 + nf) * fl; fireLight.distance = 160 + Math.min(300, k * 6); }
  } else fireLight.intensity = 0;
  const fx = W.lightFx;
  if (fx) { fxLight.position.set(fx.x, 50, fx.y); fxLight.intensity = Math.min(1, fx.t * 2) * 6; fxLight.distance = fx.r * 2.4; } else fxLight.intensity = 0;
  for (const m of W.meteors) { fxLight.position.set(m.x, (m.z || 0) + 20, m.y); fxLight.intensity = 5; fxLight.distance = 300; }
  // 나무
  let nt = 0, np = 0, npn = 0; const LF = seasonTint && seasonTint.leaf || [0x3f7f3a, 0x4f9542, 0x5ea64c, 0x74b955];
  for (const t of W.trees) {
    const g = .3 + .7 * t.growth, gh = groundH(t.x, t.y), sx = t.shake > 0 ? Math.sin(T * 60) * .8 : 0, sway = Math.sin(T * 1.3 + t.sway) * .5 * g;
    const burn = t.burning > 0, fl2 = Math.sin(T * 20 + t.sway) * .5 + .5;
    if (t.charred) { setI(w3.trunk, nt++, t.x, gh, t.y, 1.5 * g, 13 * g, 1.5 * g, 0, 0x2a2220); continue; }
    setI(w3.trunk, nt++, t.x + sx, gh, t.y, 1.3 * g, 11 * g, 1.3 * g, 0, 0x6b4428);
    if (t.pine) {
      for (let k = 0; k < 3; k++) {
        const c = burn ? (fl2 > .5 === (k % 2 === 0) ? 0xff8a30 : 0xc4431a) : (seasonTint === TINT.winter ? [0x5f8574, 0xa9c4be, 0xf2f7f9] : [0x2b5e38, 0x3a7a46, 0x4d9455])[k];
        const r = (10 - k * 2.6) * g * .85;
        setI(w3.pine, npn++, t.x + sx + sway * k * .4, gh + 5 * g + k * 5.5 * g, t.y, r, 10 * g, r, t.sway, c);
      }
    } else {
      const r = 7 * g;
      for (let k = 0; k < t.puffs.length; k++) {
        const [dx, dy, s] = t.puffs[k];
        const c = burn ? (fl2 > .5 === (k % 2 === 0) ? 0xff9a40 : 0xc4431a) : LF[k];
        setI(w3.puff, np++, t.x + dx * g + sway + sx, gh + 13 * g + (2 - dy) * g * .7 + k * .5 * g, t.y + dy * g * .7, r * s * 1.15, r * s * 1.05, r * s * 1.15, t.sway + k, c);
      }
    }
  }
  doneI(w3.trunk, nt); doneI(w3.puff, np); doneI(w3.pine, npn);
  // 덤불, 바위
  let nb = 0, nbr = 0;
  const bpos = [[-2.5, 3, 1.5], [2.2, 3.4, -1], [0, 4.6, 2.6]];
  for (const b of W.bushes) {
    const gh = groundH(b.x, b.y);
    setI(w3.bush, nb++, b.x - 2.2, gh + 2.6, b.y, 4, 3.6, 4, b.x, 0x3f7a33); setI(w3.bush, nb++, b.x + 2.2, gh + 3, b.y - .5, 3.8, 3.8, 3.8, b.y, 0x5a9c46);
    for (let k = 0; k < b.berries; k++) setI(w3.berry, nbr++, b.x + bpos[k][0], gh + bpos[k][1] + 1.6, b.y + bpos[k][2], 1.2, 1.2, 1.2, 0, 0xe0303a);
  }
  doneI(w3.bush, nb); doneI(w3.berry, nbr);
  let nr = 0;
  for (const r of W.rocks) setI(w3.rock, nr++, r.x, groundH(r.x, r.y) + r.s * .35, r.y, r.s * 1.1, r.s * .7, r.s * .85, r.x * .37, (r.x | 0) % 2 ? 0x8d8a86 : 0xa09b94);
  // 상자들: 밭, 작물, 무덤, 장작, 바구니
  let nx = 0, nl = 0, nball = 0;
  for (const f of W.fields) {
    const gh = groundH(f.x, f.y);
    if (!f.built) { const p = prog(f); setI(w3.box, nx++, f.x - (14 - 14 * p) * BS, gh - .4, f.y, Math.max(.1, 28 * p) * BS, 1, 18 * BS, 0, 0xb08a60); continue; }
    if (placing && placing.b === f) continue;
    setI(w3.box, nx++, f.x, gh - .6, f.y, 28 * BS, 1.6, 18 * BS, 0, 0x7d5a38);
    const g = f.growth, cc = g >= 1 ? 0xe8c040 : g > .7 ? 0xb8c048 : 0x5fae44;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) setI(w3.box, nx++, f.x + (c * 3.9 - 11.5) * BS + Math.sin(T * 2 + c + r) * .2, gh + .9, f.y + (r * 4.1 - 6) * BS, 1.6, .6 + g * 6.5, 1.6, 0, cc);
  }
  for (const gv of W.graves) { const gh = groundH(gv.x, gv.y), a = gv.t > 40 ? 1 - (gv.t - 40) / 10 : 1; setI(w3.box, nx++, gv.x, gh, gv.y, 4.6, 7 * a, 2.4, 0, 0x9a958e); setI(w3.box, nx++, gv.x, gh, gv.y + 3, 5, 1 * a, 4, 0, 0x7a5a3a); }
  // 모닥불
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; setI(w3.rock, nr++, V.cx + Math.cos(a) * 7, cgh + .8, V.cy + Math.sin(a) * 7, 2.1, 1.6, 2.1, a, k % 2 ? 0x8d8a86 : 0xa5a19a); }
  setI(w3.log, nl++, V.cx, cgh + 1.5, V.cy, 6, 1.3, 1.3, .6, 0x5a3a22); setI(w3.log, nl++, V.cx, cgh + 1.8, V.cy, 6, 1.3, 1.3, -.6, 0x5a3a22);
  for (let k = 0; k < 9; k++) { const row = Math.floor(k / 5), c = k % 5; setI(w3.log, nl++, V.cx - 20 - row, cgh + 1.2 + row * 2.1, V.cy + 6 - c * 2.3 + row, 5, 1.05, 1.05, Math.PI / 2 + .1, k % 2 ? 0x8a5a30 : 0x9c6a3c); }
  for (const b of W.blds) if (!b.built) { const gh = groundH(b.x, b.y), r = bR(b.kind), k1 = Math.ceil((1 - prog(b)) * 7); for (let k = 0; k < k1; k++) { setI(w3.log, nl++, b.x - r - 6 + (k % 3) * .5, gh + 1.1 + Math.floor(k / 3) * 2.1, b.y + r * .5 - (k % 3) * 2.2, 4, 1, 1, 0, 0x9c6a3c); setI(w3.rock, nr++, b.x + r + 5 + (k % 3) * 2.4, gh + 1.4 + Math.floor(k / 3) * 1.8, b.y + r * .4 - (k % 2) * 2.2, 1.6, 1.3, 1.5, k, 0xa09b94); } }
  // 소원: 바닥 고리, 목적지 깃발, 낚시찌
  let nq = 0;
  for (const q of W.quests) {
    if (q.ring) { const m = w3.qring[nq++]; if (m) { const gh = groundH(q.ring.x, q.ring.y); m.visible = true; m.position.set(q.ring.x, Math.max(gh, WATER_Y) + 1.4, q.ring.y); m.scale.setScalar(q.r * (1 + Math.sin(T * 4) * .04)); m.material.opacity = .65 + Math.sin(T * 5) * .25; } }
    if (q.flag) { const f = q.ring, gh = groundH(f.x, f.y); setI(w3.box, nx++, f.x, gh, f.y, 1, 20, 1, 0, 0x7a4e2a); setI(w3.box, nx++, f.x + 5, gh + 13 + Math.sin(T * 5) * .4, f.y, 9, 6, .6, Math.sin(T * 4) * .2, 0xff5a3c); }
    if (q.type === 'fish') setI(w3.ball, nball++, q.tap.x, WATER_Y + (q.bite > 0 ? -2.4 : 1 + Math.sin(T * 3) * .4), q.tap.y, 2.4, 2.4, 2.4, 0, 0xff4a30);
  }
  for (; nq < w3.qring.length; nq++) w3.qring[nq].visible = false;
  doneI(w3.box, nx); doneI(w3.ball, nball);
  const fs = isNight() ? 1.4 : 1;
  w3.flame.position.set(V.cx, cgh + 1.2, V.cy);
  w3.flameA.scale.set(1, fs * (.8 + Math.sin(T * 13) * .2), 1); w3.flameB.scale.set(1, fs * (.8 + Math.sin(T * 17 + 1) * .25), 1);
  w3.flameA.rotation.y = T * 3;
  // 집
  const live = new Set();
  for (const h of W.houses) {
    live.add(h); let o = w3.houses.get(h);
    if (o && o.tier !== houseTier(h.lv)) { o.g.removeFromParent(); freeG(o.g); o = null; }
    if (!o) { o = makeHouse(h); w3.houses.set(h, o); }
    syncB(h, o);
    if (h.built) {
      const b = h.burning ? clamp(1 - h.hp, 0, 1) : 0;
      o.wallM.color.copy(o.wallC).lerp(col2.set(0x3a2a22), b);
      o.roofM.color.copy(o.roofC).lerp(col2.set(0x2a1a12), h.burning ? .4 + b * .5 : 0);
      o.winM.emissiveIntensity = dk > .15 && (window.VISIT || W.people.some(p => p.home === h && p.inside)) ? 1.4 : 0;
    }
  }
  for (const [h, o] of w3.houses) if (!live.has(h)) { o.g.removeFromParent(); freeG(o.g); w3.houses.delete(h); }
  // 공공 건물
  const liveB = new Set();
  for (const b of W.blds) {
    liveB.add(b); let o = w3.blds.get(b); const fl = b.kind === 'stairs' ? Math.min(4, b.lv) : b.kind === 'altar' ? Math.min(6, Math.floor(b.lv / 4)) : Math.min(4, Math.floor(b.lv / 5));
    if (o && (o.dirty || o.fl !== fl)) { o.g.removeFromParent(); freeG(o.g); o = null; }
    if (!o) { o = makeBld(b); o.fl = fl; w3.blds.set(b, o); }
    syncB(b, o); if (b.built) animB(b, o, dt, dk);
  }
  for (const [b, o] of w3.blds) if (!liveB.has(b)) { o.g.removeFromParent(); freeG(o.g); w3.blds.delete(b); }
  doneI(w3.rock, nr); doneI(w3.log, nl);
  // 장난감 기차
  if (hasBld('train') && W.blds.some(b => b.kind === 'train' && b.built)) {
    const t = w3.train || (w3.train = makeTrain(w3.R)); t.u = (t.u + dt / 34) % 1;
    t.cars.forEach((c, k) => { const [x, y, a] = t.at(t.u - k * 19 / t.L0); c.position.set(x, -BOARD_T + 1.6, y); let d = a - c.rotation.y; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; c.rotation.y += d * Math.min(1, dt * 7); });
    if (R() < dt * 5) { const c = t.cars[0].position; part('smoke', c.x, c.z, { z: 20, vz: 16, max: 1.8, s: 2, c: 'rgba(235,232,226,.7)' }); } if (R() < dt * .02 && started) SFX.toot();
  }
  // 짓는 자리 미리보기
  if (placing) { const p = placing, gh = groundH(p.x, p.y); p.g.position.set(p.x, gh, p.y); p.g.userData.ring.material.color.set(p.ok ? 0x7dff8a : 0xff5040); p.g.userData.body.position.y = Math.abs(Math.sin(T * 3)) * 3; }
  // 구름 그림자 (판 위에서만)
  W.shadows.forEach((sd, k) => { const m = w3.cshadow[k]; if (!m) return; const on = sd.x > -sd.r * .5 && sd.x < W.BW + sd.r * .5; m.visible = on; m.position.set(clamp(sd.x, 0, W.BW), 13, sd.y); m.scale.set(sd.r, 1, sd.r * .7); m.material.opacity = .1 * (1 - darkness()); });
  // 구름
  const c = W.cloud;
  w3.cloud.visible = c.a > .02;
  if (w3.cloud.visible) { w3.cloud.position.set(c.x, 92 + Math.sin(T * 1.5) * 2, c.y); w3.cloudMat.opacity = c.a * .95; w3.cloud.scale.setScalar(.8 + c.a * .2); }
  // 번개
  for (const b of W.bolts) if (!w3.bolts.has(b)) {
    const gh = groundH(b.x, b.y) + b.h, sx = b.x + rand(-70, 70), sz = b.y + rand(-70, 70), pts = [], seg = 14;
    for (let k = 0; k <= seg; k++) { const f = k / seg, j = k && k < seg ? 1 : 0; pts.push(new THREE.Vector3(lerp(sx, b.x, f) + j * rand(-12, 12), lerp(520, gh, f), lerp(sz, b.y, f) + j * rand(-12, 12))); }
    const path = new THREE.CurvePath(); for (let k = 0; k < seg; k++) path.add(new THREE.LineCurve3(pts[k], pts[k + 1]));
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TubeGeometry(path, seg * 3, 1.3, 5, false), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(path, seg * 3, 4.5, 6, false), new THREE.MeshBasicMaterial({ color: 0x9fc0ff, transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false })));
    w3.R.add(g); w3.bolts.set(b, g);
  }
  for (const [b, g] of w3.bolts) {
    if (!W.bolts.includes(b)) { g.removeFromParent(); g.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); w3.bolts.delete(b); continue; }
    const a = 1 - b.t / b.max; g.children[0].material.opacity = a; g.children[1].material.opacity = .35 * a;
  }
  // 운석
  for (const m of W.meteors) if (!w3.mets.has(m)) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.IcosahedronGeometry(7, 1), lam(0x5a3a2a, { emissive: 0xff6a20, emissiveIntensity: .8, flatShading: true }), 0, 0, 0, true));
    g.add(mesh(new THREE.SphereGeometry(12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffb060, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, 0, false));
    const warn = mesh(new THREE.RingGeometry(.9, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3c28, transparent: true, depthWrite: false, depthTest: false }), 0, 0, 0, false);
    warn.scale.setScalar(44); w3.R.add(g, warn); w3.mets.set(m, { g, warn });
  }
  for (const [m, o] of w3.mets) {
    if (!W.meteors.includes(m)) { o.g.removeFromParent(); o.warn.removeFromParent(); w3.mets.delete(m); continue; }
    o.g.position.set(m.x, (m.z || 0) + groundH(m.tx, m.ty), m.y); o.g.rotation.x += dt * 6;
    o.warn.position.set(m.tx, groundH(m.tx, m.ty) + 1.2, m.ty); o.warn.material.opacity = .5 + Math.sin(T * 20) * .4;
  }
  // 손 그림자: 마우스를 따라다니고, 손가락으로 누르면 잠깐 드리운다
  { const h = handPos(), m = w3.hand, o = h ? .42 * (1 - dk) : 0; w3.handO = lerp(w3.handO || 0, o, Math.min(1, dt * 9)); m.visible = w3.handO > .01; m.material.opacity = w3.handO; if (h) { const k = clamp(C3.dist * .085, 30, 62), f = Math.min(1, dt * 14); if (!w3.handO || hyp(m.position.x - h.x, m.position.z - h.y) > 160) m.position.set(h.x, 6, h.y); m.position.set(lerp(m.position.x, h.x, f), 6, lerp(m.position.z, h.y + k * .3, f)); m.scale.set(k * (W.handAt ? .9 : 1), 1, k); } }
  // 커서
  const rad = { rain: 48, bless: 62, meteor: 44 }[tool];
  if (ptr && ptr.fine && rad && started && !gest) {
    const w = toWorld(ptr.x, ptr.y); w3.cursor.visible = !w.miss;
    w3.cursor.position.set(w.x, Math.max(groundH(w.x, w.y), WATER_Y) + 1.5, w.y); w3.cursor.scale.setScalar(rad);
    w3.cursor.material.color.set(tool === 'meteor' ? 0xff5040 : 0xffffff);
  } else w3.cursor.visible = false;
  // 빛기둥
  for (const p of W.parts) if (p.t === 'pillar' && !p.mesh) { const g = new THREE.CylinderGeometry(1, 1, 300, 24, 1, true).translate(0, 150, 0); p.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(p.c), alphaMap: w3.pilTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); w3.R.add(p.mesh); w3.rings.push(p); }
  // 링 파티클
  for (const p of W.parts) if (p.t === 'ring' && !p.mesh) {
    p.mesh = mesh(new THREE.RingGeometry(.9, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }), 0, 0, 0, false);
    const cc = rgba(p.c); p.mesh.material.color.setRGB(cc[0], cc[1], cc[2], THREE.SRGBColorSpace); w3.R.add(p.mesh); w3.rings.push(p);
  }
  w3.rings = w3.rings.filter(p => {
    if (p.life >= p.max || !W.parts.includes(p)) { p.mesh.removeFromParent(); p.mesh.geometry.dispose(); p.mesh.material.dispose(); return false; }
    if (p.t === 'pillar') { const f = p.life / p.max; p.mesh.position.set(p.x, groundH(p.x, p.y), p.y); const r = p.s * (1.15 - f * .5) * Math.min(1, f * 8 + .2); p.mesh.scale.set(r, 1, r); p.mesh.material.opacity = .32 * Math.min(1, (1 - f) * 1.6); return true; }
    const f = p.life / p.max, r = p.grow ? p.s * (.2 + f * .8) : p.s * (1 + f * 3);
    p.mesh.position.set(p.x, groundH(p.x, p.y) + 1.5, p.y); p.mesh.scale.setScalar(r); p.mesh.material.opacity = 1 - f; return true;
  });
  // 점 파티클
  let n = 0; const P = w3.pPos, Cc = w3.pCol, S = w3.pSize;
  const put = (x, y, z, size, c, a) => { if (n >= w3.pCap) return; P[n * 3] = x; P[n * 3 + 1] = y; P[n * 3 + 2] = z; Cc[n * 4] = c[0]; Cc[n * 4 + 1] = c[1]; Cc[n * 4 + 2] = c[2]; Cc[n * 4 + 3] = a * c[3]; S[n] = size; n++; };
  const FL = [rgba('#fff0a0'), rgba('#ffa030'), rgba('#e04a20')];
  for (const p of W.parts) {
    if (p.t === 'ring' || p.t === 'pillar') continue;
    const f = p.life / p.max, gy = groundH(p.x, p.y) + p.z;
    switch (p.t) {
      case 'flame': put(p.x, gy, p.y, p.s * 2.2 * (1 - f * .6), FL[f < .3 ? 0 : f < .6 ? 1 : 2], 1 - f); break;
      case 'smoke': put(p.x, gy, p.y, p.s * 2.2, rgba(p.c), (1 - f) * .5); break;
      case 'steam': put(p.x, gy, p.y, 4 + f * 4, rgba(p.c), (1 - f) * .5); break;
      case 'debris': case 'chip': case 'leaf': put(p.x, gy, p.y, p.s * 1.4, rgba(p.c), f > .8 ? (1 - f) * 5 : 1); break;
      case 'snow': put(p.x, gy, p.y, p.s * 1.5, rgba(p.c), Math.min(1, (1 - f) * 4)); break;
      case 'petal': put(p.x + Math.sin(p.life * 2 + p.s) * 4, gy, p.y, p.s * 1.7, rgba(p.c), Math.min(1, (1 - f) * 4)); break;
      case 'dust': put(p.x, gy, p.y, p.s * 2 * (1 + f), rgba(p.c), (1 - f) * .8); break;
      case 'drop': put(p.x, gy, p.y, 1.3, rgba(p.c), .8); if (p.z <= 2 && !p.sp) { p.sp = 1; part('splash', p.x, p.y, { max: .25, s: 1.5, c: 'rgba(220,240,255,.8)' }); } break;
      case 'splash': put(p.x, gy + .3, p.y, p.s * 2 * (1 + f * 2), rgba(p.c), (1 - f) * .7); break;
      case 'heart': { const hs = p.s * .55; put(p.x - hs * .5, gy + hs * .35, p.y, p.s * 1.3, rgba(p.c), 1 - f); put(p.x + hs * .5, gy + hs * .35, p.y, p.s * 1.3, rgba(p.c), 1 - f); put(p.x, gy - hs * .25, p.y, p.s * 1.1, rgba(p.c), 1 - f); put(p.x, gy - hs * .7, p.y, p.s * .6, rgba(p.c), 1 - f); break; }
      case 'mote': put(p.x, gy, p.y, p.s * 4.4, rgba('rgba(255,220,100,.35)'), 1 - f); put(p.x, gy, p.y, p.s * 1.4, rgba(p.c), 1 - f); break;
      case 'spark': case 'star': put(p.x, gy, p.y, p.s * 2, rgba(p.c), 1 - f); break;
      case 'ghost': put(p.x + Math.sin(p.life * 4) * 2, gy + 4, p.y, 7, rgba('#ffffff'), (1 - f) * .7); break;
    }
  }
  const pg = w3.points.geometry; pg.setDrawRange(0, n);
  pg.attributes.position.needsUpdate = true; pg.attributes.acolor.needsUpdate = true; pg.attributes.size.needsUpdate = true;
  w3.pMat.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  // 스프라이트
  const lvl = 1 - nf * .62, liveS = new Set(), hopL = hasLaw('hop');
  const doS = e => {
    liveS.add(e); let s = w3.sprites.get(e); if (!s) s = makeSprite(e);
    if (e.inside || e.gone) { s.spr.visible = s.sh.visible = false; return; }
    s.spr.visible = true;
    const tx = sprTex(e); if (s.spr.material.map !== tx) { s.spr.material.map = tx; s.spr.material.needsUpdate = true; }
    s.spr.position.set(e.x, baseY(e) + (hopL && e.kind === 'p' && e.moving && !e.held && !e.air ? Math.abs(Math.sin(T * 9 + e.id)) * 5 : 0), e.y);
    const dc = hyp(e.x - V.cx, e.y - V.cy), br = dc < 80 ? lerp(1, lvl, dc / 80) : lvl;
    s.spr.material.color.setScalar(br);
    s.spr.material.opacity = e.falling ? Math.max(0, 1 - e.fallT / 1.3) : 1;
    if (!e.falling && !e.swim) {
      const gh = groundH(e.x, e.y), k = 1 - Math.min(e.z, 160) / 220, ch = e.kind === 'p' && e.age < 1 ? .7 : 1;
      s.sh.visible = true; s.sh.position.set(e.x, gh + .6, e.y); s.sh.scale.set(5 * k * ch, 1, 2.8 * k * ch); s.sh.material.opacity = .35 * k;
    } else s.sh.visible = false;
  };
  for (const p of W.people) doS(p);
  for (const a of W.animals) doS(a);
  for (const [e, s] of w3.sprites) if (!liveS.has(e)) { s.spr.removeFromParent(); s.sh.removeFromParent(); s.spr.material.dispose(); s.sh.material.dispose(); w3.sprites.delete(e); }
  camApply();
  renderer.shadowMap.needsUpdate = (++shTick % 3) === 0;
  renderer.render(scene, camera);
}

/* 매 프레임 효과 (2D 그리기에서 옮겨옴) */
function fxTick(dt) {
  for (let i = 0; i < W.n; i++) {
    const f = W.fire[i]; if (f <= 0) continue;
    const x = ((i % W.GW) + .5) * TS, y = (((i / W.GW) | 0) + .5) * TS;
    if (R() < f * .5) part('flame', x + rand(-7, 7), y + rand(-7, 7), { vz: rand(15, 35), max: rand(.35, .7), s: rand(1.5, 3.2) * (.5 + f) });
    if (R() < f * .05) part('smoke', x, y, { z: 10, vz: 16, max: rand(1.5, 2.5), s: 3, c: 'rgba(60,55,52,.7)' });
  }
  if (R() < .05) part('steam', W.mug.x + rand(-8, 8), W.mug.y + rand(-6, 6), { z: 52, vz: 10, vx: rand(-2, 2), max: 2.5, s: 2, c: 'rgba(255,255,255,.4)' });
  if (R() < .12) part('spark', V.cx + rand(-2, 2), V.cy, { z: 7, vz: rand(20, 40), vx: rand(-6, 6), max: rand(.5, 1), c: '#ffc060', s: .9 });
}

/* 2D 오버레이: 동전 · 소원 · 사건 · 공사 표시 */
function pin(x, y, ico, r, bg, p) { // 화면 밖이면 가장자리에 붙는다
  const m = r + 6, top = view.y + r, bot = view.y + view.h - r, off = x < m || x > VW - m || y < top || y > bot; const qx = clamp(x, m, VW - m), qy = clamp(y, top, bot) + Math.sin(T * 4 + x) * 2;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(qx + 1, qy + 2, r, 0, TAU); ctx.fill();
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(qx, qy, r, 0, TAU); ctx.fill();
  if (p !== undefined) { ctx.lineWidth = 3; ctx.strokeStyle = p < .18 ? '#ff5a3c' : '#7cbf57'; ctx.beginPath(); ctx.arc(qx, qy, r, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.stroke(); }
  if (!off) { ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(qx - 5, qy + r - 2); ctx.lineTo(qx, qy + r + 7); ctx.lineTo(qx + 5, qy + r - 2); ctx.fill(); }
  ctx.fillStyle = '#2a2220'; ctx.font = `${r * 1.15}px sans-serif`; ctx.fillText(ico, qx, qy + 1);
}
function drawMarks(fs) {
  const own = !window.VISIT;
  for (const b of allB()) {
    b.bub = null; const g = groundH(b.x, b.y);
    if (!b.built) { const s = toScreen(b.x, b.y, g + 24); if (!s.behind) { const t = dur(b.t1 - nowMs()), p = prog(b), w = 46; ctx.fillStyle = 'rgba(32,24,20,.78)'; rr(s.x - w / 2 - 3, s.y - 12, w + 6, 24, 8); ctx.fill(); ctx.fillStyle = '#4a3a30'; ctx.fillRect(s.x - w / 2, s.y + 4, w, 4); ctx.fillStyle = '#8fd4f2'; ctx.fillRect(s.x - w / 2, s.y + 4, w * p, 4); ctx.fillStyle = '#fff'; ctx.font = '11px Jua, sans-serif'; ctx.fillText('🔨' + t, s.x, s.y - 3); } continue; }
    if (!own || !ripe(b) || placing) continue;
    const s = toScreen(b.x, b.y, g + bTop(b) + 9); if (s.behind || s.x < -20 || s.x > VW + 20 || s.y < view.y - 16 || s.y > VH) continue;
    const full = clamp(b.pend / Math.max(1, incOf(b) / 60 * bubSec() * 8), 0, 1), r = (VW < 700 ? 10 : 11) + full * 4, y = s.y - r + Math.sin(T * 3 + b.x) * 2; b.bub = { x: s.x, y };
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(s.x + 1, y + 2, r + 2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(s.x, y, r + 2, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(s.x - 4, y + r); ctx.lineTo(s.x, y + r + 7); ctx.lineTo(s.x + 4, y + r); ctx.fill();
    ctx.fillStyle = '#d6962a'; ctx.beginPath(); ctx.arc(s.x, y, r - 1, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffd34a'; ctx.beginPath(); ctx.arc(s.x, y - .8, r - 2.4, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff1b8'; ctx.beginPath(); ctx.arc(s.x - r * .3, y - r * .35, r * .22, 0, TAU); ctx.fill();
  }
  for (const q of W.quests) { const o = qPos(q); if (!o || o.gone || o.held) continue; const h = o.kind === 'p' || o.kind === 'sheep' || o.kind === 'wolf' ? baseY(o) + headH(o) + 12 : groundH(o.x, o.y) + (o.built ? bTop(o) + 14 : 16), s = toScreen(o.x, o.y, h); pin(s.behind ? VW / 2 : s.x, (s.behind ? VH : s.y) - 16, q.ico, VW < 640 ? 14 : 16, '#fff', clamp(q.t / q.max, 0, 1)); }
  if (W.ev) { let sx = 0, sy = 0, n = 0; for (const o of W.ev.o) if (!o.hit && o.m.visible !== false) { const [x, y] = evXY(o); sx += x; sy += y; n++; if (T % .8 < .4 && ['coin', 'plane', 'gift', 'dice'].includes(W.ev.type)) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, EV[W.ev.type].tap * .6, 0, TAU); ctx.stroke(); } } if (n) { sx /= n; sy /= n; if (sx < 0 || sx > VW || sy < view.y || sy > view.y + view.h) pin(sx, sy, EV[W.ev.type].ico, 18, '#e8d4ff'); } }
  if (W.card && W.card.p && !W.card.p.gone && !W.card.p.inside) { const p = W.card.p, s = toScreen(p.x, p.y, baseY(p) + headH(p) + 12); if (!s.behind) pin(s.x, s.y - 16, '📜', 15, '#ffe07a'); }
  if (hintAt && !placing && !sheet) { const o = hintAt, s = o.bub || toScreen(o.x, o.y, groundH(o.x, o.y) + 8); ctx.font = '34px sans-serif'; ctx.fillText('👆', s.x + 5, s.y + 27 + Math.abs(Math.sin(T * 5)) * 9); }
  ctx.font = `${fs}px Jua, "Apple SD Gothic Neo", sans-serif`;
}

/* 말풍선, 이름표, 커서 */
function drawUI(dt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  if (W.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${W.flash * .6})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const fs = VW < 640 ? 12 : 14;
  ctx.font = `${fs}px Jua, "Apple SD Gothic Neo", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const boxes = [];
  const bub = e => {
    if (!e.bubble || e.inside) return;
    const b = e.bubble, s = toScreen(e.x, e.y, baseY(e) + headH(e)); if (s.behind) return;
    const a = Math.min(1, b.t * 3, (b.max - b.t) * 8 + .2);
    const tw = ctx.measureText(b.text).width + 14, th = fs + 10; let y = s.y - th / 2 - (e.q && !e.q.secret ? 58 : 6); // 소원 표시와 겹치지 않게
    if (s.x < -40 || s.x > VW + 40 || y < 0 || y > VH) return;
    for (let k = 0; k < 4; k++) { const h = boxes.find(o => Math.abs(o[0] - s.x) < (o[2] + tw) / 2 && Math.abs(o[1] - y) < th); if (!h) break; y = h[1] - th - 3; } boxes.push([s.x, y, tw]);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; rr(s.x - tw / 2 + 1, y - th / 2 + 2, tw, th, th / 2); ctx.fill();
    ctx.fillStyle = '#fffaf0'; rr(s.x - tw / 2, y - th / 2, tw, th, th / 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s.x - 4, y + th / 2 - 1); ctx.lineTo(s.x, y + th / 2 + 5); ctx.lineTo(s.x + 4, y + th / 2 - 1); ctx.fill();
    ctx.fillStyle = '#2a2220'; ctx.fillText(b.text, s.x, y + 1);
    ctx.globalAlpha = 1;
  };
  for (const p of W.people) bub(p);
  for (const a of W.animals) bub(a);
  if (started) drawMarks(fs);
  if (hoverE && !hoverE.gone && hoverE.kind === 'p' && !hoverE.inside && !hoverE.bubble) {
    const e = hoverE, s = toScreen(e.x, e.y, baseY(e) + headH(e));
    const job = e.held ? '하늘을 나는 중' : e.daze > 0 ? '어질어질' : e.kneel > 0 ? '엎드린 중' : e.q ? TASKNAME.quest : TASKNAME[e.task && e.task.type] || '멍때리는 중';
    const txt = `${e.name}${e.age < 1 ? tr(' (아기)') : ''} · ${tr(job)}`;
    const sub = `${tr(e.love > e.fear ? '❤ 영주님을 따름' : e.fear > .4 ? '😨 영주님을 두려워함' : '🙂 그럭저럭')}`;
    const w1 = Math.max(ctx.measureText(txt).width, ctx.measureText(sub).width * .9) + 18;
    ctx.fillStyle = 'rgba(32,24,20,.88)'; rr(s.x - w1 / 2, s.y - 48, w1, 38, 10); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.fillText(txt, s.x, s.y - 37);
    ctx.font = `${fs - 2}px Jua, sans-serif`; ctx.fillStyle = '#d9c7ad'; ctx.fillText(sub, s.x, s.y - 21);
  }
  if (ptr && ptr.fine && tool && started && !gest && !placing) {
    ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const holding = tool === 'hand' && act && act.type === 'hold';
    const ic = tool === 'hand' ? (holding ? '🤏' : '✋') : TOOL[tool].ico;
    ctx.save(); ctx.translate(ptr.x + (tool === 'hand' ? 4 : 16), ptr.y - (holding ? 18 : tool === 'hand' ? 12 : 16)); if (tool === 'hand') ctx.rotate(-.2);
    ctx.fillText(ic, 0, 0); ctx.restore();
  }
  drawSunArc(); drawFx(dt);
}
