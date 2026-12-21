/* 탁자위의 마을 3D — 공용 도구 · 한국어 조사 · 노이즈 · 데이터 · 오디오 */
'use strict';

const $ = s => document.querySelector(s);
/* ───────── 언어 ─────────
   tr(ko): 사전(EN)에서 찾아 돌려줌 (lang.js). K(ko, {n}): 이름이 들어가는 문장.
   한국어 원문에 {n:이/가}처럼 조사를 적으면 한국어에선 받침에 맞춰 붙고, 영어에선 사라진다. */
const EN_ON = window.LANG === 'en';
function K(s, v = {}) {
  const t = EN_ON && Object.prototype.hasOwnProperty.call(EN, s) ? EN[s] : s;
  return t.replace(/\{(\w+)(?::([^}]+))?\}/g, (m, k, pp) => { const w = String(v[k] ?? ''); if (!pp) return w; if (EN_ON) return ''; const [a, b] = pp.split('/'); return batchim(w) ? a : b; });
}
const qt = s => EN_ON ? `“${s}”` : `「${s}」`; // 이름 따옴표
const cv = $('#c'); let ctx = cv.getContext('2d');
const lc = document.createElement('canvas'), lx = lc.getContext('2d');
const R = Math.random, rand = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot;
const TAU = Math.PI * 2;
const TS = 16, GRAV = 620, DAY = 45, GAME_LEN = 300;
let DPR = 1, VW = 1, VH = 1, view = { x: 0, y: 0, w: 1, h: 1 };
let W = null, V = null, tool = 'hand', uid = 0, T = 0;
let started = false, ended = false, paused = false;

/* ───────── 한국어 조사 ───────── */
function batchim(w) { const c = w.charCodeAt(w.length - 1); if (c < 0xAC00 || c > 0xD7A3) return false; return (c - 0xAC00) % 28 !== 0; }
function J(w, pair) { const [a, b] = pair.split('/'); return w + (batchim(w) ? a : b); }

/* ───────── 노이즈 ───────── */
function makeNoise(seed) {
  const p = new Float32Array(65536); let s = seed >>> 0;
  for (let i = 0; i < p.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; p[i] = s / 4294967296; }
  const sm = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi);
    const g = (i, j) => p[((j & 255) << 8) | (i & 255)];
    return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v);
  };
}
const fbm = (n, x, y) => n(x, y) * .55 + n(x * 2.1 + 9, y * 2.1) * .3 + n(x * 4.3, y * 4.3 + 7) * .15;

/* ───────── 데이터 ───────── */
const NAMES = ['돌쇠','점순','덕배','끝순','칠복','만득','꽃분','억수','삼식','언년','개똥','말자','춘삼','봉팔','순덕','판돌','막동','옥분','복실','마당쇠',
  '길동','갑순','갑돌','달래','두꺼비','방울','복동','삼월','오월','구슬','먹쇠','깨똥','공순','차돌','버들','땡칠','바우','곱단','꽃님','강쇠','막순','쌀분','도치','맹순','칠성','금동'];
const VNAMES = ['식탁리','도토리골','나뭇결마을','모서리촌','컵받침골','상다리마을','탁자골','받침대리'];
const TUNICS = ['#e4573d','#3d7be4','#e4b23d','#7a4fc9','#2fa67a','#e46aa5','#5b6b7a','#d9783a','#3fb0c9'];
const SKINS = ['#f2c9a0','#e6b48c','#cf9468','#f6d6b8'];
const HAIRS = ['#3a2618','#5a3a22','#1d1d1d','#8a5a2b','#2a2a3a'];
const ROOFS = ['#c4533a','#b2482e','#8f5a3a','#a84a5a','#4f6fa0','#5d8a4a'];

const TOOLS = [
  { id: 'hand', ico: '✋', name: '손', cost: 0, desc: '✋ 사람이나 동물을 집어 들어요. 휙 놓으면 던져져요.' },
  { id: 'rain', ico: '🌧️', name: '비', cost: 6, per: '/초', desc: '🌧️ 누르고 있는 동안 비가 내려요. 불을 끄고, 나무와 곡식을 키워요.' },
  { id: 'seed', ico: '🌱', name: '씨앗', cost: 1, desc: '🌱 문지르면 나무가 심어져요. 마을엔 장작이 필요해요.' },
  { id: 'bless', ico: '✨', name: '축복', cost: 20, desc: '✨ 치유하고 곡식을 영글게 해요. 사람들의 충성심이 올라가요.' },
  { id: 'sheep', ico: '🐑', name: '양', cost: 8, desc: '🐑 양 두 마리를 내려보내요. 마을의 고기가 되어요.' },
  { id: 'human', ico: '🧑', name: '사람', cost: 30, desc: '🧑 흙으로 사람을 빚어요.' },
  { id: 'bolt', ico: '⚡', name: '번개', cost: 12, sep: true, desc: '⚡ 본때를 보여줘요. 겁먹어도 충성은 충성이에요. 마른 땅엔 불이 붙어요.' },
  { id: 'wolf', ico: '🐺', name: '늑대', cost: 15, desc: '🐺 시련을 내려요. 사람들이 뭉치면 이겨낼지도.' },
  { id: 'meteor', ico: '☄️', name: '운석', cost: 60, desc: '☄️ …정말요?' },
];
const TOOL = Object.fromEntries(TOOLS.map(t => [t.id, t]));

