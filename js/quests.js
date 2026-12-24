/* 탁자위의 마을 — 소원: 사람들이 영주님께 부탁하는 짧은 일.
   부르지 않는다: 머리 위에 작은 표시만 뜨고, 영주가 눌러야(q.seen) 무슨 소원인지 나온다. 못 본 채 지나가도 아무 일 없다 */
'use strict';

const NOTHIEF = p => !p.gone && !p.held && !p.air && !p.falling && !p.q && !p.thief && p.age >= 1;
function qPick() { const l = W.people.filter(NOTHIEF); if (!l.length) return null; const p = pick(l); if (p.inside) { p.inside = false; if (p.home) { p.x = p.home.x; p.y = p.home.y + 12; } } return onBoard(p.x, p.y, 6) ? p : null; }
function farSpot(cx, cy, r0, r1, m = 24) { for (let k = 0; k < 60; k++) { const a = rand(0, TAU), r = rand(r0, r1), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .8; if (onBoard(x, y, m) && groundOk(x, y) && !allB().some(b => hyp(b.x - x, b.y - y) < bR(b.kind) + 4)) return { x, y }; } return null; }

/* at: 나오는 단계, make(q): 준비 (안 되면 false). q.ring: 바닥 고리, q.mark: 머리 위 표시할 것 */
const QT = {
  sheep: { at: 3, ico: '🐑', t: 80, make(q) {
    const p = qPick(), s = farSpot(V.cx, V.cy, 130, 300); if (!p || !s) return false;
    const a = newAnimal('sheep', s.x, s.y); a.q = q; W.animals.push(a); q.p = p; q.e = a; q.ring = p; q.r = 48;
    q.txt = K2('길 잃은 양을 {n}에게', 'Bring the lost sheep to {n}', { n: p.name }); q.say = T2('제 양 못 보셨어요?', 'Have you seen my sheep?'); } },
  fly: { at: 3, ico: '🪽', t: 70, make(q) {
    const p = qPick(); if (!p) return false; q.p = p; q.e = p;
    q.txt = K2('{n}{n:을/를} 멀리 던져 주기', 'Throw {n} far', { n: p.name }); q.say = T2('저 좀 멀리 던져 주세요!', 'Throw me far, please!'); } },
  rain: { at: 3, ico: '🌧️', t: 80, make(q) {
    const f = W.fields.filter(f => f.built); if (!f.length || !qPick()) return false; const o = pick(f); q.ring = o; q.r = 24; q.need = 2.2; q.mark = o;
    q.txt = T2('목마른 밭에 비 내리기', 'Rain on the thirsty field'); } },
  ride: { at: 5, ico: '🧳', t: 80, make(q) {
    const p = qPick(), s = p && farSpot(p.x, p.y, 110, 260); if (!s) return false; q.p = p; q.e = p; q.ring = s; q.r = 40;
    q.txt = K2('{n}{n:을/를} 깃발까지 데려다주기', 'Carry {n} to the flag', { n: p.name }); q.say = T2('저기까지 태워 주세요', 'A lift to over there, please'); q.flag = true; } },
  trees: { at: 5, ico: '🌱', t: 90, make(q) { if (W.trees.length > W.n * .17) return false; q.need = 6; q.txt = T2('나무 여섯 그루 심기', 'Plant six trees'); } },
  hide: { at: 7, ico: '🙈', t: 75, make(q) {
    const p = qPick(), t = W.trees.filter(t => t.growth > .75 && hyp(t.x - V.cx, t.y - V.cy) > 90 && t.y > 14 && onBoard(t.x, t.y, 12)); if (!p || !t.length) return false;
    const o = pick(t); releaseTask(p); p.x = o.x + pick([-5, 5]); p.y = o.y - 5; q.p = p; q.e = p; q.secret = true; q.hint = 7;
    q.txt = K2('숨바꼭질: {n} 찾기', 'Hide and seek: find {n}', { n: p.name }); } },
  love: { at: 7, ico: '💘', t: 80, make(q) {
    const p = qPick(); if (!p) return false; p.q = q; const b = W.people.filter(o => o !== p && NOTHIEF(o) && !o.inside && hyp(o.x - p.x, o.y - p.y) > 60); p.q = null; if (!b.length) return false;
    const o = pick(b); q.p = p; q.e = p; q.p2 = o; o.q = q; q.ring = o; q.r = 42;
    q.txt = K2('{n}{n:을/를} {m} 옆에 놓아 주기', 'Set {n} down next to {m}', { n: p.name, m: o.name }); q.say = T2('말을 못 걸겠어요…', "I can't work up the nerve…"); } },
  rock: { at: 9, ico: '🪨', t: 60, make(q) {
    const s = farSpot(V.cx, V.cy, 60, 150); if (!s) return false; const r = newRock(s.x, s.y); r.s = 12; r.res = q; W.rocks.push(r); q.rock = r; q.need = 8; q.mark = r; q.tap = r;
    q.txt = T2('길 막은 바위 톡톡 부수기', 'Tap the boulder to pieces'); } },
  judge: { at: 8, ico: '👨‍⚖️', t: 80, make(q) { // 용의자 셋 중 말실수하는 사람을 집어 올린다
    const l = W.people.filter(NOTHIEF).sort(() => R() - .5).slice(0, 3); if (l.length < 3) return false; const c = JUDGE[(R() * JUDGE.length) | 0];
    const s = farSpot(V.cx, V.cy, 34, 80) || { x: V.cx, y: V.cy + 34 }; l.forEach((p, k) => { releaseTask(p); p.inside = false; p.carry = null; p.x = s.x + (k - 1) * 22; p.y = s.y; p.q = q; });
    q.sus = l; q.bad = pick(l); q.c = c; q.turn = 0; q.sayT = 1; q.mark = s; q.txt = K2('재판: {t} 범인 집어 올리기', 'Trial: pick up whoever {t}', { t: c.t }); } },
  thief: { at: 10, ico: '🥷', t: 32, make(q) {
    const s = farSpot(V.cx, V.cy, 40, 90) || { x: V.cx, y: V.cy + 30 }, p = newPerson(s.x, s.y, false); p.thief = true; p.tunic = '#26222a'; p.hair = '#26222a'; p.name = T2('도둑', 'Thief');
    W.people.push(p); q.p = p; q.e = p; q.run = null; q.legs = 5; q.txt = T2('도둑 집어 올리기', 'Grab the thief'); say(p, T2('히히', 'Hehe'), 2, true); } },
  bless: { at: 12, ico: '🤒', t: 80, make(q) { const p = qPick(); if (!p) return false; q.p = p; q.ring = p; q.r = 20; p.sick = true; q.txt = K2('아픈 {n} 낫게 해 주기', 'Heal poor sick {n}', { n: p.name }); q.say = T2('으슬으슬해요…', 'I feel shivery…'); } },
  fish: { at: 12, ico: '🎣', t: 60, make(q) {
    const l = []; for (let i = 0; i < W.n; i++) if (W.type[i] === 2) { const x = i % W.GW, y = (i / W.GW) | 0; if (x > 1 && y > 1 && x < W.GW - 2 && y < W.GH - 2) l.push([x, y]); } if (!l.length) return false;
    const [x, y] = pick(l); q.tap = q.mark = { x: (x + .5) * TS, y: (y + .5) * TS }; q.need = 2; q.bite = 0; q.wait = rand(2, 4); q.txt = T2('찌가 쑥 들어갈 때 톡!', 'Tap when the bobber dips!'); } },
  dark: { at: 13, ico: '🌗', t: 90, make(q) {
    const n = isNight(), p = qPick(); if (!p || (!n && phase() > .5) || (n && (phase() < .1 || phase() > .9))) return false; q.p = p;
    q.txt = n ? T2('해를 밀어 아침으로', 'Push the sun to morning') : T2('해를 밀어 밤으로', 'Push the sun to night'); q.say = n ? T2('무서워요. 아침이면 좋겠어요', "I'm scared. I wish it were morning") : T2('별이 보고 싶어요', 'I want to see the stars'); q.thx = n ? T2('아침이다!', 'Morning!') : T2('별이다…', 'Stars…'); } },
  gather: { at: 14, ico: '📣', t: 80, make(q) {
    const s = farSpot(V.cx, V.cy, 60, 150); if (!s || popNow() < 8) return false; q.ring = s; q.r = 40; q.need = 6; q.flag = true; q.mark = { x: s.x, y: s.y - 1 }; q.txt = T2('깃발 자리를 눌러 여섯 명 부르기', 'Summon six people to the flag'); } },
  lazy: { at: 18, ico: '😴', t: 80, make(q) {
    const p = qPick(); if (!p) return false; q.p = p; q.ring = p; q.r = 60; q.txt = K2('게으른 {n} 옆에 번개 치기 (맞히지는 말고)', 'Strike near lazy {n} (not on them)', { n: p.name }); q.say = T2('5분만 더…', 'Five more minutes…'); q.thx = T2('일어났습니다!!', "I'm up!!"); } },
  smash: { at: 22, ico: '☄️', t: 90, make(q) {
    const s = farSpot(V.cx, V.cy, 170, 330, 50); if (!s || allB().some(b => hyp(b.x - s.x, b.y - s.y) < 44 + bR(b.kind))) return false; const r = newRock(s.x, s.y); r.s = 22; r.res = q; W.rocks.push(r); q.rock = r; q.mark = r; q.ring = r; q.r = 40; q.txt = T2('못생긴 바위에 운석 떨어뜨리기', 'Drop a meteor on the ugly rock'); } },
  toss: { at: 23, ico: '🎯', t: 80, make(q) {
    const p = qPick(), s = p && farSpot(p.x, p.y, 120, 260, 44); if (!s) return false; q.p = p; q.e = p; q.ring = s; q.r = 42; q.txt = K2('{n}{n:을/를} 과녁에 던져 넣기', 'Throw {n} onto the target', { n: p.name }); q.say = T2('저 과녁이요! 던져 주세요!', 'The target! Throw me!'); } },
  // 36단계부터
  kite: { at: 37, ico: '🪁', t: 80, make(q) { const p = qPick(); if (!p) return false; q.p = p; q.ring = p; q.r = 22; q.txt = K2('{n}의 연에 바람 불어 주기', "Blow wind into {n}'s kite", { n: p.name }); q.say = T2('바람이 하나도 없어요', 'There is no wind at all'); q.thx = T2('떴다!!', "It's flying!!"); } },
  photo: { at: 40, ico: '📸', t: 80, make(q) {
    const s = farSpot(V.cx, V.cy, 60, 170); if (!s || popNow() < 12) return false; q.ring = s; q.r = 44; q.need = 8; q.flag = true; q.mark = { x: s.x, y: s.y - 1 }; q.txt = T2('단체 사진: 깃발에 여덟 명 모으기', 'Group photo: gather eight at the flag');
    q.fin = () => { setTimeout(() => { W.flash = 1; SFX.stone(); }, 700); for (const p of W.people) if (free(p) && hyp(p.x - s.x, p.y - s.y) < 60) { p.kneel = 0; p.cheer = 2.6; if (R() < .4) say(p, pick([T2('김치!', 'Cheese!'), T2('눈 감았어요', 'I blinked'), T2('저 나왔어요?', 'Am I in it?')]), 2, true); } }; } },
  blackout: { at: 42, ico: '🔦', t: 70, make(q) { const b = W.blds.find(b => b.kind === 'power' && b.built); if (!b) return false; q.tap = b; q.mark = b; q.need = 5; q.hitR = 1; q.txt = T2('정전! 건전지 톡톡 두드리기', 'Blackout! Tap the batteries'); for (const p of W.people) if (free(p) && R() < .2) say(p, pick([T2('누가 불 껐어?', 'Who turned it off?'), T2('앞이 안 보여!', "I can't see!")]), 2, true); q.fin = () => { W.flash = .4; SFX.chime(); }; } },
  paper: { at: 45, ico: '📄', t: 80, make(q) { const p = qPick(); if (!p) return false; q.p = p; q.ring = p; q.r = 22; q.txt = K2('{n}의 서류에 도장 찍기', "Stamp {n}'s papers", { n: p.name }); q.say = pick([T2('도장만 받으면 됩니다', 'I just need one stamp'), T2('세 번째 줄 서는 중이에요', 'This is my third line')]); q.thx = T2('드디어!', 'At last!'); } },
  tourist: { at: 46, ico: '🧳', t: 80, make(q) {
    const h = W.blds.find(b => b.kind === 'hotel' && b.built), p = qPick(); if (!h || !p || hyp(p.x - h.x, p.y - h.y) < 110) return false; q.p = p; q.e = p; q.ring = { x: h.x, y: Math.min(W.BH - 14, h.y + bR('hotel') + 14) }; q.r = 40; q.flag = true;
    q.txt = T2('길 잃은 손님을 우유갑 호텔로', 'Take the lost visitor to the milk hotel'); q.say = T2('창틀에서 왔는데 여기가 어디죠?', 'I am from the windowsill. Where am I?'); q.thx = T2('우유 냄새! 맞게 왔네요', 'That milk smell! This is it'); } },
  wolf: { at: 16, ico: '🐺', t: 75, make(q) {
    const left = R() < .5, a = newAnimal('wolf', left ? 14 : W.BW - 14, clamp(V.cy + rand(-90, 90), 20, W.BH - 20)); a.q = q; W.animals.push(a); q.e = a; SFX.howl(); q.txt = T2('늑대 던져 버리기', 'Throw the wolf away'); } },
};
const JUDGE = [
  { t: T2('고구마를 훔쳐 먹은', 'stole the potato'), no: [T2('저는 아닙니다', 'Not me'), T2('자고 있었어요', 'I was asleep'), T2('배도 안 고팠는걸요', "I wasn't even hungry")], yes: [T2('안 먹었어요. 달던데요', "Didn't eat it. It was sweet"), T2('두 개밖에 안 먹… 아니', 'I only had two— I mean')] },
  { t: T2('영주님 흉을 본', 'spoke ill of you'), no: [T2('영주님 최고십니다', 'You are the best'), T2('그런 말을 누가…', 'Who would say that…'), T2('저는 못 들었어요', 'I heard nothing')], yes: [T2('손이 크다고만 했어요', 'I only said your hands are big'), T2('작게 말했는데 들렸어요?', 'I whispered. You heard?')] },
  { t: T2('양을 파랗게 칠한', 'painted the sheep blue'), no: [T2('붓도 없어요', "I don't own a brush"), T2('양이 원했나 보죠', 'Maybe the sheep wanted it'), T2('예쁘긴 하네요', 'It does look nice')], yes: [T2('파란색은 다 떨어졌… 읍', "I'm out of blue— oops"), T2('원래는 빨강으로 하려고', 'I was going to use red')] },
  { t: T2('모닥불을 꺼뜨린', 'put out the campfire'), no: [T2('어제는 비가 왔잖아요', 'It rained yesterday'), T2('전 집에 있었어요', 'I was home'), T2('어쩐지 춥더라', 'No wonder it was cold')], yes: [T2('국을 쏟… 아니, 몰라요', 'I spilled the so— I mean, no idea'), T2('금방 다시 붙을 줄 알았죠', 'I thought it would light again')] },
];
let questT = 3;
function updQuests(dt) {
  const st = ST(), max = st < 3 ? 0 : st < 8 ? 1 : 2;
  questT -= dt * paceMul();
  if (questT <= 0 && W.quests.length < max) { questT = rand(35, 60); spawnQuest(); }
  for (const q of W.quests.slice()) {
    q.t -= dt;
    if (q.sus) { if (q.sus.some(p => p.gone)) { dropQuest(q); continue; } q.sayT -= dt; if (q.sayT <= 0) { q.sayT = q.seen ? 2.3 : rand(16, 26); const p = q.sus[q.turn++ % 3]; say(p, pick(p === q.bad ? q.c.yes : q.c.no), 2.2, !!q.seen); } }
    if (q.p && q.p.gone && !q.done) { dropQuest(q); continue; }
    if (q.type === 'wolf' && q.e.gone) { q.e.life <= 0 ? failQuest(q) : finishQuest(q); continue; }
    if (q.type === 'sheep' && q.e.gone) { failQuest(q); continue; }
    if (q.type === 'fish') {
      if (q.bite > 0) { q.bite -= dt; if (q.bite <= 0) q.wait = rand(1.5, 3.5); } else { q.wait -= dt; if (q.wait <= 0) { q.bite = 1.15; if (q.seen) SFX.splash(); part('ring', q.tap.x, q.tap.y, { max: .6, s: 9, c: 'rgba(255,255,255,.9)', grow: true }); } }
    }
    if (q.hint !== undefined) { q.hint -= dt; if (q.hint <= 0) { q.hint = q.seen ? rand(5, 8) : rand(14, 22); say(q.p, pick([T2('킥킥', 'Hehe'), T2('쉿…', 'Shh…'), T2('못 찾겠지', "Can't find me")]), 1.6, true); } }
    if (q.t <= 0) failQuest(q);
  }
}
let lastQ = '';
function spawnQuest(type) {
  const on = new Set(W.quests.map(q => q.type)), pool = type ? [type] : Object.keys(QT).filter(k => ST() >= QT[k].at && !on.has(k) && k !== lastQ && !(k === 'wolf' && isNight()));
  // 막 열린 종류는 먼저 보여 준다
  const fresh = pool.filter(k => QT[k].at === ST() && !(W.st.q || {})[k]);
  for (let n = 0; n < 6 && pool.length; n++) {
    const k = fresh.length && n < 2 ? (ST() === 3 && fresh.includes('rain') ? 'rain' : pick(fresh)) : pick(pool), tm = QT[k].t * (['thief', 'wolf', 'dark', 'blackout'].includes(k) ? 1 : 3), q = { type: k, ico: QT[k].ico, t: tm, max: tm, prog: 0, need: 1, r: 30, born: T };
    if (QT[k].make(q) === false) { pool.splice(pool.indexOf(k), 1); continue; }
    if (q.p) { releaseTask(q.p); q.p.carry = null; q.p.q = q; if (q.say) say(q.p, q.say, 4); }
    (W.st.q = W.st.q || {})[k] = 1; lastQ = k; W.quests.push(q); updQuestUI(); return q;
  }
}
// 표시가 뜨는 곳: 눌러 보기 전에는 소원을 비는 사람, 눌러 본 뒤에는 옮길 것(양)
const qPos = q => q.mark || (q.secret ? null : !q.seen && q.p && !q.p.gone ? q.p : q.e || q.p);
function clearQ(q) {
  W.quests = W.quests.filter(o => o !== q); q.done = true;
  for (const p of [q.p, q.p2, q.e, ...(q.sus || [])]) if (p) { p.q = null; p.sick = false; }
  if (q.rock) W.rocks = W.rocks.filter(r => r !== q.rock);
  if (q.type === 'thief' && !q.p.held) q.p.gone = true;
  updQuestUI();
}
const dropQuest = q => { if (!q.done) clearQ(q); };
function failQuest(q) {
  if (q.done) return;
  if (q.type === 'thief') log(T2('도둑이 탁자 끝으로 사라졌다. 양말 한 짝도 사라졌다.', 'The thief vanished over the edge. So did one sock.'), '', 'thief', 5);
  clearQ(q); questT = Math.max(questT, 30);
}
function finishQuest(q, at) {
  if (q.done) return; const g = W.g, o = at || qPos(q) || q.p || { x: V.cx, y: V.cy }, s = toScreen(o.x, o.y, 26);
  const min = RW.req * (hasBld('inn') ? 1.25 : 1) * (hasBld('library') ? 1.25 : 1) * (hasLaw('photo') ? 1.3 : 1) * (setDone('desk') ? 1.3 : 1) * (hasLaw('hat') ? 1.2 : 1) * (q.half ? .4 : 1);
  const sx = clamp(s.x, 40, VW - 40), sy = clamp(s.y, 90, VH - 120), p = q.p, thief = p && p.thief;
  clearQ(q); if (q.fin) q.fin(); if (q.auto && q.auto === tool) selectTool('hand', true); reward(min, sx, sy, 9); count('req'); g.tot.req++; mood(1.5); SFX.jackpot(); W.faith = Math.min(maxFaith(), W.faith + 12);
  const c = speed(CUT.req); if (c > 20000) floatTxt(sx, sy + 18, '🔨 -' + dur(c), '#bfe6f5', 14);
  burst(o.x, o.y, 12, 'heart', () => ({ z: rand(8, 24), vz: rand(20, 40), vx: rand(-18, 18), max: 1.5, s: 2.2, c: '#ff6b8a' }));
  if (p && !thief) { p.love = Math.min(1, p.love + .4); p.cheer = 2.5; say(p, q.thx || pick(L.thanks), 2.4, true); }
  if (ST() >= 5 && R() < .025) setTimeout(() => gainRelic(), 700);
  questT = Math.max(questT, 20); // 하나 들어주면 숨 돌릴 틈
}

