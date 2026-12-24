/* 탁자위의 마을 — 살림: 세금 · 단계 · 공사(실제 시간) · 계절 · 하루 선물 · 자리 비운 동안 */
'use strict';

const RW = { req: 2.6, evt: 9, card: 2, gift: 4 };       // 보상 크기 (지금 수입의 몇 분어치)
const CUT = { req: 3, evt: 9, card: 3 }, CUT_MAX = .3;      // 보상으로 줄어드는 공사 시간(분), 공사 하나에 최대 30%
const nowMs = () => Date.now();
const dayKey = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
function newG() {
  return { coin: 30, cnt: {}, relics: {}, done: {}, buffs: [], mood: 60, seen: nowMs(), proj: null, gift: 0, day0: dayKey(), lastDay: dayKey(), stamps: 1, cards: [],
    partyAt: 0, ver: 3, chs: {}, route: '', fly: null, trips: 0, stampAt: 0, laws: [], tot: { coin: 0, req: 0, evt: 0, card: 0 }, hist: { 1: nowMs() }, end: 0 };
}
const ST = () => W.level + 1; // 1~MAX_ST단계
const allB = () => [...W.houses, ...W.fields, ...W.blds];
const ofKind = k => k === 'house' ? W.houses : k === 'field' ? W.fields : W.blds.filter(b => b.kind === k);
const hasBld = k => BLD[k].project ? !!W.g.done[k] : W.blds.some(b => b.kind === k && (b.built || b.fix));
const shrineB = () => W.blds.find(b => b.kind === 'shrine' && b.built);
const lvOf = k => { const b = ofKind(k)[0]; return b ? b.lv : 0; };
const popNow = () => { let n = 0; for (const p of W.people) if (!p.gone && !p.falling && !p.thief) n++; return n; };
const hcap = h => HOUSES[houseTier(h.lv)][2];
const capacity = () => { let c = 2; for (const h of W.houses) if (h.built || h.fix) c += hcap(h); if (hasBld('castle')) c += 6; if (hasBld('hotel')) c += 8; if (hasBld('blocks')) c += 10; return c; };
const relicN = () => Object.keys(W.g.relics).length;
const setDone = id => RELICS.every(r => r.set !== id || W.g.relics[r.id]);
const season = () => SEASONS[((dayKey() - W.g.day0) % 4 + 4) % 4];
const seasonNext = () => SEASONS[((dayKey() - W.g.day0 + 1) % 4 + 4) % 4];

/* ───────── 돈 표시 ───────── */
function fmt(n) {
  n = Math.floor(n);
  if (EN_ON) { for (const [u, s] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) if (n >= u * (u === 1e3 ? 10 : 1)) { const v = n / u; return (v >= 100 ? Math.floor(v) : Math.floor(v * 10) / 10) + s; } return n.toLocaleString('en'); }
  if (n >= 1e12) { const v = n / 1e12; return (v >= 100 ? Math.floor(v).toLocaleString() : Math.floor(v * 100) / 100) + '조'; }
  if (n >= 1e8) { const v = n / 1e8; return (v >= 100 ? Math.floor(v).toLocaleString() : Math.floor(v * 100) / 100) + '억'; }
  if (n >= 1e4) { const v = n / 1e4; return (v >= 100 ? Math.floor(v).toLocaleString() : Math.floor(v * 10) / 10) + '만'; }
  return n.toLocaleString();
}
function dur(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  if (h) return EN_ON ? `${h}h ${m}m` : `${h}시간 ${m}분`;
  return s >= 60 ? `${m}:${String(s % 60).padStart(2, '0')}` : T2(`${s}초`, `${s}s`);
}

