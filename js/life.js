/* 탁자위의 마을 3D — 불 · 이동 · 낙하 · 죽음 · 사람/동물 AI · 건물 · 마을 계획 */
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
function moveTo(e, tx, ty, speed, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = hyp(dx, dy);
  if (d < 2) { e.moving = false; return true; }
  let sp = speed; if (e.swim) sp *= .45;
  if (isNight() && e.kind === 'wolf') sp *= 1.15;
  const s = Math.min(d, sp * dt);
  e.x += dx / d * s; e.y += dy / d * s;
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
      if (R() < .22) { e.daze = 4; e.fear = Math.min(1, e.fear + .5); say(e, '살…았다?', 2.5, true); discover('cannon'); log(K('<b>{n}</b>{n:이/가} 하늘을 날고도 살아남았다. 전설이 되었다.', { n: e.name }), 'gold'); }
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
  starve: n => K('<b>{n}</b>{n:이/가} 굶주림으로 세상을 떠났다.', { n }),
  offtable: n => K('<b>{n}</b>{n:이/가} 탁자 밑으로 떨어졌다. 다시는 돌아오지 않았다.', { n }),
  coffee: n => K('<b>{n}</b>{n:이/가} 커피에 빠졌다. 아직 따뜻했다.', { n }),
  impact: n => K('<b>{n}</b>{n:은/는} 너무 높이 날았다.', { n }),
};
function kill(p, cause, silent) {
  if (p.gone && !silent) return;
  p.gone = true; p.dead = true; releaseTask(p);
  W.st.deaths++; W.st.cause[cause] = (W.st.cause[cause] || 0) + 1;
  if (['lightning', 'meteor', 'offtable', 'coffee', 'impact'].includes(cause)) W.st.kills++;
  log(DEATH[cause](p.name), 'big');
  if (!['offtable', 'coffee'].includes(cause)) {
    W.graves.push({ x: p.x, y: p.y, t: 0 });
    part('ghost', p.x, p.y, { z: 8, vz: 14, max: 2.2, c: '#fff' });
  }
  SFX.sad();
  for (const o of W.people) if (!o.gone && o !== p && hyp(o.x - p.x, o.y - p.y) < 90) {
    if (['lightning', 'meteor', 'impact', 'offtable', 'coffee'].includes(cause)) o.fear = Math.min(1, o.fear + .2);
    if (R() < .5) say(o, pick([`${p.name}!!`, '안 돼!', '세상에…']), 2);
  }
  const alive = W.people.filter(q => !q.gone).length;
  if (alive === 0) { setTimeout(() => { if (W.people.filter(q => !q.gone).length === 0) { log('마을에 아무도 남지 않았다…', 'big'); tip('🧑 사람을 빚어서 다시 시작할 수 있어요', 6000); } }, 1500); }
}

