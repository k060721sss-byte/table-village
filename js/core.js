/* 탁자위의 마을 3D — 공용 도구 · 한국어 조사 · 노이즈 · 데이터 · 오디오 */
'use strict';

const $ = s => document.querySelector(s);
/* ───────── 언어 ─────────
   tr(ko): 사전(EN)에서 찾아 돌려줌 (lang.js). K(ko, {n}): 이름이 들어가는 문장.
   한국어 원문에 {n:이/가}처럼 조사를 적으면 한국어에선 받침에 맞춰 붙고, 영어에선 사라진다. */
const EN_ON = window.LANG === 'en';
function K(s, v = {}) { return fillT(EN_ON && Object.prototype.hasOwnProperty.call(EN, s) ? EN[s] : s, v); }
// 새 문구는 한국어·영어를 나란히 적는다: T2('한국어', 'English'), 이름이 들어가면 K2(ko, en, {n})
const T2 = (ko, en) => EN_ON ? en : ko;
const K2 = (ko, en, v = {}) => fillT(EN_ON ? en : ko, v);
function fillT(t, v = {}) {
  return t.replace(/\{(\w+)(?::([^}]+))?\}/g, (m, k, pp) => { const w = String(v[k] ?? ''); if (!pp) return w; if (EN_ON) return ''; const [a, b] = pp.split('/'); return batchim(w) ? a : b; });
}
const qt = s => EN_ON ? `“${s}”` : `「${s}」`; // 이름 따옴표
const cv = $('#c'); let ctx = cv.getContext('2d');
const lc = document.createElement('canvas'), lx = lc.getContext('2d');
const R = Math.random, rand = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot;
const TAU = Math.PI * 2;
const TS = 16, GRAV = 620, DAY = 120, GIFT_LEN = 300; // DAY: 탁자 위 하루(초), GIFT_LEN: 5분 선물
let DPR = 1, VW = 1, VH = 1, view = { x: 0, y: 0, w: 1, h: 1 };
let W = null, V = null, tool = 'hand', uid = 0, T = 0;
let started = false, paused = false;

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
  { id: 'hand', at: 1, ico: '✋', name: '손', cost: 0, desc: '✋ 사람이나 동물을 집어 들어요. 휙 놓으면 던져져요.' },
  { id: 'rain', at: 3, ico: '🌧️', name: '비', cost: 6, per: '/초', desc: '🌧️ 누르고 있는 동안 비가 내려요. 불을 끄고 밭의 세금이 빨리 차요.' },
  { id: 'law', at: 4, ico: '⚖️', name: T2('법', 'Law'), cost: 20, desc: T2('⚖️ 법을 하나 정해요. 정하는 순간 온 마을이 그대로 해요.', '⚖️ Declare one law. The whole village obeys at once.') },
  { id: 'seed', at: 5, ico: '🌱', name: '씨앗', cost: 1, desc: '🌱 문지르면 나무가 심어져요. 숨바꼭질하기 좋아져요.' },
  { id: 'bless', at: 10, ico: '✨', name: '약손', cost: 20, desc: '✨ 아픈 사람을 고치고 밭을 영글게 해요. 다들 영주님을 더 따라요.' },
  { id: 'sun', at: 6, ico: '☀️', name: T2('해', 'Sun'), cost: 25, desc: T2('☀️ 해를 밀어요. 낮이면 밤이 되고, 밤이면 아침이 돼요.', '☀️ Push the sun. Day turns to night, night to morning.') },
  { id: 'sheep', at: 9, ico: '🐑', name: '양', cost: 8, desc: '🐑 양 두 마리를 내려보내요. 다들 이름부터 지어요.' },
  { id: 'human', at: 11, ico: '🧑', name: '사람', cost: 30, desc: '🧑 흙으로 사람을 빚어요.' },
  { id: 'party', at: 18, ico: '🎉', name: T2('잔치', 'Feast'), cost: 120, desc: T2('🎉 온 마을이 춤춰요. 잠깐 동안 세금이 세 배가 돼요. (10분에 한 번)', '🎉 The whole village dances. Taxes triple for a while. (Once per 10 min)') },
  { id: 'blow', at: 37, ico: '💨', name: T2('후 불기', 'Blow'), cost: 40, desc: T2('💨 후 불어요. 탁자 위로 올라온 것이 한 번에 날아가요. 연도 떠요.', '💨 One puff clears whatever is on the table. Kites fly, too.') },
  { id: 'stamp', at: 45, ico: '💮', name: T2('도장', 'Stamp'), cost: 60, desc: T2('💮 쿵 찍은 자리 둘레 건물들이 1분치 세금을 바로 내요. (1분에 한 번)', '💮 Buildings around the stamp pay a minute of taxes at once. (Once a minute)') },
  { id: 'bolt', at: 13, ico: '⚡', name: '번개', cost: 12, sep: true, desc: '⚡ 본때를 보여줘요. 겁먹어도 충성은 충성이에요. 마른 땅엔 불이 붙어요.' },
  { id: 'wolf', at: 16, ico: '🐺', name: '늑대', cost: 15, desc: '🐺 늑대를 풀어요. 사람들이 뭉치면 이겨낼지도.' },
  { id: 'meteor', at: 20, ico: '☄️', name: '운석', cost: 60, desc: '☄️ …정말요?' },
];
const TOOL = Object.fromEntries(TOOLS.map(t => [t.id, t]));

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
  ['law', T2('첫 번째 법', 'The First Law'), T2('말 한마디에 온 마을이 따랐다', 'One word, and the whole village obeyed')],
  ['sun', T2('해 굴리기', 'Rolling the Sun'), T2('해를 손으로 밀었다', 'You pushed the sun by hand')],
  ['judge', T2('명판결', 'Wise Judgment'), T2('범인을 알아봤다', 'You picked the right culprit')],
  ['obey', T2('손짓 한 번', 'One Gesture'), T2('손가락 하나로 열 명을 불렀다', 'Ten people came running to one finger')],
  ['cat', T2('고양이 퇴치', 'Cat Repellent'), T2('고양이 발을 돌려보냈다', 'You sent the cat paw home')],
  ['thief', T2('현행범', 'Red-handed'), T2('도둑을 집어 올렸다', 'You picked up a thief')],
  ['wedding', T2('중매', 'Matchmaker'), T2('두 사람을 이어 주었다', 'You brought two people together')],
  ['fish', T2('손맛', 'Gone Fishing'), T2('탁자 위 물에서 뭔가를 낚았다', 'You caught something on a table')],
  ['combo', T2('세금의 리듬', 'Tax Rhythm'), T2('세금을 스무 번 연달아 걷었다', 'You collected taxes 20 times in a row')],
  ['six', T2('여섯', 'Six'), T2('주사위에서 6이 나왔다', 'You rolled a six')],
  ['party', T2('잔치', 'Feast'), T2('온 마을이 춤을 췄다', 'The whole village danced')],
  ['set', T2('한 벌', 'Full Set'), T2('잡동사니 한 벌을 다 모았다', 'You completed a set of junk')],
  ['mini', T2('작은 탁자', 'The Small Table'), T2('사람들의 비밀을 알게 되었다', 'You learned their secret')],
  ['trip', T2('첫 비행', 'First Flight'), T2('종이비행기가 이웃 마을에 다녀왔다', 'A paper plane visited the neighbors')],
  ['chair', T2('저건 누구 의자지', 'Whose Chair Is That'), T2('탁자 옆에 커다란 의자가 생겼다', 'A giant chair appeared beside the table')],
  ['bridge', T2('탁자 너머', 'Beyond the Table'), T2('탁자와 의자가 이어졌다', 'The table and the chair are linked')],
];
let found = {};
try { found = JSON.parse(localStorage.getItem('tv_disc_v1') || '{}') || {}; } catch (e) { found = {}; }

