/* 탁자위의 마을 — 길잡이: 이장이 '왜 필요한지' 말하고, 지금 할 일 하나만 보여 준다
   원칙: 1) 한 번에 하나 2) 명령("눌러 보세요")보다 사정이 먼저 3) 못 하는 까닭도 알려 준다 (돈·공사·기다림)
         4) 먼저 말 걸지 않는다: 처음 몇 단계만, 둘러볼 틈을 준 뒤 한 번. 그 뒤로는 왼쪽 할 일을 눌러야 나온다 */
'use strict';

/* ───────── 이장이 하는 말 ───────── */
const ASK = { // 건물마다: 왜 필요한가
  house: [T2('밤이 너무 춥습니다. 들어가 잘 집 한 채만 허락해 주십시오.', 'The nights are freezing. Please, allow us one house to sleep in.'), T2('식구가 늘어 발 뻗을 데가 없습니다. 집을 더 짓게 해 주십시오.', 'More of us now, and no room to stretch our legs. Let us build another house.')],
  field: [T2('사흘째 풀만 뜯었습니다. 밭을 일구게 해 주십시오.', 'We have eaten grass for three days. Please, let us farm.'), T2('입이 늘었습니다. 밭이 하나 더 있어야겠습니다.', 'More mouths to feed. We need another field.')],
  altar: T2('영주님께 뭐라도 드리고 싶은데, 올려놓을 데가 없습니다.', 'We want to give you something, but have nowhere to put it.'),
  shrine: T2('여기가 누구 땅인지 멀리서도 보여야 합니다. 깃발을 세우겠습니다.', 'Everyone should see whose land this is. Let us raise a banner.'),
  totem: T2('밤마다 숲에서 누가 쳐다봅니다. 더 무섭게 생긴 걸 세우겠습니다.', 'Something stares from the woods at night. Let us put up something scarier.'),
  well: T2('물 뜨러 호수까지 갔다 오면 하루가 다 갑니다.', 'Fetching water from the lake takes all day.'),
  rack: T2('생선도 양말도 안 마릅니다. 냄새가 섞이고 있습니다.', 'Neither the fish nor the socks will dry. The smells are mixing.'),
  ranch: T2('양이 자꾸 남의 집에 들어가 잡니다. 울타리가 필요합니다.', 'The sheep keep sleeping in our houses. We need a fence.'),
  granary: T2('영주님이 안 계시면 걷은 세금을 둘 데가 없습니다.', 'When you are away, we have nowhere to keep your taxes.'),
  kiln: T2('국을 손으로 떠먹고 있습니다. 그릇이 급합니다.', 'We are eating soup with our hands. Bowls, please.'),
  bakery: T2('밀은 있는데 빵을 본 사람이 없습니다.', 'We have wheat, but no one has ever seen bread.'),
  exp1: T2('땅이 좁아졌습니다. 접힌 탁자보를 조금 펼쳐 주십시오.', 'We are running out of land. Please unfold the tablecloth a little.'),
  windmill: T2('밀을 이로 빻고 있습니다. 이가 남아나지 않습니다.', 'We grind wheat with our teeth. We are running out of teeth.'),
  market: T2('옆 탁자 장사꾼이 왔다가 자리가 없어 그냥 갔습니다.', 'A merchant from the next table came and left. There was no place to sell.'),
  smithy: T2('망치가 하나라 돌려 씁니다. 공사가 느린 까닭입니다.', 'We share one hammer. That is why building is slow.'),
  bell: T2('아침에 아무도 못 일어납니다. 저도 못 일어났습니다.', 'No one wakes up in the morning. Neither did I.'),
  inn: T2('나그네가 모닥불 옆에서 나흘째 자고 있습니다.', 'A traveler has been sleeping by the campfire for four days.'),
  exp2: T2('건물끼리 어깨가 부딪칩니다. 땅을 더 주십시오.', 'The buildings are bumping shoulders. More land, please.'),
  school: T2('아이들이 하나, 둘, 많다까지만 셉니다.', 'The children count: one, two, many.'),
  statue: T2('영주님 생김새를 두고 싸움이 났습니다. 동상으로 정리하겠습니다.', 'They are fighting over what you look like. A statue should settle it.'),
  observ: T2('밤하늘에서 누가 내려다본답니다. 자세히 보고 싶습니다.', 'They say someone looks down from the night sky. We want a closer look.'),
  fountain: T2('물이 위로 솟으면 기분이 좋을 것 같습니다. 까닭은 모릅니다.', 'Water going up would feel nice. We do not know why.'),
  ferris: T2('위에서 내려다보면 어떤 기분입니까? 저희도 알고 싶습니다.', 'What is it like to look down from above? We want to know, too.'),
  exp3: T2('이제 탁자 끝이 궁금합니다. 끝까지 펼쳐 주십시오.', 'Now we wonder about the edge. Please unfold it all the way.'),
  castle: T2('영주님 댁이 어디냐고 다들 묻습니다. 성이라도 지어 두겠습니다.', 'Everyone asks where you live. Let us at least build a castle.'),
  balloon: T2('하늘에 한 뼘만 더 가까이 가 보고 싶습니다.', 'We want to get just a little closer to the sky.'),
  train: T2('걸어서 탁자 한 바퀴에 사흘이 걸립니다.', 'Walking around the table takes three days.'),
  light: T2('밤에는 탁자 끝이 안 보입니다. 어제도 한 명이 떨어질 뻔했습니다.', 'We cannot see the edge at night. Someone nearly fell off yesterday.'),
  band: T2('노래하는 사람은 많은데 설 무대가 없습니다.', 'Plenty of singers. No stage.'),
  wing: T2('성에 방이 모자랍니다. 길 잃은 사람이 벌써 셋이나 삽니다.', 'The castle is short on rooms. Three lost people already live there.'),
  rocket: T2('천장이 뭔지 궁금합니다. 찍고만 오겠습니다.', 'What is the ceiling? We will just touch it and come back.'),
  stairs: T2('영주님을 직접 뵙고 싶습니다. 계단부터 놓겠습니다.', 'We want to meet you in person. We will start with stairs.'),
  hotel: T2('영주님, 여기가 탁자 위인 거 압니다. 그래서 말인데요, 다 드신 우유갑 있으십니까?', 'We know this is a table, my lord. So… are you done with that milk carton?'),
  cannery: T2('빈 통조림을 주시면 공장으로 쓰겠습니다. 참치 냄새는 참겠습니다.', 'Give us an empty can and we will make it a factory. We can live with the tuna smell.'),
  road: T2('비가 오면 신발이 땅에 남습니다. 돌길을 깔고 싶습니다.', 'When it rains, our shoes stay in the mud. We want stone roads.'),
  shop: T2('길이 생기니 다들 뭘 팔겠다고 합니다. 가게를 내게 해 주십시오.', 'Now that there are roads, everyone wants to sell something. Let us open shops.'),
  library: T2('영주님 책이 너무 커서 한 장 넘기는 데 넷이 붙습니다. 안에 들어가 읽겠습니다.', 'Your books are so big it takes four of us to turn a page. We would rather read inside one.'),
  cityhall: T2('세금 걷는 사람이 매번 늦습니다. 알람시계를 하나 주십시오.', 'The tax collector is always late. Could we have an alarm clock?'),
  power: T2('밤이 너무 캄캄합니다. 리모컨 건전지 두 개만 빌려 주십시오.', 'Nights are too dark. Please lend us two batteries from the remote.'),
  sunlamp: T2('가게들이 해 지면 문을 닫습니다. 밤에 뜨는 해가 있었으면 합니다.', 'Shops close at sunset. We wish the sun came up at night, too.'),
  park: T2('건물만 있고 앉을 데가 없습니다. 화분 하나만 놓아 주십시오.', 'All buildings, nowhere to sit. Just one flowerpot, please.'),
  disco: T2('관람차는 이제 안 어지럽습니다. 더 도는 것이 필요합니다.', 'The Ferris wheel no longer makes us dizzy. We need something that spins more.'),
  phone: T2('소식을 전하러 집집마다 뛰어다닙니다. 큰 화면이 하나 있었으면 합니다.', 'We run door to door with the news. One big screen would help.'),
  runway: T2('종이비행기가 늘 지나가기만 합니다. 내릴 자리를 만들어 주고 싶습니다.', 'Paper planes only ever fly by. We want to give them a place to land.'),
  spa: T2('손님들이 씻을 데를 묻습니다. 커피잔은 아니라고 말해 두었습니다.', 'Visitors ask where to bathe. We told them not in the coffee mug.'),
  globe: T2('겨울마다 꽃이 집니다. 안에 여름을 넣어 두고 싶습니다.', 'The flowers die every winter. We want to keep summer indoors.'),
  blocks: T2('이사 오겠다는 사람이 줄을 섰습니다. 위로 쌓는 수밖에 없습니다.', 'People are lining up to move in. The only way is up.'),
  calc: T2('세금이 손가락 발가락으로 안 세어집니다. 계산기를 주십시오.', 'We have run out of fingers and toes to count taxes. A calculator, please.'),
  lookout: T2('저 의자에 불이 켜졌습니다! 높은 데서 보고 싶습니다.', 'There are lights on that chair! We want to see from higher up.'),
  lift: T2('탁자 아래에 뭐가 있는지 아무도 모릅니다. 바구니를 내려 보겠습니다.', 'No one knows what is under the table. We will lower a basket.'),
  bridge1: T2('의자 사람들이 매일 손을 흔듭니다. 자를 놓고 건너가 보겠습니다.', 'The chair people wave every day. We will lay a ruler and cross.'),
  bridge2: T2('절반까지 갔더니 저쪽에서도 마중을 나왔습니다. 마저 잇겠습니다.', 'We got halfway, and they came out to meet us. Let us finish it.'),
  mini: T2('저희끼리 만들 게 있습니다. 아직은 비밀입니다.', 'We are making something. It is still a secret.'),
};
// 다 지으면 이장이 하는 말: 부탁한 까닭이 풀렸다는 걸 보여 준다
const THX = {
  house: T2('이제 안 춥습니다!', 'We are warm now!'), field: T2('이제 풀은 그만 먹겠습니다!', 'No more grass!'), altar: T2('일단 고구마부터 올리겠습니다', 'We will start with a sweet potato'), shrine: T2('멀리서도 보입니다!', 'You can see it from afar!'),
  totem: T2('숲이 조용해졌습니다', 'The woods went quiet'), well: T2('하루가 길어졌습니다!', 'Our days are longer now!'), rack: T2('양말이 말랐습니다!', 'The socks are dry!'), ranch: T2('오늘은 양 없이 잡니다', 'No sheep in bed tonight'),
  granary: T2('이제 마음 놓고 다녀오십시오', 'Now you can leave without worry'), kiln: T2('국이 안 샙니다!', 'The soup stays in!'), bakery: T2('이게… 빵?', 'So this is… bread?'), windmill: T2('이가 살았습니다', 'Our teeth are saved'),
  market: T2('장사꾼이 다시 옵니다!', 'The merchant is coming back!'), smithy: T2('망치가 두 개입니다!', 'We have two hammers!'), bell: T2('일어났습니다!', 'I am awake!'),
};
const thank = b => { const p = chief(); if (p && ofKind(b.kind).filter(o => o.built).length === 1) setTimeout(() => say(p, THX[b.kind] || pick(L.thanks), 3, true), 500); };
const ASK2 = { // 나머지 할 일마다
  tax: [T2('세금을 걷으셔야 다음 것을 짓지요. 낼 준비는 됐습니다.', 'You need taxes to build the next thing. We are ready to pay.')],
  hl: [T2('지붕 사이로 하늘이 보입니다. 집을 손봐 주십시오.', 'We can see the sky through the roof. Please improve our houses.'), T2('벽에 기대면 벽이 넘어집니다. 더 튼튼한 집에 살고 싶습니다.', 'When we lean on the wall, it falls. We want sturdier houses.'), T2('옆집이 더 좋아 보인답니다. 저희 집도 올려 주십시오.', 'The neighbors have a nicer house. Please improve ours, too.')],
  fl: [T2('땅이 딱딱해 호미가 부러졌습니다. 밭을 손봐 주십시오.', 'The soil is so hard the hoe broke. Please improve the fields.')],
  pop: [T2('일은 많고 손은 모자랍니다. 식구가 늘어야겠습니다.', 'So much work, so few hands. We need more people.')],
  req: [T2('말은 못 하고 하늘만 보는 사람이 있습니다. 소원이 있나 봅니다.', 'Some just stare at the sky, too shy to speak. They must have a wish.')],
  evt: [T2('하늘에서 자꾸 뭐가 떨어집니다. 치워 주실 분은 영주님뿐입니다.', 'Things keep falling from the sky. Only you can clear them.')],
  card: [T2('여쭐 일이 쌓였습니다. 된다, 안 된다만 말씀해 주십시오.', 'We have questions piling up. A yes or no will do.')],
  relic: [T2('탁자 가장자리가 허전합니다. 잡동사니라도 놓였으면 합니다.', 'The table edge looks empty. Even junk would help.')],
  law: [T2('저희는 시키는 건 잘합니다. 법을 하나 정해 주십시오.', 'We are good at doing as told. Please give us a law.')],
  sun: [T2('해가 저절로 움직이는 줄 아는 사람이 있습니다. 보여 주시지요.', 'Some think the sun moves by itself. Please show them.')],
  clay: [T2('일손이 모자라면… 빚으시면 된다고 들었습니다.', 'If we are short on hands… I heard you can mold some.')],
  blow: [T2('탁자에 자꾸 뭐가 올라옵니다. 후 불어 주시면 다 날아갈 텐데요.', 'Things keep climbing onto the table. One puff from you would clear them all.')],
  stamp: [T2('서류가 산더미입니다. 도장 좀 쿵 찍어 주십시오.', 'The paperwork is piling up. Please give it a good stamp.')],
  trip: [T2('비행기가 이웃 마을에 다녀오는 중입니다. 저희끼리 다녀오니 염려 마십시오.', 'The plane is off to the neighbors. It flies by itself, no need to worry.')],
  party: [T2('다들 일만 했습니다. 하루만 놀게 해 주십시오.', 'All work so far. Please give us one day to play.')],
};
const ASKUP = [T2('말씀하신 것을 다 했습니다. 다음으로 넘어가도 되겠습니까?', 'All done as you said. May we move on?'), T2('영주님, 다 됐습니다! 온 마을에 알려 주십시오.', 'My lord, it is done! Please tell the whole village.')];
/* 소원마다: 어떻게 들어주나 (소원을 누르면 도구는 저절로 골라진다) */
const QHOW = {
  sheep: T2('🐑 양을 잡아 끌어서 주인 옆에 놓으세요.', '🐑 Drag the sheep over to its owner.'),
  fly: T2('🪽 사람을 잡고 휙 밀듯이 놓으면 날아가요.', '🪽 Grab them and let go with a flick.'),
  rain: T2('🌧️ 밭 위를 꾹 누르고 있으면 비가 내려요.', '🌧️ Press and hold over the field to make it rain.'),
  ride: T2('🧳 잡아서 깃발까지 끌어다 놓으세요.', '🧳 Drag them to the flag.'),
  trees: T2('🌱 풀밭을 문지르면 나무가 심어져요.', '🌱 Rub the grass to plant trees.'),
  hide: T2('🙈 나무 뒤를 잘 보세요. 가끔 킥킥 웃어요. 찾으면 집어 올리세요.', '🙈 Look behind the trees for giggles. Pick them up when you find them.'),
  love: T2('💘 잡아서 좋아하는 사람 옆에 내려놓으세요.', '💘 Set them down next to their crush.'),
  rock: T2('🪨 바위를 톡톡 여러 번 두드리세요.', '🪨 Tap the boulder again and again.'),
  judge: T2('👨‍⚖️ 셋 중 말이 이상한 사람을 집어 올리세요.', '👨‍⚖️ Listen, then pick up the one who slips.'),
  thief: T2('🥷 달아나는 도둑을 집어 올리세요.', '🥷 Pick up the running thief.'),
  bless: T2('✨ 아픈 사람을 누르면 나아요.', '✨ Tap the sick one to heal them.'),
  fish: T2('🎣 찌가 물속으로 쑥 들어가는 순간 누르세요.', '🎣 Tap the moment the bobber dips.'),
  dark: T2('☀️ 화면을 꾹 누른 채 옆으로 밀면 해가 따라와요.', '☀️ Press and drag sideways. The sun follows.'),
  gather: T2('📣 깃발 자리를 누르면 사람들이 달려와요.', '📣 Tap the flag and people come running.'),
  lazy: T2('⚡ 게으름뱅이 바로 옆 땅을 누르세요. 맞히지는 말고요.', '⚡ Tap the ground right next to them. Do not hit them.'),
  smash: T2('☄️ 못생긴 바위를 누르세요.', '☄️ Tap the ugly rock.'),
  toss: T2('🎯 잡아서 과녁 쪽으로 휙 던지세요.', '🎯 Grab them and flick toward the target.'),
  kite: T2('💨 연 든 사람 옆을 눌러 후 불어 주세요.', '💨 Tap next to the one with the kite to blow.'),
  photo: T2('📸 깃발 자리를 누르면 모여들어요. 다 모이면 찰칵.', '📸 Tap the flag to gather them. Then, click.'),
  blackout: T2('🔋 건전지 발전소를 톡톡 두드리세요.', '🔋 Tap the battery plant a few times.'),
  paper: T2('💮 서류 든 사람을 눌러 도장을 쿵 찍으세요.', '💮 Tap the one with the papers to stamp them.'),
  tourist: T2('🧳 손님을 잡아 호텔 앞 깃발에 내려놓으세요.', '🧳 Carry the visitor to the flag at the hotel.'),
  wolf: T2('🐺 늑대를 잡아 탁자 밖으로 휙 던지세요.', '🐺 Grab the wolf and flick it off the table.'),
};

