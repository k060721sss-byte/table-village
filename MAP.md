# 함수 지도

`node tools/map.js` 로 만든 파일. 손으로 고치지 않는다. 형식: `이름:줄`

## js/build.js
BS:4 · bR:5 · HTOP:7 · BTOP:8 · bTop:10 · bScale:11 · okArea:13 · spotOk:14 · autoSpot:20 · canBuildMore:34 · buildCost:35 · placing:38 · askBuild:39 · startPlace:47 · movePlace:55 · endPlace:56 · confirmPlace:57 · clearLand:65 · untangle:72 · newB:73 · addSite:78 · tapSite:87 · upgrade:93 · t1:102 · lowest:109 · poor:110 · DONE:115 · completeSite:119 · wreck:135 · celebrate:142 · fireworks:146

## js/camera.js
BOARD_T:5 · HOLD_H:5 · SPR_SCALE:5 · WATER_Y:5 · C3:6 · renderer:7 · scene:7 · camera:7 · sun:7 · hemi:7 · campLight:7 · fireLight:7 · fxLight:7 · world3:7 · ray:8 · v3:8 · plane3:8 · ndc:8 · init3D:9 · RQ:27 · autoQ:28 · layout:33 · camClamp:53 · camApply:59 · toWorld:67 · toScreen:73 · hAt:74 · groundH:82 · computeHeights:83 · baseY:93 · headH:98

## js/city.js
cityReq:6 · cityOk:7 · needCity:8 · BRX:17 · spotFix:18 · CHAIR:19 · lit:20 · blackout:21 · roadT:25 · ROAD:25 · cityDirty:26 · LANES:27 · onRoad:28 · roadNodes:29 · planRoads:34 · ROADW:66 · buildRoads:67 · glowT:89 · cobT:90 · NOOKC:99 · growNooks:100 · NONOOK:111 · cityNooks:112 · nookAt:118 · CARC:121 · cityStreet:122 · peekB:151 · peekT:151 · chairPeek:152 · cityChair:159 · brAt:174 · cityBridge:175 · routeOf:186 · FARP:187 · TRIPSAY:188 · setRoute:194 · flyWait:195 · updPlane:196 · landPlane:201 · routeHtml:206 · pick2:210 · cityPlane:211 · cityInto:227 · PHS:236 · cityAnim:242 · cityFall:253 · fallH:256 · blow:259 · stampFx:267 · stampAt:268 · cityStamp:272 · stewardKeep:284 · stewardPlan:287 · stewP:292 · stewT:292 · stewardRow:293 · stewardGo:297 · CITYP:304 · hallT:305 · calcDay:305 · updCity:306 · cityDraw:311 · cityKite:316

## js/core.js
$:4 · EN_ON:8 · K:9 · T2:11 · K2:12 · fillT:13 · qt:16 · cv:17 · lc:18 · lx:18 · R:19 · rand:19 · pick:19 · clamp:20 · lerp:20 · hyp:20 · TAU:21 · TS:22 · GRAV:22 · DAY:22 · GIFT_LEN:22 · DPR:23 · VW:23 · VH:23 · view:23 · W:24 · V:24 · tool:24 · uid:24 · T:24 · started:25 · paused:25 · batchim:28 · J:29 · makeNoise:32 · fbm:42 · NAMES:45 · VNAMES:47 · TUNICS:48 · SKINS:49 · HAIRS:50 · ROOFS:51 · TOOLS:53 · TOOL:69 · DISC:71 · found:108 · L:111 · TASKNAME:139 · AU:154 · IOS_DEV:158 · iosHum:159 · iosMedia:160 · auInit:177 · noiseLoop:188 · tone:193 · nz:200 · SFX:207

## js/data.js
MAX_ST:6 · ERAS:7 · CALLS:11 · eraIdx:14 · eraName:15 · Q:20 · TM:21 · PR:23 · BLD:26 · KINDS:83 · lvCap:84 · costOf:85 · newLv:87 · incBase:88 · HOUSES:90 · houseTier:92 · LAWS:95 · RUMOR:112 · GOALS:130 · NEWS:188 · SEASONS:219 · RSETS:227 · ROUTES:235 · RELICS:237 · RELIC:276 · CARDS:281 · LETTERS:341 · AWAY:355

