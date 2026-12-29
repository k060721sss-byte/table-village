/* 탁자위의 마을 — 다스리기: 손짓으로 부르기 · 손 그림자 · 법 · 해 밀기 · 선포
   화면 문구에 신·종교 표현을 쓰지 않는다 (사용자 지시) */
'use strict';

const free = p => !p.gone && !p.inside && !p.air && !p.held && !p.falling && !p.q && !p.thief && !(p.daze > 0);
/* 둘레 사람들이 하던 일을 멈추고 무릎을 꿇는다 */
function bow(x, y, range, sec, lines, talk = .35) {
  let n = 0; for (const p of W.people) if (free(p) && hyp(p.x - x, p.y - y) < range) {
    n++; p.kneel = rand(sec * .8, sec * 1.2); p.cheer = 0; p.at = { x, y }; p.face = p.x < x ? 1 : -1; if (lines && R() < talk) say(p, pick(lines), 2, n < 3);
  } return n;
}
const pillar = (x, y, s = 20, c = '#ffe9a0', max = 1.3) => part('pillar', x, y, { s, c, max });

/* ───────── 부르기: 빈 땅을 누르면 달려와 엎드린다 ───────── */
function summon(w) {
  if (window.VISIT) return;
  W.lastAct = W.clock; W.idleWarned = false; W.handAt = { x: w.x, y: w.y, t: .7 };
  part('ring', w.x, w.y, { max: .7, s: 34, c: 'rgba(255,240,190,.9)', grow: true }); part('ring', w.x, w.y, { max: .6, s: 4, c: 'rgba(255,255,255,.8)' }); SFX.call();
  if (!onBoard(w.x, w.y, 4)) return 0;
  const cap = ST() < 14 ? 7 : 12, l = W.people.filter(p => !p.gone && !p.air && !p.held && !p.falling && !p.q && !p.thief && hyp(p.x - w.x, p.y - w.y) < (p.inside ? 170 : 420)).sort((a, b) => hyp(a.x - w.x, a.y - w.y) - hyp(b.x - w.x, b.y - w.y)).slice(0, cap), c = { n: 0, all: l.length };
  l.forEach((p, k) => {
    if (p.inside) { p.inside = false; if (p.home) { p.x = p.home.x; p.y = p.home.y + 10; } say(p, T2('자, 자다 왔습니다', 'I was, uh, asleep'), 1.6, true); }
    const a = k * 2.4 + .6, r = 9 + Math.sqrt(k) * 8, g = { x: clamp(w.x + Math.cos(a) * r, 8, W.BW - 8), y: clamp(w.y + Math.sin(a) * r * .75, 8, W.BH - 8) };
    p.carry = null; p.kneel = 0; setTask(p, 'call', null, { x: g.x, y: g.y, c, cx: w.x, cy: w.y, w: 0 });
  });
  if (l.length >= 10) discover('obey');
  return l.length;
}
function arrive(p, k) {
  releaseTask(p); p.moving = false; p.face = p.x < k.cx ? 1 : -1; p.at = { x: k.cx, y: k.cy }; p.kneel = rand(1.8, 2.8); p.love = Math.min(1, p.love + .02);
  if (++k.c.n === 1) { if (!W.g.chief && p.age >= 1) W.g.chief = p.name; count('call'); } if (k.c.n < 4) say(p, k.c.n === 1 || R() < .6 ? pick(L.call) : '!', 2, true);
  for (const q of W.quests.slice()) if ((q.type === 'gather' || q.type === 'photo') && hyp(p.x - q.ring.x, p.y - q.ring.y) < q.r) { q.prog = Math.max(q.prog, k.c.n); updQuestUI(); if (q.prog >= q.need) finishQuest(q); }
}