/* 이장: 처음 불려 온 사람. 없어지면 다른 사람이 물려받는다 */
function chief() {
  const g = W.g, ok = p => !p.gone && !p.thief && !p.falling && p.age >= 1; let p = g.chief && W.people.find(o => o.name === g.chief && ok(o));
  if (!p) { p = W.people.find(ok); if (p) g.chief = p.name; } return p;
}

/* ───────── 할 일 하나를 풀어 쓰기 ─────────
   ready: 지금 바로 할 수 있다, c: 드는 돈, how: 방법이나 기다리는 까닭, btn·run: 바로 하기 단추, at: 손가락이 가리킬 곳 */
const about = s => s < 60 ? K2('{n}초', '{n}s', { n: Math.max(5, Math.ceil(s / 5) * 5) }) : K2('{n}분', '{n} min', { n: Math.round(s / 60) });
const pay = (c, btn, run, how = '') => { const ok = W.g.coin >= c; return { c, btn, run, ready: ok, how: ok ? how : K2('🪙 {n} 더 걷으면 돼요 (약 {t}). 소원을 들어주면 더 빨라요', '🪙 {n} more to go (about {t}). Wishes are faster', { n: fmt(c - W.g.coin), t: about((c - W.g.coin) / I() * 60) }) }; };
function stepBuild(k) {
  const s = ofKind(k).find(b => !b.built && !b.fix), pj = W.g.proj, n = BLD[k].name;
  if (s && s.len <= 130000) return { ready: true, how: T2('공사장을 톡톡 두드리면 다들 서둘러요', 'Tap the site and they will hurry'), at: s };
  if (s || (pj && pj.kind === k)) return { how: K2('🔨 짓는 중 · {t} 남음. 게임을 꺼도 계속 지어요', '🔨 Building · {t} left. It continues even while you are away', { t: dur((s || pj).t1 - nowMs()) }) };
  const o = curSite(); if (o && BLD[k].min >= .5) return { how: K2('🔨 {n} 공사가 끝나면 시작할 수 있어요 · {t}', '🔨 Starts after the {n} is done · {t}', { n: BLD[o.kind].name, t: dur(o.t1 - nowMs()) }) };
  return pay(buildCost(k), BLD[k].project ? T2('시작', 'Start') : K2('{n} 짓기', 'Build {n}', { n }), () => askBuild(k), BLD[k].min >= .5 ? K2('🔨 짓는 데 {t}', '🔨 Takes {t}', { t: dur(buildMs(k)) }) : '');
}
function stepUp(b, how) {
  const n = BLD[b.kind].name;
  return Object.assign(pay(costOf(b.kind, b.lv + 1), K2('{n} 올리기', 'Improve {n}', { n }), () => {
    const s = toScreen(b.x, b.y, groundH(b.x, b.y) + 8); if (s.behind || s.x < 40 || s.x > VW - 40 || s.y < view.y + 30 || s.y > view.y + view.h - 90) camTo(b.x, b.y, .5);
    if (upgrade(b)) { const t = toScreen(b.x, b.y, groundH(b.x, b.y) + bTop(b)); floatTxt(t.x, t.y, `Lv.${b.lv}`, '#ffe07a', 17); updateHud(); }
  }, how), { b });
}
function stepLv(k, n, lv) { // k 건물 n채를 lv레벨까지: 높은 것부터 골라 모자란 것을 올린다
  const l = ofKind(k).filter(b => b.built).sort((a, b) => b.lv - a.lv).slice(0, n), low = l.filter(b => b.lv < lv).pop();
  if (low) return stepUp(low, K2('Lv.{a} → {b}까지', 'Lv.{a} → up to {b}', { a: low.lv, b: lv }));
  return canBuildMore(k) || ofKind(k).some(b => !b.built && !b.fix) ? stepBuild(k) : { how: T2('부서진 건물을 고치는 중이에요', 'Repairing a broken building') };
}
const stepFaith = (id, cost, how) => W.faith < cost ? { how: K2('👑 충성심 {n} 필요. 가만히 있어도 차요', '👑 Needs {n} loyalty. It fills on its own', { n: cost }) }
  : tool === id ? { ready: true, how } : { ready: true, btn: `${TOOL[id].ico} ${T2('해 보기', 'Try it')}`, run: () => { selectTool(id, true); GD.auto = id; tip(how, 5000); } };
