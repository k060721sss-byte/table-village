/* 탁자위의 마을 3D — 시작 · 끝 · 루프 · 부팅 */
'use strict';

/* ───────── 시작 / 끝 ───────── */
function startGame() {
  started = true; auInit(); W.lastAct = 0; hudCoin = W.g.coin;
  $('#start').classList.add('hide');
  const greet = (l, n = 3) => { const ps = W.people.filter(p => !p.gone && p.age >= 1); setTimeout(() => { for (let k = 0; k < Math.min(n, ps.length); k++) say(pick(ps), pick(l), 2.6, true); }, 900); };
  if (window.VISIT) { // 남의 탁자 구경
    log(K('<b>{n}</b>의 탁자에 놀러 왔다. 여기서 한 일은 저장되지 않는다.', { n: VISIT.god }), 'gold');
    greet(['손님이다!', '어느 마을에서 오셨어요?', '우리 영주님 친구인가 봐', '어서 오세요~']);
    setTimeout(() => tip('👀 남의 탁자예요. 무엇을 해도 주인의 마을은 바뀌지 않아요.', 5200), 2500);
  } else if (W.sessions > 1) { // 이어서 보기
    const moved = W.g.moved, o = catchUp(); delete W.g.moved;
    greet(['영주님이 돌아오셨다!', '오랜만이에요!', '하늘이 다시 밝아졌어', '보고 싶었어요']);
    if (moved) showCard(`<p class="kicker">${T2('탁자를 새로 닦았어요', 'We wiped the table')}</p><h2 class="ttl">${T2('마을이 달라졌어요', 'The village has changed')}</h2><p class="lead">${K2('이제 55단계까지 자라고, 집은 움막부터 시작해요. 법도 정할 수 있어요. {v}{v:은/는} <b>{n}단계</b>부터 이어집니다.', 'It now grows to stage 55, homes start as huts, and you can declare laws. {v} continues from <b>stage {n}</b>.', { v: V.name, n: ST() })}</p><p class="ms">${T2('이미 서 있는 건물은 예전에 지은 것들이에요.<br>차근차근 보고 싶으면 새로 시작해도 좋아요.', 'The buildings already here are from before.<br>You can also start fresh and see it from the beginning.')}</p><button class="btn" data-ok>${T2('이어서 하기', 'Continue')}</button><br><button class="linkbtn" id="mvNew">${tr('새 마을 만들기')}</button>`, () => { $('#mvNew').onclick = () => { closeCard(); askNew(); }; });
    else if (o.ms > 6e5 || o.day) setTimeout(() => showBack(o), 700);
    setTimeout(chapterCheck, 1200);
  } else {
    const [a, b] = W.people; W.sessions = 1;
    log(K('<b>{a}{a:과/와} {b}</b>{b:이/가} 탁자 위에서 눈을 떴다.', { a: a.name, b: b.name }));
    setTimeout(() => { say(a, '…여긴 어디지?', 2.5, true); }, 600);
    setTimeout(() => { say(b, T2('춥다… 집도 없고', 'It\'s cold… and no house'), 2.5, true); }, 2200);
    setTimeout(() => { pillar(V.cx, V.cy, 30, '#fff0b8', 2.4); W.lightFx = { x: V.cx, y: V.cy, r: 160, t: 1.6 }; SFX.bless(); W.handAt = { x: V.cx + 20, y: V.cy + 6, t: 2.4 }; say(a, T2('하늘에… 손이…?', 'In the sky… a hand…?'), 2.4, true); }, 4300);
    setTimeout(() => { for (const p of [a, b]) if (free(p)) p.kneel = 3; say(b, T2('여, 영주님이신가 봐!', 'It must be… our lord!'), 2.8, true); }, 6200);
  }
  W.shake = 8; SFX.thud(); updQuestUI(); updCardUI(); updateHud();
  camTween = { t: 0, from: { ...C3 }, to: { tx: V.cx, ty: V.cy + 8, dist: C3.fitD * (VW < 700 ? .26 + Math.min(.22, W.level * .014) : .36 + Math.min(.32, W.level * .02)), pitch: .9, yaw: 0 }, dur: 1.8 };
  burst(W.BW / 2, W.BH, 30, 'dust', () => ({ x: rand(0, W.BW), vx: rand(-20, 20), vy: rand(0, 15), vz: rand(10, 30), max: 1.2, s: 3, c: 'rgba(230,210,180,.6)' }));
}
function godTitle() {
  const s = W.st;
  const permits = s.permits || 0, denies = s.denies || 0;
  const kind = s.blesses * 3 + s.rain * .5 + s.seeds * .25 + s.sheep * .8 + s.humans * 2.5 + permits * 1.2;
  const wrath = s.bolts * 2 + s.meteors * 6 + s.wolves * 2.5 + s.kills * 1.5 + denies * 1.5;
  const play = s.throws * 1.6 + s.offtable * 3 + s.coffee * 5;
  const pop = popNow();
  const total = kind + wrath + play;
  if (total < 6) return ['낮잠 자는 영주', '하늘은 대체로 조용했다. 사람들은 알아서 잘 살았다.'];
  if (pop === 0) return wrath > kind ? ['폐허의 영주', '탁자 위에는 아무도 남지 않았다.'] : ['운이 없던 영주', '좋은 뜻이었다. 아마도.'];
  if (kind > 0 && wrath > 0 && Math.min(kind, wrath) / Math.max(kind, wrath) > .7) return ['변덕쟁이 영주', '사람들은 영주님을 따랐고, 동시에 무서워했다.'];
  const m = Math.max(kind, wrath, play);
  if (m === play) return s.coffee ? ['커피를 좋아하는 영주', '컵 근처에는 아무도 가지 않는다.'] : s.offtable ? ['중력을 가르치는 영주', '사람들은 탁자 끝을 두려워한다.'] : ['장난꾸러기 영주', '사람들은 하늘을 볼 때 조금 긴장한다.'];
  if (m === wrath) {
    const a = [[s.bolts * 2, ['번개 영주', '사람들은 맑은 날에도 하늘을 살핀다.']], [s.meteors * 6, ['하늘을 떨어뜨리는 영주', '불타는 돌은 전설이 되었다.']], [s.wolves * 2.5, ['늑대를 부리는 영주', '밤마다 문을 꼭 잠근다.']], [s.kills * 1.5, ['폭군', '사람들은 무릎부터 꿇는다.']], [denies * 1.5, ['깐깐한 영주', '사람들은 집 하나 지을 때도 눈치를 본다.']]];
    return a.sort((x, y) => y[0] - x[0])[0][1];
  }
  const a = [[s.rain * .5, ['단비 영주', '비가 오면 사람들은 하늘에 손을 흔든다.']], [s.blesses * 3, ['자비로운 영주', '사람들은 아침마다 깃발에 인사를 한다.']], [s.seeds * .25, ['숲의 영주', '마을은 나무 냄새가 난다.']], [s.sheep * .8, ['양치기 영주', '양이 사람보다 많아졌다.']], [s.humans * 2.5, ['흙을 빚는 영주', '사람들은 자기가 흙이었다는 걸 기억한다.']], [permits * 1.2, ['허락의 영주', '사람들은 뭘 짓든 먼저 영주님께 여쭌다.']]];
  return a.sort((x, y) => y[0] - x[0])[0][1];
}
function interview() {
  const s = W.st, alive = W.people.filter(p => p.age >= 1);
  if (!W.people.length) return null;
  const p = pick(alive.length ? alive : W.people);
  const opts = [];
  if (s.throws >= 3) opts.push('하늘에서 손이 내려와서 저를 집어 던졌어요. 근데 솔직히 좀 재밌었어요.');
  if (s.bolts >= 3) opts.push('번개 칠 때마다 무릎부터 꿇어요. 이제 습관이 됐어요.');
  if (s.meteors) opts.push('하늘이 무너져도 솟아날 구멍은… 운석이 만들어 주더라고요.');
  if ((s.permits || 0) >= 3) opts.push('집 하나 짓는 것도 영주님께 먼저 여쭤봐요. 허락해 주시면 정말 기뻐요.');
  if ((s.denies || 0) >= 1) opts.push('지난번엔 안 된다고 하셨어요. …영주님 뜻이니까요. 다음엔 되겠죠?');
  if (s.blesses >= 2) opts.push('우리 영주님은 좋은 분이에요. 아마도요.');
  if (s.rain > 15) opts.push('비가 오면 곡식이 쑥쑥 자라요. 영주님이 우리 편이에요.');
  if (s.wolves) opts.push('늑대는 왜 자꾸 하늘에서 떨어지는 거죠?');
  if (s.coffee) opts.push('검은 호수엔 절대 가까이 가지 마세요.');
  if (s.offtable) opts.push('탁자 끝에 가면 안 돼요. 거기서 돌아온 사람은 없어요.');
  if (s.seeds > 20) opts.push('자고 일어나면 나무가 생겨 있어요.');
  if (!opts.length) opts.push('영주님이요? 그런 분이 있긴 해요? 저흰 그냥 열심히 살았어요.');
  return { name: p.name, age: tr(p.age < 1 ? '아기' : '마을 사람'), text: tr(pick(opts)) };
}
function newGame(fresh, data) {
  if (W && W.ev) endEvent(true); endPlace(); C3.ready = false; camTween = null; seasonTint = null;
  const d = data || (!fresh && loadSave()); let ok = false;
  if (d) { try { restore(d); ok = true; } catch (e) { console.warn('저장 불러오기 실패', e); if (!data) { try { localStorage.setItem(SAVE_KEY + '_bad', JSON.stringify(d)); } catch (_) {} } else throw e; } }
  if (!ok) { genWorld(); W.found = {}; }
  if (W.g.moved) untangle();
  applySeason(); incMul = calcMul(false); incNow = totalInc(); lastEv = lastQ = ''; questT = 30; evT = 150; cardT = 90; // 켜자마자 일이 생기지 않게
  tool = 'hand'; buildTools(); build3D(); layout(); renderTerrain(); logEl.innerHTML = '';
}
function askNew() {
  if (!confirm(K('{n}{n:은/는} 사라지고 새 마을이 생겨요. 괜찮을까요?', { n: V.name }))) return;
  closeSheet(); clearSave(); newGame(true); if (started) { saveGame(); startGame(); } else showStart();
}
function showStart() {
  const has = !window.VISIT && (W.sessions > 1 || !!loadSave()), ci = $('#contInfo'), era = `<span class="lvb">${K('{n}단계', { n: ST() })} · ${eraName(ST())}</span>`;
  $('#goHome').classList.toggle('hide', !window.VISIT);
  const info = K('사람 {p}명 · 집 {h}채 · {d}일째', { p: popNow(), h: W.houses.filter(h => h.built).length, d: W.dayNum });
  if (window.VISIT) {
    ci.innerHTML = `<b></b>${era}<br><i></i> ${info}<br><small>${tr('놀러 온 손님은 무엇을 해도 주인의 마을이 바뀌지 않아요.')}</small>`;
    ci.querySelector('b').textContent = K('{n}의 탁자', { n: VISIT.god }); ci.querySelector('i').textContent = qt(V.name);
    $('#go').textContent = tr('놀러 들어가기');
  } else if (has) {
    const ms = nowMs() - W.g.seen, pj = W.g.proj || curSite();
    ci.innerHTML = `<b>${V.name}</b>${era}<br>${info}<br><small>${pj && nowMs() >= pj.t1 ? K2('🔨 {n}{n:이/가} 다 지어졌어요!', '🔨 The {n} is finished!', { n: BLD[pj.kind].name }) : ms > 6e5 ? awayLine() : tr('사람들이 당신을 기다리고 있어요.')}</small>${pj && nowMs() >= pj.t1 ? '' : goalLine()}`;
    $('#go').textContent = tr('이어서 다스리기');
  } else $('#go').textContent = tr('세상 시작하기');
  document.querySelectorAll('#start .lead, #start .how').forEach(e => e.classList.toggle('hide', !!has)); ci.classList.toggle('hide', !has && !window.VISIT); $('#fresh').classList.toggle('hide', !has);
  $('#start').classList.remove('hide');
}

