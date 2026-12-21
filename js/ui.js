/* 탁자위의 마을 3D — HUD · 로그 · 시간 · 파티클 · 말풍선 */
'use strict';

/* ───────── UI ───────── */
const logEl = $('#log');
function dayStr() { return K('{n}일째', { n: W.dayNum }); }
function log(text, kind = '', key = null, cd = 0) {
  if (key) { if (W.logCd[key] && W.clock < W.logCd[key]) return; W.logCd[key] = W.clock + cd; }
  text = tr(text);
  W.chron.push({ d: dayStr(), text, kind });
  if (!started) return;
  const d = document.createElement('div'); if (kind) d.className = kind;
  d.innerHTML = `<em>${dayStr()}</em>${text}`;
  logEl.appendChild(d);
  while (logEl.children.length > 5) logEl.firstChild.remove();
  setTimeout(() => d.remove(), 10500);
}
let toastT = 0;
function toast(html, ms = 1600) { html = tr(html); const t = $('#toast'); t.innerHTML = html; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
let tipT = 0;
function tip(text, ms = 4200) { text = tr(text); const t = $('#tip'); t.textContent = text; t.classList.add('show'); clearTimeout(tipT); tipT = setTimeout(() => t.classList.remove('show'), ms); }
function discover(id) {
  if (W.found && W.found[id]) return;
  W.found = W.found || {}; W.found[id] = 1;
  const d = DISC.find(x => x[0] === id); if (!d) return;
  const isNew = !found[id];
  found[id] = 1; try { localStorage.setItem('tv_disc_v1', JSON.stringify(found)); } catch (e) {}
  if (isNew) { setTimeout(() => { toast(K('🔍 발견! <b>{a}</b><small>{b} · {c}/{d}</small>', { a: d[1], b: d[2], c: Object.keys(found).length, d: DISC.length }), 2600); SFX.chime(); }, 300); }
}
function buildTools() {
  const row = $('#toolRow');
  TOOLS.forEach((t, i) => {
    const b = document.createElement('button'); b.className = 'tool' + (t.sep ? ' sep' : ''); b.dataset.id = t.id;
    b.innerHTML = `<span class="key">${i + 1}</span><span class="ic">${t.ico}</span><span class="nm">${t.name}</span><span class="co">${t.cost ? '👑' + t.cost + (t.per || '') : tr('무료')}</span>`;
    b.addEventListener('click', () => selectTool(t.id));
    row.appendChild(b); t.el = b;
  });
  selectTool('hand', true);
}
function selectTool(id, quiet) {
  if (!quiet && id === tool) { tool = null; TOOLS.forEach(t => t.el.classList.remove('on')); SFX.tick(); return; }
  tool = id; TOOLS.forEach(t => t.el.classList.toggle('on', t.id === id));
  if (!quiet) { tip(TOOL[id].desc, 3200); SFX.tick(); }
}
function spend(c, toolId) {
  if (W.faith < c) {
    toast('👑 충성심이 부족해요<small>사람이 많을수록, 영주님을 따를수록 빨리 차요</small>');
    $('#faithPill').classList.remove('flash'); void $('#faithPill').offsetWidth; $('#faithPill').classList.add('flash');
    const el = toolId && TOOL[toolId].el; if (el) { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); }
    return false;
  }
  W.faith -= c; return true;
}
let hudT = 0;
function updateHud() {
  const alive = W.people.filter(p => !p.gone && !p.falling);
  $('#vName').textContent = V.name;
  $('#vDay').textContent = `${dayStr()} ${isNight() ? '🌙' : '☀️'}`;
  $('#sPop').textContent = alive.length; $('#sCap').textContent = capacity();
  $('#sHouse').textContent = W.houses.filter(h => h.built).length;
  $('#sFood').textContent = Math.floor(V.food); $('#sWood').textContent = Math.floor(V.wood); $('#sStone').textContent = Math.floor(V.stone);
  $('#sStoneW').style.display = W.level >= 2 || V.stone > 0 ? '' : 'none';
  $('#lvName').textContent = LEVELS[W.level].name; $('#lvNum').textContent = W.level + 1;
  const nd = levelNeeds(W.level + 1);
  $('#lvNext').innerHTML = nd.length ? nd.map(n => `<span class="${n.have >= n.v ? 'ok' : ''}">${NEEDNAME[n.k]} ${Math.min(n.have, n.v)}/${n.v}</span>`).join('') : `<span class="ok">${tr('최고 단계')}</span>`;
  const left = Math.max(0, W.limit - W.clock), m = Math.floor(left / 60), s = Math.floor(left % 60);
  updPermit();
  $('#tm').textContent = `${m}:${String(s).padStart(2, '0')}`;
  $('#timerPill').classList.toggle('hurry', left < 20 && started && !ended);
  $('#fBar').style.width = (W.faith / maxFaith() * 100) + '%'; $('#fVal').textContent = Math.floor(W.faith);
  TOOLS.forEach(t => t.el.classList.toggle('poor', W.faith < t.cost));
}

/* ───────── 시간 ───────── */
const phase = () => (W.time % DAY) / DAY;
function darkness() {
  const p = phase();
  if (p < .06) return .62 * (1 - p / .06);
  if (p < .62) return 0;
  if (p < .74) return .62 * ((p - .62) / .12);
  return .62;
}
const isNight = () => darkness() > .3;
const maxFaith = () => ((V.shrine && V.shrine.built) ? 300 : 200) + (hasBld('statue') ? 200 : 0);
const hcap = h => 3 + (h.tier || 0); // 초가 3, 기와집 4, 이층집 5
const capacity = () => { let c = 2; for (const h of W.houses) if (h.built) c += hcap(h); if (hasBld('castle')) c += 12; return c; };

/* ───────── 파티클 ───────── */
function part(t, x, y, o = {}) {
  if (W.parts.length > 700) return;
  W.parts.push(Object.assign({ t, x, y, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, s: 2, c: '#fff', g: 0 }, o));
}
function updParts(dt) {
  for (const p of W.parts) {
    p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.g) { p.vz -= p.g * dt; if (p.z < 0) { p.z = 0; p.vz *= -.3; p.vx *= .5; p.vy *= .5; } }
    if (p.t === 'smoke') { p.s += dt * 4; p.vx += dt * 3; }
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
    if (c >= 6) return;
    if (e.bubble && e.bubble.t > .5) return;
  }
  e.bubble = { text: tr(text), t: dur, max: dur };
}