/* 소원을 비는 사람의 움직임. true면 평소 행동을 건너뛴다 */
function qPerson(p, dt) {
  const q = p.q; p.inside = false;
  if (p.thief) {
    if (!q.run || moveTo(p, q.run.x, q.run.y, 34, dt)) {
      if (q.legs-- <= 0) { const l = p.x < W.BW / 2; q.run = { x: l ? -W.M - 20 : W.BW + W.M + 20, y: p.y }; }
      else q.run = randGround(clamp(p.x + rand(-120, 120), 20, W.BW - 20), clamp(p.y + rand(-80, 80), 20, W.BH - 20), 40);
      if (R() < .5) say(p, pick([T2('못 잡겠지!', "Can't catch me!"), T2('히히', 'Hehe'), T2('세금은 내가 낸다!', 'Tax this!')]), 1.4);
    }
    if (!onTable(p.x, p.y)) { failQuest(q); p.gone = true; }
    return true;
  }
  p.moving = false;
  if (!onBoard(p.x, p.y)) { moveTo(p, clamp(p.x, 14, W.BW - 14), clamp(p.y, 14, W.BH - 14), 26, dt); return true; }
  if (!q.secret) { p.lazy = q.type === 'lazy'; if (p.lazy) p.task = { type: 'sleep', ph: 0 }; const hop = ['fly', 'toss', 'ride'].includes(q.type); p.praying = !p.sick && !hop && !p.lazy; if (hop) p.cheer = Math.max(p.cheer, (T % 3) < .9 ? .1 : 0); if (p.praying && R() < dt * .5) part('mote', p.x, p.y, { z: 12, vz: 34, max: 1.8, c: '#ffd34a', s: 1.5 }); if (q.say && R() < dt * (q.seen ? .12 : .03)) say(p, q.say, 2.6); }
  return true;
}
function qGrab(e) {
  const q = e.q;
  if (q.type === 'thief') { W.st.throws++; finishQuest(q, e); discover('thief'); say(e, T2('으악, 들켰다!', 'Busted!'), 2, true); e.expel = true; }
  else if (q.type === 'judge') {
    q.p = e; if (e === q.bad) { discover('judge'); q.thx = pick([T2('어떻게 아셨어요?!', 'How did you know?!'), T2('다 보고 계셨군요…', 'You were watching…')]); }
    else { q.half = true; q.thx = T2('영주님이 그러시다면… 제가 한 겁니다', 'If you say so, my lord… it was me'); say(q.bad, T2('휴', 'Phew'), 2.4, true); }
    finishQuest(q, e);
  }
  else if (q.type === 'hide') { q.thx = T2('어떻게 알았어요?!', 'How did you know?!'); finishQuest(q, e); }
}
// 던지거나 내려놓은 것이 땅에 닿을 때 (공통 착지보다 먼저 불린다). true면 거기서 끝
function qLand(e, where) {
  const q = e.q, back = (x, y) => { e.air = false; e.falling = false; e.x = x; e.y = y; e.z = 120; e.vx = e.vy = e.vz = 0; e.air = true; e.soft = true; };
  if (e.kind === 'wolf') { if (where !== 'land') { finishQuest(q, { x: clamp(e.x, 20, W.BW - 20), y: clamp(e.y, 20, W.BH - 20) }); if (where === 'off') { e.air = false; e.falling = true; e.fallT = 0; SFX.fall(); } else { e.gone = true; discover('coffee'); } return true; } return false; }
  if (where !== 'land') {
    if (e.kind === 'sheep') return false;
    if (q.type === 'fly') { q.thx = where === 'mug' ? T2('커피 맛이에요!!', 'It tastes like coffee!!') : T2('세상 끝을 봤어요!!', 'I saw the end of the world!!'); back(V.cx + rand(-30, 30), V.cy + 24); if (where === 'mug') SFX.splash(); finishQuest(q, e); return true; }
    back(V.cx + rand(-30, 30), V.cy + 24); say(e, T2('거기 말고요!', 'Not there!'), 2, true); return true;
  }
  if (q.type === 'fly') {
    const d = e.x0 === undefined ? 0 : hyp(e.x - e.x0, e.y - e.y0);
    if (d > 110) { q.thx = pick([T2('한 번 더요!!', 'Again!!'), T2('날았다!!', 'I flew!!')]); e.safe = true; setTimeout(() => { e.safe = false; }, 1500); finishQuest(q, e); e.vx *= .3; e.vy *= .3; e.vz = 0; e.soft = true; }
    else { e.soft = true; if (hyp(e.vx, e.vy) > 20 || d > 10) say(e, T2('더 멀리요! 휙!', 'Farther! Flick!'), 2, true); }
  } else if (q.ring && e === q.e) {
    if (q.type === 'toss' && hyp(e.x - q.ring.x, e.y - q.ring.y) < q.r && hyp(e.x - e.x0, e.y - e.y0) < 45) { e.soft = true; say(e, T2('내려놓지 말고, 던져 주세요!', "Don't place me. Throw me!"), 2.4, true); }
    else if (hyp(e.x - q.ring.x, e.y - q.ring.y) < q.r) {
      if (q.type === 'toss') { q.thx = T2('명중!!', 'Bullseye!!'); fireworks(1); }
      e.soft = true;
      if (q.type === 'love') { discover('wedding'); q.thx = T2('저, 저기… 안녕하세요', 'H-hi there…'); say(q.p2, T2('어머', 'Oh my'), 2.4, true); burst(e.x, e.y, 20, 'heart', () => ({ z: 14, vz: rand(20, 50), vx: rand(-25, 25), max: 1.8, s: 2.4, c: '#ff6b8a' })); }
      if (q.type === 'sheep' && q.p) q.thx = T2('찾았다, 내 양!', 'My sheep!');
      finishQuest(q, e);
    } else e.soft = true;
  }
  return false;
}
function qTool(id, x, y, dt) {
  for (const q of W.quests.slice()) {
    if (id === 'rain' && q.type === 'rain' && hyp(q.ring.x - x, q.ring.y - y) < 4) { q.prog += dt; if (q.prog >= q.need) finishQuest(q); }
    else if (id === 'seed' && q.type === 'trees') { q.prog++; updQuestUI(); if (q.prog >= q.need) finishQuest(q, { x, y }); }
    else if (id === 'sun' && q.type === 'dark') finishQuest(q);
    else if (id === 'meteor' && q.type === 'smash' && hyp(q.mark.x - x, q.mark.y - y) < 60) finishQuest(q, { x, y });
    else if (id === 'bolt' && q.type === 'lazy' && !q.p.gone && hyp(q.p.x - x, q.p.y - y) < q.r) { q.p.kneel = 0; q.p.air = true; q.p.soft = true; q.p.vz = 120; q.p.vx = q.p.vy = 0; q.p.lazy = false; q.p.task = null; finishQuest(q); }
    else if (id === 'blow' && q.type === 'kite' && hyp(q.p.x - x, q.p.y - y) < 150) finishQuest(q);
    else if (id === 'stamp' && q.type === 'paper' && hyp(q.p.x - x, q.p.y - y) < 90) finishQuest(q);
    else if (id === 'bless' && q.type === 'bless' && hyp(q.p.x - x, q.p.y - y) < 66) { q.thx = T2('다 나았어요!', "I'm all better!"); finishQuest(q); }
  }
}
// 콕 두드려서 하는 소원 (바위, 낚시)
function tapQuest(sx, sy) {
  for (const q of W.quests) if (q.tap) {
    const s = toScreen(q.tap.x, q.tap.y, groundH(q.tap.x, q.tap.y) + (q.type === 'blackout' ? 26 : 6)); if (hyp(s.x - sx, s.y - sy) > (q.type === 'blackout' ? 60 : 40)) continue;
    if (q.type === 'blackout') { q.prog++; q.tap.pop = .3; SFX.slap(); burst(q.tap.x, q.tap.y, 8, 'spark', () => ({ z: rand(20, 50), vx: rand(-60, 60), vy: rand(-30, 30), vz: rand(20, 90), g: 300, max: .5, c: '#ffe07a', s: 1.6 })); floatTxt(s.x, s.y - 20, pick([T2('탁!', 'Thump!'), T2('퍽!', 'Bang!'), '⚡']), '#fff', 20); if (q.prog >= q.need) finishQuest(q); else updQuestUI(); }
    else if (q.type === 'rock') {
      q.prog++; q.rock.s = 12 - q.prog * .8; SFX.stone(); W.shake = Math.max(W.shake, 2);
      burst(q.tap.x, q.tap.y, 8, 'chip', () => ({ z: 6, vx: rand(-50, 50), vy: rand(-25, 25), vz: rand(40, 100), g: 300, max: .7, c: '#b8b4ac', s: 1.8 })); floatTxt(s.x, s.y - 16, `${q.prog}/${q.need}`, '#fff', 15);
      if (q.prog >= q.need) { SFX.thud(); finishQuest(q); } else updQuestUI();
    } else if (q.bite > 0) {
      q.prog++; q.bite = 0; q.wait = rand(1.5, 3); SFX.splash(); discover('fish');
      burst(q.tap.x, q.tap.y, 14, 'drop', () => ({ vx: rand(-30, 30), vy: rand(-20, 20), vz: rand(40, 110), g: 400, max: .7, c: '#bfe6f5' })); floatTxt(s.x, s.y - 20, pick(['🐟', '🐠', '👢', '🥄', '🐡']), '#fff', 28);
      if (q.prog >= q.need) finishQuest(q); else updQuestUI();
    } else { floatTxt(s.x, s.y - 16, T2('아직!', 'Not yet!'), '#fff', 15); q.wait = Math.max(q.wait, 1); SFX.tick(); }
    return true;
  }
  return false;
}
function focusQuest(q, stay) {
<<<<<<< HEAD
  const o = qPos(q) || q.p2; q.seen = true; if (q.max > 120) q.t = Math.max(q.t, 120); updQuestUI(); tip(QHOW[q.type], 5500); if (q.secret) { selectTool('hand', true); if (!stay) camHome(); return; }
  const need = { rain: 'rain', trees: 'seed', bless: 'bless', dark: 'sun', lazy: 'bolt', smash: 'meteor', kite: 'blow', paper: 'stamp' }[q.type]; selectTool(need || 'hand', true); q.auto = need;
=======
  q.seen = true; const o = qPos(q) || q.p2; if (q.max > 120) q.t = Math.max(q.t, 120); updQuestUI(); tip(QHOW[q.type], 5500); if (q.secret) { selectTool('hand', true); if (!stay) camHome(); return; }
  const need = { rain: 'rain', trees: 'seed', bless: 'bless', dark: 'sun', lazy: 'bolt', smash: 'meteor' }[q.type]; selectTool(need || 'hand', true); q.auto = need;
>>>>>>> calm
  if (o && !stay) camTo(o.x, o.y, .5);
}
const camTo = (x, y, k = .42) => { camTween = { t: 0, from: { ...C3 }, to: { tx: x, ty: y + 6, dist: clamp(C3.dist, C3.fitD * .3, C3.fitD * k), pitch: C3.pitch, yaw: C3.yaw }, dur: .6 }; };