/* ───────── 루프 ───────── */
let last = performance.now(), camTween = null;
function stepCam(dt) {
  if (!camTween) return;
  const c = camTween; c.t = Math.min(1, c.t + dt / c.dur); const e = c.t < .5 ? 2 * c.t * c.t : 1 - Math.pow(-2 * c.t + 2, 2) / 2;
  for (const k of ['tx', 'ty', 'dist', 'pitch', 'yaw']) C3[k] = lerp(c.from[k], c.to[k], e);
  camClamp();
  if (c.t >= 1) camTween = null;
}
function frame(now) {
  if (!W) { requestAnimationFrame(frame); return; }
  if (started && !paused) autoQ((now - last) / 1000);
  const dt = Math.min(.07, (now - last) / 1000); last = now; T = now / 1000;
  if (!paused) {
    stepCam(dt); camKeys(dt); updLook(dt);
    if (started) { update(dt); autosave(dt); autoUpload(dt); }
    else { updParts(dt); for (const s of W.shadows) s.x += s.v * dt * .5; if (W.dirty) renderTerrain(); }
    fxTick(dt);
    hudT -= dt; if (hudT <= 0) { hudT = .25; updateHud(); }
  }
  camApply(); render3D(dt); drawUI(dt);
  requestAnimationFrame(frame);
}
/* 화면 글자 번역: data-t는 안쪽 글자, data-ta는 title·aria-label·placeholder */
function i18nDom() {
  document.title = tr(document.title);
  $('#bBuildT').textContent = T2('짓기', 'Build'); $('#plOk').textContent = T2('여기!', 'Here!'); $('#plNo').textContent = T2('취소', 'Cancel');
  if (!EN_ON) return;
  document.querySelectorAll('[data-t]').forEach(el => { el.innerHTML = tr(el.innerHTML.trim()); });
  document.querySelectorAll('[data-ta]').forEach(el => ['title', 'aria-label', 'placeholder'].forEach(k => { if (el.hasAttribute(k)) el.setAttribute(k, tr(el.getAttribute(k))); }));
}
function langSwitch() {
  document.querySelectorAll('[data-lang]').forEach(b => {
    b.classList.toggle('on', b.dataset.lang === LANG);
    b.onclick = () => { if (b.dataset.lang === LANG) return; if (started) saveGame(); setLang(b.dataset.lang); };
  });
  // 언어가 바뀌면 (이 탭이든 다른 탭이든) 새로 불러온다. 게임 중이면 저장부터.
  document.addEventListener('langchange', () => { if (started && !window.VISIT) saveGame(); location.reload(); });
}
i18nDom(); langSwitch();
init3D();
window.__ready = (async () => { // index.html이 이걸 기다렸다가 시작 버튼을 켠다
  const vis = await readVisit();
  if (vis && vis.data) { try { newGame(false, vis.data); enterVisit(vis.info); } catch (e) { console.warn(e); window.VISIT = null; newGame(); toast('탁자를 펼치지 못했어요', 3000); } }
  else newGame();
  if (vis && (vis.mine || vis.error)) history.replaceState(null, '', location.pathname);
  if (vis && vis.error) toast(vis.error, 3500);
  if (vis && vis.mine) toast('🏠 내 탁자예요', 2000);
  layout(); showStart(); initShareUI();
})();
$('#go').addEventListener('click', startGame);
$('#fresh').addEventListener('click', askNew);
$('#bMenu').addEventListener('click', () => sheet && sheet.id === 'menu' ? closeSheet() : openMenu());
$('#bBuild').addEventListener('click', () => sheet && sheet.id === 'build' ? closeSheet() : openBuild());
$('#bRelic').addEventListener('click', openRelics);
$('#bGift').addEventListener('click', takeGift);
$('#shX').addEventListener('click', closeSheet);
$('#goals').addEventListener('click', e => { if (e.target.closest('#bUp')) return stageUp(); if (e.target.closest('[data-gt]')) return toggleGoals(); const g = e.target.closest('[data-g]'); if (g) pinGoal(+g.dataset.g); });
$('#proj').addEventListener('click', () => { const s = curSite(); if (!s) return; if (s.x !== undefined) camTo(s.x, s.y, .5); tip(T2('🙋 소원과 사건을 해결하면 공사가 앞당겨져요.', '🙋 Wishes and events speed up construction.'), 3000); });
$('#pq').addEventListener('click', () => { const p = W.card && W.card.p; if (p && !p.gone) camTo(p.x, p.y, .4); });
$('#pyes').addEventListener('click', () => answerCard(true));
$('#pno').addEventListener('click', () => answerCard(false));
$('#plOk').addEventListener('click', confirmPlace);
$('#plNo').addEventListener('click', () => { endPlace(); SFX.tick(); });
requestAnimationFrame(frame);
window.__tv = { toScreen, toWorld, C3, camClamp, camApply, get world3() { return world3; }, THREE, pause: v => { paused = v; }, get W() { return W; }, get V() { return V; }, snapshot, restore, saveGame, update };
