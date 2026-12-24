# 함수 지도

`node tools/map.js` 로 만든 파일. 손으로 고치지 않는다. 형식: `이름:줄`

## js/build.js
BS:4 · bR:5 · HTOP:7 · BTOP:8 · bTop:9 · bScale:10 · okArea:12 · spotOk:13 · autoSpot:19 · canBuildMore:32 · buildCost:33 · placing:36 · askBuild:37 · startPlace:44 · movePlace:52 · endPlace:53 · confirmPlace:54 · clearLand:62 · untangle:69 · newB:70 · addSite:75 · tapSite:83 · upgrade:89 · t1:98 · lowest:105 · poor:106 · DONE:111 · completeSite:115 · wreck:131 · celebrate:138 · fireworks:142

## js/camera.js
BOARD_T:5 · HOLD_H:5 · SPR_SCALE:5 · WATER_Y:5 · C3:6 · renderer:7 · scene:7 · camera:7 · sun:7 · hemi:7 · campLight:7 · fireLight:7 · fxLight:7 · world3:7 · ray:8 · v3:8 · plane3:8 · ndc:8 · init3D:9 · layout:26 · camClamp:46 · camApply:52 · toWorld:60 · toScreen:66 · hAt:67 · groundH:75 · computeHeights:76 · baseY:86 · headH:91

## js/core.js
$:4 · EN_ON:8 · K:9 · T2:11 · K2:12 · fillT:13 · qt:16 · cv:17 · lc:18 · lx:18 · R:19 · rand:19 · pick:19 · clamp:20 · lerp:20 · hyp:20 · TAU:21 · TS:22 · GRAV:22 · DAY:22 · GIFT_LEN:22 · DPR:23 · VW:23 · VH:23 · view:23 · W:24 · V:24 · tool:24 · uid:24 · T:24 · started:25 · paused:25 · batchim:28 · J:29 · makeNoise:32 · fbm:42 · NAMES:45 · VNAMES:47 · TUNICS:48 · SKINS:49 · HAIRS:50 · ROOFS:51 · TOOLS:53 · TOOL:67 · DISC:69 · found:103 · L:106 · TASKNAME:134 · AU:149 · auInit:150 · noiseLoop:161 · tone:166 · nz:173 · SFX:180

## js/data.js
MAX_ST:6 · ERAS:7 · CALLS:10 · eraIdx:12 · eraName:13 · Q:18 · TM:19 · PR:20 · BLD:23 · KINDS:59 · lvCap:60 · costOf:61 · newLv:63 · incBase:64 · HOUSES:66 · houseTier:67 · LAWS:70 · RUMOR:83 · GOALS:97 · NEWS:135 · SEASONS:155 · RSETS:163 · RELICS:169 · RELIC:195 · CARDS:200 · LETTERS:239 · AWAY:251

## js/econ.js
RW:4 · CUT:5 · CUT_MAX:5 · nowMs:6 · dayKey:7 · newG:8 · ST:12 · allB:13 · ofKind:14 · hasBld:15 · shrineB:16 · lvOf:17 · popNow:18 · hcap:19 · capacity:20 · relicN:21 · setDone:22 · season:23 · seasonNext:24 · fmt:27 · dur:34 · incMul:41 · calcMul:42 · relicPow:49 · incOf:50 · totalInc:58 · incNow:59 · I:60 · awayCap:61 · bubSec:62 · AUTO_SEC:62 · ripe:63 · combo:65 · comboT:65 · collect:66 · sweepAll:85 · earn:89 · reward:93 · mood:94 · buff:95 · count:96 · GTXT:99 · GICO:109 · goalState:110 · goals:120 · canUp:121 · newsOf:122 · stageUp:136 · curSite:148 · prog:149 · buildMs:150 · speed:151 · startProject:156 · finishProject:160 · econT:168 · hudCoin:168 · autoT:168 · updEcon:169 · takeGift:185 · gainRelic:192 · newDay:202 · applySeason:206 · catchUp:208

## js/events.js
FUR:4 · EV:5 · evXY:81 · evT:82 · lastEv:82 · updEvent:83 · startEvent:96 · evPay:102 · endEvent:110 · tapEvent:117

