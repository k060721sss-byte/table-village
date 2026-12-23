/* 탁자위의 마을 — 게임 데이터: 단계 35개 · 건물 · 경제 수치 · 잡동사니 · 영주님께 올리는 청
   문구는 T2('한국어', 'English')로 나란히 적는다. 수치를 고치면 tools/sim.js 로 걸리는 날을 확인할 것. */
'use strict';

/* ───────── 단계 ───────── */
const MAX_ST = 35;
const ERAS = [[1, T2('야영지', 'Camp')], [3, T2('움막촌', 'Hut Hamlet')], [9, T2('작은 마을', 'Small Village')], [13, T2('마을', 'Village')], [17, T2('큰 마을', 'Big Village')],
  [21, T2('읍내', 'Town')], [25, T2('고을', 'County')], [29, T2('탁자 도시', 'Table City')], [35, T2('탁자 왕국', 'Table Kingdom')]];
// 시대마다 사람들이 당신을 부르는 이름. 끝까지 영주님이다
const CALLS = [T2('커다란 손', 'The Big Hand'), T2('영주님', 'Our Lord'), T2('비 뿌리는 영주님', 'The Rainy Lord'), T2('세금 걷는 영주님', 'The Tax Lord'), T2('해 미는 영주님', 'The Sun-Pushing Lord'),
  T2('손이 큰 영주님', 'The Big-Handed Lord'), T2('온 고을의 영주님', 'Lord of the County'), T2('온 탁자의 영주님', 'Lord of the Whole Table'), T2('5분만 영주님', 'The Just-5-Minutes Lord')];
const eraIdx = st => { let k = 0; ERAS.forEach((e, i) => { if (st >= e[0]) k = i; }); return k; };
const eraName = st => ERAS[eraIdx(st)][1];

/* ───────── 경제 ─────────
   건물 레벨 l은 단계 (at + l - 1)에 열리고, 그 단계의 값·수입을 쓴다.
   Q(s): 단계 s 수준 건물의 분당 세금(무게 1 기준), P(s) = Q(s) × TM[s]: 값. TM = 그 단계를 다 올리는 데 드는 '세금 분(分)' */
const Q = s => 60 * Math.pow(1.27, s - 1);
const TM = [0, .5, 1.4, 2.8, 4.2, 6, 8.5, 11, 15, 20, 27, 36, 47, 60, 76, 95, 125, 165, 215, 275, 345, 420, 500, 580, 665, 755, 850, 950, 1080, 1220, 1370, 1530, 1700, 1880, 2070, 2070];
const PR = s => Q(s) * TM[Math.min(MAX_ST, s)];

