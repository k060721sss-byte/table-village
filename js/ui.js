/* 탁자위의 마을 — 화면: 기록 · 도구 줄 · 목표 · 소원 · 짓기 창 · 카드 · 길잡이 · 시간 · 파티클 · 말풍선 */
'use strict';

/* ───────── 알림 ───────── */
const logEl = $('#log');
function dayStr() { return K('{n}일째', { n: W.dayNum }); }
function log(text, kind = '', key = null, cd = 0) {
  if (key) { if (W.logCd[key] && W.clock < W.logCd[key]) return; W.logCd[key] = W.clock + cd; }
  text = tr(text);
  W.chron.push({ d: dayStr(), text, kind }); if (W.chron.length > 200) W.chron.splice(0, 100);
  if (!started) return;
  const d = document.createElement('div'); if (kind) d.className = kind;
  d.innerHTML = text; logEl.appendChild(d);
  while (logEl.children.length > 3) logEl.firstChild.remove();
  setTimeout(() => d.remove(), 6500);
}
let toastT = 0;
function toast(html, ms = 1600) { html = tr(html); const t = $('#toast'); t.innerHTML = html; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
let tipT = 0;
function tip(text, ms = 4200) { text = tr(text); const t = $('#tip'); if (t.textContent !== text) t.textContent = text; t.classList.add('show'); clearTimeout(tipT); tipT = setTimeout(() => t.classList.remove('show'), ms); }
function discover(id) {
  if (W.found && W.found[id]) return;
  W.found = W.found || {}; W.found[id] = 1;
  const d = DISC.find(x => x[0] === id); if (!d || window.VISIT) return;
  const isNew = !found[id];
  found[id] = 1; try { localStorage.setItem('tv_disc_v1', JSON.stringify(found)); } catch (e) {}
  if (isNew) setTimeout(() => log(K2('🔍 발견! <b>{a}</b> · {b}', '🔍 Discovery! <b>{a}</b> · {b}', { a: d[1], b: d[2] }), 'gold'), 300);
}

/* ───────── 도구 줄 ───────── */
const openTools = () => TOOLS.filter(t => t.at <= ST());
function buildTools() {
  const row = $('#toolRow'); row.innerHTML = ''; TOOLS.forEach(t => { t.el = null; });
  openTools().forEach((t, i) => {
    const b = document.createElement('button'); b.className = 'tool' + (t.at > 1 && t.at === ST() ? ' new' : ''); b.dataset.id = t.id;
    b.innerHTML = `<span class="key">${i < 10 ? (i + 1) % 10 : ''}</span><span class="ic">${t.ico}</span><span class="nm">${t.name}</span><span class="co">${t.cost ? '👑' + t.cost + (t.per || '') : tr('무료')}</span>`;
    b.addEventListener('click', e => { selectTool(t.id); if (e.detail) b.blur(); }); // 마우스로 누른 뒤 검은 테두리가 남지 않게
    row.appendChild(b); t.el = b;
  });
  if (tool && !TOOL[tool].el) tool = 'hand';
  if (tool === 'law') tool = 'hand'; if (tool) selectTool(tool, true);
}
function selectTool(id, quiet) {
  if (!TOOL[id].el) return;
  if (id === 'law') { TOOL.law.el.classList.remove('new'); if (sheet && sheet.id === 'law') closeSheet(); else openLaw(); return; }
  const mark = () => TOOLS.forEach(t => { if (t.el) t.el.classList.toggle('on', t.id === tool); });
  if (!quiet && id === tool) { tool = null; mark(); SFX.tick(); return; }
  tool = id; mark(); TOOL[id].el.classList.remove('new');
  if (!quiet) { tip(TOOL[id].desc, 3200); SFX.tick(); }
}
const shake = (e, c) => { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
function spend(c, toolId) {
  if (W.faith < c) {
    toast('👑 충성심이 부족해요<small>사람이 많을수록, 영주님을 따를수록 빨리 차요</small>');
    shake($('#faithPill'), 'flash'); if (toolId) shake(TOOL[toolId].el, 'nope');
    return false;
  }
  W.faith -= c; return true;
}

/* ───────── 머리글 ───────── */
let hudT = 0;
const setTxt = (e, t) => { if (e.textContent !== String(t)) e.textContent = t; };
const setHtml = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } };
const moodIco = m => m >= 80 ? '😆' : m >= 60 ? '😊' : m >= 40 ? '🙂' : m >= 20 ? '😟' : '😡';
function updateHud() {
  const g = W.g, st = ST(), S = season();
  setTxt($('#lvNum'), st); setTxt($('#lvName'), eraName(st));
  setTxt($('#cInc'), '+' + fmt(incNow) + T2('/분', '/min')); $('#cInc').classList.toggle('long', $('#cInc').textContent.length > 6);
  setTxt($('#sPop'), popNow()); setTxt($('#sCap'), '/' + capacity());
  setTxt($('#sMood'), `${moodIco(g.mood)} ${Math.round(g.mood)}`);
  $('#sMood').classList.toggle('hide', st < 5);
  setTxt($('#sSeason'), S.ico); $('#sSeason').title = `${S.name} · ${S.eff}`; $('#sSeason').classList.toggle('hide', st < 5);
  $('#fBar').style.width = (W.faith / maxFaith() * 100) + '%'; setTxt($('#fVal'), Math.floor(W.faith));
  TOOLS.forEach(t => t.el && t.el.classList.toggle('poor', W.faith < t.cost));
  setHtml($('#buffs'), g.buffs.filter(b => b.t > nowMs()).map(b => `<span class="pill buff">${b.ico} ×${b.m} <small>${dur(b.t - nowMs())}</small></span>`).join(''));
  if (window.VISIT) return;
  updGoals();
  const gf = $('#bGift'), ok = g.gift >= GIFT_LEN; gf.classList.toggle('ready', ok); gf.classList.toggle('hide', st < 2);
  setTxt($('#giftT'), ok ? T2('받기', 'Open') : dur((GIFT_LEN - g.gift) * 1000)); gf.style.setProperty('--p', clamp(g.gift / GIFT_LEN, 0, 1));
  $('#bRelic').classList.toggle('hide', !relicN() && st < 5);
  const can = KINDS.some(k => (canBuildMore(k) && !(BLD[k].min >= .5 && curSite()) && g.coin >= buildCost(k)) || (lowest(k) && g.coin >= costOf(k, lowest(k).lv + 1)));
  $('#bBuild').classList.toggle('can', can);
  for (const q of W.quests) if (q.el) { q.el.style.setProperty('--p', clamp(q.t / q.max, 0, 1)); q.el.classList.toggle('hurry', q.t < 12); }
  if (sheet && sheet.live) sheet.live();
}
function updGoals() {
  const st = ST(), box = $('#goals'); if (st >= MAX_ST) { box.classList.add('hide'); return; }
  const gl = goals(), up = canUp(), site = curSite(); box.classList.remove('hide');
  let h = `<div class="gh">${K2('{n}단계까지', 'To stage {n}', { n: st + 1 })} <b>${gl.filter(g => g.ok).length}/${gl.length}</b></div>`;
  h += gl.map((g, i) => `<button class="goal${g.ok ? ' ok' : ''}" data-g="${i}"><i>${g.ok ? '✅' : g.ico}</i><span>${g.txt}</span>${g.need > 1 && !g.ok ? `<em>${g.have}/${g.need}</em>` : ''}</button>`).join('');
  if (up) h += `<button class="btn up" id="bUp">👑 ${K2('{n}단계 선포!', 'Proclaim stage {n}!', { n: st + 1 })}</button>`;
  setHtml(box, h); box.classList.toggle('ready', up);
  const pj = $('#proj'); pj.classList.toggle('hide', !site);
  if (site) { const p = clamp((nowMs() - site.t0) / Math.max(1, site.t1 - site.t0), 0, 1); setTxt($('#pjIco'), BLD[site.kind].ico); setTxt($('#pjName'), BLD[site.kind].name); setTxt($('#pjT'), dur(site.t1 - nowMs())); $('#pjBar').style.width = p * 100 + '%'; }
}
function goalTap(i) {
  const s = goals()[i]; if (!s || s.ok) return; const [t, a] = s.g; SFX.tick();
  if (t === 'n' || t === 'lv') return openBuild(a);
  if (t === 'hl') return openBuild('house'); if (t === 'fl') return openBuild('field');
  if (t === 'pop') { tip(T2('👥 집이 늘고 레벨이 오르면 식구가 늘어요. 흙으로 사람을 빚을 수도 있어요.', '👥 More and better houses bring more villagers. You can also mold one from clay.')); return openBuild('house'); }
  if (t === 'req') { if (W.quests[0]) return focusQuest(W.quests[0]); return tip(T2('🙏 곧 누군가 하늘에 대고 소원을 빌 거예요.', '🙏 Someone will make a wish soon.')); }
  if (t === 'call') { selectTool('hand', true); return tip(T2('👆 손 도구로 빈 땅을 누르세요. 다들 달려와 엎드려요.', '👆 Tap empty ground with the hand. They come running.')); }
  if (t === 'law') return openLaw();
  if (t === 'sun') { selectTool('sun', true); return tip(T2('☀️ 화면을 꾹 누른 채 옆으로 미세요. 해가 따라와요.', '☀️ Press and drag sideways. The sun follows.')); }
  if (t === 'clay') { selectTool('human', true); return tip(TOOL.human.desc); }
  if (t === 'evt') return tip(T2('🐾 탁자 위로 뭔가 떨어지면 톡톡 두드리세요. 곧 와요.', '🐾 When something lands on the table, tap it. Any minute now.'));
  if (t === 'card') return tip(T2('📜 곧 누군가 청을 올릴 거예요. 허가하거나 거절하세요.', '📜 A petition is coming. Grant it or deny it.'));
  if (t === 'relic') return tip(T2('🧸 소원과 탁자 사건을 해결하면 가끔 나와요. 하루에 하나는 꼭 드려요.', '🧸 Wishes and table events drop these sometimes. You get one every day.'));
  if (t === 'party') { selectTool('party', true); return tip(TOOL.party.desc); }
  tip(T2('🪙 건물 위에 뜬 동전을 누르거나 쓸어 담으세요.', '🪙 Tap or swipe the coins above buildings.'));
}
function updQuestUI() {
  const box = $('#quests'); box.innerHTML = '';
  for (const q of W.quests) {
    const b = document.createElement('button'); b.className = 'quest'; b.innerHTML = `<i>${q.ico}</i><span>${q.txt}</span>${q.need > 1 ? `<em>${Math.min(q.need, Math.floor(q.prog))}/${Math.ceil(q.need)}</em>` : ''}`;
    if (q.type === 'rain') b.querySelector('em')?.remove();
    b.addEventListener('click', () => { SFX.tick(); focusQuest(q); }); box.appendChild(b); q.el = b; b.style.setProperty('--p', clamp(q.t / q.max, 0, 1));
  }
}
function updCardUI() {
  const k = W.card, box = $('#permit'); box.classList.toggle('hide', !k); document.body.classList.toggle('permitOn', !!k); if (!k) return;
  $('#pq').textContent = fillT(k.c.q, { n: k.n }); $('#pyes').textContent = k.c.la || T2('허가', 'Grant'); $('#pno').textContent = k.c.lb || T2('거절', 'Deny');
}

