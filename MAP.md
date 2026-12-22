# 함수 지도

`node tools/map.js` 로 만든 파일. 손으로 고치지 않는다. 형식: `이름:줄`

## js/build.js
BS:4 · bR:5 · HTOP:7 · BTOP:8 · bTop:9 · bScale:10 · okArea:12 · spotOk:13 · autoSpot:19 · canBuildMore:32 · buildCost:33 · placing:36 · askBuild:37 · startPlace:44 · movePlace:52 · endPlace:53 · confirmPlace:54 · clearLand:62 · untangle:69 · newB:70 · addSite:75 · tapSite:83 · upgrade:89 · t1:98 · lowest:105 · poor:106 · DONE:111 · completeSite:115 · wreck:130 · celebrate:137 · fireworks:141

## js/camera.js
BOARD_T:5 · HOLD_H:5 · SPR_SCALE:5 · WATER_Y:5 · C3:6 · renderer:7 · scene:7 · camera:7 · sun:7 · hemi:7 · campLight:7 · fireLight:7 · fxLight:7 · world3:7 · ray:8 · v3:8 · plane3:8 · ndc:8 · init3D:9 · layout:26 · camClamp:46 · camApply:52 · toWorld:60 · toScreen:66 · hAt:67 · groundH:75 · computeHeights:76 · baseY:86 · headH:91

## js/core.js
$:4 · EN_ON:8 · K:9 · T2:11 · K2:12 · fillT:13 · qt:16 · cv:17 · lc:18 · lx:18 · R:19 · rand:19 · pick:19 · clamp:20 · lerp:20 · hyp:20 · TAU:21 · TS:22 · GRAV:22 · DAY:22 · GIFT_LEN:22 · DPR:23 · VW:23 · VH:23 · view:23 · W:24 · V:24 · tool:24 · uid:24 · T:24 · started:25 · paused:25 · batchim:28 · J:29 · makeNoise:32 · fbm:42 · NAMES:45 · VNAMES:47 · TUNICS:48 · SKINS:49 · HAIRS:50 · ROOFS:51 · TOOLS:53 · TOOL:67 · DISC:69 · found:103 · L:106 · TASKNAME:133 · AU:148 · auInit:149 · noiseLoop:160 · tone:165 · nz:172 · SFX:179

## js/data.js
MAX_ST:6 · ERAS:7 · CALLS:10 · eraIdx:12 · eraName:13 · Q:18 · TM:19 · PR:20 · BLD:23 · KINDS:59 · lvCap:60 · costOf:61 · newLv:63 · incBase:64 · HOUSES:66 · houseTier:67 · LAWS:70 · RUMOR:83 · GOALS:97 · NEWS:135 · SEASONS:155 · RSETS:163 · RELICS:169 · RELIC:195 · CARDS:200 · LETTERS:239 · AWAY:251

## js/econ.js
RW:4 · CUT:5 · CUT_MAX:5 · nowMs:6 · dayKey:7 · newG:8 · ST:12 · allB:13 · ofKind:14 · hasBld:15 · shrineB:16 · lvOf:17 · popNow:18 · hcap:19 · capacity:20 · relicN:21 · setDone:22 · season:23 · seasonNext:24 · fmt:27 · dur:34 · incMul:41 · calcMul:42 · relicPow:49 · incOf:50 · totalInc:58 · incNow:59 · I:60 · awayCap:61 · bubSec:62 · ripe:63 · combo:65 · comboT:65 · collect:66 · sweepAll:85 · earn:89 · reward:93 · mood:94 · buff:95 · count:96 · GTXT:99 · GICO:109 · goalState:110 · goals:120 · canUp:121 · newsOf:122 · stageUp:133 · curSite:145 · prog:146 · buildMs:147 · speed:148 · startProject:153 · finishProject:157 · econT:165 · hudCoin:165 · autoT:165 · updEcon:166 · takeGift:182 · gainRelic:189 · newDay:199 · applySeason:203 · catchUp:205

## js/events.js
FUR:4 · EV:5 · evXY:84 · evT:85 · lastEv:85 · updEvent:86 · startEvent:99 · evPay:105 · endEvent:113 · tapEvent:120

## js/input.js
ptrs:5 · isGesture:6 · groundAt:7 · pickS:12 · holdPos:23 · pickCoin:28 · pickB:34 · beginAct:42 · moveAct:72 · endAct:95 · keepUnder:116 · zoomAt:117 · panBy:118 · keys:119 · KEYDIR:120 · camKeys:121 · beginGesture:128 · moveGesture:134 · up:165 · camHome:189

## js/life.js
ignite:5 · fireTick:11 · moveTo:47 · randGround:59 · dangerFor:66 · fleeFrom:76 · airPhysics:84 · land:91 · updFalling:125 · DEATH:135 · kill:144 · releaseTask:163 · setTask:164 · freeRes:165 · nearest:166 · chooseTask:167 · deliver:188 · runTask:189 · updatePerson:294 · updateAnimal:365 · updWorldObjs:427 · homeT:485 · birthT:485 · travelT:485 · housing:486 · addBaby:491 · births:495 · growTable:501 · travelers:509

## js/main.js
startGame:5 · godTitle:31 · interview:51 · newGame:70 · askNew:79 · showStart:83 · last:101 · camTween:101 · stepCam:102 · frame:109 · i18nDom:123 · langSwitch:130