/* at: 열리는 단계, w: 무게(값·수입의 크기), inc: 세금을 내는 정도(없으면 w와 같음, 0이면 안 냄), r: 반지름, min: 첫 공사 시간(분, 실제 시간), max(st): 지을 수 있는 수 */
const BLD = {
  house: { at: 1, w: 1, r: 13, min: .08, ico: '🏠', name: T2('집', 'House'), max: s => s <= 3 ? s : Math.min(12, 3 + Math.floor((s - 3) / 2)), eff: T2('사람이 살고 세금을 낸다', 'People live here and pay taxes') },
  field: { at: 2, w: .8, r: 17, min: .07, ico: '🌾', name: T2('밭', 'Field'), max: s => s < 2 ? 0 : Math.min(6, 1 + Math.floor(s / 4)), eff: T2('곡식이 자라 세금을 낸다. 비가 오면 더 빨리', 'Crops grow and pay taxes. Faster with rain') },
  altar: { at: 4, w: 1, r: 10, min: .15, ico: '🗿', name: T2('돌탑', 'Stone Stack'), eff: T2('영주님께 드리는 선물이 올라온다. 대체로 고구마', 'Gifts for you. Mostly sweet potatoes') },
  shrine: { at: 5, w: 1.2, inc: 0, r: 11, min: .2, ico: '🚩', name: T2('영주님 깃발', "Lord's Banner"), eff: T2('충성심이 더 많이, 더 빨리 찬다', 'More loyalty, faster') },
  totem: { at: 6, w: 1.2, inc: .4, r: 8, min: .3, ico: '🪵', name: T2('장승', 'Guardian Totem'), eff: T2('민심이 잘 안 떨어진다. 표정은 무섭다', 'Mood drops slower. Scary face, though') },
  well: { at: 7, w: 1.2, inc: .4, r: 9, min: .35, ico: '🪣', name: T2('우물', 'Well'), eff: T2('밭 세금 +25%, 불난 집을 꺼 준다', 'Field taxes +25%, puts out house fires') },
  rack: { at: 8, w: 1.3, r: 11, min: .8, ico: '🐟', name: T2('건조대', 'Drying Rack'), eff: T2('생선과 양말을 같이 말린다', 'Dries fish and socks, side by side') },
  ranch: { at: 9, w: 1.4, r: 17, min: 1, ico: '🐑', name: T2('목장', 'Ranch'), eff: T2('양털로 세금을 낸다', 'Pays taxes in wool') },
  granary: { at: 10, w: 1.4, inc: 0, r: 13, min: 2, ico: '📦', name: T2('창고', 'Storehouse'), eff: T2('자리를 비워도 세금이 더 오래 쌓인다', 'Taxes pile up longer while you are away') },
  kiln: { at: 11, w: 1.6, r: 12, min: 3, ico: '🏺', name: T2('가마터', 'Kiln'), eff: T2('흙으로 그릇을 굽는다. 사람은 영주님이 빚으신다', 'They bake pots. You do the people') },
  bakery: { at: 12, w: 1.8, r: 12, min: 4, ico: '🥖', name: T2('빵집', 'Bakery'), eff: T2('빵 냄새가 탁자 끝까지 간다', 'You can smell it from the table edge') },
  exp1: { at: 13, w: 2, min: 8, ico: '🗺️', project: true, name: T2('탁자보 펼치기', 'Unfold the Tablecloth'), eff: T2('땅이 넓어진다', 'The land gets bigger') },
  windmill: { at: 14, w: 2, r: 12, min: 15, ico: '🌬️', name: T2('풍차', 'Windmill'), eff: T2('밭 세금 +40%', 'Field taxes +40%') },
  market: { at: 15, w: 2.4, r: 17, min: 25, ico: '🏪', name: T2('장터', 'Market'), eff: T2('나그네가 찾아온다', 'Travelers drop by') },
  smithy: { at: 16, w: 2.4, r: 12, min: 40, ico: '⚒️', name: T2('대장간', 'Smithy'), eff: T2('공사 시간이 15% 줄어든다', 'Construction takes 15% less time') },
  bell: { at: 17, w: 1.8, inc: .5, r: 9, min: 60, ico: '🔔', name: T2('종탑', 'Bell Tower'), eff: T2('아침 종이 울리면 세금이 저절로 걷힌다', 'Taxes collect themselves at the morning bell') },
  inn: { at: 18, w: 2.8, r: 14, min: 110, ico: '🍲', name: T2('주막', 'Inn'), eff: T2('소원 보답 +25%', 'Wish rewards +25%') },
  exp2: { at: 19, w: 3, min: 150, ico: '🗺️', project: true, name: T2('탁자보 더 펼치기', 'Unfold It Further'), eff: T2('땅이 더 넓어진다', 'Even more land') },
  school: { at: 20, w: 2.8, r: 15, min: 230, ico: '📚', name: T2('서당', 'School'), eff: T2('모든 세금 +10%', 'All taxes +10%') },
  statue: { at: 21, w: 2, inc: 0, r: 10, min: 260, ico: '👤', name: T2('영주님 동상', "Lord's Statue"), eff: T2('충성심 상한 +200, 민심이 잘 안 떨어진다', 'Loyalty cap +200, mood drops slower') },
  observ: { at: 22, w: 3, r: 13, min: 290, ico: '🔭', name: T2('천문대', 'Observatory'), eff: T2('별똥별이 떨어진다. 탁자 사건 보답 +25%', 'Shooting stars. Table event rewards +25%') },
  fountain: { at: 23, w: 2.6, inc: .8, r: 12, min: 330, ico: '⛲', name: T2('분수', 'Fountain'), eff: T2('민심이 저절로 오른다', 'Mood rises on its own') },
  ferris: { at: 24, w: 3.6, r: 17, min: 360, ico: '🎡', name: T2('관람차', 'Ferris Wheel'), eff: T2('세금 많이. 타면 어지럽다', 'Big taxes. Makes people dizzy') },
  exp3: { at: 25, w: 4, min: 380, ico: '🗺️', project: true, name: T2('탁자 끝까지 펼치기', 'Unfold to the Edge'), eff: T2('탁자 끝까지 땅이 된다', 'Land all the way to the edge') },
  castle: { at: 26, w: 5, r: 34, min: 470, ico: '🏰', name: T2('성', 'Castle'), eff: T2('세금 아주 많이, 살 자리 +6', 'Huge taxes, room for 6 more') },
  balloon: { at: 27, w: 3.4, r: 12, min: 430, ico: '🎈', name: T2('열기구', 'Hot-air Balloon'), eff: T2('가끔 하늘에서 선물을 떨어뜨린다', 'Sometimes drops a gift from the sky') },
  train: { at: 28, w: 4.2, r: 14, min: 470, ico: '🚂', name: T2('장난감 기차', 'Toy Train'), eff: T2('탁자 둘레를 돌며 세금을 싣고 온다', 'Circles the table hauling taxes') },
  light: { at: 29, w: 3.4, r: 10, min: 490, ico: '🗼', name: T2('등대', 'Lighthouse'), eff: T2('자리를 비운 동안 세금 +20%', 'Taxes while away +20%') },
  band: { at: 30, w: 3.6, r: 15, min: 510, ico: '🎺', name: T2('음악당', 'Bandstand'), eff: T2('잔치가 두 배로 길어진다', 'Feasts last twice as long') },
  wing: { at: 31, w: 5, min: 560, ico: '🏯', project: true, name: T2('성 증축', 'Castle Expansion'), eff: T2('성 세금 두 배', 'Castle taxes doubled') },
  rocket: { at: 32, w: 4.5, r: 14, min: 590, ico: '🚀', name: T2('로켓', 'Rocket'), eff: T2('천장을 찍고 돌아오며 잡동사니를 물어 온다', 'Touches the ceiling and brings back junk') },
  stairs: { at: 33, w: 5, r: 14, min: 640, ico: '🪜', name: T2('하늘 계단', 'Stairs to the Sky'), eff: T2('영주님을 뵈러 올라간다. 아직 반도 못 갔다', 'They climb to meet you. Not even halfway yet') },
  mini: { at: 34, w: 6, r: 16, min: 680, ico: '❓', name: T2('???', '???'), eff: T2('사람들이 비밀로 하고 있다', "They won't tell you what it is") },
};
for (const k in BLD) { const b = BLD[k]; b.kind = k; if (!b.max) b.max = s => s >= b.at ? 1 : 0; if (b.inc === undefined) b.inc = b.project ? 0 : b.w; }
const KINDS = Object.keys(BLD);
const lvCap = (k, st) => Math.max(1, st - BLD[k].at + 1);
const costOf = (k, lv) => { const c = BLD[k].w * PR(Math.min(MAX_ST, BLD[k].at + lv - 1)); const m = Math.pow(10, Math.max(0, Math.floor(Math.log10(c)) - 1)); return Math.max(5, Math.round(c / m) * m); };
// 새로 짓는 집·밭은 마을 수준에 맞는 레벨로 시작한다 (낮은 레벨부터 다시 누르지 않게)
const newLv = (k, st) => k === 'house' || k === 'field' ? Math.max(1, lvCap(k, st) - 2) : 1;
const incBase = (k, lv) => BLD[k].inc * Q(Math.min(MAX_ST, BLD[k].at + lv - 1));
/* 집 모습: [바뀌는 레벨, 이름, 식구 수]. 시대가 바뀔 때쯤 한 번씩 바뀐다 */
const HOUSES = [[1, T2('나뭇잎 움막', 'Leaf Shelter'), 2], [4, T2('움집', 'Straw Hut'), 3], [9, T2('초가집', 'Thatched Cottage'), 3], [13, T2('굴뚝집', 'Chimney House'), 4], [17, T2('기와집', 'Tiled House'), 5], [21, T2('이층집', 'Two-Story House'), 5], [29, T2('저택', 'Mansion'), 5]];
const houseTier = lv => { let k = 0; HOUSES.forEach((h, i) => { if (lv >= h[0]) k = i; }); return k; };

