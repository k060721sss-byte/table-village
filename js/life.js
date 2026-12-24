/* 탁자위의 마을 3D — 불 · 이동 · 낙하 · 죽음 · 사람/동물 AI · 건물과 식물의 변화 · 인구 */
'use strict';

/* ───────── 불 ───────── */
function ignite(i, amt = .5) {
  if (i < 0 || W.type[i] === 2 || W.type[i] === 1) return false;
  if (W.fuel[i] < .15 && W.fire[i] === 0) return false;
  if (W.fire[i] < amt) { W.fire[i] = amt; W.dirty = true; }
  return true;
}
function fireTick(dt) {
  const { GW, n, fire, fuel, moist, type, burnt, base } = W; let cnt = 0;
  const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  for (let i = 0; i < n; i++) {
    const f = fire[i];
    if (f > 0) {
      cnt++;
      fuel[i] -= .07; moist[i] = Math.max(0, moist[i] - .02);
      if (fuel[i] <= 0) { fuel[i] = 0; fire[i] = Math.max(0, f - .22); if (fire[i] === 0) { burnt[i] = 1; W.dirty = true; } }
      else fire[i] = Math.min(1, f + .15);
      if (f > .35) {
        const x = i % GW, y = (i / GW) | 0;
        for (let k = 0; k < 8; k++) {
          const j = idx(x + nb[k][0], y + nb[k][1]);
          if (j < 0 || fire[j] > 0 || fuel[j] < .25 || type[j] === 2 || type[j] === 1) continue;
          const p = (k < 4 ? .072 : .032) * Math.pow(1 - moist[j], 1.75);
          if (R() < p) { fire[j] = .12; W.dirty = true; }
        }
      }
    } else {
      if (burnt[i] > 0) {
        const b0 = burnt[i];
        burnt[i] = Math.max(0, b0 - dt * (.01 + moist[i] * .035));
        if (burnt[i] < .5) fuel[i] = Math.min(1, fuel[i] + dt * .03);
        if ((b0 * 10 | 0) !== (burnt[i] * 10 | 0)) W.dirty = true;
      } else if (type[i] === 0 || type[i] === 4) fuel[i] = Math.min(1, fuel[i] + dt * .05);
      if (type[i] !== 2) {
        const m0 = moist[i]; moist[i] += (base[i] - m0) * dt * .012;
        if (Math.abs(m0 - moist[i]) > .0005 && R() < .02) W.dirty = true;
      }
    }
  }
  W.fireCount = cnt;
}

/* ───────── 이동 ───────── */
// 건물을 뚫지 않고 둘레로 돌아간다. 목적지가 건물 안이면(집·창고) 그냥 들어가고, 안에서 나올 때도 막지 않는다
const ROAM = { wander: 1, play: 1, visit: 1, dance: 1, line: 1, chat: 1 };
const CAMP = { x: 0, y: 0 }; // 모닥불도 밟지 않는다
function wallOf(x, y) { { const dx = x - V.cx, dy = y - V.cy; if (dx * dx + dy * dy < 144) { CAMP.x = V.cx; CAMP.y = V.cy; return { b: CAMP, r: 12, dx, dy }; } } for (const b of W.blds) if (b.built && !b.gone && b.kind !== 'field') { const r = bR(b.kind) * .82 + 2, dx = x - b.x, dy = y - b.y; if (dx * dx + dy * dy < r * r) return { b, r, dx, dy }; } return null; }
function moveTo(e, tx, ty, speed, dt) {
  const soft = e.kind === 'sheep' || e.kind === 'p' && !e.thief;
  if (soft && (e.kind === 'sheep' || e.task && ROAM[e.task.type])) { const w = wallOf(tx, ty); if (w) { const l = hyp(w.dx, w.dy) || 1; tx = w.b.x + (l > 1 ? w.dx / l : 0) * (w.r + 1); ty = w.b.y + (l > 1 ? w.dy / l : 1) * (w.r + 1); } }
  const dx = tx - e.x, dy = ty - e.y, d = hyp(dx, dy);
  if (d < 2) { e.moving = false; return true; }
  let sp = speed; if (e.swim) sp *= .45; if (e.kind === 'p' && !e.thief && hasLaw('run')) sp *= 1.6;
  if (isNight() && e.kind === 'wolf') sp *= 1.15;
  const s = Math.min(d, sp * dt);
  let nx = e.x + dx / d * s, ny = e.y + dy / d * s;
  if (soft) {
    const w = wallOf(nx, ny);
    if (w && hyp(tx - w.b.x, ty - w.b.y) > w.r && hyp(e.x - w.b.x, e.y - w.b.y) > w.r - 1.5) { // 걸음만큼 둘레를 따라 돈다
      const a0 = Math.atan2(e.y - w.b.y, e.x - w.b.x), df = Math.atan2(ty - w.b.y, tx - w.b.x) - a0, a = a0 + (Math.sin(df) < 0 ? -1 : 1) * s / w.r; nx = w.b.x + Math.cos(a) * w.r; ny = w.b.y + Math.sin(a) * w.r;
      if (wallOf(nx, ny) && wallOf(nx, ny).b !== w.b || !onBoard(nx, ny, 4)) { nx = e.x + dx / d * s; ny = e.y + dy / d * s; } // 건물이 다닥다닥 붙은 곳은 막히지 않게 지나간다
    }
  }
  e.x = nx; e.y = ny;
  if (Math.abs(dx) > .5) e.face = dx < 0 ? -1 : 1;
  e.walk += s * .55; e.moving = true;
  if (e.kind === 'p' && !e.swim) { const i = tileAt(e.x, e.y); if (i >= 0) { const w0 = W.wear[i]; W.wear[i] = Math.min(1, w0 + s * .0016); if ((w0 * 8 | 0) !== (W.wear[i] * 8 | 0) && W.wear[i] > .25) W.dirty = true; } }
  return d < 3;
}
function randGround(cx, cy, r, tries = 12) {
  for (let k = 0; k < tries; k++) {
    const a = rand(0, TAU), rr = rand(0, r), x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    if (onBoard(x, y, 8) && groundOk(x, y)) return { x, y };
  }
  return { x: clamp(cx, 10, W.BW - 10), y: clamp(cy, 10, W.BH - 10) };
}
function dangerFor(e) {
  const tx = Math.floor(e.x / TS), ty = Math.floor(e.y / TS);
  let best = null, bd = 1e9;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    const i = idx(tx + dx, ty + dy);
    if (i >= 0 && W.fire[i] > .15) { const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = { x: (tx + dx + .5) * TS, y: (ty + dy + .5) * TS, k: 'fire' }; } }
  }
  for (const m of W.meteors) if (hyp(m.tx - e.x, m.ty - e.y) < 100) return { x: m.tx, y: m.ty, k: 'meteor' };
  return best;
}
function fleeFrom(e, src, dt, speed = 33) {
  let dx = e.x - src.x, dy = e.y - src.y, d = hyp(dx, dy) || 1;
  let tx = e.x + dx / d * 40, ty = e.y + dy / d * 40;
  tx = clamp(tx, 8, W.BW - 8); ty = clamp(ty, 8, W.BH - 8);
  moveTo(e, tx, ty, speed, dt);
}

