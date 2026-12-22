/* 탁자위의 마을 — 3D 모형: 집 · 건물 · 잡동사니 */
'use strict';

/* 집 / 깃발 / 공공 건물 */
function gable(w, h, d, m, y) { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, h); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0); return mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), m, 0, y, 0); }
function makeHouse(h) {
  const g = new THREE.Group(), built = new THREE.Group(), site = new THREE.Group(), tier = houseTier(h.lv);
  const roofC = [0x71803c, 0xb8924c, 0xd4b055, 0, 0x4c5a6e][tier] || new THREE.Color(h.roof).multiplyScalar(tier === 6 ? .7 : tier === 5 ? .82 : 1).getHex(), sd = Math.abs(Math.round(h.x * 7 + h.y * 3)) % 97;
  const wallM = lam([0x8a6a44, 0x7d5c38, 0xc4a070][tier] || (tier >= 5 ? 0xf2e6cc : 0xecd6a8)), roofM = lam(roofC, { flatShading: true }), winM = lam(0x8fb0c4, { emissive: 0xffc860, emissiveIntensity: 0 });
  const dark = lam(0x6b4428), stoneM = lam(0xa8a296, { flatShading: true });
  if (tier === 0) { // 나뭇잎 움막: 나뭇가지를 기대 세우고 잎을 덮었다
    const leaf2 = lam(0x8d9a4a, { flatShading: true }), leaf3 = lam(0x59692f, { flatShading: true });
    built.add(gable(19, 13, 15, roofM, .2), gable(9, 8, 15.6, winM, .1));
    for (const z of [-7.4, 7.4]) for (const s of [-1, 1]) { const q = mesh(new THREE.CylinderGeometry(.55, .75, 19, 5), dark, s * 3.9, 7.4, z); q.rotation.z = s * .62; built.add(q); }
    built.add(mesh(new THREE.CylinderGeometry(.6, .6, 20, 5).rotateX(Math.PI / 2), dark, 0, 13.3, 0));
    for (let k = 0; k < 13; k++) { const s = k % 2 ? 1 : -1, u = .12 + ((k * 37 + sd) % 70) / 100, q = mesh(new THREE.IcosahedronGeometry(2.5 + (k * 13 + sd) % 3 * .5, 0), k % 3 ? leaf2 : leaf3, s * 9.6 * (1 - u), 13 * u + .5, -6 + (k * 5 + sd) % 13); q.scale.y = .5; q.rotation.z = -s * .9; built.add(q); }
    built.add(mesh(new THREE.BoxGeometry(7, .5, 5), lam(0xb39a5c), 0, .3, 10));
  } else if (tier === 1) { // 움집: 짚을 두른 원뿔
    built.add(mesh(new THREE.CylinderGeometry(11.4, 12, 3.4, 12), wallM, 0, 1.7, 0), mesh(new THREE.CylinderGeometry(6.6, 14, 9, 12), roofM, 0, 6.8, 0), mesh(new THREE.ConeGeometry(7.6, 10, 12), roofM, 0, 15, 0));
    for (let k = 0; k < 4; k++) { const q = mesh(new THREE.CylinderGeometry(.45, .55, 9, 5), dark, 0, 21, 0); q.rotation.set(Math.sin(k * 1.6) * .35, 0, Math.cos(k * 1.6) * .35); built.add(q); }
    const fr = mesh(new THREE.BoxGeometry(9, 9.4, 5), dark, 0, 4.7, 10.2); built.add(fr, mesh(new THREE.BoxGeometry(5.6, 7.4, .8), winM, 0, 3.7, 12.8, false)); const cap = gable(11, 4, 7, roofM, 9); cap.position.z = 10.4; built.add(cap);
    built.add(mesh(new THREE.CylinderGeometry(1.5, 1.2, 3, 8), lam(0x9a5f3c), 10, 1.5, 10));
  } else if (tier === 2) { // 초가집: 흙벽, 두툼한 지붕. 굴뚝은 아직 없다
    built.add(mesh(new THREE.BoxGeometry(24, 1.6, 17), stoneM, 0, .8, 0), mesh(new THREE.BoxGeometry(20, 9, 13), wallM, 0, 6, 0));
    for (const px of [-10, 0, 10]) built.add(mesh(new THREE.BoxGeometry(1.2, 9, 1.2), dark, px, 6, 6.6));
    const dome = mesh(new THREE.SphereGeometry(10, 14, 7, 0, TAU, 0, Math.PI / 2), roofM, 0, 9.6, 0); dome.scale.set(1.5, .98, 1.14); built.add(dome, mesh(new THREE.CylinderGeometry(1.5, 1.5, 15, 7).rotateZ(Math.PI / 2), lam(0xb8924c), 0, 19.2, 0));
    built.add(mesh(new THREE.BoxGeometry(4.6, 7, .8), dark, -5, 5, 6.7, false), mesh(new THREE.BoxGeometry(4, 3, .8), winM, 5, 6.6, 6.7, false));
    for (const [x, s] of [[12.6, 1], [14.6, .75]]) built.add(mesh(new THREE.SphereGeometry(2 * s, 8, 6), lam(0x6b4030), x, 1.9 * s, 7 - s * 2));
  } else if (tier === 3) { // 굴뚝집
    built.add(mesh(new THREE.BoxGeometry(20, 12, 15), wallM, 0, 6, 0));
    built.add(gable(26, 10.5, 19, roofM, 12));
    built.add(mesh(new THREE.BoxGeometry(5, 8, .8), dark, 0, 4, 7.6, false));
    built.add(mesh(new THREE.BoxGeometry(4, 3.4, .8), winM, -6, 7, 7.6, false), mesh(new THREE.BoxGeometry(4, 3.4, .8), winM, 6, 7, 7.6, false));
    built.add(mesh(new THREE.BoxGeometry(.8, 3.4, 4), winM, 10.1, 7, 0, false));
    built.add(mesh(new THREE.BoxGeometry(3, 7, 3), lam(0x7d6a5e), 5, 19, -3));
  } else if (tier === 4) { // 기와집: 돌 기단, 넓은 처마, 기둥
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
    if (tier === 6) { // 저택: 옆 탑, 금 장식
      const gold = lam(0xe8b84a); built.add(mesh(new THREE.CylinderGeometry(4.6, 5, 27, 10), wallM, -12, 13.5, 3), mesh(new THREE.ConeGeometry(6.2, 11, 10), roofM, -12, 32, 3), mesh(new THREE.SphereGeometry(1.1, 8, 6), gold, -12, 38, 3));
      built.add(mesh(new THREE.BoxGeometry(2.2, 3.4, .6), winM, -12, 20, 7.8, false), mesh(new THREE.BoxGeometry(18, .9, 1.1), gold, 0, 33.6, 0));
    }
  }
  siteParts({ site }, 13, lam(0xecd6a8), dark); bake(built, true); g.add(built, site); world3.R.add(g);
  return Object.assign({ g, built, site, wallM, roofM, winM, roofC: new THREE.Color(roofC), wallC: wallM.color.clone(), tier }, site.userData);
}
// 공사 중: 터, 기둥, 올라가는 벽, 비계
function siteParts(o, r, coreM, dark) {
  const { site } = o; site.add(mesh(new THREE.BoxGeometry(r * 1.8, 1, r * 1.4), lam(0x9a7a56), 0, .5, 0)); const posts = [];
  for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = mesh(new THREE.BoxGeometry(1.5, 1, 1.5).translate(0, .5, 0), dark, px * r * .8, 1, pz * r * .6); site.add(q); posts.push(q); }
  const core = mesh(new THREE.BoxGeometry(r * 1.4, 1, r * 1.05).translate(0, .5, 0), coreM, 0, 1, 0); site.add(core);
  const bar = mesh(new THREE.BoxGeometry(r * 1.6, .8, .8), dark, 0, 8, r * .6); site.add(bar);
  site.userData = { posts, core, bar, r };
}
function shrineInto(built, o) {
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
  Object.assign(o, { cloth: flag, base, FW });
}
function makeBld(b) {
  const g = new THREE.Group(), built = new THREE.Group(), site = new THREE.Group(), r = bR(b.kind), o = { g, built, site };
  const stone = lam(0xb4ada2, { flatShading: true }), stone2 = lam(0x8f897f, { flatShading: true }), wood = lam(0x8a5a32), dark = lam(0x5e3c22), plank = lam(0xc49a64);
  const red = lam(0xc4533a, { flatShading: true }), gold = new THREE.MeshPhongMaterial({ color: 0xe8b84a, shininess: 90, specular: 0xfff0c0 });
  const cream = lam(0xf4ead4, { flatShading: true }), glass = lam(0x9cc4d8, { emissive: 0xffd070, emissiveIntensity: 0 }), blue = lam(0x3f5f9a, { flatShading: true }), teal = lam(0x3a9a8a, { flatShading: true }); o.winM = glass;
  const thatch = lam(0xcfa958, { flatShading: true }), clay = lam(0xb0764a, { flatShading: true }), low = b.lv < 5; // 5레벨 전에는 소박한 모습
  switch (b.kind) {
    case 'altar': { // 돌탑: 레벨이 오르면 돌이 더 쌓인다
      const n = Math.min(9, 3 + Math.floor(b.lv / 4)); built.add(mesh(new THREE.CylinderGeometry(9, 10, 2, 9), stone2, 0, 1, 0)); let y = 2;
      for (let k = 0; k < n; k++) { const s = 6.4 * Math.pow(.86, k), h = 3.6 * Math.pow(.93, k), q = mesh(new THREE.DodecahedronGeometry(1, 0), k % 2 ? stone : stone2, Math.sin(k * 2.3) * .7, y + h * .45, Math.cos(k * 1.7) * .5); q.scale.set(s, h * .62, s * .9); q.rotation.y = k * 1.3; built.add(q); y += h * .92; }
      const po = lam(0xa8553a, { flatShading: true }); for (const [x, z] of [[-3, 8.6], [0, 9.4], [2.8, 8.4]]) { const q = mesh(new THREE.DodecahedronGeometry(1.3, 0), po, x, 2.4, z); q.scale.x = 1.5; built.add(q); }
      break;
    }
    case 'totem': { // 장승: 한 쌍, 레벨이 오르면 넷
      const face = (x, z, c, s) => { built.add(mesh(new THREE.CylinderGeometry(2.6 * s, 2.9 * s, 20 * s, 8), wood, x, 10 * s, z), mesh(new THREE.CylinderGeometry(3.6 * s, 3 * s, 3 * s, 8), lam(c), x, 21 * s, z), mesh(new THREE.BoxGeometry(4 * s, .9 * s, .6), dark, x, 10.4 * s, z + 2.7 * s, false), mesh(new THREE.BoxGeometry(1.1 * s, 2.6 * s, 1.4), clay, x, 13.6 * s, z + 2.8 * s, false), mesh(new THREE.BoxGeometry(3 * s, 1.2 * s, .7), cream, x, 11.4 * s, z + 2.8 * s, false)); for (const e of [-1, 1]) built.add(mesh(new THREE.SphereGeometry(1.15 * s, 8, 6), lam(0xffffff), x + e * 1.4 * s, 16.4 * s, z + 2.1 * s, false), mesh(new THREE.SphereGeometry(.5 * s, 6, 5), lam(0x1a1210), x + e * 1.3 * s, 16.3 * s, z + 3.2 * s, false)); };
      face(-4.6, 0, 0xc4533a, 1); face(4.6, 0, 0x3f5f9a, .9); if (b.lv >= 10) face(-9, 3.4, 0x2fa67a, .6); if (b.lv >= 15) face(9, 3.4, 0xe4b23d, .6);
      break;
    }
    case 'rack': { // 건조대: 생선과 양말
      const cs = [0x9fb8c4, 0xe4573d, 0x86a4b4, 0xf4ead4, 0x9fb8c4, 0x3d7be4, 0x86a4b4]; for (let r = 0; r < (low ? 2 : 3); r++) { const z = -5 + r * 5; for (const x of [-10, 10]) for (const s of [-1, 1]) { const q = mesh(new THREE.CylinderGeometry(.45, .55, 13, 5), wood, x, 6, z + s * 1.4); q.rotation.x = -s * .23; built.add(q); } built.add(mesh(new THREE.CylinderGeometry(.4, .4, 22, 5).rotateZ(Math.PI / 2), dark, 0, 11.8, z)); for (let k = 0; k < 7; k++) { const sock = cs[k] !== 0x9fb8c4 && cs[k] !== 0x86a4b4, q = mesh(sock ? new THREE.BoxGeometry(1.7, 3.8, .7) : new THREE.ConeGeometry(1.1, 4.8, 5), lam(cs[(k + r * 2) % 7], { flatShading: true }), -7.8 + k * 2.6, 9.2, z); built.add(q); if (sock) built.add(mesh(new THREE.BoxGeometry(2.6, 1.3, .7), q.material, -7.3 + k * 2.6, 7.2, z)); } }
      break;
    }
    case 'kiln': { // 가마터: 비탈에 엎드린 흙 가마
      const o1 = lam(0xff7a28, { emissive: 0xff5010, emissiveIntensity: .9 }); for (let k = 0; k < (low ? 2 : 3); k++) { const q = mesh(new THREE.SphereGeometry(8 - k * 1.4, 12, 6, 0, TAU, 0, Math.PI / 2), clay, 5 - k * 7, .2, -2); q.scale.y = 1.05; built.add(q); }
      built.add(mesh(new THREE.CylinderGeometry(1.8, 2.4, 9, 8), clay, low ? -5 : -10, 8, -3), mesh(new THREE.BoxGeometry(4.4, 4.4, 1), o1, 5, 2.4, 5.6, false), mesh(new THREE.BoxGeometry(6.4, 1.4, 1.6), stone2, 5, 5.2, 5.4)); for (let k = 0; k < 5; k++) built.add(mesh(new THREE.CylinderGeometry(1.2, .8, 2.4 + k % 3 * .6, 8), lam([0x8a4a2e, 0xc98a5a, 0x5e7a72][k % 3]), -8 + k * 2.7, 1.4, 8 + k % 2 * 1.4));
      break;
    }
    case 'stairs': { // 하늘 계단: 레벨이 오를수록 높아진다
      const n = Math.min(26, 14 + b.lv * 3); for (let k = 0; k < n; k++) { const a = k * .42, r0 = 8.4, q = mesh(new THREE.BoxGeometry(8, 1.5, 4), k % 2 ? cream : stone, Math.cos(a) * r0, 2 + k * 2.5, Math.sin(a) * r0); q.rotation.y = -a; built.add(q); } built.add(mesh(new THREE.CylinderGeometry(3, 4, n * 2.5 + 2, 10), cream, 0, n * 1.25 + 1, 0), mesh(new THREE.CylinderGeometry(12, 13, 2, 14), stone2, 0, 1, 0)); const cl = lam(0xffffff, { transparent: true, opacity: .9 }), y = n * 2.5 + 5; for (const [x, z, s] of [[-7, 2, 6], [0, -2, 7.6], [7, 2, 6], [1, 6, 5]]) built.add(mesh(new THREE.IcosahedronGeometry(s, 1), cl, x, y, z, false));
      o.climb = [0, 1, 2].map(k => { const f = mesh(new THREE.CapsuleGeometry(1.2, 2.4, 3, 6), lam(new THREE.Color(TUNICS[k * 2])), 0, 0, 0); built.add(f); return f; }); o.steps = n;
      break;
    }
    case 'shrine': shrineInto(built, o); break;
    case 'ranch': {
      for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; if (Math.abs(a - Math.PI / 2) < .3) continue; built.add(mesh(new THREE.BoxGeometry(1.2, 6, 1.2), plank, Math.cos(a) * 16, 3, Math.sin(a) * 11.5)); const n = mesh(new THREE.BoxGeometry(6.4, .9, .7), plank, Math.cos(a + .22) * 15.7, 4.3, Math.sin(a + .22) * 11.3); n.rotation.y = -Math.atan2(Math.cos(a + .22) * 11.3, -Math.sin(a + .22) * 15.7); if (Math.abs(a + .22 - Math.PI / 2) > .4) built.add(n); }
      if (low) { const rf = mesh(new THREE.BoxGeometry(14, 1.6, 11), thatch, -4, 7.6, -4); rf.rotation.x = .28; built.add(rf); for (const [x, z, h] of [[-10, -8, 9], [2, -8, 9], [-10, 0, 6.4], [2, 0, 6.4]]) built.add(mesh(new THREE.CylinderGeometry(.6, .7, h, 6), dark, x, h / 2, z)); }
      else built.add(mesh(new THREE.BoxGeometry(12, 8, 8), red, -4, 4, -4), gable(15, 5.5, 10, lam(0x7a4a34, { flatShading: true }), 8)), built.children[built.children.length - 1].position.set(-4, 8, -4), built.add(mesh(new THREE.BoxGeometry(4, 5.4, .5), cream, -4, 2.8, .2, false));
      for (const [x, z] of [[7, -3], [9.4, -1], [8, .6]]) built.add(mesh(new THREE.CylinderGeometry(1.7, 1.7, 3, 10).rotateZ(Math.PI / 2), lam(0xe0c070), x, 1.7, z));
      break;
    }
    case 'bakery': {
      if (low) { // 화덕 하나와 짚 지붕
        const rf = mesh(new THREE.BoxGeometry(23, 1.8, 16), thatch, 0, 13.6, -1); rf.rotation.x = .16; built.add(rf); for (const x of [-9.6, 9.6]) for (const [z, h] of [[-7, 14.6], [5.4, 12]]) built.add(mesh(new THREE.CylinderGeometry(.7, .8, h, 6), dark, x, h / 2, z));
        const q = mesh(new THREE.SphereGeometry(6.4, 12, 7, 0, TAU, 0, Math.PI / 2), clay, -3.4, 1.4, -2); built.add(q, mesh(new THREE.CylinderGeometry(7, 7.4, 1.6, 12), stone2, -3.4, .8, -2), mesh(new THREE.BoxGeometry(4, 3.4, 1), lam(0xff7a28, { emissive: 0xff5010, emissiveIntensity: .9 }), -3.4, 3.2, 4, false));
        built.add(mesh(new THREE.BoxGeometry(6.4, 3.4, 5), plank, 6, 1.7, 5)); for (let k = 0; k < 4; k++) built.add(mesh(new THREE.SphereGeometry(1.2, 8, 6), lam(0xd99a4e), 4 + k * 1.5, 4.2, 4.4 + k % 2 * 1.6, false));
        break;
      }
      built.add(mesh(new THREE.BoxGeometry(19, 13, 14), cream, 0, 6.5, 0), gable(23, 9, 17, lam(0xd8854a, { flatShading: true }), 13), mesh(new THREE.BoxGeometry(4, 14, 4), lam(0xa8583c), 5.5, 21, -3));
      const aw = mesh(new THREE.BoxGeometry(17, .7, 6), red, 0, 9.4, 9); aw.rotation.x = .35; built.add(aw); for (let k = -1; k < 2; k++) { const s = mesh(new THREE.BoxGeometry(2.6, .8, 6), cream, k * 5.4, 9.5, 9, false); s.rotation.x = .35; built.add(s); }
      built.add(mesh(new THREE.BoxGeometry(4, 7, .8), dark, -5, 3.5, 7, false), mesh(new THREE.BoxGeometry(7, 4, .8), glass, 3.4, 5, 7, false), mesh(new THREE.BoxGeometry(9, 2, 3), plank, 3.4, 2, 8.4));
      const br = mesh(new THREE.CapsuleGeometry(2, 7, 4, 8).rotateZ(Math.PI / 2), lam(0xd99a4e, { flatShading: true }), 0, 26, 8); br.rotation.z = .3; built.add(br); for (let k = 0; k < 3; k++) built.add(mesh(new THREE.SphereGeometry(1.1, 8, 6), lam(0xd99a4e), 1 + k * 2.4, 3.7, 8.6, false));
      break;
    }
    case 'smithy': {
      built.add(mesh(new THREE.BoxGeometry(20, 2, 15), stone2, 0, 1, 0), mesh(new THREE.BoxGeometry(12, 12, 13), stone, 4, 8, 0)); const rf = mesh(new THREE.BoxGeometry(24, 1.4, 17), lam(0x4a4650, { flatShading: true }), 0, 15.5, 0); rf.rotation.z = .1; built.add(rf);
      for (const z of [-6, 6]) built.add(mesh(new THREE.BoxGeometry(1.5, 13, 1.5), dark, -8.6, 8, z)); built.add(mesh(new THREE.CylinderGeometry(2.4, 3.2, 16, 8), stone2, 6, 22, -3));
      built.add(mesh(new THREE.BoxGeometry(5, 4, 1), lam(0xff7a28, { emissive: 0xff5010, emissiveIntensity: 1 }), 4, 5.4, 6.6, false), mesh(new THREE.CylinderGeometry(1.8, 2.4, 3, 8), dark, -5, 3.5, 4), mesh(new THREE.BoxGeometry(6, 1.8, 2.4), lam(0x3a3a44), -5, 6, 4));
      break;
    }
    case 'inn': {
      built.add(mesh(new THREE.BoxGeometry(26, 2, 19), stone2, 0, 1, 0), mesh(new THREE.BoxGeometry(22, 10, 14), cream, 0, 7, -1), mesh(new THREE.BoxGeometry(29, 1.2, 21), lam(0x3e4c5e, { flatShading: true }), 0, 12.6, 0));
      built.add(mesh(new THREE.BoxGeometry(17, 8, 11), cream, 0, 17, -1), mesh(new THREE.BoxGeometry(23, 1.2, 16), lam(0x3e4c5e, { flatShading: true }), 0, 21.6, -1), gable(22, 6, 14, lam(0x4c5a6e, { flatShading: true }), 22));
      for (const x of [-9, 9]) { built.add(mesh(new THREE.BoxGeometry(1.4, 10, 1.4), dark, x, 7, 7)); built.add(mesh(new THREE.SphereGeometry(1.9, 10, 8), lam(0xe4573d, { emissive: 0xff5a28, emissiveIntensity: .5 }), x, 9.6, 9.4, false)); }
      built.add(mesh(new THREE.BoxGeometry(6, 7, .8), dark, 0, 5.5, 6.4, false)); for (const x of [-5, 5]) built.add(mesh(new THREE.BoxGeometry(4, 3.4, .8), glass, x, 17.4, 4.8, false)); built.add(mesh(new THREE.BoxGeometry(8, 1.4, 5), plank, 10, 2.8, 12)); built.add(mesh(new THREE.CylinderGeometry(1.3, 1, 1.4, 10), stone, 10, 4.2, 12));
      break;
    }
    case 'school': {
      built.add(mesh(new THREE.BoxGeometry(28, 2, 18), stone, 0, 1, 0), mesh(new THREE.BoxGeometry(24, 12, 13), cream, 0, 8, -1), gable(29, 9, 18, blue, 14));
      built.add(mesh(new THREE.BoxGeometry(6, 9, 6), cream, 0, 24, 2), mesh(new THREE.ConeGeometry(6, 7, 4).rotateY(Math.PI / 4), blue, 0, 32, 2), mesh(new THREE.CylinderGeometry(2.2, 2.2, .8, 16).rotateX(Math.PI / 2), lam(0xffffff), 0, 25, 5.2, false), mesh(new THREE.BoxGeometry(.4, 1.6, .3), dark, 0, 25.6, 5.7, false));
      for (const x of [-9, -5, 5, 9]) built.add(mesh(new THREE.BoxGeometry(2.6, 5, .8), glass, x, 8.6, 5.6, false)); built.add(mesh(new THREE.BoxGeometry(5, 8, .8), dark, 0, 6, 5.6, false));
      break;
    }
    case 'observ': {
      built.add(mesh(new THREE.CylinderGeometry(11, 12, 14, 16), cream, 0, 7, 0), mesh(new THREE.CylinderGeometry(11.8, 11.8, 1.6, 16), stone2, 0, 14.6, 0)); const dome = new THREE.Group(); dome.position.y = 15;
      dome.add(mesh(new THREE.SphereGeometry(10.8, 20, 10, 0, TAU, 0, Math.PI / 2), teal, 0, 0, 0), mesh(new THREE.BoxGeometry(4, 9, 11), lam(0x22303a), 0, 4.4, 5, false)); const t = mesh(new THREE.CylinderGeometry(1.8, 2.6, 18, 10), gold, 0, 12, 9); t.rotation.x = .85; dome.add(t); built.add(dome); o.turn = dome;
      built.add(mesh(new THREE.BoxGeometry(4, 7, 1), dark, 0, 3.5, 11.6, false)); for (const a of [-1, 1]) built.add(mesh(new THREE.BoxGeometry(2.6, 3.4, 1), glass, a * 6.4, 8, 9.7, false));
      break;
    }
    case 'fountain': {
      const wt = new THREE.MeshPhongMaterial({ color: 0x5ab4dc, shininess: 120 }); built.add(mesh(new THREE.CylinderGeometry(11, 12, 3.4, 20), stone, 0, 1.7, 0), mesh(new THREE.CylinderGeometry(9.8, 9.8, .4, 20), wt, 0, 3.5, 0, false), mesh(new THREE.CylinderGeometry(1.6, 2.4, 9, 10), stone2, 0, 7, 0), mesh(new THREE.CylinderGeometry(5.6, 2.4, 2.4, 16), stone, 0, 12, 0), mesh(new THREE.CylinderGeometry(4.8, 4.8, .4, 16), wt, 0, 13.2, 0, false), mesh(new THREE.CylinderGeometry(.9, 1.3, 5, 8), stone2, 0, 15.4, 0), mesh(new THREE.CylinderGeometry(2.8, 1.2, 1.6, 12), stone, 0, 18, 0));
      break;
    }
    case 'ferris': {
      const wh = new THREE.Group(), cab = [0xe4573d, 0x3d7be4, 0xe4b23d, 0x2fa67a, 0xe46aa5, 0x7a4fc9, 0xd9783a, 0x3fb0c9], R0 = 22; wh.position.y = 32; for (const z of [-3, 3]) { wh.add(mesh(new THREE.TorusGeometry(R0, .8, 6, 40), cream, 0, 0, z)); for (let k = 0; k < 4; k++) { const s = mesh(new THREE.BoxGeometry(R0 * 2, .6, .6), cream, 0, 0, z); s.rotation.z = k * Math.PI / 4; wh.add(s); } }
      o.cabs = []; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = new THREE.Group(); c.position.set(Math.cos(a) * R0, Math.sin(a) * R0, 0); c.add(mesh(new THREE.BoxGeometry(6, 4.4, 5), lam(cab[k]), 0, -4, 0), mesh(new THREE.ConeGeometry(4.6, 2.6, 8), cream, 0, 1, 0)); wh.add(c); o.cabs.push(c); }
      wh.add(mesh(new THREE.CylinderGeometry(2.6, 2.6, 9, 12).rotateX(Math.PI / 2), gold, 0, 0, 0)); built.add(wh); o.wheel = wh; for (const z of [-6, 6]) for (const s of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(1.8, 35, 1.8), red, s * 7, 16, z); l.rotation.z = s * .42; built.add(l); } built.add(mesh(new THREE.BoxGeometry(34, 1.6, 17), plank, 0, .8, 0));
      break;
    }
    case 'balloon': {
      built.add(mesh(new THREE.CylinderGeometry(10, 11, 2, 16), plank, 0, 1, 0), mesh(new THREE.BoxGeometry(5, 4, 4), wood, 7, 4, 2)); const f = new THREE.Group(), cs = [0xe4573d, 0xf8e6c0]; for (let k = 0; k < 10; k++) f.add(mesh(new THREE.SphereGeometry(17, 5, 14, k * TAU / 10, TAU / 10), lam(cs[k % 2]), 0, 44, 0)); f.add(mesh(new THREE.CylinderGeometry(9, 3.4, 11, 14), lam(0xe4573d), 0, 27, 0), mesh(new THREE.BoxGeometry(7, 5.4, 7), lam(0x9a6a3a), 0, 14, 0)); for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) f.add(mesh(new THREE.BoxGeometry(.4, 7, .4), dark, x, 19, z)); built.add(f); o.float = f;
      break;
    }
    case 'train': {
      built.add(mesh(new THREE.BoxGeometry(26, 3, 12), stone, 0, 1.5, 0), mesh(new THREE.BoxGeometry(16, 10, 8), cream, 0, 8, -1), mesh(new THREE.BoxGeometry(27, 1.4, 15), red, 0, 14, 1), gable(18, 6, 10, red, 14.6)); for (const x of [-11, 11]) built.add(mesh(new THREE.BoxGeometry(1.2, 11, 1.2), dark, x, 8.5, 6.4)); built.add(mesh(new THREE.CylinderGeometry(3, 3, .8, 18).rotateX(Math.PI / 2), lam(0xffffff), 0, 17.4, 5.6, false), mesh(new THREE.BoxGeometry(.5, 2.2, .3), dark, 0, 18, 6.2, false)); for (const x of [-4.6, 4.6]) built.add(mesh(new THREE.BoxGeometry(3.4, 4, .8), glass, x, 8.6, 3.2, false));
      break;
    }
    case 'light': {
      built.add(mesh(new THREE.CylinderGeometry(9, 10.6, 5, 10), stone2, 0, 2.5, 0)); for (let k = 0; k < 5; k++) built.add(mesh(new THREE.CylinderGeometry(5.6 - k * .55, 6.1 - k * .55, 7.4, 14), k % 2 ? red : cream, 0, 8.6 + k * 7.4, 0)); built.add(mesh(new THREE.CylinderGeometry(5, 5, 1.2, 14), dark, 0, 42.4, 0)); const lm = new THREE.MeshBasicMaterial({ color: 0xfff0a8 }); built.add(mesh(new THREE.CylinderGeometry(2.8, 2.8, 5.4, 12), lm, 0, 45.6, 0, false), mesh(new THREE.ConeGeometry(4.6, 5, 14), red, 0, 50.8, 0));
      const bm = new THREE.Group(), bmM = new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }); for (const s of [0, Math.PI]) { const c = mesh(new THREE.ConeGeometry(20, 130, 14, 1, true).translate(0, -65, 0).rotateZ(Math.PI / 2), bmM, 0, 0, 0, false); c.rotation.y = s; c.receiveShadow = false; bm.add(c); } bm.position.y = 45.6; built.add(bm); o.beam = bm; o.beamM = bmM;
      break;
    }
    case 'band': {
      built.add(mesh(new THREE.CylinderGeometry(14, 15, 4, 8), stone, 0, 2, 0), mesh(new THREE.CylinderGeometry(12.6, 12.6, .8, 8), plank, 0, 4.3, 0)); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + TAU / 16; built.add(mesh(new THREE.CylinderGeometry(.8, .8, 15, 8), cream, Math.cos(a) * 12, 11.6, Math.sin(a) * 12)); }
      built.add(mesh(new THREE.ConeGeometry(16, 10, 8), teal, 0, 24, 0), mesh(new THREE.SphereGeometry(1.8, 10, 8), gold, 0, 29.6, 0)); const hr = mesh(new THREE.ConeGeometry(3, 7, 12, 1, true).rotateZ(-1.1), new THREE.MeshPhongMaterial({ color: 0xe8b84a, shininess: 90, side: THREE.DoubleSide }), 3, 11, 3); built.add(hr, mesh(new THREE.CylinderGeometry(3, 3, 3.6, 14), red, -4, 6.6, 2), mesh(new THREE.CylinderGeometry(3.1, 3.1, .5, 14), cream, -4, 8.6, 2));
      break;
    }
    case 'rocket': {
      built.add(mesh(new THREE.CylinderGeometry(13, 14, 3, 12), stone2, 0, 1.5, 0)); for (const [x, h] of [[-11, 40], [-8.6, 34]]) built.add(mesh(new THREE.BoxGeometry(1.4, h, 1.4), red, x, h / 2, -4)); for (let k = 0; k < 4; k++) built.add(mesh(new THREE.BoxGeometry(5, .8, .8), red, -9, 9 + k * 9, -4));
      const f = new THREE.Group(); f.add(mesh(new THREE.CylinderGeometry(5.4, 6, 24, 16), cream, 0, 20, 0), mesh(new THREE.ConeGeometry(5.4, 13, 16), red, 0, 38.4, 0), mesh(new THREE.CylinderGeometry(3.4, 4.8, 4, 12), lam(0x55555f), 0, 6.4, 0), mesh(new THREE.TorusGeometry(2.5, .7, 8, 18), gold, 0, 25, 5.4, false), mesh(new THREE.CylinderGeometry(2.3, 2.3, .6, 16).rotateX(Math.PI / 2), glass, 0, 25, 5.5, false)); for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + .5, n = mesh(new THREE.BoxGeometry(7, 11, 1.2), red, Math.cos(a) * 7.6, 9.6, -Math.sin(a) * 7.6); n.rotation.y = a; f.add(n); } const fl = mesh(new THREE.ConeGeometry(4, 18, 10).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: 0xffb040 }), 0, -5, 0, false); fl.visible = false; f.add(fl); built.add(f); o.ship = f; o.shipFl = fl;
      break;
    }
    case 'mini': { // 작은 탁자: 탁자 위의 탁자 위의 마을
      const tp = lam(0xb07a48), gr = lam(0x7cb858, { flatShading: true }); built.add(mesh(new THREE.BoxGeometry(32, 2.4, 22), tp, 0, 13, 0)); for (const x of [-13.5, 13.5]) for (const z of [-8.5, 8.5]) built.add(mesh(new THREE.BoxGeometry(2.2, 12, 2.2), tp, x, 6, z)); built.add(mesh(new THREE.BoxGeometry(27, 1.2, 17.6), gr, 0, 14.8, 0), mesh(new THREE.CylinderGeometry(3.2, 3.2, .3, 14), lam(0x4aa0cc), 8, 15.5, -4, false));
      for (const [x, z, c] of [[-8, -3, 0xc4533a], [-3, -5, 0x4f6fa0], [-6, 3, 0x5d8a4a], [2, 1, 0xa84a5a], [7, 4, 0xc4533a]]) { built.add(mesh(new THREE.BoxGeometry(2.6, 1.7, 2), cream, x, 16.2, z)); const rf = mesh(new THREE.ConeGeometry(2.3, 1.7, 4).rotateY(Math.PI / 4), lam(c, { flatShading: true }), x, 17.9, z); built.add(rf); } for (let k = 0; k < 9; k++) built.add(mesh(new THREE.ConeGeometry(.9, 2.6, 6), lam(0x3a7a46, { flatShading: true }), rand(-12, 12), 16.6, rand(-7.4, 7.4)));
      built.add(mesh(new THREE.CylinderGeometry(1.3, 1.1, 2.4, 12), lam(0xf4f0e6), 14.4, 15.4, -8.6), mesh(new THREE.CylinderGeometry(1.1, 1.1, .2, 12), lam(0x3a2010), 14.4, 16.6, -8.6, false)); o.folk = []; for (let k = 0; k < 6; k++) { const f = mesh(new THREE.CapsuleGeometry(.34, .6, 3, 6), lam(new THREE.Color(pick(TUNICS))), 0, 16, 0); built.add(f); o.folk.push(f); } const lt = mesh(new THREE.SphereGeometry(.7, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd070 }), -1, 16, 0, false); built.add(lt);
      break;
    }
    case 'well': {
      built.add(mesh(new THREE.CylinderGeometry(6, 6.6, 5, 12, 1, true), stone, 0, 2.5, 0), mesh(new THREE.TorusGeometry(6, 1, 6, 14).rotateX(Math.PI / 2), stone2, 0, 5, 0));
      built.add(mesh(new THREE.CircleGeometry(5.2, 14).rotateX(-Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0x2a6a9a, shininess: 120 }), 0, 3, 0, false));
      if (low) { const p = mesh(new THREE.CylinderGeometry(.6, .8, 18, 6), wood, -7, 8, -2); p.rotation.z = -.35; built.add(p, mesh(new THREE.CylinderGeometry(.12, .12, 8, 4), dark, -3.6, 12, -2), mesh(new THREE.CylinderGeometry(1.5, 1.1, 2.4, 8), wood, -3.6, 7.4, -2)); break; }
      built.add(mesh(new THREE.BoxGeometry(1.2, 13, 1.2), wood, -5.5, 6.5, 0), mesh(new THREE.BoxGeometry(1.2, 13, 1.2), wood, 5.5, 6.5, 0));
      built.add(mesh(new THREE.CylinderGeometry(.7, .7, 11, 6).rotateZ(Math.PI / 2), dark, 0, 10.5, 0));
      built.add(gable(15, 5, 9, red, 13));
      built.add(mesh(new THREE.CylinderGeometry(1.3, 1, 2.2, 8), wood, 1.5, 7, 0));
      break;
    }
    case 'granary': {
      if (low) { // 다락 움막: 기둥 위에 올린 짚 창고
        for (const px of [-5, 5]) for (const pz of [-4, 4]) built.add(mesh(new THREE.CylinderGeometry(.8, .9, 6, 6), dark, px, 3, pz)); built.add(mesh(new THREE.CylinderGeometry(8.6, 8.6, 1.2, 12), wood, 0, 6.4, 0), mesh(new THREE.CylinderGeometry(6.8, 6.4, 7, 12), lam(0xc4a070, { flatShading: true }), 0, 10.4, 0), mesh(new THREE.ConeGeometry(10.4, 9, 12), thatch, 0, 18, 0), mesh(new THREE.BoxGeometry(3.4, 4, 1), dark, 0, 9.6, 6.5, false));
        const ld = mesh(new THREE.BoxGeometry(2.6, 9, .6), plank, 0, 3.4, 9.4); ld.rotation.x = -.42; built.add(ld); break;
      }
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
  if (b.kind === 'castle') { if (hasBld('wing')) wingInto(built, o); built.scale.setScalar(1.15); }
  flagsInto(b, built, r);
  siteParts(o, Math.min(r, 24), ['granary', 'rack', 'totem', 'market', 'bakery', 'ranch', 'inn', 'train'].includes(b.kind) ? plank : stone, dark); Object.assign(o, site.userData);
  bake(built, false, Object.values(o)); g.add(built, site); g.rotation.y = b.rot || 0; world3.R.add(g);
  return o;
}