## js/folk.js
FK:6 · FB:7 · FX_BITS:8 · FS:9 · FRIG:11 · RIG_V:14 · G_LIFT:30 · folkMat:31 · FMAT:47 · FA:47 · folkSet:49 · initFolk:58 · lin:64 · fQ:65 · fQ2:65 · fE:65 · fV:65 · fS:65 · fM:65 · fAx:65 · HATC:66 · hatV:66 · folkPut:68 · folkDone:74 · FST:76 · ang:76 · LOOKS:77 · NEAR:78 · posePerson:80 · poseBeast:126 · NIGHT_EYE:134 · DAY_EYE:134 · SICKC:134 · SOOT:134 · fT:134 · updFolk:135

## js/gfx.js
MD:5 · G_TIME:6 · G_SNOW:6 · gunzip:10 · inflate:14 · loadModels:30 · G_VERT:50 · G_FRAG:51 · gmat:53 · G_ALL:105 · gshare:106 · gmodel:110 · gcut:119 · gband:121 · ginst:128

## js/guide.js
ASK:7 · THX:43 · thank:49 · ASK2:50 · ASKUP:64 · QHOW:66 · chief:88 · about:95 · pay:96 · stepBuild:97 · stepUp:104 · stepLv:111 · stepFaith:116 · stepOf:118 · GD:143 · nowStep:145 · pinGoal:153 · hintAt:156 · hintT:156 · EASY:157 · toggleGoals:158 · hintTick:159 · PILLS:180 · showHelp:189

## js/input.js
ptrs:5 · isGesture:6 · groundAt:7 · pickS:12 · holdPos:23 · pickCoin:28 · pickB:34 · beginAct:42 · moveAct:74 · endAct:97 · lookT:122 · looked:123 · paceMul:124 · updLook:125 · keepUnder:127 · zoomAt:128 · panBy:129 · keys:130 · KEYDIR:131 · camKeys:132 · beginGesture:139 · moveGesture:145 · up:176 · camHome:200

## js/land.js
detTex:5 · woodT:5 · detailTex:7 · dataTex:19 · woodTex:20 · woodMat:35 · terTA:51 · terTB:51 · terU:51 · terMat:52 · DECO_CAP:97 · hsh:98 · initDeco:99 · updDeco:100

## js/life.js
ignite:5 · fireTick:11 · ROAM:48 · CAMP:49 · wallOf:50 · moveTo:51 · randGround:73 · dangerFor:80 · fleeFrom:90 · airPhysics:98 · land:105 · updFalling:139 · DEATH:149 · kill:158 · releaseTask:177 · setTask:178 · freeRes:179 · nearest:180 · chooseTask:181 · deliver:202 · runTask:203 · spreadOut:309 · updatePerson:317 · updateAnimal:394 · updWorldObjs:457 · homeT:515 · birthT:515 · travelT:515 · housing:516 · addBaby:521 · births:525 · growTable:531 · travelers:539

## js/main.js
startGame:5 · godTitle:31 · interview:51 · newGame:70 · askNew:79 · showStart:83 · last:101 · camTween:101 · stepCam:102 · frame:109 · i18nDom:123 · langSwitch:130

## js/models.js
NOFLAG:5 · LOWK:6 · roofTint:8 · makeHouse:9 · raise:11 · makeBld:17 · beamT:35 · shrineInto:37 · relicSlot:48 · buildRelics:49 · makeTrain:56 · freeG:67 · syncB:69 · animB:82 · ghostOf:100

## js/powers.js
grab:5 · plantSeed:15 · doPower:26 · bless:52 · forTiles:71 · lightning:78 · meteorImpact:113 · mugHit:157 · updMeteors:164 · updCloud:181 · PARTY_CD:217 · party:218 · fireAcc:228 · birdT:228 · breedT:228 · spreadT:228 · sampleT:228 · musT:228 · musI:228 · update:229 · seasonFx:295