/* ───────── 창 (짓기 · 건물 · 잡동사니 · 메뉴) ───────── */
let sheet = null, hold = null;
function openSheet(id, title, html, live) {
  if (placing) endPlace(); sheet = { id, live }; $('#shT').innerHTML = title; const b = $('#shB'); b.innerHTML = html; b.scrollTop = 0; $('#sheet').classList.remove('hide'); document.body.classList.add('sheetOn'); SFX.tick(); if (live) live();
}
function closeSheet() { sheet = null; hold = null; $('#sheet').classList.add('hide'); document.body.classList.remove('sheetOn'); }
const price = c => `<b class="pr${W.g.coin >= c ? '' : ' no'}">🪙 ${fmt(c)}</b>`;
const goalKinds = () => new Set(goals().filter(g => !g.ok).map(g => g.g[0] === 'hl' || g.g[0] === 'pop' ? 'house' : g.g[0] === 'fl' ? 'field' : g.g[1]));
function buildRow(k) {
  const D = BLD[k], l = ofKind(k), n = l.length, more = canBuildMore(k), low = D.project ? null : lowest(k), site = curSite(), many = D.max(MAX_ST) > 1 && !D.project;
  let st = '', act = '';
  if (D.project) st = W.g.done[k] ? T2('완료', 'Done') : W.g.proj && W.g.proj.kind === k ? dur(W.g.proj.t1 - nowMs()) : '';
  else if (many) st = `${n}/${D.max(ST())}`; else if (n) st = l[0].built ? `Lv.${l[0].lv}` : dur(l[0].t1 - nowMs());
  if (more) { const c = buildCost(k), busy = D.min >= .5 && site; act += `<button class="act new${busy ? ' busy' : W.g.coin < c ? ' poor' : ''}" data-build="${k}">${busy ? T2('다른 공사 중', 'Busy building') : D.project ? T2('시작', 'Start') : many && n ? T2('하나 더', 'One more') : T2('짓기', 'Build')}${price(c)}${D.min >= .5 ? `<small>🔨 ${dur(buildMs(k))}</small>` : ''}</button>`; }
  if (low) { const c = costOf(k, low.lv + 1), up = incOf(Object.assign({}, low, { lv: low.lv + 1 })) - incOf(low); act += `<button class="act${W.g.coin < c ? ' poor' : ''}" data-up="${k}">Lv.${low.lv}→${low.lv + 1}${price(c)}${up > 0 ? `<small>+${fmt(up)}${T2('/분', '/min')}</small>` : ''}</button>`; }
  else if (!more && n && !D.project && l.every(b => b.built)) act = `<span class="maxed">${ST() >= MAX_ST ? T2('다 올렸어요', 'Maxed') : T2('다음 단계에서', 'Next stage')}</span>`;
  return `<i class="bi">${D.ico}</i><div class="bt"><b>${D.name}</b> <small>${st}</small><p>${D.eff}</p></div><div class="ba">${act}</div>`;
}
function openBuild(focus) {
  const st = ST(), gk = goalKinds(), list = KINDS.filter(k => BLD[k].at <= st && !(BLD[k].project && W.g.done[k]));
  list.sort((a, b) => (gk.has(b) - gk.has(a)) || ((canBuildMore(b) && BLD[b].max(MAX_ST) === 1) - (canBuildMore(a) && BLD[a].max(MAX_ST) === 1)) || BLD[b].at - BLD[a].at);
  if (focus && list.includes(focus)) { list.splice(list.indexOf(focus), 1); list.unshift(focus); }
  const nx = KINDS.find(k => BLD[k].at > st);
  openSheet('build', T2('🔨 짓기', '🔨 Build'), list.map(k => `<div class="brow${gk.has(k) ? ' want' : ''}" data-k="${k}"></div>`).join('') + (nx ? `<div class="brow lock"><i class="bi">🔒</i><div class="bt"><b>${BLD[nx].name}</b><p>${K2('{n}단계에 열려요', 'Unlocks at stage {n}', { n: BLD[nx].at })}</p></div></div>` : ''),
    () => document.querySelectorAll('#shB .brow[data-k]').forEach(e => setHtml(e, buildRow(e.dataset.k))));
}
function openInfo(b) {
  const D = BLD[b.kind];
  openSheet('info', `${D.ico} ${b.kind === 'mini' ? T2('작은 탁자', 'The Small Table') : D.name}`, `<div class="info"></div>`, () => {
    if (b.gone || !allB().includes(b)) return closeSheet();
    const cap = lvCap(b.kind, ST()), v = incOf(b), who = b.kind === 'house' ? W.people.filter(p => p.home === b && !p.gone).map(p => p.name).join(', ') : '';
    let h = `<p class="lvx">Lv.<b>${b.lv}</b> <small>/ ${cap}</small></p><p>${b.kind === 'mini' ? T2('아주 작은 사람들이 아주 작은 커피잔을 올려다보고 있다.', 'Very small people are looking up at a very small mug.') : D.eff}</p>`;
    if (v) h += `<p>🪙 ${fmt(v)}${T2('/분', '/min')}</p>`; if (who) h += `<p>👥 ${who}</p>`;
    h += '<div class="btns">';
    if (b.lv < cap) { const c = costOf(b.kind, b.lv + 1); h += `<button class="btn sm${W.g.coin < c ? ' poor' : ''}" data-upb="1">⬆ ${T2('레벨 올리기', 'Level up')} 🪙 ${fmt(c)}</button>`; }
    h += `<button class="btn sub sm" data-move="1">✋ ${T2('옮기기', 'Move')}</button></div>`;
    setHtml($('#shB .info'), h);
  });
  sheet.b = b;
}
function openRelics() {
  const g = W.g, cell = r => g.relics[r.id] ? `<button class="rel" data-r="${r.id}"><i>${r.ico}</i><span>${r.name}</span>${g.relics[r.id] > 1 ? `<em>×${g.relics[r.id]}</em>` : ''}</button>` : `<span class="rel no"><i>?</i><span>???</span></span>`;
  openSheet('relic', `🧸 ${T2('잡동사니', 'Junk')} ${relicN()}/${RELICS.length}`, `<p class="rd" id="relD">${K2('탁자 가장자리에 놓여요. 하나마다 세금 +2%, 지금 +{n}%', 'They sit along the table edge. Taxes +2% each, now +{n}%', { n: Math.round(relicPow() * 2) })}</p>`
    + Object.entries(RSETS).map(([id, s]) => { const l = RELICS.filter(r => r.set === id), n = l.filter(r => g.relics[r.id]).length; return `<div class="rset${n === l.length ? ' full' : ''}"><h4>${s.name} <small>${n}/${l.length} · ${s.eff}</small></h4><div class="rels">${l.map(cell).join('')}</div></div>`; }).join('')
    + `<div class="rset"><h4>${tr('발견')} <small>${Object.keys(found).length}/${DISC.length}</small></h4><div class="disc">${DISC.map(d => found[d[0]] ? `<span class="got" title="${d[2]}">${d[1]}</span>` : '<span>???</span>').join('')}</div></div>`);
}
function openMenu() {
  const g = W.g, S = season(), N = seasonNext(), [t, sub] = godTitle().map(tr), v = !!window.VISIT;
  openSheet('menu', `${V.name}`, `<p class="mt">${K2('사람들은 당신을 <b>{t}</b>{t:이라/라} 부른다', 'They call you <b>{t}</b>', { t: qt(t) })}<small>${sub}</small></p>
    <p class="ms">${S.ico} <b>${S.name}</b> ${S.eff} <small>${K2('내일은 {n}', 'Tomorrow: {n}', { n: `${N.ico} ${N.name}` })}</small></p>
    <div class="grid"><div><b>${fmt(g.tot.coin)}</b><span>${T2('걷은 세금', 'Taxes')}</span></div><div><b>${g.tot.req}</b><span>${T2('들어준 소원', 'Wishes')}</span></div><div><b>${g.tot.evt}</b><span>${T2('탁자 사건', 'Events')}</span></div><div><b>${W.st.births}</b><span>${tr('태어난 아기')}</span></div><div><b>${W.st.throws}</b><span>${tr('던진 횟수')}</span></div><div><b>${g.stamps}</b><span>${T2('들른 날', 'Days visited')}</span></div></div>
    <div class="mbtns">${v ? '' : `<button class="btn sub sm" data-m="save">${tr('💾 저장하고 나가기')}</button><button class="btn sub sm" data-m="share">${tr('📮 자랑하기')}</button>`}
    ${SRV ? `<button class="btn sub sm" data-m="gal">${tr('🌍 구경하기')}</button>` : ''}<button class="btn sub sm" data-m="lang">${T2('🌐 English', '🌐 한국어')}</button>${v ? `<a class="btn sub sm" href="./">${tr('🏠 내 탁자로')}</a>` : ''}</div>
    ${v ? '' : `<button class="linkbtn" data-m="new">${tr('새 마을 만들기')}</button>`}`);
}
function tryUpgrade(k) { const b = lowest(k); if (b && upgrade(b)) { const s = toScreen(b.x, b.y, groundH(b.x, b.y) + bTop(b)); floatTxt(s.x, s.y, `Lv.${b.lv}`, '#ffe07a', 17); updateHud(); return true; } return false; }
$('#shB').addEventListener('pointerdown', e => { // 꾹 누르면 계속 올라간다
  const u = e.target.closest('[data-up]'), ub = e.target.closest('[data-upb]'); if (!u && !ub) return;
  const b = sheet.b, fn = () => u ? tryUpgrade(u.dataset.up) : upgrade(b) && (updateHud(), true), mine = hold = {}; let sx = e.clientX, sy = e.clientY, fired = false;
  const step = (d) => setTimeout(() => { if (hold !== mine) return; fired = true; if (fn()) step(Math.max(70, d * .86)); else hold = null; }, d);
  const end = ev => { removeEventListener('pointerup', end); removeEventListener('pointercancel', end); if (hold === mine) { hold = null; if (!fired && ev.type === 'pointerup' && hyp(ev.clientX - sx, ev.clientY - sy) < 12) fn(); } };
  addEventListener('pointerup', end); addEventListener('pointercancel', end); step(380);
});
$('#shB').addEventListener('click', e => {
  const q = s => e.target.closest(s); let t;
  if ((t = q('[data-build]'))) askBuild(t.dataset.build);
  else if ((t = q('[data-law]'))) proclaim(t.dataset.law);
  else if (q('[data-move]')) startPlace(sheet.b.kind, sheet.b);
  else if ((t = q('[data-r]'))) { const r = RELIC[t.dataset.r]; $('#relD').innerHTML = `${r.ico} <b>${r.name}</b> ${r.desc}`; $('#shB').scrollTop = 0; SFX.tick(); }
  else if ((t = q('[data-m]'))) ({ save: saveAndExit, share: () => { closeSheet(); openShare(); }, gal: () => { closeSheet(); openGallery(); }, lang: () => { saveGame(); setLang(EN_ON ? 'ko' : 'en'); }, new: askNew })[t.dataset.m]();
});