/* ───────── 공중/낙하 ───────── */
function airPhysics(e, dt) {
  e.vz -= GRAV * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt;
  e.zmax = Math.max(e.zmax || 0, e.z);
  if (W.clock % .05 < dt && Math.hypot(e.vx, e.vy) > 200) part('dust', e.x, e.y, { z: e.z, max: .4, s: 1.5, c: 'rgba(255,255,255,.5)' });
  const inMug = hyp(e.x - W.mug.x, e.y - W.mug.y) < W.mug.r - 3, fl = inMug ? 37 : 0;
  if (e.z <= fl) { e.z = 0; land(e); }
}
function land(e) {
  const impact = hyp(e.vx, e.vy, e.vz);
  if (e.q && qLand(e, !onTable(e.x, e.y) ? 'off' : hyp(e.x - W.mug.x, e.y - W.mug.y) < W.mug.r - 3 ? 'mug' : 'land')) return;
  const soft = e.soft; e.soft = false;
  if (!onTable(e.x, e.y)) { e.air = false; e.falling = true; e.fallT = 0; SFX.fall(); if (e.kind === 'p') say(e, '으아아아…', 1.5, true); return; }
  const m = W.mug;
  if (hyp(e.x - m.x, e.y - m.y) < m.r - 3) {
    e.air = false; burst(m.x, m.y, 18, 'debris', () => ({ z: 37, vx: rand(-60, 60), vy: rand(-60, 60), vz: rand(60, 160), g: 500, c: '#5a3520', s: rand(1.5, 3), max: 1 }));
    SFX.splash(); W.st.coffee++; discover('coffee');
    if (e.kind === 'p') { kill(e, 'coffee'); } else { e.gone = true; log(e.kind === 'wolf' ? '늑대 한 마리가 커피에 빠졌다.' : '양 한 마리가 커피에 빠졌다.'); }
    return;
  }
  if (!e.bounced && Math.abs(e.vz) > 170 && !soft) {
    e.bounced = true; e.impact = impact; e.vz = -e.vz * .3; e.vx *= .45; e.vy *= .45; e.z = .1;
    SFX.thud(); burst(e.x, e.y, 6, 'dust', () => ({ vx: rand(-30, 30), vy: rand(-15, 15), vz: rand(10, 30), max: .6, s: 2, c: 'rgba(220,200,160,.7)' }));
    return;
  }
  const imp = e.impact || impact; e.impact = 0;
  e.air = false; e.vx = e.vy = e.vz = 0; e.bounced = false;
  const i = tileAt(e.x, e.y);
  if (i >= 0 && W.type[i] === 2) { SFX.splash(); burst(e.x, e.y, 10, 'drop', () => ({ vx: rand(-30, 30), vy: rand(-20, 20), vz: rand(40, 110), g: 400, max: .7, c: '#bfe6f5' })); }
  if (soft) return;
  if (e.kind === 'p') {
    if (imp > 560) {
      if (e.safe || R() < .5) { e.daze = 4; e.fear = Math.min(1, e.fear + .5); say(e, '살…았다?', 2.5, true); discover('cannon'); log(K('<b>{n}</b>{n:이/가} 하늘을 날고도 살아남았다. 전설이 되었다.', { n: e.name }), 'gold'); }
      else kill(e, 'impact');
    } else if (imp > 250) { e.daze = 2.4; e.fear = Math.min(1, e.fear + .25); say(e, pick(L.landHard), 2, true); }
    else say(e, pick(L.landOk), 1.8, true);
  } else {
    if (imp > 600) { e.gone = true; burst(e.x, e.y, 8, 'ghost', () => ({ vz: 20, max: 1.5, c: '#fff' })); }
    else if (imp > 250) e.daze = 2;
    if (e.kind === 'sheep' && !e.gone) { say(e, '메…', 1.2); }
  }
}
function updFalling(e, dt) {
  e.fallT += dt; e.x += e.vx * dt * .4; e.y += e.vy * dt * .4;
  if (e.fallT > 1.3) {
    e.gone = true; W.st.offtable++; discover('offtable');
    if (e.kind === 'p') kill(e, 'offtable', true);
    else log(e.kind === 'wolf' ? '늑대 한 마리가 탁자 밑으로 떨어졌다.' : '양 한 마리가 탁자 밑으로 떨어졌다.', '', 'falla', 6);
  }
}