/* 법: st 단계부터. 효과는 econ·quests·events·life에서 hasLaw(id)로 찾는다 */
const LAWS = [
  { id: 'bow', st: 4, ico: '🙇', name: T2('손을 보면 절하라', 'Bow When You See the Hand'), eff: T2('충성심이 40% 빨리 찬다', 'Loyalty fills 40% faster'), say: [T2('손이 자꾸 보여요', 'I keep seeing the hand'), T2('무릎이 튼튼해졌어', 'My knees are strong now'), T2('누워 있으면 어떡하죠?', 'What if I lie down?')] },
  { id: 'run', st: 6, ico: '🏃', name: T2('걷지 말고 뛰어라', 'No Walking, Only Running'), eff: T2('모든 세금 +8%', 'All taxes +8%'), say: [T2('헉… 헉…', 'Huff… puff…'), T2('어디 가는지는 몰라!', 'No idea where I am going!'), T2('바쁘다 바빠', 'Busy, busy')] },
  { id: 'sheep', st: 9, ico: '🐑', name: T2('양에게 존댓말을 써라', 'Be Polite to Sheep'), eff: T2('민심이 저절로 오른다', 'Mood rises on its own'), say: [T2('양 선생님, 안녕하십니까', 'Good day, Mr. Sheep'), T2('풀은 입에 맞으십니까?', 'Is the grass to your liking?'), T2('먼저 지나가시지요', 'After you')] },
  { id: 'hat', st: 11, ico: '🎩', name: T2('모두 모자를 써라', 'Everyone Wears a Hat'), eff: T2('소원 보답 +20%', 'Wish rewards +20%'), say: [T2('제 모자 어때요?', 'How is my hat?'), T2('자면서도 써야 하나?', 'Even in bed?'), T2('머리가 따뜻해', 'My head is warm')] },
  { id: 'hush', st: 13, ico: '🤫', name: T2('조용히 하라', 'Be Quiet'), eff: T2('집 세금 +15%. 아무도 따지지 못한다', 'House taxes +15%. No one can object'), say: ['…'] },
  { id: 'night', st: 16, ico: '🌙', name: T2('밤에도 일하라', 'Work at Night Too'), eff: T2('모든 세금 +20%, 민심이 조금씩 떨어진다', 'All taxes +20%, mood slowly drops'), say: [T2('안 졸려요. 안 졸…', 'Not sleepy. Not sl…'), T2('잠이 뭐였더라', 'What was sleep again?')] },
  { id: 'line', st: 18, ico: '🚶', name: T2('한 줄로 서서 다녀라', 'Walk in Single File'), eff: T2('충성심 상한 +100', 'Loyalty cap +100'), say: [T2('앞사람 뒤통수만 보여', 'All I see is a head'), T2('맨 앞은 누구지?', "Who's in front?"), T2('이 줄 뭐예요?', 'What is this line for?')] },
  { id: 'hop', st: 21, ico: '🐇', name: T2('깡충깡충 뛰어라', 'Everybody Hop'), eff: T2('탁자 사건 보답 +20%', 'Table event rewards +20%'), say: [T2('깡충!', 'Hop!'), T2('이유는 묻지 말랬어', 'We were told not to ask why'), T2('장화가 닳아요', 'My boots are wearing out')] },
  { id: 'happy', st: 25, ico: '😀', name: T2('모두 행복하라', 'Everyone Be Happy'), eff: T2('민심이 쑥쑥 오른다. 세금 -5%', 'Mood climbs fast. Taxes -5%'), say: [T2('행복합니다.', 'I am happy.'), T2('네, 아주 행복합니다.', 'Yes. Very happy.'), T2('하하. 하.', 'Ha ha. Ha.')] },
  { id: 'nogod', st: 30, ico: '🤐', name: T2('나를 칭찬하지 마라', 'Do Not Praise Me'), eff: T2('충성심 상한 +200. 다들 더 칭찬한다', 'Loyalty cap +200. They praise you even more'), say: [T2('최고… 아니, 보통이세요!', 'The best— I mean, average!'), T2('역시 영주님은 겸손하셔', 'Our lord is so humble'), T2('저흰 아무것도 모릅니다', 'We know nothing')] },
];
/* 시대마다 도는 소문 */
const RUMOR = [
  [T2('하늘에 손이 있었어', 'There was a hand in the sky'), T2('저 손은 누구 거지?', 'Whose hand is that?')],
  [T2('영주님은 왜 얼굴이 안 보이지?', "Why do we never see the lord's face?"), T2('영주님 성은 어디 있어?', "Where is the lord's castle?")],
  [T2('비를 직접 내리는 영주가 어딨어', 'What kind of lord makes rain?'), T2('손이 우리 집보다 커', 'That hand is bigger than my house')],
  [T2('영주님은… 손만 있으신가?', 'Is the lord… just a hand?'), T2('해도 영주님이 미신대', 'They say the lord pushes the sun')],
  [T2('쉿, 다 듣고 계셔', 'Shh, the lord hears all'), T2('옆 마을 영주는 비 못 내린대', "The next village's lord can't make rain")],
  [T2('영주님은 안 늙으시네', 'The lord never ages'), T2('그냥 영주님이라 치자', "Let's just say 'lord'")],
  [T2('천문대에서 눈을 봤대. 아주 큰 눈', 'The observatory saw an eye. A huge one'), T2('모른 척해 드리는 게 예의야', "It's polite to pretend")],
  [T2('우린 다 알지만 말 안 하기로 했어', 'We all know. We agreed not to say'), T2('영주님도 우리가 아는 거 아실까?', 'Does the lord know we know?')],
  [T2('여기 탁자 위인 거, 다들 알지?', 'We all know this is a table, right?'), T2('영주님도 어딘가의 탁자 위에 살까?', 'Does our lord live on a table, too?')],
];

/* 단계 목표. ['n',종류,개수] ['lv',종류,레벨] ['hl',채,레벨] ['fl',개,레벨] ['pop',명] ['relic',가짓수]
   ['tax'|'req'|'evt'|'card'|'party'|'call'|'law'|'sun'|'clay',횟수] 는 그 단계에 들어온 뒤로 센다 */