/* ───────── 세금 ───────── */
let incMul = 1;
function calcMul(away) {
  const g = W.g; let m = (1 + popNow() * .01) * (.8 + .4 * g.mood / 100) * (1 + relicPow() * .02);
  if (hasBld('school')) m *= 1.1; if (hasBld('road')) m *= 1.1; if (hasBld('power')) m *= 1.1; if (setDone('trip')) m *= 1.15;
  m *= (hasLaw('run') ? 1.08 : 1) * (hasLaw('night') ? 1.2 : 1) * (hasLaw('happy') ? .95 : 1) * (hasLaw('lights') ? 1.12 : 1);
  if (away) { if (hasBld('light')) m *= 1.2; if (hasBld('lift')) m *= 1.2; } else for (const b of g.buffs) if (b.t > nowMs()) m *= b.m;
  return m;
}
const relicPow = () => Object.values(W.g.relics).reduce((a, n) => a + 1 + Math.min(4, n - 1) * .5, 0);
function incOf(b, mul = incMul) {
  let v = incBase(b.kind, b.lv); if (!v) return 0;
  if (b.kind === 'field') v *= (hasBld('well') ? 1.25 : 1) * (hasBld('windmill') ? 1.4 : 1);
  if (b.kind === 'castle' && hasBld('wing')) v *= 2;
  if (b.kind === 'house' && hasLaw('hush')) v *= 1.15;
  if (b.kind === 'shop') v *= (hasBld('sunlamp') ? 1.4 : 1) * (hasLaw('greet') ? 1.25 : 1);
  const S = season(); if (S.k === 'all' || S.k === b.kind || (S.k === 'shop' && b.kind !== 'house' && b.kind !== 'field')) v *= hasBld('globe') ? S.m * 2 - 1 : S.m;
  return v * mul;
}
const totalInc = mul => { let s = 0; for (const b of allB()) if (b.built) s += incOf(b, mul); return s; };
let incNow = 0;
const I = () => Math.max(40, incNow); // 지금 분당 세금 (보상 계산 기준)
const awayCap = () => hasBld('granary') ? 60 + 5 * lvOf('granary') : 30; // 자리 비운 동안 쌓이는 한도(분). 일부러 적게: 돌아와서 받는 재미보다 다시 짓는 재미가 먼저
const bubSec = () => ST() < 3 ? 6 : ST() < 9 ? 14 : 30, AUTO_SEC = 20; // 동전이 뜨는 데 걸리는 시간, 뜬 뒤 저절로 들어오기까지(초). 직접 걷으면 덤(연속·대박)만 더 붙는다
const ripe = b => b.built && b.pend >= Math.max(1, incOf(b) / 60 * bubSec());

let combo = 0, comboT = 0;
function collect(b, auto) {
  if (!b.built || b.pend < 1) return 0;
  let v = b.pend, big = false; b.pend = 0; b.pop = .3;
  const top = toScreen(b.x, b.y, groundH(b.x, b.y) + bTop(b));
  if (!auto) {
    combo = comboT > 0 ? combo + 1 : 1; comboT = 1.6;
    v *= 1 + Math.min(20, combo) * .02;
    if (R() < (setDone('pocket') ? .08 : .04)) { v *= 5; big = true; }
    if (combo === 20) discover('combo');
    if (b.kind === 'altar') { W.faith = Math.min(maxFaith(), W.faith + 5); floatTxt(top.x, top.y - 24, pick(['🍠', '🍠', '🍠', '🥔', '🧦', '🥚', '🍐']) + ' 👑', '#fff', 22); }
    count('tax'); W.g.tot.tapN = (W.g.tot.tapN || 0) + 1; big ? SFX.jackpot() : SFX.coin(combo);
    if (R() < .08) { const p = nearest(W.people, b, p => !p.gone && !p.inside && p.age >= 1 && hyp(p.x - b.x, p.y - b.y) < 60); if (p) say(p, pick(L.tax), 1.8); }
    if (combo >= 5 && combo % 5 === 0) floatTxt(top.x, top.y - 26, K2('{n}연속!', '{n} combo!', { n: combo }), '#ffe07a', 18);
  } else count('tax');
  earn(v, top.x, top.y, big ? 10 : auto ? 1 : 4);
  if (!auto) floatTxt(top.x, top.y - 6, (big ? T2('대박! ', 'Jackpot! ') : '') + '+' + fmt(v), big ? '#ffd34a' : '#fff', big ? 24 : 15);
  return v;
}
// 모두 한꺼번에 걷기 (아침 종, 돌아온 날)
function sweepAll(wait, gap, quiet) {
  let k = 0, s = 0; for (const b of allB()) if (b.built && b.pend >= 1) { s += b.pend; setTimeout(() => collect(b, true), wait + gap * k++); }
  if (s && !quiet) setTimeout(() => { const q = toScreen(V.cx, V.cy, 70); floatTxt(clamp(q.x, 60, VW - 60), clamp(q.y, 120, VH - 160), '+' + fmt(s), '#ffe07a', 26); }, wait + 200);
}
function earn(v, sx, sy, n = 6) {
  W.g.coin += v; W.g.tot.coin += v;
  if (sx !== undefined) for (let k = 0; k < Math.min(n, 14); k++) flyCoin(sx, sy, k);
}
const reward = (min, sx, sy, n = 10) => { const v = Math.max(10, min * I()); earn(v, sx, sy, n); if (sx !== undefined) floatTxt(sx, sy - 10, '+' + fmt(v), '#ffe07a', 20); return v; };
function mood(d) { const g = W.g; if (d < 0) d *= (hasBld('spa') ? .5 : 1) * (hasBld('statue') ? .6 : 1) * (hasBld('totem') ? .8 : 1); g.mood = clamp(g.mood + d, 0, 100); }
function buff(id, m, min, ico) { const g = W.g; g.buffs = g.buffs.filter(b => b.id !== id && b.t > nowMs()); g.buffs.push({ id, m, t: nowMs() + min * 60000, ico }); }
function count(k, n = 1) { const c = W.g.cnt; c[k] = (c[k] || 0) + n; }