/* ───────── 카드 (단계 올림 · 돌아온 날 · 끝) ───────── */
const cardQ = []; let cardOn = false;
function showCard(html, onOpen, onClose) { cardQ.push({ html, onOpen, onClose }); nextCard(); }
function nextCard() {
  if (cardOn || !cardQ.length) return; const c = cardQ.shift(); cardOn = c; closeSheet(); endPlace();
  $('#endCard').innerHTML = c.html; $('#end').classList.remove('hide'); $('#endCard').scrollTop = 0; if (c.onOpen) c.onOpen();
}
function closeCard() { const c = cardOn; cardOn = false; $('#end').classList.add('hide'); if (c && c.onClose) c.onClose(); setTimeout(nextCard, 500); }
$('#endCard').addEventListener('click', e => { if (e.target.closest('[data-ok]')) closeCard(); });
const li = n => `<li><i>${n[0]}</i><div><b>${n[1]}</b><small>${n[2]}</small></div></li>`;
function showStage(st, gift) {
  const era = eraIdx(st) !== eraIdx(st - 1), news = newsOf(st), nx = newsOf(st + 1);
  showCard(`<p class="kicker">${V.name}</p><p class="big-st">${K('{n}단계', { n: st })}</p>${era ? `<p class="era">${eraName(st)}</p><p class="ms">${K2('사람들은 이제 당신을 <b>「{n}」</b>{n:이라/라} 부른다', 'They now call you <b>“{n}”</b>', { n: CALLS[eraIdx(st)] })}</p>` : ''}
    <p class="god-sub">🪙 +${fmt(gift)} · 👑 ${T2('가득', 'full')}</p>
    ${news.length ? `<p class="sec">${T2('새로 열렸어요', 'Unlocked')}</p><ul class="news">${news.map(li).join('')}</ul>` : ''}
    ${nx.length ? `<p class="teaser">${T2('다음 단계에는', 'Next stage')} <b>${nx.map(n => n[0]).join(' ')}</b></p>` : ''}
    <button class="btn" data-ok>${T2('그리하라', 'So be it')}</button>`, null, () => { const k = KINDS.find(k => BLD[k].at === st); if (k && st <= 6) shake($('#bBuild'), 'nudge'); });
}
let relT = 0;
function showRelic(r, isNew) {
  const e = $('#relPop'); e.innerHTML = `<i>${r.ico}</i><b>${r.name}</b><span>${r.desc}</span><small>${isNew ? T2('새 잡동사니 · 세금 +2%', 'New junk · taxes +2%') : T2('하나 더 · 세금 +1%', 'One more · taxes +1%')}</small>`;
  e.classList.remove('hide'); shake(e, 'in'); clearTimeout(relT); relT = setTimeout(() => e.classList.add('hide'), 3800);
}
function showBack(o) {
  const g = W.g, day = o.day, sun = (g.stamps - 1) % 7 + 1, S = season(), N = seasonNext(), long = o.ms > 6e5;
  const nm = W.people.filter(p => !p.gone && p.age >= 1), a = nm.length ? pick(nm).name : V.name, b = nm.length > 1 ? pick(nm.filter(p => p.name !== a)).name : a;
  const lines = long ? AWAY.slice().sort(() => R() - .5).slice(0, 2).map(t => fillT(t, { n: a, m: b })) : [], bonus = day ? (sun === 7 ? 40 : 10) : 0;
  showCard(`<p class="kicker">${long ? K2('{t} 만이에요', 'You were away {t}', { t: dur(o.ms) }) : T2('날이 바뀌었어요', 'A new day')}</p>
    <h2 class="ttl">${day ? K2('{n}일째 되는 날', 'Day {n} at the table', { n: g.stamps }) : T2('영주님이 돌아오셨다!', 'The lord is back!')}</h2>
    ${day ? `<div class="stamps">${[1, 2, 3, 4, 5, 6, 7].map(k => `<span class="${k <= sun ? 'on' : ''}">${k === 7 ? '🎁' : k <= sun ? '☕' : k}</span>`).join('')}</div><p class="ms">${S.ico} <b>${S.name}</b> ${S.eff}<br><small>${K2('내일은 {n}', 'Tomorrow: {n}', { n: `${N.ico} ${N.name} · ${N.eff}` })}</small></p>` : ''}
    ${lines.length ? `<div class="chron">${lines.map(l => `<p>${l}</p>`).join('')}</div>` : ''}
    ${o.done && o.done.length ? `<p class="bk">🔨 ${K2('다 지었어요: <b>{n}</b>', 'Finished: <b>{n}</b>', { n: o.done.join(', ') })}</p>` : ''}${o.born ? `<p class="bk">👶 ${K2('식구가 {n}명 늘었어요', '{n} new villagers', { n: o.born })}</p>` : ''}
    ${o.sum > 1 ? `<p class="bigcoin">🪙 ${fmt(o.sum)}</p>${o.full ? `<p class="fine">${T2('세금 창고가 가득 찼어요. 창고를 올리면 더 오래 쌓여요.', 'The tax chest was full. A bigger storehouse holds more.')}</p>` : ''}` : ''}
    ${o.ms > 6 * 36e5 ? `<p class="bk">💤 ${T2('푹 쉬셨으니 8분 동안 세금 두 배', 'Well rested: double taxes for 8 minutes')}</p>` : ''}
    <button class="btn" data-ok>${o.sum > 1 ? T2('모두 걷기', 'Collect all') : T2('받기', 'Collect')}</button>`, null, () => {
    if (o.sum > 1) { sweepAll(0, 45); SFX.jackpot(); }
    if (day) { reward(bonus, VW / 2, VH * .4, 12); setTimeout(() => gainRelic(), 1300); }
    saveGame();
  });
}
function ending() {
  discover('mini'); const g = W.g, ms = g.end > 1 ? g.end - g.hist[1] : nowMs() - g.hist[1], [title, sub] = godTitle().map(tr), iv = interview(); if (g.end === 1) g.end = nowMs();
  const d = ms / 864e5, tm = d >= 1 ? K2('{d}일 {h}시간', '{d}d {h}h', { d: Math.floor(d), h: Math.floor(d % 1 * 24) }) : dur(ms);
  camTween = null; const m = W.blds.find(b => b.kind === 'mini'); if (m) camTo(m.x, m.y, .3);
  showCard(`<p class="kicker">${K2('{n}단계', 'Stage {n}', { n: MAX_ST })}</p><p class="era">${eraName(MAX_ST)}</p>
    <p class="ms">${T2('다들 진작 알고 있었다. 영주님이 사실은 <b>신</b>이라는 걸.<br>모른 척해 드렸을 뿐이다.', 'They had known all along that you were really a <b>god</b>.<br>They were just being polite.')}</p>
    <p class="lead">${T2('사람들이 비밀로 하던 것은 <b>아주 작은 탁자</b>였다.<br>그 위에는 더 작은 마을이 있다.<br>방금 누가 하늘을 올려다봤다.', 'Their secret was <b>a very small table</b>.<br>On it sits an even smaller village.<br>Someone there just looked up.')}</p>
    <p class="god-sub">${K('{n}의 사람들은 당신을', { n: V.name })}</p><p class="god">${qt(title)}</p><p class="god-sub">${tr(batchim(title) ? '이라 불렀다.' : '라 불렀다.')} ${sub}</p>
    <div class="grid"><div><b>${tm}</b><span>${T2('걸린 시간', 'Time taken')}</span></div><div><b>${popNow()}</b><span>${tr('지금 인구')}</span></div><div><b>${relicN()}/${RELICS.length}</b><span>${T2('잡동사니', 'Junk')}</span></div><div><b>${g.tot.req}</b><span>${T2('들어준 소원', 'Wishes')}</span></div><div><b>${g.tot.evt}</b><span>${T2('탁자 사건', 'Events')}</span></div><div><b>${W.st.throws}</b><span>${tr('던진 횟수')}</span></div></div>
    ${iv ? `<p class="quote">"${iv.text}"<small>— ${iv.name} (${iv.age})</small></p>` : ''}
    <div class="btns"><button class="btn" id="eShare">${tr('📮 자랑하기')}</button><button class="btn sub" data-ok>${T2('5분만 더', 'Just 5 more minutes')}</button></div><button class="linkbtn" id="eCopy">${tr('결과 복사')}</button>`, () => {
    SFX.fanfare(); fireworks(8); W.dance = 60;
    $('#eShare').onclick = () => { closeCard(); openShare(); };
    $('#eCopy').onclick = () => {
      const t = K2('🏝️ 탁자위의 마을\n{v}의 사람들은 나를 「{t}」{t:이라/라} 불렀다.\n탁자 왕국까지 {m} · 인구 {p}명 · 던진 횟수 {th}번', '🏝️ Tabletop Village\nThe people of {v} called me “{t}”.\nReached the Table Kingdom in {m} · {p} villagers · {th} throws', { v: V.name, t: title, m: tm, p: popNow(), th: W.st.throws }) + '\nhttps://5bunman.kr/table-village/';
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('📋 복사했어요')).catch(() => toast('복사가 안 돼요 🥲'));
    };
  });
}