const GOALS = [null,
  [['call', 1], ['n', 'house', 1], ['tax', 3]],
  [['n', 'field', 1], ['hl', 1, 2], ['tax', 8]],
  [['n', 'house', 3], ['req', 1]],
  [['n', 'altar', 1], ['law', 1], ['hl', 2, 4]],
  [['n', 'shrine', 1], ['pop', 6], ['req', 2]],
  [['n', 'totem', 1], ['sun', 1], ['hl', 3, 5]],
  [['n', 'well', 1], ['hl', 3, 7], ['evt', 1]],
  [['n', 'rack', 1], ['fl', 2, 6], ['req', 3]],
  [['n', 'ranch', 1], ['card', 1], ['hl', 4, 8]],
  [['n', 'granary', 1], ['hl', 4, 9], ['req', 4]],
  [['n', 'kiln', 1], ['clay', 1], ['fl', 2, 9]],
  [['n', 'bakery', 1], ['pop', 16], ['evt', 2]],
  [['n', 'exp1', 1], ['hl', 5, 12], ['req', 5]],
  [['n', 'windmill', 1], ['fl', 3, 12], ['relic', 2]],
  [['n', 'market', 1], ['hl', 7, 14], ['card', 3]],
  [['n', 'smithy', 1], ['lv', 'bakery', 4], ['req', 8]],
  [['n', 'bell', 1], ['hl', 8, 16], ['evt', 4]],
  [['n', 'inn', 1], ['lv', 'windmill', 4], ['party', 1]],
  [['n', 'exp2', 1], ['hl', 8, 18], ['req', 10]],
  [['n', 'school', 1], ['lv', 'market', 5], ['relic', 6]],
  [['n', 'statue', 1], ['hl', 9, 20], ['pop', 42]],
  [['n', 'observ', 1], ['lv', 'smithy', 6], ['card', 5]],
  [['n', 'fountain', 1], ['hl', 10, 22], ['req', 12]],
  [['n', 'ferris', 1], ['fl', 6, 22], ['evt', 5]],
  [['n', 'exp3', 1], ['hl', 12, 24], ['relic', 11]],
  [['n', 'castle', 1], ['lv', 'inn', 8], ['req', 14]],
  [['n', 'balloon', 1], ['hl', 12, 26], ['card', 6]],
  [['n', 'train', 1], ['lv', 'school', 8], ['evt', 6]],
  [['n', 'light', 1], ['hl', 12, 28], ['pop', 60]],
  [['n', 'band', 1], ['lv', 'ferris', 6], ['req', 16]],
  [['n', 'wing', 1], ['hl', 12, 30], ['relic', 16]],
  [['n', 'rocket', 1], ['lv', 'castle', 6], ['evt', 7]],
  [['n', 'stairs', 1], ['lv', 'altar', 28], ['card', 6]],
  [['n', 'mini', 1], ['hl', 12, 34], ['req', 18]],
  null];

/* 단계마다 새로 열리는 것 (건물은 BLD.at, 명령은 TOOLS.at 에서 자동으로 뽑고, 여기엔 나머지만) */
const NEWS = {
  3: ['🙋', T2('소원', 'Wishes'), T2('사람들이 영주님께 소원을 말한다', 'Villagers tell you their wishes')],
  7: ['🍪', T2('탁자 사건', 'Table events'), T2('가끔 탁자 위로 뭔가 떨어진다', 'Now and then something lands on the table')],
  9: ['📜', T2('청 들어주기', 'Petitions'), T2('허가하거나 거절한다. 결과는 책임 안 진다', 'Grant or deny. No one is responsible for what follows')],
  8: ['👨‍⚖️', T2('재판', 'Trials'), T2('범인을 집어 올리면 판결 끝', 'Pick up the culprit. Case closed')],
  10: ['🪙', T2('구르는 동전', 'Rolling coin'), T2('탁자 사건이 늘었다', 'A new table event')],
  12: ['🐈', T2('고양이', 'The cat'), T2('…왔다', '…is here')],
  13: ['🌗', T2('밤낮 소원', 'Day and night wishes'), T2('낮을 밤으로, 밤을 낮으로 바꿔 달란다', 'They want day for night, or night for day')],
  14: ['🎲', T2('주사위', 'The die'), T2('탁자 사건이 늘었다', 'A new table event')],
  15: ['🐜', T2('개미 떼', 'Ants'), T2('탁자 사건이 늘었다', 'A new table event')],
  17: ['✈️', T2('종이비행기', 'Paper plane'), T2('어디선가 편지가 날아온다', 'Letters arrive from somewhere')],
  18: ['😴', T2('게으름뱅이', 'The lazybones'), T2('옆에 번개라도 쳐야 일어난다', 'Only lightning gets them up')],
  19: ['🪰', T2('파리', 'The fly'), T2('쫓아도 온다', 'It always comes back')],
  21: ['☕', T2('쏟아진 커피', 'Spilled coffee'), T2('닦는 사람은 정해져 있다', 'Guess who has to wipe it')],
  22: ['🌠', T2('별똥별', 'Shooting stars'), T2('밤에 떨어진다', 'They fall at night')],
  23: ['🎯', T2('과녁 소원', 'Bullseye'), T2('사람을 던져 과녁에 맞힌다. 본인이 원했다', 'Throw them at a target. They asked for it')],
  24: ['🌫️', T2('먼지 덩어리', 'Dust bunnies'), T2('탁자를 언제 닦았더라', 'When was this table last wiped?')],
};

/* ───────── 계절: 실제 하루마다 바뀐다 ───────── */
const SEASONS = [
  { id: 'spring', ico: '🌸', name: T2('봄', 'Spring'), eff: T2('밭 세금 +50%', 'Field taxes +50%'), k: 'field', m: 1.5 },
  { id: 'summer', ico: '🌻', name: T2('여름', 'Summer'), eff: T2('가게 세금 +20%', 'Shop taxes +20%'), k: 'shop', m: 1.2 },
  { id: 'autumn', ico: '🍁', name: T2('가을', 'Autumn'), eff: T2('모든 세금 +12%', 'All taxes +12%'), k: 'all', m: 1.12 },
  { id: 'winter', ico: '⛄', name: T2('겨울', 'Winter'), eff: T2('집 세금 +35%', 'House taxes +35%'), k: 'house', m: 1.35 },
];