/* ───────── 목표 · 단계 ───────── */
const GTXT = {
  n: (k, n) => BLD[k].project ? BLD[k].name : n > 1 ? K2('{b} {n}채 짓기', 'Build {n} {b}s', { b: BLD[k].name, n }) : K2('{b} 짓기', 'Build: {b}', { b: BLD[k].name }),
  lv: (k, n) => K2('{b} {n}레벨', '{b} to Lv.{n}', { b: BLD[k].name, n }),
  hl: (n, l) => n > 1 ? K2('집 {n}채를 {l}레벨로', '{n} houses to Lv.{l}', { l, n }) : K2('집 {l}레벨로 올리기', 'A house to Lv.{l}', { l }),
  fl: (n, l) => K2('밭 {n}개를 {l}레벨로', '{n} fields to Lv.{l}', { l, n }),
  pop: n => K2('마을 사람 {n}명', '{n} villagers', { n }), relic: n => K2('잡동사니 {n}가지', '{n} kinds of junk', { n }),
  tax: n => T2('세금 걷기', 'Collect taxes'), req: n => T2('소원 들어주기', 'Grant wishes'), evt: n => T2('탁자 사건 해결', 'Handle table events'),
  card: n => T2('청에 답하기', 'Answer petitions'), party: n => T2('잔치 열기', 'Throw a feast'),
  call: n => T2('사람들 부르기', 'Summon them'), law: n => T2('법 정하기', 'Declare a law'), sun: n => T2('해 밀기', 'Push the sun'), clay: n => T2('흙으로 사람 빚기', 'Mold a person'),
  blow: n => T2('후 불기', 'Blow'), stamp: n => T2('도장 찍기', 'Stamp something'), trip: n => T2('비행기 다녀오기', 'Plane round trips'),
};
const GICO = { hl: '🏠', fl: '🌾', pop: '👥', relic: '🧸', tax: '🪙', req: '🙋', evt: '🐾', card: '📜', party: '🎉', call: '👆', law: '⚖️', sun: '☀️', clay: '🧑', blow: '💨', stamp: '💮', trip: '🛫' };
function goalState(gl) {
  const [t, a, b] = gl; let have, need;
  if (t === 'n') { need = b; have = BLD[a].project ? (W.g.done[a] ? 1 : 0) : ofKind(a).filter(o => o.built || o.fix).length; }
  else if (t === 'lv') { need = b; have = lvOf(a); }
  else if (t === 'hl' || t === 'fl') { need = a; have = (t === 'hl' ? W.houses : W.fields).filter(o => o.lv >= b && (o.built || o.fix)).length; }
  else if (t === 'pop') { need = a; have = popNow(); }
  else if (t === 'relic') { need = a; have = relicN(); }
  else { need = a; have = W.g.cnt[t] || 0; }
  return { have: Math.min(have, need), need, ok: have >= need, txt: GTXT[t](a, b), ico: GICO[t] || BLD[a].ico, g: gl };
}
const goals = () => (GOALS[ST()] || []).map(goalState);
const canUp = () => { const l = goals(); return l.length > 0 && l.every(g => g.ok); };
function newsOf(st) {
  const out = [];
  for (const t of TOOLS) if (t.at === st) out.push([t.ico, t.name, t.desc.replace(/^\S+\s/, '')]);
  for (const k of KINDS) if (BLD[k].at === st) out.push([BLD[k].ico, BLD[k].name, BLD[k].eff]);
  if (NEWS[st]) out.push(NEWS[st]);
  const L0 = houseTier(st - 1), L1 = houseTier(st);
if (L1 !== L0) out.push(['🏠', HOUSES[L1][1], T2('집을 올리면 이 모습으로 바뀐다', 'Raise a house and it turns into this')]);
  for (const l of LAWS) if (l.st === st && st > 4) out.push([l.ico, `「${l.name}」`, T2('새 법', 'New law') + ' · ' + l.eff]);
  if (st === 14 || st === 25) out.push(['⚖️', T2('법 한 자리 더', 'One more law'), T2('법을 하나 더 함께 둘 수 있다', 'Keep one more law in force')]);
  // 이 단계의 할 일과 이어지는 것을 맨 앞에 (카드에 크게 나오는 것)
  const gk = (GOALS[st] || []).map(g => g[0]), id = st === 3 ? 'rain' : { law: 'law', sun: 'sun', clay: 'human', party: 'party', blow: 'blow', stamp: 'stamp' }[gk.find(k => ['law', 'sun', 'clay', 'party', 'blow', 'stamp'].includes(k))], nw = (GOALS[st] || []).find(g => g[0] === 'n' && BLD[g[1]].at === st);
  const nm = id && TOOL[id].at === st ? TOOL[id].name : nw ? BLD[nw[1]].name : '', k = out.findIndex(o => o[1] === nm); if (k > 0) out.unshift(out.splice(k, 1)[0]);
  return out;
}
function stageUp() {
  if (!canUp() || ST() >= MAX_ST) return;
  const g = W.g, prev = ST(); W.level++; g.cnt = {}; g.hist[ST()] = nowMs();
  const st = ST(), gift = (st < 10 ? 1.5 : 3) * I(); GD.hush = 3.4; questT = Math.max(questT, 25); earn(gift, VW / 2, VH * .4, 14); W.faith = maxFaith(); mood(5);
  const era = eraIdx(st) !== eraIdx(prev);
  SFX.fanfare(); W.flash = .3; decree(2.4); setTimeout(() => { fireworks(era ? 9 : 4); W.dance = Math.max(W.dance, 9); }, 2300);
  log(eraIdx(st) !== eraIdx(prev) ? K2('영주님 말씀대로, {v}{v:은/는} 이제 <b>{n}</b>이다!', '{v} is now a <b>{n}</b>!', { v: V.name, n: eraName(st) }) : K2('영주님이 <b>{n}단계</b>를 선포하셨다.', 'The lord proclaimed <b>stage {n}</b>.', { n: st }), 'gold', null, 0, true);
  buildTools(); saveGame(); updateHud(true);
  if (st === 35) discover('kingdom'); if (st >= 30) needCity();
  if (CHAPS[st]) setTimeout(() => chapter(st), 3600); else setTimeout(() => showStage(st, gift), 2500);
}