// 성 증축: 뒤에 큰 탑 두 개와 다리
function wingInto(built, o) {
  const w = lam(0xd8cfbc, { flatShading: true }), r = lam(0xc4533a, { flatShading: true }), g = lam(0xe8b84a);
  for (const x of [-13, 15]) { built.add(mesh(new THREE.CylinderGeometry(5.4, 6, 38, 12), w, x, 19, -12), mesh(new THREE.CylinderGeometry(6.6, 6.6, 2, 12), w, x, 38, -12), mesh(new THREE.ConeGeometry(7, 14, 12), r, x, 46, -12), mesh(new THREE.SphereGeometry(1.3, 8, 6), g, x, 53.6, -12)); }
  built.add(mesh(new THREE.BoxGeometry(28, 3, 4), w, 1, 32, -12));
}
// 레벨이 오를수록 둘레에 작은 깃발이 늘어난다 (5레벨마다 하나, 넷까지)
function flagsInto(b, built, r) {
  if (['shrine', 'mini', 'castle', 'altar', 'totem', 'stairs'].includes(b.kind)) return; const n = Math.min(4, Math.floor(b.lv / 5)), m = lam(0xffd24a, { side: THREE.DoubleSide }), p = lam(0x7a4e2a);
  for (let k = 0; k < n; k++) { const x = [-1, 1, -1, 1][k] * r * .95, z = [1, 1, -1, -1][k] * r * .7; built.add(mesh(new THREE.CylinderGeometry(.35, .35, 12, 5), p, x, 6, z), mesh(new THREE.ConeGeometry(2, 5, 3).rotateZ(-Math.PI / 2), m, x + 2.6, 10.4, z)); }
}