/* ───────── 잡동사니 (탁자 위에 진짜로 놓인다) ───────── */
const RSETS = {
  desk: { name: T2('문방구', 'Stationery'), eff: T2('소원 보답 +30%', 'Wish rewards +30%') },
  snack: { name: T2('간식', 'Snacks'), eff: T2('민심 +10', 'Mood +10') },
  pocket: { name: T2('주머니 속', 'Pocket lint'), eff: T2('세금 걷을 때 대박이 두 배로 잘 터진다', 'Jackpots happen twice as often') },
  toy: { name: T2('장난감', 'Toys'), eff: T2('탁자 사건 보답 +30%', 'Table event rewards +30%') },
};
const RELICS = [
  ['eraser', 'desk', '🧽', T2('지우개', 'Eraser'), T2('모서리가 아직 살아 있다. 귀하다.', 'The corners are still sharp. Precious.')],
  ['clip', 'desk', '📎', T2('클립', 'Paper Clip'), T2('사람들은 이걸 용의 갈비뼈라고 부른다.', 'The villagers call it a dragon rib.')],
  ['pin', 'desk', '📌', T2('압정', 'Pushpin'), T2('밟은 사람이 한 명 있다. 아직도 얘기한다.', 'One man stepped on it. He still talks about it.')],
  ['tape', 'desk', '🩹', T2('테이프', 'Tape'), T2('끝을 찾은 사람이 없다.', 'No one has ever found the end.')],
  ['ruler', 'desk', '📏', T2('부러진 자', 'Broken Ruler'), T2('7센티까지만 믿을 수 있다.', 'Trustworthy up to 7 cm.')],
  ['sharp', 'desk', '✏️', T2('연필깎이', 'Pencil Sharpener'), T2('동굴인 줄 알고 들어간 사람이 있다.', 'Someone walked in thinking it was a cave.')],
  ['candy', 'snack', '🍬', T2('먼지 묻은 사탕', 'Dusty Candy'), T2('3초는 한참 전에 지났다.', 'The three-second rule expired long ago.')],
  ['almond', 'snack', '🌰', T2('아몬드', 'Almond'), T2('한 톨로 온 마을이 겨울을 났다.', 'One of these fed the village all winter.')],
  ['choco', 'snack', '🍫', T2('초콜릿 한 칸', 'A Square of Chocolate'), T2('여름이 오기 전에 결정해야 한다.', 'A decision must be made before summer.')],
  ['gum', 'snack', '🫧', T2('풍선껌', 'Bubble Gum'), T2('탁자 밑에도 하나 있다.', 'There is another one under the table.')],
  ['macaron', 'snack', '🧁', T2('마카롱', 'Macaron'), T2('너무 비싸서 아무도 안 먹었다.', 'Too expensive for anyone to eat.')],
  ['chip', 'snack', '🥔', T2('감자칩', 'Potato Chip'), T2('아이들이 썰매로 쓴다.', 'The kids use it as a sled.')],
  ['button', 'pocket', '🔘', T2('단추', 'Button'), T2('어느 옷 것인지는 영영 모른다.', 'No one will ever know which shirt.')],
  ['key', 'pocket', '🔑', T2('모르는 열쇠', 'Mystery Key'), T2('버리면 꼭 필요해진다.', 'The moment you toss it, you will need it.')],
  ['won', 'pocket', '🪙', T2('백 원', 'Lost Coin'), T2('소파 밑에서 삼 년을 살았다.', 'It lived under the sofa for three years.')],
  ['cell', 'pocket', '🔋', T2('다 쓴 건전지', 'Dead Battery'), T2('새것이랑 섞여서 이제 모른다.', 'Got mixed up with the new ones.')],
  ['tie', 'pocket', '➰', T2('머리끈', 'Hair Tie'), T2('백 개를 사도 하나만 남는다.', 'Buy a hundred, keep one.')],
  ['cap', 'pocket', '🍾', T2('병뚜껑', 'Bottle Cap'), T2('"한 병 더"였는데 아무도 못 봤다.', 'It said "one free". No one noticed.')],
  ['brick', 'toy', '🧱', T2('장난감 블록', 'Toy Brick'), T2('밤에 밟으면 이름을 부르게 된다.', 'Step on it at night and you will say its name.')],
  ['duck', 'toy', '🦆', T2('고무 오리', 'Rubber Duck'), T2('고민을 말하면 끝까지 들어 준다.', 'Listens to your problems to the very end.')],
  ['pawn', 'toy', '♟️', T2('체스 졸', 'Chess Pawn'), T2('한 칸씩 가다 보니 여기까지 왔다.', 'One square at a time, all the way here.')],
  ['domino', 'toy', '🁫', T2('도미노 한 개', 'Single Domino'), T2('혼자라서 넘어질 일이 없다.', 'Alone, so it never falls.')],
  ['marble', 'toy', '🔮', T2('유리구슬', 'Marble'), T2('들여다보면 거꾸로 된 영주님이 보인다.', 'Look inside to see an upside-down lord.')],
  ['robot', 'toy', '🤖', T2('태엽 로봇', 'Wind-up Robot'), T2('감아 주면 세 걸음 걷고 퇴근한다.', 'Wind it up: three steps, then it clocks out.')],
].map(a => ({ id: a[0], set: a[1], ico: a[2], name: a[3], desc: a[4] }));
const RELIC = Object.fromEntries(RELICS.map(r => [r.id, r]));

/* ───────── 영주님께 올리는 청: 허가 / 거절 ─────────
   st: 나오는 단계, a: 허가했을 때, b: 거절했을 때 [결과 문구, 효과]
   효과: c 세금(분어치) · m 민심 · l 충성심 · b 세금 배율 [배, 분] · r 잡동사니 확률 · x 공사 단축(분) · ev 사건 */
