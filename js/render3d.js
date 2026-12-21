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

/* 집 / 깃발 / 공공 건물 */
function gable(w, h, d, m, y) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, h); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0); return mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), m, 0, y, 0); }
function makeHouse(h) {
  const g = new THREE.Group(), built = new THREE.Group(), site = new THREE.Group(), tier = h.tier || 0;
  const roofC = tier === 1 ? 0x4c5a6e : tier === 2 ? new THREE.Color(h.roof).multiplyScalar(.82).getHex() : new THREE.Color(h.roof).getHex();
  const wallM = lam(tier === 2 ? 0xf2e6cc : 0xecd6a8), roofM = lam(roofC, { flatShading: true }), winM = lam(0x8fb0c4, { emissive: 0xffc860, emissiveIntensity: 0 });
  const dark = lam(0x6b4428), stoneM = lam(0xa8a296, { flatShading: true });
  if (tier === 0) {
    built.add(mesh(new THREE.BoxGeometry(20, 12, 15), wallM, 0, 6, 0));
    built.add(gable(26, 10.5, 19, roofM, 12));
    built.add(mesh(new THREE.BoxGeometry(5, 8, .8), dark, 0, 4, 7.6, false));
    built.add(mesh(new THREE.BoxGeometry(4, 3.4, .8), winM, -6, 7, 7.6, false), mesh(new THREE.BoxGeometry(4, 3.4, .8), winM, 6, 7, 7.6, false));
    built.add(mesh(new THREE.BoxGeometry(.8, 3.4, 4), winM, 10.1, 7, 0, false));
    built.add(mesh(new THREE.BoxGeometry(3, 7, 3), lam(0x7d6a5e), 5, 19, -3));
  } else if (tier === 1) { // 기와집: 돌 기단, 넓은 처마, 기둥
    built.add(mesh(new THREE.BoxGeometry(25, 3, 18), stoneM, 0, 1.5, 0));
    built.add(mesh(new THREE.BoxGeometry(21, 11, 14), wallM, 0, 8.5, 0));
    for (const px of [-10.5, 10.5]) for (const pz of [-7, 7]) built.add(mesh(new THREE.BoxGeometry(1.6, 11, 1.6), dark, px, 8.5, pz));
    built.add(mesh(new THREE.BoxGeometry(29, 1.4, 21), roofM, 0, 14.6, 0));
    built.add(gable(28, 8, 18, roofM, 15));
    built.add(mesh(new THREE.BoxGeometry(30, 1.2, 1.6), roofM, 0, 22.6, 0));
    built.add(mesh(new THREE.BoxGeometry(5, 8, .8), dark, 0, 7, 7.2, false));
    built.add(mesh(new THREE.BoxGeometry(4.5, 4, .8), winM, -6.5, 9, 7.2, false), mesh(new THREE.BoxGeometry(4.5, 4, .8), winM, 6.5, 9, 7.2, false));
  } else { // 이층집
    built.add(mesh(new THREE.BoxGeometry(24, 3, 18), stoneM, 0, 1.5, 0));
    built.add(mesh(new THREE.BoxGeometry(22, 20, 15), wallM, 0, 13, 0));
    built.add(mesh(new THREE.BoxGeometry(23, 1.4, 16), dark, 0, 13, 0));
    built.add(gable(27, 11, 19, roofM, 23));
    built.add(mesh(new THREE.BoxGeometry(3.4, 9, 3.4), lam(0x7d6a5e), 6, 30, -3));
    built.add(mesh(new THREE.BoxGeometry(5, 8, .8), dark, 0, 7, 7.7, false));
    for (const wx of [-6.5, 6.5]) built.add(mesh(new THREE.BoxGeometry(4, 3.6, .8), winM, wx, 9, 7.7, false));
    for (const wx of [-7, 0, 7]) built.add(mesh(new THREE.BoxGeometry(3.6, 3.6, .8), winM, wx, 18, 7.7, false));
    built.add(mesh(new THREE.BoxGeometry(12, .8, 3.5), dark, 0, 15, 9.2));
  }
  site.add(mesh(new THREE.BoxGeometry(22, 1, 16), lam(0x9a7a56), 0, .5, 0));
  const posts = [];
  for (const [px, pz] of [[-9, -6], [9, -6], [-9, 6], [9, 6]]) { const p = mesh(new THREE.BoxGeometry(1.5, 1, 1.5).translate(0, .5, 0), dark, px, 1, pz); site.add(p); posts.push(p); }
  const wp = mesh(new THREE.BoxGeometry(18, 1, 13).translate(0, .5, 0), lam(0xecd6a8), 0, 1, 0); site.add(wp);
  // 고치는 중 비계
  const scaf = new THREE.Group();
  for (const [px, pz] of [[-13, -9], [13, -9], [-13, 9], [13, 9]]) scaf.add(mesh(new THREE.BoxGeometry(.9, 26, .9).translate(0, 13, 0), dark, px, 0, pz));
  scaf.add(mesh(new THREE.BoxGeometry(27, .8, .8), dark, 0, 12, 9), mesh(new THREE.BoxGeometry(27, .8, .8), dark, 0, 20, 9)); scaf.visible = false;
  g.add(built, site, scaf); world3.R.add(g);
  return { g, built, site, scaf, posts, wp, wallM, roofM, winM, roofC: new THREE.Color(roofC), wallC: wallM.color.clone(), tier };
}
function makeShrine() {
  const g = new THREE.Group(), built = new THREE.Group(), site = new THREE.Group();
  const stone = lam(0xa39c90, { flatShading: true }), wood = lam(0x7a4e2a);
  built.add(mesh(new THREE.CylinderGeometry(7, 8.5, 3, 8), stone, 0, 1.5, 0), mesh(new THREE.CylinderGeometry(4.5, 5.5, 2.5, 8), lam(0xb8b1a5, { flatShading: true }), 0, 4.2, 0));
  built.add(mesh(new THREE.CylinderGeometry(.9, 1.1, 46, 8), wood, 0, 28, 0));
  built.add(mesh(new THREE.SphereGeometry(1.8, 12, 8), lam(0xffd24a, { emissive: 0x6a4a00 }), 0, 51.5, 0));
  // 깃발 천 (왕관 무늬)
  const c = document.createElement('canvas'); c.width = 128; c.height = 80; const x = c.getContext('2d');
  x.fillStyle = '#c8392b'; x.fillRect(0, 0, 128, 80); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(0, 0, 10, 80);
  x.fillStyle = '#ffd24a'; x.beginPath(); x.moveTo(36, 56); x.lineTo(36, 26); x.lineTo(50, 40); x.lineTo(64, 20); x.lineTo(78, 40); x.lineTo(92, 26); x.lineTo(92, 56); x.closePath(); x.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const FW = 22, FH = 14, fgeo = new THREE.PlaneGeometry(FW, FH, 12, 2).translate(FW / 2, 0, 0);
  const flag = mesh(fgeo, lam(0xffffff, { map: tex, side: THREE.DoubleSide }), .8, 42, 0); built.add(flag);
  const base = Float32Array.from(fgeo.attributes.position.array);
  site.add(mesh(new THREE.CylinderGeometry(7, 8.5, 2, 8), stone, 0, 1, 0));
  const stub = mesh(new THREE.CylinderGeometry(.9, 1.1, 1, 8).translate(0, .5, 0), wood, 0, 2, 0); site.add(stub);
  g.add(built, site); world3.R.add(g);
  return { g, built, site, stub, flag, base, FW };
}

