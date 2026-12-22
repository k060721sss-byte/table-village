/* 탁자위의 마을 — 탁자 사건: 탁자 위라서 생기는 일들 (고양이 발, 과자 부스러기, 구르는 동전, 주사위, 개미, 종이비행기, 커피, 별똥별, 낙하산 선물) */
'use strict';

const FUR = [[0xe8a050, 0xf8dfb8], [0x3a3640, 0x4c4854], [0xf4f0ea, 0xf6c8c8], [0x9a9ca4, 0xe6e6ea]];
const EV = {
  cookie: { at: 7, ico: '🍪', dur: 24, name: T2('과자 부스러기가 떨어진다! 주우세요', 'Cookie crumbs! Pick them up'), make(e) {
    const c = randGround(V.cx, V.cy, 90); e.x = c.x; e.y = c.y;
    for (let k = 0; k < 14; k++) { const p = randGround(c.x, c.y, 130), r = rand(4, 8), m = mesh(new THREE.DodecahedronGeometry(r, 0), lam(pick([0xc98a4a, 0xd89c58, 0x5a3420]), { flatShading: true })); m.scale.y = .7; e.g.add(m); e.o.push({ x: p.x, y: p.y, z: 260 + k * 45, vz: 0, m, r, spin: rand(-4, 4) }); }
  }, upd(e, dt) {
    for (const o of e.o) if (!o.hit) { if (o.z > 0) { o.vz -= 420 * dt; o.z = Math.max(0, o.z + o.vz * dt); o.m.rotation.x += o.spin * dt; if (o.z === 0) { SFX.thud(); burst(o.x, o.y, 4, 'dust', () => ({ vx: rand(-25, 25), vy: rand(-12, 12), vz: rand(10, 30), max: .6, s: 2, c: 'rgba(230,200,150,.8)' })); } } }
  }, tap: 34, sweep: true, hit(e, o) { SFX.pop(); burst(o.x, o.y, 6, 'debris', () => ({ z: 4, vx: rand(-40, 40), vy: rand(-20, 20), vz: rand(40, 90), g: 300, max: .7, c: '#d89c58', s: 1.6 })); } },
  coin: { at: 10, ico: '🪙', dur: 13, name: T2('동전이 굴러간다! 톡톡 쳐서 넘어뜨리세요', 'A coin is rolling! Tap it down'), make(e) {
    e.left = R() < .5; e.need = 4; const y = clamp(V.cy + rand(-60, 60), 40, W.BH - 40), m = new THREE.Group(), c = mesh(new THREE.CylinderGeometry(15, 15, 3, 28).rotateX(Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0xe8b84a, shininess: 100, specular: 0xfff0c0 })), n = mesh(new THREE.CylinderGeometry(10.5, 10.5, 3.6, 24).rotateX(Math.PI / 2), new THREE.MeshPhongMaterial({ color: 0xf6d070, shininess: 80 }));
    for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(2, 9 - Math.abs(k - 1) * 3, 4.2), lam(0xb8842a), (k - 1) * 4, 0, 0); c.add(b); } m.add(c, n); e.g.add(m); e.o.push({ x: e.left ? -40 : W.BW + 40, y, y0: y, z: 15, m, c, n });
  }, upd(e, dt) {
    const o = e.o[0], d = e.left ? 1 : -1, sp = (W.BW + 80) / 11; if (e.stun > 0) e.stun -= dt; else o.x += d * sp * dt;
    o.y = o.y0 + Math.sin(o.x * .016) * 42; o.c.rotation.z = o.n.rotation.z = -o.x / 15; o.z = 15 + (onBoard(o.x, o.y) ? 0 : 0); if (R() < dt * 12) part('spark', o.x, o.y, { z: 4, vz: 20, max: .4, c: '#ffe07a', s: 1.4 });
    for (const p of W.people) if (!p.air && !p.held && !p.q && !p.inside && !p.gone && hyp(p.x - o.x, p.y - o.y) < 13) { p.air = true; p.soft = true; p.vz = 110; p.vx = d * 60; p.vy = rand(-40, 40); say(p, T2('돈이다아악!', 'Moneyyy!'), 1.4, true); }
    if (o.x < -60 || o.x > W.BW + 60) e.t = 0;
  }, tap: 52, hit(e, o) { e.stun = .35; o.hit = false; SFX.coin(e.hits * 3); earn(I() * .2, ...evXY(o)); if (e.hits >= e.need) { o.hit = true; } } },
  cat: { at: 12, ico: '🐈', dur: 24, name: T2('고양이 발이다! 톡톡 때려서 쫓아내세요', 'Cat paw! Tap it until it leaves'), make(e) {
    e.need = 8 + Math.floor(ST() / 5); const [a, b] = pick(FUR), fur = lam(a, { flatShading: true }), pad = lam(0xf0a0a0), tip2 = lam(b, { flatShading: true }), m = new THREE.Group();
    const arm = mesh(new THREE.CylinderGeometry(26, 17, 460, 14).rotateX(Math.PI / 2), fur, 0, 22, -236); arm.rotation.x = .13; arm.position.y = 50; m.add(arm);
    for (let k = 0; k < 5; k++) { const s = mesh(new THREE.TorusGeometry(19.5 + k * 1.1, 2.4, 5, 18), lam(new THREE.Color(a).multiplyScalar(.72)), 0, 27 + k * 4.4, -60 - k * 34, false); m.add(s); }
    const paw = mesh(new THREE.SphereGeometry(24, 18, 14), tip2, 0, 18, 0); paw.scale.set(1.08, .72, 1.15); m.add(paw);
    for (const x of [-15, -5, 5, 15]) { const t = mesh(new THREE.SphereGeometry(8, 12, 10), tip2, x, 12, 22 - Math.abs(x) * .35); m.add(t); m.add(mesh(new THREE.SphereGeometry(3, 8, 6), pad, x, 5, 27 - Math.abs(x) * .3, false)); }
    e.side = pick([0, 1, 2]); e.g.add(m); e.o.push({ x: 0, y: 0, z: 0, m }); this.aim(e); SFX.meow(); log(T2('탁자 위로 커다란 <b>발</b>이 올라왔다.', 'A giant <b>paw</b> climbed onto the table.'), 'big');
  }, aim(e) { const l = [...allB(), ...W.people.filter(p => !p.inside && !p.q)], t = l.length && R() < .8 ? pick(l) : { x: V.cx, y: V.cy }; e.tx = clamp(t.x, 40, W.BW - 40); e.ty = clamp(t.y, 40, W.BH - 40); e.ph = 0; }, upd(e, dt) {
    const o = e.o[0], bx = e.side === 0 ? e.tx : e.side === 1 ? -W.M : W.BW + W.M, by = e.side === 0 ? -W.M : e.ty - 60, out = e.leave ? Math.min(1, e.leave) : e.t0 < .8 ? 1 - e.t0 / .8 : 0;
    const a = Math.atan2(e.tx - bx, e.ty - by); o.m.rotation.y = a; e.ph += dt / 1.5; e.fl = Math.max(0, (e.fl || 0) - dt * 4);
    const h = e.ph < .7 ? Math.sin(Math.min(1, e.ph / .35) * Math.PI / 2) * 70 : 70 * Math.pow(1 - Math.min(1, (e.ph - .7) / .12), 2), px = e.cx === undefined ? e.tx : e.cx, py = e.cy === undefined ? e.ty : e.cy, f = clamp(e.ph / .6, 0, 1);
    o.x = lerp(px, e.tx, f) - Math.sin(a) * (out * 420 + e.fl * 26); o.y = lerp(py, e.ty, f) - Math.cos(a) * (out * 420 + e.fl * 26); o.z = h + e.fl * 24;
    if (e.leave) { e.leave += dt * 1.7; if (e.leave > 1.5) e.t = 0; return; }
    if (e.ph >= .82 && !e.slam && out <= 0) { e.slam = true; SFX.slap(); W.shake = Math.max(W.shake, 9); part('ring', o.x, o.y, { max: .6, s: 60, c: 'rgba(255,255,255,.8)', grow: true }); burst(o.x, o.y, 16, 'dust', () => ({ vx: rand(-90, 90), vy: rand(-50, 50), vz: rand(10, 50), max: .9, s: 3, c: 'rgba(230,210,170,.8)' }));
      for (const p of [...W.people, ...W.animals]) if (!p.gone && !p.held && !p.inside && !p.air && !p.falling && !p.q) { const d = hyp(p.x - o.x, p.y - o.y); if (d < 80) { p.air = true; p.soft = true; p.safe = true; p.vz = 150 + (80 - d) * 2; p.vx = (p.x - o.x) / (d || 1) * 90; p.vy = (p.y - o.y) / (d || 1) * 70; releaseTask(p); if (p.kind === 'p') say(p, pick([T2('고양이다!!', 'THE CAT!!'), T2('으아아!', 'Aaah!'), T2('야옹이…?', 'Kitty…?')]), 1.6, true); } }
      for (const b of allB()) if (b.built && hyp(b.x - o.x, b.y - o.y) < 40) { b.pop = .4; b.pend *= .7; } }
    if (e.ph >= 1.05) { e.slam = false; e.cx = e.tx; e.cy = e.ty; this.aim(e); }
  }, tap: 78, hit(e, o) { o.hit = false; if (e.leave) return; e.fl = 1; SFX.thud(); const [x, y] = evXY(o); floatTxt(x + rand(-20, 20), y - 20, pick(['💥', '✋', T2('떽!', 'No!'), T2('이놈!', 'Bad!')]), '#fff', 22); burst(o.x, o.y, 6, 'star', () => ({ z: 30, vx: rand(-60, 60), vy: rand(-40, 40), vz: rand(20, 90), max: .5, c: '#ffe07a', s: 2.2 }));
    if (e.hits >= e.need) { e.leave = .01; SFX.meow(); discover('cat'); evPay(e, 1); for (const p of W.people) if (!p.gone && R() < .5) { p.cheer = 3; say(p, pick([T2('갔다!', "It's gone!"), T2('영주님 만세!', 'All hail the lord!')]), 2); } } } },
  dice: { at: 14, ico: '🎲', dur: 22, name: T2('주사위가 떨어졌다! 톡 쳐서 굴리세요', 'A die landed! Tap to roll it'), make(e) {
    const s = farSpot(V.cx, V.cy, 50, 130) || { x: V.cx + 60, y: V.cy + 30 }, face = n => lam(0xffffff, { map: canvasTex(64, 64, (x) => { x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, 64, 64); x.fillStyle = n === 1 ? '#d8433a' : '#2a2220'; const P = { 1: [[32, 32]], 2: [[18, 18], [46, 46]], 3: [[16, 16], [32, 32], [48, 48]], 4: [[18, 18], [46, 18], [18, 46], [46, 46]], 5: [[17, 17], [47, 17], [17, 47], [47, 47], [32, 32]], 6: [[18, 14], [46, 14], [18, 32], [46, 32], [18, 50], [46, 50]] }[n]; for (const [a, b] of P) { x.beginPath(); x.arc(a, b, n === 1 ? 10 : 6.5, 0, TAU); x.fill(); } }) });
    const m = mesh(new THREE.BoxGeometry(24, 24, 24), [3, 4, 1, 6, 2, 5].map(face)); m.rotation.set(rand(0, 6), .4, rand(0, 6)); e.g.add(m); e.o.push({ x: s.x, y: s.y, z: 300, vz: 0, m }); e.need = 1;
  }, upd(e, dt) {
    const o = e.o[0];
    if (e.roll === undefined) { if (o.z > 12) { o.vz -= 500 * dt; o.z += o.vz * dt; o.m.rotation.x += dt * 5; if (o.z <= 12) { o.z = 12; o.m.rotation.set(0, .4, 0); SFX.slap(); W.shake = 7; } } return; }
    if (e.roll < 1) { e.roll = Math.min(1, e.roll + dt / 1.3); const f = 1 - e.roll; o.z = 12 + Math.abs(Math.sin(e.roll * Math.PI * 3)) * 90 * f; const R0 = { 1: [0, 0], 6: [Math.PI, 0], 3: [0, Math.PI / 2], 4: [0, -Math.PI / 2], 2: [-Math.PI / 2, 0], 5: [Math.PI / 2, 0] }[e.n]; o.m.rotation.set(R0[0] + f * f * 16, .4 + f * 3, R0[1] + f * f * 13);
      if (e.roll === 1) { const [x, y] = evXY(o); floatTxt(x, y - 40, e.n + '!', '#ffe07a', 40); if (e.n === 6) { discover('six'); buff('six', 2, 3, '🎲'); fireworks(3); SFX.fanfare(); } evPay(e, .35 + e.n * .22); e.t = Math.min(e.t, 2.5); } }
  }, tap: 52, hit(e, o) { if (e.roll !== undefined || o.z > 14) { e.hits = 0; return; } e.roll = 0; e.n = 1 + ((R() * 6) | 0); e.t = Math.max(e.t, 5); SFX.roll(); } },
  ants: { at: 15, ico: '🐜', dur: 22, name: T2('개미 떼가 창고를 턴다! 하나씩 톡톡', 'Ants are raiding! Flick them one by one'), make(e) {
    const l = R() < .5; e.fx = l ? 0 : W.BW; e.fy = clamp(V.cy + rand(-120, 120), 20, W.BH - 20); const mt = lam(0x2e2224), cr = lam(0xf4e2b0);
    for (let k = 0; k < 12; k++) { const m = new THREE.Group(); m.add(mesh(new THREE.SphereGeometry(3.4, 8, 6), mt, -4.4, 3.4, 0), mesh(new THREE.SphereGeometry(2.2, 8, 6), mt, 0, 3.2, 0), mesh(new THREE.SphereGeometry(2.7, 8, 6), mt, 4, 3.8, 0)); for (const s of [-1, 1]) for (const x of [-1.6, 0, 1.6]) { const g = mesh(new THREE.BoxGeometry(.6, .6, 5), mt, x, 1.8, s * 3.2, false); g.rotation.x = s * .5; m.add(g); } const c = mesh(new THREE.BoxGeometry(3.6, 3.6, 3.6), cr, 4, 8.4, 0); c.visible = false; m.add(c); e.g.add(m); e.o.push({ m, c, u: -k * .07, x: e.fx, y: e.fy, z: 0, k }); }
  }, upd(e, dt) { for (const o of e.o) if (!o.hit) { o.u += dt / 9; const u = o.u < 0 ? 0 : o.u < 1 ? o.u : 2 - o.u, x = lerp(e.fx, V.cx, u) + Math.sin(u * 9) * 14, y = lerp(e.fy, V.cy + 12, u) + Math.sin(u * 13) * 10; if (o.u > 1 && !o.c.visible) o.c.visible = true; o.m.visible = o.u > 0; if (x !== o.x) o.m.rotation.y = -Math.atan2(y - o.y, x - o.x); o.x = x; o.y = y; o.z = Math.abs(Math.sin(T * 12 + o.k)) * .8; if (o.u >= 2) { o.hit = true; o.lost = true; o.m.visible = false; } } },
    tap: 30, sweep: true, hit(e, o) { SFX.pop(); o.m.visible = false; burst(o.x, o.y, 5, 'dust', () => ({ vx: rand(-40, 40), vy: rand(-20, 20), vz: rand(30, 70), max: .6, s: 2, c: 'rgba(80,60,60,.7)' })); floatTxt(...evXY(o), T2('톡', 'flick'), '#fff', 13); } },
  plane: { at: 17, ico: '✈️', dur: 13, name: T2('종이비행기다! 톡 쳐서 받으세요', 'A paper plane! Tap to catch it'), make(e) {
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.BufferAttribute(new Float32Array([16, 0, 0, -12, 1, -11, -12, 0, -2, 16, 0, 0, -12, 0, -2, -12, -7, 0, 16, 0, 0, -12, -7, 0, -12, 0, 2, 16, 0, 0, -12, 0, 2, -12, 1, 11]), 3)); s.computeVertexNormals();
    const m = mesh(s, lam(0xffffff, { side: THREE.DoubleSide, flatShading: true })); m.scale.setScalar(1.5); e.g.add(m); e.left = R() < .5; e.need = 1; e.y0 = rand(W.BH * .3, W.BH * .7); e.o.push({ m, x: 0, y: 0, z: 60 });
  }, upd(e) { const o = e.o[0], u = e.t0 / 12, d = e.left ? 1 : -1; o.x = (e.left ? -60 : W.BW + 60) + d * u * (W.BW + 120); o.y = e.y0 + Math.sin(u * 8) * 70; o.z = 58 + Math.sin(u * 14) * 16; o.m.rotation.set(Math.cos(u * 8) * .5 * d, d > 0 ? 0 : Math.PI, Math.cos(u * 14) * .25); if (u >= 1) e.t = 0; },
    tap: 50, hit(e, o) { SFX.paper(); toast(`✉️ ${pick(LETTERS)}<small>${T2('돈도 들어 있다', 'There is money inside, too')}</small>`, 4200); o.m.visible = false; } },
  fly: { at: 19, ico: '🪰', dur: 24, name: T2('파리가 들어왔다! 톡톡 쳐서 쫓아내세요', 'A fly got in! Swat it away'), make(e) {
    const m = new THREE.Group(), b = lam(0x2c3036, { flatShading: true }), w = lam(0xe4f0f8, { transparent: true, opacity: .6, side: THREE.DoubleSide }); const bd = mesh(new THREE.SphereGeometry(8, 10, 8), b, -5, 9, 0); bd.scale.x = 1.35; m.add(bd, mesh(new THREE.SphereGeometry(6, 10, 8), b, 7, 10, 0)); for (const s of [-1, 1]) m.add(mesh(new THREE.SphereGeometry(3, 8, 6), lam(0xb0322a), 10, 12, s * 3.6)); const ws = [-1, 1].map(s => { const q = mesh(new THREE.CircleGeometry(9, 12).scale(1.5, .62, 1).translate(-11, 0, 0).rotateX(-Math.PI / 2), w, 0, 15, s * 3); q.rotation.y = s * .5; m.add(q); return q; });
    e.need = 5; e.go = 0; e.g.add(m); e.o.push({ x: -40, y: V.cy, z: 60, m, ws }); this.aim(e);
  }, aim(e) { const l = allB(), t = l.length && R() < .7 ? pick(l) : randGround(V.cx, V.cy, 140); e.tx = clamp(t.x + rand(-20, 20), 20, W.BW - 20); e.ty = clamp(t.y + rand(-14, 14), 20, W.BH - 20); e.go = rand(1.6, 2.6); }, upd(e, dt) {
    const o = e.o[0], d = hyp(e.tx - o.x, e.ty - o.y), v = Math.min(d, 210 * dt), a = Math.atan2(e.ty - o.y, e.tx - o.x), sit = d < 3; if (!sit) { o.x += Math.cos(a) * v; o.y += Math.sin(a) * v; o.m.rotation.y = -a; } o.z += ((sit ? 16 : 52 + Math.sin(T * 9) * 9) - o.z) * Math.min(1, dt * 6); o.ws.forEach((w, k) => { w.rotation.x = sit ? 0 : Math.sin(T * 70) * .7 * (k ? 1 : -1); });
    if (sit) { e.go -= dt; if (e.go <= 0) this.aim(e); for (const p of W.people) if (free(p) && R() < dt * .4 && hyp(p.x - o.x, p.y - o.y) < 60) say(p, pick([T2('용이다!!', 'A dragon!!'), T2('손 비비는 것 좀 봐', "It's rubbing its hands"), T2('저리 가!', 'Shoo!')]), 1.6); }
  }, tap: 46, hit(e, o) { SFX.slap(); const [x, y] = evXY(o); floatTxt(x, y - 20, pick(['💥', T2('찰싹', 'swat'), T2('저리 가', 'shoo')]), '#fff', 20); if (e.hits >= e.need) { burst(o.x, o.y, 10, 'star', () => ({ z: 30, vx: rand(-60, 60), vy: rand(-40, 40), vz: rand(20, 90), max: .6, c: '#ffe07a', s: 2 })); return; } o.hit = false; this.aim(e); } },
  spill: { at: 21, ico: '☕', dur: 24, name: T2('커피가 쏟아졌다! 문질러 닦으세요', 'Coffee spill! Rub it clean'), make(e) {
    const cx = clamp(V.cx + rand(40, 150), 80, W.BW - 80), cy = clamp(V.cy - rand(20, 110), 60, W.BH - 60), mt = new THREE.MeshPhongMaterial({ color: 0x4a2a14, transparent: true, opacity: .82, shininess: 120, specular: 0x997755, depthWrite: false }); SFX.splash(); W.shake = 6;
    for (let k = 0; k < 18; k++) { const a = k * 2.4, r = Math.sqrt(k) * 17, x = cx + Math.cos(a) * r * 1.2, y = cy + Math.sin(a) * r * .8, R0 = rand(14, 22), m = mesh(new THREE.CircleGeometry(R0, 20).rotateX(-Math.PI / 2), mt.clone(), 0, 0, 0, false); m.renderOrder = 3; e.g.add(m); e.o.push({ x, y, z: 2.4 + k * .03, m, hp: 1, r0: R0 }); }
  }, upd(e, dt) { for (const o of e.o) { const s = o.hit ? 0 : Math.min(1, e.t0 * 2.4) * (.35 + .65 * o.hp); o.m.scale.setScalar(Math.max(.001, s)); } for (const p of W.people) if (!p.q && !p.air && R() < dt * .1 && e.o.some(o => !o.hit && hyp(o.x - p.x, o.y - p.y) < o.r0)) say(p, pick([T2('잠이 안 와!', "I can't sleep!"), T2('쓰다…', 'Bitter…')]), 1.5); },
    tap: 40, sweep: true, rub: true, hit(e, o) { SFX.wipe(); part('steam', o.x, o.y, { z: 6, vz: 14, max: 1, s: 2, c: 'rgba(255,255,255,.6)' }); } },
  star: { at: 22, ico: '🌠', dur: 17, night: true, name: T2('별똥별이다! 떨어진 별을 주우세요', 'Shooting stars! Catch them'), make(e) {
    for (let k = 0; k < 7; k++) { const p = randGround(V.cx, V.cy, 170), m = mesh(new THREE.OctahedronGeometry(7, 0), new THREE.MeshBasicMaterial({ color: 0xffe98a }), 0, 0, 0, false); e.g.add(m); e.o.push({ x: p.x + 260, y: p.y - 60, tx: p.x, ty: p.y, z: 400, m, d: k * 1.1 }); }
  }, upd(e, dt) { for (const o of e.o) if (!o.hit) { o.d -= dt; o.m.visible = o.d < 0; if (o.d < 0) { const f = clamp(-o.d / 1.1, 0, 1); o.x = o.tx + 260 * (1 - f); o.y = o.ty - 60 * (1 - f); if (f < 1) { part('mote', o.x, o.y, { z: o.z, max: .7, s: 2, c: '#ffe98a' }); if (f + dt >= 1) SFX.chime(); } o.z = 8 + 400 * (1 - f) + (f >= 1 ? Math.sin(T * 5 + o.tx) * 2 : 0); o.m.rotation.y += dt * 4; } } },
    tap: 40, sweep: true, hit(e, o) { SFX.coin(6 + e.hits * 2); burst(o.x, o.y, 10, 'mote', () => ({ z: 8, vz: rand(20, 60), vx: rand(-30, 30), max: 1.2, c: '#ffe98a', s: 1.8 })); },
    end(e) { if (e.hits >= 3) askCard({ wish: true, q: T2('🌠 별이 소원을 들어준답니다.', '🌠 The star will grant a wish.'), la: T2('부자 되게', 'Riches'), lb: T2('다들 행복하게', 'Happiness'), a: [T2('별이 고개를 끄덕였다. 별에도 고개가 있다.', 'The star nodded. Stars can nod.'), { b: [2, 5] }], b: [T2('다들 이유 없이 웃었다.', 'Everyone smiled for no reason.'), { m: 20, r: .4 }] }); } },
  dust: { at: 24, ico: '🌫️', dur: 20, name: T2('먼지 덩어리가 굴러온다! 쓸어 내세요', 'Dust bunnies! Sweep them away'), make(e) {
    const l = R() < .5; e.d = l ? 1 : -1; const c = [0xb8b2ac, 0xa39d98, 0xc9c3bc]; for (let k = 0; k < 9; k++) { const r = rand(9, 17), m = new THREE.Group(); for (let q = 0; q < 5; q++) m.add(mesh(new THREE.IcosahedronGeometry(r * rand(.5, .8), 0), lam(c[q % 3], { flatShading: true }), rand(-.4, .4) * r, rand(-.4, .4) * r, rand(-.4, .4) * r)); e.g.add(m); e.o.push({ x: (l ? -30 : W.BW + 30) - e.d * k * 34, y: rand(40, W.BH - 40), z: r, m, r, hop: rand(0, 6), v: rand(38, 60), hp: 1 }); }
  }, upd(e, dt) { for (const o of e.o) if (!o.hit) { o.x += e.d * o.v * dt; o.m.rotation.z -= e.d * o.v / o.r * dt; o.z = o.r + Math.abs(Math.sin(T * 3 + o.hop)) * 7; for (const p of W.people) if (free(p) && hyp(p.x - o.x, p.y - o.y) < o.r) { p.air = true; p.soft = true; p.vz = 90; p.vx = e.d * 50; p.vy = rand(-30, 30); releaseTask(p); say(p, pick([T2('에취!', 'Achoo!'), T2('푹신해!', 'So soft!')]), 1.4); } } },
    tap: 38, sweep: true, hit(e, o) { SFX.wipe(); burst(o.x, o.y, 9, 'dust', () => ({ z: o.r, vx: rand(-50, 50), vy: rand(-30, 30), vz: rand(20, 60), max: 1, s: 3, c: 'rgba(200,194,188,.8)' })); } },
  gift: { at: 27, ico: '🎁', dur: 16, name: T2('열기구가 선물을 떨어뜨렸다!', 'The balloon dropped a gift!'), need: 'balloon', make(e) {
    const m = new THREE.Group(), s = randGround(V.cx, V.cy, 140); m.add(mesh(new THREE.BoxGeometry(14, 12, 14), lam(0xe4573d), 0, 6, 0), mesh(new THREE.BoxGeometry(14.6, 12.4, 3), lam(0xffe07a), 0, 6, 0), mesh(new THREE.BoxGeometry(3, 12.4, 14.6), lam(0xffe07a), 0, 6, 0)); const c = mesh(new THREE.SphereGeometry(20, 14, 8, 0, TAU, 0, Math.PI / 2), lam(0xfaf4e8, { side: THREE.DoubleSide, flatShading: true }), 0, 34, 0); m.add(c); e.g.add(m); e.need = 1; e.o.push({ x: s.x, y: s.y, z: 260, m, c });
  }, upd(e, dt) { const o = e.o[0]; if (o.z > 0) { o.z = Math.max(0, o.z - 34 * dt); o.x += Math.sin(T * 1.4) * dt * 9; o.m.rotation.z = Math.sin(T * 1.4) * .12; } else o.c.visible = false; }, tap: 48, hit(e, o) { SFX.jackpot(); if (R() < .3) setTimeout(() => gainRelic(), 600); o.m.visible = false; } },
};
const evXY = o => { const s = toScreen(o.x, o.y, groundH(o.x, o.y) + o.z); return [s.x, s.y]; };
let evT = 5, lastEv = '';
function updEvent(dt) {
  const e = W.ev;
  if (!e) {
    if (window.VISIT || ST() < 7 || placing) return; evT -= dt; if (evT > 0) return;
    const pool = Object.keys(EV).filter(k => ST() >= EV[k].at && k !== lastEv && (!EV[k].night || isNight()) && (!EV[k].need || hasBld(EV[k].need))), fresh = pool.filter(k => !(W.st.ev || {})[k]);
    if (!pool.length) { evT = 10; lastEv = ''; return; } startEvent(fresh.length ? pick(fresh) : pick(pool)); return;
  }
  const D = EV[e.type]; e.t -= dt; e.t0 += dt; D.upd(e, dt);
  for (const o of e.o) o.m.position.set(o.x, groundH(o.x, o.y) + o.z + (o.m.isGroup ? 0 : 0), o.y);
  const all = e.o.every(o => o.hit);
  if (e.t <= 0 || (all && !e.leave && e.type !== 'dice')) endEvent();
  else $('#evBar i').style.width = clamp(e.t / e.dur * 100, 0, 100) + '%';
}
function startEvent(type) {
  if (W.ev) return; const D = EV[type], e = W.ev = { type, t: D.dur, dur: D.dur, t0: 0, hits: 0, o: [], g: new THREE.Group(), need: 0 };
  world3.R.add(e.g); D.make(e); lastEv = type; (W.st.ev = W.st.ev || {})[type] = 1;
  $('#evIco').textContent = D.ico; $('#evTxt').textContent = D.name; $('#evBar').classList.remove('hide'); SFX.chime();
}
// 보답: k는 잘한 정도 (0~1.7)
function evPay(e, k) {
  if (e.paid) return; e.paid = true; const o = e.o[0], [x, y] = o ? evXY(o) : [VW / 2, VH / 2], g = W.g;
  if (window.VISIT) return; if (k < .15) return;
  const m = RW.evt * k * (hasBld('observ') ? 1.25 : 1) * (setDone('toy') ? 1.3 : 1) * (hasLaw('hop') ? 1.2 : 1);
  reward(m, clamp(x, 60, VW - 60), clamp(y, 110, VH - 140), 14); SFX.jackpot(); mood(2); count('evt'); g.tot.evt++;
  const c = speed(CUT.evt * Math.min(1, k)); if (c > 20000) floatTxt(clamp(x, 60, VW - 60), clamp(y, 110, VH - 140) + 22, '🔨 -' + dur(c), '#bfe6f5', 15);
  if (R() < .15) setTimeout(() => gainRelic(), 900);
}
function endEvent(cancel) {
  const e = W.ev; if (!e) return; const D = EV[e.type]; W.ev = null; evT = rand(75, 130);
  if (!cancel) { if (e.type !== 'cat' && e.type !== 'dice') evPay(e, e.need ? (e.hits >= e.need ? 1 : e.hits / e.need * .5) : e.hits / e.o.length); if (D.end) D.end(e); }
  e.g.removeFromParent(); e.g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
  $('#evBar').classList.add('hide');
}
// 화면 (sx, sy)를 눌렀거나(누른 채) 지나갈 때. 맞으면 true
function tapEvent(sx, sy, drag, len = 0) {
  const e = W.ev; if (!e) return false; const D = EV[e.type]; if (drag && !D.sweep) return false;
  let best = null, bd = D.tap * (VW < 700 ? 1.1 : 1);
  for (const o of e.o) { if (o.hit || o.m.visible === false) continue; const [x, y] = evXY(o), d = hyp(x - sx, y - sy); if (d < bd) { bd = d; best = o; } }
  if (!best) return false;
  if (D.rub) { best.hp -= drag ? Math.min(.5, len / 90) : .2; if (best.hp > 0) return true; }
  best.hit = true; e.hits++; W.lastAct = W.clock; W.idleWarned = false; D.hit(e, best); if (best.hit && !['cat', 'dice'].includes(e.type)) best.m.visible = false;
  return true;
}