function stepOf(s, i) {
  const [t, a, b] = s.g, st = ST(), one = l => l[(st + i) % l.length], o = { i, ico: s.ico, ask: ASK2[t] ? one(ASK2[t]) : '' };
  if (t === 'n') { const l = ASK[a]; o.ask = Array.isArray(l) ? l[Math.min(ofKind(a).filter(x => x.built).length, 1)] : l; return Object.assign(o, stepBuild(a)); }
  if (t === 'lv') { o.ask = K2('{n}{n:이/가} 늘 붐빕니다. 더 크게 키워 주십시오.', 'The {n} is always crowded. Please make it bigger.', { n: BLD[a].name }); return Object.assign(o, stepLv(a, 1, b)); }
  if (t === 'hl') return Object.assign(o, stepLv('house', a, b)); if (t === 'fl') return Object.assign(o, stepLv('field', a, b));
  if (t === 'pop') {
    const room = capacity() - popNow(); if (room > 0) return Object.assign(o, { how: isNight() ? T2('빈자리가 있어요. 아침이 되면 아기가 태어나요', 'There is room. Babies arrive in the morning') : T2('빈자리가 있어요. 곧 아기가 태어나요', 'There is room. A baby is on the way') });
    const l = lowest('house'); return Object.assign(o, canBuildMore('house') || W.houses.some(h => !h.built && !h.fix) ? stepBuild('house') : l ? stepUp(l, T2('집 모습이 바뀌면 살 자리가 늘어요', 'A new house style means more room')) : {});
  }
  if (t === 'law') return Object.assign(o, W.faith < LAW_COST ? stepFaith('law', LAW_COST) : { ready: true, btn: T2('⚖️ 법 고르기', '⚖️ Choose a law'), run: openLaw });
  if (t === 'sun') return Object.assign(o, stepFaith('sun', TOOL.sun.cost, QHOW.dark));
  if (t === 'clay') return Object.assign(o, stepFaith('human', TOOL.human.cost, T2('🧑 빈 땅을 누르면 한 명이 생겨요', '🧑 Tap empty ground to make one')));
  if (t === 'blow') return Object.assign(o, stepFaith('blow', TOOL.blow.cost, T2('💨 빈 땅을 눌러 후 불어 보세요', '💨 Tap anywhere to blow')));
  if (t === 'stamp') return Object.assign(o, stepFaith('stamp', TOOL.stamp.cost, T2('💮 건물이 많은 곳을 누르면 쿵', '💮 Tap where the buildings are')));
  if (t === 'trip') { const f = W.g.fly; return Object.assign(o, { how: hasBld('runway') ? f ? K2('✈️ {n}에서 돌아오기까지 {t}. 저절로 오가요', '✈️ Back from {n} in {t}. It flies on its own', { n: routeOf(f.to).name, t: dur(f.t1 - nowMs()) }) : T2('✈️ 곧 떠나요', '✈️ Leaving soon') : T2('자 활주로가 다 지어지면 저절로 떠나요', 'It leaves once the runway is done') }); }
  if (t === 'party') return Object.assign(o, stepFaith('party', TOOL.party.cost, T2('🎉 마을을 누르면 잔치가 열려요', '🎉 Tap the village to start the feast')));
  if (t === 'call') { o.ask = T2('두 사람이 눈을 떴다. 당신이 누군지 아직 모른다.', 'Two people woke up. They do not know who you are yet.'); o.solo = true; return Object.assign(o, { ready: true, how: tool === 'hand' ? T2('빈 땅을 콕 누르면 달려와요', 'Tap the empty ground and they come running') : T2('아래 ✋ 손을 켜고 빈 땅을 콕 누르면 달려와요', 'Turn on the ✋ hand below, then tap the empty ground'), at: tool !== 'hand' ? null : { x: V.cx + 46, y: V.cy + 22 } }); }
  if (t === 'tax') { const r = allB().filter(ripe)[0]; return Object.assign(o, { ready: !!r, lazy: true, at: (W.g.tot.tapN || 0) < 6 ? r : null, how: T2('가만히 있어도 들어와요. 건물 위 동전을 직접 문질러 걷으면 덤이 붙어요', 'They come in on their own. Swipe the coins yourself for a bonus') }); }
  if (t === 'req') {
    const q = W.quests[0]; if (!q) return Object.assign(o, { how: T2('곧 누군가 소원을 말할 거예요', 'Someone will make a wish soon') });
    o.ico = q.ico; o.ask = K2('소원이 들립니다. 「{t}」', 'I hear a wish: “{t}”', { t: q.txt }); return Object.assign(o, q.seen ? { ready: true, how: QHOW[q.type], at: q.secret ? null : q.e || q.tap || q.ring } : { ready: true, btn: T2('들어주기', 'Grant it'), run: () => focusQuest(q) });
  }
  if (t === 'evt') return Object.assign(o, { how: T2('가끔 탁자 위로 뭔가 떨어져요. 그때 톡톡 두드리면 돼요', 'Now and then something lands on the table. Just tap it') });
  if (t === 'card' && W.card && !W.card.open) return Object.assign(o, { ready: true, btn: T2('들어 보기', 'Hear them out'), run: () => { const p = W.card && W.card.p; if (p) camTo(p.x, p.y, .5); openCard(); } });
  if (t === 'card') return Object.assign(o, { how: T2('곧 누군가 물으러 와요. 둘 중 하나만 고르면 돼요', 'Someone will come to ask. Just pick one of two') });
  if (t === 'relic') return Object.assign(o, { how: T2('소원과 탁자 사건에서 가끔 나와요. 하루에 하나는 꼭 와요', 'Wishes and events drop them sometimes. One comes every day') });
  return o;
}
const GD = { i: -1, st: 0, pin: 0, show: 0, key: '', at: 0, ok: '', fresh: -1, freshT: 0, hush: 0, auto: null, open: false, wait: 14, again: 0 }; // hush: 선포 연출 동안은 조용히
/* 지금 할 일: 하던 것을 이어서(세금 걷기는 살 수 있는 게 생기면 비켜 준다), 아니면 바로 할 수 있는 것, 그것도 아니면 돈이 가장 덜 드는 것 */
function nowStep() {
  if (window.VISIT || ST() >= MAX_ST) return null;
  const st = ST(), gl = goals();
  if (canUp()) return { i: -1, up: true, ready: true, ico: '👑', ask: eraIdx(st + 1) !== eraIdx(st) ? K2('이제 저희를 「{n}」{n:이라/라} 불러 주십시오!', 'Please, call us a “{n}” from now on!', { n: eraName(st + 1) }) : ASKUP[st % 2], btn: K2('{n}단계 선포', 'Proclaim stage {n}', { n: st + 1 }), run: stageUp };
  const l = gl.map((s, i) => s.ok ? null : stepOf(s, i)).filter(Boolean), cur = l.find(s => s.i === GD.i);
  if (cur && (GD.pin > 0 || (cur.ready && !cur.lazy))) return cur;
  return l.find(s => s.ready) || (cur && cur.c ? cur : l.filter(s => s.c).sort((a, b) => a.c - b.c)[0]) || cur || l[0] || null;
}
function pinGoal(i) { const s = goals()[i]; if (!s || s.ok) return; SFX.tick(); GD.i = i; GD.pin = 20; GD.show = 14; GD.wait = 1e9; $('#tip').classList.remove('show'); hintT = 0; updGoals(); hintTick(0); }

