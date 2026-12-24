/* 탁자위의 마을 — 짓기: 자리 고르기 · 옮기기 · 레벨 올리기 · 완성 */
'use strict';

const BS = 1.28; // 건물 크기 배율 (자리·모형·높이에 함께 적용)
const bR = k => (BLD[k].r || 12) * BS;
// 건물 꼭대기 높이 (세금 말풍선 자리)
const HTOP = [17, 25, 23, 28, 30, 38, 44, 40, 58, 95]; // 집 모습마다
const BTOP = { altar: 22, totem: 26, rack: 16, kiln: 16, stairs: 60, field: 9, shrine: 56, well: 20, ranch: 16, granary: 28, bakery: 34, windmill: 44, market: 18, smithy: 32, bell: 46, inn: 36, school: 32, statue: 36, observ: 38, fountain: 26, ferris: 62, castle: 66, balloon: 74, train: 28, light: 60, band: 34, rocket: 60, mini: 30,
  hotel: 58, cannery: 46, shop: 26, library: 52, cityhall: 52, power: 58, sunlamp: 104, park: 36, disco: 30, phone: 38, runway: 30, spa: 34, globe: 42, blocks: 76, calc: 40, lookout: 78, lift: 34 };
const bTop = b => (b.kind === 'house' ? HTOP[houseTier(b.lv)] : BTOP[b.kind]) * bScale(b);
const bScale = b => BS * (BLD[b.kind].fix ? 1 : b.kind === 'field' || b.kind === 'castle' ? 1 : 1 + Math.min(.18, (b.lv - 1) * .012));

function okArea(x, y, r) { for (let dy = -r; dy <= r; dy += 6) for (let dx = -r; dx <= r; dx += 6) if (!onBoard(x + dx, y + dy) || !groundOk(x + dx, y + dy)) return false; return true; }
function spotOk(kind, x, y, self) {
  const r = bR(kind);
  if (x < r + 4 || y < r + 6 || x > W.BW - r - 4 || y > W.BH - r - 2) return false;
  if (hyp(x - V.cx, y - V.cy) < r + 20 || !okArea(x, y, r * .8)) return false;
  return !allB().some(o => o !== self && !BLD[o.kind].fix && hyp(o.x - x, (o.y - y) * 1.15) < r + bR(o.kind) + 1);
}
function autoSpot(kind, self) {
  const r = bR(kind), city = ST() >= 36 && kind !== 'field', ring = city ? BLD[kind].at >= 36 ? rand(170, 320) : rand(150, 380) : 0; // 도시가 되면 둘레 빈 땅으로 넓게 퍼진다
  const far = city ? 60 : kind === 'castle' ? 90 : ['windmill', 'light', 'rocket', 'observ'].includes(kind) ? 80 : kind === 'field' || kind === 'ranch' ? 62 : 38;
  let best = null, bs = 1e9;
  for (let k = 0; k < 900; k++) {
    const d = far + r * .6 + k * .42 + rand(0, 26), a = rand(0, TAU), x = V.cx + Math.cos(a) * d, y = V.cy + Math.sin(a) * d * .8;
    if (!spotOk(kind, x, y, self)) continue;
    let near = 1e9; for (const o of allB()) if (o !== self) near = Math.min(near, hyp(o.x - x, (o.y - y) * 1.1) - r - bR(o.kind));
    const s = (city ? Math.abs(hyp(x - V.cx, (y - V.cy) * 1.15) - ring) * .8 + (nookAt(x, y, r + 8) ? 6 : 0) : d) + W.trees.filter(t => hyp(t.x - x, t.y - y) < r + 4).length * 5 + Math.max(0, (city ? 26 : 13) - near) * (city ? 5 : 7); if (s < bs) { bs = s; best = { x, y }; }
    if (best && !city && k > 160 + bs) break;
  }
  if (!best) for (let y = 20; y < W.BH - 10; y += 9) for (let x = 20; x < W.BW - 10; x += 9) if (!best && spotOk(kind, x, y, self)) best = { x, y };
  return best;
}
const canBuildMore = k => ST() >= BLD[k].at && (BLD[k].project ? !W.g.done[k] && !(W.g.proj && W.g.proj.kind === k) : ofKind(k).length < BLD[k].max(ST()));
const buildCost = k => costOf(k, newLv(k, ST()));