/* ───────── 건물 · 마을 등급 ───────── */
// wood·stone: 필요한 재료, time: 짓는 시간(초, 한 사람 기준), r: 차지하는 반지름, ring: 모닥불에서의 거리 [최소, 최대]
const BUILD = {
  house:    { name: '집',     wood: 5,  stone: 0,  time: 9,   r: 11, ring: [40, 220] },
  field:    { name: '밭',     wood: 2,  stone: 0,  time: 5,   r: 15, ring: [40, 260] },
  shrine:   { name: '영주님 깃발', wood: 10, stone: 0,  time: 16,  r: 11, ring: [34, 200] },
  well:     { name: '우물',   wood: 3,  stone: 6,  time: 14,  r: 8,  ring: [26, 90] },
  granary:  { name: '창고',   wood: 14, stone: 4,  time: 24,  r: 12, ring: [40, 160] },
  windmill: { name: '풍차',   wood: 16, stone: 10, time: 40,  r: 10, ring: [90, 260] },
  market:   { name: '장터',   wood: 20, stone: 14, time: 50,  r: 15, ring: [34, 130] },
  bell:     { name: '종탑',   wood: 10, stone: 24, time: 60,  r: 9,  ring: [40, 150] },
  statue:   { name: '영주님 동상', wood: 4,  stone: 36, time: 80,  r: 9,  ring: [36, 160] },
  castle:   { name: '성',     wood: 40, stone: 70, time: 220, r: 26, ring: [110, 320] },
};
const UPGRADE = [null, { wood: 8, stone: 4, time: 12 }, { wood: 10, stone: 10, time: 16 }]; // 집 고치기 (기와집, 이층집)
const LEVELS = [
  { name: '야영지' },
  { name: '움막촌', need: { house: 1 } },
  { name: '작은 마을', need: { days: 6, pop: 8, house: 3 }, unlock: ['well', 'granary'], msg: '사람들이 돌을 캐기 시작했다. 우물과 창고를 지을 수 있다.' },
  { name: '마을', need: { days: 20, pop: 16, shrine: 1, well: 1 }, unlock: ['windmill'], tier: 1, expand: true, msg: '탁자보가 한 뼘 펼쳐졌다. 기와집과 풍차를 지을 수 있다.' },
  { name: '큰 마을', need: { days: 50, pop: 30, granary: 1, windmill: 1 }, unlock: ['market', 'bell'], msg: '장터가 서면 탁자 끝에서 나그네가 찾아온다.' },
  { name: '읍내', need: { days: 120, pop: 45, market: 1, bell: 1 }, unlock: ['statue'], tier: 2, expand: true, msg: '탁자보가 또 펼쳐졌다. 사람들이 영주님 동상을 세우려 한다.' },
  { name: '고을', need: { days: 240, pop: 60, statue: 1 }, unlock: ['castle'], expand: true, msg: '탁자 끝까지 땅이 넓어졌다. 이제 성을 쌓을 차례다.' },
  { name: '탁자 왕국', need: { days: 400, pop: 80, castle: 1 }, msg: '탁자 위에 왕국이 섰다.' },
];
// days: 마을 나이(일). 하루 45초라 80일 ≈ 1시간. 손 안 대고 두면 탁자 왕국까지 5시간쯤
const NEEDNAME = { days: '📅', pop: '인구', house: '집', shrine: '깃발', well: '우물', granary: '창고', windmill: '풍차', market: '장터', bell: '종탑', statue: '동상', castle: '성' };