function makeBld(b) {
  const g = new THREE.Group(), built = new THREE.Group(), site = new THREE.Group(), r = BUILD[b.kind].r, o = { g, built, site };
  const stone = lam(0xb4ada2, { flatShading: true }), stone2 = lam(0x8f897f, { flatShading: true }), wood = lam(0x8a5a32), dark = lam(0x5e3c22), plank = lam(0xc49a64);
  const red = lam(0xc4533a, { flatShading: true }), gold = new THREE.MeshPhongMaterial({ color: 0xe8b84a, shininess: 90, specular: 0xfff0c0 });
  switch (b.kind) {
    case 'well': {
      built.add(mesh(new THREE.CylinderGeometry(6, 6.6, 5, 12, 1, true), stone, 0, 2.5, 0), mesh(new THREE.TorusGeometry(6, 1, 6, 14).rotateX(Math.PI / 2), stone2, 0, 5, 0));
      built.add(mesh(new THREE.CircleGeometry(5.2, 14).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x2a6a9a, shininess: 120 }), 0, 3, 0, false));
      built.add(mesh(new THREE.BoxGeometry(1.2, 13, 1.2), wood, -5.5, 6.5, 0), mesh(new THREE.BoxGeometry(1.2, 13, 1.2), wood, 5.5, 6.5, 0));
      built.add(mesh(new THREE.CylinderGeometry(.7, .7, 11, 6).rotateZ(Math.PI / 2), dark, 0, 10.5, 0));
      built.add(gable(15, 5, 9, red, 13));
      built.add(mesh(new THREE.CylinderGeometry(1.3, 1, 2.2, 8), wood, 1.5, 7, 0));
      break;
    }
    case 'granary': {
      for (const px of [-7, 7]) for (const pz of [-5, 5]) built.add(mesh(new THREE.CylinderGeometry(1, 1, 5, 6), dark, px, 2.5, pz));
      built.add(mesh(new THREE.BoxGeometry(18, 1.2, 13), dark, 0, 5.6, 0));
      built.add(mesh(new THREE.BoxGeometry(17, 10, 12), plank, 0, 11.2, 0));
      built.add(gable(22, 8, 16, lam(0xd8b45a, { flatShading: true }), 16.2));
      built.add(mesh(new THREE.BoxGeometry(5, 6, .8), dark, 0, 10, 6.2, false));
      for (let k = 0; k < 3; k++) built.add(mesh(new THREE.CylinderGeometry(1.6, 1.8, 3.2, 8), lam(0xd9c08a), -10 - k * .4, 1.6, -3 + k * 3));
      break;
    }
    case 'windmill': {
      built.add(mesh(new THREE.CylinderGeometry(4.6, 7, 26, 8), lam(0xf0e6d2, { flatShading: true }), 0, 13, 0));
      built.add(mesh(new THREE.ConeGeometry(5.6, 7, 8), red, 0, 29.5, 0));
      built.add(mesh(new THREE.BoxGeometry(3.4, 5, .8), dark, 0, 2.5, 6.8, false));
      const hub = new THREE.Group(); hub.position.set(0, 24, 6.2);
      hub.add(mesh(new THREE.CylinderGeometry(1.2, 1.2, 2, 8).rotateX(Math.PI / 2), dark, 0, 0, 0));
      for (let k = 0; k < 4; k++) {
        const arm = new THREE.Group(); arm.rotation.z = k * Math.PI / 2;
        arm.add(mesh(new THREE.BoxGeometry(.8, 17, .5), dark, 0, 9, 0)); arm.add(mesh(new THREE.BoxGeometry(4, 13, .3), lam(0xf8f4ea), 2.2, 10, .3)); hub.add(arm);
      }
      built.add(hub); o.spin = hub;
      break;
    }
    case 'market': {
      const awn = [0xd8433a, 0x3d7be4, 0xe4b23d, 0x2fa67a];
      [[-9, -5], [9, -5], [-9, 7], [9, 7]].forEach(([sx, sz], k) => {
        built.add(mesh(new THREE.BoxGeometry(9, 4, 5), plank, sx, 2, sz));
        for (const px of [-4, 4]) built.add(mesh(new THREE.BoxGeometry(.7, 10, .7), dark, sx + px, 5, sz - 2.2));
        const aw = mesh(new THREE.BoxGeometry(11, .6, 7), lam(awn[k]), sx, 10, sz); aw.rotation.x = .25; built.add(aw);
        for (let q = 0; q < 3; q++) built.add(mesh(new THREE.SphereGeometry(1, 6, 4), lam([0xd8433a, 0xf0b030, 0x7cbf57][(q + k) % 3]), sx - 2.5 + q * 2.5, 4.6, sz + .5, false));
      });
      built.add(mesh(new THREE.BoxGeometry(4, 3, 4), wood, 0, 1.5, 1), mesh(new THREE.BoxGeometry(3, 2.4, 3), plank, .5, 4.2, 1.2));
      break;
    }
    case 'bell': {
      built.add(mesh(new THREE.BoxGeometry(11, 3, 11), stone2, 0, 1.5, 0));
      built.add(mesh(new THREE.BoxGeometry(8, 24, 8), stone, 0, 15, 0));
      for (const [px, pz] of [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]]) built.add(mesh(new THREE.BoxGeometry(1.4, 8, 1.4), stone, px, 31, pz));
      built.add(mesh(new THREE.ConeGeometry(7, 8, 4).rotateY(Math.PI / 4), red, 0, 39, 0));
      const bell = mesh(new THREE.CylinderGeometry(1.2, 3, 4.5, 12), gold, 0, 30.5, 0); built.add(bell); o.bell = bell;
      built.add(mesh(new THREE.BoxGeometry(3, 5, .8), lam(0x3a2a20), 0, 5.5, 4.05, false));
      break;
    }
    case 'statue': { // 영주님 동상
      built.add(mesh(new THREE.BoxGeometry(14, 4, 14), stone2, 0, 2, 0), mesh(new THREE.BoxGeometry(9, 8, 9), stone, 0, 8, 0));
      const hand = new THREE.Group(); hand.position.set(0, 12, 0); hand.rotation.y = .4;
      const hm = lam(0xe2dccf, { flatShading: true });
      hand.add(mesh(new THREE.BoxGeometry(9, 11, 4), hm, 0, 9, 0));
      [-3.4, -1.1, 1.2, 3.4].forEach((fx, k) => hand.add(mesh(new THREE.CylinderGeometry(1, 1.1, [8, 9.5, 9, 7][k], 6), hm, fx, 14.5 + [4, 4.75, 4.5, 3.5][k], 0)));
      const th = mesh(new THREE.CylinderGeometry(1.1, 1.3, 7, 6), hm, -6, 10, .5); th.rotation.z = .7; hand.add(th);
      hand.add(mesh(new THREE.CylinderGeometry(3, 3.4, 6, 8), hm, 0, 1, 0));
      built.add(hand);
      break;
    }
    case 'castle': {
      const wallM = lam(0xcfc6b4, { flatShading: true }), roofM = lam(0x3f5f9a, { flatShading: true }), S = 22;
      for (const [x1, z1, x2, z2] of [[-S, -S, S, -S], [-S, S, S, S], [-S, -S, -S, S], [S, -S, S, S]]) {
        const len = Math.hypot(x2 - x1, z2 - z1), wl = mesh(new THREE.BoxGeometry(len, 9, 3), wallM, (x1 + x2) / 2, 4.5, (z1 + z2) / 2);
        wl.rotation.y = -Math.atan2(z2 - z1, x2 - x1); built.add(wl);
        for (let k = 0; k <= 8; k++) { const f = k / 8; built.add(mesh(new THREE.BoxGeometry(2, 2, 2), wallM, lerp(x1, x2, f), 10, lerp(z1, z2, f))); }
      }
      for (const [px, pz] of [[-S, -S], [S, -S], [-S, S], [S, S]]) { built.add(mesh(new THREE.CylinderGeometry(4.5, 5, 16, 10), wallM, px, 8, pz)); built.add(mesh(new THREE.ConeGeometry(5.8, 9, 10), roofM, px, 20.5, pz)); }
      built.add(mesh(new THREE.BoxGeometry(18, 22, 16), wallM, 0, 11, -2));
      built.add(mesh(new THREE.CylinderGeometry(4, 4, 12, 10), wallM, 6, 28, -6), mesh(new THREE.ConeGeometry(5.4, 9, 10), roofM, 6, 38.5, -6));
      built.add(gable(20, 8, 18, roofM, 22));
      built.add(mesh(new THREE.BoxGeometry(7, 8, 1), lam(0x4a3020), 0, 4, S + 1.6, false));
      const flag = mesh(new THREE.BoxGeometry(5, 3, .3), red, 8.5, 46, -6); built.add(mesh(new THREE.CylinderGeometry(.3, .3, 6, 5), dark, 6, 45, -6), flag); o.flag = flag;
      break;
    }
  }
  // 공사 중: 터, 기둥, 올라가는 벽
  site.add(mesh(new THREE.BoxGeometry(r * 2, 1, r * 1.5), lam(0x9a7a56), 0, .5, 0));
  o.posts = [];
  for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = mesh(new THREE.BoxGeometry(1.5, 1, 1.5).translate(0, .5, 0), dark, px * r * .8, 1, pz * r * .6); site.add(q); o.posts.push(q); }
  o.core = mesh(new THREE.BoxGeometry(r * 1.4, 1, r * 1.1).translate(0, .5, 0), b.kind === 'granary' || b.kind === 'market' ? plank : stone, 0, 1, 0); site.add(o.core);
  if (b.kind === 'castle') built.scale.setScalar(1.35);
  g.add(built, site); g.rotation.y = b.rot || 0; world3.R.add(g);
  return o;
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
      e.moving ? Math.floor(((e.walk % TAU) + TAU) % TAU / TAU * 6) : 'x', e.praying || e.kneel > 0 ? 1 : 0, t === 'flee' ? 1 : 0, working ? t : 0,
      e.held ? 1 : 0, e.carry || 0, e.char > 0 ? 1 : 0, e.daze > 0 ? 1 : 0, e.love > .5 ? 1 : 0, anim ? af : 0].join('|');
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
function render3D(dt) {
  const w3 = world3; if (!w3) return;
  if (W.hDirty) updateHeights();
  updFireMap();
  const dk = darkness(), nf = dk / .62;
  // 빛
  const ph = phase(), dusk = ph > .55 && ph < .74 ? Math.sin((ph - .55) / .19 * Math.PI) : 0;
  sun.intensity = lerp(2.4, .18, nf); hemi.intensity = lerp(1.15, .32, nf);
  sun.color.setRGB(1, lerp(.94, .7, dusk), lerp(.85, .55, dusk));
  hemi.color.setRGB(lerp(.9, .35, nf), lerp(.94, .42, nf), 1);
  const ang = W.time / DAY * TAU * .25 - .6;
  sun.position.set(W.BW / 2 - 380 + Math.sin(ang) * 120, 700, W.BH / 2 + 380); sun.target.position.set(W.BW / 2, 0, W.BH / 2); sun.target.updateMatrixWorld();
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
  let nt = 0, np = 0, npn = 0;
  for (const t of W.trees) {
    const g = .3 + .7 * t.growth, gh = groundH(t.x, t.y), sx = t.shake > 0 ? Math.sin(T * 60) * .8 : 0, sway = Math.sin(T * 1.3 + t.sway) * .5 * g;
    const burn = t.burning > 0, fl2 = Math.sin(T * 20 + t.sway) * .5 + .5;
    if (t.charred) { setI(w3.trunk, nt++, t.x, gh, t.y, 1.5 * g, 13 * g, 1.5 * g, 0, 0x2a2220); continue; }
    setI(w3.trunk, nt++, t.x + sx, gh, t.y, 1.3 * g, 11 * g, 1.3 * g, 0, 0x6b4428);
    if (t.pine) {
      for (let k = 0; k < 3; k++) {
        const c = burn ? (fl2 > .5 === (k % 2 === 0) ? 0xff8a30 : 0xc4431a) : [0x2b5e38, 0x3a7a46, 0x4d9455][k];
        const r = (10 - k * 2.6) * g * .85;
        setI(w3.pine, npn++, t.x + sx + sway * k * .4, gh + 5 * g + k * 5.5 * g, t.y, r, 10 * g, r, t.sway, c);
      }
    } else {
      const r = 7 * g;
      for (let k = 0; k < t.puffs.length; k++) {
        const [dx, dy, s] = t.puffs[k];
        const c = burn ? (fl2 > .5 === (k % 2 === 0) ? 0xff9a40 : 0xc4431a) : [0x3f7f3a, 0x4f9542, 0x5ea64c, 0x74b955][k];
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
    if (!f.built) { const p = Math.min(1, f.progress); setI(w3.box, nx++, f.x - 14 + 14 * p, gh - .4, f.y, Math.max(.1, 28 * p), 1, 18, 0, 0xb08a60); continue; }
    setI(w3.box, nx++, f.x, gh - .6, f.y, 28, 1.6, 18, 0, 0x7d5a38);
    const g = f.growth, cc = g >= 1 ? 0xe8c040 : g > .7 ? 0xb8c048 : 0x5fae44;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) setI(w3.box, nx++, f.x - 14 + 2.5 + c * 3.9 + Math.sin(T * 2 + c + r) * .2, gh + .9, f.y - 9 + 3 + r * 4.1, 1.3, .6 + g * 5, 1.3, 0, cc);
  }
  for (const gv of W.graves) { const gh = groundH(gv.x, gv.y), a = gv.t > 40 ? 1 - (gv.t - 40) / 10 : 1; setI(w3.box, nx++, gv.x, gh, gv.y, 4.6, 7 * a, 2.4, 0, 0x9a958e); setI(w3.box, nx++, gv.x, gh, gv.y + 3, 5, 1 * a, 4, 0, 0x7a5a3a); }
  for (const h of W.houses) if (!h.built) for (let k = 0; k < Math.min(h.woodIn, 6); k++) setI(w3.log, nl++, h.x - 17 + (k % 3) * .5, groundH(h.x, h.y) + 1.1 + Math.floor(k / 3) * 2.1, h.y + 9 - (k % 3) * 2.2, 4, 1, 1, 0, 0x9c6a3c);
  for (const s of [V.shrine]) if (s && !s.built) for (let k = 0; k < Math.min(s.woodIn, 10); k++) setI(w3.log, nl++, s.x - 18 + (k % 4) * .5, groundH(s.x, s.y) + 1.1 + Math.floor(k / 4) * 2.1, s.y + 10 - (k % 4) * 2.2, 4, 1, 1, 0, 0x9c6a3c);
  // 모닥불
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; setI(w3.rock, nr++, V.cx + Math.cos(a) * 7, cgh + .8, V.cy + Math.sin(a) * 7, 2.1, 1.6, 2.1, a, k % 2 ? 0x8d8a86 : 0xa5a19a); }
  setI(w3.log, nl++, V.cx, cgh + 1.5, V.cy, 6, 1.3, 1.3, .6, 0x5a3a22); setI(w3.log, nl++, V.cx, cgh + 1.8, V.cy, 6, 1.3, 1.3, -.6, 0x5a3a22);
  const wn = Math.min(14, Math.floor(V.wood));
  for (let k = 0; k < wn; k++) { const row = Math.floor(k / 5), c = k % 5; setI(w3.log, nl++, V.cx - 20 - row, cgh + 1.2 + row * 2.1, V.cy + 6 - c * 2.3 + row, 5, 1.05, 1.05, Math.PI / 2 + .1, k % 2 ? 0x8a5a30 : 0x9c6a3c); }
  setI(w3.box, nx++, V.cx + 20, cgh, V.cy + 4, 11, 3.5, 8, 0, 0x9a7040);
  const fn = Math.min(12, Math.floor(V.food));
  for (let k = 0; k < fn; k++) setI(w3.ball, nball++, V.cx + 16 + (k % 4) * 2.6, cgh + 4 + Math.floor(k / 4) * 1.6, V.cy + 2.5 + (k % 3) * 1.8, 1.4, 1.4, 1.4, 0, [0xd8433a, 0xf0b030, 0xe86a2a][k % 3]);
  doneI(w3.box, nx); doneI(w3.ball, nball);
  const fs = isNight() ? 1.4 : 1;
  w3.flame.position.set(V.cx, cgh + 1.2, V.cy);
  w3.flameA.scale.set(1, fs * (.8 + Math.sin(T * 13) * .2), 1); w3.flameB.scale.set(1, fs * (.8 + Math.sin(T * 17 + 1) * .25), 1);
  w3.flameA.rotation.y = T * 3;
  // 집
  const live = new Set();
  for (const h of W.houses) {
    live.add(h); let o = w3.houses.get(h);
    if (o && o.tier !== (h.tier || 0)) { o.g.removeFromParent(); o = null; }
    if (!o) { o = makeHouse(h); w3.houses.set(h, o); }
    o.scaf.visible = !!h.upg;
    o.g.position.set(h.x, groundH(h.x, h.y), h.y);
    o.built.visible = h.built; o.site.visible = !h.built;
    if (!h.built) {
      const p = h.progress; for (const q of o.posts) q.scale.y = Math.max(.01, 12 * Math.min(1, p * 2));
      o.wp.visible = p > .5; o.wp.scale.y = Math.max(.01, (p - .5) * 2 * 12);
    } else {
      const b = h.burning ? clamp(1 - h.hp, 0, 1) : 0;
      o.wallM.color.copy(o.wallC).lerp(col2.set(0x3a2a22), b);
      o.roofM.color.copy(o.roofC).lerp(col2.set(0x2a1a12), h.burning ? .4 + b * .5 : 0);
      const lit = dk > .15 && W.people.some(p => p.home === h && p.inside);
      o.winM.emissiveIntensity = lit ? 1.4 : 0;
    }
  }
  for (const [h, o] of w3.houses) if (!live.has(h)) { o.g.removeFromParent(); w3.houses.delete(h); }
  // 공공 건물
  const liveB = new Set();
  for (const b of W.blds) {
    liveB.add(b); let o = w3.blds.get(b); if (!o) { o = makeBld(b); w3.blds.set(b, o); }
    o.g.position.set(b.x, groundH(b.x, b.y), b.y);
    o.built.visible = b.built; o.site.visible = !b.built;
    if (!b.built) { const p = b.progress; for (const q of o.posts) q.scale.y = Math.max(.01, 14 * Math.min(1, p * 2)); o.core.visible = p > .3; o.core.scale.y = Math.max(.01, (p - .3) / .7 * 10); }
    else {
      if (o.spin) o.spin.rotation.z -= dt * (1.2 + Math.sin(T * .3) * .4);
      if (o.bell) o.bell.rotation.z = W.bellDay === W.dayNum && phase() < .22 ? Math.sin(T * 6) * .35 * Math.max(0, (.22 - phase()) / .15) : 0;
      if (o.flag) o.flag.position.x = 8.5 + Math.sin(T * 4) * .3;
    }
  }
  for (const [b, o] of w3.blds) if (!liveB.has(b)) { o.g.removeFromParent(); w3.blds.delete(b); }
  // 재료 더미 (공사 중인 건물, 고치는 집)
  for (const b of W.blds) if (!b.built) {
    const gh = groundH(b.x, b.y), r = BUILD[b.kind].r;
    for (let k = 0; k < Math.min(b.woodIn, 8); k++) setI(w3.log, nl++, b.x - r - 6 + (k % 3) * .5, gh + 1.1 + Math.floor(k / 3) * 2.1, b.y + r * .5 - (k % 3) * 2.2, 4, 1, 1, 0, 0x9c6a3c);
    for (let k = 0; k < Math.min(b.stoneIn, 8); k++) setI(w3.rock, nr++, b.x + r + 5 + (k % 3) * 2.4, gh + 1.4 + Math.floor(k / 3) * 1.8, b.y + r * .4 - (k % 2) * 2.2, 1.6, 1.3, 1.5, k, 0xa09b94);
  }
  for (const h of W.houses) if (h.upg) { const gh = groundH(h.x, h.y); for (let k = 0; k < Math.min(h.stoneIn, 6); k++) setI(w3.rock, nr++, h.x + 17 + (k % 3) * 2.4, gh + 1.4 + Math.floor(k / 3) * 1.8, h.y + 6 - (k % 2) * 2.2, 1.6, 1.3, 1.5, k, 0xa09b94); }
  doneI(w3.rock, nr); doneI(w3.log, nl);
  // 신전
  if (V.shrine) {
    if (!w3.shrine || w3.shrineOf !== V.shrine) { if (w3.shrine) w3.shrine.g.removeFromParent(); w3.shrine = makeShrine(); w3.shrineOf = V.shrine; }
    const s = V.shrine, o = w3.shrine; o.g.position.set(s.x, groundH(s.x, s.y), s.y);
    o.built.visible = s.built; o.site.visible = !s.built; o.stub.scale.y = Math.max(.01, 44 * s.progress);
    if (s.built) { const pa = o.flag.geometry.attributes.position, b = o.base; for (let i = 0; i < pa.count; i++) { const u = b[i * 3] / o.FW; pa.array[i * 3 + 2] = Math.sin(T * 5 - u * 4) * 2.2 * u; } pa.needsUpdate = true; o.flag.geometry.computeVertexNormals(); }
  } else if (w3.shrine) { w3.shrine.g.removeFromParent(); w3.shrine = null; }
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
  // 커서
  const rad = { rain: 48, bless: 62, meteor: 44 }[tool];
  if (ptr && ptr.fine && rad && started && !ended && !gest) {
    const w = toWorld(ptr.x, ptr.y); w3.cursor.visible = !w.miss;
    w3.cursor.position.set(w.x, Math.max(groundH(w.x, w.y), WATER_Y) + 1.5, w.y); w3.cursor.scale.setScalar(rad);
    w3.cursor.material.color.set(tool === 'meteor' ? 0xff5040 : 0xffffff);
  } else w3.cursor.visible = false;
  // 링 파티클
  for (const p of W.parts) if (p.t === 'ring' && !p.mesh) {
    p.mesh = mesh(new THREE.RingGeometry(.9, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }), 0, 0, 0, false);
    const cc = rgba(p.c); p.mesh.material.color.setRGB(cc[0], cc[1], cc[2], THREE.SRGBColorSpace); w3.R.add(p.mesh); w3.rings.push(p);
  }
  w3.rings = w3.rings.filter(p => {
    if (p.life >= p.max || !W.parts.includes(p)) { p.mesh.removeFromParent(); p.mesh.geometry.dispose(); p.mesh.material.dispose(); return false; }
    const f = p.life / p.max, r = p.grow ? p.s * (.2 + f * .8) : p.s * (1 + f * 3);
    p.mesh.position.set(p.x, groundH(p.x, p.y) + 1.5, p.y); p.mesh.scale.setScalar(r); p.mesh.material.opacity = 1 - f; return true;
  });
  // 점 파티클
  let n = 0; const P = w3.pPos, Cc = w3.pCol, S = w3.pSize;
  const put = (x, y, z, size, c, a) => { if (n >= w3.pCap) return; P[n * 3] = x; P[n * 3 + 1] = y; P[n * 3 + 2] = z; Cc[n * 4] = c[0]; Cc[n * 4 + 1] = c[1]; Cc[n * 4 + 2] = c[2]; Cc[n * 4 + 3] = a * c[3]; S[n] = size; n++; };
  const FL = [rgba('#fff0a0'), rgba('#ffa030'), rgba('#e04a20')];
  for (const p of W.parts) {
    if (p.t === 'ring') continue;
    const f = p.life / p.max, gy = groundH(p.x, p.y) + p.z;
    switch (p.t) {
      case 'flame': put(p.x, gy, p.y, p.s * 2.2 * (1 - f * .6), FL[f < .3 ? 0 : f < .6 ? 1 : 2], 1 - f); break;
      case 'smoke': put(p.x, gy, p.y, p.s * 2.2, rgba(p.c), (1 - f) * .5); break;
      case 'steam': put(p.x, gy, p.y, 4 + f * 4, rgba(p.c), (1 - f) * .5); break;
      case 'debris': case 'chip': case 'leaf': put(p.x, gy, p.y, p.s * 1.4, rgba(p.c), f > .8 ? (1 - f) * 5 : 1); break;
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
  const lvl = 1 - nf * .62, liveS = new Set();
  const doS = e => {
    liveS.add(e); let s = w3.sprites.get(e); if (!s) s = makeSprite(e);
    if (e.inside || e.gone) { s.spr.visible = s.sh.visible = false; return; }
    s.spr.visible = true;
    const tx = sprTex(e); if (s.spr.material.map !== tx) { s.spr.material.map = tx; s.spr.material.needsUpdate = true; }
    s.spr.position.set(e.x, baseY(e), e.y);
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

/* 2D 오버레이: 말풍선, 이름표, 커서 */
function drawUI() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  if (W.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${W.flash * .6})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const fs = VW < 640 ? 12 : 14;
  ctx.font = `${fs}px Jua, "Apple SD Gothic Neo", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const bub = e => {
    if (!e.bubble || e.inside) return;
    const b = e.bubble, s = toScreen(e.x, e.y, baseY(e) + headH(e)); if (s.behind) return;
    const a = Math.min(1, b.t * 3, (b.max - b.t) * 8 + .2);
    const tw = ctx.measureText(b.text).width + 14, th = fs + 10, y = s.y - th / 2 - 6;
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; rr(s.x - tw / 2 + 1, y - th / 2 + 2, tw, th, th / 2); ctx.fill();
    ctx.fillStyle = '#fffaf0'; rr(s.x - tw / 2, y - th / 2, tw, th, th / 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(s.x - 4, y + th / 2 - 1); ctx.lineTo(s.x, y + th / 2 + 5); ctx.lineTo(s.x + 4, y + th / 2 - 1); ctx.fill();
    ctx.fillStyle = '#2a2220'; ctx.fillText(b.text, s.x, y + 1);
    ctx.globalAlpha = 1;
  };
  for (const p of W.people) bub(p);
  for (const a of W.animals) bub(a);
  // 영주님 허락을 기다리는 터: 물음표 (화면 밖이면 가장자리에 표시)
  for (const s of V.sites) if (s.ask && !s.gone) {
    const q = toScreen(s.x, s.y, groundH(s.x, s.y) + 34);
    let qx = q.x, qy = q.y; const m = 24, off = q.behind || qx < m || qx > VW - m || qy < 70 || qy > VH - 90;
    if (off) { qx = clamp(q.behind ? VW / 2 : qx, m, VW - m); qy = clamp(q.behind ? VH - 100 : qy, 78, VH - 100); }
    const by = qy + Math.sin(T * 4) * 2, r = off ? 15 : 14;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.arc(qx + 1, by + 2, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd34a'; ctx.beginPath(); ctx.arc(qx, by, r, 0, TAU); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#2a2220'; ctx.font = `bold ${fs + 6}px Jua, sans-serif`; ctx.fillText('?', qx, by + 1); ctx.font = `${fs}px Jua, "Apple SD Gothic Neo", sans-serif`;
  }
  if (hoverE && !hoverE.gone && hoverE.kind === 'p' && !hoverE.inside && !hoverE.bubble) {
    const e = hoverE, s = toScreen(e.x, e.y, baseY(e) + headH(e));
    const job = e.held ? '하늘을 나는 중' : e.daze > 0 ? '어질어질' : e.kneel > 0 ? '엎드린 중' : TASKNAME[e.task && e.task.type] || '멍때리는 중';
    const txt = `${e.name}${e.age < 1 ? tr(' (아기)') : ''} · ${tr(job)}`;
    const sub = `${K('배고픔 {n}%', { n: Math.round(e.hunger * 100) })} · ${tr(e.love > e.fear ? '❤ 영주님을 따름' : e.fear > .4 ? '😨 영주님을 두려워함' : '🙂 그럭저럭')}`;
    const w1 = Math.max(ctx.measureText(txt).width, ctx.measureText(sub).width * .9) + 18;
    ctx.fillStyle = 'rgba(32,24,20,.88)'; rr(s.x - w1 / 2, s.y - 48, w1, 38, 10); ctx.fill();
    ctx.fillStyle = '#ffe9b8'; ctx.fillText(txt, s.x, s.y - 37);
    ctx.font = `${fs - 2}px Jua, sans-serif`; ctx.fillStyle = '#d9c7ad'; ctx.fillText(sub, s.x, s.y - 21);
  }
  if (ptr && ptr.fine && tool && started && !ended && !gest) {
    ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const holding = tool === 'hand' && act && act.type === 'hold';
    const ic = tool === 'hand' ? (holding ? '🤏' : '✋') : TOOL[tool].ico;
    ctx.save(); ctx.translate(ptr.x + (tool === 'hand' ? 4 : 16), ptr.y - (holding ? 18 : tool === 'hand' ? 12 : 16)); if (tool === 'hand') ctx.rotate(-.2);
    ctx.fillText(ic, 0, 0); ctx.restore();
  }
}
