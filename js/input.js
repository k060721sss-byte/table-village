/* 탁자위의 마을 3D — 입력 · 카메라 조작 */
'use strict';

/* ───────── 입력 ───────── */
const ptrs = new Map(); let gest = null, act = null, tsNow = 0, hoverE = null, ptr = null;
const isGesture = () => !!gest;
function groundAt(sx, sy) {
  let w = toWorld(sx, sy, 0); if (w.miss) return w;
  for (let k = 0; k < 2; k++) { const h = Math.max(groundH(w.x, w.y), onBoard(w.x, w.y) ? WATER_Y : -BOARD_T); const w2 = toWorld(sx, sy, h); if (w2.miss) break; w = w2; }
  return w;
}
function pickS(sx, sy) {
  let best = null, bd = VW < 700 ? 30 : 24;
  const cand = e => {
    if (e.gone || e.inside || e.falling || e.held) return;
    const s = toScreen(e.x, e.y, baseY(e) + headH(e) * .45); if (s.behind) return;
    const d = hyp(s.x - sx, s.y - sy); if (d < bd) { bd = d; best = e; }
  };
  for (const p of W.people) cand(p);
  for (const a of W.animals) cand(a);
  return best;
}
function holdPos(e, sx, sy) {
  const w = toWorld(sx, sy, HOLD_H + headH(e) * .85); if (w.miss) return;
  e.x = w.x; e.y = w.y; e.z = HOLD_H - groundH(w.x, w.y);
}
// 화면 위 동전 말풍선 (걷을 세금이 있는 건물)
function pickCoin(sx, sy) {
  let best = null, bd = VW < 700 ? 30 : 26;
  for (const b of allB()) if (b.bub && ripe(b)) { const d = hyp(b.bub.x - sx, b.bub.y - sy); if (d < bd) { bd = d; best = b; } }
  return best;
}
// 화면에서 누른 건물 (바닥 자리 또는 몸통)
function pickB(sx, sy) {
  let best = null, bd = 1; const px = view.h / C3.dist * 1.6;
  for (const b of allB()) {
    const g = groundH(b.x, b.y), s = toScreen(b.x, b.y, g + bTop(b) * .4); if (s.behind) continue;
    const r = Math.max(16, bR(b.kind) * px), d = Math.max(Math.abs(s.x - sx) / r, Math.abs(s.y - sy) / Math.max(r * .8, bTop(b) * px * .55)); if (d < bd) { bd = d; best = b; }
  }
  return best;
}
function beginAct(sx, sy) {
  if (sheet) closeSheet();
  if (placing) { const w = groundAt(sx, sy); if (w.miss) return; const near = hyp(w.x - placing.x, w.y - placing.y) < bR(placing.kind) + 26; act = near ? { type: 'place', dx: placing.x - w.x, dy: placing.y - w.y } : { type: 'pan', sx, sy, lx: sx, ly: sy, moved: false, put: w }; return; }
  if (window.VISIT) { act = { type: 'pan', sx, sy, lx: sx, ly: sy, moved: false, hi: pickS(sx, sy) }; return; } // 남의 마을: 둘러보기와 인사만
  if (tapEvent(sx, sy)) { act = { type: 'ev', lx: sx, ly: sy }; return; }
  if (tapPin(sx, sy)) { W.lastAct = W.clock; W.idleWarned = false; return; }
  { const c = pickCoin(sx, sy); if (c) { W.lastAct = W.clock; W.idleWarned = false; collect(c); if (!(tool === 'rain' && c.kind === 'field')) { act = { type: 'coins', sx, sy, b: c }; return; } } // 비를 내리려고 밭을 누르면 동전도 걷고 비도 내린다
    if (tapQuest(sx, sy)) { W.lastAct = W.clock; return; } }
  const w = groundAt(sx, sy); if (w.miss) return;
  const mr = W.memoR;
  if (w.x > mr.x - 4 && w.x < mr.x + mr.w + 4 && w.y > mr.y - 4 && w.y < mr.y + mr.h + 4) { $('#memo').classList.remove('hide'); discover('memo'); SFX.tick(); return; }
  const rl = (world3.relPos || []).find(r => hyp(r.x - w.x, r.y - w.y) < 17); if (rl && (!tool || tool === 'hand')) { SFX.pop(); toast(`${rl.r.ico} <b>${rl.r.name}</b><small>${rl.r.desc}</small>`, 2600); return; }
  if (!tool) { act = { type: 'pan', sx, sy, lx: sx, ly: sy, moved: false, poke: w }; return; }
  W.lastAct = W.clock; W.idleWarned = false;
  if (tool === 'hand') {
    const e = pickS(sx, sy);
    if (e) { e.x0 = e.x; e.y0 = e.y; grab(e); act = { type: 'hold', e, hist: [] }; moveAct(sx, sy); return; }
    const mw = toWorld(sx, sy, -BOARD_T + 44);
    if (hyp(mw.x - W.mug.x, mw.y - W.mug.y) < W.mug.r + 4 || hyp(w.x - W.mug.x, w.y - W.mug.y) < W.mug.r + 4) { toast(pick(['☕ 아직 따뜻하다', '☕ 거대한 커피잔이다', '☕ 마을 사람들은 이걸 "검은 호수"라 부른다'])); return; }
    act = { type: 'pan', sx, sy, lx: sx, ly: sy, moved: false, poke: w }; return;
  }
  if (tool === 'rain') {
    if (!spend(1, 'rain')) return;
    act = { type: 'rain' }; const c = W.cloud; c.on = true; c.tx = w.x; c.ty = w.y; if (c.a < .05) { c.x = w.x; c.y = w.y; }
    if (!W.found.rainTip) { W.found.rainTip = 1; tip('🌧️ 누른 채로 움직이면 구름이 따라와요'); }
    return;
  }
  if (tool === 'sun') { if (W.sunGo > 0 || !spend(TOOL.sun.cost, 'sun')) return; act = { type: 'sun', sx, lx: sx, mv: 0 }; W.sunUI = 1.4; return; }
  if (tool === 'seed') { act = { type: 'seed', lx: w.x, ly: w.y }; plantSeed(w.x, w.y); return; }
  if (tool === 'meteor' && !onBoard(w.x, w.y)) { toast('☄️ 탁자는 아껴주세요'); return; }
  if (!spend(TOOL[tool].cost, tool)) return;
  doPower(tool, w);
}
function moveAct(sx, sy) {
  if (!act) return;
  if (act.type === 'ev') { const l = hyp(sx - act.lx, sy - act.ly); if (l > 3) { tapEvent(sx, sy, true, l); act.lx = sx; act.ly = sy; } return; }
  if (act.type === 'coins') { const b = pickCoin(sx, sy); if (b) collect(b); return; }
  if (act.type === 'place') { const w = groundAt(sx, sy); if (!w.miss && placing) movePlace(w.x + act.dx, w.y + act.dy); return; }
  if (act.type === 'sun') { const d = Math.min(Math.abs(sx - act.lx) / Math.min(VW, 900) * DAY * 1.1, DAY - act.mv); act.lx = sx; act.mv += d; if (d > 0) pushSun(d); W.sunUI = 1.4; return; }
  if (act.type === 'pan') {
    if (!act.moved && hyp(sx - act.sx, sy - act.sy) > 6) { act.moved = true; camTween = null; }
    if (act.moved) panBy(act.lx, act.ly, sx, sy);
    act.lx = sx; act.ly = sy; return;
  }
  if (act.type === 'hold') {
    const e = act.e; if (e.gone) { act = null; return; }
    holdPos(e, sx, sy);
    act.hist.push({ x: e.x, y: e.y, t: tsNow }); if (act.hist.length > 8) act.hist.shift();
    const a = toScreen(act.hist[0].x, act.hist[0].y), b = toScreen(e.x, e.y);
    if (Math.abs(b.x - a.x) > 2) e.face = b.x < a.x ? -1 : 1;
    return;
  }
  const w = groundAt(sx, sy); if (w.miss) return;
  if (act.type === 'rain') { W.cloud.tx = w.x; W.cloud.ty = w.y; }
  else if (act.type === 'seed') { if (hyp(w.x - act.lx, w.y - act.ly) > 11) { act.lx = w.x; act.ly = w.y; plantSeed(w.x, w.y); } }
}
function endAct(cancel) {
  if (!act) return;
  if (act.type === 'hold') {
    const e = act.e, now = tsNow;
    const lt = act.hist.length ? act.hist[act.hist.length - 1].t : 0;
    let h = now - lt < 220 ? act.hist.filter(p => lt - p.t < 140) : [];
    let vx = 0, vy = 0;
    if (h.length >= 2 && !cancel) { const a = h[0], b = h[h.length - 1], dt = Math.max(16, b.t - a.t) / 1000; vx = (b.x - a.x) / dt; vy = (b.y - a.y) / dt; }
    const sp = hyp(vx, vy), mx = 950; if (sp > mx) { vx *= mx / sp; vy *= mx / sp; }
    e.held = false; e.air = true; const w0 = act.hist[0]; if (w0) { e.x0 = e.x; e.y0 = e.y; } if (e.expel) { e.expel = false; setTimeout(() => { e.gone = true; part('ghost', e.x, e.y, { z: 8, vz: 14, max: 1.6, c: '#fff' }); }, 1400); } e.vx = vx; e.vy = vy; e.vz = sp > 40 ? 50 + Math.min(sp, mx) * .33 : 0; e.bounced = false; e.zmax = e.z;
    if (sp > 180) { W.st.throws++; SFX.throw(); if (e.kind === 'p') say(e, pick(['으아아아아!', '날아간다!!', '살려줘어!']), 1.6, true); }
  }
  if (act.type === 'hold' && !cancel) { // 끌지 않고 톡 눌렀는데 소원을 비는 사람이면 그 소원을 듣는다
    const q = act.e.q, a = act.hist[0], b = act.hist[act.hist.length - 1]; if (q && !q.seen && !q.secret && W.quests.includes(q) && a && hyp(a.x - b.x, a.y - b.y) < 6) focusQuest(q, true);
  }
  if (act.type === 'rain') W.cloud.on = false;
  if (act.type === 'sun') { if (act.mv < 4) sunAuto(); sunDone(); }
  if (act.type === 'pan' && !act.moved && !cancel) {
    if (act.hi) greetGuest(act.hi);
    else if (act.put && placing) movePlace(act.put.x, act.put.y);
    else if (act.poke) { const b = pickB(act.sx, act.sy); if (b && !b.built) tapSite(b); else if (b) { if (b.pend >= 1 && ripe(b)) collect(b); openInfo(b); } else if (tool === 'hand') summon(act.poke); }
  }
  act = null;
}
/* 둘러보는 중: 화면을 잡아 끄는 동안만 글자와 단추가 물러나고(body.look) 손을 떼면 바로 돌아온다. 휠·글쇠로는 흐려지지 않는다.
   화면을 움직인 뒤로 잠깐은 새 일이 천천히 온다(paceMul) */
