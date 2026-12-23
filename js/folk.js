/* 탁자위의 마을 — 사람·동물 인형 (Blender 모형 folk·sheep·wolf)
   온 마을 사람을 한 번에 그린다. 사람마다 자세 숫자 몇 개만 GPU로 보내면, 꼭짓점 셰이더가 조각 번호(tag)를 보고
   팔다리를 돌리고 표정·머리 모양·모자·짐을 켜고 끈다. 조각 번호는 tools/blender/folk.py 와 같아야 한다 */
'use strict';

const FK = { eyes: 6, oh: 8, blush: 9, long: 11, bun: 12, curl: 13, beard: 14, straw: 15, party: 16, top: 17, axe: 18, hammer: 19, wood: 20, stone: 21, food: 22, mask: 23, char: 24, stars: 25, skirt: 26, sack: 27, tuft: 28, scarf: 29, smile: 7, cap: 10 };
const FB = {}; for (const k in FK) FB[k] = 2 ** (FK[k] - 6); // 보이기 스위치 (6번 조각부터 한 자리씩)
const FX_BITS = ['curl', 'straw', 'party', 'top', 'axe', 'hammer', 'wood', 'stone', 'food', 'mask', 'char', 'stars', 'sack'].reduce((a, k) => a | FB[k], 0);
const FS = 1.35;
// 관절 자리: 허리, 목, 왼어깨, 오른어깨, 왼골반, 오른골반, [눈 높이]
const FRIG = { folk: [[0, 4.6, 0], [0, 9.8, 0], [-2.2, 8.9, 0], [2.2, 8.9, 0], [-1.2, 4.6, 0], [1.2, 4.6, 0], [0, 12.77, 0]],
  sheep: [[0, 4, 0], [0, 6.6, 3.4], [-1.7, 3.4, 2.2], [1.7, 3.4, 2.2], [-1.7, 3.4, -2.2], [1.7, 3.4, -2.2], [0, 8.2, 0]],
  wolf: [[0, 5, 0], [0, 7.4, 3.8], [-1.35, 4.8, 3.1], [1.35, 4.8, 3.1], [-1.35, 4.8, -3.1], [1.35, 4.8, -3.1], [0, 9.4, 0]] };