/* ───────── 화면 ───────── */
let hintAt = null, hintT = 0;
const EASY = 4; // 이 단계까지만 이장이 먼저 말을 건다. 할 일마다 한 번, 둘러볼 틈(GD.wait)을 준 뒤에
function toggleGoals() { GD.open = !GD.open; if (GD.open && GD.i >= 0) pinGoal(GD.i); else { SFX.tick(); GD.show = 0; hintT = 0; updGoals(); } }
function hintTick(dt) {
  GD.pin -= dt; GD.hush -= dt; GD.freshT -= dt; GD.at += dt; hintT -= dt; if (hintT > 0) return; hintT = .25; hintAt = null;
  const st = ST(), box = $('#guide'); if (GD.st !== st) { GD.st = st; GD.i = -1; GD.pin = 0; }
  const s = nowStep(), still = W.clock - W.lastAct, key = s ? st + '/' + s.i + (s.up ? 'up' : '') : ''; GD.i = s ? s.i : -1; GD.can = !!(s && s.ready && !s.lazy);
  if (key !== GD.key) { GD.key = key; GD.at = 0; GD.wait = st > EASY ? 1e9 : st === 1 && s && s.i === 0 ? 14 : 30; if (GD.pin <= 0) GD.show = 0; if (GD.auto && GD.auto === tool) selectTool('hand', true); GD.auto = null; }
  const busy = !s || !started || sheet || placing || cardOn || (GD.pin <= 0 && ((W.card && W.card.open) || W.ev)) || GD.hush > 0 || W.clock < 2.5 || $('#tip').classList.contains('show');
  // 할 틈을 주고, 화면을 만지는 중이면 기다린다. 처음 두 단계에서만 오래 멈춰 있으면 다시 말한다
  if (!busy) { if (GD.show > 0) GD.show -= .25; else { GD.wait -= .25 * paceMul(); if (GD.wait <= 0 && still > 4) { GD.show = 11; GD.wait = st <= 2 ? 45 : 1e9; } } }
  const on = !busy && GD.show > 0;
  box.classList.toggle('hide', !on); document.body.classList.toggle('guideOn', on); if (!on) return;
  const p = s.solo ? null : chief();
  setTxt($('#gdI'), s.ico); setTxt($('#gdW'), p ? K2('이장 {n}', 'Elder {n}', { n: p.name }) : ''); setTxt($('#gdA'), s.ask); setTxt($('#gdH'), s.how || '');
  const b = $('#gdB'), money = s.c > W.g.coin; b.classList.toggle('hide', !s.btn); b.classList.toggle('poor', money); b.style.setProperty('--p', money ? clamp(W.g.coin / s.c, 0, 1) * 100 + '%' : '0%');
  setHtml(b, s.btn ? `${s.btn}${s.c ? `<small>🪙 ${fmt(s.c)}</small>` : ''}` : ''); GD.run = s.run; GD.s = s;
  if (s.at && (st <= 2 || GD.pin > 0)) hintAt = s.at;
}
$('#gdB').addEventListener('click', () => { if (GD.run) { W.lastAct = W.clock; GD.run(); hintT = 0; if (GD.show < 6) GD.show = 6; } });
$('#guide').addEventListener('click', e => { if (e.target.closest('#gdB')) return; const s = GD.s, o = s && (s.at || s.b); if (o && o.x !== undefined) camTo(o.x, o.y, .5); });
addEventListener('pointerdown', () => { if (W) { W.lastAct = W.clock; W.idleWarned = false; } }, true);