let lookT = 0;
const looked = () => { lookT = 14; };
const paceMul = () => lookT > 0 ? .3 : 1;
function updLook(dt) { if (lookT > 0) lookT -= dt; document.body.classList.toggle('look', !placing && !sheet && !cardOn && !!(gest ? !gest.pan || gest.mv : act && act.type === 'pan' && act.moved)); }
/* 카메라 조작 */
function keepUnder(w0, sx, sy) { camApply(); const w1 = toWorld(sx, sy); if (w0.miss || w1.miss) return; C3.tx += w0.x - w1.x; C3.ty += w0.y - w1.y; camClamp(); }
function zoomAt(sx, sy, f) { looked(); const w0 = toWorld(sx, sy); C3.dist *= f; camClamp(); keepUnder(w0, sx, sy); }
function panBy(x0, y0, x1, y1) { looked(); camApply(); const w0 = toWorld(x0, y0), w1 = toWorld(x1, y1); if (!w0.miss && !w1.miss) { C3.tx += w0.x - w1.x; C3.ty += w0.y - w1.y; camClamp(); } }
const keys = new Set();
const KEYDIR = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
function camKeys(dt) {
  if (!keys.size || !W) return;
  let dx = 0, dy = 0; for (const k of keys) { dx += KEYDIR[k][0]; dy += KEYDIR[k][1]; }
  if (!dx && !dy) return;
  looked(); camTween = null; const sp = C3.dist * .9 * dt / hyp(dx, dy);
  C3.tx += dx * sp; C3.ty += dy * sp; camClamp();
}
function beginGesture() {
  const ps = [...ptrs.values()]; if (ps.length < 2) return;
  const [a, b] = ps, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  camApply();
  gest = { d0: hyp(a.x - b.x, a.y - b.y), dist0: C3.dist, w: toWorld(mx, my) };
}
function moveGesture() {
  const ps = [...ptrs.values()];
  if (gest.pan) {
    const p = ps[0]; if (!p) return;
    panBy(gest.lx, gest.ly, p.x, p.y); gest.mv = true;
    gest.lx = p.x; gest.ly = p.y; return;
  }
  if (ps.length < 2) return; looked();
  const [a, b] = ps, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = hyp(a.x - b.x, a.y - b.y);
  C3.dist = gest.dist0 * Math.max(20, gest.d0) / Math.max(20, d);
  camClamp(); keepUnder(gest.w, mx, my);
}
cv.addEventListener('pointerdown', e => {
  tsNow = e.timeStamp; e.preventDefault(); auInit();
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  ptr = { x: e.clientX, y: e.clientY, fine: e.pointerType === 'mouse' };
  if (!started) return;
  if (ptrs.size >= 2) { camTween = null; endAct(true); beginGesture(); return; }
  if (e.button === 1 || e.button === 2) { camTween = null; gest = { pan: true, lx: e.clientX, ly: e.clientY }; return; }
  beginAct(e.clientX, e.clientY);
});
cv.addEventListener('pointermove', e => {
  tsNow = e.timeStamp;
  if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  ptr = { x: e.clientX, y: e.clientY, fine: e.pointerType === 'mouse' };
  if (!started) return;
  if (gest) { moveGesture(); return; }
  if (act) moveAct(e.clientX, e.clientY);
  else if (e.pointerType === 'mouse') hoverE = pickS(e.clientX, e.clientY);
});
const up = e => {
  tsNow = e.timeStamp;
  ptrs.delete(e.pointerId);
  if (gest) { if (gest.pan || ptrs.size < 2) gest = null; return; }
  endAct(false);
  if (e.pointerType !== 'mouse') ptr = null;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !ptrs.size) ptr = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => {
  e.preventDefault(); if (!W) return; camTween = null;
  zoomAt(e.clientX, e.clientY, Math.exp(e.deltaY * .0013));
}, { passive: false });
addEventListener('keydown', e => {
  if (!started || cardOn) return;
  if (/INPUT/.test(e.target.tagName)) return;
  const n = parseInt(e.key, 10), ot = openTools(); if (ot[(n || 10) - 1] && e.key >= '0' && e.key <= '9') selectTool(ot[(n || 10) - 1].id);
  if (e.key === 'Escape') { if (placing) endPlace(); else closeSheet(); } if (e.key === 'Enter' && placing) confirmPlace(); if (e.key === 'b' && !placing && !window.VISIT) sheet ? closeSheet() : openBuild();
  const k = e.key.toLowerCase();
  if (KEYDIR[k] && !e.ctrlKey && !e.metaKey && !e.altKey) { keys.add(k); if (k.startsWith('arrow')) e.preventDefault(); }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
function camHome() { camTween = { t: 0, from: { ...C3 }, to: { tx: W.BW / 2, ty: W.BH / 2 + 10, dist: C3.fitD, pitch: .98, yaw: 0 }, dur: .9 }; }
$('#zoomReset').addEventListener('click', camHome);
$('#memo').addEventListener('click', () => $('#memo').classList.add('hide'));
$('#snd').addEventListener('click', () => { AU.on = !AU.on; localStorage.setItem('tv_snd', AU.on ? '1' : '0'); $('#snd').textContent = AU.on ? '🔊' : '🔇'; iosMedia(); auInit(); if (AU.master) AU.master.gain.value = AU.on ? .55 : 0; });
$('#snd').textContent = AU.on ? '🔊' : '🔇';
addEventListener('resize', () => layout());
document.addEventListener('visibilitychange', () => {
  paused = document.hidden || (typeof overlayOpen === 'function' && overlayOpen());
  if (AU.ctx) { if (paused) AU.ctx.suspend(); else AU.ctx.resume(); }
  if (!document.hidden && started && W && !window.VISIT && nowMs() - W.g.seen > 5000) { const o = catchUp(); if (o.ms > 6e5 || o.day) showBack(o); }
});