/* ───────── 공사 (실제 시간) ───────── */
const curSite = () => W.g.proj || W.blds.find(b => !b.built && !b.fix && b.t1 - b.t0 > 25000) || null;
const prog = b => b.built ? 1 : clamp((nowMs() - b.t0) / Math.max(1, b.t1 - b.t0), 0, 1);
const buildMs = (k) => BLD[k].min * 60000 * (BLD[k].min > 1 ? (hasBld('smithy') ? .85 : 1) * (hasBld('cannery') ? .9 : 1) : 1) + (k === 'house' ? Math.min(12, W.houses.length * 2) * 1000 : 0);
function speed(min) { // 소원·사건으로 공사 앞당기기
  const s = curSite(); if (!s) return 0;
  const lim = s.len * CUT_MAX - (s.cut || 0), d = Math.min(min * 60000, lim, s.t1 - nowMs()); if (d <= 0) return 0;
  s.cut = (s.cut || 0) + d; s.t1 -= d; s.t0 -= d; return d;
}
function startProject(k) {
  const g = W.g, len = buildMs(k); g.proj = { kind: k, t0: nowMs(), t1: nowMs() + len, len, cut: 0 };
  log(K2('사람들이 <b>{n}</b>{n:을/를} 시작했다.', 'The villagers began: <b>{n}</b>.', { n: BLD[k].name }), 'good');
}
function finishProject() {
  const g = W.g, k = g.proj.kind; g.proj = null; g.done[k] = 1; SFX.fanfare();
  log(K2('<b>{n}</b>{n:을/를} 마쳤다!', 'Finished: <b>{n}</b>!', { n: BLD[k].name }), 'gold');
  if (k.startsWith('exp')) growTable(); else if (CITYP[k]) CITYP[k](); else { const c = W.blds.find(b => b.kind === 'castle'); if (c) { c.pop = .6; celebrate(c); world3.blds.forEach((o, b) => { if (b === c) o.dirty = true; }); } }
  fireworks(3); saveGame();
}