/* ───────── 처음 길잡이: 지금 할 일 하나만 가리킨다 ───────── */
let hintAt = null, hintT = 0;
function hintTick(dt) {
  hintT -= dt; if (hintT > 0) return; hintT = .5; hintAt = null; const bb = $('#bBuild'); bb.classList.remove('pulse');
  if (ST() > 3 && ST() < 7 && !sheet && !placing && !cardOn && started) { const c = W.g.cnt; // 법과 해는 처음 열릴 때 한 번 가리킨다
    if (ST() === 4 && !c.law && TOOL.law.el) { TOOL.law.el.classList.add('pulse'); if (W.faith >= LAW_COST) tip(T2('⚖️ 법을 눌러 보세요. 말 한마디면 그대로 돼요.', '⚖️ Press Law. Whatever you say, goes.'), 900); } else if (TOOL.law.el) TOOL.law.el.classList.remove('pulse');
    if (ST() === 6 && !c.sun && tool === 'sun') tip(T2('☀️ 꾹 누른 채 옆으로 미세요. 해가 따라와요.', '☀️ Press and drag sideways. The sun follows.'), 900);
  }
  if (ST() > 3 || sheet || placing || cardOn) return;
  const site = allB().find(b => !b.built), rp = allB().filter(ripe), p = o => { hintAt = o; };
  if (canUp()) return tip(T2('👑 다 됐어요! 왼쪽의 빨간 버튼을 눌러 선포하세요.', '👑 All set! Press the red button on the left.'), 900);
  if (site) { p(site); return tip(T2('🔨 공사장을 톡톡 두드리면 빨리 끝나요.', '🔨 Tap the site to build faster.'), 900); }
  if (ST() === 1 && !W.g.cnt.call && tool === 'hand') { p({ x: V.cx + 46, y: V.cy + 22 }); return tip(T2('👆 빈 땅을 눌러 보세요. 사람들이 달려올 거예요.', '👆 Tap the empty ground. They will come running.'), 900); }
  if (ST() === 1 && !W.houses.length) { bb.classList.add('pulse'); return tip(T2('🔨 짓기를 눌러 첫 집을 지으라 명하세요.', '🔨 Press Build and order the first house.'), 900); }
  if (rp.length && (W.g.cnt.tax || 0) < 3) { p(rp[0]); return tip(T2('🪙 건물 위에 뜬 동전을 눌러 세금을 걷으세요.', '🪙 Tap the coin above the building to collect taxes.'), 900); }
  const gk = goalKinds(), can = [...gk].some(k => BLD[k] && ((canBuildMore(k) && W.g.coin >= buildCost(k)) || (lowest(k) && W.g.coin >= costOf(k, lowest(k).lv + 1))));
  if (can) { bb.classList.add('pulse'); return tip(T2('🔨 돈이 모였어요. 짓기를 눌러 보세요.', '🔨 You have enough coins. Press Build.'), 900); }
  if (ST() === 3 && W.quests.length) return tip(K2('🙏 소원이 들려요: {t}', '🙏 A wish: {t}', { t: W.quests[0].txt }), 900);
  if (rp.length > 1) return tip(T2('🪙 동전 위를 쓱 문지르면 한 번에 걷혀요.', '🪙 Swipe across coins to collect them all.'), 900);
}