## js/quests.js
NOTHIEF:5 · qPick:6 · farSpot:7 · QT:10 · JUDGE:61 · questT:67 · updQuests:68 · lastQ:85 · spawnQuest:86 · qPos:98 · clearQ:99 · dropQuest:106 · failQuest:107 · finishQuest:112 · qPerson:125 · qGrab:141 · qLand:152 · qTool:176 · wakeLazy:188 · tapQuest:189 · focusQuest:205 · camTo:210 · cardT:213 · updCards:214 · askCard:222 · openCard:226 · tapPin:228 · answerCard:234

## js/render3d.js
fireC:5 · fireX:5 · fireTex:5 · terMesh:5 · terGeo:5 · dmy:6 · col:6 · col2:6 · WHITE:7 · canvasTex:8 · blobTex:12 · lam:15 · mesh:16 · mkI:17 · setI:23 · doneI:28 · build3D:30 · updateHeights:121 · onTerrainRedraw:128 · updFireMap:129 · rr:138 · colCache:141 · rgba:142 · shTick:150 · render3D:151 · fxTick:357 · pin:369 · COIN_MAX:377 · drawMarks:378 · drawUI:400

## js/rule.js
free:5 · bow:7 · pillar:12 · summon:15 · arrive:28 · hasLaw:35 · LAW_AT:36 · lawSlots:37 · LAW_COST:38 · openLaw:39 · proclaim:49 · decree:59 · lawT:64 · updRule:65 · pushSun:81 · sunAuto:85 · sunDone:86 · handPos:89 · handTex:94 · drawSunArc:102

## js/save.js
SAVE_KEY:4 · b64:5 · unb64:6 · r1:7 · r2:7 · TILE_ENC:9 · snapshot:11 · fromV1:38 · upSt:48 · toV3:49 · restore:54 · saveGame:81 · loadSave:86 · saveAndExit:91 · clearSave:96 · saveT:97 · autosave:98

## js/share.js
CFG:6 · SRV:7 · GOD_KEY:8 · TOKEN_KEY:8 · MYID_KEY:8 · store:9 · b64u:16 · unb64u:17 · streamBytes:18 · pack:19 · unpack:20 · hdr:24 · rpc:25 · listTables:32 · token:40 · thumbnail:47 · godName:59 · shareData:60 · uploadMine:61 · autoUpload:73 · shareLink:75 · overlayOpen:80 · overlay:81 · openShare:82 · doShare:89 · openGallery:104 · readVisit:125 · enterVisit:140 · likeIt:147 · initShareUI:153

## js/ui.js
logEl:5 · dayStr:6 · log:7 · toastT:17 · toast:18 · tipT:19 · tip:20 · discover:21 · openTools:31 · buildTools:32 · selectTool:43 · shake:51 · spend:52 · hudT:62 · setTxt:63 · setHtml:64 · moodIco:65 · updateHud:66 · updGoals:85 · updQuestUI:99 · updCardUI:108 · sheet:114 · hold:114 · openSheet:115 · closeSheet:118 · price:119 · goalKinds:120 · buildRow:121 · openBuild:131 · openInfo:139 · openRelics:153 · openMenu:159 · tryUpgrade:168 · cardQ:186 · showCard:187 · nextCard:188 · closeCard:192 · li:194 · showStage:195 · goalLine:207 · relT:208 · showRelic:209 · showBack:214 · awayLine:225 · ending:226 · floats:247 · flies:247 · floatTxt:248 · flyCoin:249 · drawFx:250 · phase:268 · darkness:269 · isNight:276 · maxFaith:277 · part:280 · updParts:284 · burst:293 · say:296

## js/world.js
NZ:6 · noiseFor:7 · genTile:8 · finishTiles:15 · newArrays:25 · TILE_ARRAYS:29 · baseWorld:30 · genWorld:42 · populate:74 · finishWorld:105 · expandBoard:115 · idx:136 · tileAt:137 · onBoard:138 · onTable:139 · groundOk:140 · newTree:141 · newRock:145 · newAnimal:146 · uniqueName:150 · newPerson:158 · terA:166 · terB:166 · terWear:166 · initTerrainCanvas:167 · C:168 · TINT:171 · seasonTint:173 · mix:174 · tileRGB:175 · renderTerrain:186