/* ───────── 법: 말 한마디면 온 마을이 그대로 한다 ───────── */
const hasLaw = id => W.g.laws.includes(id);
const LAW_AT = [14, 25, 40]; // 이 단계마다 한 자리씩 는다
const lawSlots = () => 1 + LAW_AT.filter(n => ST() >= n).length;
const LAW_COST = 20;
function openLaw() {
  openSheet('law', T2('⚖️ 법', '⚖️ Laws'), '<div class="info law"></div>', () => {
    const st = ST(), g = W.g, l = LAWS.filter(o => o.st <= st).reverse().sort((a, b) => hasLaw(b.id) - hasLaw(a.id)), nx = LAWS.find(o => o.st > st);
    const n = lawSlots(), left = n - g.laws.length, more = LAW_AT.find(s => s > st), old = LAWS.find(o => o.id === g.laws[0]); // 자리가 다 차면 새 법이 가장 오래된 법을 밀어낸다
    const top = n === 1 ? T2('법은 한 번에 <b>하나만</b> 정할 수 있어요', 'You can have <b>only one</b> law at a time') : K2('법은 한 번에 <b>{n}개까지</b> 정할 수 있어요', 'You can have <b>up to {n}</b> laws at a time', { n });
    const sub = left > 0 ? (n > 1 ? K2('지금 {a}개. {b}개 더 정할 수 있어요', '{a} in force. Room for {b} more', { a: g.laws.length, b: left }) : '') : K2('새로 정하면 「{n}」{n:은/는} 없어져요', 'A new law replaces “{n}”', { n: old ? old.name : '' });
    setHtml($('#shB .law'), `<div class="lawTop"><p>${top}</p>${sub ? `<small>${sub}</small>` : ''}${more ? `<small>${K2('{n}단계가 되면 {a}개까지 정할 수 있어요', 'Up to {a} from stage {n}', { n: more, a: n + 1 })}</small>` : ''}</div>` + l.map(o => { const on = hasLaw(o.id); return `<div class="brow${on ? ' want' : ''}"><i class="bi">${o.ico}</i><div class="bt"><b>${o.name}</b>${on ? `<em class="lawOn">${T2('지금 법', 'In force')}</em>` : ''}<p>${o.eff}</p></div><div class="ba"><button class="act${on ? '' : ' new'}${!on && W.faith < LAW_COST ? ' poor' : ''}" data-law="${o.id}">${on ? T2('없던 일로', 'Repeal') : left > 0 ? T2('선포', 'Declare') : T2('바꾸기', 'Replace')}${on ? '' : `<b class="pr">👑 ${LAW_COST}</b>`}</button></div></div>`; }).join('')
      + (nx ? `<div class="brow lock"><i class="bi">🔒</i><div class="bt"><b>${nx.name}</b><p>${K2('{n}단계에 정할 수 있어요', 'From stage {n}', { n: nx.st })}</p></div></div>` : ''));
  });
}
function proclaim(id) {
  const g = W.g, o = LAWS.find(l => l.id === id); if (!o) return;
  if (hasLaw(id)) { g.laws = g.laws.filter(l => l !== id); SFX.tick(); log(K2('법이 사라졌다: <b>{n}</b>', 'Repealed: <b>{n}</b>', { n: o.name }), '', 'unlaw' + id, 2); for (const p of W.people) if (free(p) && R() < .3) say(p, pick(L.unlaw), 1.8); econT = 0; return; }
  if (!spend(LAW_COST, 'law')) return;
  g.laws.push(id); let gone = null; while (g.laws.length > lawSlots()) gone = LAWS.find(l => l.id === g.laws[0]), g.laws.shift();
  count('law'); econT = 0; closeSheet(); discover('law'); decree(1.6); SFX.bell();
  toast(`${o.ico} <b>${o.name}</b><small>${o.eff}</small>${gone ? `<small>${K2('「{n}」{n:은/는} 없어졌다', '“{n}” is gone', { n: gone.name })}</small>` : ''}`, gone ? 3800 : 3000); log(K2('영주님이 법을 정하셨다: <b>{n}</b>', 'The lord has spoken: <b>{n}</b>', { n: o.name }), 'gold', null, 0, true);
  setTimeout(() => { let n = 0; for (const p of W.people) if (free(p) && n < 5 && R() < .6) { n++; say(p, pick(o.say), 2.6, true); } }, 1900); saveGame();
}
/* 온 마을이 엎드리는 순간 (법, 단계 선포) */
function decree(sec) {
  for (const p of W.people) if (p.inside && !p.q) { p.inside = false; if (p.home) { p.x = p.home.x; p.y = p.home.y + 10; } }
  W.lightFx = { x: V.cx, y: V.cy, r: 260, t: 1.6 }; pillar(V.cx, V.cy, 34, '#fff0b8', 2); part('ring', V.cx, V.cy, { max: 1.4, s: 230, c: 'rgba(255,232,150,.8)', grow: true });
  bow(V.cx, V.cy, 9999, sec, L.awe, .2);
}
let lawT = 4;
function updRule(dt) {
  if (W.handAt && (W.handAt.t -= dt) <= 0) W.handAt = null;
  if (W.sunGo > 0) { const d = Math.min(W.sunGo, dt * DAY * .3); W.sunGo -= d; pushSun(d); }
  if (W.sunUI > 0) W.sunUI -= dt;
  // 손 그늘이 지나가면 올려다보다 엎드린다
  const h = handPos(); if (h && !isNight()) for (const p of W.people) if (free(p) && !(p.kneel > 0) && hyp(p.x - h.x, p.y - h.y) < 26 && !((p.aweT || 0) > W.clock)) { p.aweT = W.clock + rand(14, 30); if (R() < .55) { p.at = { x: h.x, y: h.y }; p.kneel = rand(.9, 1.6); if (R() < .5) say(p, pick(L.awe), 1.6); } }
  // 법의 모습
  const g = W.g; if (hasLaw('sheep') && g.mood < 80) g.mood += dt * .02; if (hasLaw('happy') && g.mood < 95) g.mood += dt * .06; if (hasLaw('night') && g.mood > 30) g.mood -= dt * .02;
  lawT -= dt; if (lawT > 0 || !g.laws.length) return; lawT = rand(3, 6); const o = LAWS.find(l => l.id === pick(g.laws)); if (!o) return;
  if (o.id === 'bow') for (const p of W.people) if (free(p) && R() < .3) { p.at = null; p.kneel = rand(1.2, 2); }
  const p = pick(W.people); if (!p || !free(p)) return;
  if (o.id === 'sheep') { const a = W.animals.find(a => a.kind === 'sheep' && !a.air && hyp(a.x - p.x, a.y - p.y) < 90); if (a) { p.at = a; p.kneel = 1.4; p.face = p.x < a.x ? 1 : -1; } else return; }
  say(p, pick(o.say), 2);
}