/* ───────── 떠오르는 글자 · 날아가는 동전 (화면 좌표) ───────── */
const floats = [], flies = [];
function floatTxt(x, y, text, color = '#fff', size = 15) { if (floats.length > 40) floats.shift(); floats.push({ x, y, text, color, size, t: 0 }); }
function flyCoin(x, y, k = 0) { if (flies.length > 90) return; flies.push({ x, y, t: -k * .03, dx: rand(-46, 46), dy: rand(-70, -14) }); }
function drawFx(dt) {
  const r = $('#coinPill').getBoundingClientRect(), tx = r.left + 16, ty = r.top + r.height / 2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of flies) {
    f.t += dt / .62; if (f.t < 0) continue; const u = Math.min(1, f.t), e = u * u * (3 - 2 * u), x = lerp(f.x + f.dx * Math.sin(u * Math.PI), tx, e), y = lerp(f.y + f.dy * Math.sin(u * Math.PI), ty, e);
    ctx.fillStyle = '#c98a1c'; ctx.beginPath(); ctx.arc(x, y + 1, 6.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffd34a'; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff1b8'; ctx.beginPath(); ctx.arc(x - 1.5, y - 1.5, 2, 0, TAU); ctx.fill();
    if (u >= 1) { f.done = true; const p = $('#coinPill'); if (!p._b || T - p._b > .12) { p._b = T; shake(p, 'bump'); } }
  }
  for (let i = flies.length - 1; i >= 0; i--) if (flies[i].done) flies.splice(i, 1);
  for (const f of floats) {
    f.t += dt; const u = f.t / 1.15; ctx.globalAlpha = clamp((1 - u) * 2.5, 0, 1); const s = f.size * (u < .12 ? .6 + u / .12 * .5 : 1.1 - Math.min(.1, (u - .12) * .5));
    ctx.font = `${s}px Jua, "Apple SD Gothic Neo", sans-serif`; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(40,24,14,.75)'; const x = clamp(f.x, 30, VW - 30), y = f.y - 34 * (1 - Math.pow(1 - Math.min(1, u), 2));
    ctx.strokeText(f.text, x, y); ctx.fillStyle = f.color; ctx.fillText(f.text, x, y);
  }
  ctx.globalAlpha = 1; for (let i = floats.length - 1; i >= 0; i--) if (floats[i].t > 1.15) floats.splice(i, 1);
  const c = W.g.coin, d = c - hudCoin; hudCoin = Math.abs(d) < 1 ? c : hudCoin + d * Math.min(1, dt * 9); setTxt($('#cVal'), fmt(hudCoin));
}