/* 위쪽 숫자를 누르면 무엇인지 알려 준다 */
const PILLS = {
  coinPill: () => K2('🪙 세금. 건물마다 쌓여서 1분에 모두 {n}. 짓고 올리는 데 써요.', '🪙 Taxes. Your buildings make {n} a minute. Spend them to build and improve.', { n: fmt(incNow) }),
  faithPill: () => T2('👑 충성심. 비나 법 같은 명령에 써요. 가만히 있어도 차고, 소원을 들어주면 더 차요.', '👑 Loyalty. Spent on commands like rain and laws. It fills on its own, faster when you grant wishes.'),
  popPill: () => K2('👥 {a}명이 살고, 살 자리는 {b}개. 빈자리가 있으면 아기가 태어나요. 사람이 많으면 세금도 늘어요.', '👥 {a} villagers, room for {b}. Babies arrive when there is room. More people, more taxes.', { a: popNow(), b: capacity() }),
  sMood: () => K2('{i} 민심. 높으면 세금이 늘고 낮으면 줄어요. 소원을 들어주면 올라요.', '{i} Mood. High mood means more taxes. Granting wishes raises it.', { i: moodIco(W.g.mood) }),
  sSeason: () => { const S = season(); return K2('{i} 지금은 {n}. {e}. 계절은 하루마다 바뀌어요.', '{i} It is {n}. {e}. Seasons change every day.', { i: S.ico, n: S.name, e: S.eff }); },
  lvPill: () => ST() >= MAX_ST ? eraName(ST()) : K2('👑 지금 {a}단계. 왼쪽 할 일을 마치면 {b}단계가 돼요. 지금은 {m}단계까지 있어요.', '👑 Stage {a}. Finish the list on the left to reach stage {b}. There are {m} stages so far.', { a: ST(), b: ST() + 1, m: MAX_ST }),
};
for (const id in PILLS) $('#' + id).addEventListener('click', () => { if (started) { SFX.tick(); tip(PILLS[id](), 5000); hintT = 0; } });
function showHelp() {
  const l = [['🪙', T2('세금을 걷는다', 'Collect taxes'), T2('저절로 들어와요. 건물 위 동전을 직접 문지르면 덤이 붙어요', 'They come in on their own. Swipe the coins yourself for a bonus')], ['🔨', T2('짓고 올린다', 'Build and improve'), T2('집이 좋아지면 사람도 세금도 늘어요', 'Better houses bring more people and more taxes')],
    ['✅', T2('하고 싶을 때 할 일을 한다', 'Take your time'), T2('왼쪽 할 일을 누르면 왜, 어떻게 하는지 나와요. 급한 일은 없어요', 'Tap an item on the left to see why and how. Nothing is urgent')],
    ['🙋', T2('소원을 듣는다', 'Hear wishes'), T2('사람 머리 위에 표시가 뜨면 눌러 보세요. 지나쳐도 괜찮아요', 'Tap the mark above someone to hear it. Skipping is fine')], ['👑', T2('다음 단계를 선포한다', 'Proclaim the next stage'), K2('단계마다 새 건물이나 명령이 생겨요. 지금은 {n}단계까지 있어요', 'Each stage brings something new. There are {n} stages so far', { n: MAX_ST })],
    ['🌙', T2('꺼 두어도 된다', 'Leave whenever'), T2('공사는 계속되고 세금도 조금 쌓여요. 돌아오면 저절로 걷혀요', 'Construction goes on and a few taxes pile up. They collect themselves when you return')]];
  showCard(`<p class="kicker">${T2('어떻게 하는 거예요?', 'How does it work?')}</p><h2 class="ttl">${T2('영주가 하는 일', 'What a lord does')}</h2><ul class="news">${l.map(li).join('')}</ul><button class="btn" data-ok style="margin-top:14px">${T2('알겠다', 'I see')}</button>`);
}