## js/econ.js
RW:4 · CUT:5 · CUT_MAX:5 · nowMs:6 · dayKey:7 · newG:8 · ST:12 · allB:13 · ofKind:14 · hasBld:15 · shrineB:16 · lvOf:17 · popNow:18 · hcap:19 · capacity:20 · relicN:21 · setDone:22 · season:23 · seasonNext:24 · fmt:27 · dur:35 · incMul:42 · calcMul:43 · relicPow:50 · incOf:51 · totalInc:60 · incNow:61 · I:62 · awayCap:63 · bubSec:64 · AUTO_SEC:64 · ripe:65 · combo:67 · comboT:67 · collect:68 · sweepAll:87 · earn:91 · reward:95 · mood:96 · buff:97 · count:98 · GTXT:101 · GICO:112 · goalState:113 · goals:123 · canUp:124 · newsOf:125 · stageUp:139 · curSite:152 · prog:153 · buildMs:154 · speed:155 · startProject:160 · finishProject:164 · econT:172 · hudCoin:172 · autoT:172 · updEcon:173 · takeGift:190 · gainRelic:197 · newDay:207 · applySeason:211 · catchUp:213

## js/events.js
FUR:4 · EV:5 · evXY:103 · evT:104 · lastEv:104 · updEvent:105 · startEvent:118 · evPay:124 · endEvent:132 · tapEvent:139

## js/folk.js
FK:6 · FB:7 · FX_BITS:8 · FS:9 · FRIG:11 · RIG_V:14 · G_LIFT:30 · folkMat:31 · FMAT:47 · FA:47 · folkSet:49 · initFolk:58 · lin:64 · fQ:65 · fQ2:65 · fE:65 · fV:65 · fS:65 · fM:65 · fAx:65 · HATC:66 · hatV:66 · folkPut:68 · folkDone:74 · FST:76 · ang:76 · LOOKS:77 · NEAR:78 · posePerson:80 · poseBeast:126 · NIGHT_EYE:134 · DAY_EYE:134 · SICKC:134 · SOOT:134 · fT:134 · updFolk:135

## js/gfx.js
MD:5 · G_TIME:6 · G_SNOW:6 · gunzip:10 · inflate:14 · loadModels:30 · G_VERT:52 · G_FRAG:53 · gmat:55 · G_ALL:108 · gshare:109 · gmerge:114 · gmodel:125 · gcut:134 · gband:136 · ginst:143

## js/guide.js
ASK:7 · THX:63 · thank:69 · ASK2:70 · ASKUP:87 · QHOW:89 · chief:116 · about:123 · pay:124 · stepBuild:125 · stepUp:132 · stepLv:139 · stepFaith:144 · stepOf:146 · GD:174 · nowStep:176 · pinGoal:184 · hintAt:187 · hintT:187 · EASY:188 · toggleGoals:189 · hintTick:190 · PILLS:211 · showHelp:220

## js/input.js
ptrs:5 · isGesture:6 · groundAt:7 · pickS:12 · holdPos:23 · pickCoin:28 · pickB:34 · beginAct:42 · moveAct:75 · endAct:98 · lookT:124 · looked:125 · paceMul:126 · updLook:127 · keepUnder:129 · zoomAt:130 · panBy:131 · keys:132 · KEYDIR:133 · camKeys:134 · beginGesture:141 · moveGesture:147 · up:178 · camHome:202

## js/land.js
detTex:5 · woodT:5 · detailTex:7 · dataTex:19 · woodTex:20 · woodMat:35 · terTA:51 · terTB:51 · terU:51 · terMat:52 · DECO_CAP:97 · hsh:98 · initDeco:99 · updDeco:100

## js/life.js
ignite:5 · fireTick:11 · ROAM:48 · CAMP:49 · wallOf:50 · moveTo:51 · randGround:73 · dangerFor:80 · fleeFrom:90 · airPhysics:98 · land:105 · updFalling:139 · DEATH:149 · kill:158 · releaseTask:177 · setTask:178 · freeRes:179 · nearest:180 · chooseTask:181 · deliver:202 · runTask:203 · spreadOut:309 · updatePerson:317 · updateAnimal:394 · updWorldObjs:457 · homeT:515 · birthT:515 · travelT:515 · housing:516 · addBaby:521 · births:525 · growTable:531 · travelers:539

## js/main.js
startGame:5 · godTitle:31 · interview:51 · newGame:70 · askNew:79 · showStart:83 · last:101 · camTween:101 · stepCam:102 · frame:109 · i18nDom:124 · langSwitch:131

## js/models.js
NOFLAG:5 · LOWK:6 · roofTint:8 · makeHouse:9 · raise:11 · makeBld:17 · beamT:37 · shrineInto:39 · relicRow:50 · relicSlot:51 · buildRelics:52 · makeTrain:60 · freeG:71 · syncB:73 · animB:87 · ghostOf:106

## js/powers.js
grab:5 · plantSeed:16 · doPower:27 · bless:56 · forTiles:75 · lightning:82 · meteorImpact:117 · mugHit:161 · updMeteors:168 · updCloud:185 · partyCd:221 · party:222 · fireAcc:232 · birdT:232 · breedT:232 · spreadT:232 · sampleT:232 · musT:232 · musI:232 · update:233 · seasonFx:300