/* ───────── 매 프레임 살림 ───────── */
let econT = 0, hudCoin = 0, autoT = 0;
function updEcon(dt) {
  const g = W.g, n = nowMs(); g.seen = n;
  comboT -= dt; if (comboT <= 0) combo = 0;
  econT -= dt; if (econT <= 0) { econT = .5; incMul = calcMul(false); incNow = totalInc(); }
  const cap = awayCap();
  for (const b of allB()) {
    if (b.pop > 0) b.pop -= dt;
    if (!b.built) { if (n >= b.t1) completeSite(b); continue; }
    const v = incOf(b); if (v) { const mx = Math.max(b.pend, v * cap); b.pend = Math.min(mx, b.pend + v / 60 * dt); if (b.pend >= v / 60 * (bubSec() + AUTO_SEC) && b.pend >= 1 && R() < dt * .5) collect(b, true); }
  }
  if (g.proj && n >= g.proj.t1) finishProject();
  const pk = ofKind('park').filter(b => b.built).length; if (pk) g.mood = Math.min(100, g.mood + dt * .02 * pk);
  if (hasBld('fountain')) g.mood = Math.min(100, g.mood + dt * .02);
  else if (g.mood > 60) g.mood -= dt * (hasBld('spa') ? .003 : .006); else if (g.mood < 40) g.mood += dt * .03;
  if (g.gift < GIFT_LEN) { g.gift += dt; if (g.gift >= GIFT_LEN) autoUpload(); }
  if (dayKey() !== g.lastDay) newDay(true);
}
function takeGift() {
  const g = W.g; if (g.gift < GIFT_LEN) { tip(T2('🎁 5분마다 선물이 하나씩 와요. 딱 5분만 더.', '🎁 A gift arrives every 5 minutes. Just 5 more.')); return; }
  g.gift = 0; const r = $('#bGift').getBoundingClientRect(); reward(RW.gift * (hasBld('phone') ? 2 : 1), r.left, r.top, 12); SFX.jackpot();
  if (ST() >= 5 && R() < .2) gainRelic(); else toast(pick([T2('🎁 5분 선물<small>…5분만 더?</small>', '🎁 5-minute gift<small>…just 5 more?</small>'), T2('🎁 5분 선물<small>아까도 5분만이라고 하셨어요</small>', '🎁 5-minute gift<small>That is what you said last time</small>')]), 1800);
}

/* ───────── 잡동사니 ───────── */
function gainRelic(id) {
  const g = W.g; if (!id) { const own = RELICS.filter(r => r.set !== 'trip'), rest = own.filter(r => !g.relics[r.id]); id = (rest.length && R() < .8 ? pick(rest) : pick(own)).id; } // 기념품은 비행기만 가져온다
  const r = RELIC[id], isNew = !g.relics[id], had = setDone(r.set); g.relics[id] = (g.relics[id] || 0) + 1;
  SFX.bless(); if (world3) buildRelics();
  showRelic(r, isNew);
  log(isNew ? K2('탁자 위에 <b>{n}</b>{n:이/가} 놓였다.', '<b>{n}</b> now sits on the table.', { n: r.name }) : K2('<b>{n}</b>{n:이/가} 하나 더 생겼다.', 'Another <b>{n}</b>.', { n: r.name }), 'gold');
  if (!had && setDone(r.set)) { discover('set'); if (r.set === 'snack') mood(10); setTimeout(() => toast(K2('🧸 <b>{n}</b> 한 벌 완성!<small>{e}</small>', '🧸 <b>{n}</b> set complete!<small>{e}</small>', { n: RSETS[r.set].name, e: RSETS[r.set].eff }), 3200), 2600); }
}

/* ───────── 하루 · 자리 비운 동안 ───────── */
function newDay(live) {
  const g = W.g; g.lastDay = dayKey(); g.stamps++;
  applySeason(); if (live) showBack({ day: true, ms: 0, sum: 0 });
}
function applySeason() { const t = TINT[season().id]; if (seasonTint !== t) { seasonTint = t; W.dirty = true; } }
// 불러온 뒤 한 번: 비운 시간만큼 세금을 쌓고, 끝난 공사를 마무리한다
function catchUp() {
  const g = W.g, n = nowMs(), ms = Math.max(0, n - g.seen), min = Math.min(ms / 60000, awayCap()), mul = calcMul(true); let sum = 0; const done = [];
  for (const b of allB()) {
    if (!b.built && n >= b.t1) { done.push(BLD[b.kind].name); completeSite(b, true); }
    else if (b.built) b.pend += incOf(b, mul) * min;
    sum += b.pend;
  }
  if (g.proj && n >= g.proj.t1) done.push(BLD[g.proj.kind].name);
  const day = dayKey() !== g.lastDay; if (day) newDay(false);
  const born = Math.min(capacity() - popNow(), Math.floor(ms / 60000 / 4)); for (let k = 0; k < born; k++) addBaby(true);
  g.seen = n; W.faith = Math.min(maxFaith(), W.faith + ms / 1000 * 2);
  return { ms, sum, done, born: Math.max(0, born), day };
}