const L = {
  thanks: ['감사합니다 영주님!', '영주님 만세!', '역시 영주님!', '성은이 망극하옵니다~', '영주님 최고!', '분부대로 하겠습니다!'],
  denied: ['아… 알겠습니다', '다음엔 허락해 주세요…', '영주님 뜻이라면…', '끙…'],
  cheer: ['만세!', '영주님 만세!', '와아아!', '드디어!', '우리가 해냈어!', '야호!', '잘 지었다!'],
  held: ['으아아!', '내려주세요!', '높아요!!', '영주님?!', '나 날고 있어!', '엄마아!', '살려줘!'],
  sheepHeld: ['메에에!', '메에?!', '음메에에'],
  landOk: ['휴…', '다시는 안 해', '재밌…었다?', '어지러워', '살았다'],
  landHard: ['아이고…', '허리야…', '별이 보여', '으윽'],
  day: ['오늘 날씨 좋네', '못이 또 모자라', '영주님이 보고 계실까', '저 커다란 컵은 뭘까', '탁자 끝엔 뭐가 있을까', '배부르다', '세금 낼 날이 다가온다', '오늘도 평화롭다', '저 나무 좋다', '흥얼흥얼~'],
  fear: ['영주님 화나게 하지 말자', '조용히 일하자…', '방금 하늘 봤어?', '무릎이 저절로 꿇어져', '세금 꼬박꼬박 내자…'],
  love: ['영주님 감사합니다', '영주님 만세!', '영주님이 지켜주셔', '우리 영주님 최고'],
  kid: ['술래잡기 하자!', '까르르', '영주님 손은 왜 이렇게 커?', '나도 집 지을래', '헤헤'],
  build: [T2('영차!', 'Heave!'), T2('뚝딱뚝딱', 'Bang bang'), T2('거의 다 됐어요!', 'Almost there!'), T2('못이 어디 갔지?', 'Where did the nail go?')],
  chat: [T2('그거 들었어?', 'Did you hear?'), T2('진짜?', 'Really?'), T2('어제 고양이 봤어', 'I saw the cat yesterday'), T2('영주님 손 봤어? 엄청 커', "Seen the lord's hand? Huge"), T2('저 컵은 언제 치우지?', 'When will that mug be moved?'), T2('우리 탁자는 네모난 거 알아?', 'Did you know our world is a rectangle?'), T2('5분만 쉬자', "Let's rest 5 minutes"), T2('하하하', 'Hahaha')],
  dance: ['♪', '♬', T2('얼쑤!', 'Woohoo!'), T2('좋다~!', 'Yeah!'), T2('한 바퀴 더!', 'One more spin!')],
  tax: [T2('여기 세금이요', 'Here are my taxes'), T2('벌써요?', 'Already?'), T2('다 가져가세요…', 'Take it all…'), T2('영수증 주세요', 'Receipt, please')],
  wake: [T2('앗 차가워!', 'Ack, cold!'), T2('일어났어요, 일어났어요!', "I'm up, I'm up!"), T2('자는데 비가…', 'Rain, while I sleep…'), T2('이불이 다 젖었네', 'My blanket is soaked')],
  rain: ['비다!', '농사 잘 되겠다', '시원하다~', '우산 없는데'],
  unlaw: [T2('휴…', 'Phew…'), T2('이제 막 익숙해졌는데', 'I was just getting used to it'), T2('다음 법은 뭘까', 'What will the next one be?')],
  dusk: [T2('벌써 밤이야?', 'Night already?'), T2('방금 점심 먹었는데', 'I just had lunch'), T2('해가 굴러갔어!', 'The sun rolled away!')],
  dawn: [T2('나 방금 누웠는데', 'I just lay down'), T2('벌써 아침?!', 'Morning already?!'), T2('해가 뛰어올랐어!', 'The sun jumped up!')],
  fire: ['불이야!!', '뜨거워!', '도망쳐!'],
  poke: ['?', '누구세요?', '하늘에서 뭔가…', '!', '방금 뭐였지?'],
  call: [T2('부르셨습니까!', 'You called?!'), T2('대령했습니다!', 'At your service!'), T2('갑니다, 가요!', 'Coming, coming!'), T2('제가 1등!', 'I was first!'), T2('헉… 헉… 왔습니다', 'Huff… puff… here')],
  awe: [T2('손이다…', 'The Hand…'), T2('그늘이 졌어', 'A shadow…'), T2('위, 위에…', 'Up, up there…'), T2('저 여기 있습니다', 'I am right here, my lord'), T2('숨 참아', 'Hold your breath')],
  hurry: [T2('네, 네!!', 'Yes, yes!!'), T2('다 돼 갑니다!', 'Nearly done!'), T2('빨리빨리!', 'Faster, faster!'), T2('보고 계신다!', "We're being watched!")],
  wow: [T2('집이 변했어!', 'The house changed!'), T2('마법이다!', "It's magic!"), T2('어제까진 풀이었는데', 'It was grass yesterday')],
};
const TASKNAME = { chop: '나무하는 중', forage: '열매 따는 중', harvest: '수확하는 중', build: '짓는 중', water: '물 긷는 중', pray: '경례하는 중',
  quarry: '돌 캐는 중', wander: '산책 중', play: '노는 중', flee: '도망치는 중', fight: '늑대와 싸우는 중', home: '집에 가는 중', sleep: '자는 중', back: '돌아가는 중',
  visit: T2('구경하는 중', 'looking around'), call: T2('부르심을 받는 중', 'answering your call'), line: T2('줄 서는 중', 'walking in line'), chat: T2('수다 떠는 중', 'chatting'), dance: T2('춤추는 중', 'dancing'), quest: T2('영주님을 기다리는 중', 'waiting for you') };

