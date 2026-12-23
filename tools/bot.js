/* 진짜 게임 코드로 일주일을 빨리 돌리는 봇.  python3 -m http.server 8123 을 켜 두고
     node tools/bot.js normal|hard|light [최대 날짜] [제한 초] [저장 파일] [시작 단계] [끝 단계]
   저장 파일(JSON)을 주면 그 마을에서 이어 한다. 시작 단계를 주면 그 단계까지 지은 셈 치고 시작하므로, 구간을 나눠 한꺼번에 돌릴 수 있다.
   그리기만 끄고 시계(Date.now, setTimeout)를 가짜로 바꿔, 사람 속도로 누르며 끝 단계까지 걸리는 시간을 잰다. */
const { chromium } = require('playwright');
const PLAN = { normal: [20, [9, 13, 18, 22.5], 8], hard: [60, [8.5, 11, 13, 16, 18.5, 21, 23], 20], light: [10, [9, 21], 6] };
(async () => {
  const name = process.argv[2] || 'normal', [first, hours, len] = PLAN[name], days = +(process.argv[3] || 25), LIMIT = +(process.argv[4] || 100) * 1000, SAVE = process.argv[5] ? require('fs').readFileSync(process.argv[5], 'utf8') : '', FROM = +(process.argv[6] || 0), TO = +(process.argv[7] || 0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), c = await b.newContext({ viewport: { width: 900, height: 600 }, timezoneId: 'Asia/Seoul' }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); await c.route(/googletagmanager|fonts\.g|supabase/, r => r.abort());
  await p.addInitScript(SAVE => { // 가짜 시계: __now 로만 움직인다
    if (SAVE && !localStorage.tv_save_v1) localStorage.tv_save_v1 = SAVE;
    const D = Date, q = []; window.__now = SAVE ? JSON.parse(SAVE).now : new D(2027, 2, 1, 9, 0, 0).getTime(); window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(window.__now); } static now() { return window.__now; } };
    window.__real = () => new D().getTime(); let id = 1; const st = window.setTimeout.bind(window);
    window.__fake = () => { window.setTimeout = (f, ms = 0) => { q.push({ id: ++id, t: window.__now + ms, f }); return id; }; window.clearTimeout = i => { const k = q.findIndex(o => o.id === i); if (k >= 0) q.splice(k, 1); }; window.requestAnimationFrame = () => 0; };
    window.__due = () => { for (let k = q.length - 1; k >= 0; k--) if (q[k] && q[k].t <= window.__now) { const [o] = q.splice(k, 1); o.f(); } }; window.__st = st;
  }, SAVE);
  await p.goto('http://localhost:8123/?lang=ko'); await p.waitForFunction(() => window.__tv && window.__tv.W);
  await p.evaluate(() => { renderer.render = () => {}; renderTerrain = () => { W.dirty = false; }; window.__fake(); window.alert = () => {}; startGame();
    for (const k in SFX) SFX[k] = () => {}; window.syncB = window.animB = () => {}; document.querySelectorAll('style,link[rel=stylesheet]').forEach(e => e.remove());
    const B = window.B = { busy: 0, next: 0, played: 0, log: [], seen: new Map(), solo: [] };
    const near = k => goalKinds().has(k);
    B.shop = () => { // 목표에 필요한 것부터, 돈을 모으는 중이면 작은 것만
      const st = ST(), l = [];
      for (const k of KINDS) { if (canBuildMore(k) && !(BLD[k].min >= .5 && curSite())) l.push([near(k), buildCost(k), () => { askBuild(k); if (placing) { confirmPlace(); if (placing) { endPlace(); B.fail = k; } } }]); if (!BLD[k].project) { const b = lowest(k); if (b) l.push([near(k), costOf(k, b.lv + 1), () => upgrade(b)]); } }
      l.sort((a, b) => b[0] - a[0] || a[1] - b[1]); const c = W.g.coin, sv = l.some(x => x[0] && x[1] > c), x = l.find(x => x[0] && x[1] <= c) || l.find(x => x[1] <= c * (sv ? .35 : 1)); if (x) { x[2](); return true; }
    };
    B.act = () => { // 한 번에 손가락 하나
      if (cardOn) { B.busy = 2.5; return closeCard(); }
      if (canUp()) { stageUp(); B.log.push([ST(), Date.now(), B.played, W.g.coin / I()]); B.busy = 2; return; }
      if (W.card && W.card.age > 4) { answerCard(R() < .6); B.busy = 1; return; }
      if (W.ev && W.ev.t0 > 1.5) { const o = W.ev.o.find(o => !o.hit && o.m.visible !== false); if (o) { const [x, y] = evXY(o); if (R() < .8) tapEvent(x, y); B.busy = .45; return; } }
      if (hasBld('runway') && T > (B.rt || 0)) { B.rt = T + 20; const own = r => RELICS.filter(o => o.from === r.id && !W.g.relics[o.id]).length, r = ROUTES.filter(r => ST() >= r.at).sort((a, b) => own(b) - own(a))[0]; if (own(r) && W.g.route !== r.id) { setRoute(r.id); B.busy = 3; return; } } // 기념품이 남은 마을로
      if (W.g.gift >= GIFT_LEN) { takeGift(); B.busy = 1; return; }
      if (ST() >= 18 && goals().some(g => g.g[0] === 'party' && !g.ok) && W.faith >= TOOL.party.cost && T > (B.pt || 0)) { W.faith -= TOOL.party.cost; party(); B.pt = T + 30; B.busy = 2; return; }
      const want = t => goals().some(g => g.g[0] === t && !g.ok), bare = () => { const s = farSpot(V.cx, V.cy, 30, 90); return s || { x: V.cx, y: V.cy + 20 }; };
      if (T > (B.gt || 0)) { B.gt = T + 6; if (want('call')) { summon(bare()); B.busy = 1.5; return; } if (want('law') && W.faith >= LAW_COST) { proclaim(LAWS[0].id); B.busy = 4; return; } if (want('sun') && W.faith >= TOOL.sun.cost) { W.faith -= TOOL.sun.cost; sunAuto(); sunDone(); B.busy = 2; return; } if (want('blow') && W.faith >= TOOL.blow.cost) { W.faith -= TOOL.blow.cost; blow(V.cx, V.cy); B.busy = 2; return; } if (want('stamp') && W.faith >= TOOL.stamp.cost) { W.faith -= TOOL.stamp.cost; stampAt(V.cx, V.cy); B.busy = 2; return; } if (want('clay') && W.faith >= TOOL.human.cost) { W.faith -= TOOL.human.cost; doPower('human', bare()); B.busy = 2; return; } }
      const s = allB().find(b => !b.built && b.len <= 130000); if (s) { tapSite(s); B.busy = .35; return; }
      if (T > (B.sh || 0)) { if (B.shop()) { B.busy = .8; return; } B.sh = T + 5; }
      const q = W.quests.find(q => T - q.born > 5); if (q) { if (R() < .85) finishQuest(q); else dropQuest(q); B.busy = 13; return; }
      const r = allB().filter(ripe); if (r.length) { for (const b of r.slice(0, 4)) collect(b); B.busy = .5; return; }
      B.busy = .5; B.idle = (B.idle || 0) + .5;
    };
    B.play = (min, budget) => { const t0 = __real(); let n = 0; while (B.left > 0 && ST() < B.to) { const dt = .1; __now += dt * 1000; T += dt; B.played += dt / 60; B.left -= dt; update(dt); __due(); floats.length = flies.length = 0; B.busy -= dt; if (B.busy <= 0) B.act(); if (!(++n % 40) && __real() - t0 > budget) break; } return B.left > 0 && ST() < B.to; };
  });
  await p.evaluate(async ([st, to]) => {
    B.to = to || MAX_ST; if (!st) return; await needCity(); while (cardOn) closeCard(); W.level = st - 1; W.g.cnt = {}; for (const c in CHAPS) if (c <= st) W.g.chs[c] = 1;
    for (const k of KINDS) { const d = BLD[k]; if (d.at >= st) continue; if (d.project) { W.g.done[k] = 1; continue; } for (let i = ofKind(k).length; i < d.max(st - 1); i++) { const s = d.fix ? spotFix(k) : autoSpot(k); if (s) { clearLand(k, s.x, s.y); newB(k, s.x, s.y, 1, { built: true }); } } for (const b of ofKind(k)) b.lv = Math.max(1, lvCap(k, st - 1) - (k === 'house' ? 2 : 1)); }
    while (popNow() < capacity()) addBaby(true); W.g.coin = 0; W.g.proj = null; econT = 0; buildTools(); updateHud(true);
  }, [FROM, TO]);
  const t0 = Date.now(), S = [[0, first]]; for (let d = 0; d < days; d++) for (const h of hours) { const at = d * 1440 + (h - 9) * 60; if (at > first + 5) S.push([at, len]); }
  const base = await p.evaluate(() => Date.now()); let fin = false;
  for (const [at, L] of S) {
    await p.evaluate(([at, base, L]) => { const n = base + at * 6e4; if (n > __now) { __now = n; __due(); const o = catchUp(); if (o.ms > 6e5 || o.day) showBack(o); } B.left = L * 60; }, [at, base, L]);
    while (await p.evaluate(() => B.play(0, 1500))) if (Date.now() - t0 > LIMIT) break;
    fin = await p.evaluate(() => ST() >= B.to); if (fin || Date.now() - t0 > LIMIT) break;
  }
  const r = await p.evaluate(base => ({ st: ST(), t: (Date.now() - base) / 6e4, played: B.played, idle: B.idle / 60, relic: relicN(), tot: W.g.tot, fail: B.fail, trips: W.g.trips, pop: popNow(), cap: capacity(), mood: W.g.mood | 0, goals: goals().map(g => g.txt + ' ' + g.have + '/' + g.need), coin: fmt(W.g.coin), inc: fmt(I()), log: B.log.map(l => [l[0], (l[1] - base) / 6e4, l[2], l[3]]) }), base);
  const f = m => m < 60 ? m.toFixed(1) + '분' : m < 2880 ? (m / 60).toFixed(1) + '시간' : (m / 1440).toFixed(2) + '일';
  console.log(`${name}: ${r.st}단계 ${fin ? '끝' : '중단'} ${f(r.t)}, 플레이 ${f(r.played)}, 할 일 없던 때 ${f(r.idle)}, 잡동사니 ${r.relic}, 인구 ${r.pop}/${r.cap}, 분당 ${r.inc}, 돈 ${r.coin}, 기분 ${r.mood}, 자리없음 ${r.fail || '-'}`);
  console.log(JSON.stringify(r.tot), r.goals.join(' / ')); console.log(r.log.map((l, i) => `${l[0]}:${f(l[1])}(+${(l[2] - (i ? r.log[i - 1][2] : 0)).toFixed(1)}분, 돈 ${l[3].toFixed(0)}분치)`).join('  ')); console.log(errs.slice(0, 5)); await b.close();
})();