## js/models.js
gable:5 · makeHouse:6 · siteParts:64 · shrineInto:71 · makeBld:86 · wingInto:294 · flagsInto:300 · RM:306 · relicSlot:333 · buildRelics:334 · makeTrain:341 · bake:354 · freeG:372 · syncB:374 · animB:380 · ghostOf:398

## js/powers.js
grab:5 · plantSeed:15 · doPower:26 · bless:52 · forTiles:71 · lightning:78 · meteorImpact:113 · mugHit:157 · updMeteors:164 · updCloud:181 · PARTY_CD:213 · party:214 · fireAcc:224 · birdT:224 · breedT:224 · spreadT:224 · sampleT:224 · musT:224 · musI:224 · update:225 · seasonFx:290

## js/quests.js
NOTHIEF:4 · qPick:5 · farSpot:6 · QT:9 · JUDGE:60 · questT:66 · updQuests:67 · lastQ:84 · spawnQuest:85 · qPos:96 · clearQ:97 · dropQuest:104 · failQuest:105 · finishQuest:110 · qPerson:123 · qGrab:139 · qLand:150 · qTool:174 · tapQuest:185 · focusQuest:201 · camTo:206 · cardT:209 · updCards:210 · askCard:218 · answerCard:221

## js/render3d.js
terTex:5 · fireC:5 · fireX:5 · fireTex:5 · waterC:5 · waterX:5 · waterTex:5 · terMesh:5 · terGeo:5 · dmy:6 · col:6 · col2:6 · WHITE:7 · canvasTex:8 · woodTex:12 · blobTex:23 · lam:26 · mesh:27 · mkI:28 · setI:34 · doneI:39 · build3D:41 · updateHeights:152 · updWaterMask:159 · onTerrainRedraw:164 · updFireMap:165 · SPR_W:174 · SPR_H:174 · SPR_FOOT:174 · SPR_PX:174 · SPR_CAP:174 · SPRITE:175 · sprCache:176 · sprKey:177 · sprTex:190 · makeSprite:205 · colCache:216 · rgba:217 · shTick:225 · render3D:226 · fxTick:450 · pin:462 · drawMarks:470 · drawUI:490

## js/rule.js
free:5 · bow:7 · pillar:12 · summon:15 · arrive:28 · hasLaw:35 · lawSlots:36 · LAW_COST:37 · openLaw:38 · proclaim:45 · decree:55 · lawT:60 · updRule:61 · pushSun:77 · sunAuto:81 · sunDone:82 · handPos:85 · handTex:90 · drawSunArc:98

## js/save.js
SAVE_KEY:4 · b64:5 · unb64:6 · r1:7 · r2:7 · TILE_ENC:9 · snapshot:11 · fromV1:38 · upSt:48 · toV3:49 · restore:54 · saveGame:81 · loadSave:86 · saveAndExit:91 · clearSave:96 · saveT:97 · autosave:98

## js/share.js
CFG:6 · SRV:7 · GOD_KEY:8 · TOKEN_KEY:8 · MYID_KEY:8 · store:9 · b64u:16 · unb64u:17 · streamBytes:18 · pack:19 · unpack:20 · hdr:24 · rpc:25 · listTables:32 · token:40 · thumbnail:47 · godName:59 · shareData:60 · uploadMine:61 · autoUpload:73 · shareLink:75 · overlayOpen:80 · overlay:81 · openShare:82 · doShare:89 · openGallery:104 · readVisit:125 · enterVisit:140 · likeIt:147 · initShareUI:153

## js/sprites.js
rr:5 · circ:6 · shadow:7 · drawPerson:9 · drawAnimal:72

## js/ui.js
logEl:5 · dayStr:6 · log:7 · toastT:17 · toast:18 · tipT:19 · tip:20 · discover:21 · openTools:31 · buildTools:32 · selectTool:43 · shake:51 · spend:52 · hudT:62 · setTxt:63 · setHtml:64 · moodIco:65 · updateHud:66 · updGoals:87 · goalTap:97 · updQuestUI:113 · updCardUI:121 · sheet:127 · hold:127 · openSheet:128 · closeSheet:131 · price:132 · goalKinds:133 · buildRow:134 · openBuild:144 · openInfo:152 · openRelics:166 · openMenu:172 · tryUpgrade:181 · cardQ:199 · showCard:200 · nextCard:201 · closeCard:205 · li:207 · showStage:208 · relT:216 · showRelic:217 · showBack:221 · ending:238 · hintAt:259 · hintT:259 · hintTick:260 · floats:280 · flies:280 · floatTxt:281 · flyCoin:282 · drawFx:283 · phase:301 · darkness:302 · isNight:309 · maxFaith:310 · part:313 · updParts:317 · burst:326 · say:329

## js/world.js
NZ:6 · noiseFor:7 · genTile:8 · finishTiles:15 · newArrays:25 · TILE_ARRAYS:29 · baseWorld:30 · genWorld:42 · populate:74 · finishWorld:105 · expandBoard:118 · idx:139 · tileAt:140 · onBoard:141 · onTable:142 · groundOk:143 · newTree:144 · newRock:148 · newAnimal:149 · uniqueName:153 · newPerson:161 · lowC:168 · lowX:168 · terC:168 · terX:168 · grainPat:168 · TQ:169 · initTerrainCanvas:170 · C:179 · TINT:182 · seasonTint:184 · mix:185 · tileRGB:186 · renderTerrain:199