/* ───────── 죽음 ───────── */
const DEATH = {
  fire: n => K('<b>{n}</b>{n:이/가} 불길에 휩싸였다.', { n }),
  lightning: n => K('<b>{n}</b>{n:이/가} 번개에 맞았다.', { n }),
  meteor: n => K('<b>{n}</b>{n:은/는} 하늘에서 떨어진 돌을 피하지 못했다.', { n }),
  wolf: n => K('<b>{n}</b>{n:이/가} 늑대에게 당했다.', { n }),
  offtable: n => K('<b>{n}</b>{n:이/가} 탁자 밑으로 떨어졌다. 다시는 돌아오지 않았다.', { n }),
  coffee: n => K('<b>{n}</b>{n:이/가} 커피에 빠졌다. 아직 따뜻했다.', { n }),
  impact: n => K('<b>{n}</b>{n:은/는} 너무 높이 날았다.', { n }),
};
function kill(p, cause, silent) {
  if (p.gone && !silent) return;
  p.gone = true; p.dead = true; releaseTask(p);
  W.st.deaths++; W.st.cause[cause] = (W.st.cause[cause] || 0) + 1;
  if (['lightning', 'meteor', 'offtable', 'coffee', 'impact'].includes(cause)) W.st.kills++;
  log(DEATH[cause](p.name), 'big'); mood(-2.5); if (p.q) dropQuest(p.q);
  if (!['offtable', 'coffee'].includes(cause)) {
    W.graves.push({ x: p.x, y: p.y, t: 0 });
    part('ghost', p.x, p.y, { z: 8, vz: 14, max: 2.2, c: '#fff' });
  }
  SFX.sad();
  for (const o of W.people) if (!o.gone && o !== p && hyp(o.x - p.x, o.y - p.y) < 90) {
    if (['lightning', 'meteor', 'impact', 'offtable', 'coffee'].includes(cause)) o.fear = Math.min(1, o.fear + .2);
    if (R() < .5) say(o, pick([`${p.name}!!`, '안 돼!', '세상에…']), 2);
  }
  if (popNow() === 0) setTimeout(() => { if (popNow() === 0) { log('마을에 아무도 남지 않았다…', 'big'); setTimeout(() => { for (let k = 0; k < 2; k++) addBaby(true); log(T2('…그런데 탁자 틈에서 두 사람이 기어 나왔다.', '…but then two people crawled out of a crack in the table.'), 'good'); }, 3000); } }, 1500);
}