/* 잡동사니: 탁자 가장자리에 놓이는 큰 물건들. 바닥(y=0)에 앉힌다 */
const RM = {
  eraser: g => { g.add(mesh(new THREE.BoxGeometry(24, 9, 12), lam(0xfafafa), 5, 4.5, 0), mesh(new THREE.BoxGeometry(17, 9.6, 12.6), lam(0x2f62b8), -5, 4.8, 0)); },
  clip: g => { const m = new THREE.MeshPhongMaterial({ color: 0x9aa8b8, shininess: 100 }); for (const [w, h, x] of [[13, 34, 0], [9, 26, 1.5]]) { const s = new THREE.Shape(); s.absarc(0, h / 2 - w / 2, w / 2, 0, Math.PI); s.absarc(0, -h / 2 + w / 2, w / 2, Math.PI, TAU); const pts = s.getPoints(14).map(p => new THREE.Vector3(p.y + x, 1.4, p.x)); g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 1.1, 6, false), m)); } },
  pin: g => { const m = lam(0xe0392c); g.add(mesh(new THREE.CylinderGeometry(6.5, 7.5, 2.4, 16), m, 0, 9, 0), mesh(new THREE.CylinderGeometry(4, 4.6, 9, 14), m, 0, 14, 0), mesh(new THREE.CylinderGeometry(6.5, 5, 2.6, 16), m, 0, 19.6, 0), mesh(new THREE.ConeGeometry(.9, 9, 8).rotateX(Math.PI), lam(0xc8ccd2), 0, 4.4, 0)); },
  tape: g => { const a = mesh(new THREE.TorusGeometry(11, 4.4, 4, 30).rotateX(Math.PI / 2), lam(0xf2e2a8, { transparent: true, opacity: .92 }), 0, 4.4, 0); g.add(a, mesh(new THREE.CylinderGeometry(7.6, 7.6, 8, 24, 1, true), lam(0xc79a62, { side: THREE.DoubleSide }), 0, 4.4, 0)); },
  ruler: g => { g.add(mesh(new THREE.BoxGeometry(46, 1.6, 11), lam(0xf0c878), 0, .8, 0)); for (let k = 0; k < 15; k++) g.add(mesh(new THREE.BoxGeometry(.6, .3, k % 5 ? 3 : 5.4), lam(0x4a3420), -21 + k * 3, 1.7, -5.4 + (k % 5 ? 1.5 : 2.7), false)); },
  sharp: g => { g.add(mesh(new THREE.BoxGeometry(14, 10, 10), lam(0x3aa88a), 0, 5, 0), mesh(new THREE.BoxGeometry(10, .8, 5), lam(0xd0d4da), 0, 10.4, 0), mesh(new THREE.CylinderGeometry(3, 3, .6, 16).rotateZ(Math.PI / 2), lam(0x1a2a28), 7.1, 5, 0, false)); },
  candy: g => { const m = lam(0xf27aa0); g.add(mesh(new THREE.SphereGeometry(7.4, 16, 12), m, 0, 7, 0), mesh(new THREE.TorusGeometry(7.2, .9, 6, 24), lam(0xffffff), 0, 7, 0)); for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(5, 8, 7).rotateZ(s * Math.PI / 2), m, s * 10.6, 7, 0)); },
  almond: g => { const a = mesh(new THREE.SphereGeometry(8, 14, 10), lam(0xa8642e, { flatShading: true }), 0, 4.4, 0); a.scale.set(1.5, .56, .85); g.add(a); },
  choco: g => { const m = lam(0x5a3018); g.add(mesh(new THREE.BoxGeometry(24, 4, 18), m, 0, 2, 0)); for (const x of [-6, 6]) for (const z of [-4.4, 4.4]) g.add(mesh(new THREE.BoxGeometry(9.6, 2.6, 7), lam(0x6b3a1e), x, 5, z)); },
  gum: g => { const b = mesh(new THREE.SphereGeometry(9, 18, 14), new THREE.MeshPhongMaterial({ color: 0xff8fb8, shininess: 90, transparent: true, opacity: .9 }), 0, 10, 0); g.add(b, mesh(new THREE.SphereGeometry(6, 10, 6), lam(0xf06a9c, { flatShading: true }), 0, 1.6, 0)); },
  macaron: g => { const m = lam(0xb4e0b8); g.add(mesh(new THREE.SphereGeometry(9, 18, 8, 0, TAU, 0, Math.PI / 2), m, 0, 7.4, 0), mesh(new THREE.CylinderGeometry(9, 8.4, 4, 18), m, 0, 2, 0), mesh(new THREE.CylinderGeometry(8.6, 8.6, 3, 18), lam(0xfff2d8), 0, 5.6, 0)); },
  chip: g => { const p = new THREE.PlaneGeometry(26, 20, 10, 8).rotateX(-Math.PI / 2), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / 13, z = a.getZ(i) / 10, k = Math.max(1, Math.hypot(x, z)); a.setXYZ(i, x / k * 13, 4 + x * x * 6 - z * z * 3, z / k * 10); } p.computeVertexNormals(); g.add(mesh(p, lam(0xf0c050, { side: THREE.DoubleSide, flatShading: true }))); },
  button: g => { g.add(mesh(new THREE.CylinderGeometry(11, 11, 2.6, 24), lam(0x3d6fb8), 0, 1.5, 0), mesh(new THREE.TorusGeometry(10, 1.4, 8, 28).rotateX(Math.PI / 2), lam(0x3d6fb8), 0, 3, 0)); for (const x of [-3, 3]) for (const z of [-3, 3]) g.add(mesh(new THREE.CylinderGeometry(1.4, 1.4, .4, 10), lam(0x1a2a44), x, 3, z, false)); },
  key: g => { const m = new THREE.MeshPhongMaterial({ color: 0xd8b04a, shininess: 90 }); g.add(mesh(new THREE.TorusGeometry(7, 2, 8, 22).rotateX(Math.PI / 2), m, -13, 2, 0), mesh(new THREE.BoxGeometry(26, 2.6, 3), m, 6, 2, 0), mesh(new THREE.BoxGeometry(3, 2.6, 6), m, 17, 2, 3.6), mesh(new THREE.BoxGeometry(3, 2.6, 5), m, 11.6, 2, 3)); },
  won: g => { const m = new THREE.MeshPhongMaterial({ color: 0xb8c0c8, shininess: 100 }); g.add(mesh(new THREE.CylinderGeometry(12, 12, 2.4, 30), m, 0, 1.2, 0), mesh(new THREE.CylinderGeometry(9.6, 9.6, .6, 24), lam(0xd4dae0), 0, 2.6, 0, false), mesh(new THREE.SphereGeometry(4, 12, 8, 0, TAU, 0, Math.PI / 2), m, 0, 2.6, 0, false)); },
  cell: g => { const c = new THREE.Group(); c.add(mesh(new THREE.CylinderGeometry(5.4, 5.4, 19, 18), lam(0x2a2a30), 0, 0, 0), mesh(new THREE.CylinderGeometry(5.5, 5.5, 7, 18), lam(0xd89030), 0, 6.4, 0), mesh(new THREE.CylinderGeometry(1.8, 1.8, 2, 12), lam(0xd0d4da), 0, 10.6, 0)); c.rotation.z = Math.PI / 2; c.position.y = 5.4; g.add(c); },
  tie: g => { g.add(mesh(new THREE.TorusGeometry(10, 2, 7, 30).rotateX(Math.PI / 2), lam(0x6a3a8a), 0, 2, 0), mesh(new THREE.SphereGeometry(3, 10, 8), lam(0xffd24a), 10, 3, 0)); },
  cap: g => { const m = new THREE.MeshPhongMaterial({ color: 0xc83a30, shininess: 80 }); g.add(mesh(new THREE.CylinderGeometry(9, 10, 4, 21), m, 0, 2.4, 0)); for (let k = 0; k < 21; k++) { const a = k / 21 * TAU; g.add(mesh(new THREE.BoxGeometry(1.6, 3.4, 1.6), m, Math.cos(a) * 10, 1.7, Math.sin(a) * 10, false)); } g.add(mesh(new THREE.CylinderGeometry(5.4, 5.4, .4, 18), lam(0xfff4e0), 0, 4.6, 0, false)); },
  brick: g => { const m = lam(0xe0b020); g.add(mesh(new THREE.BoxGeometry(26, 9, 13), m, 0, 4.5, 0)); for (let x = 0; x < 4; x++) for (const z of [-3.2, 3.2]) g.add(mesh(new THREE.CylinderGeometry(2.1, 2.1, 2.2, 14), m, -9.6 + x * 6.4, 10, z)); },
  duck: g => { const m = lam(0xffd030), b = mesh(new THREE.SphereGeometry(9, 16, 12), m, 0, 7, 0); b.scale.set(1.25, .85, 1); g.add(b, mesh(new THREE.SphereGeometry(6, 14, 12), m, 6, 16.6, 0), mesh(new THREE.ConeGeometry(2.4, 5, 8).rotateZ(-Math.PI / 2), lam(0xf08020), 13, 16, 0), mesh(new THREE.ConeGeometry(4, 7, 8).rotateZ(1), m, -11, 11, 0)); for (const z of [-2.6, 2.6]) g.add(mesh(new THREE.SphereGeometry(.9, 8, 6), lam(0x1a1a1a), 10.8, 18.4, z, false)); },
  pawn: g => { const m = new THREE.MeshPhongMaterial({ color: 0x3a2a22, shininess: 80 }); g.add(mesh(new THREE.CylinderGeometry(7, 8.4, 3.4, 20), m, 0, 1.7, 0), mesh(new THREE.CylinderGeometry(2.8, 5.8, 13, 18), m, 0, 9.6, 0), mesh(new THREE.CylinderGeometry(4.8, 4.8, 1.4, 18), m, 0, 16.4, 0), mesh(new THREE.SphereGeometry(5, 16, 12), m, 0, 21, 0)); },
  domino: g => { g.add(mesh(new THREE.BoxGeometry(12, 24, 4), lam(0xfaf6ea), 0, 12, 0), mesh(new THREE.BoxGeometry(10, .8, .4), lam(0x2a2220), 0, 12, 2.1, false)); for (const [x, y] of [[0, 18], [-3, 9], [3, 5], [-3, 5], [3, 9]]) g.add(mesh(new THREE.CylinderGeometry(1.2, 1.2, .5, 10).rotateX(Math.PI / 2), lam(0x2a2220), x, y, 2.1, false)); },
  marble: g => { g.add(mesh(new THREE.SphereGeometry(9, 22, 16), new THREE.MeshPhongMaterial({ color: 0x6ac0e8, transparent: true, opacity: .62, shininess: 160, specular: 0xffffff }), 0, 9, 0)); const s = mesh(new THREE.TorusGeometry(4, 1.8, 8, 20, 4), lam(0xf07a4a), 0, 9, 0, false); s.rotation.set(.6, .5, 0); g.add(s); },
  robot: g => { const m = lam(0x8ab0b8), d = lam(0x46606a); g.add(mesh(new THREE.BoxGeometry(12, 11, 9), m, 0, 11, 0), mesh(new THREE.BoxGeometry(9, 7, 7.6), m, 0, 21, 0)); for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(3.4, 6, 5), d, s * 3.4, 3, 0), mesh(new THREE.BoxGeometry(2.6, 9, 3), d, s * 7.8, 11, 0), mesh(new THREE.SphereGeometry(1.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd860 }), s * 2.2, 21.6, 4, false)); g.add(mesh(new THREE.CylinderGeometry(.5, .5, 4, 6), d, 0, 26, 0), mesh(new THREE.SphereGeometry(1.4, 8, 6), lam(0xe4573d), 0, 28.6, 0)); },
};
// 탁자 둘레의 자리: 아래쪽 줄, 위쪽 줄 (머그·메모·연필 자리는 비운다)
function relicSlot(i) { const n = 13, k = i % n, top = i >= n; return top ? { x: 34 + k * (W.BW - 80) / (n - 1), y: -34 } : { x: 185 + k * (W.BW - 205) / (n - 1), y: W.BH + 36 }; }
function buildRelics() {
  const w = world3; if (w.relG) { w.relG.removeFromParent(); w.relG.traverse(o => { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } }); }
  w.relG = new THREE.Group(); w.R.add(w.relG); w.relPos = [];
  RELICS.forEach((r, i) => { if (!W.g.relics[r.id]) return; const s = relicSlot(i), g = new THREE.Group(); RM[r.id](g); bake(g); g.position.set(s.x, -BOARD_T, s.y); g.rotation.y = Math.sin(i * 7.3) * .5; g.scale.setScalar(1.12); w.relG.add(g); w.relPos.push({ r, x: s.x, y: s.y }); });
}

