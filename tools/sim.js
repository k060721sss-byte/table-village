/* 밸런스 확인: 사람처럼 접속하는 봇으로 끝 단계까지 걸리는 시간을 잰다.  node tools/sim.js
   수치는 js/data.js, 보상 크기(RW)는 js/econ.js 와 같아야 한다. */
globalThis.T2 = ko => ko;
const D = require('../js/data.js');
const { BLD, KINDS, GOALS, lvCap, costOf, newLv, incBase, houseTier, HOUSES, SEASONS, MAX_ST } = D;
const RW = { req: 1.2, evt: 4.5, card: 2.2, gift: 4 }, CUT = { req: 1, evt: 4, card: 1 };
// 1분 플레이할 때 하는 일의 수
const ACT = { req: 3, evt: .45, card: .5, gift: .2, relic: .16 };

function run(name, sessions, verbose, skill = 1) {
  let t = 0, st = 1, coin = 30, proj = null, relics = 0, cnt = {}, log = [], played = 0, mood = 60, trips = 0;
  const B = []; // {k, lv}
  const n = k => B.filter(b => b.k === k).length;
  const lvAt = (k, l) => B.filter(b => b.k === k && b.lv >= l).length;
  const income = (day, away) => {
    const pop = Math.min(160, 2 + B.filter(b => b.k === 'house').reduce((a, b) => a + HOUSES[houseTier(b.lv)][2], 0)), S = SEASONS[day % 4];
    let s = 0;
    for (const b of B) {
      let v = incBase(b.k, b.lv);
      if (b.k === 'field') v *= (n('well') ? 1.25 : 1) * (n('windmill') ? 1.4 : 1);
      if (b.k === 'castle' && n('wing')) v *= 2;
      if (S.k === 'all' || S.k === b.k || (S.k === 'shop' && b.k !== 'house' && b.k !== 'field')) v *= S.m;
      s += v;
    }
    return s * (1 + pop * .01) * (.8 + .4 * mood / 100) * (n('school') ? 1.1 : 1) * (n('road') ? 1.1 : 1) * (n('power') ? 1.1 : 1) * (1 + relics * .02) * (away && n('light') ? 1.2 : 1);
  };
  const popN = () => 2 + B.filter(b => b.k === 'house').reduce((a, b) => a + HOUSES[houseTier(b.lv)][2], 0) + (n('castle') ? 6 : 0) + (n('hotel') ? 8 : 0) + (n('blocks') ? 10 : 0);
  const ok = g => { const [ty, a, b] = g; return ['call', 'law', 'sun', 'clay', 'blow', 'stamp'].includes(ty) ? true : ty === 'n' ? n(a) >= b : ty === 'lv' ? lvAt(a, b) >= 1 : ty === 'hl' ? lvAt('house', b) >= a : ty === 'fl' ? lvAt('field', b) >= a : ty === 'pop' ? popN() >= a : ty === 'relic' ? relics + trips >= a : (cnt[ty] || 0) >= a; };
  const buyList = () => {
    const out = [];
    for (const k of KINDS) {
      const d = BLD[k]; if (st < d.at) continue;
      if (n(k) + (proj && proj.k === k ? 1 : 0) < d.max(st)) { if (!proj || d.min < .1) out.push({ k, nw: 1, lv: newLv(k, st), c: costOf(k, newLv(k, st)) }); }
      if (!d.project) for (const b of B) if (b.k === k && b.lv < lvCap(k, st)) out.push({ k, b, lv: b.lv + 1, c: costOf(k, b.lv + 1) });
    }
    return out;
  };
  const wanted = x => (GOALS[st] || []).some(g => !ok(g) && ((g[0] === 'n' && g[1] === x.k && x.nw) || (g[0] === 'lv' && g[1] === x.k) || (g[0] === 'hl' && x.k === 'house' && x.lv <= g[2]) || (g[0] === 'fl' && x.k === 'field' && x.lv <= g[2]) || (g[0] === 'pop' && x.k === 'house')));
  const settle = () => { if (proj && t >= proj.end) { B.push({ k: proj.k, lv: 1 }); proj = null; } };
  const goalsUp = () => { while (st < MAX_ST && GOALS[st].every(ok)) { st++; cnt = {}; log.push([st, t, played]); } };
  const shop = () => {
    for (let guard = 0; guard < 400; guard++) {
      settle(); goalsUp();
      const l = buyList().sort((a, b) => (wanted(b) - wanted(a)) || a.c - b.c);
      // 목표에 필요한 것 먼저, 남으면 싼 것부터. 목표 살 돈을 모으는 중이면 3분 수입 안쪽의 것만
      const w = l.find(x => wanted(x) && x.c <= coin);
      const saving = l.some(x => wanted(x) && x.c > coin);
      const x = w || l.find(x => x.c <= coin && (!saving || x.c < coin * .35));
      if (!x) break;
      coin -= x.c;
      if (x.nw) { const m = BLD[x.k].min; if (m < .5) B.push({ k: x.k, lv: x.lv }); else proj = { k: x.k, end: t + m * (n('smithy') ? .85 : 1), dur: m, cut: 0 }; }
      else x.b.lv = x.lv;
    }
  };
  let lastEnd = 0, day = 0;
  for (const [at, len] of sessions) {
    if (st >= MAX_ST) break;
    const capMin = (n('granary') ? 60 + 5 * B.find(b => b.k === 'granary').lv : 30);
    t = at; day = Math.floor(t / 1440);
    if (at > lastEnd) coin += Math.min(at - lastEnd, capMin) * income(day, true);
    if (day !== Math.floor(lastEnd / 1440)) { relics = Math.min(24, relics + 1); coin += 15 * income(day); }
    if (n('runway') && at > lastEnd) { cnt.trip = (cnt.trip || 0) + 1; trips = Math.min(12, trips + .5); }
    settle(); goalsUp(); shop();
    for (let i = 0; i < len * 4 && st < MAX_ST; i++) { // 15초씩
      t += .25; played += .25; const I = income(day), a = .25 * skill;
      coin += I * .25 * 1.12; if (B.length) cnt.tax = (cnt.tax || 0) + 1;
      if (st >= 3) { cnt.req = (cnt.req || 0) + ACT.req * a; coin += ACT.req * a * RW.req * I * (n('inn') ? 1.25 : 1); }
      if (st >= 7) { cnt.evt = (cnt.evt || 0) + ACT.evt * a; coin += ACT.evt * a * RW.evt * I * (n('observ') ? 1.25 : 1); relics = Math.min(24, relics + ACT.relic * a * (1 - relics / 26)); }
      if (st >= 9) { cnt.card = (cnt.card || 0) + ACT.card * a; coin += ACT.card * a * RW.card * I; }
      if (st >= 18) cnt.party = (cnt.party || 0) + .1 * a;
      coin += ACT.gift * a * RW.gift * I;
      if (proj && proj.dur > 5) { const c = Math.min((ACT.req * CUT.req + ACT.evt * CUT.evt + ACT.card * CUT.card) * a, proj.dur * .3 - proj.cut); if (c > 0) { proj.cut += c; proj.end -= c; } }
      shop();
    }
    lastEnd = t;
  }
  const f = m => m < 60 ? m.toFixed(1) + '분' : m < 2880 ? (m / 60).toFixed(1) + '시간' : (m / 1440).toFixed(2) + '일';
  console.log(`${name}: ${st}단계, ${f(t)}, 플레이 ${f(played)}, 잡동사니 ${relics.toFixed(0)}, 분당 ${Math.round(income(day)).toLocaleString()}`);
  if (verbose) console.log(log.map((l, i) => `${l[0]}:${f(l[1])}(+${f(l[1] - (i ? log[i - 1][1] : 0))}, 플레이 ${l[2].toFixed(0)}분)`).join('  '));
}
const plan = (first, hours, len, days = 30) => { const s = [[0, first]]; for (let d = 0; d < days; d++) for (const h of hours) { const at = d * 1440 + (h - 9) * 60; if (at > first + 5) s.push([at, len]); } return s; };
const sizes = {
  '보통 (하루 4번 8분)': plan(20, [9, 13, 18, 22.5], 8),
  '열심 (하루 7번 20분)': plan(60, [8.5, 11, 13, 16, 18.5, 21, 23], 20),
  '가볍게 (하루 2번 6분)': plan(10, [9, 21], 6),
  '폐인 (하루 5시간)': plan(120, [9, 12, 15, 18, 21], 60),
};
for (const k in sizes) run(k, sizes[k], process.argv.includes('-v') );
