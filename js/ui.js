/* 탁자위의 마을 — 화면: 기록 · 도구 줄 · 목표 · 소원 · 짓기 창 · 카드 · 길잡이 · 시간 · 파티클 · 말풍선 */
'use strict';

/* ───────── 알림 ───────── */
const logEl = $('#log');
function dayStr() { return K('{n}일째', { n: W.dayNum }); }
function log(text, kind = '', key = null, cd = 0, quiet = false) { // quiet: 기록(마을 이야기)에만 적고 화면에는 띄우지 않는다
  if (key) { if (W.logCd[key] && W.clock < W.logCd[key]) return; W.logCd[key] = W.clock + cd; }
  text = tr(text);
  W.chron.push({ d: dayStr(), text, kind }); if (W.chron.length > 200) W.chron.splice(0, 100);
  if (!started || quiet) return;
  const d = document.createElement('div'); if (kind) d.className = kind;
  d.innerHTML = text; logEl.appendChild(d);
  while (logEl.children.length > (ST() < 4 ? 1 : 3)) logEl.firstChild.remove();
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
  if (isNew && ST() > 3) setTimeout(() => log(K2('🔍 발견! <b>{a}</b> · {b}', '🔍 Discovery! <b>{a}</b> · {b}', { a: d[1], b: d[2] }), 'gold'), 300);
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
  $('#sMood').classList.toggle('hide', st < 6); $('#faithPill').classList.toggle('hide', st < 3); $('#popPill').classList.toggle('hide', !W.houses.length); // 쓸 데가 생길 때 하나씩 보여 준다
  setTxt($('#sSeason'), S.ico); $('#sSeason').title = `${S.name} · ${S.eff}`; $('#sSeason').classList.toggle('hide', st < 8);
  $('#toolRow').classList.toggle('hide', st < 3 && !window.VISIT); $('#bBuild').classList.toggle('hide', st < 2 && !g.cnt.call && !W.houses.length); document.body.classList.toggle('early', st < 2);
  $('#fBar').style.width = (W.faith / maxFaith() * 100) + '%'; setTxt($('#fVal'), Math.floor(W.faith));
  TOOLS.forEach(t => t.el && t.el.classList.toggle('poor', W.faith < t.cost));
  setHtml($('#buffs'), g.buffs.filter(b => b.t > nowMs()).map(b => `<span class="pill buff">${b.ico} ×${b.m} <small>${dur(b.t - nowMs())}</small></span>`).join(''));
  if (window.VISIT) return;
  updGoals();
  const gf = $('#bGift'), ok = g.gift >= GIFT_LEN; gf.classList.toggle('ready', ok); gf.classList.toggle('hide', st < 3);
  setTxt($('#giftT'), ok ? T2('받기', 'Open') : dur((GIFT_LEN - g.gift) * 1000)); gf.style.setProperty('--p', clamp(g.gift / GIFT_LEN, 0, 1));
  $('#bRelic').classList.toggle('hide', !relicN());
  if (sheet && sheet.live) sheet.live();
}
function updGoals() {
  const st = ST(), box = $('#goals'); if (st >= MAX_ST) { box.classList.remove('hide', 'ready'); setHtml(box, `<div class="gh">${T2('여기까지가 지금의 끝', 'The end, for now')}</div><p class="gn">🔦 ${T2('방바닥에서 온 불빛은 다음 이야기에서', 'The light on the floor comes next')}</p>`); $('#proj').classList.add('hide'); return; }
  const gl = goals(), up = canUp(), site = curSite(), ok = st + gl.map(g => +g.ok).join(''), nx = newsOf(st + 1)[0]; box.classList.toggle('hide', st < 2 && !W.g.cnt.call && !W.houses.length);
  if (GD.ok !== ok) { const o = GD.ok; GD.ok = ok; GD.fresh = o.length === ok.length && o.slice(0, -gl.length) === String(st) ? gl.findIndex((g, i) => g.ok && o[o.length - gl.length + i] === '0') : -1; if (GD.fresh >= 0) GD.freshT = 1.2; }
  // 접어 둔 채로 시작한다: 지금 하던 것 한 줄만. 누르면 펼쳐지고 까닭도 나온다
  const cur = gl[GD.i] && !gl[GD.i].ok ? gl[GD.i] : gl.find(g => !g.ok), n = gl.filter(g => g.ok).length, fr = GD.fresh >= 0 && GD.freshT > 0 && gl[GD.fresh]; box.classList.toggle('open', GD.open);
  let h = up ? '' : `<button class="gh${fr ? ' fresh' : GD.can ? ' can' : ''}" data-gt><span>${GD.open ? K2('{n}단계까지', 'To stage {n}', { n: st + 1 }) : fr ? `✅ ${fr.txt}` : `${cur.ico} ${cur.txt}`}</span> <b>${n}/${gl.length} ${GD.open ? '▴' : '▾'}</b></button>`;
  if (GD.open && !up) h += gl.map((g, i) => `<button class="goal${g.ok ? ' ok' : i === GD.i ? ' now' : ''}${i === GD.fresh && GD.freshT > 0 ? ' fresh' : ''}" data-g="${i}"><i>${g.ok ? '✅' : g.ico}</i><span>${g.txt}</span>${g.need > 1 && !g.ok ? `<em>${g.have}/${g.need}</em>` : ''}</button>`).join('');
  if (up) h += `<button class="btn up" id="bUp">👑 ${K2('{n}단계 선포!', 'Proclaim stage {n}!', { n: st + 1 })}</button>`;
  else if (nx && GD.open) h += `<p class="gn">🔓 ${K2('마치면 {n}', 'Next: {n}', { n: nx[0] + ' ' + nx[1] })}</p>`;
  setHtml(box, h); box.classList.toggle('ready', up);
  const pj = $('#proj'); pj.classList.toggle('hide', !site);
  if (site) { const p = clamp((nowMs() - site.t0) / Math.max(1, site.t1 - site.t0), 0, 1); setTxt($('#pjIco'), BLD[site.kind].ico); setTxt($('#pjName'), BLD[site.kind].name); setTxt($('#pjT'), dur(site.t1 - nowMs())); $('#pjBar').style.width = p * 100 + '%'; }
}
function updQuestUI() {
  const box = $('#quests'); box.innerHTML = '';
  for (const q of W.quests) {
    q.el = null; if (!q.seen) continue; // 눌러 본 소원만 옆에 적어 둔다
    const b = document.createElement('button'); b.className = 'quest'; b.innerHTML = `<i>${q.ico}</i><span>${q.txt}</span>${q.need > 1 ? `<em>${Math.min(q.need, Math.floor(q.prog))}/${Math.ceil(q.need)}</em>` : ''}`;
    if (q.type === 'rain') b.querySelector('em')?.remove();
    b.addEventListener('click', () => { SFX.tick(); focusQuest(q); }); box.appendChild(b); q.el = b;
  }
}
function updCardUI() {
  const k = W.card && W.card.open ? W.card : null, box = $('#permit'); box.classList.toggle('hide', !k); document.body.classList.toggle('permitOn', !!k); if (!k) return;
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
  const nx = KINDS.find(k => BLD[k].at > st), stw = ST() >= 36 && !window.VISIT;
  openSheet('build', T2('🔨 짓기', '🔨 Build'), (stw ? '<div class="brow stw"></div>' : '') + list.map(k => `<div class="brow${gk.has(k) ? ' want' : ''}" data-k="${k}"></div>`).join('') + (nx ? `<div class="brow lock"><i class="bi">🔒</i><div class="bt"><b>${BLD[nx].name}</b><p>${K2('{n}단계에 열려요', 'Unlocks at stage {n}', { n: BLD[nx].at })}</p></div></div>` : ''),
    () => { if (stw) setHtml($('#shB .stw'), stewardRow()); document.querySelectorAll('#shB .brow[data-k]').forEach(e => setHtml(e, buildRow(e.dataset.k))); });
}
function openInfo(b) {
  const D = BLD[b.kind];
  openSheet('info', `${D.ico} ${b.kind === 'mini' ? T2('작은 탁자', 'The Small Table') : D.name}`, `<div class="info"></div>`, () => {
    if (b.gone || !allB().includes(b)) return closeSheet();
    const cap = lvCap(b.kind, ST()), v = incOf(b), who = b.kind === 'house' ? W.people.filter(p => p.home === b && !p.gone).map(p => p.name).join(', ') : '';
    let h = `<p class="lvx">Lv.<b>${b.lv}</b> <small>/ ${cap}</small></p><p>${b.kind === 'mini' ? T2('아주 작은 사람들이 아주 작은 커피잔을 올려다보고 있다.', 'Very small people are looking up at a very small mug.') : D.eff}</p>`;
    if (b.kind === 'runway' && b.built && !window.VISIT) h += routeHtml();
    if (v) h += `<p>🪙 ${fmt(v)}${T2('/분', '/min')}</p>`; if (who) h += `<p>👥 ${who}</p>`;
    h += '<div class="btns">';
    if (b.lv < cap) { const c = costOf(b.kind, b.lv + 1); h += `<button class="btn sm${W.g.coin < c ? ' poor' : ''}" data-upb="1">⬆ ${T2('레벨 올리기', 'Level up')} 🪙 ${fmt(c)}</button>`; }
    h += (D.fix ? '' : `<button class="btn sub sm" data-move="1">✋ ${T2('옮기기', 'Move')}</button>`) + '</div>';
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
    <div class="mbtns">${v ? '' : `<button class="btn sub sm" data-m="save">${tr('💾 저장하고 나가기')}</button><button class="btn sub sm" data-m="share">${tr('📮 자랑하기')}</button><button class="btn sub sm" data-m="help">${T2('❓ 하는 법', '❓ How to play')}</button>`}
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
  else if (q('[data-steward]')) stewardGo(); else if ((t = q('[data-route]'))) { setRoute(t.dataset.route); if (sheet) sheet.live(); }
  else if ((t = q('[data-law]'))) proclaim(t.dataset.law);
  else if (q('[data-move]')) startPlace(sheet.b.kind, sheet.b);
  else if ((t = q('[data-r]'))) { const r = RELIC[t.dataset.r]; $('#relD').innerHTML = `${r.ico} <b>${r.name}</b> ${r.desc}`; $('#shB').scrollTop = 0; SFX.tick(); }
  else if ((t = q('[data-m]'))) ({ help: showHelp, save: saveAndExit, share: () => { closeSheet(); openShare(); }, gal: () => { closeSheet(); openGallery(); }, lang: () => { saveGame(); setLang(EN_ON ? 'ko' : 'en'); }, new: askNew })[t.dataset.m]();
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
  const era = eraIdx(st) !== eraIdx(st - 1), news = newsOf(st);
  if (!era) { // 시대가 바뀔 때만 카드. 보통은 한 줄 알림으로 지나간다
    const [a, ...r] = news; toast(`👑 <b>${K('{n}단계', { n: st })}</b>${a ? `<small>${a[0]} <b>${a[1]}</b> · ${a[2]}</small>` : ''}${r.length ? `<small>${r.map(n => n[0] + ' ' + n[1]).join('  ')}</small>` : ''}`, 4600); return;
  }
  showCard(`<p class="kicker">${V.name}</p><p class="big-st">${K('{n}단계', { n: st })}</p>${era ? `<p class="era">${eraName(st)}</p><p class="ms">${K2('사람들은 이제 당신을 <b>「{n}」</b>{n:이라/라} 부른다', 'They now call you <b>“{n}”</b>', { n: CALLS[eraIdx(st)] })}</p>` : ''}
    <p class="god-sub">🪙 +${fmt(gift)} · 👑 ${T2('가득', 'full')}</p>
    ${news.length ? `<p class="sec">${T2('이제 할 수 있어요', 'Now you can')}</p><div class="hero"><i>${news[0][0]}</i><b>${news[0][1]}</b><small>${news[0][2]}</small></div>` : ''}
    ${news.length > 1 ? `<p class="also">${T2('그 밖에', 'Also new')} ${news.slice(1).map(n => `<span>${n[0]} ${n[1]}</span>`).join('')}</p>` : ''}
    <button class="btn" data-ok>${T2('그리하라', 'So be it')}</button>`, null);
}
// 하던 일 한 줄 (다시 왔을 때 어디까지 했는지)
const goalLine = () => { if (ST() >= MAX_ST) return ''; const gl = goals(), g = gl.find(o => !o.ok); return `<p class="bk">📌 ${g ? K2('하던 일: <b>{t}</b> · {a}/{b}', 'You were on: <b>{t}</b> · {a}/{b}', { t: g.txt, a: gl.filter(o => o.ok).length, b: gl.length }) : K2('<b>{n}단계</b>를 선포할 차례예요', 'Ready to proclaim <b>stage {n}</b>', { n: ST() + 1 })}</p>`; };
let relT = 0;
function showRelic(r, isNew) {
  const e = $('#relPop'); e.innerHTML = `<i>${r.ico}</i><b>${r.name}</b><span>${r.desc}</span><small>${isNew ? T2('새 잡동사니 · 세금 +2%', 'New junk · taxes +2%') : T2('하나 더 · 세금 +1%', 'One more · taxes +1%')}</small>`;
  e.classList.remove('hide'); shake(e, 'in'); clearTimeout(relT); relT = setTimeout(() => e.classList.add('hide'), 3800);
}
/* 다시 왔을 때: 창도 단추도 없다. 쌓인 세금은 저절로 걷히고 한 줄만 알려 준다 (받는 일이 숙제처럼 느껴지지 않게) */
function showBack(o) {
  const g = W.g, S = season(), out = []; GD.hush = 4.5; questT = Math.max(questT, 40); evT = Math.max(evT, 180); cardT = Math.max(cardT, 120); // 오자마자 일이 몰리지 않게
  if (o.sum > 1) { out.push('🪙 +' + fmt(o.sum)); sweepAll(0, 45, true); SFX.jackpot(); }
  if (o.done && o.done.length) out.push(K2('🔨 {n} 완성', '🔨 {n} finished', { n: o.done.join(', ') }));
  if (o.born) out.push(K2('👶 식구 {n}명', '👶 {n} new villagers', { n: o.born }));
  if (o.day && ST() >= 8) out.push(`${S.ico} ${S.name}`);
  toast(`${o.ms > 6e5 ? T2('영주님이 돌아오셨다!', 'The lord is back!') : T2('날이 바뀌었다', 'A new day')}${out.length ? `<small>${out.join(' · ')}</small>` : ''}`, 3200);
  if (o.day) { reward((g.stamps - 1) % 7 === 6 ? 40 : 10); setTimeout(() => gainRelic(), 3700); } // 하루 선물도 저절로
  saveGame();
}
// 비운 동안 있었던 일 한 줄 (시작 화면)
function awayLine() { const l = W.people.filter(p => !p.gone && p.age >= 1), a = l.length ? pick(l).name : V.name, r = l.filter(p => p.name !== a); return fillT(pick(AWAY), { n: a, m: r.length ? pick(r).name : a }); }
/* 장(章): 큰 이야기가 한 번 매듭지어지는 단계의 카드. 단계를 더 붙이면 여기에 하나 더 적는다 */
const CHAPS = { 35: () => ending(), 55: () => ending2() };
function chapter(st) { W.g.chs[st] = nowMs(); CHAPS[st](); saveGame(); }
// 불러왔을 때: 못 본 장이 있으면 보여 준다. 예전에 35단계에서 끝을 본 마을에는 이어진다고 알려 준다
function chapterCheck() {
  const g = W.g; if (g.end && !g.chs[35]) { g.chs[35] = g.end; if (g.end > 1 && ST() === 35) return showCard(`<p class="kicker">${T2('탁자가 좁아졌어요', 'The table got small')}</p><h2 class="ttl">${T2('이야기가 이어져요', 'The story goes on')}</h2><p class="lead">${K2('{v}{v:은/는} 이제 <b>55단계</b>까지 자라요. 여기가 탁자 위인 걸 다들 알고 있으니, 이제 영주님 물건을 얻어 쓰겠답니다.', '{v} can now grow to <b>stage 55</b>. They know this is a table, so now they want to borrow your things.', { v: V.name })}</p><p class="ms">${T2('우유갑, 통조림, 알람시계부터요.', 'Milk cartons, cans and alarm clocks, to begin with.')}</p><button class="btn" data-ok>${T2('좋다', 'Very well')}</button>`); if (g.end === 1) g.chs[35] = 0; }
  const st = Object.keys(CHAPS).map(Number).filter(s => s <= ST() && !g.chs[s]).pop(); if (st) chapter(st);
}
const chTime = (a, b) => { const g = W.g, ms = (g.hist[b] || nowMs()) - (g.hist[a] || g.hist[1]), d = ms / 864e5; return d >= 1 ? K2('{d}일 {h}시간', '{d}d {h}h', { d: Math.floor(d), h: Math.floor(d % 1 * 24) }) : dur(ms); };
function ending2() {
  const g = W.g, C = CHAIR(), t = Object.values(g.tot.route || {}).reduce((a, n) => a + n, 0); camTween = { t: 0, from: { ...C3 }, to: { tx: C.x, ty: -170, dist: C3.fitD * .62, pitch: .62, yaw: 0 }, dur: 2.4 };
  showCard(`<p class="kicker">${K2('{n}단계', 'Stage {n}', { n: 55 })}</p><p class="era">${T2('탁자 너머', 'Beyond the Table')}</p>
    <p class="ms">${T2('자 두 개를 이어 <b>의자</b>까지 건너갔다.<br>의자 사람들이 먼저 손을 흔들고 있었다.', 'Two rulers, end to end, reached the <b>chair</b>.<br>The people there were already waving.')}</p>
    <p class="lead">${T2('저쪽에도 영주님이 있느냐고 물었다.<br>"그럼요. 5분만 있다가 온다고 했어요."', 'We asked if they had a lord, too.<br>"Of course. Said they would be back in five minutes."')}</p>
    <div class="grid"><div><b>${chTime(35, 55)}</b><span>${T2('왕국에서 여기까지', 'Since the Kingdom')}</span></div><div><b>${popNow()}</b><span>${tr('지금 인구')}</span></div><div><b>${relicN()}/${RELICS.length}</b><span>${T2('잡동사니', 'Junk')}</span></div><div><b>${t}</b><span>${T2('비행', 'Flights')}</span></div><div><b>${W.houses.length + W.blds.length}</b><span>${T2('선 건물', 'Buildings')}</span></div><div><b>${g.tot.req}</b><span>${T2('들어준 소원', 'Wishes')}</span></div></div>
    <p class="quote">"${T2('승강기 바구니에 쪽지가 올라왔어요. 저 아래 방바닥에도 불빛이 있답니다.', 'A note came up in the lift basket. There are lights down on the floor, too.')}"<small>— ${(chief() || { name: V.name }).name} (${T2('이장', 'Elder')})</small></p>
    <p class="ms">${T2('여기까지가 지금의 끝이에요. 다음 단계를 짓고 있어요.', 'This is the end for now. More stages are being built.')}</p>
    <div class="btns"><button class="btn" id="eShare">${tr('📮 자랑하기')}</button><button class="btn sub" data-ok>${T2('5분만 더', 'Just 5 more minutes')}</button></div>`, () => { SFX.fanfare(); fireworks(10); W.dance = 60; $('#eShare').onclick = () => { closeCard(); openShare(); }; });
}
function ending() {
  discover('mini'); const g = W.g, ms = (g.hist[35] || nowMs()) - g.hist[1], [title, sub] = godTitle().map(tr), iv = interview();
  const d = ms / 864e5, tm = d >= 1 ? K2('{d}일 {h}시간', '{d}d {h}h', { d: Math.floor(d), h: Math.floor(d % 1 * 24) }) : dur(ms);
  camTween = null; const m = W.blds.find(b => b.kind === 'mini'); if (m) camTo(m.x, m.y, .3);
  showCard(`<p class="kicker">${K2('{n}단계', 'Stage {n}', { n: 35 })}</p><p class="era">${eraName(35)}</p>
    <p class="ms">${T2('다들 진작 알고 있었다. 여기가 <b>탁자 위</b>라는 걸.<br>모른 척해 드렸을 뿐이다.', 'They had known all along that they live on a <b>table</b>.<br>They were just being polite.')}</p>
    <p class="lead">${T2('사람들이 비밀로 하던 것은 <b>아주 작은 탁자</b>였다.<br>그 위에는 더 작은 마을이 있다.<br>방금 누가 하늘을 올려다봤다.</p><p class="ms">이제 숨길 것도 없으니, 영주님께 부탁할 게 많다고 한다.', 'Their secret was <b>a very small table</b>.<br>On it sits an even smaller village.<br>Someone there just looked up.</p><p class="ms">With no more secrets, they have a long list of things to ask you for.')}</p>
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