const CARDS = [
  { id: 'potato', st: 9, q: T2('{n}{n:이/가} 세금을 고구마로 내도 되냐고 묻습니다.', '{n} asks if taxes can be paid in sweet potatoes.'), a: [T2('고구마가 산처럼 쌓였다. 따뜻하다.', 'A mountain of sweet potatoes. Warm ones.'), { m: 8, c: 1 }], b: [T2('투덜대며 동전을 냈다.', 'Coins were paid, with grumbling.'), { c: 4, m: -4 }] },
  { id: 'nap', st: 9, q: T2('점심 먹고 다 같이 낮잠을 자도 될까요?', 'May everyone nap together after lunch?'), a: [T2('온 마을이 코를 골았다. 일어나니 힘이 난다.', 'The whole village snored, then worked twice as hard.'), { m: 7, b: [1.4, 5] }], b: [T2('눈 뜨고 자는 법을 배웠다.', 'They learned to sleep with their eyes open.'), { c: 3, m: -3 }] },
  { id: 'sheepname', st: 9, q: T2('양 이름을 "영주님"으로 지어도 될까요?', 'May we name a sheep "Your Lordship"?'), a: [T2('영주님이 풀을 뜯는다. 영주님이 메에 하고 운다.', 'Your Lordship eats grass. Your Lordship says baa.'), { m: 9 }], b: [T2('양은 그냥 "나리"라 불린다.', 'The sheep is now simply called "Sir".'), { l: 60 }] },
  { id: 'dig', st: 9, q: T2('{n}{n:이/가} 땅을 계속 파 보고 싶답니다. 이유는 없답니다.', '{n} wants to keep digging. There is no reason.'), a: [T2('파다 보니 탁자가 나왔다. 뭔가도 나왔다.', 'They hit the table. And something else.'), { r: .7, c: 1 }], b: [T2('판 데를 도로 메웠다.', 'The hole was filled back in.'), { c: 2 }] },
  { id: 'tuesday', st: 9, q: T2('월요일을 없애 달라는 청이 들어왔습니다.', 'There is a petition to abolish Mondays.'), a: [T2('이제 화요일이 미움받는다.', 'Now everyone hates Tuesdays.'), { m: 10, c: -1 }], b: [T2('월요일은 살아남았다.', 'Monday survives.'), { c: 3, m: -3 }] },
  { id: 'song', st: 10, q: T2('{n}{n:이/가} 하루 종일 같은 노래를 부릅니다. 말릴까요?', '{n} sings the same song all day. Shall we stop it?'), a: [T2('조용해졌다. 이제 다들 속으로 부른다.', 'Silence. Now everyone sings it in their head.'), { c: 3, m: -2 }], b: [T2('마을 노래가 되었다.', 'It became the village anthem.'), { m: 8 }] },
  { id: 'edge', st: 10, q: T2('탁자 끝에 "위험" 표지판을 세울까요?', 'Shall we put a "Danger" sign at the table edge?'), a: [T2('표지판을 보러 사람들이 탁자 끝에 몰렸다.', 'Crowds gathered at the edge to see the sign.'), { m: 4, x: 3 }], b: [T2('다들 이미 알고 있었다.', 'Everyone already knew.'), { c: 2 }] },
  { id: 'hat', st: 10, q: T2('모두 똑같은 모자를 쓰자는 의견이 있습니다.', 'Some propose that everyone wear the same hat.'), a: [T2('집에 갈 때 모자가 다 바뀌었다.', 'Everyone went home with the wrong hat.'), { m: 5, l: 40 }], b: [T2('몇 명은 이미 샀다.', 'A few had already bought theirs.'), { c: 3, m: -2 }] },
  { id: 'catgod', st: 13, q: T2('고양이를 영주로 모시자는 사람들이 생겼습니다.', 'Some villagers want the cat to be their lord.'), a: [T2('고양이는 관심이 없다. 하지만 왔다.', 'The cat does not care. But it came.'), { m: 6, ev: 'cat' }], b: [T2('영주님은 하나면 충분하다.', 'One lord is enough.'), { l: 90 }] },
  { id: 'meeting', st: 13, q: T2('회의를 줄이기 위한 회의를 열어도 될까요?', 'May we hold a meeting about having fewer meetings?'), a: [T2('다음 회의 날짜를 정했다.', 'They set a date for the next meeting.'), { m: -4, c: 5 }], b: [T2('이미 했다고 치기로 했다.', 'They agreed to say it already happened.'), { m: 6, b: [1.3, 5] }] },
  { id: 'table', st: 14, q: T2('아이들이 "우리는 탁자 위에 산다"는 소문을 냅니다. 막을까요?', 'The children say we live on a table. Shall we stop the rumor?'), a: [T2('아이들은 이제 귓속말로 한다.', 'Now the children whisper it.'), { c: 4, m: -5 }], b: [T2('어른들은 웃었다. 조금 오래 생각했다.', 'The adults laughed. Then thought about it a bit too long.'), { m: 7 }] },
  { id: 'bread', st: 13, q: T2('{n}{n:이/가} 만든 빵이 돌보다 단단합니다. 벽돌로 써도 될까요?', "{n}'s bread is harder than stone. May we build with it?"), a: [T2('공사가 빨라졌다. 비 오는 날이 걱정이다.', 'Construction sped up. Rainy days are a concern.'), { x: 8 }], b: [T2('무기로 등록되었다.', 'It was registered as a weapon.'), { m: 4, c: 2 }] },
  { id: 'coffee', st: 14, q: T2('검은 호수의 물을 한 모금 마셔 보고 싶답니다.', 'Someone wants a sip from the Black Lake.'), a: [T2('사흘째 안 자고 일하고 있다.', 'They have been working for three days without sleep.'), { b: [1.8, 5], m: -2 }], b: [T2('냄새만 맡았다. 그래도 못 잤다.', 'They only smelled it. Still could not sleep.'), { m: 3 }] },
  { id: 'thief', st: 14, q: T2('도둑이 자수하러 왔는데 문이 잠겨 있었답니다.', 'A thief came to surrender but the door was locked.'), a: [T2('도둑이 자물쇠를 열고 들어와 자수했다.', 'The thief picked the lock and surrendered.'), { c: 5, m: 2 }], b: [T2('내일 다시 온다고 했다.', 'They promised to come back tomorrow.'), { m: 4, r: .3 }] },
  { id: 'wind', st: 15, q: T2('풍차를 반대로 돌리면 시간이 거꾸로 갈까요?', 'If the windmill turns backward, will time reverse?'), a: [T2('어지럽기만 했다. 밥은 두 번 먹었다.', 'Only dizziness. But lunch happened twice.'), { m: 6, c: 2 }], b: [T2('아무도 확인하지 못했다.', 'No one will ever know.'), { c: 3 }] },
  { id: 'loan', st: 15, q: T2('{n}{n:이/가} 큰돈을 빌려 달랍니다. "무조건 됩니다"라고 합니다.', '{n} wants a big loan. "It cannot fail," they say.'), a: [T2('됐다. 진짜로 됐다. 본인이 제일 놀랐다.', 'It worked. No one is more surprised than {n}.'), { b: [1.6, 8], c: -3 }], b: [T2('다른 사람에게 "무조건"이라고 말하러 갔다.', 'Off to tell someone else it cannot fail.'), { c: 2 }] },
  { id: 'statue', st: 16, q: T2('영주님 얼굴을 본 사람이 없어서 동상 얼굴을 못 정했습니다. 잘생기게 할까요?', 'No one has seen your face. Shall we make the statue handsome?'), a: [T2('너무 잘생겨서 아무도 영주님인 줄 모른다.', 'So handsome that no one recognizes it.'), { l: 150 }], b: [T2('솔직하게 만들었다. 다들 고개를 끄덕였다.', 'They made it honest. Everyone nodded.'), { m: 9 }] },
  { id: 'queue', st: 16, q: T2('빵집 줄이 너무 길어서 줄 서는 사람을 위한 빵집을 짓잡니다.', 'The bakery line is so long they want a bakery for the line.'), a: [T2('그 빵집에도 줄이 생겼다.', 'That bakery now has a line too.'), { c: 7 }], b: [T2('줄에서 사랑이 싹텄다.', 'Love bloomed in the line.'), { m: 8 }] },
  { id: 'pyjama', st: 17, q: T2('파자마를 입고 일해도 되냐는 질문이 많습니다.', 'Many are asking whether pajamas are acceptable at work.'), a: [T2('그대로 잠들었다. 그래도 즐거웠다.', 'They fell asleep on the job. Happily.'), { m: 9, c: 1 }], b: [T2('겉옷 안에 입고 왔다.', 'They wore them underneath.'), { c: 5 }] },
  { id: 'duel', st: 17, q: T2('{n}{n:이/가} 양과 결투를 신청했습니다.', '{n} has challenged a sheep to a duel.'), a: [T2('양이 이겼다.', 'The sheep won.'), { m: 10 }], b: [T2('양이 실망했다.', 'The sheep was disappointed.'), { l: 80 }] },
  { id: 'lost', st: 18, q: T2('잃어버린 양말 한 짝을 온 마을이 찾아도 될까요?', 'May the whole village search for one lost sock?'), a: [T2('양말은 못 찾고 다른 걸 찾았다.', 'No sock. But they found something else.'), { r: 1, c: -1 }], b: [T2('남은 한 짝은 모자가 되었다.', 'The other sock became a hat.'), { c: 4 }] },
  { id: 'holiday', st: 18, q: T2('"아무것도 안 하는 날"을 만들자는데 준비가 바쁘답니다.', 'They want a "Do Nothing Day". Preparations are hectic.'), a: [T2('아주 바쁘게 아무것도 안 했다.', 'They did nothing, very busily.'), { m: 14, c: -2 }], b: [T2('그럼 평소대로 하기로 했다.', 'Business as usual, then.'), { b: [1.3, 10], m: -4 }] },
  { id: 'ghost', st: 19, q: T2('빈집에서 밤마다 세금 계산하는 소리가 들린답니다.', 'At night, someone is heard calculating taxes in an empty house.'), a: [T2('유령이 장부를 맞춰 놓고 갔다.', 'The ghost balanced the books and left.'), { c: 9 }], b: [T2('유령도 퇴근을 했다.', 'Even the ghost clocked out.'), { m: 6 }] },
  { id: 'face', st: 22, q: T2('천문대에서 하늘에 떠 있는 아주 큰 얼굴을 봤답니다. 기록할까요?', 'The observatory saw a very large face in the sky. Record it?'), a: [T2('"가끔 웃는다"라고 적었다.', 'They wrote: "It smiles sometimes."'), { m: 9, l: 100 }], b: [T2('구름이었던 걸로 했다.', 'They agreed it was a cloud.'), { c: 7 }] },
  { id: 'five', st: 20, q: T2('영주님이 "5분만"이라고 하신 게 며칠째인지 세는 모임이 있습니다.', 'There is a club that counts how long your "just 5 minutes" has been.'), a: [T2('회원이 마을 전체가 되었다.', 'The whole village joined.'), { m: 10 }], b: [T2('몰래 세고 있다.', 'They are counting in secret.'), { c: 6, r: .3 }] },
  { id: 'ferrisq', st: 25, q: T2('관람차에서 안 내려오는 사람이 있습니다. 나흘째입니다.', 'Someone will not get off the Ferris wheel. It has been four days.'), a: [T2('주소를 관람차로 옮겨 주었다.', 'Their address is now the Ferris wheel.'), { m: 8, c: 3 }], b: [T2('내려와서 세 발짝 걷고 다시 줄을 섰다.', 'They got off, took three steps, and got back in line.'), { c: 7 }] },
  { id: 'castleq', st: 27, q: T2('성이 너무 커서 안에서 길을 잃은 사람이 살림을 차렸습니다.', 'Someone got lost in the castle and has settled down there.'), a: [T2('성안에 작은 마을이 생겼다.', 'A small village formed inside the castle.'), { m: 9, c: 4 }], b: [T2('나오는 길을 아는 사람이 없다.', 'No one knows the way out.'), { c: 8, m: -4 }] },
  { id: 'trainq', st: 29, q: T2('기차가 같은 데를 계속 돕니다. 승객들이 눈치챘습니다.', 'The train goes in circles. The passengers have noticed.'), a: [T2('"경치 보는 기차"라고 이름을 바꿨다.', 'It was renamed "the Scenic Line".'), { c: 10, m: 4 }], b: [T2('방향을 반대로 바꿔 드렸다.', 'So they reversed the direction.'), { m: 10 }] },
  { id: 'where', st: 6, q: T2('{n}{n:이/가} 영주님은 어디에 사시냐고 묻습니다. 하늘을 가리킬까요?', '{n} asks where you live. Shall we point at the sky?'), a: [T2('그날부터 모두 하늘에 대고 인사한다.', 'From that day, everyone greets the sky.'), { l: 80, m: 3 }], b: [T2('"아주 가까이"라고만 했다. 다들 뒤를 돌아봤다.', '"Very close," we said. Everyone looked behind them.'), { c: 3 }] },
  { id: 'sunlate', st: 7, q: T2('해가 너무 일찍 뜬답니다. 5분만 늦춰 달랍니다.', 'The sun rises too early. They ask for five more minutes.'), a: [T2('온 세상이 5분 늦게 시작했다.', 'The whole world started five minutes late.'), { m: 9 }], b: [T2('해는 제시간에 떴다. 아무도 영주님께 따지지 못했다.', 'The sun was on time. No one dared complain to you.'), { l: 60, c: 2 }] },
  { id: 'shadow', st: 11, q: T2('가끔 온 마을에 손 모양 그늘이 집니다. 피할까요?', 'Sometimes a hand-shaped shadow covers the village. Shall we hide?'), a: [T2('다들 숨었다. 엉덩이는 다 보였다.', 'Everyone hid. All the bottoms were visible.'), { c: 4, m: -2 }], b: [T2('그늘에서 도시락을 먹었다. 시원했다.', 'They had lunch in the shade. It was nice.'), { m: 9 }] },
  { id: 'gravity', st: 19, q: T2('왜 물건은 아래로 떨어지느냐고 묻습니다. 영주님이 정하신 겁니까?', 'They ask why things fall down. Was that your decision?'), a: [T2('다들 고마워했다. 위로 떨어지면 큰일이니까.', 'They thanked you. Falling up would be terrible.'), { l: 120, m: 5 }], b: [T2('그럼 누가 정했냐며 회의가 열렸다.', 'A meeting was held about who did, then.'), { c: 8, m: -3 }] },
  { id: 'isgod', st: 31, q: T2('{n}{n:이/가} 조심스럽게 묻습니다. 영주님은 사실… 손만 있으십니까?', '{n} asks, very carefully: my lord, are you actually… just a hand?'), a: [T2('"역시." 다들 고개를 끄덕이고 하던 일을 했다.', '"Knew it." Everyone nodded and went back to work.'), { l: 300, m: 10 }], b: [T2('"네, 영주님." 아무도 안 믿는 눈치다.', '"Yes, my lord." No one seems convinced.'), { c: 10, m: 4 }] },
  { id: 'small', st: 30, q: T2('아이들이 아주 작은 탁자를 만들고 싶답니다. 어디에 쓰려는지 말을 안 합니다.', 'The children want to build a very small table. They will not say why.'), a: [T2('나무를 조금 주었다. 며칠째 불이 꺼지지 않는다.', 'They got some wood. The light has been on for days.'), { m: 12, x: 15 }], b: [T2('이미 만들기 시작했다.', 'They had already started.'), { m: 4, r: .5 }] },
  { id: 'hello', st: 31, q: T2('사람들이 하늘을 보고 다 같이 손을 흔들고 싶답니다.', 'Everyone wants to wave at the sky together.'), a: [T2('흔들었다. 누군가 보고 있는 것 같았다.', 'They waved. It felt like someone was watching.'), { m: 15, l: 200 }], b: [T2('몰래 흔들었다.', 'They waved in secret.'), { m: 8 }] },
];