/* ───────── 해: 손으로 밀면 하루가 굴러간다 ───────── */
function pushSun(sec) {
  const was = isNight(); W.time += sec; W.sunUI = 1.4; if (was === isNight()) return;
  qTool('sun'); SFX.chime(); for (const p of W.people) if (free(p) && R() < .5) say(p, pick(was ? L.dawn : L.dusk), 2.2);
}
function sunAuto() { const p = phase(), to = p < .8 ? .8 : 1.06; W.sunGo = (to - p) * DAY; } // 콕 누르면 저녁이나 아침까지 저절로
function sunDone() { count('sun'); discover('sun'); log(T2('영주님이 해를 미셨다. 점심이 없어졌다.', 'The lord pushed the sun. Lunch was skipped.'), 'gold', 'sun', 40); }

/* ───────── 손 그림자 ───────── */
function handPos() {
  if (!started || placing || sheet || cardOn || tool !== 'hand') return null; if (W.handAt) return W.handAt; // 손을 해제하면 그림자도 없다
  if (!ptr || !ptr.fine || gest || (act && act.type === 'pan' && act.moved)) return null;
  const w = toWorld(ptr.x, ptr.y); return !w.miss && onBoard(w.x, w.y) ? w : null;
}
function handTex() {
  return canvasTex(128, 128, x => {
    x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.shadowColor = '#fff'; x.shadowBlur = 4; x.shadowOffsetX = 300; x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = 'round';
    x.beginPath(); x.ellipse(64 - 300, 82, 23, 25, 0, 0, TAU); x.fill();
    for (const [a, b, c, d, w] of [[48, 70, 38, 32, 11], [58, 64, 54, 20, 12], [69, 64, 71, 19, 12], [79, 69, 88, 29, 10.5], [46, 90, 21, 68, 12], [64, 98, 66, 122, 28]]) { x.lineWidth = w; x.beginPath(); x.moveTo(a - 300, b); x.lineTo(c - 300, d); x.stroke(); }
    x.shadowColor = 'transparent'; const g = x.createLinearGradient(0, 96, 0, 126); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 90, 128, 38);
  }, false);
}
function drawSunArc() { // 해를 미는 동안 화면 위에 해와 달의 길을 보여 준다
  if (!(W.sunUI > 0)) return; const p = phase(), a = Math.min(1, W.sunUI * 2), r = Math.min(170, VW * .32), cx = VW / 2, cy = view.y + r * .72 + 26, day = p < .8, u = day ? p / .8 : (p - .8) / .2, an = Math.PI * (1 - u);
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([2, 9]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * .6, 0, Math.PI, TAU); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '42px sans-serif'; ctx.fillText(day ? '☀️' : '🌙', cx + Math.cos(an) * r, cy - Math.sin(an) * r * .6); ctx.restore();
}