/* ───────── 사람 AI ───────── */
function releaseTask(p) { if (p.task && p.task.t && p.task.t.res === p) p.task.t.res = null; p.task = null; }
function setTask(p, type, t, extra) { releaseTask(p); p.task = Object.assign({ type, t, ph: 0, w: 0 }, extra || {}); if (t && typeof t === 'object' && type !== 'build') t.res = p; }
const freeRes = (o, p) => !o.res || o.res === p || o.res.gone || !o.res.task || o.res.task.t !== o;
function nearest(arr, p, ok) { let b = null, bd = 1e9; for (const o of arr) { if (!ok(o)) continue; const d = hyp(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; b = o; } } return b; }
function chooseTask(p) {
  if (W.dance > 0) { const a = rand(0, TAU), r = rand(16, 46); return setTask(p, 'dance', null, { x: V.cx + Math.cos(a) * r, y: V.cy + Math.sin(a) * r * .7, wait: W.dance }); }
  if (p.age < 1) { const c = p.home && p.home.built ? p.home : { x: V.cx, y: V.cy }; const g = randGround(c.x, c.y, 50); setTask(p, 'play', null, { x: g.x, y: g.y, wait: rand(1, 3) }); return; }
  if (hasLaw('line') && R() < .6) return setTask(p, 'line', null, { wait: rand(12, 20) });
  const site = nearest(allB(), p, b => !b.built && !b.gone && W.people.filter(q => q.task && q.task.t === b).length < 4);
  if (site && !BLD[site.kind].fix && R() < .75) return setTask(p, 'build', site);
  const r = R(), near = (arr, ok, d) => { const o = nearest(arr, p, o => ok(o) && freeRes(o, p)); return o && hyp(o.x - p.x, o.y - p.y) < d ? o : null; };
  let o;
  if (r < .2 && (o = near(W.trees, o => o.growth > .7 && !o.burning && !o.charred, 380))) return setTask(p, 'chop', o);
  if (r < .3 && (o = near(W.rocks, o => o.s > 2.4, 420))) return setTask(p, 'quarry', o);
  if (r < .42 && (o = near(W.fields, o => o.built && o.growth > .5, 500))) return setTask(p, 'harvest', o);
  if (r < .5 && (o = near(W.bushes, o => o.berries >= 1, 300))) return setTask(p, 'forage', o);
  if (r < .58 && (o = W.blds.find(b => b.kind === 'well' && b.built))) { const a = rand(-.4, Math.PI + .4), d = bR(o.kind) * .82 + rand(3, 5); return setTask(p, 'water', o, { ox: Math.cos(a) * d, oy: Math.sin(a) * d, wait: rand(2, 4) }); }
  if (r < .66 && (o = shrineB())) { const a = rand(-.4, Math.PI + .4), d = bR(o.kind) * .82 + rand(5, 12); return setTask(p, 'pray', o, { ox: Math.cos(a) * d, oy: Math.sin(a) * d, wait: rand(4, 7) }); }
  if (r < .76) { const q = pick(W.people); if (q !== p && !q.gone && !q.inside && !q.held && !q.air && !q.q && q.age >= 1 && hyp(q.x - p.x, q.y - p.y) < 160) return setTask(p, 'chat', q, { wait: rand(4, 7) }); }
  const bl = W.blds.filter(b => b.built);
  if (r < .92 && bl.length) { o = pick(bl); const a = rand(.2, Math.PI - .2), d = bR(o.kind) + rand(4, 12); return setTask(p, 'visit', null, { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d, wait: rand(2, 5), look: o }); }
  const g = randGround(V.cx, V.cy, 90);
  setTask(p, 'wander', null, { x: g.x, y: g.y, wait: rand(1, 4) });
}
// 일한 만큼 조금씩 세금이 된다 (모닥불에 내려놓을 때)
function deliver(p) { const v = Math.max(1, I() * .012); W.g.coin += v; const s = toScreen(p.x, p.y, 26); floatTxt(s.x, s.y, '+' + fmt(v), '#ffe9b8', 12); }
function runTask(p, dt) {
  const k = p.task; if (!k) return;
  const ret = () => { // 모닥불(식량은 창고가 있으면 창고)로 돌아가 내려놓기
    const st = p.carry === 'food' ? nearest(W.blds, p, b => b.kind === 'granary' && b.built) : null;
    if (st ? moveTo(p, st.x + 4 * p.face, st.y + bR(st.kind) * .82 + 4, 24, dt) : moveTo(p, V.cx + 12 * p.face, V.cy + 7, 24, dt)) { deliver(p); p.carry = null; releaseTask(p); }
  };
  switch (k.type) {
    case 'call': k.w += dt; if (moveTo(p, k.x, k.y, 78, dt) || k.w > 12) arrive(p, k); break;
    case 'line': { // 한 줄로 마을을 돈다
      const l = W.people.filter(q => q.task && q.task.type === 'line'), a = W.clock * .11 - l.indexOf(p) * .115, x = V.cx + Math.cos(a) * 78, y = V.cy + Math.sin(a) * 52; k.wait -= dt; if (k.wait <= 0 || !onBoard(x, y, 6)) return releaseTask(p); moveTo(p, x, y, 30, dt); p.moving = true; break;
    }
    case 'wander': case 'play': case 'visit':
      if (k.ph === 0) { k.w += dt; if (moveTo(p, k.x, k.y, k.type === 'play' ? 22 : 16, dt) || k.w > 20) k.ph = 1; }
      else { p.moving = false; if (k.look) p.face = p.x < k.look.x ? 1 : -1; k.wait -= dt; if (k.wait <= 0) releaseTask(p); }
      break;
    case 'chat': {
      const q = k.t; if (q.gone || q.inside || q.held || q.air || q.q) return releaseTask(p);
      if (k.ph === 0) { k.w += dt; moveTo(p, q.x + (p.x < q.x ? -8 : 8), q.y, 22, dt); if (hyp(p.x - q.x, p.y - q.y) < 11) { k.ph = 1; k.say = 0; if (!q.task || q.task.type === 'wander' || q.task.type === 'visit') { releaseTask(q); q.task = { type: 'wander', ph: 1, wait: k.wait, look: p, x: q.x, y: q.y }; } } else if (k.w > 14) releaseTask(p); }
      else { p.moving = false; p.face = p.x < q.x ? 1 : -1; k.wait -= dt; k.say -= dt; if (k.say <= 0) { k.say = rand(1.6, 2.4); say(R() < .5 ? p : q, pick(L.chat), 1.8); } if (k.wait <= 0) { p.love = Math.min(1, p.love + .02); releaseTask(p); } }
      break;
    }
    case 'dance':
      if (W.dance <= 0) return releaseTask(p);
      if (k.ph === 0) { if (moveTo(p, k.x, k.y, 34, dt)) k.ph = 1; }
      else { p.moving = false; p.cheer = .3; if (R() < dt * 1.5) p.face *= -1; if (R() < dt * .3) say(p, pick(L.dance), 1.4); if (R() < dt * .8) part('heart', p.x, p.y, { z: 18, vz: 22, max: 1.2, s: 1.5, c: pick(['#ff6b8a', '#ffd34a', '#7cd0ff']) }); }
      break;
    case 'chop': {
      const t = k.t;
      if (k.ph === 0) {
        if (!W.trees.includes(t) || t.burning || t.charred) return releaseTask(p);
        if (moveTo(p, t.x - 6 * (p.x < t.x ? 1 : -1), t.y + 1, 24, dt)) { k.ph = 1; p.face = p.x < t.x ? 1 : -1; }
      } else if (k.ph === 1) {
        if (!W.trees.includes(t) || t.burning) return releaseTask(p);
        p.moving = false; k.w += dt; t.shake = .15;
        if ((k.w * 3 | 0) !== ((k.w - dt) * 3 | 0)) { SFX.chop(); part('chip', t.x, t.y, { z: 5, vx: rand(-30, 30), vy: rand(-10, 10), vz: rand(30, 70), g: 300, max: .6, c: '#c8955a', s: 1.4 }); }
        if (k.w > 2.8) {
          W.trees.splice(W.trees.indexOf(t), 1);
          burst(t.x, t.y, 8, 'leaf', () => ({ z: 14, vx: rand(-25, 25), vy: rand(-15, 15), vz: rand(10, 40), g: 60, max: 1.3, c: pick(['#58a048', '#3f7f3a', '#7cbf57']), s: 1.6 }));
          p.carry = 'wood'; k.ph = 2;
        }
      } else ret();
      break;
    }
    case 'forage': {
      const b = k.t;
      if (k.ph === 0) { if (!W.bushes.includes(b) || b.berries < 1) return releaseTask(p); if (moveTo(p, b.x - 5, b.y + 2, 24, dt)) k.ph = 1; }
      else if (k.ph === 1) { p.moving = false; k.w += dt; if (k.w > 1.4) { b.berries--; b.t = 0; p.carry = 'food'; k.ph = 2; if (R() < .12) SFX.pop(); } }
      else ret();
      break;
    }
    case 'harvest': {
      const f = k.t;
      if (k.ph === 0) { if (!W.fields.includes(f) || !f.built) return releaseTask(p); if (moveTo(p, f.x + (p.id % 5 - 2) * 4, f.y + 2, 24, dt)) k.ph = 1; }
      else if (k.ph === 1) { p.moving = false; k.w += dt; if (k.w > 2) { p.carry = 'food'; k.ph = 2; if (R() < .12) SFX.pop(); } }
      else ret();
      break;
    }
    case 'quarry': {
      const t = k.t;
      if (k.ph === 0) {
        if (!W.rocks.includes(t)) return releaseTask(p);
        if (moveTo(p, t.x - 6 * (p.x < t.x ? 1 : -1), t.y + 1, 24, dt)) { k.ph = 1; p.face = p.x < t.x ? 1 : -1; }
      } else if (k.ph === 1) {
        if (!W.rocks.includes(t)) return releaseTask(p);
        p.moving = false; k.w += dt;
        if ((k.w * 2.5 | 0) !== ((k.w - dt) * 2.5 | 0)) { SFX.stone(); part('chip', t.x, t.y, { z: 3, vx: rand(-30, 30), vy: rand(-10, 10), vz: rand(30, 70), g: 300, max: .6, c: '#b8b4ac', s: 1.3 }); }
        if (k.w > 3.2) { t.s -= 1.1; if (t.s < 2.4) W.rocks.splice(W.rocks.indexOf(t), 1); p.carry = 'stone'; k.ph = 2; }
      } else ret();
      break;
    }
    case 'build': {
      const s = k.t; if (s.gone || s.built) return releaseTask(p);
      const sr = bR(s.kind), sa = (p.id * 2.4) % TAU;
      if (moveTo(p, s.x + Math.cos(sa) * (sr + 2), s.y + Math.sin(sa) * (sr * .9) + 2, 26, dt)) {
        p.moving = false; p.face = p.x < s.x ? 1 : -1; k.w += dt;
        if (R() < dt * 3) { SFX.tick(); part('chip', s.x + rand(-6, 6), s.y, { z: 6, vz: 40, vx: rand(-20, 20), g: 200, max: .5, c: '#d6a868', s: 1.2 }); }
        if (R() < dt * .1) say(p, pick(L.build), 1.6);
        if (k.w > 25) releaseTask(p);
      }
      break;
    }
    case 'water': {
      const s = k.t;
      if (!s.built || s.gone) return releaseTask(p);
      if (k.ph === 0) { if (moveTo(p, s.x + k.ox, s.y + k.oy, 20, dt)) k.ph = 1; }
      else {
        p.moving = false; p.face = p.x < s.x ? 1 : -1; k.wait -= dt;
        if (R() < dt * 3) part('drop', s.x + rand(-2, 2), s.y, { z: 8, vz: rand(20, 40), vx: rand(-6, 6), g: 160, max: .7, c: '#7fc4ee', s: 1.4 });
        if (k.wait <= 0) { p.love = Math.min(1, p.love + .01); releaseTask(p); }
      }
      break;
    }
    case 'pray': {
      const s = k.t;
      if (!s.built || s.gone) return releaseTask(p);
      if (k.ph === 0) { if (moveTo(p, s.x + k.ox, s.y + k.oy, 20, dt)) k.ph = 1; }
      else {
        p.moving = false; p.face = p.x < s.x ? 1 : -1; k.wait -= dt; p.praying = true;
        if (R() < dt * 1.5) part('mote', p.x, p.y, { z: 12, vz: 30, vx: rand(-4, 4), max: 1.6, c: '#ffd34a', s: 1.6 });
        if (k.wait <= 0) { p.praying = false; p.love = Math.min(1, p.love + .05); releaseTask(p); }
      }
      break;
    }
  }
}
// 서 있는 사람끼리 포개지지 않게 살살 벌어진다 (엎드린 사람은 자리를 더 차지한다)
function spreadOut(dt) {
  const L = W.people.filter(p => !p.gone && !p.inside && !p.held && !p.air && !p.falling && !p.moving && !p.q && !(p.task && (p.task.type === 'build' || p.task.type === 'sleep')));
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], low = a.kneel > 0 || b.kneel > 0, r = low ? 14 : 8, w = low ? .68 : 1; let dx = (b.x - a.x) * w, dy = b.y - a.y; if (dx > r || dx < -r || dy > r || dy < -r) continue; // 엎드린 몸은 옆으로 길다
    let d = hyp(dx, dy); if (d >= r) continue; if (d < .1) { dx = Math.cos(a.id * 2.4); dy = Math.sin(a.id * 2.4); d = 1; }
    const s = Math.min((r - d) * .5, dt * (low ? 14 : 7)) / d; for (const [p, k] of [[a, -s], [b, s]]) { const x = p.x + dx * k, y = p.y + dy * k; if (onBoard(x, y, 6) && groundOk(x, y) && !wallOf(x, y)) { p.x = x; p.y = y; } }
  }
}
function updatePerson(p, dt) {
  if (p.bubble) { p.bubble.t -= dt; if (p.bubble.t <= 0) p.bubble = null; }
  if (p.char > 0) p.char -= dt;
  if (p.cheer > 0) p.cheer -= dt;
  p.praying = p.task && p.task.type === 'pray' && p.task.ph === 1;
  p.drawing = !!(p.task && p.task.type === 'water' && p.task.ph === 1);
  if (p.held) { p.walk += dt * 25; p.moving = true; return; }
  if (p.falling) return updFalling(p, dt);
  if (p.air) { airPhysics(p, dt); return; }
  const ti = tileAt(p.x, p.y);
  p.swim = ti >= 0 && W.type[ti] === 2;
  if (!p.inside && !p.q && ti >= 0 && W.fire[ti] > .35) { p.burn += dt; if (p.burn > .8) { kill(p, 'fire'); return; } } else p.burn = Math.max(0, p.burn - dt);
  p.hp = Math.min(1, p.hp + dt * .05);
  if (p.age < 1) p.age = Math.min(1, p.age + dt / 45);
  p.love = Math.max(.05, p.love - dt * .002); p.fear = Math.max(.03, p.fear - dt * .004);
  if (p.kneel > 0) { p.kneel -= dt; p.moving = false; return; }
  if (p.daze > 0) { p.daze -= dt; p.moving = false; return; }
  if (p.q && qPerson(p, dt)) return; // 소원을 비는 사람은 그대로
  if (p.inside) {
    if (!isNight() || hasLaw('night') || W.dance > 0 || !p.home || !p.home.built || p.home.gone) { p.inside = false; if (p.home) { p.x = p.home.x; p.y = p.home.y + 8; } if (!isNight() && R() < .3) say(p, pick(['잘 잤다!', '아함~', '좋은 아침!'])); }
    return;
  }
  // 탁자 위로 떨어졌으면 판으로 돌아가기
  if (!onBoard(p.x, p.y)) { releaseTask(p); if (R() < dt * .4) say(p, pick(['여긴 어디지…', '거대한 나무 평원이다…', '집에 가야 해'])); moveTo(p, clamp(p.x, 12, W.BW - 12), clamp(p.y, 12, W.BH - 12), 22, dt); return; }
  // 위험
  const dg = dangerFor(p);
  if (dg) {
    if (p.fleeT <= 0) { say(p, dg.k === 'meteor' ? '하늘이 무너진다!' : pick(L.fire), 1.8); p.fleeT = 3; }
    p.fleeT -= dt; releaseTask(p); p.task = { type: 'flee' }; fleeFrom(p, dg, dt); return;
  }
  p.fleeT = Math.max(0, p.fleeT - dt);
  // 늑대
  const wolf = W.animals.some(a => a.kind === 'wolf') && nearest(W.animals, p, a => a.kind === 'wolf' && !a.gone && !a.held && !a.air && !a.falling && hyp(a.x - p.x, a.y - p.y) < 80);
  if (wolf) {
    const fighters = W.people.filter(q => !q.gone && !q.inside && q.age >= 1 && !q.air && !q.held && hyp(q.x - wolf.x, q.y - wolf.y) < 90).length;
    if (fighters >= 5 && p.age >= 1 && !wolf.q) {
      if (!p.task || p.task.type !== 'fight') { releaseTask(p); p.task = { type: 'fight' }; say(p, pick(['덤벼라!', '다 같이!', '물러가라!']), 1.5); }
      if (hyp(wolf.x - p.x, wolf.y - p.y) > 8) moveTo(p, wolf.x, wolf.y, 30, dt);
      else { p.moving = false; wolf.hp -= dt * .22; wolf.daze = Math.max(wolf.daze, .1); if (R() < dt * 4) part('star', wolf.x, wolf.y, { z: 8, vz: 30, vx: rand(-20, 20), max: .4, c: '#fff', s: 1.5 }); }
      return;
    }
    if (!p.task || p.task.type !== 'flee') say(p, pick(['늑대다!!', '으악 늑대!']), 1.6);
    releaseTask(p); p.task = { type: 'flee' }; fleeFrom(p, wolf, dt, 31); return;
  }
  if (p.task && (p.task.type === 'flee' || p.task.type === 'fight')) p.task = null;
  // 자다가 비를 맞고 깼다: 비구름을 피해 달아났다가, 마르면 다시 잔다
  if (p.wet > 0) {
    const c = W.cloud, near = c.a > .05 && hyp(p.x - c.x, p.y - c.y) < 95; p.wet = near ? Math.max(p.wet, 3) : p.wet - dt;
    if (near) { releaseTask(p); p.task = { type: 'flee' }; fleeFrom(p, c, dt); return; }
    if (isNight() && p.wet > 0) { p.moving = false; if (R() < dt * .3) say(p, pick([T2('에취!', 'Achoo!'), T2('으슬으슬', 'Brrr')]), 1.4); return; }
  }
  // 밤 (잔치 중엔 안 잔다)
  if (isNight() && W.dance <= 0 && !hasLaw('night') && !(p.task && p.task.type === 'call')) {
    if (p.carry) { runTask(p, dt); return; }
    if (p.home && p.home.built && !p.home.burning) {
      releaseTask(p); p.task = { type: 'home' };
      if (moveTo(p, p.home.x, p.home.y + 3, 24, dt)) { p.inside = true; p.task = null; }
      return;
    }
    releaseTask(p); p.task = { type: 'sleep' };
    if (!p.sleepSpot || hyp(p.sleepSpot.x - V.cx, p.sleepSpot.y - V.cy) > 40) { const a = rand(0, TAU); p.sleepSpot = { x: V.cx + Math.cos(a) * rand(14, 26), y: V.cy + Math.sin(a) * rand(10, 18) }; }
    if (moveTo(p, p.sleepSpot.x, p.sleepSpot.y, 20, dt)) { p.moving = false; if (R() < dt * .25) say(p, 'zzz', 1.5); }
    return;
  }
  if (p.task && (p.task.type === 'home' || p.task.type === 'sleep')) p.task = null;
  if (W.dance > 0 && (!p.task || (p.task.type !== 'dance' && p.task.type !== 'call'))) { p.carry = null; releaseTask(p); }
  if (!p.task) chooseTask(p);
  runTask(p, dt);
  // 잡담
  p.speak -= dt;
  if (p.speak <= 0) {
    p.speak = rand(9, 22);
    if (R() < .45) say(p, pick(p.age >= 1 && R() < .3 ? RUMOR[Math.max(0, eraIdx(ST()) - (R() < .3 ? 1 : 0))] : p.age < 1 ? L.kid : p.fear > .5 ? L.fear : p.love > .45 ? L.love : L.day));
  }
}