## js/quests.js
NOTHIEF:5 · qPick:6 · farSpot:7 · QT:10 · JUDGE:71 · questT:77 · updQuests:78 · lastQ:95 · spawnQuest:96 · qPos:108 · clearQ:109 · dropQuest:116 · failQuest:117 · finishQuest:122 · qPerson:135 · qGrab:151 · qLand:162 · qTool:186 · wakeLazy:200 · tapQuest:201 · focusQuest:220 · camTo:225 · cardT:228 · updCards:229 · askCard:237 · openCard:241 · tapPin:243 · answerCard:249

## js/render3d.js
fireC:5 · fireX:5 · fireTex:5 · terMesh:5 · terGeo:5 · dmy:6 · col:6 · col2:6 · WHITE:7 · canvasTex:8 · blobTex:12 · lam:15 · mesh:16 · mkI:17 · setI:23 · doneI:28 · build3D:30 · updateHeights:121 · onTerrainRedraw:128 · updFireMap:129 · rr:138 · colCache:141 · rgba:142 · shTick:150 · render3D:151 · fxTick:358 · pin:370 · COIN_MAX:378 · drawMarks:379 · drawUI:401

## js/rule.js
free:5 · bow:7 · pillar:12 · summon:15 · arrive:29 · hasLaw:36 · LAW_AT:37 · lawSlots:38 · LAW_COST:39 · openLaw:40 · proclaim:50 · decree:60 · lawT:65 · updRule:66 · pushSun:82 · sunAuto:86 · sunDone:87 · handPos:90 · handTex:95 · drawSunArc:103

## js/save.js
SAVE_KEY:4 · b64:5 · unb64:6 · r1:7 · r2:7 · TILE_ENC:9 · snapshot:11 · fromV1:38 · upSt:48 · toV3:49 · restore:54 · saveGame:81 · loadSave:86 · saveAndExit:91 · clearSave:96 · saveT:97 · autosave:98

## js/share.js
CFG:6 · SRV:7 · GOD_KEY:8 · TOKEN_KEY:8 · MYID_KEY:8 · store:9 · b64u:16 · unb64u:17 · streamBytes:18 · pack:19 · SAFE_CH:21 · safeStr:22 · safeData:23 · unpack:29 · hdr:33 · rpc:34 · LIST_N:41 · listTables:42 · token:50 · thumbnail:57 · NO_NAME:69 · lordName:70 · godName:71 · shareData:72 · uploadMine:73 · AUTO_UP:85 · upT:86 · autoUpload:87 · shareLink:92 · overlayOpen:97 · overlay:98 · openShare:99 · doShare:106 · renameLord:122 · galN:127 · openGallery:128 · readVisit:151 · enterVisit:166 · greetGuest:174 · likeIt:175 · initShareUI:181

## js/ui.js
logEl:5 · dayStr:6 · log:7 · toastT:17 · toast:18 · tipT:19 · tip:20 · discover:21 · openTools:31 · buildTools:32 · selectTool:44 · shake:52 · spend:53 · hudT:63 · setTxt:64 · setHtml:65 · moodIco:66 · updateHud:67 · updGoals:86 · updQuestUI:100 · updCardUI:109 · sheet:115 · hold:115 · openSheet:116 · closeSheet:119 · price:120 · goalKinds:121 · buildRow:122 · openBuild:132 · openInfo:140 · openRelics:155 · openMenu:161 · tryUpgrade:170 · cardQ:189 · showCard:190 · nextCard:191 · closeCard:195 · li:197 · showStage:198 · goalLine:210 · relT:211 · showRelic:212 · showBack:217 · awayLine:228 · CHAPS:230 · chapter:231 · chapterCheck:233 · chTime:237 · ending2:238 · ending:248 · floats:269 · flies:269 · floatTxt:270 · flyCoin:271 · drawFx:272 · phase:290 · darkness:291 · isNight:298 · maxFaith:299 · part:302 · updParts:306 · burst:315 · say:318

## js/world.js
NZ:6 · noiseFor:7 · genTile:8 · finishTiles:15 · newArrays:25 · TILE_ARRAYS:29 · baseWorld:30 · genWorld:42 · populate:74 · finishWorld:105 · expandBoard:115 · idx:136 · tileAt:137 · onBoard:138 · onTable:139 · groundOk:140 · newTree:141 · newRock:145 · newAnimal:146 · uniqueName:150 · newPerson:158 · terA:166 · terB:166 · terWear:166 · initTerrainCanvas:167 · C:168 · TINT:171 · seasonTint:173 · mix:174 · tileRGB:175 · renderTerrain:186
