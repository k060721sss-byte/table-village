/* 탁자위의 마을 3D — 시작 · 끝 · 루프 · 부팅 */
'use strict';

/* ───────── 시작 / 끝 ───────── */
const TIPS = [
  '✋ 사람을 집어 들어 보세요. 휙 놓으면 던져져요.',
  '🌧️ 비를 내리면 나무와 곡식이 자라고, 불이 꺼져요.',
  '👑 충성심은 사람이 많을수록, 영주님을 따를수록 빨리 차요.',
  '⚡ 좋아서든 무서워서든, 충성은 충성이에요.',
  () => K('🔍 숨겨진 발견이 {n}개 있어요. 탁자 위도 살펴보세요.', { n: DISC.length }),
  '🏘️ 왼쪽 위 마을 등급을 누르면 다음 단계 조건이 보여요.',
  '💾 마을은 저장돼요. 다음에 와도 이어서 다스릴 수 있어요.',
  () => VW < 700 ? '🤏 빈 땅을 끌면 이동, 두 손가락으로 확대해요.' : '🖱️ 빈 땅을 끌거나 WASD·방향키로 이동, 휠로 확대해요.',
];
function startGame(resumed) {
  started = true; auInit();
  $('#start').classList.add('hide');
  W.lastAct = 0;
  if (window.VISIT) { // 남의 탁자 구경
    log(K('<b>{n}</b>의 탁자에 놀러 왔다. 여기서 한 일은 저장되지 않는다.', { n: VISIT.god }), 'gold');
    const ps = W.people.filter(p => !p.gone && p.age >= 1);
    setTimeout(() => { for (let k = 0; k < Math.min(3, ps.length); k++) say(pick(ps), pick(['손님이다!', '어느 마을에서 오셨어요?', '우리 영주님 친구인가 봐', '어서 오세요~']), 2.6, true); }, 900);
    setTimeout(() => tip('👀 남의 탁자예요. 무엇을 해도 주인의 마을은 바뀌지 않아요.', 5200), 2500);
  } else if (W.sessions > 1) { // 이어서 보기
    log(K('영주님이 다시 탁자 앞에 앉았다. ({n}번째 방문)', { n: W.sessions }), 'gold');
    const ps = W.people.filter(p => !p.gone && p.age >= 1);
    setTimeout(() => { for (let k = 0; k < Math.min(3, ps.length); k++) say(pick(ps), pick(['영주님이 돌아오셨다!', '오랜만이에요!', '하늘이 다시 밝아졌어', '보고 싶었어요']), 2.6, true); }, 900);
    const tips = TIPS.filter((t, i) => i >= 4);
    tips.forEach((t, i) => setTimeout(() => { if (!ended) tip(typeof t === 'function' ? t() : t, 5200); }, 2500 + i * 8000));
  } else {
    const [a, b] = W.people;
    log('태초에 <b>탁자</b>가 있었다.', '');
    setTimeout(() => log(K('<b>{a}{a:과/와} {b}</b>{b:이/가} 탁자 위에서 눈을 떴다.', { a: a.name, b: b.name }), ''), 1200);
    setTimeout(() => { say(a, '…여긴 어디지?', 2.5, true); }, 600);
    setTimeout(() => { say(b, '거대한 컵이 있어', 2.5, true); }, 2200);
    TIPS.forEach((t, i) => setTimeout(() => { if (!ended) tip(typeof t === 'function' ? t() : t, 5200); }, 1500 + i * 6500));
  }
  W.shake = 8; SFX.thud();
  camTween = { t: 0, from: { ...C3 }, to: { tx: V.cx, ty: V.cy + 10, dist: C3.fitD * (W.BW > 500 ? .5 : .5), pitch: .9, yaw: 0 }, dur: 1.8 };
  burst(W.BW / 2, W.BH, 30, 'dust', () => ({ x: rand(0, W.BW), vx: rand(-20, 20), vy: rand(0, 15), vz: rand(10, 30), max: 1.2, s: 3, c: 'rgba(230,210,180,.6)' }));
}
function godTitle() {
  const s = W.st;
  const permits = s.permits || 0, denies = s.denies || 0;
  const kind = s.blesses * 3 + s.rain * .5 + s.seeds * .25 + s.sheep * .8 + s.humans * 2.5 + permits * 1.2;
  const wrath = s.bolts * 2 + s.meteors * 6 + s.wolves * 2.5 + s.kills * 1.5 + denies * 1.5;
  const play = s.throws * 1.6 + s.offtable * 3 + s.coffee * 5;
  const pop = W.people.length;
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
  if (s.rain > 15) opts.push('비가 오면 곡식이 쑥쑥 자라요. 하늘이 우리 편이에요.');
  if (s.wolves) opts.push('늑대는 왜 자꾸 하늘에서 떨어지는 거죠?');
  if (s.coffee) opts.push('검은 호수엔 절대 가까이 가지 마세요.');
  if (s.offtable) opts.push('탁자 끝에 가면 안 돼요. 거기서 돌아온 사람은 없어요.');
  if (s.seeds > 20) opts.push('자고 일어나면 나무가 생겨 있어요.');
  if (!opts.length) opts.push('영주님이요? 그런 분이 있긴 해요? 저흰 그냥 열심히 살았어요.');
  return { name: p.name, age: tr(p.age < 1 ? '아기' : '마을 사람'), text: tr(pick(opts)) };
}
function endGame() {
  ended = true; endAct(true); W.cloud.on = false;
  const [title, sub] = godTitle().map(tr);
  const s = W.st, iv = interview();
  const big = W.chron.filter(c => c.kind && c.text).slice(-6);
  const nFound = Object.keys(found).length;
  const card = $('#endCard');
  card.innerHTML = `
    ${W.extended ? '' : `<p class="kicker">${tr('5분이 지났습니다')}</p>`}
    <p class="god-sub" style="margin:6px 0 0">${K('{n}의 사람들은 당신을', { n: V.name })}</p>
    <p class="god">${qt(title)}</p>
    <p class="god-sub">${tr(batchim(title) ? '이라 불렀다.' : '라 불렀다.')} ${sub}</p>
    <div class="grid">
      <div><b>${W.people.length}</b><span>${tr('지금 인구')}</span></div>
      <div><b>${s.maxPop}</b><span>${tr('최대 인구')}</span></div>
      <div><b>${s.births}</b><span>${tr('태어난 아기')}</span></div>
      <div><b>${W.houses.filter(h => h.built).length}</b><span>${tr('집')}</span></div>
      <div><b>${s.deaths}</b><span>${tr('떠난 사람')}</span></div>
      <div><b>${s.throws}</b><span>${tr('던진 횟수')}</span></div>
    </div>
    <p class="sec">${tr('마을 등급')}</p>
    <p class="lvline"><b>${K('{n}단계', { n: W.level + 1 })} · ${LEVELS[W.level].name}</b>${W.level + 1 < LEVELS.length ? ` → ${K('다음은 <b>{n}</b>', { n: LEVELS[W.level + 1].name })}` : ''}</p>
    ${W.level + 1 < LEVELS.length ? `<div class="lvbar">${levelNeeds(W.level + 1).map(n => `<span class="${n.have >= n.v ? 'ok' : ''}">${NEEDNAME[n.k]} ${Math.min(n.have, n.v)}/${n.v}</span>`).join('')}</div>` : ''}
    <p class="sec">${tr('인구 변화')}</p><canvas id="popGraph"></canvas>
    ${big.length ? `<p class="sec">${tr('연대기')}</p><div class="chron">${big.map(c => `<p><em>${c.d}</em>${c.text}</p>`).join('')}</div>` : ''}
    ${iv ? `<p class="sec">${tr('마을 사람 인터뷰')}</p><p class="quote">"${iv.text}"<small>— ${iv.name} (${iv.age})</small></p>` : ''}
    <p class="sec">${tr('발견')} ${nFound}/${DISC.length}</p>
    <div class="disc">${DISC.map(d => found[d[0]] ? `<span class="got" title="${d[2]}">${d[1]}</span>` : '<span>???</span>').join('')}</div>
    ${window.VISIT ? `<div class="btns">
      <button class="btn" id="more">${tr('5분만 더')}</button>
      <a class="btn sub" href="./">${tr('🏠 내 탁자로')}</a>
    </div>
    <p class="fine">${K('{n}의 탁자는 그대로예요. 여기서 한 일은 저장되지 않아요.', { n: VISIT.god })}</p>` : `<div class="btns">
      <button class="btn" id="more">${tr('5분만 더')}</button>
      <button class="btn sub" id="saveq">${tr('💾 저장하고 나가기')}</button>
      <button class="btn sub sm" id="share">${tr('📮 자랑하기')}</button>
      <button class="btn sub sm" id="copyRes">${tr('결과 복사')}</button>
      <button class="btn sub sm hide" data-gallery>${tr('🌍 구경하기')}</button>
    </div>
    <p class="fine">${tr('마을은 이 브라우저에 저장돼요. 다음에 와도 이어집니다.')}</p>
    <button class="linkbtn" id="again">${tr('새 마을 만들기')}</button>`}`;
  $('#end').classList.remove('hide');
  SFX.chime();
  // 그래프
  const g = $('#popGraph'), d = Math.min(2, devicePixelRatio || 1); g.width = g.clientWidth * d; g.height = 60 * d;
  const gx = g.getContext('2d'), hist = W.popHist.concat([W.people.length]), mx = Math.max(4, ...hist);
  gx.scale(d, d); const gw = g.clientWidth;
  gx.beginPath(); hist.forEach((v, i) => { const x = 8 + i / Math.max(1, hist.length - 1) * (gw - 16), y = 52 - v / mx * 42; i ? gx.lineTo(x, y) : gx.moveTo(x, y); });
  gx.strokeStyle = '#ff5a3c'; gx.lineWidth = 2.5; gx.lineJoin = 'round'; gx.stroke();
  gx.lineTo(gw - 8, 52); gx.lineTo(8, 52); gx.fillStyle = 'rgba(255,90,60,.12)'; gx.fill();
  gx.fillStyle = '#a0896c'; gx.font = '11px Jua, sans-serif'; gx.fillText(K('최고 {n}명', { n: mx }), 10, 12);
  $('#more').onclick = () => { $('#end').classList.add('hide'); W.limit = W.clock + GAME_LEN; W.extended++; ended = false; log(W.extended > 1 ? '…진짜 5분만 더.' : '5분만 더 지켜보기로 했다.', ''); };
  saveGame(); autoUpload();
  card.querySelectorAll('[data-gallery]').forEach(b => { b.classList.toggle('hide', !SRV); b.onclick = () => openGallery(); });
  if (window.VISIT) return;
  $('#share').onclick = openShare;
  $('#saveq').onclick = () => { ended = false; started = true; saveAndExit(); };
  $('#again').onclick = () => { if (!confirm(K('{n}{n:은/는} 사라지고 새 마을이 생겨요. 괜찮을까요?', { n: V.name }))) return; clearSave(); $('#end').classList.add('hide'); newGame(true); startGame(); };
  $('#copyRes').onclick = () => {
    const t = K('🏝️ 탁자위의 마을\n{v}의 사람들은 나를 「{t}」{t:이라/라} 불렀다.\n{l} ({k}단계) · 인구 {p}명 · 아기 {b}명 · 던진 횟수 {th}번 · 발견 {f}/{fd}', { v: V.name, t: title, l: LEVELS[W.level].name, k: W.level + 1, p: W.people.length, b: s.births, th: s.throws, f: nFound, fd: DISC.length }) + '\nhttps://5bunman.kr/table-village/';
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('📋 복사했어요')).catch(() => toast('복사가 안 돼요 🥲'));
  };
}
function newGame(fresh, data) {
  ended = false; C3.ready = false; camTween = null;
  const d = data || (!fresh && loadSave());
  if (d) { try { restore(d); } catch (e) { console.warn('저장 불러오기 실패', e); genWorld(); } } else genWorld();
  W.found = {}; build3D(); layout(); renderTerrain(); logEl.innerHTML = '';
  selectTool('hand', true);
}
function showStart() {
  const has = !window.VISIT && (W.sessions > 1 || !!loadSave());
  const ci = $('#contInfo');
  $('#goHome').classList.toggle('hide', !window.VISIT);
  if (window.VISIT) {
    ci.innerHTML = `<b>${K('{n}의 탁자', { n: VISIT.god })}</b><span class="lvb">${K('{n}단계', { n: W.level + 1 })} · ${LEVELS[W.level].name}</span><br>${qt(V.name)} ${K('사람 {p}명 · 집 {h}채 · {d}일째', { p: W.people.filter(p => !p.gone).length, h: W.houses.filter(h => h.built).length, d: W.dayNum })}<br><small>${tr('놀러 온 손님은 무엇을 해도 주인의 마을이 바뀌지 않아요.')}</small>`;
    $('#go').textContent = tr('놀러 들어가기'); ci.classList.remove('hide'); $('#fresh').classList.add('hide');
    $('#start').classList.remove('hide'); return;
  }
  if (has) {
    const pop = W.people.filter(p => !p.gone).length, days = W.dayNum;
    ci.innerHTML = `<b>${V.name}</b><span class="lvb">${K('{n}단계', { n: W.level + 1 })} · ${LEVELS[W.level].name}</span><br>${K('사람 {p}명 · 집 {h}채 · {d}일째', { p: pop, h: W.houses.filter(h => h.built).length, d: days })}<br><small>${tr('사람들이 당신을 기다리고 있어요.')}</small>`;
    $('#go').textContent = tr('이어서 다스리기');
  } else $('#go').textContent = tr('세상 시작하기');
  ci.classList.toggle('hide', !has); $('#fresh').classList.toggle('hide', !has);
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
  const dt = Math.min(.05, (now - last) / 1000); last = now; T = now / 1000;
  if (!paused) {
    stepCam(dt); camKeys(dt);
    if (started && !ended) { update(dt); autosave(dt); }
    else { updParts(dt); for (const s of W.shadows) s.x += s.v * dt * .5; if (W.dirty) renderTerrain(); }
    fxTick(dt);
    hudT -= dt; if (hudT <= 0) { hudT = .25; updateHud(); }
  }
  camApply(); render3D(dt); drawUI();
  requestAnimationFrame(frame);
}
/* 화면 글자 번역: data-t는 안쪽 글자, data-ta는 title·aria-label·placeholder */
function i18nDom() {
  document.title = tr(document.title);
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
buildTools();
init3D();
(async () => {
  const vis = await readVisit();
  if (vis && vis.data) { try { newGame(false, vis.data); enterVisit(vis.info); } catch (e) { console.warn(e); window.VISIT = null; newGame(); toast('탁자를 펼치지 못했어요', 3000); } }
  else newGame();
  if (vis && (vis.mine || vis.error)) history.replaceState(null, '', location.pathname);
  if (vis && vis.error) toast(vis.error, 3500);
  if (vis && vis.mine) toast('🏠 내 탁자예요', 2000);
  layout(); showStart(); initShareUI();
})();
$('#go').addEventListener('click', () => { auInit(); if (ended) { ended = false; W.limit = W.clock + GAME_LEN; } startGame(); });
$('#fresh').addEventListener('click', () => { if (!confirm(K('{n}{n:은/는} 사라지고 새 마을이 생겨요. 괜찮을까요?', { n: V.name }))) return; clearSave(); newGame(true); showStart(); });
$('#lvPill').addEventListener('click', () => { $('#lvPill').classList.toggle('open'); SFX.tick(); });
$('#pq').addEventListener('click', focusAsk);
$('#saveExit').addEventListener('click', saveAndExit);
$('#pyes').addEventListener('click', () => { const s = pendingAsks()[0]; if (s) approve(s); });
$('#pno').addEventListener('click', () => { const s = pendingAsks()[0]; if (s) deny(s); });
requestAnimationFrame(frame);
window.__tv = { toScreen, toWorld, C3, camClamp, camApply, get world3() { return world3; }, THREE, pause: v => { paused = v; }, get W() { return W; }, get V() { return V; }, update, startGame, endGame, doPower, saveGame, snapshot, restore, growTable, checkLevel, shareLink, pack, unpack, uploadMine, openGallery, camTo: o => { camTween = null; Object.assign(C3, o); camClamp(); }, get level() { return W.level; }, set level(v) { W.level = v; }, lightning, bless, selectTool, spend: c => spend(c) };