/* ───────── 영주님께 올리는 청 (허가 / 거절) ───────── */
let cardT = 90;
function updCards(dt) {
  const k = W.card; if (k) { k.age += dt; if (!k.open && (k.age > 180 || !k.p || k.p.gone)) { W.card = null; cardT = rand(120, 200); } return; }
  if (ST() < 9) return; cardT -= dt * paceMul(); if (cardT > 0) return;
  const g = W.g, l = CARDS.filter(c => c.st <= ST() && !g.cards.includes(c.id)); if (!l.length) { g.cards = g.cards.slice(-6); return; }
  const who = W.people.filter(p => !p.gone && p.age >= 1 && !p.thief); if (!who.length) return;
  const nw = l.filter(c => ST() - c.st <= 1), c = nw.length && R() < .6 ? pick(nw) : pick(l); g.cards.push(c.id); if (g.cards.length > 18) g.cards.shift();
  askCard(c, pick(who));
}
function askCard(c, p) {
  W.card = { c, n: p ? p.name : '', p, age: 0, open: !p }; if (p) say(p, T2('영주님, 청이 있사옵니다!', 'My lord, a request!'), 3); updCardUI();
}
// 청은 📜 표시를 눌러야 펼쳐진다
function openCard() { const k = W.card; if (!k || k.open) return; k.open = true; SFX.paper(); updCardUI(); }
// 화면 위 표시(소원·청)를 눌렀나: 처음 누르면 무슨 일인지 펼친다
function tapPin(sx, sy) {
  const hit = o => o.pin && hyp(o.pin.x - sx, o.pin.y - sy) < (VW < 700 ? 24 : 20);
  if (W.card && !W.card.open && hit(W.card)) { openCard(); return true; }
  for (const q of W.quests) if (!q.seen && hit(q)) { SFX.tick(); focusQuest(q, true); return true; }
  return false;
}
function answerCard(yes) {
  const k = W.card; if (!k) return; const [txt, ef] = yes ? k.c.a : k.c.b, g = W.g, r = $('#permit').getBoundingClientRect(), sx = r.left + r.width / 2, sy = r.top;
  W.card = null; cardT = rand(200, 330); W.lastAct = W.clock; W.idleWarned = false;
  if (!k.c.wish) { count('card'); g.tot.card++; W.st[yes ? 'permits' : 'denies'] = (W.st[yes ? 'permits' : 'denies'] || 0) + 1; }
  const out = [];
  if (ef.c) { if (ef.c > 0) out.push('🪙 +' + fmt(reward(ef.c * RW.card * .5, sx, sy, 8))); else { const v = Math.min(g.coin, -ef.c * RW.card * .5 * I()); g.coin -= v; out.push('🪙 -' + fmt(v)); } }
  if (ef.m) { mood(ef.m); out.push((ef.m > 0 ? '😊 +' : '😠 ') + ef.m); }
  if (ef.l) { W.faith = Math.min(maxFaith(), W.faith + ef.l); out.push('👑 +' + ef.l); }
  if (ef.b) { buff('card', ef.b[0], ef.b[1], '📜'); econT = 0; out.push(K2('🪙 ×{m} {t}분', '🪙 ×{m} for {t} min', { m: ef.b[0], t: ef.b[1] })); }
  if (ef.x) { const d = speed(ef.x); if (d) out.push('🔨 -' + dur(d)); }
  if (!k.c.wish) speed(CUT.card);
  if (ef.r && R() < ef.r) setTimeout(() => gainRelic(), 1700);
  if (ef.ev) setTimeout(() => startEvent(ef.ev), 1800);
  const t = fillT(txt, { n: k.n }); toast(`${t}<small>${out.join('  ·  ')}</small>`, 3400); log(t, ef.m < 0 ? '' : 'good');
  yes ? SFX.chime() : SFX.tick();
  for (const p of W.people) if (!p.gone && !p.inside && !p.q && R() < .18) say(p, pick(yes ? L.thanks : L.denied), 2.2);
  updCardUI();
}