/* ───────── 사람 AI ───────── */
function releaseTask(p) { if (p.task && p.task.t && p.task.t.res === p) p.task.t.res = null; p.task = null; }
function setTask(p, type, t, extra) { releaseTask(p); p.task = Object.assign({ type, t, ph: 0, w: 0 }, extra || {}); if (t && typeof t === 'object') t.res = p; }
const freeRes = (o, p) => !o.res || o.res === p || o.res.gone || !o.res.task || o.res.task.t !== o;
function nearest(arr, p, ok) { let b = null, bd = 1e9; for (const o of arr) { if (!ok(o)) continue; const d = hyp(o.x - p.x, o.y - p.y); if (d < bd) { bd = d; b = o; } } return b; }
function findFood(p) {
  const f = nearest(W.fields, p, o => o.built && o.growth >= 1 && freeRes(o, p));
  if (f) return ['harvest', f];
  const b = nearest(W.bushes, p, o => o.berries >= 1 && freeRes(o, p) && hyp(o.x - V.cx, o.y - V.cy) < 340);
  if (b) return ['forage', b];
  const s = nearest(W.animals, p, o => o.kind === 'sheep' && !o.held && !o.air && !o.falling && !o.gone && freeRes(o, p));
  if (s && hyp(s.x - p.x, s.y - p.y) < 380) return ['hunt', s];
  return null;
}
function chooseTask(p) {
  if (p.age < 1) { const c = p.home && p.home.built ? p.home : { x: V.cx, y: V.cy }; const g = randGround(c.x, c.y, 50); setTask(p, 'play', null, { x: g.x, y: g.y, wait: rand(1, 3) }); return; }
  const pop = W.people.filter(q => !q.gone).length;
  const foodNeed = V.food < pop * 2 + 3;
  const crew = s => s.kind === 'castle' ? 6 : s.kind === 'house' || s.kind === 'field' ? 2 : 3;
  const site = V.sites.filter(s => !s.gone && !s.ask && (s.woodIn >= s.woodNeed || V.wood > 0) && (s.stoneIn >= s.stoneNeed || V.stone > 0) && W.people.filter(q => q.task && q.task.t === s).length < crew(s))
    .sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0];
  const woodNeed = V.wood < 4 || V.sites.some(s => s.woodIn + V.wood < s.woodNeed);
  const stoneNeed = W.level >= 2 && (V.stone < 4 || V.sites.some(s => s.stoneIn + V.stone < s.stoneNeed));
  const r = R();
  if (site && r < (foodNeed && V.food < pop ? .4 : .8)) return setTask(p, 'build', site);
  if (stoneNeed && R() < (woodNeed ? .35 : .6)) { const k = nearest(W.rocks, p, o => o.s > 2.4 && freeRes(o, p)); if (k && hyp(k.x - p.x, k.y - p.y) < 520) return setTask(p, 'quarry', k); }
  if (foodNeed && R() < .75) { const f = findFood(p); if (f) return setTask(p, f[0], f[1]); }
  if (woodNeed || R() < .3) { const t = nearest(W.trees, p, o => o.growth > .7 && !o.burning && !o.charred && freeRes(o, p)); if (t && hyp(t.x - p.x, t.y - p.y) < 420) return setTask(p, 'chop', t); }
  if (R() < .3) { const f = findFood(p); if (f) return setTask(p, f[0], f[1]); }
  const wl = R() < .12 && nearest(W.blds, p, b => b.kind === 'well' && b.built && !b.gone);
  if (wl && hyp(wl.x - p.x, wl.y - p.y) < 260) {
    const a = rand(0, TAU); return setTask(p, 'water', wl, { ox: Math.cos(a) * rand(9, 13), oy: Math.sin(a) * rand(6, 9) + 5, wait: rand(2, 4) });
  }
  if (V.shrine && V.shrine.built && R() < .2 + p.fear * .6 + p.love * .4) {
    const a = rand(0, TAU); return setTask(p, 'pray', V.shrine, { ox: Math.cos(a) * rand(14, 22), oy: Math.sin(a) * rand(9, 14) + 6, wait: rand(4, 7) });
  }
  const g = randGround(V.cx, V.cy, 80);
  setTask(p, 'wander', null, { x: g.x, y: g.y, wait: rand(1, 4) });
}
function runTask(p, dt) {
  const k = p.task; if (!k) return;
  const ret = () => { // 모닥불(식량은 창고가 있으면 창고)로 돌아가 내려놓기
    const st = p.carry === 'food' ? nearest(W.blds, p, b => b.kind === 'granary' && b.built && !b.gone) : null;
    if (st ? moveTo(p, st.x + 4 * p.face, st.y + 12, 24, dt) : moveTo(p, V.cx + 8 * p.face, V.cy + 6, 24, dt)) {
      if (st) part('dust', st.x, st.y + 10, { z: 6, vz: 15, vx: rand(-8, 8), max: .6, s: 2, c: 'rgba(230,210,170,.8)' });
      if (p.carry === 'wood') V.wood += k.amt || 2;
      if (p.carry === 'food') V.food = Math.min(foodCap(), V.food + (k.amt || 2));
      if (p.carry === 'stone') V.stone += k.amt || 2;
      p.carry = null; releaseTask(p);
    }
  };
  switch (k.type) {
    case 'wander': case 'play':
      if (k.ph === 0) { if (moveTo(p, k.x, k.y, k.type === 'play' ? 22 : 15, dt)) k.ph = 1; }
      else { p.moving = false; k.wait -= dt; if (k.wait <= 0) releaseTask(p); }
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
          p.carry = 'wood'; k.amt = t.growth > .9 ? 3 : 2; k.ph = 2;
        }
      } else ret();
      break;
    }
    case 'forage': {
      const b = k.t;
      if (k.ph === 0) { if (!W.bushes.includes(b) || b.berries < 1) return releaseTask(p); if (moveTo(p, b.x - 5, b.y + 2, 24, dt)) k.ph = 1; }
      else if (k.ph === 1) { p.moving = false; k.w += dt; if (k.w > 1.4) { b.berries--; b.t = 0; p.carry = 'food'; k.amt = 2; k.ph = 2; SFX.pop(); } }
      else ret();
      break;
    }
    case 'harvest': {
      const f = k.t;
      if (k.ph === 0) { if (!W.fields.includes(f) || f.growth < 1) return releaseTask(p); if (moveTo(p, f.x + rand(-2, 2), f.y + 2, 24, dt)) k.ph = 1; }
      else if (k.ph === 1) { p.moving = false; k.w += dt; if (k.w > 2) { f.growth = 0; p.carry = 'food'; k.amt = 6 + (hasBld('granary') ? 2 : 0) + (hasBld('windmill') ? 3 : 0); k.ph = 2; SFX.pop(); } }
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
        if (k.w > 3.2) {
          t.s -= 1.1; if (t.s < 2.4) W.rocks.splice(W.rocks.indexOf(t), 1);
          p.carry = 'stone'; k.amt = 2; k.ph = 2;
        }
      } else ret();
      break;
    }
    case 'hunt': {
      const s = k.t;
      if (k.ph === 0) {
        if (s.gone || s.held || s.air || s.falling) return releaseTask(p);
        moveTo(p, s.x, s.y, 27, dt);
        if (hyp(s.x - p.x, s.y - p.y) < 7) {
          s.gone = true; burst(s.x, s.y, 10, 'dust', () => ({ vx: rand(-40, 40), vy: rand(-20, 20), vz: rand(20, 60), max: .7, s: 2.5, c: 'rgba(255,255,255,.9)' }));
          p.carry = 'food'; k.amt = 6; k.ph = 2; say(p, '오늘 저녁은 고기다!', 2);
        }
      } else ret();
      break;
    }
    case 'build': {
      const s = k.t;
      if (s.gone || s.ask || (s.built && !s.upg)) return releaseTask(p);
      const needW = s.woodIn < s.woodNeed, needS = s.stoneIn < s.stoneNeed;
      if ((needW || needS) && !p.carry) { // 재료 가지러
        const wantS = needS && V.stone > 0 && (!needW || V.wood <= 0 || R() < .5);
        if (!wantS && (!needW || V.wood <= 0)) return releaseTask(p);
        if (moveTo(p, V.cx - 8, V.cy + 6, 24, dt)) {
          if (wantS) { const take = Math.min(3, V.stone, s.stoneNeed - s.stoneIn); V.stone -= take; k.amt = take; p.carry = 'stone'; }
          else { const take = Math.min(3, V.wood, s.woodNeed - s.woodIn); V.wood -= take; k.amt = take; p.carry = 'wood'; }
        }
      } else if (p.carry === 'wood' || p.carry === 'stone') {
        if (moveTo(p, s.x + rand(-6, 6), s.y + 3, 24, dt)) { if (p.carry === 'wood') s.woodIn += k.amt || 1; else s.stoneIn += k.amt || 1; p.carry = null; }
      } else {
        const sr = BUILD[s.kind] ? BUILD[s.kind].r : 10, sa = (p.id * 2.4) % TAU;
        if (moveTo(p, s.x + Math.cos(sa) * (sr * .9), s.y + Math.sin(sa) * (sr * .6) + 4, 24, dt)) {
          p.moving = false; p.face = p.x < s.x ? 1 : -1;
          s.progress += dt / s.buildTime;
          if (R() < dt * 4) { SFX.tick(); part('chip', s.x + rand(-6, 6), s.y, { z: 6, vz: 40, vx: rand(-20, 20), g: 200, max: .5, c: '#d6a868', s: 1.2 }); }
          if (s.progress >= 1) completeSite(s);
        }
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
        if (k.wait <= 0) { p.love = Math.min(1, p.love + .01); p.hunger = Math.max(0, p.hunger - .03); releaseTask(p); }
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
  if (!p.inside && ti >= 0 && W.fire[ti] > .35) { p.burn += dt; if (p.burn > .8) { kill(p, 'fire'); return; } } else p.burn = Math.max(0, p.burn - dt);
  // 배고픔
  p.hunger += dt / (p.age < 1 ? 75 : 50);
  if (p.hunger > .55 && V.food >= 1) { V.food -= 1; p.hunger = Math.max(0, p.hunger - .55); }
  if (p.hunger >= 1) { p.hunger = 1; p.hp -= dt / 25; if (p.hp <= 0) { kill(p, 'starve'); return; } if (R() < dt * .15) say(p, pick(L.hungry)); }
  else p.hp = Math.min(1, p.hp + dt * .05);
  if (p.age < 1) { p.age = Math.min(1, p.age + dt / 45); }
  p.love = Math.max(.05, p.love - dt * .003); p.fear = Math.max(.03, p.fear - dt * .004);
  if (p.kneel > 0) { p.kneel -= dt; p.moving = false; return; }
  if (p.daze > 0) { p.daze -= dt; p.moving = false; return; }
  if (p.inside) {
    if (!isNight() || !p.home || !p.home.built || p.home.gone) { p.inside = false; if (p.home) { p.x = p.home.x; p.y = p.home.y + 5; } if (!isNight() && R() < .3) say(p, pick(['잘 잤다!', '아함~', '좋은 아침!'])); }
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
  const wolf = nearest(W.animals, p, a => a.kind === 'wolf' && !a.gone && !a.held && !a.air && !a.falling && hyp(a.x - p.x, a.y - p.y) < 80);
  if (wolf) {
    const fighters = W.people.filter(q => !q.gone && !q.inside && q.age >= 1 && !q.air && !q.held && hyp(q.x - wolf.x, q.y - wolf.y) < 90).length;
    if (fighters >= 3 && p.age >= 1) {
      if (!p.task || p.task.type !== 'fight') { releaseTask(p); p.task = { type: 'fight' }; say(p, pick(['덤벼라!', '다 같이!', '물러가라!']), 1.5); }
      if (hyp(wolf.x - p.x, wolf.y - p.y) > 8) moveTo(p, wolf.x, wolf.y, 30, dt);
      else { p.moving = false; wolf.hp -= dt * .22; wolf.daze = Math.max(wolf.daze, .1); if (R() < dt * 4) part('star', wolf.x, wolf.y, { z: 8, vz: 30, vx: rand(-20, 20), max: .4, c: '#fff', s: 1.5 }); }
      return;
    }
    if (!p.task || p.task.type !== 'flee') say(p, pick(['늑대다!!', '으악 늑대!']), 1.6);
    releaseTask(p); p.task = { type: 'flee' }; fleeFrom(p, wolf, dt, 31); return;
  }
  if (p.task && (p.task.type === 'flee' || p.task.type === 'fight')) p.task = null;
  // 밤
  if (isNight()) {
    if (p.carry) { runTask(p, dt); return; }
    if (p.home && p.home.built && !p.home.burning && !p.home.gone) {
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
  if (!p.task) chooseTask(p);
  runTask(p, dt);
  // 잡담
  p.speak -= dt;
  if (p.speak <= 0) {
    p.speak = rand(9, 22);
    if (R() < .55) {
      let pool = L.day;
      if (p.age < 1) pool = L.kid;
      else if (p.hunger > .7) pool = L.hungry;
      else if (p.fear > .5) pool = L.fear;
      else if (p.love > .45) pool = L.love;
      say(p, pick(pool));
    }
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
    V.food += 4; return;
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
        if (t.kind === 'p') kill(t, 'wolf'); else { t.gone = true; burst(t.x, t.y, 8, 'dust', () => ({ vx: rand(-30, 30), vy: rand(-15, 15), vz: rand(10, 40), max: .7, s: 2.5, c: 'rgba(255,255,255,.9)' })); }
        if (R() < .5) SFX.howl();
      }
    } else a.atk = 0;
  } else {
    a.t -= dt; if (a.t <= 0) { const g = randGround(a.x, a.y, 80); a.tx = g.x; a.ty = g.y; a.t = rand(2, 4); }
    moveTo(a, a.tx, a.ty, 16, dt);
  }
}

/* ───────── 건물/식물 ───────── */
function okArea(x, y, r) {
  for (let dy = -r; dy <= r; dy += 6) for (let dx = -r; dx <= r; dx += 6) { if (!groundOk(x + dx, y + dy)) return false; }
  return true;
}
function placeSite(kind) {
  if (V.cool[kind] && V.cool[kind] > W.time) return null; // 영주님이 거절한 건물은 잠시 다시 안 물음
  const B = BUILD[kind], [r0, r1] = B.ring, rad = B.r;
  const anchor = kind === 'statue' && V.shrine && V.shrine.built ? V.shrine : kind === 'windmill' && W.fields.length ? pick(W.fields) : null;
  for (let k = 0; k < 120; k++) {
    let x, y;
    if (anchor) { const a = rand(0, TAU), r = rad + 22 + k * .8 + rand(0, 16); x = anchor.x + Math.cos(a) * r; y = anchor.y + Math.sin(a) * r * .85; }
    else { const r = r0 + (r1 - r0) * Math.min(1, k / 90) + rand(0, 22), a = rand(0, TAU); x = V.cx + Math.cos(a) * r; y = V.cy + Math.sin(a) * r * .85; }
    if (x < rad + 10 || y < rad + 18 || x > W.BW - rad - 10 || y > W.BH - rad - 4) continue;
    if (!okArea(x, y, kind === 'field' ? 15 : rad)) continue;
    if (hyp(x - V.cx, y - V.cy) < 30) continue;
    const clear = (arr, d) => arr.some(o => !o.gone && hyp(o.x - x, o.y - y) < d + (BUILD[o.kind] ? BUILD[o.kind].r : 10));
    if (clear(W.houses, rad + 6) || clear(W.fields, kind === 'field' ? 22 : rad + 6) || clear(W.blds, rad + 8) || (V.shrine && clear([V.shrine], rad + 10))) continue;
    if (W.trees.some(t => t.growth > .5 && hyp(t.x - x, t.y - y) < rad + 2)) continue;
    if (W.bushes.some(o => hyp(o.x - x, o.y - y) < 13) || W.rocks.some(o => hyp(o.x - x, o.y - y) < rad + 2)) continue;
    W.trees = W.trees.filter(t => hyp(t.x - x, t.y - y) > rad + 2);
    const s = { kind, x, y, progress: 0, woodIn: 0, woodNeed: B.wood, stoneIn: 0, stoneNeed: B.stone, built: false, buildTime: B.time, gone: false, res: null };
    if (kind === 'house') { s.roof = pick(ROOFS); s.hp = 1; s.burning = false; s.tier = W.level >= 5 ? 2 : W.level >= 3 ? 1 : 0; W.houses.push(s); }
    else if (kind === 'field') { s.growth = 0; W.fields.push(s); }
    else if (kind === 'shrine') V.shrine = s;
    else { s.rot = Math.round(rand(-1, 1)) * Math.PI / 2; W.blds.push(s); }
    V.sites.push(s);
    if (V.known[kind] && kind !== 'field') askPermit(s);   // 이미 아는 건물은 영주님 허락을 받고 짓는다 (처음 한 번은 스스로 발견)
    return s;
  }
  return null;
}
function startUpgrade(h) {
  const U = UPGRADE[h.tier + 1]; if (!U) return false;
  Object.assign(h, { upg: true, progress: 0, woodIn: 0, woodNeed: U.wood, stoneIn: 0, stoneNeed: U.stone, buildTime: U.time });
  V.sites.push(h);
  if (V.known.upgrade) askPermit(h);
  return true;
}
// 영주님 허가: 건물 종류마다 처음 한 번은 스스로 지어 보고(V.known), 그 뒤로는 지을 때마다 허락을 구한다 (밭은 묻지 않음)
const askKey = s => s.upg ? 'upgrade' : s.kind;
const KIND = {
  house: ['🏠', '여기에 집을 지어도 될까요?', '집 짓는 일'],
  field: ['🌾', '이 땅을 밭으로 일궈도 될까요?', '밭 일구는 일'],
  shrine: ['🚩', '여기에 영주님 깃발을 세워도 될까요?', '깃발 세우는 일'],
  well: ['🪣', '여기에 우물을 파도 될까요?', '우물 파는 일'],
  granary: ['📦', '여기에 창고를 지어도 될까요?', '창고 짓는 일'],
  windmill: ['🌬️', '여기에 풍차를 세워도 될까요?', '풍차 세우는 일'],
  market: ['🏪', '여기에 장터를 열어도 될까요?', '장터 여는 일'],
  bell: ['🔔', '여기에 종탑을 세워도 될까요?', '종탑 세우는 일'],
  statue: ['🗿', '영주님 동상을 세워도 될까요?', '동상 세우는 일'],
  castle: ['🏰', '여기에 성을 쌓아도 될까요?', '성 쌓는 일'],
  upgrade: ['🏘', '이 집을 고쳐 지어도 될까요?', '집 고치는 일'],
};
const ASK_WAIT = 90; // 이만큼 대답이 없으면 그냥 짓는다 (손 놓고 있어도 마을은 자란다)
function askPermit(s) {
  s.ask = true; s.askT = 0; s.askAge = 0;
  const p = nearest(W.people, s, o => !o.gone && !o.falling && !o.held && !o.inside && o.age >= 1);
  if (p) say(p, tr('영주님, ') + tr(KIND[askKey(s)][1]), 4.5, true);
  log(K('사람들이 영주님께 {n}의 허락을 구한다.', { n: tr(KIND[askKey(s)][2]) }), '', 'ask' + askKey(s), 6);
  SFX.tick(); updPermit();
}
const pendingAsks = () => V.sites.filter(s => s.ask && !s.gone);
function updPermit() {
  const q = pendingAsks(), el = $('#permit'); if (!el) return;
  if (!q.length || !started || ended || window.VISIT) { el.classList.add('hide'); document.body.classList.remove('permitOn'); return; }
  const s = q[0], k = KIND[askKey(s)];
  $('#pq').innerHTML = `${k[0]} <b>${tr('영주님, ')}${tr(k[1])}</b><small>${q.length > 1 ? K('대기 중 {n}건 · ', { n: q.length }) : ''}${tr('눌러서 위치 보기 📍')}</small>`;
  el.classList.remove('hide'); document.body.classList.add('permitOn');
}
function focusAsk() {
  const s = pendingAsks()[0]; if (!s) return;
  camTween = { t: 0, from: { ...C3 }, to: { tx: s.x, ty: s.y + 6, dist: Math.min(C3.dist, C3.fitD * .42), pitch: C3.pitch, yaw: C3.yaw }, dur: .7 };
}
function approve(s) {
  s.ask = false; W.lastAct = W.clock; W.idleWarned = false; W.st.permits = (W.st.permits || 0) + 1;
  log(K('영주님이 {n}을 허락하셨다.', { n: tr(KIND[askKey(s)][2]) }), 'good');
  W.faith = Math.min(maxFaith(), W.faith + 4);
  celebrate(s, L.thanks, 140); SFX.chime(); updPermit();
}
function deny(s) {
  const key = askKey(s);
  V.sites = V.sites.filter(o => o !== s); s.ask = false; W.lastAct = W.clock; W.idleWarned = false; W.st.denies = (W.st.denies || 0) + 1;
  if (s.upg) s.upg = false; // 집은 그대로, 고치기만 취소
  else {
    s.gone = true;
    if (s.kind === 'house') W.houses = W.houses.filter(o => o !== s);
    else if (s.kind === 'field') W.fields = W.fields.filter(o => o !== s);
    else if (s.kind === 'shrine') { if (V.shrine === s) V.shrine = null; }
    else W.blds = W.blds.filter(o => o !== s);
  }
  V.cool[key] = W.time + 90;
  log(K('영주님이 {n}을 허락하지 않으셨다.', { n: tr(KIND[key][2]) }), '');
  for (const p of W.people) if (!p.gone && hyp(p.x - s.x, p.y - s.y) < 120 && R() < .5) say(p, pick(L.denied), 2.4);
  updPermit();
}
// 오래 대답이 없으면 알아서 짓는다
function tickAsks(dt) {
  for (const s of pendingAsks()) {
    s.askT += dt; s.askAge += dt;
    if (s.askAge > ASK_WAIT) { s.ask = false; log(K('영주님 대답이 없어서 사람들이 알아서 {n}을 시작했다.', { n: tr(KIND[askKey(s)][2]) }), '', 'askAuto', 20); updPermit(); continue; }
    if (s.askT > 40) { s.askT = 0; const p = nearest(W.people, s, o => !o.gone && !o.falling && !o.held && !o.inside && o.age >= 1); if (p) say(p, pick(['영주님…? 허락해 주세요!', '영주님~ 저희 기다리고 있어요', '여기 지어도 되죠, 영주님?']), 3); }
  }
}
// 건물이 완성되면 사람들이 기뻐함 (팔 번쩍 + 만세). range를 주면 그 근처 사람만
function celebrate(s, lines = L.cheer, range = 0) {
  for (const p of W.people) if (!p.gone && !p.falling && !p.held && !p.inside && (!range || hyp(p.x - s.x, p.y - s.y) < range)) {
    p.cheer = rand(3, 5); p.love = Math.min(1, p.love + .1);
    if (R() < .45) say(p, pick(lines), 2.4);
  }
  burst(s.x, s.y, 14, 'heart', () => ({ z: rand(10, 30), vz: rand(15, 35), vx: rand(-14, 14), max: 1.6, s: 2.2, c: '#ff6b8a' }));
}
function completeSite(s) {
  s.progress = 1; V.sites = V.sites.filter(o => o !== s);
  V.known[askKey(s)] = true; s.ask = false;
  burst(s.x, s.y, 12, 'dust', () => ({ vx: rand(-40, 40), vy: rand(-15, 15), vz: rand(10, 40), max: .9, s: 2.5, c: 'rgba(230,210,170,.8)' }));
  for (const p of W.people) if (p.task && p.task.t === s) releaseTask(p);
  if (s.upg) {
    s.upg = false; s.tier++;
    if (s.tier === 2) discover('floor2');
    log(s.tier === 1 ? '초가집 한 채가 <b>기와집</b>이 되었다.' : '집 한 채가 <b>이층집</b>으로 올라갔다.', 'good', 'upg' + s.tier, 25); SFX.pop();
    return;
  }
  s.built = true;
  if (s.kind === 'house') {
    W.st.houses++; const n = W.houses.filter(h => h.built).length;
    log(n === 1 ? '마을에 첫 번째 집이 지어졌다.' : K('{n}번째 집이 지어졌다.', { n }), 'good', n === 1 ? null : 'house', 8);
    SFX.pop();
  } else if (s.kind === 'field') { log('밭을 일구었다.', '', 'field', 20); }
  else if (s.kind === 'shrine') {
    log('사람들이 <b>영주님 깃발</b>을 세웠다!', 'gold'); discover('shrine'); SFX.chime();
    burst(s.x, s.y, 20, 'mote', () => ({ z: rand(0, 20), vz: rand(20, 50), vx: rand(-20, 20), max: 2, c: '#ffd34a', s: 2 }));
    celebrate(s);
  } else {
    const msg = { well: '마을 한가운데 <b>우물</b>을 팠다. 물맛이 달다.', granary: '<b>창고</b>를 지었다. 이제 먹을 것을 오래 쌓아 둘 수 있다.', windmill: '<b>풍차</b>가 돌기 시작했다. 밭에서 거두는 곡식이 늘었다.',
      market: '<b>장터</b>가 섰다. 탁자 끝까지 소문이 날 것이다.', bell: '<b>종탑</b>을 세웠다. 아침마다 종이 울린다.', statue: '사람들이 돌로 <b>영주님 동상</b>을 세웠다. 어딘가 닮았다.',
      castle: '탁자 위에 <b>성</b>이 섰다!' }[s.kind];
    log(msg, s.kind === 'castle' || s.kind === 'statue' ? 'gold' : 'good'); SFX.chime();
    if (s.kind === 'bell') setTimeout(() => SFX.bell(), 400);
    if (s.kind === 'well') discover('well'); if (s.kind === 'granary') discover('storage');
    celebrate(s);
    burst(s.x, s.y, 16, 'mote', () => ({ z: rand(0, 20), vz: rand(20, 50), vx: rand(-20, 20), max: 1.6, c: '#ffd34a', s: 1.8 }));
  }
}
const hasBld = k => W.blds.some(b => b.kind === k && b.built);
const countBld = k => k === 'house' ? W.houses.filter(h => h.built).length : k === 'shrine' ? (V.shrine && V.shrine.built ? 1 : 0) : W.blds.filter(b => b.kind === k && b.built).length;
const foodCap = () => 30 + W.blds.filter(b => b.kind === 'granary' && b.built).length * 90;
function destroyHouse(h, cause) {
  h.gone = true; W.houses = W.houses.filter(o => o !== h); V.sites = V.sites.filter(o => o !== h);
  if (h.ask) updPermit();
  for (const p of W.people) {
    if (p.home === h) { if (p.inside && !p.gone) { p.inside = false; kill(p, cause === 'meteor' ? 'meteor' : 'fire'); } p.home = null; }
  }
  if (h.built) { log(cause === 'meteor' ? '집 한 채가 운석에 부서졌다.' : '집 한 채가 불타 무너졌다.', 'big'); }
  burst(h.x, h.y, 14, 'smoke', () => ({ z: rand(0, 10), vz: rand(10, 25), vx: rand(-10, 10), max: rand(1.5, 3), s: rand(3, 5), c: '#555' }));
}
function updWorldObjs(dt) {
  // 나무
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
  for (const f of W.fields) {
    const i = tileAt(f.x, f.y);
    if (i >= 0 && W.fire[i] > .3) { f.growth = 0; if (!f.built) f.progress *= .5; }
    if (f.built && f.growth < 1) f.growth = Math.min(1, f.growth + dt * (.012 + (i >= 0 ? W.moist[i] : .3) * .04) * (hasBld('well') ? 1.3 : 1));
  }
  for (const h of W.houses.slice()) {
    const i = tileAt(h.x, h.y);
    if (!h.burning && i >= 0 && (W.fire[i] > .4 || W.fire[tileAt(h.x - 10, h.y)] > .5 || W.fire[tileAt(h.x + 10, h.y)] > .5)) {
      if (h.built) { h.burning = true; log('집에 불이 붙었다!', 'big', 'hfire', 6); }
      else { h.progress *= .5; }
    }
    if (h.burning) {
      h.hp -= dt / 10;
      if (i >= 0) { W.fire[i] = Math.max(W.fire[i], .7); W.fuel[i] = Math.max(W.fuel[i], .5); }
      if (R() < dt * 10) part('flame', h.x + rand(-10, 10), h.y, { z: rand(6, 20), vz: rand(15, 35), max: rand(.4, .8), s: rand(2, 3.5) });
      if (R() < dt * 4) part('smoke', h.x, h.y, { z: 22, vz: 20, max: 3, s: 3.5, c: '#3a3533' });
      if (h.hp <= 0) destroyHouse(h, 'fire');
    } else if (h.built && R() < dt * (isNight() ? .9 : .35)) part('smoke', h.x + 6.5, h.y, { z: 23, vz: 12, vx: 3, max: 2.4, s: 1.6, c: 'rgba(230,230,230,.6)' });
  }
  for (const g of W.graves) g.t += dt;
  W.graves = W.graves.filter(g => g.t < 50);
  // 공공 건물
  for (const b of W.blds) {
    if (!b.built || b.gone) continue;
    if (b.kind === 'well') {
      forTiles(b.x, b.y, 54, (i) => { if (W.type[i] !== 2 && W.moist[i] < .62) W.moist[i] += dt * .01; });
      for (const h of W.houses) if (h.burning && hyp(h.x - b.x, h.y - b.y) < 130 && R() < dt * .22) {
        h.burning = false; h.hp = Math.max(h.hp, .3);
        burst(h.x, h.y, 14, 'drop', () => ({ z: rand(8, 20), vx: rand(-30, 30), vy: rand(-20, 20), vz: rand(30, 80), g: 400, max: .7, c: '#bfe6f5' }));
        log('사람들이 우물물을 길어 날라 불을 껐다.', 'good', 'bucket', 10); discover('bucket');
        for (const p of W.people) if (!p.gone && hyp(p.x - h.x, p.y - h.y) < 80 && R() < .5) say(p, pick(['물 가져와!', '영차! 영차!', '휴, 껐다!']), 1.6);
      }
    }
  }
  // 바위는 언덕에서 천천히 다시 솟는다
  if (W.rocks.length < W.rock0 && R() < dt * .03) {
    for (let k = 0; k < 20; k++) { const i = (R() * W.n) | 0; if (W.type[i] !== 4) continue; const x = ((i % W.GW) + .5) * TS, y = (((i / W.GW) | 0) + .5) * TS;
      if (!W.rocks.some(r => hyp(r.x - x, r.y - y) < 10) && !W.trees.some(t => hyp(t.x - x, t.y - y) < 9)) { W.rocks.push(newRock(x, y)); break; } }
  }
}

/* ───────── 마을 계획 ───────── */
let planT = 0, birthT = 0, breedT = 0, spreadT = 0, sampleT = 0, travelT = 50, lvlT = 2;
const unlocked = k => LEVELS.slice(0, W.level + 1).some(l => l.unlock && l.unlock.includes(k));
const WANT = { well: () => 1 + (W.level >= 5 ? 1 : 0), granary: () => W.level >= 5 ? 2 : 1, windmill: () => 1 + (W.level >= 5 ? 1 : 0), market: () => 1, bell: () => 1, statue: () => 1, castle: () => 1 };
function planner() {
  tickAsks(1.5);
  const alive = W.people.filter(p => !p.gone && !p.falling);
  const pop = alive.length, cap = capacity();
  const builtH = W.houses.filter(h => h.built);
  const pendH = V.sites.filter(s => s.kind === 'house' && !s.upg).length;
  if (pop >= 1 && pop >= cap + pendH * 3 - 1 && pendH < (pop > 24 ? 3 : pop > 10 ? 2 : 1)) placeSite('house');
  const fields = W.fields.length, pendF = V.sites.filter(s => s.kind === 'field').length;
  if (builtH.length >= 1 && fields < Math.min(9 + W.level * 2, Math.ceil(builtH.length * .8) + 1) && pendF === 0) placeSite('field');
  if (!V.shrine && pop >= 6 && builtH.length >= 2) { if (placeSite('shrine')) log('사람들이 긴 나무 기둥을 세우기 시작했다.', '', 'shrineStart', 999); }
  // 공공 건물: 한 번에 하나씩
  if (!V.sites.some(s => W.blds.includes(s)) && pop >= 4) {
    for (const k of Object.keys(WANT)) {
      if (!unlocked(k) || W.blds.filter(b => b.kind === k).length >= WANT[k]()) continue;
      const s = placeSite(k); if (s) { log(K('사람들이 <b>{n}</b>{n:을/를} 짓기 시작했다.', { n: BUILD[k].name }), '', 'start_' + k, 60); break; }
    }
  }
  // 집 고치기
  const maxTier = W.level >= 5 ? 2 : W.level >= 3 ? 1 : 0;
  if (maxTier && !V.sites.some(s => s.upg) && !(V.cool.upgrade > W.time) && V.wood > 8 && R() < .5) { const h = builtH.filter(h => h.tier < maxTier && !h.burning).sort((a, b) => a.tier - b.tier)[0]; if (h) startUpgrade(h); }
  // 집 배정
  const cnt = new Map(); for (const h of builtH) cnt.set(h, 0);
  for (const p of alive) if (p.home && cnt.has(p.home)) cnt.set(p.home, cnt.get(p.home) + 1); else p.home = null;
  for (const p of alive) if (!p.home) { for (const h of builtH) if (cnt.get(h) < hcap(h)) { p.home = h; cnt.set(h, cnt.get(h) + 1); break; } }
}
// 마을 등급
function levelNeeds(lv) {
  const L = LEVELS[lv]; if (!L || !L.need) return [];
  const pop = W.people.filter(p => !p.gone && !p.falling).length;
  return Object.entries(L.need).map(([k, v]) => ({ k, v, have: k === 'pop' ? pop : k === 'days' ? W.dayNum : countBld(k) }));
}
function checkLevel() {
  const nx = W.level + 1; if (nx >= LEVELS.length) return;
  const need = levelNeeds(nx); if (!need.length || need.some(n => n.have < n.v)) return;
  W.level = nx; const L = LEVELS[nx];
  SFX.fanfare(); W.flash = .35;
  log(K('{v}{v:은/는} 이제 <b>{n}</b>이다!', { v: V.name, n: L.name }), 'gold');
  if (L.msg) setTimeout(() => log(L.msg, 'good'), 1600);
  toast(K('🏘️ <b>{n}</b>{n:이/가} 되었어요<small>{k}단계 · {m}</small>', { n: L.name, k: nx + 1, m: L.msg || '' }), 4200);
  for (const p of W.people) if (!p.gone && !p.inside && R() < .5) say(p, pick(['만세!', '우리 마을 최고!', '경사났네!', '잔치하자!']), 2.2);
  if (L.expand) setTimeout(() => growTable(), 2400);
  if (nx === LEVELS.length - 1) discover('kingdom');
  if (typeof saveGame === 'function') saveGame();
}
function growTable() {
  const portrait = W.GH > W.GW;
  expandBoard(portrait ? 3 : 4, portrait ? 4 : 3);
  build3D(); layout(); renderTerrain();
  camTween = { t: 0, from: { ...C3 }, to: { tx: W.BW / 2, ty: W.BH / 2 + 10, dist: C3.fitD, pitch: .98, yaw: C3.yaw }, dur: 2.2 };
  W.shake = 10; SFX.thud(); discover('expand');
  for (const p of W.people) if (!p.gone && R() < .5) say(p, pick(['땅이 넓어졌어!', '저 너머엔 뭐가 있지?', '세상이 커졌다!']), 2.2);
}
// 장터가 있으면 탁자 끝에서 나그네가 온다
function travelers(dt) {
  if (!hasBld('market')) return;
  travelT -= dt; if (travelT > 0) return;
  travelT = rand(360, 600); // 6~10분에 한 명
  const pop = W.people.filter(p => !p.gone).length;
  if (pop >= capacity() + 2) return;
  const side = (R() * 4) | 0, m = W.M * .6;
  const x = side === 0 ? -m : side === 1 ? W.BW + m : rand(20, W.BW - 20), y = side === 2 ? -m : side === 3 ? W.BH + m : rand(20, W.BH - 20);
  const p = newPerson(x, y, false); p.traveler = true; p.love = .2; W.people.push(p);
  say(p, pick(['안녕하세요~', '여기가 그 장터인가요?', '탁자 끝에서 왔어요', '물 좀 주세요…']), 3, true);
  log(K('탁자 끝에서 나그네 <b>{n}</b>{n:이/가} 찾아왔다.', { n: p.name }), 'good', 'trav', 20); discover('traveler');
  V.food = Math.min(foodCap(), V.food + 4); V.wood += 3;
}
// 1초마다 아기가 태어날 확률. 사람이 많을수록 느려진다 (손 안 대면 16명 ≈ 10분, 30명 ≈ 30분, 45명 ≈ 1시간 15분, 60명 ≈ 2시간 반, 80명 ≈ 5시간)
const birthRate = n => n < 8 ? .03 : 1.3 / Math.pow(n, 1.5);
function births() {
  const alive = W.people.filter(p => !p.gone && !p.falling);
  const adults = alive.filter(p => p.age >= 1).length;
  if (alive.length < capacity() && V.food >= 4 + alive.length * .3 && adults >= 2 && R() < birthRate(alive.length)) {
    const hs = W.houses.filter(h => h.built && !h.burning);
    const h = hs.length ? pick(hs) : null;
    const x = h ? h.x : V.cx + rand(-10, 10), y = h ? h.y + 6 : V.cy + 10;
    const b = newPerson(x, y, true); b.home = h; W.people.push(b);
    V.food -= 2; W.st.births++;
    log(K('아기 <b>{n}</b>{n:이/가} 태어났다.', { n: b.name }), 'good', null);
    discover('baby'); SFX.chime();
    burst(x, y, 6, 'heart', () => ({ z: 10, vz: rand(15, 30), vx: rand(-10, 10), max: 1.4, s: 2.2, c: '#ff6b8a' }));
  }
}