/* ───────── 동물 AI ───────── */
function updateAnimal(a, dt) {
  if (a.bubble) { a.bubble.t -= dt; if (a.bubble.t <= 0) a.bubble = null; }
  if (a.held) { a.walk += dt * 20; return; }
  if (a.falling) return updFalling(a, dt);
  if (a.air) { airPhysics(a, dt); return; }
  const ti = tileAt(a.x, a.y);
  a.swim = ti >= 0 && W.type[ti] === 2;
  if (ti >= 0 && W.fire[ti] > .35) { a.burn = (a.burn || 0) + dt; if (a.burn > .8) { a.gone = true; part('ghost', a.x, a.y, { z: 6, vz: 14, max: 1.6, c: '#fff' }); if (a.kind === 'wolf') log('늑대가 불길 속에 사라졌다.', '', 'wfire', 5); return; } }
  if (a.daze > 0) { a.daze -= dt; a.moving = false; if (a.kind !== 'wolf' || a.hp > 0) return; }
  if (!onBoard(a.x, a.y) && a.kind !== 'wolf') { moveTo(a, clamp(a.x, 12, W.BW - 12), clamp(a.y, 12, W.BH - 12), 18, dt); return; }
  const dg = dangerFor(a);
  if (a.kind === 'sheep') {
    if (a.q) { a.moving = false; a.t -= dt; if (a.t <= 0) { const s = a.q.seen; a.t = s ? rand(3, 5) : rand(16, 26); say(a, '메에!!', 1.6, s); } return; }
    if (dg) { fleeFrom(a, dg, dt, 30); return; }
    const wolf = nearest(W.animals, a, o => o.kind === 'wolf' && !o.gone && !o.air && hyp(o.x - a.x, o.y - a.y) < 70);
    if (wolf) { fleeFrom(a, wolf, dt, 27); if (R() < dt) say(a, '메에!!', 1); return; }
    a.t -= dt;
    if (a.t <= 0) { const g = randGround(a.x, a.y, 40); a.tx = g.x; a.ty = g.y; a.t = rand(3, 7); if (R() < .15) { say(a, '메에~', 1.2); if (R() < .3) SFX.baa(); } }
    if (a.t > 1.5) moveTo(a, a.tx, a.ty, 9, dt); else a.moving = false;
    return;
  }
  // 늑대
  if (a.hp <= 0) {
    a.gone = true; W.st.wolfslain = (W.st.wolfslain || 0) + 1; discover('wolfslain');
    burst(a.x, a.y, 10, 'dust', () => ({ vx: rand(-40, 40), vy: rand(-20, 20), vz: rand(20, 60), max: .8, s: 2.5, c: 'rgba(120,120,130,.8)' }));
    log('마을 사람들이 힘을 합쳐 늑대를 물리쳤다!', 'good');
    for (const p of W.people) if (!p.gone && hyp(p.x - a.x, p.y - a.y) < 100) { say(p, pick(['해냈다!', '만세!', '우리가 이겼다!']), 2); p.fear = Math.max(0, p.fear - .2); }
    if (a.q) finishQuest(a.q); return;
  }
  if (dg) { fleeFrom(a, dg, dt, 34); return; }
  a.life -= dt;
  if (a.life <= 0) { // 떠나기
    const ex = a.x < W.BW / 2 ? -W.M - 30 : W.BW + W.M + 30;
    moveTo(a, ex, a.y, 30, dt);
    if (!onTable(a.x, a.y)) { a.gone = true; log('늑대가 탁자 밖으로 사라졌다.', '', 'wleave', 5); }
    return;
  }
  if (!onBoard(a.x, a.y)) { moveTo(a, clamp(a.x, 12, W.BW - 12), clamp(a.y, 12, W.BH - 12), 26, dt); return; }
  if (a.eat > 0) { a.eat -= dt; a.moving = false; return; }
  const tg = a.target;
  if (!tg || tg.gone || tg.inside || tg.held || tg.air || hyp(tg.x - a.x, tg.y - a.y) > 300) {
    a.target = nearest(W.animals, a, o => o.kind === 'sheep' && !o.gone && !o.held && !o.air && hyp(o.x - a.x, o.y - a.y) < 230)
      || nearest(W.people, a, o => !o.gone && !o.inside && !o.held && !o.air && !o.falling && hyp(o.x - a.x, o.y - a.y) < 280);
  }
  if (a.target) {
    const t = a.target;
    moveTo(a, t.x, t.y, 31, dt);
    if (hyp(t.x - a.x, t.y - a.y) < 7) {
      a.atk += dt;
      if (a.atk > .7) {
        a.atk = 0; a.eat = 4; a.target = null;
        if (a.q) { t.air = true; t.soft = true; t.vz = 120; t.vx = (t.x < a.x ? -1 : 1) * 70; t.vy = 0; releaseTask(t); if (t.kind === 'p') say(t, T2('엄마야!', 'Yikes!'), 1.6, true); } // 소원으로 온 늑대는 놀래기만 한다 (못 보고 지나쳐도 다치지 않게)
        else if (t.kind === 'p') kill(t, 'wolf'); else { t.gone = true; burst(t.x, t.y, 8, 'dust', () => ({ vx: rand(-30, 30), vy: rand(-15, 15), vz: rand(10, 40), max: .7, s: 2.5, c: 'rgba(255,255,255,.9)' })); }
        if (R() < .5) SFX.howl();
      }
    } else a.atk = 0;
  } else {
    a.t -= dt; if (a.t <= 0) { const g = randGround(a.x, a.y, 80); a.tx = g.x; a.ty = g.y; a.t = rand(2, 4); }
    moveTo(a, a.tx, a.ty, 16, dt);
  }
}