/* 장난감 기차: 판 둘레를 도는 철길과 기차 */
function makeTrain(R) {
  const g = new THREE.Group(), wd = lam(0x8a5a32), st = lam(0x9aa0a8), m = 11, x0 = -m, x1 = W.BW + m, y0 = -m, y1 = W.BH + m, tr = new THREE.Group(); const L0 = 2 * (x1 - x0 + y1 - y0), n = Math.floor(L0 / 13);
  const at = u => { let d = ((u % 1) + 1) % 1 * L0; const w = x1 - x0, h = y1 - y0; if (d < w) return [x0 + d, y1, 0]; d -= w; if (d < h) return [x1, y1 - d, Math.PI / 2]; d -= h; if (d < w) return [x1 - d, y0, Math.PI]; d -= w; return [x0, y0 + d, -Math.PI / 2]; };
  const tie = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, .8, 10), wd, n); for (let k = 0; k < n; k++) { const [x, y, a] = at(k / n); dmy.position.set(x, -BOARD_T + .4, y); dmy.rotation.set(0, a, 0); dmy.scale.set(1, 1, 1); dmy.updateMatrix(); tie.setMatrixAt(k, dmy.matrix); } g.add(tie);
  for (const s of [-2.8, 2.8]) { for (const y of [y0, y1]) g.add(mesh(new THREE.BoxGeometry(x1 - x0 + s * (y === y1 ? 2 : -2) * (y === y1 ? 1 : 1), .9, .9), st, (x0 + x1) / 2, -BOARD_T + 1.2, y + s, false)); for (const x of [x0, x1]) g.add(mesh(new THREE.BoxGeometry(.9, .9, y1 - y0), st, x + s, -BOARD_T + 1.2, (y0 + y1) / 2, false)); }
  const cars = []; const wheels = (c, l) => { for (const x of [-l, l]) for (const z of [-3.6, 3.6]) c.add(mesh(new THREE.CylinderGeometry(2, 2, 1, 12).rotateX(Math.PI / 2), lam(0x2a2a30), x, 2, z, false)); };
  const e = new THREE.Group(); e.add(mesh(new THREE.BoxGeometry(17, 2.4, 7.4), lam(0x2a2a30), 0, 4, 0), mesh(new THREE.CylinderGeometry(3.6, 3.6, 10, 14).rotateZ(Math.PI / 2), lam(0xc8392b), 3, 8.6, 0), mesh(new THREE.BoxGeometry(6, 10, 7.6), lam(0xc8392b), -5, 10, 0), mesh(new THREE.BoxGeometry(7.4, 1.2, 9), lam(0x2a2a30), -5, 15.4, 0), mesh(new THREE.CylinderGeometry(1.7, 1.2, 5, 10), lam(0x2a2a30), 5.4, 14, 0), mesh(new THREE.SphereGeometry(1.4, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe9a0 }), 8.4, 8.6, 0, false)); wheels(e, 5); cars.push(e);
  for (const c of [0x3d7be4, 0xe4b23d, 0x2fa67a]) { const k = new THREE.Group(); k.add(mesh(new THREE.BoxGeometry(14, 6, 7.4), lam(c), 0, 6.4, 0)); for (let q = 0; q < 5; q++) k.add(mesh(new THREE.SphereGeometry(1.8, 8, 6), lam(0xffd24a), -4.6 + q * 2.3, 10, (q % 2) * 2 - 1, false)); wheels(k, 4.4); cars.push(k); }
  cars.forEach(c => g.add(c)); R.add(g); return { g, cars, at, L0, u: 0 };
}