const RIG_V = `attribute vec4 aA,aL,aH,aS;uniform vec3 uPv[7];
vec3 rX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 rY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
vec3 rZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
void rig(float t,float time,inout vec3 p,inout vec3 n){
  if(t>5.5&&mod(floor(aS.w/exp2(t-6.)),2.)<.5){p=vec3(0.,-1e4,0.);return;}
  if(t>3.5&&t<5.5){vec3 v=t<4.5?uPv[4]:uPv[5];float a=t<4.5?aL.x:aL.y;p=rX(p-v,a)+v;n=rX(n,a);}
  else{
    if(t>5.5&&t<6.5)p.y=uPv[6].y+(p.y-uPv[6].y)*aH.z;
    if(t>1.5&&t<3.5||t>17.5&&t<19.5){bool l=t<2.5;vec3 v=l?uPv[2]:uPv[3];vec2 a=l?aA.xy:vec2(aA.z,-aA.w);p=rX(rZ(p-v,-a.y),a.x)+v;n=rX(rZ(n,-a.y),a.x);}
    else if(t>.5&&t<17.5||t>22.5&&t<25.5||t>27.5&&t<28.5){vec3 v=uPv[1];if(t>24.5&&t<25.5){p=rY(p-vec3(0.,0.,v.z),time*5.)+vec3(0.,0.,v.z);n=rY(n,time*5.);}p=rX(rY((p-v)*aH.w,aH.y),aH.x)+v;n=rX(rY(n,aH.y),aH.x);}
    p=rX(p-uPv[0],aL.z)+uPv[0];n=rX(n,aL.z);
  }
  p.y-=aL.w;
}
`;
const G_LIFT = { value: 0 }; // 밤에도 사람은 살짝 보이게
function folkMat(pv) {
  const m = new THREE.MeshLambertMaterial({}), v = { value: pv.map(p => new THREE.Vector3(p[0] * FS, p[1] * FS, p[2] * FS)) }; m.keep = true; m.shadowSide = THREE.FrontSide;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uPv: v, uTime: G_TIME, uLift: G_LIFT });
    s.vertexShader = 'attribute vec4 acol,aR;uniform float uTime;varying vec3 vCol;varying float vEye;\n' + RIG_V + s.vertexShader.replace('#include <color_vertex>', '')
      .replace('#include <beginnormal_vertex>', `float mk=floor(acol.a*255.+.5),tg=floor(mk/8.);mk-=tg*8.;vec3 rp=position;vec3 objectNormal=normal;rig(tg,uTime,rp,objectNormal);
        vec3 tn=instanceColor*.92;vec3 rc=mk<.5?vec3(1.):mk<1.5?tn:mk<2.5?aS.rgb*vec3(.79,.72,.67):mk<3.5?aR.rgb*1.45+.012:mk<4.5?mix(vec3(.075,.05,.035),tn,.16):mk<5.5?fract(vec3(aR.w,aR.w/256.,aR.w/65536.))*vec3(1.004):aR.rgb;
        vCol=pow(acol.rgb,vec3(2.2))*rc;vEye=mk>6.5?1.:0.;`)
      .replace('#include <begin_vertex>', 'vec3 transformed=rp;');
    s.fragmentShader = 'uniform float uLift;varying vec3 vCol;varying float vEye;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vCol;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vCol*(uLift+vEye*uLift*8.);'); };
  m.customProgramCacheKey = () => 'folk';
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.keep = true;
  d.onBeforeCompile = s => { Object.assign(s.uniforms, { uPv: v, uTime: G_TIME }); s.vertexShader = 'attribute vec4 acol;uniform float uTime;\n' + RIG_V + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position,dn=vec3(0.,1.,0.);rig(floor(floor(acol.a*255.+.5)/8.),uTime,transformed,dn);'); };
  d.customProgramCacheKey = () => 'folkd';
  return [m, d];
}
const FMAT = {}, FA = ['aA', 'aL', 'aH', 'aS', 'aR'];
// 같은 자세 숫자를 가까운 모습·먼 모습·덧붙이가 나눠 쓴다
function folkSet(R, rig, names, cap) {
  const [mat, dep] = FMAT[rig] || (FMAT[rig] = folkMat(FRIG[rig]));
  return names.map(([name, part]) => {
    const src = MD[name].find(p => p.name === part).geo, g = new THREE.BufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index); g.boundingSphere = src.boundingSphere;
    for (const k of FA) { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    const m = new THREE.InstancedMesh(g, mat, cap); m.customDepthMaterial = dep; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; R.add(m); return m;
  });
}
function initFolk(R) {
  const w3 = world3; w3.folk = folkSet(R, 'folk', [['folk', 'main'], ['folk', 'x'], ['folk_lo', 'main'], ['folk_lo', 'x']], 300); w3.sheep = folkSet(R, 'sheep', [['sheep', 'main']], 60)[0]; w3.wolf = folkSet(R, 'wolf', [['wolf', 'main']], 16)[0];
  w3.guests = []; // 계단을 오르는 사람들처럼 건물이 데리고 있는 인형
  w3.feet = mkI(R, w3.blobGeo, new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: w3.blob, transparent: true, opacity: .34, depthWrite: false }), 300, false); w3.feet.receiveShadow = false; w3.feet.renderOrder = 2;
  w3.wake = mkI(R, new THREE.RingGeometry(.8, 1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .32, depthWrite: false }), 60, false); w3.wake.receiveShadow = false; w3.wake.renderOrder = 2;
}
const lin = new Map(); function linC(h) { let c = lin.get(h); if (!c) lin.set(h, c = new THREE.Color(h)); return c; }
const fQ = new THREE.Quaternion(), fQ2 = new THREE.Quaternion(), fE = new THREE.Euler(0, 0, 0, 'YXZ'), fV = new THREE.Vector3(), fS = new THREE.Vector3(), fM = new THREE.Matrix4(), fAx = new THREE.Vector3();
const HATC = ['#d8433a', '#3d7be4', '#d8433a', '#2fa67a', '#e4b23d'], hatV = HATC.map(h => { const c = new THREE.Color(h), b = v => Math.min(255, Math.round(v * 256)); return (b(c.r) + .5) / 256 + b(c.g) + b(c.b) * 256; });