/* 종이비행기 편지 */
const LETTERS = [
  T2('"거기도 탁자인가요? 여기는 책장입니다."', '"Is that a table? We live on a bookshelf."'),
  T2('"답장은 안 하셔도 됩니다. 비행기를 못 접으실까 봐."', '"No need to reply. We know folding planes is hard."'),
  T2('"우리 영주님은 화분에 물 주는 걸 자꾸 잊습니다."', '"Our lord keeps forgetting to water the plant."'),
  T2('"이 편지를 받으면 일곱 명에게… 아니다, 됐어요."', '"Forward this to seven people or… never mind."'),
  T2('"어제 먼지떨이가 지나갔습니다. 조심하세요."', '"The duster passed by yesterday. Be careful."'),
  T2('"창틀 마을은 해가 너무 잘 들어서 힘듭니다."', '"Life on the windowsill is hard. Too much sun."'),
  T2('"냉장고 위에 사는 친척에게 안부 전해 주세요."', '"Say hi to our cousins on top of the fridge."'),
  T2('"5분만 있다가 다시 쓰겠습니다."', '"Will write again in 5 minutes."'),
];

/* 자리를 비운 동안 있었던 일 */
const AWAY = [
  T2('{n}{n:이/가} 영주님을 기다리다 잠들었다.', '{n} fell asleep waiting for you.'),
  T2('양 한 마리가 집을 나갔다가 저녁때 들어왔다.', 'A sheep ran away and came back for dinner.'),
  T2('{n}{n:이/가} 커피잔까지 걸어갔다가 무서워서 돌아왔다.', '{n} walked to the coffee mug, got scared, and came back.'),
  T2('아이들이 영주님 흉내를 냈다. 꽤 비슷했다.', 'The children did impressions of you. Quite accurate.'),
  T2('{n}{n:과/와} {m}{m:이/가} 싸웠다가 이유를 잊어서 화해했다.', '{n} and {m} fought, forgot why, and made up.'),
  T2('탁자 저편에서 아주 큰 발소리가 들렸다.', 'Enormous footsteps were heard beyond the table.'),
  T2('{n}{n:이/가} 하늘에 대고 "계세요?" 하고 물었다.', '{n} looked up and asked, "Anyone there?"'),
  T2('아무 일도 없었다. 그게 제일 좋았다.', 'Nothing happened. It was the best part.'),
  T2('비가 올 것 같다고 했는데 안 왔다. {n}{n:이/가} 삐졌다.', '{n} predicted rain. It did not rain. {n} is sulking.'),
  T2('고양이가 지나갔다. 다들 집 안에 있는 척했다.', 'The cat walked by. Everyone pretended not to be home.'),
];
if (typeof module !== 'undefined') module.exports = { MAX_ST, BLD, KINDS, GOALS, TM, Q, PR, lvCap, costOf, newLv, incBase, houseTier, HOUSES, LAWS, SEASONS, RELICS, CARDS, eraName };