const DISC = [
  ['baby', '첫 울음', '첫 아기가 태어났다'],
  ['shrine', '영주님 깃발', '사람들이 영주님 깃발을 세웠다'],
  ['well', '마을 우물', '사람들이 우물을 팠다'],
  ['storage', '든든한 창고', '사람들이 창고를 지었다'],
  ['floor2', '2층집', '집들이 2층으로 올라갔다'],
  ['pop20', '북적북적', '인구 20명을 넘겼다'],
  ['fireman', '소방관', '비로 산불을 잠재웠다'],
  ['wolfslain', '늑대 사냥꾼', '사람들이 힘을 합쳐 늑대를 물리쳤다'],
  ['offtable', '중력의 발견', '탁자 밖으로 떨어뜨렸다'],
  ['coffee', '모닝커피', '커피잔에 빠뜨렸다'],
  ['lake', '운석 호수', '운석 구덩이에 비를 채워 호수를 만들었다'],
  ['survivor', '피뢰침', '번개를 맞고도 살아남은 사람이 나왔다'],
  ['cannon', '인간 대포', '아주 세게 던졌는데 살아남았다'],
  ['idle', '영주는 어디에', '한참 동안 아무것도 하지 않았다'],
  ['memo', '영주의 메모', '탁자 위 메모를 읽었다'],
  ['bucket', '양동이 릴레이', '사람들이 우물물로 불을 껐다'],
  ['traveler', '나그네', '탁자 끝에서 나그네가 찾아왔다'],
  ['expand', '탁자보', '탁자 위 땅이 넓어졌다'],
  ['kingdom', '탁자 왕국', '마을이 왕국이 되었다'],
];
let found = {};
try { found = JSON.parse(localStorage.getItem('tv_disc_v1') || '{}') || {}; } catch (e) { found = {}; }

const L = {
  thanks: ['감사합니다 영주님!', '영주님 만세!', '역시 영주님!', '성은이 망극하옵니다~', '영주님 최고!', '열심히 짓겠습니다!'],
  denied: ['아… 알겠습니다', '다음엔 허락해 주세요…', '영주님 뜻이라면…', '끙…'],
  cheer: ['만세!', '영주님 만세!', '와아아!', '드디어!', '우리가 해냈어!', '야호!', '잘 지었다!'],
  held: ['으아아!', '내려주세요!', '높아요!!', '영주님?!', '나 날고 있어!', '엄마아!', '살려줘!'],
  sheepHeld: ['메에에!', '메에?!', '음메에에'],
  landOk: ['휴…', '다시는 안 해', '재밌…었다?', '어지러워', '살았다'],
  landHard: ['아이고…', '허리야…', '별이 보여', '으윽'],
  day: ['오늘 날씨 좋네', '장작이 모자라', '영주님이 보고 계실까', '저 커다란 컵은 뭘까', '탁자 끝엔 뭐가 있을까', '배부르다', '세금 낼 날이 다가온다', '오늘도 평화롭다', '저 나무 좋다', '흥얼흥얼~'],
  fear: ['영주님 화나게 하지 말자', '조용히 일하자…', '방금 하늘 봤어?', '무릎이 저절로 꿇어져', '세금 꼬박꼬박 내자…'],
  love: ['영주님 감사합니다', '영주님 만세!', '영주님이 지켜주셔', '우리 영주님 최고'],
  kid: ['술래잡기 하자!', '까르르', '영주님 손은 왜 이렇게 커?', '나도 집 지을래', '헤헤'],
  rain: ['비다!', '농사 잘 되겠다', '시원하다~', '우산 없는데'],
  fire: ['불이야!!', '뜨거워!', '도망쳐!'],
  poke: ['?', '누구세요?', '하늘에서 뭔가…', '!', '방금 뭐였지?'],
  hungry: ['배고파…', '꼬르륵', '먹을 것 좀…'],
};
const TASKNAME = { chop: '나무하는 중', forage: '열매 따는 중', harvest: '수확하는 중', hunt: '사냥하는 중', build: '짓는 중', water: '물 긷는 중', pray: '경례하는 중',
  quarry: '돌 캐는 중', wander: '산책 중', play: '노는 중', flee: '도망치는 중', fight: '늑대와 싸우는 중', home: '집에 가는 중', sleep: '자는 중', back: '돌아가는 중' };