function folkPut(m, x, y, z, k, a, col, skin, hair, bits, hat) { // a: 자세 12개
  const i = m.count++; if (i >= m.instanceMatrix.count) { m.count--; return; }
  fM.compose(fV.set(x, y, z), fQ, fS.set(k, k, k)); fM.toArray(m.instanceMatrix.array, i * 16); col.toArray(m.instanceColor.array, i * 3);
  const g = m.geometry.attributes, j = i * 4; for (let q = 0; q < 4; q++) { g.aA.array[j + q] = a[q]; g.aL.array[j + q] = a[4 + q]; g.aH.array[j + q] = a[8 + q]; }
  skin.toArray(g.aS.array, j); g.aS.array[j + 3] = bits; hair.toArray(g.aR.array, j); g.aR.array[j + 3] = hat;
}
function folkDone(m) { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; for (const k of FA) m.geometry.attributes[k].needsUpdate = true; m.visible = m.count > 0; }

const FST = new WeakMap(), ang = d => Math.atan2(Math.sin(d), Math.cos(d));
const LOOKS = [0, FB.long, FB.bun, 0, FB.curl, FB.long, 0, FB.beard, FB.bun, FB.curl, 0, FB.beard | FB.bun];
const NEAR = { chop: 1, quarry: 1, build: 1, water: 1, pray: 1, harvest: 1, forage: 1, chat: 1 };
/* 사람 한 명의 자세. o: 팔(왼 앞뒤·벌림, 오른 앞뒤·벌림) 다리(왼·오른·허리·내려앉기) 머리(끄덕·돌림·눈·크기) */
function posePerson(p, s, o) {
  const t = p.task && !p.moving ? p.task : null, ty = p.task && p.task.type, id = p.id, kid = p.age < 1, wk = Math.sin(p.walk), T1 = T + id * 1.7; let bits = FB.eyes | FB.cap, yaw = p.face * .5, hd = 0;
  o[0] = o[2] = Math.sin(T1 * 1.6) * .05; o[1] = o[3] = .12; o[4] = o[5] = o[6] = o[7] = 0; o[8] = -.42; o[9] = Math.sin(T1 * .7) * Math.sin(T1 * .31) * .45; o[10] = 1; o[11] = kid ? 1.16 : 1; s.roll = 0; s.tip = 0; s.up = 0;
  const flee = ty === 'flee', work = t && (t.type === 'chop' && t.ph === 1 || t.type === 'quarry' && t.ph === 1 || t.type === 'build' && !p.carry), bent = t && (t.type === 'harvest' || t.type === 'forage') && t.ph === 1;
  // 바라볼 곳
  const tg = t && (t.look || NEAR[t.type] && t.t); if (tg && hyp(tg.x - p.x, tg.y - p.y) > .5) { yaw = Math.atan2(tg.x - p.x, tg.y - p.y); if (t.type === 'wander' || t.type === 'visit' || t.type === 'chat') { const y0 = ang(yaw); yaw = clamp(y0, -1.05, 1.05); hd = clamp(y0 - yaw, -.55, .55); } }
  if (p.moving) {
    if (s.go !== undefined) yaw = s.go; const f = ty === 'call' || flee || ty === 'fight' ? 1.35 : 1; o[4] = wk * .72 * f; o[5] = -wk * .72 * f; o[0] = -wk * .6 * f; o[2] = wk * .6 * f; o[6] = .06 * f + (f > 1 ? .12 : 0); s.up = Math.abs(Math.cos(p.walk)) * .9 * f; o[8] = -.3; o[9] = Math.abs(yaw) > 2 ? -Math.sign(yaw) * .45 : 0; s.roll = wk * .05;
  }
  if (p.carry) { o[0] = o[2] = 2.75; o[1] = o[3] = .42; o[8] = -.05; o[9] = 0; bits |= FB[p.carry]; }
  if (work) { const c = T * (t.type === 'build' ? 9 : 7) + id, h = Math.pow(Math.max(0, Math.sin(c)), 2); o[2] = -.5 - h * 1.9; o[0] = t.type === 'build' ? -.5 : -.4 - h * 1.8; o[1] = t.type === 'build' ? .1 : -.32; o[6] = .3 - h * .28; o[8] = .05; o[9] = 0; o[4] = .3; o[5] = -.3; bits |= t.type === 'build' ? FB.hammer : FB.axe; }
  if (bent) { o[6] = .85 + Math.sin(T1 * 3) * .1; o[0] = -1.1 + Math.sin(T1 * 6) * .35; o[2] = -1.1 - Math.sin(T1 * 6) * .35; o[8] = .1; if (t.type === 'harvest') bits |= FB.straw; }
  if (p.drawing) { o[6] = .45; o[0] = -1.2 + Math.sin(T1 * 5) * .5; o[2] = -1.2 - Math.sin(T1 * 5) * .5; }
  if (ty === 'fight' && !p.moving) { const h = Math.max(0, Math.sin(T * 13 + id)); o[2] = -.6 - h * 1.9; o[0] = -.7; o[6] = .3 - h * .2; bits |= FB.hammer; }
  if (ty === 'chat' && t || t && t.look && t.look.kind === 'p') { const g = Math.max(0, Math.sin(T1 * 2.3)); o[2] = -.5 - g * .9; o[3] = .2 + g * .25; o[8] = -.25 + Math.sin(T1 * 5) * .1; o[9] = 0; }
  if (hd) o[9] = hd;
  if (p.cheer > 0 && !p.held && !p.falling) { yaw = ang(s.dance ? T * 2.2 + id : p.face * .35); const j = Math.abs(Math.sin(T * 9 + id)); o[0] = o[2] = 2.7 + Math.sin(T * 14 + id) * .25; o[1] = o[3] = .72; o[4] = .3 * (1 - j); o[5] = -o[4]; o[6] = 0; o[8] = -.42; o[9] = 0; s.up = Math.max(s.up, j * 4.3); if (p.cheer > .2) bits |= FB.oh; }
  s.dance = ty === 'dance';
  const kn = p.praying || p.kneel > 0;
  if (kn) { // 무릎 꿇고 절하기: 엎드렸다가 살짝 고개를 든다
    const c = p.praying ? .5 - .5 * Math.cos(T1 * 1.7) : clamp(1.15 - Math.max(0, .55 - p.kneel) * 2.4 + Math.sin(T1 * 1.3) * .12, .25, 1); if (p.at && !p.praying && hyp(p.at.x - p.x, p.at.y - p.y) > 3) yaw = Math.atan2(p.at.x - p.x, p.at.y - p.y);
    o[4] = o[5] = 1.42; o[7] = 4.6; o[6] = .25 + c * .95; o[0] = o[2] = -1.1 - c * 1.25; o[1] = o[3] = .1; o[8] = -.15 + c * .3; o[9] = 0; o[10] = .16; s.up = 0;
  }
  if (p.q && !kn && !p.moving && !p.held) yaw = p.face * .3;
  if (flee || p.held || p.air) { bits |= FB.oh; o[10] = 1.3; }
  if (flee) { o[0] = 2.75 + wk * .3; o[2] = 2.75 - wk * .3; o[1] = o[3] = .7; }
  if (p.held) { const v = Math.sin(T * 17 + id), w = Math.sin(T * 21 + id * 2); o[0] = 2.7 + v * .35; o[2] = 2.7 - v * .35; o[1] = o[3] = .75 + w * .25; o[4] = v * .8; o[5] = -v * .8; o[6] = 0; o[7] = 0; o[8] = -.2; o[9] = w * .3; yaw = p.face * .5; s.roll = Math.sin(T * 6 + id) * .12; s.up = 0; }
  else if (p.air || p.falling) { const v = Math.sin(T * 15 + id); o[0] = 2.5 + v * .5; o[2] = 2.5 - v * .5; o[1] = o[3] = .85; o[4] = .5 + v * .5; o[5] = -.5 - v * .5; o[6] = o[7] = 0; if (!p.soft) s.tip = (s.spin = (s.spin || 0) + (s.dt || 0) * 7); s.up = 0; } else s.spin = 0;
  if (p.daze > 0 && !p.held) { bits |= FB.stars; if (!p.air) { o[4] = o[5] = -1.5; o[7] = 4.2; o[6] = -.12 + Math.sin(T1 * 3) * .1; o[0] = o[2] = .45; o[1] = o[3] = .35; o[8] = -.1; o[9] = Math.sin(T1 * 4) * .3; s.up = 0; o[10] = .35; } }
  if (p.swim && !p.held && !p.air && groundH(p.x, p.y) < WATER_Y - .6) { o[0] = -1.75 + Math.sin(T1 * 4) * .7; o[2] = -1.75 - Math.sin(T1 * 4) * .7; o[1] = o[3] = .4; o[8] = -.45; o[6] = .1; o[7] = 0; s.up = Math.sin(T1 * 2.4) * .5; }
  const nap = ty === 'sleep' && !p.moving; if (nap) { for (let q = 0; q < 8; q++) o[q] = 0; o[1] = o[3] = .3; o[8] = o[9] = s.up = 0; o[10] = .14; yaw = p.face * 1.15; }
  if (!kn && !nap && !(p.held || p.air || flee) && (T1 % 3.7) < .13) o[10] = .12; // 깜빡
  if (p.sick) { o[6] += .3; o[8] += .25; o[10] = Math.min(o[10], .5); }
  s.lie = nap;
  // 생김새
  if (!(bits & FB.oh)) bits |= FB.smile; if (p.love > .5 && !p.held && !p.sick) bits |= FB.blush;
  if (p.char > 0) bits = bits & ~FB.cap | FB.char;
  else {
    const hat = hasLaw('hat') && !kid, strw = bits & FB.straw, lk = LOOKS[id % 12];
    if (kid) bits |= FB.tuft; else if (hat || p.traveler || strw) { if (lk === FB.long || lk === FB.beard) bits |= lk; if (hat && !strw && !p.carry) bits |= id % 5 === 2 ? FB.top : FB.party; else if (p.traveler && !strw && !p.carry) bits |= FB.straw; } else if (p.carry) { if (lk === FB.long || lk === FB.beard) bits |= lk; } else bits |= lk;
  }
  if (p.thief) bits |= FB.mask + FB.sack; else if (p.traveler) bits |= FB.sack;
  if ([1, 5, 8].includes(id % 12) && !kn && !nap && !(p.daze > 0)) bits |= FB.skirt;
  if (seasonTint === TINT.winter) bits |= FB.scarf;
  return (s.bits = bits, yaw);
}
function poseBeast(a, s, o) {
  const w = Math.sin(a.walk * 1.4), T1 = T + a.id * 2.3; let yaw = a.face * 1.05; for (let q = 0; q < 12; q++) o[q] = 0; o[10] = (T1 % 4.3) < .14 ? .12 : 1; o[11] = a.lamb ? 1.15 : 1; s.roll = s.tip = s.up = 0; s.lie = false;
  if (a.moving) { if (s.go !== undefined) yaw = s.go; const r = a.kind === 'wolf' ? .75 : .6; o[0] = o[5] = w * r; o[2] = o[4] = -w * r; s.up = Math.abs(w) * .8; o[8] = Math.sin(a.walk * .7) * .08; }
  else { const g = a.kind === 'sheep' && !a.q ? clamp(Math.sin(T1 * .5) * 3 - 1, 0, 1) : 0; o[8] = g * .85 + Math.sin(T1 * 9) * .06 * g; o[9] = Math.sin(T1 * .8) * .5 * (1 - g); if (a.eat > 0) o[8] = .8 + Math.sin(T1 * 11) * .15; }
  if (a.held || a.air) { const v = Math.sin(T * 19 + a.id); o[0] = -.4 + v * .6; o[2] = -.4 - v * .6; o[4] = .4 - v * .6; o[5] = .4 + v * .6; o[8] = -.35; o[10] = 1.25; yaw = a.face * .9; if (a.held) s.roll = Math.sin(T * 6) * .15; else if (!a.soft) s.tip = (s.spin = (s.spin || 0) + (s.dt || 0) * 7); } else s.spin = 0;
  if (a.daze > 0 && !a.held && !a.air) { s.roll = .25; o[0] = o[2] = -1.2; o[4] = o[5] = 1.2; s.up = -4; }
  s.bits = 1 | (a.daze > 0 ? FB.stars : 0) | (a.kind === 'wolf' && (a.held || a.eat > 0 || Math.sin(T1 * 2) > .3) ? FB.oh : 0); return yaw;
}
const NIGHT_EYE = '#ff3020', DAY_EYE = '#201a18', SICKC = '#b8d08a', SOOT = '#3a302c', fT = new Float32Array(12);
function updFolk(dt) {
  const w3 = world3, dk = darkness(), hop = hasLaw('hop'), far = C3.dist > C3.fitD * .24, vfar = C3.dist > C3.fitD * .62; if (vfar && !w3.folk[4] && MD.folk_far) w3.folk.push(...folkSet(world3.R, 'folk', [['folk_far', 'main']], 300)); // 전체 보기: 아주 가벼운 사람
  const [near, nearX, lo, loX, tiny] = w3.folk, A = vfar && tiny ? tiny : far ? lo : near, X = far ? loX : nearX;
  for (const m of [...w3.folk, w3.sheep, w3.wolf]) m.count = 0; let nf = 0, nw = 0;
  G_LIFT.value = .07 + dk * .3; // 낮에도 그늘진 얼굴이 보일 만큼
  const vw = C3.dist * camera.aspect * .5 + 60, vb = C3.dist * .68 + 60, vf = C3.dist * .45 + 60, ease = 1 - Math.exp(-dt * 14), turn = 1 - Math.exp(-dt * 10);
  const one = e => {
    let s = FST.get(e); if (!s) FST.set(e, s = { a: null, yaw: e.face * .5, x: e.x, y: e.y });
    const dx = e.x - s.x, dy = e.y - s.y; s.x = e.x; s.y = e.y; if (e.moving && dx * dx + dy * dy > 1e-5 && dx * dx + dy * dy < 900) s.go = Math.atan2(dx, dy); else if (!e.moving) s.go = undefined;
    if (e.inside || e.gone) { s.a = null; return; }
    if (!e.held && !(e.z > 30) && (Math.abs(e.x - C3.tx) > vw || e.y < C3.ty - vb || e.y > C3.ty + vf)) { s.a = null; return; }
    const man = e.kind === 'p'; s.dt = dt; const yt = (man ? posePerson : poseBeast)(e, s, fT);
    if (!s.a) { s.a = Float32Array.from(fT); s.yaw = yt; s.rl = s.roll; s.h = s.up; } else { for (let q = 0; q < 12; q++) s.a[q] += (fT[q] - s.a[q]) * (q === 10 ? 1 : ease); s.yaw += ang(yt - s.yaw) * turn; s.rl += (s.roll - s.rl) * ease; s.h += (s.up - s.h) * Math.min(1, ease * 2); }
    const kid = man ? (e.age < 1 ? .6 + .4 * e.age : 1) : e.lamb ? .65 + .35 * (1 - e.lamb) : 1, fall = e.falling ? Math.max(.05, 1 - e.fallT / 1.3) : 1, k = kid * fall;
    const gy = groundH(e.x, e.y), wade = e.swim && !e.air && !e.held ? clamp((WATER_Y + .6 - gy) / 2.6, 0, 1) : 0, swim = wade > .45; // 얕은 물가에서는 걸어 들어간다
    const y = (wade ? lerp(gy, baseY(e) - (man ? 11.6 : 3.4) * k, wade) : e.swim && !e.air && !e.held ? gy : baseY(e)) + s.h * k + (hop && man && e.moving && !e.held && !e.air && !swim ? Math.abs(Math.sin(T * 9 + e.id)) * 5 : 0);
    if (s.lie) fQ.setFromEuler(fE.set(-Math.PI / 2, 0, 0)).premultiply(fQ2.setFromAxisAngle(fAx.set(0, 1, 0), s.yaw)); else fQ.setFromEuler(fE.set(s.tip, s.yaw, s.rl));
    let py = y + (s.lie ? 3.4 * k : 0), px = e.x, pz = e.y; if (s.tip) { const c = man ? 10 : 7; fV.set(0, c * k, 0).applyQuaternion(fQ); px -= fV.x; pz -= fV.z; py += c * k - fV.y; } // 가운데를 축으로 구른다
    if (s.lie) { px -= Math.sin(s.yaw) * -10 * k; pz -= Math.cos(s.yaw) * -10 * k; }
    if (man && s.a[7] > .3 && !e.held && !e.air && !(e.daze > 0)) { // 엎드린 몸이 모닥불에 닿지 않게 물러난다
      const hx = px + Math.sin(s.yaw) * 11 * k - V.cx, hz = pz + Math.cos(s.yaw) * 11 * k - V.cy, d = Math.hypot(hx, hz) || 1, w = Math.max(0, 15 - d) * Math.min(1, s.a[7] / 4.6);
      if (w > 0) { px += hx / d * w; pz += hz / d * w; }
    }
    if (man) {
      const skin = linC(e.char > 0 ? SOOT : e.sick ? SICKC : e.skin), hair = linC(e.hair), tu = linC(e.tunic), ht = hatV[e.id % 5];
      folkPut(A, px, py, pz, k, s.a, tu, skin, hair, s.bits, ht); if (s.bits & FX_BITS) folkPut(X, px, py, pz, k, s.a, tu, skin, hair, s.bits, ht);
    } else folkPut(a2(e), px, py, pz, k, s.a, linC('#ffffff'), linC('#ffffff'), linC(dk > .2 ? NIGHT_EYE : DAY_EYE), s.bits, 0);
    if (swim) { const q = (T * .8 + e.id * .37) % 1; if (nw < 58) { setI(w3.wake, nw++, e.x, WATER_Y + .35, e.y, 4.5 + q * 5, 1, 4 + q * 4.4, 0); setI(w3.wake, nw++, e.x, WATER_Y + .35, e.y, 4.2, 1, 3.8, 0); } }
    else if (!e.falling) { const d = 1 - Math.min(e.z, 160) / 220, w = (man ? s.lie ? 7 : 4.6 : 6) * kid * d; setI(w3.feet, nf++, e.x, groundH(e.x, e.y) + .5, e.y, w, 1, w * .8, 0); }
  }, a2 = e => e.kind === 'wolf' ? w3.wolf : w3.sheep;
  for (const p of W.people) one(p); for (const a of W.animals) one(a);
  for (const g of w3.guests) { const w = Math.sin(T * 7 + g.id); fT.set([-w * .5, .1, w * .5, .1, w * .7, -w * .7, .05, 0, -.1, 0, 1, 1]); fQ.setFromEuler(fE.set(0, g.yaw, 0)); folkPut(A, g.x, g.y, g.z, g.k, fT, linC(g.c), linC(SKINS[g.id % 4]), linC(HAIRS[g.id % 5]), FB.eyes | FB.cap | FB.smile | LOOKS[g.id * 5 % 12] & ~FX_BITS, 0); }
  w3.guests.length = 0;
  for (const m of [...w3.folk, w3.sheep, w3.wolf]) folkDone(m); doneI(w3.feet, nf); doneI(w3.wake, nw);
}