/* ───────── 건물과 식물의 변화 ───────── */
function updWorldObjs(dt) {
  for (const t of W.trees) {
    if (t.shake > 0) t.shake -= dt;
    const i = tileAt(t.x, t.y);
    if (t.burning > 0) {
      t.burning += dt;
      if (i >= 0) { W.fire[i] = Math.max(W.fire[i], .9); W.fuel[i] = Math.max(W.fuel[i], .4); }
      if (R() < dt * 9) part('flame', t.x + rand(-5, 5), t.y, { z: rand(8, 20) * t.growth, vz: rand(12, 30), max: rand(.4, .8), s: rand(1.5, 3) });
      if (R() < dt * 3) part('smoke', t.x, t.y, { z: 22, vz: 18, max: 2.5, s: 3, c: '#4a4440' });
      if (t.burning > 5) { t.burning = 0; t.charred = true; }
      continue;
    }
    if (t.charred) { t.charT += dt; if (t.charT > 40) t.gone = true; continue; }
    if (i >= 0 && W.fire[i] > .3) { t.burning = .01; continue; }
    if (t.growth < 1 && i >= 0) t.growth = Math.min(1, t.growth + dt * (.006 + W.moist[i] * .022));
  }
  W.trees = W.trees.filter(t => !t.gone);
  for (const b of W.bushes) {
    const i = tileAt(b.x, b.y);
    if (i >= 0 && W.fire[i] > .3) { b.gone = true; continue; }
    if (b.berries < 3) { b.t += dt * (.6 + (i >= 0 ? W.moist[i] : .4)); if (b.t > 16) { b.berries++; b.t = 0; } }
  }
  W.bushes = W.bushes.filter(b => !b.gone);
  for (const f of W.fields) if (f.built) { // 곡식이 자란 정도 = 걷을 세금이 찬 정도
    const i = tileAt(f.x, f.y); if (i >= 0 && W.fire[i] > .3) f.pend = 0;
    f.growth = clamp(f.pend / Math.max(1, incOf(f) / 60 * bubSec() * 1.5), 0, 1);
  }
  const well = hasBld('well');
  for (const h of W.houses) {
    const i = tileAt(h.x, h.y);
    if (h.built && !h.burning && i >= 0 && (W.fire[i] > .4 || W.fire[tileAt(h.x - 10, h.y)] > .5 || W.fire[tileAt(h.x + 10, h.y)] > .5)) { h.burning = true; h.hp = 1; log('집에 불이 붙었다!', 'big', 'hfire', 6); }
    if (h.burning) {
      h.hp -= dt / 12;
      if (R() < dt * 10) part('flame', h.x + rand(-10, 10), h.y, { z: rand(6, 20), vz: rand(15, 35), max: rand(.4, .8), s: rand(2, 3.5) });
      if (R() < dt * 4) part('smoke', h.x, h.y, { z: 22, vz: 20, max: 3, s: 3.5, c: '#3a3533' });
      if (well && R() < dt * .2) {
        h.burning = false; h.hp = 1; burst(h.x, h.y, 14, 'drop', () => ({ z: rand(8, 20), vx: rand(-30, 30), vy: rand(-20, 20), vz: rand(30, 80), g: 400, max: .7, c: '#bfe6f5' }));
        log('사람들이 우물물을 길어 날라 불을 껐다.', 'good', 'bucket', 10); discover('bucket');
        for (const p of W.people) if (!p.gone && hyp(p.x - h.x, p.y - h.y) < 80 && R() < .5) say(p, pick(['물 가져와!', '영차! 영차!', '휴, 껐다!']), 1.6);
      } else if (h.hp <= 0) wreck(h, 'fire');
    } else if (h.built && houseTier(h.lv) !== 2 && h.lv > 3 && R() < dt * (isNight() ? .9 : .35)) part('smoke', h.x + (h.lv < 9 ? 0 : 6.5), h.y, { z: 26, vz: 12, vx: 3, max: 2.4, s: 1.6, c: 'rgba(230,230,230,.6)' });
  }
  for (const b of W.blds) if (b.built) {
    if ((b.kind === 'bakery' || b.kind === 'smithy' || b.kind === 'inn') && R() < dt * 1.2) part('smoke', b.x + 5, b.y - 3, { z: 32, vz: 13, vx: 3, max: 2.6, s: 2, c: b.kind === 'smithy' ? 'rgba(120,116,112,.6)' : 'rgba(240,236,230,.6)' });
    if (b.kind === 'smithy' && R() < dt * .8) part('spark', b.x - 6, b.y + 8, { z: 6, vz: rand(20, 50), vx: rand(-20, 20), g: 160, max: .6, c: '#ffb040', s: 1.2 });
    if (b.kind === 'fountain') { if (R() < dt * 26) part('drop', b.x, b.y, { z: 22, vz: rand(26, 40), vx: rand(-13, 13), vy: rand(-9, 9), g: 130, max: .9, c: '#bfe6f5', s: 1.3 }); }
    else if (b.kind === 'band' && R() < dt * .5) part('mote', b.x + rand(-6, 6), b.y, { z: 22, vz: 22, vx: rand(-8, 8), max: 1.6, c: '#ffd34a', s: 1.4 });
  }
  for (const g of W.graves) g.t += dt;
  W.graves = W.graves.filter(g => g.t < 50);
  // 바위는 언덕에서 천천히 다시 솟는다
  if (W.rocks.length < W.rock0 && R() < dt * .06) {
    for (let k = 0; k < 20; k++) { const i = (R() * W.n) | 0; if (W.type[i] !== 4) continue; const x = ((i % W.GW) + .5) * TS, y = (((i / W.GW) | 0) + .5) * TS;
      if (!W.rocks.some(r => hyp(r.x - x, r.y - y) < 10) && !W.trees.some(t => hyp(t.x - x, t.y - y) < 9) && !allB().some(b => hyp(b.x - x, b.y - y) < bR(b.kind) + 5)) { W.rocks.push(newRock(x, y)); break; } }
  }
}