/* ───────── 모형 다루기 ───────── */
// 움직이지 않는 조각들을 한 덩어리로 굽는다 (그리는 횟수 줄이기). byMat: 재질별로 묶고 재질은 그대로 (불타면 색이 바뀌는 집)
function bake(g, byMat, keep = []) {
  const bins = new Map();
  for (const m of g.children.slice()) {
    const q = m.material; if (!m.isMesh || keep.includes(m) || Array.isArray(q) || q.map || q.transparent || m.children.length) continue;
    const plain = q.isMeshLambertMaterial && q.side === THREE.FrontSide && !q.emissive.getHex(); if (!byMat && !plain) continue;
    const k = byMat ? q.uuid + m.castShadow : 'c'; if (!bins.has(k)) bins.set(k, []); bins.get(k).push(m);
  }
  for (const l of bins.values()) {
    if (l.length < 2) continue; const P = [], N = [], C = [];
    for (const m of l) {
      m.updateMatrix(); const e = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); if (m.material.flatShading) { e.deleteAttribute('normal'); e.computeVertexNormals(); } e.applyMatrix4(m.matrix);
      const p = e.attributes.position.array, n = e.attributes.normal.array, c = m.material.color; for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } if (!byMat) for (let i = 0; i < p.length; i += 3) C.push(c.r, c.g, c.b);
      e.dispose(); m.geometry.dispose(); m.removeFromParent();
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (!byMat) G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    const M = byMat ? l[0].material : new THREE.MeshLambertMaterial({ vertexColors: true }); if (byMat) M.flatShading = false; g.add(mesh(G, M, 0, 0, 0, byMat ? l[0].castShadow : true));
  }
}
function freeG(g) { g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); }
// 자리·크기·공사 모습 맞추기
function syncB(b, o) {
  o.g.position.set(b.x, groundH(b.x, b.y), b.y); o.g.visible = !(placing && placing.b === b);
  o.built.visible = b.built; o.site.visible = !b.built;
  const s = bScale(b), k = b.pop > 0 ? Math.sin(b.pop * 26) * Math.min(1, b.pop * 2.6) * .22 : 0; o.g.scale.set(s * (1 - k * .5), s * (1 + k), s * (1 - k * .5));
  if (!b.built) { const p = prog(b), h = o.r > 15 ? 18 : 13; for (const q of o.posts) q.scale.y = Math.max(.01, h * Math.min(1, .25 + p * 1.6)); o.core.visible = p > .12; o.core.scale.y = Math.max(.01, (p - .12) / .88 * h * .85); o.bar.position.y = h * Math.min(1, .25 + p * 1.6) * .8; }
}
function animB(b, o, dt, dk) {
  if (o.spin) o.spin.rotation.z -= dt * (1.2 + Math.sin(T * .3) * .4);
  if (o.bell) { const p = phase(); o.bell.rotation.z = W.bellDay === W.dayNum && p < .22 ? Math.sin(T * 6) * .35 * Math.max(0, (.22 - p) / .15) : 0; }
  if (o.flag) o.flag.position.x = 8.5 + Math.sin(T * 4) * .3;
  if (o.winM) o.winM.emissiveIntensity = dk > .15 ? 1.1 : 0;
  if (o.cloth) { const pa = o.cloth.geometry.attributes.position, c = o.base; for (let i = 0; i < pa.count; i++) { const u = c[i * 3] / o.FW; pa.array[i * 3 + 2] = Math.sin(T * 5 - u * 4) * 2.2 * u; } pa.needsUpdate = true; o.cloth.geometry.computeVertexNormals(); }
  if (o.wheel) { o.wheel.rotation.z += dt * .22; for (const c of o.cabs) c.rotation.z = -o.wheel.rotation.z; }
  if (o.turn) o.turn.rotation.y = Math.sin(T * .15) * 1.6;
  if (o.float) { o.float.position.y = 6 + Math.sin(T * .8) * 5; o.float.rotation.y = T * .15; }
  if (o.beam) { o.beam.visible = dk > .2; o.beam.rotation.y = T * .7; o.beamM.opacity = dk * .34; }
  if (o.climb) o.climb.forEach((f, k) => { const u = (T * .55 + k * o.steps / 3) % o.steps, a = u * .42; f.position.set(Math.cos(a) * 9, 4.6 + u * 2.5 + Math.abs(Math.sin(T * 5 + k)) * .6, Math.sin(a) * 9); });
  if (o.folk) o.folk.forEach((f, k) => { const a = T * (.25 + k * .05) + k * 1.7; f.position.set(Math.cos(a) * (3 + k), 16 + Math.abs(Math.sin(T * 6 + k)) * .3, Math.sin(a) * (2.4 + k * .7)); });
  if (o.ship) { // 2분마다 천장까지 다녀온다
    const c = T % 120, u = c < 14 ? c : 0; o.shipFl.visible = u > 0 && (u < 7 || u > 9); if (c < .05 + dt) SFX.firework();
    o.ship.position.y = u < 7 ? 420 * Math.pow(u / 7, 3) : 420 * Math.pow((14 - u) / 7, 2); if (u > 0 && u < 5) part('smoke', b.x + rand(-6, 6), b.y + rand(-4, 4), { z: 4 + o.ship.position.y * .5, vz: 8, vx: rand(-20, 20), max: 2.2, s: 4, c: 'rgba(240,236,228,.7)' });
  }
}
// 짓거나 옮길 자리의 미리보기
function ghostOf(kind, b) {
  const g = new THREE.Group(), body = new THREE.Group(), r = bR(kind); let o;
  const t = Object.assign({ kind, x: 0, y: 0, lv: newLv(kind, ST()), roof: ROOFS[0], rot: 0 }, b || {});
  if (kind === 'field') { body.add(mesh(new THREE.BoxGeometry(28, 1.6, 18), lam(0x7d5a38), 0, .4, 0)); for (let k = 0; k < 28; k++) body.add(mesh(new THREE.BoxGeometry(1.3, 4, 1.3), lam(0x9cbf48), -11.5 + (k % 7) * 3.9, 3, -6 + Math.floor(k / 7) * 4.1)); }
  else { o = kind === 'house' ? makeHouse(t) : makeBld(t); o.g.removeFromParent(); o.site.visible = false; o.g.scale.setScalar(bScale(t)); body.add(o.g); }
  body.traverse(m => { if (m.isMesh) for (const q of [].concat(m.material)) { q.transparent = true; q.opacity = Math.min(q.opacity, .8); } });
  const ring = mesh(new THREE.RingGeometry(.9, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7dff8a, transparent: true, opacity: .95, depthTest: false, depthWrite: false }), 0, 1.4, 0, false); ring.scale.setScalar(r + 4); ring.renderOrder = 6;
  g.add(body, ring); g.userData = { body, ring }; return g;
}