// 영어일 때 데이터 표를 영어로 바꿔 끼운다 (en.js의 EN_DATA)
if (EN_ON && window.EN_DATA) {
  const E = window.EN_DATA;
  NAMES.splice(0, NAMES.length, ...E.NAMES); VNAMES.splice(0, VNAMES.length, ...E.VNAMES);
  TOOLS.forEach(t => { const e = E.TOOLS[t.id]; if (e) { t.name = e[0]; t.desc = e[1]; if (e[2]) t.per = e[2]; } });
  for (const k in BUILD) if (E.BUILD[k]) BUILD[k].name = E.BUILD[k];
  LEVELS.forEach((l, i) => { const e = E.LEVELS[i]; if (e) { l.name = e[0]; if (e[1]) l.msg = e[1]; } });
  Object.assign(NEEDNAME, E.NEEDNAME); Object.assign(TASKNAME, E.TASKNAME); Object.assign(L, E.L);
  DISC.forEach(d => { const e = E.DISC[d[0]]; if (e) { d[1] = e[0]; d[2] = e[1]; } });
}

/* ───────── 오디오 ───────── */
const AU = { ctx: null, on: localStorage.getItem('tv_snd') !== '0' };
function auInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  const a = AU.ctx = new C();
  AU.master = a.createGain(); AU.master.gain.value = AU.on ? .55 : 0; AU.master.connect(a.destination);
  const len = a.sampleRate * 2, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = R() * 2 - 1;
  AU.noise = b;
  AU.rain = noiseLoop('bandpass', 2200, .4);
  AU.fire = noiseLoop('lowpass', 420, 1);
}
function noiseLoop(type, f, q) {
  const a = AU.ctx, s = a.createBufferSource(); s.buffer = AU.noise; s.loop = true;
  const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = a.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(AU.master); s.start(); return g;
}
function tone(f, d, type = 'sine', v = .15, f2 = 0, delay = 0) {
  if (!AU.ctx || !AU.on) return;
  const a = AU.ctx, t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(AU.master); o.start(t); o.stop(t + d + .05);
}
function nz(d, f, v, type = 'lowpass', f2 = 0, delay = 0) {
  if (!AU.ctx || !AU.on) return;
  const a = AU.ctx, t = a.currentTime + delay, s = a.createBufferSource(); s.buffer = AU.noise;
  const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
  const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl).connect(g).connect(AU.master); s.start(t, R() * 1.5); s.stop(t + d + .05);
}
const SFX = {
  grab() { tone(480, .12, 'triangle', .12, 900); },
  throw() { nz(.35, 700, .22, 'bandpass', 2600); },
  thud() { tone(130, .16, 'sine', .3, 55); nz(.12, 500, .15); },
  scream() { tone(720, .45, 'square', .035, 380); },
  pop() { tone(680, .08, 'sine', .14, 1250); },
  chime() { tone(880, .5, 'triangle', .1); tone(1320, .6, 'triangle', .08, 0, .09); tone(1760, .8, 'triangle', .06, 0, .18); },
  thunder() { nz(.22, 3500, .5, 'highpass'); nz(2.4, 260, .9, 'lowpass', 50, .06); },
  boom() { nz(2.8, 320, 1, 'lowpass', 35); tone(70, 1.4, 'sine', .55, 28); },
  whistle() { tone(1400, 1.2, 'sine', .05, 300); },
  splash() { nz(.4, 1600, .3, 'bandpass', 500); },
  baa() { tone(380, .18, 'sawtooth', .04, 330); tone(360, .3, 'sawtooth', .035, 300, .17); },
  howl() { tone(300, 1.5, 'sine', .11, 640); tone(305, 1.5, 'triangle', .04, 650); },
  chop() { nz(.05, 2400, .1, 'bandpass'); },
  tick() { tone(1150, .03, 'square', .025); },
  sad() { tone(440, .5, 'triangle', .07, 220); },
  fall() { tone(900, 1.3, 'sine', .06, 110); },
  bless() { [660, 880, 1100, 1320].forEach((f, i) => tone(f, .9, 'sine', .07, 0, i * .07)); },
  clay() { nz(.6, 300, .2, 'lowpass', 1200); tone(520, .3, 'sine', .08, 780, .5); },
  bird() { const f = rand(2300, 3400); tone(f, .09, 'sine', .025, f * 1.3); tone(f * 1.1, .08, 'sine', .02, f * .9, .12); },
  cricket() { for (let i = 0; i < 3; i++) tone(4200, .03, 'square', .006, 0, i * .06); },
  crackle() { nz(.03, 3000, .06, 'highpass'); },
  bell() { [523, 1046, 1568].forEach((f, i) => tone(f, 2.2 - i * .5, 'sine', .09 / (i + 1))); tone(659, 1.6, 'sine', .03, 0, .02); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i === 3 ? 1.1 : .28, 'triangle', .1, 0, i * .14)); tone(1318, 1.2, 'sine', .05, 0, .56); },
  stone() { tone(1900, .04, 'square', .03); nz(.06, 2600, .1, 'bandpass'); },
};