/* ───────── 인구 ───────── */
let homeT = 0, birthT = 6, travelT = 40;
function housing() { // 집 배정
  const cnt = new Map(), hs = W.houses.filter(h => h.built || h.fix); for (const h of hs) cnt.set(h, 0);
  for (const p of W.people) if (p.home && cnt.has(p.home)) cnt.set(p.home, cnt.get(p.home) + 1); else p.home = null;
  for (const p of W.people) if (!p.home) for (const h of hs) if (cnt.get(h) < hcap(h)) { p.home = h; cnt.set(h, cnt.get(h) + 1); break; }
}
function addBaby(grown) {
  const hs = W.houses.filter(h => h.built && !h.burning), h = hs.length ? pick(hs) : null;
  const a = rand(.1, 3), x = h ? h.x + rand(-6, 6) : V.cx + Math.cos(a) * 26, y = h ? h.y + 10 : V.cy + 6 + Math.sin(a) * 16, b = newPerson(x, y, !grown); W.people.push(b); W.st.births++; housing(); return b;
}
function births(dt) {
  birthT -= dt; if (birthT > 0) return; const free = capacity() - popNow(); birthT = free > 8 ? 4 : free > 3 ? 7 : 11;
  if (free <= 0 || isNight()) return;
  const b = addBaby(false); log(ST() < 3 ? K2('빈자리가 있어 아기 <b>{n}</b>{n:이/가} 태어났다.', 'There was room, so baby <b>{n}</b> was born.', { n: b.name }) : K('아기 <b>{n}</b>{n:이/가} 태어났다.', { n: b.name }), 'good', 'birth', 25, ST() > 2); discover('baby'); if (ST() < 3) SFX.chime();
  burst(b.x, b.y, 6, 'heart', () => ({ z: 10, vz: rand(15, 30), vx: rand(-10, 10), max: 1.4, s: 2.2, c: '#ff6b8a' }));
}
function growTable() {
  endEvent(true); endPlace(); W.quests.slice().forEach(dropQuest);
  expandBoard(4, 3); build3D(); layout(); renderTerrain();
  camTween = { t: 0, from: { ...C3 }, to: { tx: W.BW / 2, ty: W.BH / 2 + 10, dist: C3.fitD, pitch: .98, yaw: C3.yaw }, dur: 2.2 };
  W.shake = 10; SFX.thud(); discover('expand');
  for (const p of W.people) if (!p.gone && R() < .5) say(p, pick(['땅이 넓어졌어!', '저 너머엔 뭐가 있지?', '세상이 커졌다!']), 2.2);
}
// 장터가 있으면 탁자 끝에서 나그네가 선물을 들고 온다
function travelers(dt) {
  if (!hasBld('market')) return;
  travelT -= dt; if (travelT > 0) return; travelT = rand(200, 320) * (hasBld('spa') ? .5 : 1);
  if (popNow() >= capacity() + 2) return;
  const side = (R() * 4) | 0, m = W.M * .6, x = side === 0 ? -m : side === 1 ? W.BW + m : rand(20, W.BW - 20), y = side === 2 ? -m : side === 3 ? W.BH + m : rand(20, W.BH - 20);
  const p = newPerson(x, y, false); p.traveler = true; W.people.push(p);
  say(p, pick(['안녕하세요~', '여기가 그 장터인가요?', '탁자 끝에서 왔어요', '물 좀 주세요…']), 3, true);
  log(K('탁자 끝에서 나그네 <b>{n}</b>{n:이/가} 찾아왔다.', { n: p.name }), 'good', 'trav', 20); discover('traveler');
  const s = toScreen(x, y, 20); reward(1.5, s.x, s.y, 5);
}