// 영어일 때 데이터 표를 영어로 바꿔 끼운다 (en.js의 EN_DATA)
if (EN_ON && window.EN_DATA) {
  const E = window.EN_DATA;
  NAMES.splice(0, NAMES.length, ...E.NAMES); VNAMES.splice(0, VNAMES.length, ...E.VNAMES);
  TOOLS.forEach(t => { const e = E.TOOLS[t.id]; if (e) { t.name = e[0]; t.desc = e[1]; if (e[2]) t.per = e[2]; } });
  for (const k in E.TASKNAME) if (TASKNAME[k]) TASKNAME[k] = E.TASKNAME[k];
  Object.assign(L, E.L);
  DISC.forEach(d => { const e = E.DISC[d[0]]; if (e) { d[1] = e[0]; d[2] = e[1]; } });
}

/* ───────── 오디오 ───────── */
const AU = { ctx: null, on: localStorage.getItem('tv_snd') !== '0' };
// 아이폰 무음 스위치를 켜도 소리 나게: 웹 소리는 기본이 '벨소리' 취급이라 무음 모드에 막힌다.
// 요즘 iOS는 audioSession을 'playback'(음악·영상 취급)으로 두면 되고, 그게 없는 옛 iOS만 소리 없는 <audio>를 계속 튼다(잠금 화면 위젯이 떠서 꼭 필요할 때만).
// 게임에서 소리를 끄면 'ambient'로 내려 다른 앱 음악을 끊지 않는다. 터치 안에서 불려야 해서 터치·소리 단추 때마다 맞춘다.
const IOS_DEV = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let iosHum = null;
function iosMedia() {
  if (!IOS_DEV || document.hidden) return;
  const off = !AU.on;
  if (navigator.audioSession) { try { navigator.audioSession.type = off ? 'ambient' : 'playback'; } catch (e) {} return; }
  if (off) { if (iosHum) iosHum.pause(); return; }
  if (!iosHum) {
    const n = 4000, b = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));   // 0.5초 무음 WAV (8kHz·8bit)
    w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true);
    for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
    iosHum = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' })));
    iosHum.loop = true; iosHum.setAttribute('playsinline', ''); iosHum.setAttribute('x-webkit-airplay', 'deny');
  }
  if (iosHum.paused) iosHum.play().catch(() => {});
}
['touchend', 'pointerdown', 'keydown'].forEach(t => addEventListener(t, iosMedia, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (document.hidden && iosHum) iosHum.pause(); });
function auInit() {
  if (AU.ctx) { if (AU.ctx.state !== 'running') AU.ctx.resume(); return; }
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
  call() { tone(392, .16, 'triangle', .1); tone(587, .3, 'triangle', .09, 0, .09); },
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
  coin(n = 0) { const f = 988 * Math.pow(1.0595, Math.min(24, n)); tone(f, .07, 'square', .028); tone(f * 1.5, .16, 'triangle', .07, 0, .05); },
  jackpot() { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, .22, 'triangle', .1, 0, i * .055)); },
  buy() { nz(.08, 500, .3); tone(220, .12, 'triangle', .18, 330); tone(660, .25, 'triangle', .09, 990, .08); },
  meow() { tone(520, .5, 'sawtooth', .05, 760); tone(760, .35, 'triangle', .06, 420, .38); },
  slap() { nz(.14, 900, .5, 'lowpass', 120); tone(110, .2, 'sine', .35, 50); },
  roll() { for (let i = 0; i < 7; i++) nz(.04, 1400 + i * 100, .16, 'bandpass', 0, i * .09 + i * i * .008); },
  paper() { nz(.35, 3200, .1, 'bandpass', 1500); },
  firework() { tone(500, .6, 'sine', .04, 1700); nz(.7, 1800, .22, 'bandpass', 300, .6); },
  wipe() { nz(.12, 2600, .09, 'bandpass', 1400); },
  toot() { tone(660, .18, 'square', .03); tone(660, .32, 'square', .03, 0, .24); },
  note(f, v = .03) { tone(f, 1.3, 'triangle', v); tone(f * 2, .7, 'sine', v * .4); },
  stone() { tone(1900, .04, 'square', .03); nz(.06, 2600, .1, 'bandpass'); },
};