/* ───────── 시간 ───────── */
const phase = () => (W.time % DAY) / DAY;
function darkness() {
  const p = phase();
  if (p < .04) return .62 * (1 - p / .04);
  if (p < .76) return 0;
  if (p < .84) return .62 * ((p - .76) / .08);
  return .62;
}
const isNight = () => darkness() > .3;
const maxFaith = () => (shrineB() ? 300 + shrineB().lv * 4 : 200) + (hasBld('statue') ? 200 : 0) + (hasLaw('line') ? 100 : 0) + (hasLaw('nogod') ? 200 : 0);

/* ───────── 파티클 ───────── */
function part(t, x, y, o = {}) {
  if (W.parts.length > 900) return;
  W.parts.push(Object.assign({ t, x, y, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, s: 2, c: '#fff', g: 0 }, o));
}
function updParts(dt) {
  for (const p of W.parts) {
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.g) { p.vz -= p.g * dt; if (p.z < 0) { p.z = 0; p.vz *= -.3; p.vx *= .5; p.vy *= .5; } }
    if (p.t === 'smoke') { p.s += dt * 4; p.vx += dt * 3; }
    if ((p.t === 'snow' || p.t === 'petal') && p.z < .5) { p.z = .5; p.vz = p.vx = p.vy = 0; }
  }
  W.parts = W.parts.filter(p => p.life < p.max);
}
function burst(x, y, n, t, o) { for (let k = 0; k < n; k++) part(t, x, y, typeof o === 'function' ? o(k) : o); }

/* ───────── 말풍선 ───────── */
function say(e, text, dur = 2.2, force = false) {
  if (!e || e.gone || e.inside) return;
  if (!force) {
    let c = 0; for (const p of W.people) if (p.bubble) c++;
    for (const a of W.animals) if (a.bubble) c++;
    if (c >= 5) return;
    if (e.bubble && e.bubble.t > .5) return;
  }
  if (e.kind === 'p' && !e.q && W.g) { if (hasLaw('hush')) text = '…'; else if (hasLaw('happy') && !force && R() < .5) text = LAWS.find(l => l.id === 'happy').say[(R() * 3) | 0]; }
  e.bubble = { text: tr(text), t: dur, max: dur };
}