/* 자리 고르기 */
let placing = null; // { kind, b(옮기는 중), x, y, ok, g(미리보기) }
function askBuild(k) {
  if (!canBuildMore(k)) return;
  if (BLD[k].min >= .5 && curSite()) { toast(T2('🔨 큰 공사는 한 번에 하나만<small>소원을 들어주면 빨리 끝나요</small>', '🔨 One big project at a time<small>Wishes make it finish sooner</small>'), 2200); return; }
  const c = buildCost(k); if (W.g.coin < c) return poor(c);
  if (BLD[k].project) { W.g.coin -= c; startProject(k); SFX.buy(); closeSheet(); saveGame(); return; }
  if (BLD[k].fix) { const s = spotFix(k); W.g.coin -= c; addSite(k, s.x, s.y, newLv(k, ST())); SFX.buy(); closeSheet(); saveGame(); camTo(clamp(s.x, 0, W.BW), s.y, .6); return; } // 자리가 정해진 것
  startPlace(k);
}
function startPlace(kind, b) {
  closeSheet(); endPlace(); const s = b ? { x: b.x, y: b.y } : autoSpot(kind);
  if (!s) { toast(T2('빈 땅이 없어요<small>건물을 옮겨 보세요</small>', 'No free land<small>Try moving a building</small>'), 2200); return; }
  placing = { kind, b, x: s.x, y: s.y, ok: true, g: ghostOf(kind, b) }; world3.R.add(placing.g);
  camTween = { t: 0, from: { ...C3 }, to: { tx: s.x, ty: s.y + 10, dist: clamp(C3.dist, C3.fitD * .34, C3.fitD * .6), pitch: C3.pitch, yaw: C3.yaw }, dur: .5 };
  $('#placeH').classList.toggle('hide', allB().length > 3); $('#place').classList.remove('hide'); document.body.classList.add('placing');
  $('#placeT').textContent = b ? K2('{n} 옮기기', 'Move: {n}', { n: BLD[kind].name }) : K2('{n}{n:을/를} 어디에 세우라 할까요?', 'Where shall the {n} stand?', { n: BLD[kind].name });
}
function movePlace(x, y) { const p = placing; if (!p) return; p.x = clamp(x, 10, W.BW - 10); p.y = clamp(y, 10, W.BH - 10); p.ok = spotOk(p.kind, p.x, p.y, p.b); }
function endPlace() { if (!placing) return; placing.g.removeFromParent(); placing = null; $('#place').classList.add('hide'); document.body.classList.remove('placing'); }
function confirmPlace() {
  const p = placing; if (!p) return;
  if (!p.ok) { SFX.sad(); toast(T2('여긴 안 돼요', 'Not here'), 900); return; }
  const { kind, b, x, y } = p; endPlace(); cityDirty(); clearLand(kind, x, y);
  if (b) { b.x = x; b.y = y; b.pop = .4; SFX.thud(); burst(x, y, 14, 'dust', () => ({ vx: rand(-40, 40), vy: rand(-15, 15), vz: rand(10, 40), max: .9, s: 2.5, c: 'rgba(230,210,170,.8)' })); cityDirty(); saveGame(); return; }
  const c = buildCost(kind); if (W.g.coin < c) return poor(c);
  W.g.coin -= c; addSite(kind, x, y, newLv(kind, ST())); SFX.buy(); saveGame();
}
function clearLand(kind, x, y) {
  const r = bR(kind) + 3, hit = o => hyp(o.x - x, o.y - y) < r; let n = 0;
  W.trees = W.trees.filter(t => { if (!hit(t)) return true; n++; burst(t.x, t.y, 6, 'leaf', () => ({ z: 14, vx: rand(-25, 25), vy: rand(-15, 15), vz: rand(10, 40), g: 60, max: 1.3, c: '#58a048', s: 1.6 })); return false; });
  W.bushes = W.bushes.filter(o => !hit(o)); W.rocks = W.rocks.filter(o => !hit(o)); W.graves = W.graves.filter(o => !hit(o));
  for (const p of W.people) if (hit(p) && !p.air && !p.held) { p.air = true; p.soft = true; p.vz = 90; p.vx = rand(-60, 60); p.vy = rand(20, 60); }
}
// 겹친 건물은 가까운 빈자리로 비켜 준다 (예전 마을을 옮겨 올 때)
function untangle() { for (const b of allB().sort((a, c) => bR(a.kind) - bR(c.kind))) if (!BLD[b.kind].fix && !spotOk(b.kind, b.x, b.y, b)) { const s = autoSpot(b.kind, b); if (s) { b.x = s.x; b.y = s.y; } } for (const b of allB()) if (!BLD[b.kind].fix) clearLand(b.kind, b.x, b.y); }
function newB(kind, x, y, lv = 1, o = {}) {
  const b = Object.assign({ kind, x, y, lv, built: false, t0: 0, t1: 0, len: 0, cut: 0, pend: 0, pop: 0, hp: 1, burning: false, rot: 0, gone: false, res: null }, o);
  if (kind === 'house' && !b.roof) b.roof = pick(ROOFS);
  (kind === 'house' ? W.houses : kind === 'field' ? W.fields : W.blds).push(b); return b;
}
function addSite(kind, x, y, lv) {
  const len = buildMs(kind), b = newB(kind, x, y, lv, { t0: nowMs(), t1: nowMs() + len, len });
  if (BLD[kind].drop) { b.fall = 1; SFX.whistle(); } // 영주님이 내려 주신다: 하늘에서 쿵 (city.js)
  SFX.thud(); pillar(x, y, bR(kind), '#fff0b8', 1); W.shake = Math.max(W.shake, 3); burst(x, y, 10, 'dust', () => ({ vx: rand(-40, 40), vy: rand(-15, 15), vz: rand(10, 40), max: .9, s: 2.5, c: 'rgba(230,210,170,.8)' }));
  let n = 0; for (const p of W.people.filter(p => !p.gone && !p.inside && !p.q && p.age >= 1).sort((a, c) => hyp(a.x - x, a.y - y) - hyp(c.x - x, c.y - y))) { if (n++ > 3 || BLD[kind].fix) break; setTask(p, 'build', b); p.kneel = .9 + n * .15; if (n === 1) say(p, BLD[kind].drop ? T2('진짜 주셨다!! 고치겠습니다!', 'You really gave it to us!! We will fix it up!') : T2('여기 말씀이십니까! 짓겠습니다!', 'Here, my lord? At once!'), 2.2, true); }
  if (len > 25000) log(K2('<b>{n}</b> 공사가 시작되었다.', 'Work on the <b>{n}</b> has begun.', { n: BLD[kind].name }), 'good');
  return b;
}
// 공사장을 톡톡: 1분 안쪽 공사는 두드릴 때마다 빨라진다
function tapSite(b) {
  const left = b.t1 - nowMs(), s = toScreen(b.x, b.y, groundH(b.x, b.y) + 22); b.pop = .15; SFX.chop();
  burst(b.x, b.y, 4, 'chip', () => ({ z: 8, vx: rand(-30, 30), vy: rand(-10, 10), vz: rand(30, 70), g: 300, max: .6, c: '#d6a868', s: 1.4 }));
  if (b.len <= 130000) { const d = Math.min(left, Math.max(400, b.len * .035)); b.t1 -= d; b.t0 -= d; floatTxt(s.x, s.y, pick([T2('뚝딱!', 'Bang!'), T2('어서!', 'Hurry!'), T2('빨리!', 'Faster!')]), '#ffe07a', 15); const p = W.people.find(p => p.task && p.task.t === b); if (p && R() < .35) say(p, pick(L.hurry), 1.3, true); }
  else { floatTxt(s.x, s.y, dur(left), '#fff', 15); tip(T2('🙋 소원과 사건을 해결하면 공사가 앞당겨져요.', '🙋 Wishes and events speed up construction.'), 3000); }
}
function upgrade(b) {
  if (!b || !b.built) return false;
  if (b.lv >= lvCap(b.kind, ST())) { toast(T2('마을 단계가 올라야 더 올릴 수 있어요', 'Raise the village stage first'), 1500); return false; }
  const c = costOf(b.kind, b.lv + 1); if (W.g.coin < c) { poor(c); return false; }
  W.g.coin -= c; const t0 = houseTier(b.lv); b.lv++; b.pop = .35; SFX.buy(); econT = 0;
  const h = bTop(b);
  burst(b.x, b.y, 12, 'mote', () => ({ x: b.x + rand(-12, 12), z: rand(0, h * .6), vz: rand(25, 60), vx: rand(-20, 20), max: 1.3, c: pick(['#ffd34a', '#fff3c4']), s: 1.8 }));
  part('ring', b.x, b.y, { max: .6, s: bR(b.kind) * 1.8, c: 'rgba(255,220,110,.9)', grow: true });
  for (const p of W.people) if (!p.gone && !p.inside && hyp(p.x - b.x, p.y - b.y) < 60) p.cheer = 1.6;
const t1 = houseTier(b.lv);
  if (b.kind === 'house' && t1 !== t0) { // 하룻밤 새가 아니라 눈앞에서 바뀐다
    pillar(b.x, b.y, 17, '#ffe9a0', 1.4); W.lightFx = { x: b.x, y: b.y, r: 90, t: .8 }; SFX.bless(); bow(b.x, b.y, 80, 1.6, L.wow, .7);
    log(K2('손길이 닿자 <b>{a}</b>{a:이/가} <b>{b}</b>{b:이/가} 되었다.', 'At your touch, a <b>{a}</b> became a <b>{b}</b>.', { a: HOUSES[t0][1], b: HOUSES[t1][1] }), 'good', 'tier' + t1, 600); if (t1 === 5) discover('floor2');
  }
  return true;
}
const lowest = k => ofKind(k).filter(b => b.built && b.lv < lvCap(k, ST())).sort((a, b) => a.lv - b.lv)[0];
function poor(c) {
  const need = c - W.g.coin, t = need / I() * 60000; SFX.sad();
  toast(K2('🪙 {n} 모자라요<small>{t} 정도 걷으면 돼요. 소원을 들어주면 더 빨라요</small>', '🪙 {n} short<small>About {t} of taxes. Wishes are faster</small>', { n: fmt(need), t: dur(t) }), 2200);
  const e = $('#coinPill'); e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash');
}
const DONE = {
  well: '마을 한가운데 <b>우물</b>을 팠다. 물맛이 달다.', bell: '<b>종탑</b>을 세웠다. 아침마다 종이 울린다.', market: '<b>장터</b>가 섰다. 탁자 끝까지 소문이 날 것이다.', castle: '탁자 위에 <b>성</b>이 섰다!',
  statue: '사람들이 돌로 <b>영주님 동상</b>을 세웠다. 어딘가 닮았다.', shrine: '사람들이 <b>영주님 깃발</b>을 세웠다!',
};
function completeSite(b, quiet) {
  const fix = b.fix; b.built = true; b.fix = false; b.hp = 1; b.burning = false; b.pend = 0; b.pop = .5; econT = 0;
  for (const p of W.people) if (p.task && p.task.t === b) releaseTask(p);
  if (b.kind === 'shrine') discover('shrine'); if (b.kind === 'well') discover('well'); if (b.kind === 'granary') discover('storage');
  if (quiet) return;
  burst(b.x, b.y, 14, 'dust', () => ({ vx: rand(-40, 40), vy: rand(-15, 15), vz: rand(10, 40), max: .9, s: 2.5, c: 'rgba(230,210,170,.8)' }));
  if (fix) { log(K2('부서진 <b>{n}</b>{n:을/를} 다시 고쳤다.', 'The <b>{n}</b> has been repaired.', { n: BLD[b.kind].name }), 'good', 'fix', 5); SFX.pop(); return; }
  thank(b); cityDirty();
  if (b.kind === 'house') { const n = W.houses.filter(h => h.built).length; W.st.houses++; log(n === 1 ? '마을에 첫 번째 집이 지어졌다.' : K('{n}번째 집이 지어졌다.', { n }), 'good', null, 0, n > 1); SFX.chime(); celebrate(b, L.cheer, 90); if (n === 1) toast(T2('🏠 첫 집이 생겼다<small>살 자리가 늘었고, 이제 세금이 쌓여요</small>', '🏠 The first house<small>Room for more people, and taxes start to pile up</small>'), 3000); return; }
  if (b.kind === 'field') { log('밭을 일구었다.', 'good', null, 0, true); SFX.chime(); if (W.fields.length === 1) toast(T2('🌾 첫 밭이 생겼다<small>이제 굶지 않아요. 밭에서도 세금이 쌓여요</small>', '🌾 The first field<small>No more hunger. Fields pay taxes, too</small>'), 3000); return; }
  log(DONE[b.kind] || K2('<b>{n}</b>{n:이/가} 완성되었다!', 'The <b>{n}</b> is finished!', { n: BLD[b.kind].name }), 'gold', null, 0, true); // 아래 알림이 같은 말을 한다
  SFX.fanfare(); celebrate(b); fireworks(2); if (b.kind === 'bell') setTimeout(() => SFX.bell(), 500);
  toast(K2('{i} <b>{n}</b> 완성<small>{e}</small>', '{i} <b>{n}</b> is done<small>{e}</small>', { i: BLD[b.kind].ico, n: b.kind === 'mini' ? T2('작은 탁자', 'The Small Table') : BLD[b.kind].name, e: b.kind === 'mini' ? T2('가까이 들여다보세요', 'Look closer') : BLD[b.kind].eff }), 3000);
  saveGame();
}
// 부서짐: 레벨은 남고, 사람들이 다시 고친다
function wreck(b, cause) {
  if (b.fix) return; if (!b.built) { b.t1 += Math.min(20000, b.len * .2); return; }
  b.built = false; b.fix = true; b.burning = false; b.pend = 0; b.t0 = nowMs(); b.len = 40000; b.t1 = b.t0 + b.len; b.cut = 0;
  for (const p of W.people) if (p.inside && p.home === b) { p.inside = false; p.x = b.x; p.y = b.y + 6; p.air = true; p.soft = true; p.vz = 160; p.vx = rand(-80, 80); p.vy = rand(20, 80); say(p, T2('내 집!!', 'My house!!'), 2, true); }
  log(b.kind === 'house' ? (cause === 'meteor' ? '집 한 채가 운석에 부서졌다.' : '집 한 채가 불타 무너졌다.') : K('<b>{n}</b>{n:이/가} 운석에 무너졌다.', { n: BLD[b.kind].name }), 'big', 'wreck', 2); mood(-3);
  burst(b.x, b.y, 14, 'smoke', () => ({ z: rand(0, 10), vz: rand(10, 25), vx: rand(-10, 10), max: rand(1.5, 3), s: rand(3, 5), c: '#555' }));
}
function celebrate(s, lines = L.cheer, range = 0) {
  for (const p of W.people) if (!p.gone && !p.falling && !p.held && !p.inside && (!range || hyp(p.x - s.x, p.y - s.y) < range)) { p.cheer = rand(3, 5); p.love = Math.min(1, p.love + .1); if (R() < .4) say(p, pick(lines), 2.4); }
  burst(s.x, s.y, 14, 'heart', () => ({ z: rand(10, 30), vz: rand(15, 35), vx: rand(-14, 14), max: 1.6, s: 2.2, c: '#ff6b8a' }));
}
function fireworks(n) {
  for (let i = 0; i < n; i++) setTimeout(() => {
    if (!W) return; const x = clamp(V.cx + rand(-150, 150), 20, W.BW - 20), y = clamp(V.cy + rand(-90, 60), 20, W.BH - 20), z = rand(90, 150), c = pick(['#ffd34a', '#ff6b5a', '#7cd0ff', '#b6f08a', '#ff9ad0']);
    SFX.firework(); setTimeout(() => burst(x, y, 46, 'star', () => { const a = rand(0, TAU), e = Math.acos(rand(-1, 1)), v = rand(50, 95); return { z, vx: Math.cos(a) * Math.sin(e) * v, vy: Math.sin(a) * Math.sin(e) * v, vz: Math.cos(e) * v, g: 60, max: rand(.8, 1.5), c: R() < .25 ? '#fff' : c, s: 1.9 }; }), 550);
  }, i * 420 + rand(0, 160));
}
