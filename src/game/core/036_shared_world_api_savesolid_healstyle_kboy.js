root.WORLD_API = { ch1Endgame: ch1Endgame, ch1IntroHold: ch1IntroHold, ch1CardLive: function () { return !!W.ch1CardLive; }, triggerCh1Card: function () { afterOpen(); }, playHinaTaken: playHinaTakenCutscene, playStudentTaken: playStudentTakenCutscene, ch1DropPop: ch1DropPop, ch1DropItems: CH1_DROP_TABLE, playGymSmogCombo: playGymSmogCombo, ch1SmogStage: ch1SmogStage, setSmogStage: function (n) { _smogStageOverride = n; smogRender(performance.now()); return ch1SmogStage(); }, spawnDragEvent: function (idx) { var E = CH1_DRAG_EVENTS[idx | 0]; return E ? ch1DragSpawn(E) : null; }, dragEvents: CH1_DRAG_EVENTS, raceTallyBase: raceTallyBase, raceTallyHtml: raceTallyHtml, raceSheetHtml: raceSheetHtml, commentX: function (lines) { if (typeof comment === 'function') comment(lines); return root._commentState && root._commentState(); }, commentStateX: function () { return root._commentState && root._commentState(); }, commentHideX: function () { if (typeof commentHide === 'function') commentHide(); }, cineX: function (kind, d) { cine(kind, d || function () {}); }, waitX: function (ms) { return root.FFF_WAIT(ms); }, animDoneX: function (anim, fin, ms) { root.FFF_ANIMDONE(anim, fin, ms); }, commentTickX: function () { if (typeof commentTick === 'function') commentTick(); }, saveX: function () { return SAVE; }, intGoX: function (id, o) { intGo(id, o || {}); return W.inside && W.inside.id; }, walkToX: function (x, y) { var p = findPath(W.ryo.x, W.ryo.y, x, y); if (!p || !p.length) return 0; W.dlg = false; W.busy = false; W.path = p; W.goal = p[p.length - 1]; W.run = false; return p.length; }, fightX: function (ids, ctx) { fight(ids, false, ctx || { flv: 1 }); return true; }, posX: function () { return { x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), inside: W.inside && W.inside.id, ess: SAVE.ess | 0, seal: SAVE.seal | 0, enh: SAVE.enhIntro | 0 }; }, trainMatX: function () { trainMat(); return true; }, ch1HeavyNm: function (id, ctx) { return heavyLabel(id, ctx); }, dialogX: function (h, b, pt, o) { dialog(h, b, pt, o); } /* v6.0.1 tests: a plain choice box */, ambReach: function () { try { return !!(W.on && !W.dlg && !W.busy && ambCtxOk(W.forced) && ambNear(Math.max(SNK.reach, SNK.tapReach + 16))); } catch (e) { return false; } }, /* v6.0: an enemy in immediate strike reach */ ambushAct: function () { return ambushAct(); }, ambushNear: function () { return ambushNear(); }, c2Reset: function () { c2Reset(); }, pauseX: function (t) { pause(t); }, chTitleX: function (done) { chTitle(done || function () {}); }, c2RoomX: function () { return c2Room(); }, c2Start: function () { return C2W ? C2W.start.slice() : null; }, mapW: function () { return [MW, MH]; }, bindsSave: function (B) { bindsSave(B); }, pcApply: function () { pcApply(); }, slotWriteX: function (i) { slotWrite(i); }, slotLoadX: function (i) { return slotLoad(i); }, artGoX: function (k) { artGo(k); }, libGoX: function (k, at) { W.fading = false; W.dlg = false; libGo(k, at); }, libKeyX: function (k) { libS()[k] = 1; }, libPutX: function (x, y) { W.path = []; W.arrive = null; W.dlg = false; W.ryo.x = x; W.ryo.y = y; intDoorsFrame(); return { id: W.inside && W.inside.id, x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), hold: W.doorHold || '' }; }, libUseX: function () { interact(); return { id: W.inside && W.inside.id }; }, libClickX: function (x, y) { var ok = walkTo(x, y, true); return { ok: !!ok, arrive: W.arrive && W.arrive.id || '', goal: W.goal ? [Math.round(W.goal[0]), Math.round(W.goal[1])] : null }; }, c2GoX: function (k) { c2Go(k); }, placeS: place, hSlots: function () { return hSlots(); }, /* v5.1 */ dropRoll: function (k, r) { return dropRoll(k, r); }, DROPT: DROPT, c2DropT: function () { return C2DROP; }, c2StreetRoll: function (r) { return c2StreetRoll(r); }, dropEitherX: function (rar, only) { return dropEither(rar, { cards: [], cardCh: {} }, null, only); }, c2BossDrop: function (res) { return c2BossDrop(res || { cards: [] }); }, c2MiniDrop: function (res) { return c2MiniDrop(res || { cards: [] }); }, refundChar: function (C) { return refundChar(C); }, /* v6.0 */ enterCh3: function () { c3Title(); }, c3Begin: function (f) { c3Begin(f); }, c3Reset: function () { c3Reset(); }, c3Ask: function () { c3Ask(); }, c3Leave: function (n) { c3Leave(n); }, c3Station: function () { c3Station(); }, chN: function () { return chN(); }, chUse: function (n) { chUse(n); }, c3: function () { return c3Api(); }, /* v5.0 */ enterCh2: function () { c2Title(); }, c2Begin: function (f) { c2Begin(f); }, c2Go: function (k, at) { c2Go(k, at); }, c2CallFire: function () { c2CallFire(); }, c2S: function () { return c2S(); }, c2On: function () { return c2On(); }, c2W: function () { return C2W; }, c2QT: function () { return c2QT(); }, c2Act: function (a) { c2Act(a); }, c2Wake: function () { c2Wake(); }, c2Heal: function (c) { c2Heal(c); }, c2Genji: function () { c2Genji(); }, c2Sumire: function () { c2Sumire(); }, c2Punk: function () { c2Punk(); }, c2Leave: function () { c2Leave(); }, c2Cine: function () { c2Cine(); }, c2D: function () { return { /* v5.3 */ G5BAG: G5BAG, KREC: KREC, HERB: HERB, C2HERBS: C2HERBS, C2_TEA: C2_TEA, bag: c2Bag, reveal: c2GenjiReveal, genjiMenu: c2GenjiMenu, patch: c2Patch, train: c2Train, drill: c2Drill, spar: c2Spar, sparGo: c2SparGo, kettle: c2Kettle, kPlan: kPlan, kBrew: kBrew, kq: function (r, n) { W.kq = W.kq || { bandage: 1, potion: 1 }; W.kq[r] = n; kPaint(); }, kChip: function (k) { kPaint(k); }, kClose: kClose, sumireMenu: c2SumireMenu, mugShop: c2MugShop, mugBuy: c2MugBuy, cyc: c2Cyc, refresh: c2RefreshCycle, herbs: herbS, herbAdd: herbAdd, books: bookS, bookAdd: bookAdd, herbsPop: g5HerbsPop, trans: c2Trans, transOn: c2TransOn, rush: c2Rush, punk: c2Punk, bouncer: c2Bouncer, sqProx: sqProxTick, guard: sqGuardSpr, crew: c2Crew, itemsX: c2ItemsX, gk: function () { return { K: GK_C, floor: gkFloorPose, stage: gkStage }; } }; }, c2C: function () { return { C2LM: C2LM, C2LMK: C2LMK, SHOPS: SHOPS, OF_N: OF_N, OF_KEYS: OF_KEYS, MUS_CRED: MUS_CRED, CXD: CXD, BOND_Q: BOND_Q, seals: c2Seals, open: c2LmOpen, door: c2DoorOf, boss: c2LmBoss, bossUp: c2BossUp, seal: c2LmSeal, roof: c2RoofCine, hideAt: c2HideAt, shop: c2Shop, shopClose: shopClose, buy: shopBuy, shopWhy: shopWhy, shopLeft: shopLeft, ofWear: ofWear, ofEq: ofEq, ofOpen: ofOpen, ofOwned: ofOwned, locksT: c2LocksT, locksStart: c2LocksStart, walk: c2Walk, act: c2ActC, amb: function (v) { return ambTry(v || 'test'); }, gearS: gearS, hidFrom: hidFrom, qDetail: function (id) { return c2QDetail(id, {}); } }; }, /* v5.2 */ c2X: function () { return { C2CREW: C2CREW, C2SQ: C2SQ, C2SQ_IDS: C2SQ_IDS, C2K: C2K, C2TALIS: C2TALIS, C2HP3: C2HP3, C2_INTEL: C2_INTEL, C2Q: C2Q, CXD: CXD, sq: c2Sq, sqTalk: c2SqTalk, sqStart: c2SqStart, sqKill: c2SqKill, sqItemAct: c2SqItemAct, sqTurnIn: c2SqTurnIn, sqDetail: function (id) { return c2SqDetail(id, {}); }, qDetail: function (id) { return c2QDetail(id, {}); }, targets: c2Targets, turfDown: c2TurfDown, turfN: c2TurfN, talis: c2Talis, crews: c2Crews, respawn: c2Respawn, callout: c2Callout, tense: function () { return !!W.c2tense; }, sideRows: c2SqRows }; }, /* v5.1 test hooks */ c2Map: function () { return c2Map(); }, chapterCard: function () { chapterCard(); }, surfaceAt: function (x, y) { return surfaceAt(x, y); }, INT: INT, /* v4.72 */ cafBondT: function () { cafBondScene(); }, artBondT: function () { artBondScene(); }, celLoop: celLoop, celLoops: function () { return CEL_LOOPS; }, PT: PT, NM: NM, /* v4.71 */ gymBossT: function () { gymBoss(); }, gkSpr: function () { return gkSpr(); }, pairKneel: function (on) { pairKneel(on); }, gymWalkIn: function () { return gymWalkIn(); }, GK_FIN: GK_FIN, /* v4.70 */ libPostT: function (cb) { libPost(cb); }, aoiDullOk: function (st) { return aoiDullOk(st); }, AOI_DULL: AOI_DULL, eatFx: eatFx, vendFx: vendFx, fldBondSceneT: function () { fldBondScene(); }, fldBossT: function (o) { fldBoss(o); }, fldSlotProp: function (id) { return fldSlotProp(id); }, FLDG: FLDG, CAFG: CAFG, GYMG: GYMG, LIBG: LIBG, ARTG: ARTG, BOND_TXT: BOND_TXT, BANTER: BANTER, QTALK_MZ: QTALK_MZ, LIB_SC: LIB_SC, ART_SC: ART_SC, FLD_SC: FLD_SC, camAt: camAt, artBackT: function (w, st) { artBack(w, st); }, back: function (w, st) { back(w, st); }, libNpcT: function (k, id) { libNpc(k, id); }, IMG: IMG,  qFix: function () { qFix(); }, intGo: function (id, o) { intGo(id, o); }, intActT: function (a) { intAct(a); }, stuTalkT: function (s) { stuTalk(s); }, artPortAskT: function () { artPortAsk(); }, artActT: function (a) { artAct(a); }, cafGo: function (k, at) { cafGo(k, at); }, cafActT: function (a) { cafAct(a); }, cafS: function () { return cafS(); }, cafPostT: function () { cafPost(); }, fldGo: function (k, at) { fldGo(k, at); }, fldCueOut: function () { fldCueOut(); }, fldActT: function (a) { fldAct(a); }, fldS: function () { return fldS(); }, fldPostT: function (cb) { fldPost(cb); }, fldDone: function () { return fldDone(); }, FLDG: FLDG, gymGo: function (k, at) { gymGo(k, at); }, gymActT: function (a) { gymAct(a); }, gymS: function () { return gymS(); }, gymDone: function () { return gymDone(); }, GYMG: GYMG, qReady: function () { return qReady(); }, artPostT: function (cb) { artPost(cb); }, artNpcT: function (id) { artNpc(artRoom(), id); }, bxpPop: bxpPop, intSaveAt: intSaveAt, intRestore: intRestore, dgRestK: dgRestK, roomIn: roomIn, tagsBuild: tagsBuild, autoOn: autoOn, autoSet: autoSet, autoMs: autoMs, scene: scene, SODA_IND: SODA_IND, CXD: CXD, SODA_BF: SODA_BF, sodaTap: sodaTap, drinkSoda: drinkSoda, ARTG: ARTG, artGo: artGo, artS: artS, artMurN: artMurN, artRoom: artRoom, TEMPO: TEMPO, CHASE: CHASE, chaseSpd: chaseSpd, chaseFar: chaseFar, keyUse: keyUse, scriptedFight: scriptedFight, SCR: SCR, boardLines: boardLines, ORDERS: ORDERS, qBeat: qBeat, qCur: qCur, qStart: qStart, qList: qList, qEnsure: qEnsure, qReady: qReady, QSTU: QSTU, NURSE_TXT: NURSE_TXT, hitSched: hitSched, HITMAN: HITMAN, TITLE: TITLE, titleT: titleT, sLock: sLock, dropFor: dropFor, swapTap: swapTap, curNote: curNote, PTABS: PTABS, SETP: SETP, LEGT: LEGT, refundChar: refundChar, dropEither: dropEither, viewOf: viewOf, ENTS: ENTS, entOf: entOf, entUse: entUse, entIn: entIn, entNear: entNear, hideAt: hideAt, HIDE: HIDE, beatRoute: beatRoute, trainEnter: trainEnter, fight: fight, libEnter: libEnter, gearPaint: gearPaint, runUp: runUp, runUpTarget: runUpTarget, libS: libS, libKeyHud: libKeyHud, keyPick: keyPick, useHeal: useHeal, roomVendAct: roomVendAct, buyBandage: buyBandage, eatFood: eatFood, AID: AID, HITEM: HITEM, intAct: intAct, zoneOf: zoneOf, HOMES: HOMES, AMB: AMB, VMS: VMS, CUT: CUT, OPEN_R: OPEN_R, NURSE_PATH_R: NURSE_PATH_R, openAway: openAway, nurseAt: nurseAt, place: place, cine: cine, cineCharge: cineCharge, kneelCut: kneelCut, CIN: CIN, knStand: knStand, healAnim: healAnim, nurseAnim: nurseAnim, patOn: patOn, patOff: patOff, roomBullies: roomBullies, NANIM: NANIM, celKneel: celKneel, mbSprite: mbSprite, hurtPlay: hurtPlay, lieEl: lieEl, ambDown: ambDown, kneelers: kneelers, LIEC: LIEC, animWalk: animWalk, SHEETCOLS: shCols, frameBg: frameBg, rdyOn: rdyOn, rdyOff: rdyOff, BOND_NURSE: BOND_NURSE, bondPathKey: bondPathKey, pathLines: pathLines, nurseTxt: nurseTxt, cafBossLines: cafBossLines, LIB_BOND: LIB_BOND, BOND_REACT: BOND_REACT, endingLines: endingLines, QTALK_MZ_TAIL: QTALK_MZ_TAIL, V640_LOSS_SAY: V640_LOSS_SAY, c2RoofLines: c2RoofLines, CAF_SC: CAF_SC, cxLvInfo: cxLvInfo, bullyLvRange: bullyLvRange, ambSees: ambSees, ambOkTap: ambOkTap, sprite: sprite, bwSheet: bwSheet, bwDir: bwDir, waddle: waddle, LV: LV, SNK: SNK, AMBA: AMBA, playerLv: playerLv, foeLv: foeLv, tierOf: tierOf, ambTry: ambTry, ambTap: ambTap, ambStrike: ambStrike, ambSide: ambSide, ambFx: ambFx, ambOkFoe: ambOkFoe, ambCtxOk: ambCtxOk, AW: AW, calmAt: calmAt, engage: engage, NOTICE: NOTICE, seeK: seeK, losClear: losClear, mkRoute: mkRoute, talkPair: talkPair, okSee: okSee, okOut: okOut, grpLeave: grpLeave, stickStep: stickStep, okAt: okAt, gridNow: function () { return { CELL: CELL, GW: GW, GH: GH, MW: MW, MH: MH, GRID: GRID }; }, toast: toast, miniScene: miniScene, helpTip: helpTip, tipsOn: tipsOn, HELP: HELP, intro: intro, known: known, CXD: CXD, BOND_TXT: BOND_TXT, KN_ART: KN_ART, DGS: DGS, DGYM: DGYM, dgOn: dgOn, dgEnter: dgEnter, dgAct: dgAct, eatFood: eatFood, FOODS: FOODS, FOOD: FOOD, GEAR: GEAR, gearFind: gearFind, gearSet: gearSet, gearHide: gearHide, gearS: gearS, gearOpen: gearOpen, gearPst: gearPst, gearEq: gearEq, gearFx: gearFx, gearVis: gearVis, gearPt: gearPt, gfindShow: gfindShow, gfindClose: gfindClose, gearTry: gearTry, gearGate: gearGate, gearTempoOk: gearTempoOk, gearLampEarned: gearLampEarned, gearLampHint: gearLampHint, artPhonesHint: artPhonesHint, artPhonesStill: artPhonesStill, artFreeLines: artFreeLines, artTalkLines: artTalkLines, libLampLines: libLampLines, gearCapCheck: gearCapCheck, gearCapOnWin: gearCapOnWin, cafMaybeShiny: cafMaybeShiny, GYMG: typeof GYMG !== 'undefined' ? GYMG : null, CAFG: typeof CAFG !== 'undefined' ? CAFG : null, FLDG: typeof FLDG !== 'undefined' ? FLDG : null, hasNewGear: hasNewGear, gearMarkSeen: gearMarkSeen, gearSeenInit: gearSeenInit, gearViewSlot: gearViewSlot, gearSeenPersist: gearSeenPersist, gearPop: gearPop, savesMenu: savesMenu, slotWrite: slotWrite, slotLoad: slotLoad, slotRead: slotRead, slotSum: slotSum, slotDel: slotDel, inSafe: inSafe, gymSide: gymSide, LIBG: LIBG, LIBP: LIBP, libS: libS, libGo: libGo, libAct: libAct, libLocked: libLocked, libVend: libVend, libBuySoda: libBuySoda, libVmLeft: libVmLeft, libUnp: libUnp, LIB_FOES: LIB_FOES, dgFoes: function () { return (W.dgF || []).map(function (f) { return { key: f.key, x: f.s.x, y: f.s.y }; }); },  pingTarget: pingTarget, questTargets: function (a) { return questTargets(a); }, qIsOff: function (id) { return qIsOff(id); }, qSetOff: function (id, o) { qSetOff(id, o); }, questDetail: function (id) { return questDetail(id); }, nurseMarkKind: function () { return nurseMarkKind(); }, sqSig: function () { return sqSig(); }, sqPropsSync: function () { sqPropsSync(); }, sqTalkT: function (n, s) { return sqTalk(n, s); }, sqTurnIn: function (id, cb) { sqTurnIn(id, cb); }, sqEssence: function (n, r) { return sqEssence(n, r); }, sqTags: function () { return (W.tagL || []).map(function (t) { return { key: t.key, lab: t.lab, qm: t.qm || '', ax: t.ax, ay: t.ay, px: t.px, py: t.py, sqp: t.sqp || '' }; }); }, pingOn: pingOn, setPing: setPing, CHAIN: CHAIN, settle: settle, bondAsk: bondAsk, bondPane: bondPane, HITEM: HITEM, dropSpot: dropSpot, interact: interact, stickFree: stickFree, tagDefs: tagDefs, tagNear: tagNear, tagTap: tagTap, tagUse: tagUse, exitAt: exitAt, intRestore: intRestore, intSaveAt: intSaveAt, ctlMode: ctlMode, setCtl: setCtl, STK: STK, roomEnter: roomEnter, INT: INT, intGo: intGo, intExit: intExit, intAct: intAct, intSpotAt: intSpotAt, free: function (x, y) { var c = cellOf(x, y); return free(c[0], c[1]); }, actPlay: actPlay, actStop: actStop, ACTROW: ACTROW, dialog: dialog, cxNote: cxNote, roomOpen: roomOpen, roomLeave: roomLeave, rmAct: rmAct, nurseDone: nurseDone, told: told, boardLines: boardLines, ROOM: ROOM, NURSE_TXT: NURSE_TXT, chTitle: chTitle,  syncMinis: syncMinis, camera: camera, ngPlus: function (mode) { var o = v640NgBase(); if (mode === 'refund') o.enh = 'fresh'; if (mode === 'fresh') o = v640NgFresh(); return v640NgStart(o); } /* old API name: keep / refund / fresh */, spiritDialog: spiritDialog, syncWardens: syncWardens, gkStage: gkStage, goukiDown: goukiDown, chapterEnd: chapterEnd, chapterCard: chapterCard, pause: pause, typewrite: typewrite, crowdGone: crowdGone, relaysDown: relaysDown, switchChar: switchChar, settle: settle, hall: hall, vend: vend, buySoda: buySoda, buyTrainSoda: buyTrainSoda, trainVendAct: trainVendAct, drinkSoda: drinkSoda, sodaMenu: sodaMenu, sodaTap: sodaTap, vmTap: vmTap, nurseAt: nurseAt, ryoBark: ryoBark, RYO_BARK: RYO_BARK, RYO_MINI: RYO_MINI, RYO_MINI_P: RYO_MINI_P, RYO_GYM: RYO_GYM, RYO_GYM_P: RYO_GYM_P, MINI: MINI, sodaN: sodaN, beaten: beaten, useHeal: useHeal, healDrops: healDrops, VMS: VMS, SODA: SODA, SODAS: SODAS, HITEM: HITEM, syncVend: syncVend, bossQuiet: bossQuiet, GCROWD: GCROWD, GRESP: GRESP, crowdN: crowdN, nobr: nobr, PAN: PAN, SCENES: SCENES, LIB_SC: LIB_SC, ryoPt: ryoPt, crowdZone: crowdZone, crowds: crowds, ringPts: ringPts, CROWDS: CROWDS, AMB: AMB, ambCheck: ambCheck, nearSafe: nearSafe, PLACES: PLACES, crowdOne: crowdOne, CROWD_TALK: CROWD_TALK, okRing: okRing, infirmary: infirmary, rest: rest, nurseHeal: nurseHeal, lvShow: lvShow, lvDefer: lvDefer, lvCalm: lvCalm, lvQueue: lvQueue, hallbEarlyExit: hallbEarlyExit, cafBondEarlyExit: cafBondEarlyExit, fldBondEarlyExit: fldBondEarlyExit, partyCheer: partyCheer, healCost: healCost, freeLeft: freeLeft, save: save, reset: reset, enter: enter, walkTo: walkTo, W: W, SAVE: function () { return SAVE; }, findPath: findPath, walkableAt: walkableAt, encounter: function (id) { var p = PLACES.find(function (q) { return q.id === id; }); encounter(p || PLACES[1]); }, toScreen: function (x, y) { var r = view.getBoundingClientRect(); return { x: r.left + (x - W.cam.x) * W.S, y: r.top + (y - W.cam.y) * W.S }; }, places: PLACES, resume: function () { enter(true); }, SP: SP, MAXHP: MAXHP, spawnRoamer: spawnRoamer, hud: hud, MINIS: MINIS, miniDialog: function (id) { miniDialog(miniOf(id)); }, spawnK: spawnK, zoneOf: zoneOf, goukiK: goukiK, joinWarn: joinWarn, gymDialog: function () { gymDialog(); }, gkFight: function () { gkFight(); }, gkCallOut: function () { gkCallOut(); }, dblUnlocked: function () { return dblUnlocked(); }, gkFinaleMid: function () { gkFinaleMid(); }, gkFinaleBond: function () { gkFinaleBond(); }, gkFinPunch: function (cb) { gkFinPunch(cb); }, dgShouldSpawn: function (d, m) { return typeof dgShouldSpawn === 'function' ? dgShouldSpawn(d, m) : true; }, dgRefilled: function (d) { return typeof dgRefilled === 'function' && dgRefilled(d); }, dgMarkRefill: function (d) { if (typeof dgMarkRefill === 'function') dgMarkRefill(d); }, sqState: function (id) { return typeof sqState === 'function' ? sqState(id) : null; }, sqEnsureAll: function () { if (typeof sqEnsureAll === 'function') sqEnsureAll(); }, sqStart: function (id) { if (typeof sqStart === 'function') sqStart(id); }, sqGiveItem: function (id) { return typeof sqGiveItem === 'function' && sqGiveItem(id); }, SIDEQ: function () { return typeof SQDEF !== 'undefined' ? SQDEF : null; }, gkLoopFight: function () { gkLoopFight(1); }, gkReviveAgain: function (st) { gkReviveAgain(st || {}); }, relaysDown: relaysDown, GYM: GYM, HOMES: HOMES, scene: scene, talkP1: talkP1, talkP2: talkP2, talkP3: talkP3, WD: WD, surfaceAt: surfaceAt, libEnterAV: libEnterAV, doorLip: doorLip, reachSide: reachSide, rectDist: rectDist, doorNear: function () { return doorNear(); } };
root.WORLD_API.freshEnter = function () { try { localStorage.removeItem('fff_world'); } catch (e) {} titleReset(); enter(false); };
root.WORLD_API.reloadEnter = function () { if (typeof wvZoomClear === 'function') wvZoomClear(); titleReset(); enter(true); };
root.WORLD_API.ch1DragRescuedCount = ch1DragRescuedCount;
root.WORLD_API.ch1DragAllRescued = ch1DragAllRescued;
root.WORLD_API.ch1TrainRewardCheck = ch1TrainRewardCheck;
root.WORLD_API.ch1TrainRewardRun = ch1TrainRewardRun;
root.WORLD_API.ch1DragPlayNextPA = ch1DragPlayNextPA;
root.WORLD_API.ch1NearSmog = ch1NearSmog;
root.WORLD_API.dgPop = dgPop;
/* v6.5.29 toast fx + hooks (world closure) */
/* v6.5.29 \u2014 Ch1/Ch2 toast replacements + fading material pair counters. */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function chNow() {
    try { if (typeof chN === 'function') return chN() | 0; } catch (e) {}
    return 1;
  }
  function worldEl() {
    return document.getElementById('world') || document.body;
  }

  window.vitFlo = function vitFlo(kind, n) {
    n = n | 0;
    if (!n) return;
    var st = document.getElementById('wstat');
    var flash = kind === 'sp' ? 'spflash' : 'heal';
    if (st) {
      st.classList.remove(flash);
      void st.offsetWidth;
      st.classList.add(flash);
    }
    var host = worldEl();
    var wr = host.getBoundingClientRect();
    var row = kind === 'bond' ? (document.querySelector('#wstat .wlv') || document.querySelector('#wstat .wvit')) : document.querySelector(kind === 'sp' ? '#wstat .wsp2, #wstat .wsp, #wstat .sp' : '#wstat .whp');
    var el = document.createElement('div');
    el.className = 'wvitflo ' + (kind === 'sp' ? 'sp' : kind === 'bond' ? 'bond' : 'hp');
    el.textContent = kind === 'bond' ? ('Bond +' + n) : ((n > 0 ? '+' : '') + n + (kind === 'sp' ? '' : ' HP'));
    /* sit just to the right of the #wstat card so +N HP never covers the 46/46 numerals */
    var box = st ? st.getBoundingClientRect() : null;
    if (box && row) {
      var r = row.getBoundingClientRect();
      el.style.left = Math.round(box.right - wr.left + 10) + 'px';
      el.style.top = Math.round(r.top - wr.top - 2) + 'px';
    } else if (row) {
      var r2 = row.getBoundingClientRect();
      el.style.left = Math.round(r2.right - wr.left + 24) + 'px';
      el.style.top = Math.round(r2.top - wr.top - 2) + 'px';
    } else {
      el.style.left = '72px';
      el.style.top = '52px';
    }
    host.appendChild(el);
    var gone = function () {
      if (el.parentNode) el.remove();
      if (st) st.classList.remove(flash);
    };
    el.addEventListener('animationend', gone);
    setTimeout(gone, 1000);
  };

  function matPairOf(k) {
    if (k === 'gauze' || k === 'tape') return ['gauze', 'tape'];
    if (k === 'leaf' || k === 'ginger') {
      var taught = false;
      try { taught = !!(typeof SAVE !== 'undefined' && SAVE.craft && SAVE.craft.potion); } catch (eP) {}
      return taught ? ['leaf', 'ginger'] : [k];
    }
    return k ? [k] : [];
  }
  function matBox() {
    var host = worldEl();
    var box = document.getElementById('wmats');
    if (!box) {
      box = document.createElement('div');
      box.id = 'wmats';
      host.appendChild(box);
    } else if (box.parentNode !== host) {
      host.appendChild(box);
    }
    return box;
  }
  window.matPairOf = matPairOf;
  window.matHud = function matHud(tickK, opts) {
    opts = opts || {};
    var keys = opts.pair || (tickK ? matPairOf(tickK) : []);
    var box = matBox();
    var html = '';
    keys.forEach(function (k) {
      var n = 0;
      try { n = (typeof herbN === 'function') ? (herbN(k) | 0) : 0; } catch (e0) {}
      var ic = (typeof herbSvg === 'function') ? herbSvg(k) : '';
      html += '<span class="mchip' + (tickK === k ? ' tick' : '') + '" data-k="' + k + '">' + ic + '<b>' + n + '</b></span>';
    });
    box.innerHTML = html;
    if (tickK) {
      var chip = box.querySelector('.mchip[data-k="' + tickK + '"]');
      if (chip) {
        chip.addEventListener('animationend', function () { chip.classList.remove('tick'); });
      }
    }
    return box;
  };

  window.matFlo = function matFlo(k, n) {
    n = n | 0;
    if (!n || !k) return;
    var box = window.matHud(k, { pair: matPairOf(k) });
    var chip = box && box.querySelector('.mchip[data-k="' + k + '"]');
    if (chip) {
      var oldF = chip.querySelector('.mflo');
      if (oldF) oldF.remove();
      var f = document.createElement('i');
      f.className = 'mflo';
      f.textContent = (n > 0 ? '+' : '') + n;
      chip.appendChild(f);
      var gone = function () { if (f.parentNode) f.remove(); };
      f.addEventListener('animationend', gone);
      setTimeout(gone, 1000);
    }
    box.classList.remove('out');
    void box.offsetWidth;
    box.classList.add('on');
    if (window._matHold) clearTimeout(window._matHold);
    if (window._matOut) clearTimeout(window._matOut);
    var hold = (typeof window !== "undefined" && window.FFF_MAT_HOLD != null) ? window.FFF_MAT_HOLD : 2000;
    var fade = (typeof window !== "undefined" && window.FFF_MAT_FADE != null) ? window.FFF_MAT_FADE : 400;
    window._matHold = setTimeout(function () {
      box.classList.add('out');
      box.classList.remove('on');
      window._matOut = setTimeout(function () {
        if (!box.classList.contains('on')) {
          box.innerHTML = '';
          box.classList.remove('out');
        }
      }, fade);
    }, hold);
  };

  window.nurseSay = function nurseSay(line) {
    line = String(line == null ? '' : line);
    if (!line) return;
    var host = worldEl();
    var old = document.getElementById('wnursebub');
    if (old) old.remove();
    var bub = document.createElement('div');
    bub.id = 'wnursebub';
    var face = document.createElement('i');
    face.className = 'nb-face';
    try {
      var u = (typeof nursePtUrl === 'function' && nursePtUrl()) || ((typeof ptPaintUrl === 'function') && ptPaintUrl('nurse', 'neutral')) || '';
      if (u) face.style.backgroundImage = 'url(' + u + ')';
      else {
        var n = document.querySelector('.rn-nurse, .int-nurse, [data-who="nurse"]');
        var bg = n && window.getComputedStyle(n).backgroundImage;
        if (bg && bg !== 'none') face.style.backgroundImage = bg;
        else if (typeof IMG !== 'undefined' && (IMG.nurse_fig || IMG.nurse)) {
          face.style.backgroundImage = 'url(' + (IMG.nurse_fig || IMG.nurse) + ')';
        }
      }
    } catch (e1) {}
    face.style.backgroundSize = '150%';
    face.style.backgroundPosition = '50% 4%';
    var name = (typeof nurseLabel === 'function') ? nurseLabel() : ((typeof NURSE_NAME !== 'undefined' && NURSE_NAME) ? NURSE_NAME : 'Shiraishi-sensei');
    bub.innerHTML = '<div class="nb-body"><b class="nb-name">' + esc(name) + '</b><p>' + esc(line) + '</p></div><i class="nb-tail"></i>';
    bub.insertBefore(face, bub.firstChild);
    host.appendChild(bub);
    try {
      var wr = host.getBoundingClientRect();
      var el = document.querySelector('.rn-nurse, .int-nurse, [data-who="nurse"]');
      if (el) {
        var r = el.getBoundingClientRect();
        var left = r.left - wr.left + r.width * 0.15;
        var top = r.top - wr.top - 84;
        bub.style.left = Math.max(8, Math.min(left, wr.width - 230)) + 'px';
        bub.style.top = Math.max(8, top) + 'px';
      }
    } catch (e2) {}
    var tf = document.getElementById('wtoast');
    if (tf) { tf.classList.remove('go'); tf.textContent = ''; }
    var gone = function () { if (bub.parentNode) bub.remove(); };
    bub.addEventListener('animationend', gone);
    setTimeout(gone, 3400);
  };

  var V630_LINE = {
    gauze: 'Dressing ingredient, with medical tape.',
    tape: 'Gauze + tape = a 20% dressing, once the nurse has taught it.',
    leaf: 'Potion ingredient. Dr. Tsukikage sells it, and it grows in town.',
    ginger: 'Potion ingredient. Foraged near the water.'
  };

  window.v630ShowMats = function v630ShowMats(kinds, where) {
    kinds = (kinds || []).slice();
    where = where || 'First-aid kit';
    var i = 0;
    function show() {
      if (i >= kinds.length) return;
      var k = kinds[i++];
      var more = i < kinds.length;
      var icon = (typeof herbSvg === 'function') ? herbSvg(k) : '';
      var name = (typeof PH_MAT !== 'undefined' && PH_MAT[k]) || k;
      var html = '<div class="frow">' + icon + '<div><b>Found: ' + name + '</b><small>Crafting material \u00b7 ' + esc(where) + '</small><p>' + (V630_LINE[k] || '') + '</p></div></div>';
      dialog(html, [['OK', more ? function () { setTimeout(show, 40); } : null, 'hot']]);
      var d = document.getElementById('wdlg');
      if (d) d.classList.add('fcard');
    }
    var started = false;
    var start = function () { if (started) return; started = true; show(); };
    if (typeof actPlay === 'function') {
      try {
        if (!actPlay('pick', null, start)) start();
        else setTimeout(start, 280);
      } catch (e0) { start(); }
    } else start();
  };

  window.hpFullBanter = function hpFullBanter() {
    var who = (typeof SAVE !== 'undefined' && SAVE.act === 'aoi') ? 'aoi' : 'ryo';
    var line = who === 'aoi'
      ? "I'm at full strength. Save the dressing."
      : "I'm fine. Save the gauze for later.";
    if (typeof comment === 'function') comment([who, line]);
  };

  window.healTileSync = function healTileSync() {
    var full = false;
    try { full = typeof SAVE !== 'undefined' && typeof MAXHP === 'number' && (SAVE.hp | 0) >= MAXHP; } catch (e) {}
    var nodes = document.querySelectorAll('#wbag .phq[data-k], #wbag button[data-k]');
    for (var i = 0; i < nodes.length; i++) {
      var b = nodes[i];
      var k = b.getAttribute('data-k');
      if (!k || k === 'later') continue;
      if (b.classList.contains('lock') || b.classList.contains('blank')) continue;
      if (full) { b.classList.add('full'); b.disabled = true; b.setAttribute('aria-disabled', 'true'); }
      else {
        b.classList.remove('full');
        if (!b.classList.contains('off') && !b.classList.contains('lock') && !b.classList.contains('blank')) {
          b.disabled = false; b.removeAttribute('aria-disabled');
        } else { b.disabled = true; b.setAttribute('aria-disabled', 'true'); }
      }
    }
  };

  function kitPlace() {
    var loc = document.getElementById('wloc');
    var n = loc && loc.textContent && String(loc.textContent).replace(/\s+/g, ' ').trim();
    if (n && n.length && n.length < 72) return n + ' kit';
    return 'First-aid kit';
  }

  function hideKitSprite() {
    if (typeof W !== 'undefined' && W.libKit && W.libKit.el) {
      var e = W.libKit.el;
      e.classList.add('out');
      setTimeout(function () { if (e.parentNode) e.remove(); }, 500);
      W.libKit = null;
    }
  }

  /* ---- replace live kit / craft / bag helpers (last assignment wins) ---- */
  if (typeof phOpenKit === 'function') {
    phOpenKit = function (S, kit, id, evn) {
      if (!kit) return;
      if (S.kit[id] && !S.kit[id].length) {
        try { ev(evn + id + ':empty'); } catch (e0) {}
        return;
      }
      var left = S.kit[id] ? phAsMats(S.kit[id]) : phAsMats((root.FFF_SUP && root.FFF_SUP.kitCab[id]) ? root.FFF_SUP.safeGive(id, kit) : kit.give); /* v6565-supplyrooms: the safe-room kit piece comes from the per-save layout */
      var got = [];
      left.forEach(function (k) { phMatAdd(k, 1); got.push(k); });
      S.kit[id] = [];
      save();
      if (typeof W !== 'undefined') W.tagSig = '';
      hud();
      hideKitSprite();
      try { ev(evn + id + ':' + got.join(',')); } catch (e1) {}
      /* v6.5.36: no Found-card dialog; phMatAdd already fires matFlo. */
    };
  }

  if (typeof phQuick === 'function') {
    var _phQuick = phQuick;
    phQuick = function () {
      _phQuick();
      var bg = document.getElementById('wbag');
      if (bg) {
        var lock = bg.querySelector('.phq.lock, .phq[data-k="later"]');
        if (lock) {
          lock.setAttribute('disabled', 'disabled');
          lock.setAttribute('aria-disabled', 'true');
          lock.removeAttribute('data-k');
        }
        var offs = bg.querySelectorAll('.phq.off');
        for (var i = 0; i < offs.length; i++) {
          offs[i].setAttribute('disabled', 'disabled');
          offs[i].setAttribute('aria-disabled', 'true');
        }
      }
      try { window.healTileSync(); } catch (e) {}
    };
  }

  if (typeof phCraft === 'function') {
    phCraft = function () {
      if (typeof W !== 'undefined') W.phQty = W.phQty || { dress: 1, potion: 1 };
      var craft = (typeof SAVE !== 'undefined' && SAVE.craft) || {};
      var recs = [
        { id: 'dress', n: '20% Healing Dressing', pct: 20, need: [['gauze', 1], ['tape', 1]], out: 'dress', ok: !!craft.dress, note: 'Nurse Shiraishi taught this. 1 Clean Gauze + 1 Medical Tape.' },
        { id: 'potion', n: 'Kampo Potion', pct: 25, need: [['leaf', 1], ['ginger', 1]], out: 'potion', ok: !!craft.potion, note: 'Dr. Tsukikage taught this. 1 Mugwort Leaf + 1 Ginger Root. A Fine drink heals 35%.' }
      ];
      var h = '<div class="ph-sheet">';
      recs.forEach(function (R) {
        var q = Math.max(1, W.phQty[R.id] | 0), cap = phCraftMax(R.need), have = phCount(R.out), lesson = W.v630Lesson === R.id;
        var taught = R.ok || lesson;
        if (taught && q > Math.max(1, cap)) q = Math.max(1, cap);
        W.phQty[R.id] = q;
        var cls = 'rec';
        if (!taught) cls += ' lock';
        else if (cap < 1) cls += ' short';
        if (lesson) cls += ' on';
        h += '<article class="' + cls + '"><b>' + (HITEM[R.out] ? HITEM[R.out].ic + ' ' : '') + R.n + '</b><p>Restores ' + R.pct + '% max HP</p><p class="dim">' + R.note + '</p>';
        R.need.forEach(function (n) { h += '<p>' + phEsc(PH_MAT[n[0]]) + ' \u00b7 ' + phMatN(n[0]) + ' owned \u00b7 ' + (n[1] * q) + ' needed</p>'; });
        if (!taught) {
          h += '<p class="dim">\ud83d\udd12 Not yet taught</p></article>';
          return;
        }
        if (R.out === 'dress' && dressRoom() < 1) {
          h += '<p class="dim">Dressing bag is full (' + DRESS_CAP + '). Use one before you wrap another. Your gauze and tape keep.</p></article>';
          return;
        }
        if (cap < 1) {
          h += '<p class="dim">Need ingredients</p></article>';
          return;
        }
        var dis = '';
        h += '<div class="qty"><button type="button" class="qend" data-a="qmin" data-r="' + R.id + '"' + dis + '>Min</button><button type="button" data-a="q" data-r="' + R.id + '" data-d="-1">\u2212</button><b>' + q + '</b><button type="button" data-a="q" data-r="' + R.id + '" data-d="1">+</button><button type="button" class="qend qmax" data-a="qmax" data-r="' + R.id + '"' + dis + '>Max</button></div>';
        h += '<p class="dim">Makes ' + q + ' \u00b7 In bag ' + have + ' \u2192 ' + (have + (cap >= q ? q : 0)) + ' \u00b7 Max ' + cap + '</p>';
        var word = R.id === 'potion' ? (q > 1 ? 'potions' : 'potion') : (q > 1 ? 'dressings' : 'dressing');
        var ready = cap >= q;
        h += '<button type="button" class="ph-use" data-a="craft" data-r="' + R.id + '"' + (ready ? '' : ' disabled') + '>' + (ready ? 'Craft ' + q + ' ' + word : 'Need ingredients') + '</button></article>';
      });
      h += '</div>';
      return h;
    };
  }

  if (typeof phDoCraft === 'function') {
    var _phDoCraft = phDoCraft;
    phDoCraft = function (id) {
      var t0 = toast;
      toast = function () {};
      try { return _phDoCraft(id); }
      finally { toast = t0; }
    };
  }

  if (typeof phUseType === 'function') {
    var _phUseType = phUseType;
    phUseType = function (k) {
      if (k === 'later') return false;
      if (typeof gkHealLocked === 'function' && gkHealLocked()) {
        try { AU.play('tap'); } catch (e0) {}
        if (typeof comment === 'function') comment(['ryo', 'Not during this.']);
        try { ev('world:heal:locked:gouki'); } catch (e1) {}
        return false;
      }
      var i = (SAVE.heal || []).indexOf(k);
      if (i < 0) return false;
      return useHeal(i);
    };
  }

  if (typeof hud === 'function') {
    var _hud = hud;
    hud = function () {
      var r = _hud.apply(this, arguments);
      try { window.healTileSync(); } catch (e) {}
      return r;
    };
  }

  /* Ch1/Ch2 toast backstop: only a short keep-list may still raise #wtoast. */
  if (typeof toast === 'function') {
    var _toast = toast;
    var KEEP = ['Could not save', 'Empty pack', 'Energy upgrades now have', 'Upgrade items are now yen', 'New lesson at Genji', '¥5 in the dirt.', 'Need mugwort seeds.', 'Dressing bag is full', 'Sota\u2019s key turns', 'Got: Kitsune BOY handheld', 'Not with them on you.']; /* sodagift: Sota's Ramunes (and spot d's); hhbroke: Kitsune BOY x2; v6.5.38; v6563 garden toasts; sun1-faculty: the Staff Room annex beats */
    var MAT_TOAST_RX = /^\s*(\+\s*\d+\s*(Clean\s+)?(Gauze|Medical Tape|Tape)\b|First-aid kit:)/i; /* tapefx: gauze/tape pickups are badge-only, every chapter */
    toast = function (t) {
      var s = String(t == null ? '' : t);
      if (MAT_TOAST_RX.test(s)) { try { ev('world:toast:blocked:mat:' + s); } catch (eM) {} return; }
      if (chNow() <= 2) {
        var keep = false;
        for (var i = 0; i < KEEP.length; i++) if (s.indexOf(KEEP[i]) >= 0) { keep = true; break; }
        if (!keep) {
          try { ev('world:toast:blocked:' + s); } catch (e0) {}
          return;
        }
      }
      return _toast(s);
    };
  }


  if (typeof herbAdd === 'function' && !herbAdd._matWrap) {
    var _herbAdd = herbAdd;
    herbAdd = function (k, n) {
      var r = _herbAdd.apply(this, arguments);
      if ((n | 0) > 0) try { window.matFlo(k, n | 0); } catch (eH) {}
      return r;
    };
    herbAdd._matWrap = 1;
  }
  if (typeof phMatAdd === 'function' && !phMatAdd._matWrap) {
    var _phMatAdd = phMatAdd;
    phMatAdd = function (k, n) {
      var r = _phMatAdd.apply(this, arguments);
      if ((n | 0) > 0) try { window.matFlo(k, n | 0); } catch (eP) {}
      return r;
    };
    phMatAdd._matWrap = 1;
  }

  try {
    if (typeof WORLD_API === 'object' && WORLD_API) {
      WORLD_API.vitFlo = window.vitFlo;
      WORLD_API.matFlo = window.matFlo;
      WORLD_API.matHud = window.matHud;
      WORLD_API.matPairOf = window.matPairOf;
      WORLD_API.nurseSay = window.nurseSay;
      WORLD_API.v630ShowMats = window.v630ShowMats;
      WORLD_API.hpFullBanter = window.hpFullBanter;
      WORLD_API.hud = hud;
      WORLD_API.useHeal = useHeal;
      WORLD_API.phOpenKit = phOpenKit;
      WORLD_API.phCraft = phCraft;
      WORLD_API.phQuick = phQuick;
      WORLD_API.fldWarm = (typeof fldWarm === 'function' ? fldWarm : WORLD_API.fldWarm);
      WORLD_API.herbAdd = (typeof herbAdd === 'function' ? herbAdd : WORLD_API.herbAdd);
      WORLD_API.herbN = (typeof herbN === 'function' ? herbN : WORLD_API.herbN);
      WORLD_API.V630S = function () { return typeof V630S !== 'undefined' ? V630S : []; };
      WORLD_API.C2HERBS = function () { return typeof C2HERBS !== 'undefined' ? C2HERBS : []; };
      if (typeof g5HerbTick === 'function') WORLD_API.g5HerbTick = g5HerbTick;
    }
  } catch (eW) {}
})();
/* v6.5.29 hooks (world closure): Ofuda belt charm, Gouki drop, late grant. */

var OFUDA_HIP={ryo_walk:[[[39.6,53.9],[40.1,53.5],[41.1,52.7],[41.7,53.5],[41.7,53.9],[40.6,53.5],[40.1,52.7],[39.6,53.5]],[],[[46.9,53.9],[46.9,53.1],[46.9,52.3],[46.9,53.1],[46.9,53.9],[46.9,53.1],[46.9,52.3],[46.9,53.1]],[[57.8,54.3],[57.8,53.9],[57.8,54.3],[58.9,53.9],[59.4,54.3],[59.9,54.7],[59.4,54.3],[58.3,53.9]]],ryo_jog:[[[40.6,59.4],[40.1,59.8],[39.6,59.8],[39.1,59.4],[39.1,59.0],[39.6,59.0],[40.1,59.4],[40.6,59.8],[41.7,59.8],[41.7,59.0],[41.7,58.6],[41.7,59.0]],[],[[49.0,53.1],[51.0,50.4],[44.3,49.6],[51.0,50.4],[51.6,49.6],[44.3,48.4],[49.5,52.3],[51.0,50.0],[50.5,50.8],[50.0,51.6],[50.5,50.8],[44.3,47.7]],[[58.9,53.1],[58.9,53.1],[58.9,52.3],[58.9,52.7],[58.9,52.3],[58.9,52.3],[58.9,52.7],[58.9,53.9],[58.9,53.1],[58.9,53.5],[58.3,52.3],[58.3,52.3]]],ryo_rdy:[[[38.0,57.0],[38.0,57.0],[38.0,57.0],[38.0,57.0]],[],[[47.9,54.3],[47.9,54.3],[47.9,54.3],[47.9,54.3]],[[56.8,53.9],[56.8,53.9],[56.8,53.9],[56.8,53.9]]],aoi_walk:[[[55.2,43.0],[53.6,42.6],[53.1,41.8],[52.6,42.6],[53.6,43.0],[51.0,42.6],[52.6,41.8],[54.7,42.2]],[[49.5,43.0],[48.7,42.2],[48.2,41.8],[49.0,42.6],[47.9,43.0],[47.9,42.2],[47.7,41.8],[54.2,42.6]],[],[[43.8,42.6],[43.2,42.2],[42.7,41.4],[42.2,42.2],[42.2,42.6],[43.2,42.2],[44.3,41.4],[44.3,42.2]]],aoi_jog:[[[53.1,43.4],[52.6,45.3],[53.1,45.7],[54.7,43.4],[54.2,43.4],[54.2,45.3],[51.6,45.7],[52.6,43.4]],[[51.3,41.0],[50.8,43.0],[48.3,42.0],[45.8,41.0],[45.8,42.0],[45.8,43.0],[48.4,42.0],[51.0,41.0]],[],[[46.4,43.0],[44.3,44.9],[42.7,44.9],[41.1,43.0],[40.6,43.0],[41.7,45.3],[43.8,44.9],[46.4,43.0]]],aoi_rdy:[[[55.7,48.0],[55.7,48.0],[58.3,48.4],[55.7,48.0]],[[42.7,46.9],[42.7,46.9],[42.7,46.9],[42.7,46.9]],[],[[45.8,47.7],[45.8,47.7],[45.8,47.7],[45.8,47.7]]]};

function ofudaPosSync(el, sh, fr, row) {
  if (!el) return;
  var tag = el.querySelector(':scope > .wofuda');
  if (!tag) return;
  var m = /^(ryo|aoi)_(walk|jog|rdy)$/.exec(sh || '');
  var tab = m && OFUDA_HIP[m[1] + '_' + m[2]];
  var dir = row | 0, rowPts = tab && tab[dir], p = null;
  if (rowPts && rowPts.length) p = rowPts[(fr | 0) % rowPts.length];
  if (!p) {
    if (!tag.classList.contains('ofuda-off')) tag.classList.add('ofuda-off');
    return;
  }
  if (tag.classList.contains('ofuda-off')) tag.classList.remove('ofuda-off');
  var xs = p[0] + '%', ys = p[1] + '%';
  if (tag._ox !== xs) { tag._ox = xs; tag.style.setProperty('--ofuda-x', xs); }
  if (tag._oy !== ys) { tag._oy = ys; tag.style.setProperty('--ofuda-y', ys); }
}

function ofudaCharmPaint() {
  [['ryo', W.ryo], ['aoi', W.aoi]].forEach(function (pair) {
    var s = pair[1]; if (!s || !s.el) return;
    var ch = (s.el.dataset.who === 'aoi' || s.el.dataset.who === 'ryo') ? s.el.dataset.who : pair[0];
    var on = false;
    try { on = (typeof gearVis === 'function' && gearVis(ch).indexOf('ofuda') >= 0); } catch (e0) {}
    var el = s.el.querySelector(':scope > .wofuda');
    if (!on) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('b'); el.className = 'wofuda'; el.setAttribute('aria-hidden', 'true'); s.el.appendChild(el); }
    if (!el.querySelector('.wof-fold')) {
      el.innerHTML = '';
      el.style.backgroundImage = '';
      var fold = document.createElement('i'); fold.className = 'wof-fold';
      var s1 = document.createElement('i'); s1.className = 'wof-s s1';
      var s2 = document.createElement('i'); s2.className = 'wof-s s2';
      var s3 = document.createElement('i'); s3.className = 'wof-s s3';
      s2.appendChild(s3); s1.appendChild(s2); el.appendChild(fold); el.appendChild(s1);
    }
    try { ofudaPosSync(s.el, s.sheet, s.fr, s.dir); } catch (eS) {}
  });
}
if (typeof gearPaint === 'function' && !gearPaint._ofuda29) {
  var _gearPaint29 = gearPaint;
  gearPaint = function () {
    var r = _gearPaint29.apply(this, arguments);
    try { ofudaCharmPaint(); } catch (eO) {}
    return r;
  };
  gearPaint._ofuda29 = 1;
}
if (typeof gearOvSync === 'function' && !gearOvSync._ofuda29) {
  var _gearOvSync29 = gearOvSync;
  gearOvSync = function (el, sh, bs, bp, fr, row) {
    var r = _gearOvSync29.apply(this, arguments);
    try { ofudaPosSync(el, sh, fr, row); } catch (eS2) {}
    return r;
  };
  gearOvSync._ofuda29 = 1;
}

function gearOfudaOnWin(then) { /* v6566-ofuda (Erik pt535u): no drop in the gym any more. Earned here, handed over at the first Chapter Two free walk (ofudaHold) */
  ofudaHoldMark('gouki');
  if (then) then();
}
function ofudaHoldMark(from) {
  if (typeof gearHas === 'function' && gearHas('ofuda')) return 0;
  var g = gearS(), gt = typeof gearGate === 'function' ? gearGate('ofuda') : '';
  if (gt === 'never') return 0;
  if (gt === 'later') { if (!g.ofudaWait) { g.ofudaWait = 1; save(); ev('world:gear:ofuda:wait'); } return 0; }
  if (!g.ofudaHold) { g.ofudaWait = 0; g.ofudaHold = 1; save(); ev('world:gear:ofuda:hold:' + (from || '')); }
  return 1;
}
function ofudaHoldDue() { var g = SAVE.gear; return !!(g && g.ofudaHold && (SAVE.chapter | 0) >= 2); } /* lvCalm (the Level Up hold) already waits for the Ch2 arrival scene, its help tip and any modal */
function ofudaHoldShow() {
  var g = gearS(); if (!g.ofudaHold) return false;
  g.ofudaHold = 0;
  if (gearHas('ofuda')) { save(); ev('world:gear:ofuda:hold:had'); return false; }
  g.own.ofuda = 1; g.seen = g.seen || {}; g.seen.ofuda = 0; gearSeenPersist(); save(); /* owned before the card shows: a reload never awards it twice */
  ev('world:gear:ofuda:grant:ch2');
  var who = SAVE.act || 'ryo';
  W.dlg = true; W.path = [];
  scene(null, [['', '<p class="dim">Something papery crinkles in ' + (who === 'aoi' ? 'Aoi' : 'Ryo') + '\u2019s pocket: the tag that slipped from Gouki\u2019s jacket in the gym.</p>']], function () {
    try { AU.play('place'); } catch (e0) {}
    try { gfindShow('ofuda', who, 'late'); } catch (e1) { W.dlg = false; }
  });
  return true;
}
var _gearCapCheck29 = typeof gearCapCheck === 'function' ? gearCapCheck : function () { return false; };
gearCapCheck = function () {
  var granted = false;
  try { granted = !!_gearCapCheck29(); } catch (eC) {}
  try {
    var g = gearS();
    if (g.ofudaWait && !gearHas('ofuda') && !gearGate('ofuda')) { g.ofudaWait = 0; ofudaHoldMark('late'); } /* v6566-ofuda: held, shown at the next calm Ch2 free walk */
  } catch (eO2) {}
  return granted;
};

if (typeof WORLD_API === 'object' && WORLD_API) {
  WORLD_API.gearOfudaOnWin = gearOfudaOnWin; WORLD_API.ofudaHoldShow = ofudaHoldShow; WORLD_API.ofudaHoldDue = ofudaHoldDue;
  WORLD_API.ofudaCharmPaint = ofudaCharmPaint;
  WORLD_API.ofudaPosSync = ofudaPosSync;
  WORLD_API.gearCapCheck = gearCapCheck;
  WORLD_API.gearPaint = gearPaint;
  WORLD_API.herbAdd = (typeof herbAdd === 'function' ? herbAdd : WORLD_API.herbAdd);
  WORLD_API.phMatAdd = (typeof phMatAdd === 'function' ? phMatAdd : WORLD_API.phMatAdd);
  if (typeof c2GenjiReveal === 'function') WORLD_API.c2GenjiReveal = c2GenjiReveal;
  if (typeof c2Go === 'function') WORLD_API.c2Go = c2Go;
  if (typeof c2S === 'function') WORLD_API.c2S = c2S;
  if (typeof c2On === 'function') WORLD_API.c2On = c2On;
  if (typeof gymGo === 'function') WORLD_API.gymGo = gymGo;
  if (typeof gearFind === 'function') WORLD_API.gearFind = gearFind;
  if (typeof gfindShow === 'function') WORLD_API.gfindShow = gfindShow;
  if (typeof C2SC !== 'undefined') WORLD_API.C2SC = C2SC;
}

/* v6.5.30 hooks (world closure): longer / wider sight (Ch1 + Ch2), fight noise, chain battles (Round 1 / Round 2 waves),
 * back-ambush grade bonus UI, both-S wave bonus. Approved by Ernest (t2524u + plan /workspace/v6530/PLAN.md). */

/* ---- 1. sight: x2 reach, 52 deg full-reach band, 0.83 side reach, far-edge build-up 0.5 (Ch3 c3_* keep the v4.23 numbers) ---- */
var SIGHT30 = { rk: 2, core: 52, side: 0.83, far: 0.5 }, SIGHT23 = { rk: 1, core: 35, side: 0.55, far: 0.35 };
AW.core = SIGHT30.core; AW.side = SIGHT30.side; AW.far = SIGHT30.far; AW.rk = SIGHT30.rk;
function sightOf(q) { return /^c3_/.test(String(q && q.id || '')) ? SIGHT23 : SIGHT30; }
seeK = function (q, tx, ty, ok, noSense) { var s = q.s, dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), N = q.N || ntc(q.id), G = q.grd ? SIGHT23 : sightOf(q), /* GGD-89 room guards: own reach, x1 */ r = N.r * G.rk * (q.talk ? AW.talkK : 1), a = N.a * (q.talk ? AW.talkA : 1) * Math.PI / 180;
  var at = Math.atan2(dy, dx), th = Math.abs(angD(at, q.fa || 0)), c = G.core * Math.PI / 180; if (q.st === 'look' && q.lk0 != null) th = Math.min(th, Math.abs(angD(at, q.lk0))); if (th > a) return 0;
  var rr = th <= c ? r : r * (1 - (1 - G.side) * (th - c) / Math.max(1e-3, a - c));
  if (d > rr || !losClear(s.x, s.y, tx, ty, ok)) return 0; return Math.max(0.02, 1 - d / rr); };
susStep = function (q, k, dt) { var N = q.N || ntc(q.id), G = q.grd ? SIGHT23 : sightOf(q); if (k > 0) { var ambK = gpAmbK(), rate = (G.far + (3 - G.far) * k) / (N.t * (q.talk ? 1.4 : 1)); q.sus = (q.sus || 0) + dt * (ambK === 1 ? rate : rate * ambK); if (q.sus >= AW.susQ && !q.qm) { q.qm = 1; bubbleOn(q.s, '?'); ev('world:aware:sus:' + q.id); } }
  else { q.sus = Math.max(0, (q.sus || 0) - dt * 0.6); if (!q.sus) q.qm = 0; } return q.sus >= 1; };

/* ---- 2. fight noise: a fight starting / ending pulls a "?" from bullies close by with a clear line (never "!") ---- */
var NOISE = { r: 300, max: 4 };
function fightNoise(x, y, ctx, why) {
  if (root.FFF_NO_NOISE) return 0;
  var I = W.inside, D = I ? INT[I.id] : null, L = I ? (W.dgF || []) : (W.roam || []), ok = I ? okAt : okSee;
  if (I && (!D || !D.dg)) return 0; if (I && typeof inSafe === 'function' && inSafe()) return 0;
  if (!I && typeof bossQuiet === 'function' && bossQuiet(x, y)) return 0;
  var skip = (ctx && ctx.dgks) || [], Q = W.waveQ && W.waveQ.next || [], c = [];
  L.forEach(function (q) { if (!q || !q.s || !q.s.el || q.off || q.ambd || q.stun > 0 || q.dazed > 0 || q.ring === 'gouki') return; if (q.key != null && skip.indexOf(q.key) >= 0) return; if (Q.indexOf(q) >= 0) return;
    if (['alert', 'chase', 'force', 'emerge'].indexOf(q.st) >= 0) return; if (q.c2 && typeof gangPeace === 'function' && gangPeace(q)) return;
    var d = Math.hypot(q.s.x - x, q.s.y - y); if (d > NOISE.r || d < 1) return; if (!losClear(q.s.x, q.s.y, x, y, ok)) return; c.push([d, q]); });
  c.sort(function (a, b) { return a[0] - b[0]; });
  c.slice(0, NOISE.max).forEach(function (e) { var q = e[1]; q.sus = Math.max(q.sus || 0, AW.susQ); q.qm = 1; bubbleOn(q.s, '?'); q.lx = x; q.ly = y; q.lsr = 0; q.st = 'search'; q.sT = CHASE.searchT; q.lk0 = q.fa; q.nzT = performance.now();
    if (!I) q.path = findPath(q.s.x, q.s.y, x, y) || []; ev('world:noise:' + why + ':' + q.id + ':' + Math.round(e[0])); });
  return Math.min(c.length, NOISE.max);
}

/* ---- 3. chain battles: the noticed bullies past a fight's cap become wave 2 (max 3, max 2 waves) ---- */
var WAVE = { max: 3, esc2: 0.6, grace: 3, pendMs: 3500 };
function waveOk(o) { return !!(o && o.s && o.s.el && !o.off && !(o.stun > 0) && !(o.dazed > 0) && !o.ambd && o.st !== 'force' && o.ring !== 'gouki' && !/^(mb_|mb2_|mb3_|gouki|c3_)/.test(String(o.id || '')) && !(o.c2 && typeof gangPeace === 'function' && gangPeace(o))); }
function waveNote(primary, list, grp, cap) { var rest = [];
  (list || []).forEach(function (o) { if (!o || !o.s || grp.indexOf(o) >= 0 || !ambNoticed(o) || !waveOk(o)) return; rest.push([Math.hypot(o.s.x - primary.s.x, o.s.y - primary.s.y), o]); });
  rest.sort(function (a, b) { return a[0] - b[0]; });
  W.wavePend = rest.length ? { t: performance.now(), grp: grp.slice(), list: list, cap: Math.min(WAVE.max, cap || 3), next: rest.slice(0, Math.min(WAVE.max, cap || 3)).map(function (e) { return e[1]; }), inside: !!W.inside, dgm: W.inside && W.inside.id } : null;
  if (W.wavePend) ev('world:wave:pend:' + grp.length + '+' + W.wavePend.next.length); }
var noticedPack0 = noticedPack;
noticedPack = function (primary, list) { var grp = noticedPack0(primary, list); try { waveNote(primary, list, grp, 3); } catch (eWn) { W.wavePend = null; } return grp; };
function waveCtxOk(grp, boss, ctx) { var c = ctx || {}; if (boss || !grp || !grp.length) return false;
  if (c.mini || c.nurse || c.libev || c.artev || c.ruT || c.charge || c.c2boss || c.c2spar || c.matspar || c.joinIn || c.ckOffice || c.ckDoom || c.enfDoom || c.banF || c.hbF || c.c2sq || c.vend || c.gkCall || c.gkLoop || c.gkFin || c.gkPhase || c.gkBond || c.rematch || c.wave || c.tut || c.c2lesson || c.scr || (c.amb && c.amb.ko)) return false;
  if (grp.some(function (id) { return /^(mb_|mb2_|mb3_|gouki|c3_)/.test(String(id)); })) return false;
  if (typeof chN === 'function' && chN() >= 3) return false; return true; }
var WAVE_TOK = 0;
var fight0 = fight;
fight = function (grp, boss, ctx) {
  var P = W.wavePend, t0 = W.fightT; W.wavePend = null;
  if (P && performance.now() - P.t < WAVE.pendMs && !(ctx && ctx._ru) && waveCtxOk(grp, boss, ctx) && P.grp.length === (grp || []).length) {
    var nx = P.next.filter(function (o) { return P.list.indexOf(o) >= 0 && waveOk(o); });
    if (nx.length) { ctx = ctx || {}; var tok = ++WAVE_TOK; ctx.wave = { n: 1, of: 2, tok: tok, cnt: nx.length }; W.waveQ = { tok: tok, next: nx, cap: P.cap, inside: P.inside, dgm: P.dgm }; ev('world:wave:queue:' + grp.length + '+' + nx.length); }
  }
  var r = fight0.call(this, grp, boss, ctx);
  if (W.fightT !== t0) { try { fightNoise(W.ryo.x, W.ryo.y, ctx, 'start'); } catch (eN) { ev('world:noise:err'); } }
  else if (ctx && ctx.wave && ctx.wave.n === 1) { delete ctx.wave; W.waveQ = null; }
  return r;
};
function waveBonus(ids, c) { if (!(c && c.dg === 'c2')) return 1; return ids.some(function (id) { return /suit|bouncer/.test(String(id).replace(/g$/, '')); }) ? 3 : 2; } /* both S: one wave-2 enemy's base drop (Ch1 ¥1; Ch2 ¥2, ¥3 with a suit / bouncer) */
/* back(): called after wave 1's rewards are applied. 1 = wave 2 started; {cards, cx} = wave 2's end (wave 1's drops shown with it) */
function waveBack(win, st, newC, cxu) {
  var c = st && st.ctx, wv = c && c.wave; if (!wv) return null;
  if (wv.n === 2) { var C = wv.carry; return C ? { cards: (C.cards || []).concat(newC || []), cx: (C.cx || []).concat(cxu || []) } : null; }
  var Q = W.waveQ; W.waveQ = null; if (!win || st.escaped || !Q || Q.tok !== wv.tok) return null;
  if (W.dlg || W.cut || W.scr || (STORY && STORY.isOpen && STORY.isOpen())) { ev('world:wave:skip:busy'); waveRelease(Q.next); return null; }
  if (Q.inside && (!W.inside || W.inside.id !== Q.dgm)) return null;
  var L = Q.inside ? (W.dgF || []) : (W.roam || []), grp = Q.next.filter(function (o) { return L.indexOf(o) >= 0 && waveOk(o); }).slice(0, Q.cap);
  if (!grp.length) { ev('world:wave:skip:none'); return null; }
  var ids = grp.map(function (o) { return o.id; }), ctx2;
  if (Q.inside) { var D = INT[W.inside.id]; W.dgFight = grp[0];
    ctx2 = { dg: c.dg, dgk: grp[0].key, dgks: grp.map(function (o) { return o.key; }), dgm: W.inside.id, toughHp: D.c2 && ids.length === 3 ? C2HP3 : undefined, c2pos: D.c2 ? grp.map(function (o) { return [o.id, o.s.x, o.s.y]; }) : undefined }; }
  else { W.roam = W.roam.filter(function (o) { return grp.indexOf(o) < 0; }); W.forced = null; grp.forEach(crowdGone); grp.forEach(function (o) { o.s.el.classList.remove('roam', 'emerge'); W.foes.push({ s: o.s, tx: null, ty: null }); }); ctx2 = { place: c.place || areaName(W.ryo.x, W.ryo.y) }; }
  ctx2.wave = { n: 2, of: 2, g1: st.grade ? st.grade.k : '', bonus: waveBonus(ids, c), cnt: ids.length, carry: { cards: (newC || []).slice(), cx: (cxu || []).slice() } };
  if (typeof c2v2W2 === 'function') c2v2W2(ctx2, grp); W.fLv = grpLv(grp); W.waveGo = 1; ev('world:wave:two:' + ids.join(',') + ':g1' + ctx2.wave.g1);
  var sw0 = swirl; swirl = function (done) { swirl = sw0; done(); }; /* wave 2 opens on the board itself (the Round 2 banner), no map swirl */
  try { fight(ids, false, ctx2); } finally { swirl = sw0; }
  return 1;
}
function waveRelease(L) { (L || []).forEach(function (o) { if (!o) return; if (W.inside) o.stun = WAVE.grace; else o.dazed = WAVE.grace; o.wvA = 1; }); }
function waveWake(q, L, ok) { var r = W.ryo, d = Math.hypot(r.x - q.s.x, r.y - q.s.y); if (W.busy || W.dlg || W.cut || d > chaseFar() || (typeof inSafe === 'function' && inSafe())) { q.st = 'search'; q.lx = r.x; q.ly = r.y; q.sT = CHASE.searchT; if (!W.inside) q.path = findPath(q.s.x, q.s.y, r.x, r.y) || []; bubbleOn(q.s, '?'); ev('world:wave:wake:search:' + q.id); return; } alertOn(q, L, 'wave', ok); ev('world:wave:wake:alert:' + q.id); }
var escaped0 = escaped;
escaped = function (st) { var c = st && st.ctx, wv = c && c.wave, sp = W.foes.map(function (f) { return f.s; });
  if (wv && wv.n === 1) { var Q = W.waveQ; W.waveQ = null; if (Q && Q.tok === wv.tok) waveRelease(Q.next); }
  if (wv && wv.n === 2 && W.inside && c.dgks) (W.dgF || []).forEach(function (f) { if (c.dgks.indexOf(f.key) >= 0) { f.stun = WAVE.grace; f.wvA = 1; } });
  var r = escaped0.apply(this, arguments);
  if (wv && wv.n === 2 && !W.inside) W.roam.forEach(function (q) { if (sp.indexOf(q.s) >= 0) { q.dazed = WAVE.grace; q.wvA = 1; } });
  ev('world:wave:escape:' + (wv ? wv.n : 0)); return r; };
var back0 = back;
back = function (win, st) { W.waveGo = 0; if (!win && !(st && st.escaped)) W.waveQ = null;
  var r = back0.apply(this, arguments);
  try { if (!W.waveGo && st && (win || st.escaped) && !st.boss && !st.mini && !(st.ctx && (st.ctx.c2spar || st.ctx.matspar || st.ctx.gkBond))) fightNoise(W.ryo.x, W.ryo.y, st.ctx, 'end'); } catch (eN2) { ev('world:noise:err'); }
  return r; };

/* ---- 3b / 4. battle-side UI: ROUND 1 / ROUND 2 slams, WAVE chips, Escape 60%, opening free swap on wave 2 too (r2-redraw), BACK AMBUSH +5 tag, S heal strip ---- */
root.FFF_WAVE = (function () {
  var q$ = function (s) { return document.querySelector(s); };
  function wv(st) { return st && st.ctx && st.ctx.wave || null; }
  function chained1(st) { var w = wv(st); return !!(w && w.n === 1); }
  function chip(n) { var f = q$('#fE'); var o = q$('#fwvChip'); if (o) o.remove(); if (!f || !n) return; var c = document.createElement('div'); c.id = 'fwvChip'; c.className = 'fwv-chip'; c.innerHTML = 'WAVE <i>' + n + '</i>/2'; f.appendChild(c); }
  function figOf(ch) { try { var C = root.ENGINE.chars()[ch]; var IM = (root.ASSETS && root.ASSETS.img) || {}; return C && C.fig && IM[C.fig] ? IM[C.fig] : ''; } catch (e) { return ''; } }
  var cur = null;
  var catcher = null;
  function armGuard(ms) { /* v6.5.64 (Erik t391u): swallow the click that follows a skipped / ending ROUND banner so it cannot press ESCAPE */
    ms = ms || 400; var ST = root.FFF_UI && root.FFF_UI.ST; if (ST) ST._leaveGuard = performance.now() + ms;
    if (catcher && catcher.parentNode) return;
    var c = document.createElement('div'); c.id = 'fwvCatch'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;z-index:9410;background:transparent;touch-action:none;-webkit-tap-highlight-color:transparent;';
    function eat(e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }
    c.addEventListener('pointerdown', eat, true); c.addEventListener('pointerup', eat, true);
    c.addEventListener('click', eat, true); c.addEventListener('touchstart', eat, { capture: true, passive: false });
    c.addEventListener('touchend', eat, { capture: true, passive: false });
    document.body.appendChild(c); catcher = c;
    setTimeout(function () { if (catcher === c && c.parentNode) c.parentNode.removeChild(c); if (catcher === c) catcher = null; }, ms);
  }
  function stop() { if (!cur) return; var B = cur; cur = null; clearTimeout(B.t); document.body.classList.remove('fwv-on', 'fwv-on2'); if (B.el && B.el.parentNode) B.el.parentNode.removeChild(B.el); armGuard(400); var ST = root.FFF_UI && root.FFF_UI.ST; if (ST && B.busy0 === false && ST.busy === true) ST.busy = false; try { root.FFF_UI.render(false); } catch (e) {} if (root.FFF_UI && root.FFF_UI.ev) root.FFF_UI.ev('wave:banner:end:' + B.n + (B.skip ? ':skip' : '')); }
  function banner(n, ST, story) {
    stop(); if (root.FFF_WAVE_BANNER === false) return;
    var b = ST.b, total = n === 2 ? 2050 : 1000, skipAt = n === 2 ? 600 : 200, k = ST.set && ST.set.fast ? 0.7 : 1; total *= k;
    var B = { n: n, t0: performance.now(), busy0: ST.busy }; cur = B; ST.busy = true;
    var el = document.createElement('div'); el.id = 'fwvB'; el.className = 'fwv-b fwv-r' + n; el.style.setProperty('--k', k);
    var figs = '', sub = '';
    if (n === 2) { var g = (b && b.grp) || []; sub = (typeof window.FFF_WAVE_WORD === 'function' && window.FFF_WAVE_WORD(g)) || (g.length + (g.length > 1 ? ' MORE BULLIES SAW YOU' : ' MORE BULLY SAW YOU'));
      g.slice(0, 3).forEach(function (s, i) { var src = figOf(s.ch); if (src) figs += '<img class="fwv-f fwv-f' + i + (g.length === 1 ? ' solo' : g.length === 2 ? ' duo' : '') + '" alt="" src="' + src + '">' + '<i class="fwv-sl fwv-sl' + i + '"></i>'; }); }
    else sub = 'WAVE 1 OF 2';
    var ring = '';
    if (n === 2) { var hp = q$('#fP .hp'); if (hp) { var r = hp.getBoundingClientRect(); ring = '<div class="fwv-ring" style="left:' + Math.max(2, r.left - 4) + 'px;top:' + (r.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (r.height + 8) + 'px"></div><div class="fwv-hpt" style="left:' + Math.max(4, r.right - 118) + 'px;top:' + Math.max(4, r.top - 30) + 'px">HP CARRIED OVER</div>'; } }
    el.innerHTML = '<div class="fwv-scr"></div>' + figs + '<div class="fwv-band"></div><div class="fwv-t">ROUND ' + n + '</div><div class="fwv-sub">' + sub + '</div>' + ring + '<div class="fwv-fl"></div>';
    el.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (cur === B && performance.now() - B.t0 >= skipAt) B.skip = 1; }, true);
    el.addEventListener('pointerup', function (e) { e.stopPropagation(); e.preventDefault(); if (cur === B && B.skip) stop(); }, true);
    el.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); if (cur === B && (B.skip || performance.now() - B.t0 >= skipAt)) { B.skip = 1; stop(); } }, true);
    document.body.appendChild(el); B.el = el; document.body.classList.add('fwv-on'); if (n === 2) document.body.classList.add('fwv-on2');
    try { var AU = root.AUDIO; if (AU && AU.play) setTimeout(function () { if (cur === B) AU.play('cutin', { gain: n === 2 ? 0.65 : 0.5 }); }, (n === 2 ? 300 : 150) * k); } catch (eA) {}
    B.t = setTimeout(function () { if (cur === B) stop(); }, total);
    if (root.FFF_UI && root.FFF_UI.ev) root.FFF_UI.ev('wave:banner:' + n);
  }
  return {
    active: function () { return cur ? cur.n : 0; }, stop: stop,
    /* startMatch, before the first render */
    pre: function (ST, story) { stop(); chip(0); var w = wv(story);
      if (ST.gs && story && story.ctx && story.ctx.amb && story.ctx.amb.side === 'back' && !story.ctx.amb.ko && !(w && w.n === 2) && !story.boss && !story.mini && !story.ctx.c2boss) ST.gs.amb = 1;
      if (w && w.n === 2) { /* r2-redraw (Erik t1282u): ROUND 2 keeps startMatch's opening free swap (its own fresh 2, same UI as round 1); root.FFF_W2_SWAP = false restores the v6.5.30 no-swap */ if (root.FFF_W2_SWAP === false) ST.swapOpen = false; else if (ST.swapOpen && root.FFF_UI && root.FFF_UI.ev) root.FFF_UI.ev('wave:swap2:open'); if (root.FFF_ESC == null && story.esc) story.esc = WAVE.esc2; if (typeof armLeaveGuard === 'function') armLeaveGuard(400); else ST._leaveGuard = performance.now() + 400; } },
    /* startMatch, at its end */
    post: function (ST, story) { var w = wv(story); if (!w) return; chip(w.n); banner(w.n, ST, story); },
    /* endMatch, after the grade + S heal (before the rewards are settled) */
    graded: function (ST, gr) { var s = ST.story, w = wv(s); if (!w || !gr) return; w.gk = gr.k;
      if (w.n === 2 && w.g1 === 'S' && gr.k === 'S' && !s.gskip) { var bn = w.bonus | 0; s.drop = (s.drop | 0) + bn; s.wbonus = bn; root.FFF_UI.ev('wave:bonus:' + bn); } },
    label: function (w0) { var b = q$('#rMap'); chip(0); stop(); if (!b) return; var on = w0 === 0 && chained1(root.FFF_UI.ST.story); b.textContent = on ? 'ROUND 2 \u25b8' : 'Back to the map'; b.classList.toggle('fwv-next', on); },
    pose: function (P, gr, st) { var w = wv(st); if (!P) return;
      if (gr && gr.parts && gr.parts.amb) { var g = P.querySelector('.vgr'); if (g) { var a = document.createElement('em'); a.className = 'fwv-amb'; a.textContent = 'BACK AMBUSH +' + gr.parts.amb; g.appendChild(a); } }
      if (!w) return; var c = document.createElement('div'); c.className = 'fwv-pchip'; c.innerHTML = 'WAVE <i>' + w.n + '</i>/2'; P.appendChild(c);
      if (w.n === 1) { var b = root.FFF_UI.ST.b, me = b && b.s[0], hp = me ? me.hp : 0, mx = me ? me.max : 0, h = st.gheal | 0, h0 = hp - h, nx = w.cnt | 0;
        var s = document.createElement('div'); s.className = 'fwv-heal';
        s.innerHTML = (h ? '<div class="r"><b>S HEAL</b><em>' + h0 + ' \u2192 <u>' + hp + '</u> / ' + mx + ' &nbsp;<u>+' + h + ' HP</u></em></div>' : '<div class="r"><b>HP</b><em>' + hp + ' / ' + mx + '</em></div>') +
          '<div class="bar"><i class="a" style="width:' + (mx ? Math.round(100 * h0 / mx) : 0) + '%"></i>' + (h ? '<i class="h" style="left:' + Math.round(100 * h0 / mx) + '%;width:' + Math.round(100 * h / mx) + '%"></i>' : '') + '</div>' +
          '<div class="nx">ROUND 2 NEXT \u25b8<small>' + nx + ' more ' + (nx > 1 ? 'bullies' : 'bully') + ' saw you. HP carries over.</small></div>';
        P.appendChild(s); } },
    vend: function (V) { var st = root.FFF_UI.ST.story; if (!chained1(st)) return; setTimeout(function () { if (V.dead) return; var R = q$('#result'), b = q$('#rMap'); if (R && R.classList.contains('on') && b && b.classList.contains('fwv-next')) { root.FFF_UI.ev('wave:auto'); b.click(); } }, 650); }
  };
})();
/* test hook (read-only helpers + a roamer placer for the v6.5.30 suite) */
root.FFF_T30 = { W: W, AW: AW, NOTICE: NOTICE, WAVE: WAVE, NOISE: NOISE, SIGHT30: SIGHT30, SIGHT23: SIGHT23, sightOf: sightOf, ntc: ntc, waveBonus: waveBonus, waveOk: waveOk, fightNoise: fightNoise,
  seeK: function (q, x, y) { return seeK(q, x, y, W.inside ? okAt : okSee); }, susStep: function (q, k, dt) { return susStep(q, k, dt); }, ambSide: function (q) { return ambSide(q); },
  los: function (x0, y0, x1, y1) { return losClear(x0, y0, x1, y1, W.inside ? okAt : okSee); }, walk: function (x, y) { return W.inside ? okAt(x, y) : walkableAt(x, y); },
  roamAt: function (id, x, y, fa, opt) { var s = sprite(id + '_map', false); s.el.classList.add('foe', 'roam'); s.x = x; s.y = y; var q = { id: id, s: s, hx: x, hy: y, path: [], wait: 999, st: 'look', door: null, t: 0, fa: fa, lk0: fa }; if (opt) Object.assign(q, opt); place(s, 0); waddle(s, 0, fa); W.roam.push(q); return W.roam.length - 1; },
  put: function (s, x, y) { s.x = x; s.y = y; place(s, 0); }, waveCtxOk: waveCtxOk, seeKOpen: function (q, x, y) { return seeK(q, x, y, function () { return true; }); }, camOn: function (x, y) { return typeof artOnCam === "function" ? artOnCam(x, y) : null; } };

/* ---- 4. v6.5.30 saves: one writer at a time, flush when the app is hidden, failures shown ----
 * Every autosave stamps svI (this window's id) and svW (write time). A window whose last load/write is older than a
 * stamp written by ANOTHER window (an old tab or app instance left open from last night) no longer overwrites the save:
 * it reloads instead, so the newest progress wins. iOS home-screen apps never fire beforeunload, so the game also
 * saves on visibilitychange(hidden) / pagehide / freeze. A failed write (storage full or blocked) shows "Could not save."
 * instead of failing silently, and a slot save is built from the game in memory, never from a stale autosave. */
var SV = { inst: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), seen: 0, failT: 0, stale: 0, n: 0, fails: 0 };
function svPeek() { try { var r = localStorage.getItem('fff_world'); if (!r) return null; var m = /"svI":"([a-z0-9]*)"/.exec(r), w = /"svW":(\d+)/.exec(r); return { i: m ? m[1] : '', w: w ? +w[1] : 0 }; } catch (e) { return null; } }
function svNewer() { if (!SV.seen) return false; var p = svPeek(); return !!(p && p.i && p.i !== SV.inst && p.w > SV.seen); }
function svFail(why) { SV.fails++; ev('world:save:fail:' + why); var t = Date.now(); if (t - SV.failT > 8000) { SV.failT = t; try { toast('Could not save.'); } catch (e) {} } }
function svStale(why) {
  if (SV.stale) return; SV.stale = 1; ev('world:save:stale:' + why);
  try { var n = document.createElement('div'); n.id = 'svStale'; n.innerHTML = '<div class="svs"><b>Newer progress found</b><p>This game was saved more recently in another window. Loading the newest save\u2026</p></div>'; document.body.appendChild(n); } catch (e) {}
  if (root.FFF_SV_NORELOAD) return; (root.FFF_NATIVE_TO || setTimeout)(function () { try { root.location.reload(); } catch (e) {} }, 1400); /* native timer: the hold-on-hide freeze must not keep a stale window alive */
}
var load30 = load;
load = function () { var p = svPeek(); SV.seen = Math.max(Date.now(), p ? p.w : 0, SV.seen); SV.stale = 0; var r = load30.apply(this, arguments); p = svPeek(); SV.seen = Math.max(SV.seen, p ? p.w : 0); return r; }; /* loading adopts what is stored as this window's own */
var save30 = save;
save = function () {
  if (SV.stale) return false;
  if (svNewer()) { svStale('save'); return false; }
  var t = Math.max(Date.now(), SV.seen + 1); SAVE.svI = SV.inst; SAVE.svW = t; SAVE.svT = t;
  save30();
  var ok = false; try { var r = localStorage.getItem('fff_world'); ok = !!r && r.indexOf('"svW":' + t) >= 0; } catch (e) {}
  if (ok) { SV.seen = t; SV.n++; } else svFail('auto');
  return ok;
};
slotWrite = function (i) {
  if (SV.stale || svNewer()) { svStale('slot'); return false; }
  var ok = save(), o = null;
  try { if (ok) o = JSON.parse(localStorage.getItem('fff_world')); } catch (e) {}
  if (!o) { try { o = JSON.parse(JSON.stringify(SAVE)); } catch (e2) {} }
  if (!o || typeof o.x !== 'number') { svFail('slot' + i); try { toast('Could not save.'); } catch (e3) {} return false; }
  o.svT = Date.now();
  try { var s = JSON.stringify(o); localStorage.setItem(slotKey(i), s); if (localStorage.getItem(slotKey(i)) !== s) throw new Error('readback'); }
  catch (e4) { ev('world:slot:save:fail:' + i); SV.failT = Date.now(); try { toast('Could not save.'); } catch (e5) {} return false; }
  ev('world:slot:save:' + i); toast('Saved to slot ' + i + '.'); return true;
};
/* v6.7.45 (Ernest t6170u/t6171u): closing or reloading the app always comes back on the Title Screen. The old s:'open' true-pause auto-resume mark is gone (it could trap a reopen during the intro on a black screen); only explicit in-app reloads (new / title / slots / code) still boot past the title. */
function svOpenUnmark() { try { var b = JSON.parse(localStorage.getItem(SVK.boot) || 'null'); if (b && b.s === 'open') localStorage.removeItem(SVK.boot); } catch (e) {} }
function svFlush(why) {
  if (SV.stale || !built || !W.placed || !W.ryo) return;
  if (svNewer()) { svStale(why); return; }
  try { if (UI.ST && UI.ST.inGame) return; } catch (e) {}
  if (W.scr) return;
  if (save()) ev('world:save:flush:' + why);
}
function svCheck(why) { if (!SV.stale && svNewer()) svStale(why); }
try {
  document.addEventListener('visibilitychange', function () { if (document.hidden) svFlush('hide'); else { svCheck('show'); svOpenUnmark(); } });
  root.addEventListener('pagehide', function () { svFlush('pagehide'); });
  root.addEventListener('pageshow', function () { svOpenUnmark(); });
  document.addEventListener('freeze', function () { svFlush('freeze'); });
  root.addEventListener('pageshow', function () { svCheck('pageshow'); });
  root.addEventListener('focus', function () { svCheck('focus'); });
  root.addEventListener('storage', function (e) { if (e && e.key === 'fff_world' && built && W.placed) svCheck('storage'); });
  if (root.navigator && navigator.storage && navigator.storage.persist) navigator.storage.persist().then(function (g) { ev('world:save:persist:' + (g ? 1 : 0)); }, function () {});
} catch (eSv) {}
root.FFF_SV = { SV: SV, peek: svPeek, newer: svNewer, flush: svFlush, check: svCheck };
/* @@FFF_SAVESOLID_BEGIN save-solid (Erik t1726u-t1728u): a solid save / load.
 * 1) SAFE SAVE: every write of the save goes to a temp key first, is read back and checked (same text, same FNV hash, parses,
 *    has a position), and only then replaces the real key; the temp key never lingers. The last good save is kept in
 *    fff_world_prev (refreshed at most every 20 s, and always right before a slot / code load). A full storage never leaves a
 *    half save: the real key is untouched and a clear message says so. On boot a damaged save is replaced from the backup.
 *    (fff_world_bak stays the New Game Plus backup; this one is separate.)
 * 2) CALM-MOMENT AUTOSAVE: an autosave asked for during a cutscene, a dialog, a fight, a fade or a scene lock waits and is
 *    written as soon as the game is calm again (checked every 400 ms only while one is waiting; a hard cap after 3 min).
 *    Manual slot saves in those moments are refused with a short message.
 * 3) LOAD = CLEAN RELOAD: loading a slot (or a Save Code) copies it into the save (verified), sets a one-shot boot flag and
 *    reloads the page. The boot skips the title and enters the game exactly like Continue, behind a short fade. Music starts
 *    on the first tap, like any page open (iOS needs a tap for sound).
 * 4) SAVE CODE: copy the game as a text code, or paste one to load it (prefix + hash + parse checks).
 * 5) A small "Saving..." / "Saved" pill: always for slot saves, at most every 25 s for autosaves. No loops. */
var NT = function (f, ms) { return (root.FFF_NATIVE_TO || setTimeout)(f, ms); }, NCI = function (id) { if (id) (root.FFF_NATIVE_CI || clearTimeout)(id); }; /* the pill and the quick-save label ignore the Menu hold */
var SVK = { tmp: '_tmp', prev: 'fff_world_prev', boot: 'fff_bootload', a2: 'fff_auto2', a3: 'fff_auto3', av: 'fff_auto_v' }; /* GGD-360: the rolling autosaves: fff_world = newest, fff_auto2 / fff_auto3 = the two before it */
SV.lastGood = null; SV.bakT = Date.now(); SV.pend = ''; SV.pendT = 0; SV.pendTo = 0; SV.indT = 0; SV.force = 0; SV.lastErr = ''; SV.reloading = 0; SV.recovered = ''; SV.defers = 0; SV.calmW = 0;
function svHash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ('0000000' + (h >>> 0).toString(16)).slice(-8); }
function svQuota(e) { return !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014); }
function svValid(raw) { if (!raw || typeof raw !== 'string') return null; try { var o = JSON.parse(raw); return o && typeof o === 'object' && !Array.isArray(o) && typeof o.x === 'number' && typeof o.y === 'number' && isFinite(o.x) && isFinite(o.y) ? o : null; } catch (e) { return null; } }
function svRoom() { try { if (localStorage.getItem(SVK.prev) != null) localStorage.removeItem(SVK.prev); else localStorage.removeItem(SVK.a3); /* GGD-360: full storage drops the backup first, then the oldest autosave */ } catch (e) {} ev('world:save:room'); }
/* the one safe write: key = fff_world or a slot key. Returns true only when the real key holds exactly s. */
function svPut(key, s, bakNow) {
  var tmp = key + SVK.tmp, h = svHash(s), main = key === 'fff_world', step = 'tmp';
  SV.lastErr = '';
  try {
    try { localStorage.setItem(tmp, s); } catch (e0) { if (!svQuota(e0)) throw e0; svRoom(); localStorage.setItem(tmp, s); }
    step = 'verify'; var r = localStorage.getItem(tmp);
    if (r !== s || svHash(r) !== h || !svValid(r)) throw { name: 'VerifyError' };
    localStorage.removeItem(tmp);
    if (main && SV.lastGood && SV.lastGood !== s && (bakNow || Date.now() - SV.bakT > 20000)) { try { localStorage.setItem(SVK.prev, SV.lastGood); SV.bakT = Date.now(); } catch (eB) { ev('world:save:bakskip'); } }
    if (main && SV.rolling) { try { svRoll(s); } catch (eR) { ev('world:save:roll:err'); } } /* GGD-360: the game that is about to be replaced moves into the older autosaves (only for a real autosave) */
    step = 'main';
    try { localStorage.setItem(key, s); } catch (e1) { if (!svQuota(e1)) throw e1; svRoom(); localStorage.setItem(key, s); }
    if (localStorage.getItem(key) !== s) throw { name: 'VerifyError' };
    if (main) SV.lastGood = s;
    return true;
  } catch (e) {
    try { localStorage.removeItem(tmp); } catch (e2) {}
    SV.lastErr = svQuota(e) ? 'quota' : (e && e.name === 'VerifyError') ? 'verify' : 'err';
    ev('world:save:put:fail:' + SV.lastErr + ':' + step + ':' + key);
    return false;
  }
}
function svMsg(txt, cls, ms) { var n = document.getElementById('svInd'); if (!n) { n = document.createElement('div'); n.id = 'svInd'; n.setAttribute('role', 'status'); n.setAttribute('aria-live', 'polite'); n.innerHTML = '<i></i><span></span>'; document.body.appendChild(n); } clearTimeout(n._t1); clearTimeout(n._t2); n.querySelector('span').textContent = txt; n.className = 'on ' + (cls || 'saved'); n._t2 = NT(function () { n.className = ''; }, ms || 2200); ev('world:save:msg:' + String(txt).slice(0, 40)); }
function svFailMsg() { svMsg(SV.lastErr === 'quota' ? 'Could not save: storage is full. Your last save is safe. Delete an old slot to make room.' : 'Could not save: something went wrong. Your last save is safe.', 'bad', 4200); }
svFail = function (why) { SV.fails++; ev('world:save:fail:' + why + (SV.lastErr ? ':' + SV.lastErr : '')); var t = Date.now(); if (t - SV.failT > 8000) { SV.failT = t; svFailMsg(); } };
/* boot: a damaged save comes back from the backup (a missing save is a new game, so it is left alone) */
function svRecover(why) {
  try {
    var raw = localStorage.getItem('fff_world'); if (raw == null || svValid(raw)) return false;
    var c = [SVK.prev, 'fff_world' + SVK.tmp];
    for (var i = 0; i < c.length; i++) { var b = localStorage.getItem(c[i]); if (svValid(b)) { localStorage.setItem('fff_world', b); SV.recovered = c[i]; ev('world:save:recover:' + c[i] + ':' + why); return true; } }
    ev('world:save:corrupt:nobak:' + why);
  } catch (e) {}
  return false;
}
svRecover('boot');

/* ---------- GGD-360: rolling autosaves. fff_world is always the newest; fff_auto2 / fff_auto3 hold the two before it. The game being replaced moves down when
   it was a checkpoint (base entrance, boss door, crew choice, alley entrance: always kept) or when the last move is 4 minutes old.
   Every write is the safe write (temp key + read-back). A failed rotation never blocks the autosave itself. ---------- */
var SV_ROLL_MS = 240000, SV_ROLL_GAP = 45000; SV.rolling = 0; SV.rollT = 0; SV.ckKind = ''; SV.ckWant = '';
function svKind(t) { var m = /"svK":"([^"]*)"/.exec(t || ''); return m ? m[1] : ''; }
function svPutPlain(key, txt) { var f = SV.rolling; SV.rolling = 0; try { return svPut(key, txt); } finally { SV.rolling = f; } }
function svRoll(newS) {
  var old = localStorage.getItem('fff_world'), oo = svValid(old); if (!oo || old === newS) return;
  var now = Date.now(), a2 = localStorage.getItem(SVK.a2), o2 = svValid(a2), lastR = Math.max(SV.rollT || 0, (o2 && o2.svR) || 0), oK = svKind(old);
  if (o2 && oo.svW && o2.svW === oo.svW) return;
  var keep = oK.indexOf('ck:') === 0, due = keep || now - lastR > SV_ROLL_MS; if (!due) return;
  if (o2 && !svPutPlain(SVK.a3, a2)) ev('world:save:roll:a3fail');
  oo.svR = now; if (!svPutPlain(SVK.a2, JSON.stringify(oo))) { ev('world:save:roll:a2fail'); return; }
  SV.rollT = now; ev('world:save:roll:' + (oK || 'auto'));
}
/* the first run of this version: the save you already have is kept as the first older autosave ("Before the update"); fff_world itself is never touched */
function svMigrate() { try { if (localStorage.getItem(SVK.av)) return; var w = localStorage.getItem('fff_world'), o = svValid(w); if (o && !svValid(localStorage.getItem(SVK.a2))) { o.svR = Date.now(); o.svK = 'mig'; if (!svPutPlain(SVK.a2, JSON.stringify(o))) { ev('world:auto:migrate:fail'); return; } ev('world:auto:migrate:1'); } localStorage.setItem(SVK.av, '1'); } catch (e) {} }
/* load an older autosave: it becomes the newest, and the game you leave takes its place in the list (nothing is lost) */
function svPickAuto(n) {
  var key = n === 2 ? SVK.a2 : n === 3 ? SVK.a3 : ''; if (!key) return false;
  var chosen = localStorage.getItem(key), cur = localStorage.getItem('fff_world'); if (!svValid(chosen)) return false;
  var other = n === 2 ? localStorage.getItem(SVK.a3) : localStorage.getItem(SVK.a2);
  if (!svPutPlain('fff_world', chosen)) { try { svFailMsg(); } catch (e) {} return false; }
  var co = svValid(cur); if (co) { co.svR = Date.now(); svPutPlain(SVK.a2, JSON.stringify(co)); } /* the game you leave is now the newest of the older ones; the one that was not picked follows it */
  if (n === 3) { if (svValid(other) && other !== chosen) svPutPlain(SVK.a3, other); else { try { localStorage.removeItem(SVK.a3); } catch (e1) {} } }
  SV.lastGood = chosen; ev('world:auto:pick:' + n); return true;
}
svMigrate();
try { var svLg = localStorage.getItem('fff_world'); if (svValid(svLg)) SV.lastGood = svLg; } catch (eLg) {}
var load40 = load;
load = function () { svRecover('load'); var r = load40.apply(this, arguments); try { if ((SAVE.svV | 0) < SAVE_V) { ev('world:save:migrate:' + (SAVE.svV | 0) + ':' + SAVE_V); SAVE.svV = SAVE_V; } } catch (eMg) {} try { var lg = localStorage.getItem('fff_world'); if (svValid(lg)) SV.lastGood = lg; } catch (e) {} if (SV.recovered && !SV.recToast) { SV.recToast = 1; setTimeout(function () { svMsg('Your last save was damaged, so the backup copy was loaded', 'saved', 4200); }, 1600); } return r; };
/* calm: '' when nothing is playing out. soft = a manual save (a dialog box on top of the menu is fine there) */
function svBusy(soft) {
  try { if (UI.ST && UI.ST.inGame) return 'battle'; } catch (e) {}
  if (W.cut) return 'cut'; if (W.busy) return 'busy'; if (W.fading) return 'fade'; if (W.scr > 0 || W.scr === true) return 'scr';
  if (W.c2busy || W.chbBusy || W.c2lesBusy || W.fcBusy || W.qBusy) return 'scene'; if (W.dgFight) return 'fight';
  if (!soft && W.dlg && !W.paused) return 'dlg';
  return '';
}
function svPendTick() {
  SV.pendTo = 0; if (!SV.pend || SV.reloading) return;
  /* GGD-360: no forced save after 3 minutes any more: a deferred autosave waits for a calm moment (busy / scene / fight / alley / danger), however long it takes. The checkpoint saves and the last good save cover the wait. */
  var why = svBusy() || svFoeLock() || ckLock(); if (why) { if (!SV.longT && Date.now() - SV.pendT > 180000) { SV.longT = 1; ev('world:save:wait:long:' + why); } SV.pend = why; SV.pendTo = setTimeout(svPendTick, 400); return; }
  SV.longT = 0; SV.force = 1; var ok = false, k0 = SV.ckKind; if (SV.ckWant) { SV.ckKind = SV.ckWant; SV.ckWant = ''; } try { ok = save(); } catch (e) {} SV.force = 0; SV.ckKind = k0;
  ev('world:save:calm:' + (ok ? 1 : 0));
}
function svDefer(why) { if (!SV.pend) { SV.pendT = Date.now(); SV.defers++; ev('world:save:defer:' + why); } SV.pend = why; if (!SV.pendTo) SV.pendTo = setTimeout(svPendTick, 400); }
var save40 = save;
save = function () {
  if (SV.reloading) return false;
  var why = (built && W.placed && !SV.force) ? (svBusy() || svFoeLock() || ckLock()) : '';
  if (why) { svDefer(why); return true; } /* true: it will be written; nothing is lost while the game stays open */
  var hadPend = !!SV.pend; SV.pend = ''; if (SV.pendTo) { clearTimeout(SV.pendTo); SV.pendTo = 0; }
  var ok, ckU = null, ckSelf = 0; try { ckU = ckSwapOut(); } catch (eCk) {} try { if (!SV.ckKind && SV.ckWant) { SV.ckKind = SV.ckWant; SV.ckWant = ''; ckSelf = 1; } SAVE.svK = SV.ckKind ? 'ck:' + SV.ckKind : ''; } catch (eK) {} SV.rolling = 1; /* GGD-360: svK = why this save was made (checkpoint kind) */ /* GGD-350: a save made in an alley is written with the crew back at the checkpoint (position: intSaveAt = the entrance) */
  try { ok = save40.apply(this, arguments); } finally { SV.rolling = 0; if (ckSelf) { SV.ckKind = ''; ckSelf = 0; } try { if (ckU) ckU(); } catch (eCu) {} }
  if (ok) { if (hadPend) SV.calmW++; try { ckSafeNote(); } catch (eCs) {} svInd(false); }
  return ok;
};
/* GGD-388 3d: money at a table (casino and card room) is written now, not deferred until the panel closes, so a reload cannot undo a bet or a loss.
 * Seated, Ryo is on the chair; the save uses the spot he sat down from (W.ck2Seat), which is walkable, then puts him back. */
root.fffMoneySave = function (why) { var r = W.ryo, S0 = W.ck2Seat, x = r && r.x, y = r && r.y, d = r && r.dir, f0 = SV.force, ok = false;
  try { if (S0 && r) { r.x = S0.x; r.y = S0.y; r.dir = S0.dir; } SV.force = 1; ok = save(); } catch (e) {} finally { SV.force = f0; if (S0 && r) { r.x = x; r.y = y; r.dir = d; } }
  try { ev('world:table:save:' + (why || '') + ':' + (ok ? 1 : 0)); } catch (e2) {} return ok; };
/* GGD-360: the autosave flame: bottom-right, no text, the Blade and the Flame title mark (cel flame, the title's fire colours). Flickers about 1 s, then fades. */
var SV_FLAME_SVG = '<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10 1C11 6 17 9 17 17 17 23 13.8 27 10 27 6.2 27 3 23 3 17 3 13 5 11.5 6 8.5 7 11 8 11 8.6 10 9.2 8 8.8 4 10 1Z" fill="#e0561a" stroke="#1b0a0a" stroke-width="1.5" stroke-linejoin="round"/><path class="fm" d="M10 10.5C11 13.8 14 15.4 14 19.6 14 22.8 12.2 25 10 25 7.8 25 6 22.8 6 19.6 6 17.6 7 16.5 7.6 15 8.4 16.2 9.3 15.6 9.4 14.4 9.5 13 9.4 11.8 10 10.5Z" fill="#ffb24a"/><path class="fc" d="M10 16.4C10.8 18.4 12 19.4 12 21.6 12 23.2 11.1 24.3 10 24.3 8.9 24.3 8 23.2 8 21.6 8 20.2 9.2 19 10 16.4Z" fill="#fff1cf"/></svg>';
function svFlameHide(n) {
  n = n || document.getElementById('svFlame'); if (!n) return;
  NCI(n._t1); NCI(n._t2); NCI(n._t3); n._t1 = n._t2 = n._t3 = 0; n._until = 0;
  n.className = '';
  try {
    var list = n.getAnimations ? n.getAnimations({ subtree: true }) : [];
    for (var i = 0; i < list.length; i++) { try { list[i].cancel(); } catch (eA) {} }
  } catch (eG) {}
}
function svFlameGuard() {
  var n = document.getElementById('svFlame'); if (!n) return;
  if (n._until && Date.now() < n._until) return;
  var hasAnim = false;
  try { hasAnim = !!(n.getAnimations && n.getAnimations({ subtree: true }).length); } catch (e) {}
  if (n.className || hasAnim) svFlameHide(n);
}
if (!root.__svFlameGuard) {
  root.__svFlameGuard = 1;
  try {
    root.addEventListener('fff-resume', svFlameGuard);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) svFlameGuard(); });
    root.addEventListener('pageshow', svFlameGuard);
  } catch (eEv) {}
}
function svFlame() {
  var n = document.getElementById('svFlame');
  if (!n) { n = document.createElement('div'); n.id = 'svFlame'; n.setAttribute('aria-hidden', 'true'); n.innerHTML = SV_FLAME_SVG; document.body.appendChild(n); }
  var gen = (n._gen = (n._gen | 0) + 1);
  svFlameHide(n); void n.offsetWidth; n.className = 'on'; n._until = Date.now() + 1600; ev('world:save:flame');
  n._t1 = NT(function () {
    if (n._gen !== gen) return;
    n._t1 = 0; n.className = 'out';
    n._t2 = NT(function () { if (n._gen !== gen) return; svFlameHide(n); }, 540);
  }, 1000);
  n._t3 = NT(function () { if (n._gen === gen) svFlameHide(n); }, 1800);
}
/* the Saving... / Saved pill, now for manual / slot saves and messages only (CSS transitions + two timeouts; nothing runs while it is hidden) */
function svInd(manual, doneTxt) {
  var t = Date.now(); if (!manual && (t - SV.indT < 25000 || !built || !W.on || document.hidden)) return; SV.indT = t;
  if (!manual) { svFlame(); return; } /* GGD-360: autosaves show only the small flame; text stays for manual / slot saves */
  var n = document.getElementById('svInd');
  if (!n) { n = document.createElement('div'); n.id = 'svInd'; n.setAttribute('role', 'status'); n.setAttribute('aria-live', 'polite'); n.innerHTML = '<i></i><span></span>'; document.body.appendChild(n); }
  NCI(n._t1); NCI(n._t2); n._t1 = n._t2 = 0; var sp = n.querySelector('span');
  try { var tp = 64, vw = innerWidth, me = n; [].slice.call(document.body.getElementsByTagName('*')).forEach(function (e) { if (e === me || me.contains(e) || (e.closest && e.closest('#wv,#wmap,#game,#title,#svBoot'))) return; var r = e.getBoundingClientRect(); if (!r.width || !r.height || r.height < 10 || r.height > 64 || r.width > vw * 0.75 || r.top < 30 || r.top > 160 || r.right < vw * 0.5) return; var cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) return; if (r.bottom + 6 > tp) tp = r.bottom + 6; }); n.style.top = Math.round(Math.min(tp, 190)) + 'px'; } catch (eT) {} /* GGD-334: below the street tracker pill, never over it */
  n.className = 'on saving'; sp.textContent = 'Saving\u2026'; ev('world:save:ind:' + (manual ? 'slot' : 'auto'));
  n._t1 = NT(function () { n.className = 'on saved'; sp.textContent = doneTxt || 'Saved'; n._t2 = NT(function () { n.className = ''; }, doneTxt ? 1800 : 1200); }, 420);
}
/* manual slot save: refused mid-scene, written straight from the game in memory, checked like the autosave */
slotWrite = function (i) {
  var why = svBusy(true) || svFoeLock();
  if (why) { ev('world:slot:save:blocked:' + why); svMsg('Could not save: a scene is playing. Try again in a moment.', 'bad', 3200); return false; }
  if (SV.stale || svNewer()) { svStale('slot'); return false; }
  SV.force = 1; var ok = false; try { ok = save(); } catch (e0) {} SV.force = 0;
  var o = null; try { if (ok) o = JSON.parse(localStorage.getItem('fff_world')); } catch (e1) {}
  if (!o) { try { o = JSON.parse(JSON.stringify(SAVE)); } catch (e2) {} }
  if (!o || typeof o.x !== 'number') { svFail('slot' + i); return false; }
  o.svT = Date.now();
  if (!svPut(slotKey(i), JSON.stringify(o))) { ev('world:slot:save:fail:' + i); SV.failT = Date.now(); svFailMsg(); return false; }
  ev('world:slot:save:' + i); svInd(true, 'Saved to slot ' + i); return true;
};
/* ---------- load = clean reload ---------- */
function svBootSet(o) { try { o.t = Date.now(); localStorage.setItem(SVK.boot, JSON.stringify(o)); return localStorage.getItem(SVK.boot) != null; } catch (e) { return false; } }
function svVeil(txt) { return root.FFF_LOAD.show(txt || '', false); } /* GG-138: the one shared load screen */
function svReload(info) {
  SV.reloading = 1; if (SV.pendTo) { clearTimeout(SV.pendTo); SV.pendTo = 0; } SV.pend = '';
  svBootSet(info); ev('world:load:reload:' + info.s);
  var v = root.FFF_LOAD.show('Loading', true);
  if (root.FFF_SV_NORELOAD) return true; /* tests: the page reloads itself */
  (root.FFF_NATIVE_TO || setTimeout)(function () { try { root.location.reload(); } catch (e) {} }, 320);
  return true;
}
/* str: the exact save text to load (already validated). src: 0..3 = a slot, 'code' = a Save Code */
function svLoadText(str, src) {
  var o = svValid(str); if (!o) return false;
  if (str !== localStorage.getItem('fff_world')) { if (!svPut('fff_world', str, 1)) { svFailMsg(); ev('world:load:fail:' + src); return false; } }
  else if (SV.lastGood && SV.lastGood !== str) { try { localStorage.setItem(SVK.prev, SV.lastGood); } catch (e) {} }
  return svReload({ s: src, x: o.x, y: o.y, room: (o.int && o.int.id) || '', ch: o.chapter | 0 });
}
slotLoad = function (i) {
  var o = slotRead(i), s = slotSum(o); if (!s || s.bad) return false;
  if (i === 'a2' || i === 'a3') { if (!svPickAuto(+i.slice(1))) return false; ev('world:slot:load:' + i); var o3 = svValid(localStorage.getItem('fff_world')) || {}; return svReload({ s: i, x: o3.x, y: o3.y, room: (o3.int && o3.int.id) || '', ch: o3.chapter | 0 }); }
  var str = null; try { str = i === 0 ? localStorage.getItem('fff_world') : localStorage.getItem(slotKey(i)); } catch (e) {}
  if (!svValid(str)) return false;
  ev('world:slot:load:' + i);
  return svLoadText(str, i);
};
/* the title's Load Game rows already copy the slot in; after Return to Title (a used world) that becomes a real reload too */
(function () { var A = root.WORLD_API; if (!A || !A.reloadEnter || A.reloadEnter._sv) return; var re0 = A.reloadEnter; A.reloadEnter = function () { if (built) { var o = svValid(localStorage.getItem('fff_world')) || {}; return svReload({ s: 'title', x: o.x, y: o.y, room: (o.int && o.int.id) || '', ch: o.chapter | 0 }); } var L = root.FFF_LOAD; if (L && !L.up() && !A.reloadEnter._busy) { var self = this, args = arguments; A.reloadEnter._busy = 1; L.show('Loading', true); setTimeout(function () { try { re0.apply(self, args); } finally { A.reloadEnter._busy = 0; setTimeout(function () { L.hide(); }, 450); } }, 400); return; } if (A.reloadEnter._busy) return; return re0.apply(this, arguments); }; /* GG-138 */ A.reloadEnter._sv = 1; })();
/* ngconf (Ernest pt4114u): New Game > Start over reloads the page like Load Game does (svReload), so the new run starts on a fresh page: no world,
   battle, caches or music from the old run survive. The flag { s: 'new' } boots past the title straight into the opening. Manual slots / settings stay. */
root.WORLD_API.newReload = function () {
  if (SV.reloading) return true;
  if (!svBootSet({ s: 'new' })) return false; /* storage refused the flag: the caller starts in place */
  try { localStorage.removeItem('fff_world'); } catch (e) {}
  SV.reloading = 1; if (SV.pendTo) { clearTimeout(SV.pendTo); SV.pendTo = 0; } SV.pend = '';
  ev('world:new:reload'); root.FFF_LOAD.show('Loading', true);
  if (root.FFF_SV_NORELOAD) return true; /* tests: the page reloads itself */
  setTimeout(function () { try { root.location.reload(); } catch (e3) {} }, 560); /* after the 0.5 s slide-in, so the screen is fully down (the game clock: pause_guard allows no new raw timers) */
  return true;
};
root.WORLD_API.used = function () { return !!built; };
/* boot with the flag: no title, straight into the game the way Continue does it, behind a fade */
var SVB = null;
try { var bf = localStorage.getItem(SVK.boot); if (bf) { localStorage.removeItem(SVK.boot); var bo = JSON.parse(bf); if (bo && bo.s === 'open') ev('world:bootload:open:discarded'); /* v6.7.45: a stale auto-resume mark from an older build is dropped; the title loads */ else if (bo && typeof bo.t === 'number' && Math.abs(Date.now() - bo.t) < 60000 && (bo.s === 'new' || svValid(localStorage.getItem('fff_world')))) SVB = bo; else ev('world:bootload:stale'); } } catch (eBf) {}
function svBootGo(n) {
  var A = root.WORLD_API, U = root.FFF_UI && root.FFF_UI.ST;
  if (!(A && A.enter && U && U.ready && document.getElementById('btnStory') && document.readyState !== 'loading')) { if (n < 300) { setTimeout(function () { svBootGo(n + 1); }, 50); return; } svBootDone(false, 'timeout'); return; }
  if (SVB.s === 'new') { /* ngconf: Start over */
    var goNew = function () { try { try { localStorage.removeItem('fff_world'); } catch (eR) {} A.freshEnter(); } catch (e) { svBootDone(false, 'err:' + (e && e.message)); return; } setTimeout(function () { svBootDone(true); }, 450); };
    if (root.FFF_NEWGATE) root.FFF_NEWGATE(goNew); else goNew(); return; }
  try { A.enter(true); } catch (e) { svBootDone(false, 'err:' + (e && e.message)); return; }
  setTimeout(function () { svBootDone(true); }, 450);
}
function svBootDone(ok, why) {
  var v = document.getElementById('svBoot');
  try { document.documentElement.classList.remove('svboot'); } catch (e) {}
  if (ok) {
    var at = { x: Math.round(SAVE.x), y: Math.round(SAVE.y), room: (W.inside && W.inside.id) || '', rx: W.ryo ? Math.round(W.ryo.x) : null, ry: W.ryo ? Math.round(W.ryo.y) : null };
    root.FFF_SV_BOOTED = { flag: SVB, at: at }; ev('world:bootload:ok:' + SVB.s + ':' + (at.room || 'out'));
    if (SVB.s !== 'new') svMsg(SVB.s === 'code' ? 'Save code loaded' : SVB.s === 0 ? 'Back to the auto-save' : SVB.s === 'title' ? 'Game loaded' : 'Loaded slot ' + SVB.s, 'saved', 2200);
  } else ev('world:bootload:fail:' + why);
  root.FFF_LOAD.hide();
}
if (SVB) { try { document.documentElement.classList.add('svboot'); svVeil(''); } catch (e) {} setTimeout(function () { svBootGo(0); }, 0); } else if (root.FFF_LOAD && root.FFF_LOAD.up()) { try { document.documentElement.classList.remove('svboot'); } catch (e) {} root.FFF_LOAD.hide({ until: function () { var t = document.getElementById('title'), im = t && t.querySelector('.tconcept'); return !!(t && t.classList.contains('on') && t.querySelector('#picks button') && (!im || (im.complete && im.naturalWidth))); }, max: 5000 }); } /* GG-138: a cold start / Return to Title fades from the load screen into the title once it is drawn */
/* ---------- the Menu holds the whole game; no Menu mid-scene; Quick Save ---------- */
var MENU = { open: false, blk: null };
function menuHold(on) {
  if (MENU.open === on) return; MENU.open = on; root.FFF_MENU_OPEN = on;
  try { on ? (root.FFF_FREEZE && root.FFF_FREEZE(true)) : (root.FFF_THAW && root.FFF_THAW(true)); } catch (e) {}
  try { AU.duck(on); } catch (e2) {}
  ev('world:menu:hold:' + (on ? 1 : 0)); if (!on) { try { root.FFF_RECOVER && root.FFF_RECOVER('menu'); } catch (eR) {} }
}
(function menuWatch(n) {
  var o = document.getElementById('wpause'); if (!o) { if (n < 100) setTimeout(function () { menuWatch(n + 1); }, 100); return; }
  new MutationObserver(function () { menuHold(o.classList.contains('on')); }).observe(o, { attributes: true, attributeFilter: ['class'] });
  menuHold(o.classList.contains('on'));
})(0);
function menuWhy() { /* why the Menu may not open right now ('' = it may). A scene that is stuck for 20 s lets it open anyway. */
  var d = document.getElementById('wdlg'), why = svBusy(true);
  if (!why && d && d.classList.contains('on')) why = 'dlg';
  if (!why) { MENU.blk = null; return ''; }
  var key = why + '|' + (W.scGen | 0) + '|' + (d ? d.textContent.slice(0, 40) : ''), now = Date.now();
  if (!MENU.blk || MENU.blk.k !== key) { MENU.blk = { k: key, t: now }; return why; }
  if (now - MENU.blk.t > 20000) { MENU.blk = null; ev('world:menu:escape:' + why); return ''; }
  return why;
}
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('#wMenu,#wMap'); if (!b || (document.getElementById('wpause') || {}).className === 'on') return;
  var w = menuWhy(); if (!w) return;
  e.stopImmediatePropagation(); e.preventDefault(); ev('world:menu:blocked:' + w); svMsg('Not during a scene', 'saved', 1300);
}, true);
function svQuick() {
  var why = svBusy(true) || svFoeLock();
  if (why) { ev('world:save:quick:blocked:' + why); svMsg('Could not save: a scene is playing. Try again in a moment.', 'bad', 3200); return false; }
  if (SV.stale || svNewer()) { svStale('quick'); return false; }
  SV.force = 1; var ok = false; try { ok = save(); } catch (e) {} SV.force = 0;
  if (ok) { SV.quick = (SV.quick | 0) + 1; svInd(true, 'Saved'); ev('world:save:quick:ok'); } return ok;
}
var phHome50 = phHome;
phHome = function () {
  var h = phHome50.apply(this, arguments), q = '<button type="button" class="ph-q" data-a="qsave"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M5 4h11l3 3v13H5z"/><path fill="none" stroke="currentColor" stroke-width="1.8" d="M8 4v5h7V4M8 20v-6h8v6"/></svg><span><b>Quick Save</b><small>Updates your autosave</small></span></button>';
  return h.indexOf('<div class="ph-more">') >= 0 ? h.replace('<div class="ph-more">', q + '<div class="ph-more">') : h;
};
var phShell50 = phShell;
phShell = function (tab) {
  var r = phShell50.apply(this, arguments);
  if (tab === 'home') { var qb = document.querySelector('#wpause .ph-q'); if (qb) qb.onclick = function (e) { e.stopPropagation(); AU.play('ui_sel'); svQuick(); }; }
  return r;
};
/* ---------- Game Over (Erik t1758u): Retry from the battle-start snapshot / Load the newest save / Return to Title ----------
 * Shown on the existing defeat screen (#result) for every normal battle loss (regular and boss, Ch1 and Ch2). Scripted losses
 * (goWhy() != '') keep their own wake-up exactly as before. See LOSS_PATHS.md for every loss path. No loops: one class observer. */
var GOV = { snap: null, cur: null, n: {}, retries: 0 };
function goWhy(st) { var c = (st && st.ctx) || {};
  if (!st) return 'none'; if (st.tut) return 'tutorial';
  if (c.gkLoop || c.gkAwaitBond || c.gkBond || c.gkFin || c.gkPhase === 1) return 'gouki-finale';
  if (c.ckDoom) return 'club-dump'; if (c.enfDoom || c.banRe || c.banF || c.hbF || c.c2ban) return 'enforcer-genji-wake';
  if (c.c2spar || c.matspar) return 'spar'; if (c.c2lesson) return 'lesson'; if (c.nurse) return 'nurse-office';
  if ((SAVE.chapter | 0) <= 1 && !SAVE.ch1 && typeof nurseDone === 'function' && !nurseDone()) return 'first-nurse-wake';
  return ''; }
var smGO = UI.startMatch;
UI.startMatch = function (act, o) {
  if (o && typeof o.onEnd === 'function' && !o.__goRetry) {
    try { GOV.snap = { act: act, o: o, base: Object.assign({}, o), ctx: JSON.stringify(o.ctx || {}), pst: JSON.stringify(o.pst == null ? null : o.pst), save: JSON.stringify(SAVE), key: (o.foes || []).join(',') + (o.boss ? ':boss' : o.mini ? ':' + o.mini : ''), t: Date.now(), room: W.inside ? W.inside.id : '' }; GOV.cur = o; ev('world:go:snap:' + GOV.snap.key); } catch (e) { GOV.snap = null; ev('world:go:snap:fail'); } }
  var r = smGO.apply(this, arguments); try { if (o && typeof o.onEnd === 'function') GOV.tok = root.FFF_UI.ST._matchTok; } catch (eT) {} return r;
};
function goNewest() { var best = null;
  for (var i = 0; i <= SLOTS; i++) { var o = slotRead(i), s = slotSum(o); if (!s || s.bad) continue; var t = (i === 0 ? (o.svW || o.svT) : o.svT) || 0; if (!best || t > best.t) best = { i: i, t: t, o: o, s: s }; }
  return best; }
function goEsc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function goPlace(b) { var loc = ''; try { loc = String(svLoc(b.o, b.s)).replace(/<[^>]*>/g, ''); } catch (e) {} return (loc || b.s.st || '') + (b.t ? ' \u00b7 ' + new Date(b.t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : ''); }
function goActs(R) {
  var b = goNewest(), box = document.getElementById('goActs'); if (!box) { box = document.createElement('div'); box.id = 'goActs'; var m = document.getElementById('rMap'); (m && m.parentNode ? m.parentNode : R).insertBefore(box, m || null); }
  box.innerHTML = '<button type="button" class="fff-btn primary go-b" data-g="retry">Retry<small>From the start of this fight</small></button>' +
    '<button type="button" class="fff-btn sv-sec go-b" data-g="load"' + (b ? '' : ' disabled') + '>Load<small>' + (b ? goEsc((b.i === 0 ? 'Auto-save' : 'Slot ' + b.i) + ' \u00b7 ' + goPlace(b)) : 'No save yet') + '</small></button>' +
    '<button type="button" class="fff-btn sv-sec go-b" data-g="title">Return to Title</button><p class="go-q" aria-live="polite"></p>';
  box.onclick = function (e) { e.stopPropagation(); var t = e.target.closest && e.target.closest('[data-g]'); if (!t || t.disabled) return; goPick(t.dataset.g, box, b); };
  setTimeout(function () { var f = box.querySelector('[data-g="retry"]'); if (f) try { f.focus({ preventScroll: true }); } catch (e2) {} }, 30);
}
function goAsk(box, txt, yes) { box.innerHTML = '<p class="go-ask">' + txt + '</p><button type="button" class="fff-btn primary go-b" data-g="yes">Yes</button><button type="button" class="fff-btn sv-sec go-b" data-g="no">Cancel</button>';
  box.onclick = function (e) { e.stopPropagation(); var t = e.target.closest && e.target.closest('[data-g]'); if (!t) return; AU.play(t.dataset.g === 'yes' ? 'ui_sel' : 'ui_back'); if (t.dataset.g === 'yes') yes(); else goActs(document.getElementById('result')); }; }
function goPick(g, box, b) {
  if (g === 'retry') { AU.play('ui_sel'); goRetry(); return; }
  if (g === 'load' && b) { AU.play('ui_sel'); ev('world:go:load:ask:' + b.i); goAsk(box, 'Load ' + goEsc(b.i === 0 ? 'the auto-save' : 'slot ' + b.i) + '?<small>' + goEsc(goPlace(b)) + '</small>', function () { ev('world:go:load:' + b.i); SV.pend = ''; slotLoad(b.i); }); return; }
  if (g === 'title') { AU.play('ui_sel'); ev('world:go:title:ask'); goAsk(box, 'Return to the title?<small>Your last save is kept. This fight is lost.</small>', function () { ev('world:go:title'); try { sessionStorage.setItem('fff_tret', '1'); } catch (eTr) {} SV.pend = ''; SV.reloading = 1; try { svOpenUnmark(); } catch (e) {} try { root.FFF_LOAD.show('Loading', true); } catch (e3) {} setTimeout(function () { try { root.location.reload(); } catch (e2) {} }, 320); /* GG-138 */ }); return; }
}
function goRetry() {
  var S = GOV.snap; if (!S) return false;
  var o = JSON.parse(S.save); Object.keys(SAVE).forEach(function (k) { delete SAVE[k]; }); Object.assign(SAVE, o);
  var B = S.base, n = Object.assign({}, B, { ctx: JSON.parse(S.ctx), pst: JSON.parse(S.pst), foes: (B.foes || []).slice(), __goRetry: 1 }); if (B.grp && B.grp.slice) n.grp = B.grp.slice(); if (B.foeNm) n.foeNm = Object.assign({}, B.foeNm); /* the options exactly as the fight started (the battle writes grade / koLead / drop onto its own copy) */
  GOV.retries++; GOV.cur = n; ev('world:go:retry:' + S.key + ':' + GOV.retries);
  goOff(); var R = document.getElementById('result'); if (R) R.className = 'screen';
  W.busy = true; W.on = false; try { hud(); } catch (e) {}
  UI.startMatch(S.act, n); return true;
}
function goOff() { dftKill(); var a = document.getElementById('goActs'); if (a) a.remove(); var m = document.getElementById('rMap'); if (m) m.style.display = ''; var R = document.getElementById('result'); if (R) R.classList.remove('gover'); }
function goOn(R) {
  var U = root.FFF_UI.ST, st = U && U.story; if (!st || !GOV.snap || U._matchTok !== GOV.tok) { ev('world:go:skip:nosnap'); return; }
  var why = goWhy(st); if (why) { ev('world:go:skip:' + why); return; }
  GOV.n[GOV.snap.key] = (GOV.n[GOV.snap.key] | 0) + 1;
  R.classList.add('gover'); var m = document.getElementById('rMap'); if (m) m.style.display = 'none';
  var t = document.getElementById('rTitle'); if (t) t.textContent = 'GAME OVER';
  var sb = document.getElementById('rSub'); if (sb) sb.innerHTML = '<span class="go-sub">' + (st.boss || st.mini || (st.ctx && st.ctx.c2boss) ? 'Down, but not out. Go again from the start of the fight, or pick up from your last save.' : 'You were knocked out. Go again from the start of the fight, or pick up from your last save.') + '</span>';
  goActs(R); try { dftPlay(st, R, GOV.n[GOV.snap.key] | 0); } catch (eD) { dftKill(); ev('world:dft:err:' + (eD && eD.message)); } ev('world:go:show:' + GOV.snap.key + ':' + GOV.n[GOV.snap.key]);
}
(function goWatch(n) { var R = document.getElementById('result'); if (!R) { if (n < 100) setTimeout(function () { goWatch(n + 1); }, 100); return; }
  var was = false; new MutationObserver(function () { var on = R.classList.contains('on') && R.classList.contains('lose') && R.classList.contains('story'); if (on && !was) goOn(R); if (!on && was) goOff(); was = on; }).observe(R, { attributes: true, attributeFilter: ['class'] }); })(0);
/* autosave guard: never write a save with a fight about to start on the spot (foes jumping in, a forced fight pending, a boss arrival), so Load can never drop you into a fight loop */
function svFoeLock() { try { if (W.forced || (W.foes && W.foes.length) || (typeof bossHoldStill === 'function' && bossHoldStill())) return 'foe'; } catch (e) {} return ''; }
/* ---------- Defeat moment (approved prototype /workspace/defeat-proto, Erik t1778u) ----------
 * Plays over the frozen battle right before the Game Over menu: 敗北 / DEFEAT stamp (slam, flash, shake), the winner's painted
 * portrait on the red/black panels, name plate + HP left, and his existing taunt typed out. Loss 2+ on the same fight is the short
 * repeat version (calm portrait, "LOSS ×n · HE REMEMBERS", his repeat line where one exists). Tap skips ahead; then the Game Over menu.
 * Scripted losses never get here (goOn returns first). Timers are game-clock setTimeouts (frozen by the true pause), motion is CSS
 * (held by the animation hold), and the whole subtree is removed when it ends: nothing runs afterwards. */
var DFT = { el: null, t: [], ph: 0, chars: [], R: null };
var DFT_REPEAT = { gouki: 'Come back when you\u2019re worth my time.', mb_field: 'Nobody outruns Bando Rikiya.', mb_cafe: 'Back again? Still sold out. Forever.' };
function dftAt(ms, fn) { DFT.t.push(setTimeout(fn, ms)); }
function dftClr() { DFT.t.forEach(clearTimeout); DFT.t = []; }
function dftCls(c) { if (DFT.el) DFT.el.classList.add(c); }
function dftSnd(k) { try { AU.play(k); } catch (e) {} }
function dftKill() { if (window.FFF_NGSKIP) window.FFF_NGSKIP.disarm('ch1:defeat');  try { if (root.CH1_VOICE) root.CH1_VOICE.stop('dft:kill'); } catch (eV) {} /* v6.7.32 */ dftClr(); var R = document.getElementById('result'); if (R) R.classList.remove('dft-on'); if (DFT.el && DFT.el.parentNode) DFT.el.remove(); DFT.el = null; DFT.ph = 0; DFT.chars = []; }
function dftInfo(st, R, n) {
  var id = st.koLead || (st.foes || [])[0] || '', bid = CHAR_INTRO[id] ? id : String(id || '').replace(/g$/, ''), ci = CHAR_INTRO[bid] || {}, K = root.FFF_KO || {}, c = {};
  try { c = (root.ENGINE && root.ENGINE.chars && root.ENGINE.chars()[id]) || {}; } catch (e) {}
  var a = R.querySelector('#rArt'), nm = ci.name || (a && a.querySelector('b') ? a.querySelector('b').textContent : '') || String(c.name || '').replace(/\s*\(sparring\)$/, '') || 'Unknown';
  var q = a && a.querySelector('u') ? a.querySelector('u').textContent.replace(/^[\u201c"]|[\u201d"]$/g, '') : '';
  var rep = n >= 2, line = (rep && DFT_REPEAT[bid]) || q || KO_TAUNT[bid] || KO_TAUNT_ANY[0];
  var who = ci.who || bid, url = '';
  try { if (typeof ptPaintUrl === 'function') url = ptPaintUrl(who, rep ? 'calm' : 'angry') || ptPaintUrl(bid, rep ? 'calm' : 'angry') || ''; } catch (e) {}
  if (!url) try { url = (K.bust && K.bust(id, rep ? 1 : 0)) || ''; } catch (e) {}
  if (!url && a) { var m = /url\(["']?([^"')]+)/.exec(a.style.backgroundImage || ''); if (m) url = m[1]; }
  var b = root.FFF_UI && root.FFF_UI.ST && root.FFF_UI.ST.b, f = null, hp = null;
  try { if (b && b.s) { for (var i = 1; i < b.s.length; i++) if (b.s[i] && (b.s[i].id === id || !f)) { if (b.s[i].id === id) { f = b.s[i]; break; } if (!f) f = b.s[i]; } } } catch (e) {}
  if (f) { var mx = f.max || f.mhp || f.maxHp || f.hpMax || f.hp0 || 0; if (mx) hp = [Math.max(0, f.hp | 0), mx | 0]; }
  var boss = !!(st.boss || st.mini || (st.ctx && (st.ctx.c2boss || st.ctx.mini)));
  return { id: id, bid: bid, name: nm, sub: ci.sub || '', line: line, url: url, hp: hp, rep: rep, n: n, boss: boss, more: Math.max(0, (st.foes || []).length - 1) };
}
function dftText(el, line) { el.innerHTML = ''; var chars = [], parts = String(line).split(/(Kazan|Ryo)/);
  parts.forEach(function (pt, pi) { if (!pt) return; var gold = pi % 2 === 1;
    pt.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(' ')); return; }
      var word = document.createElement('span'); word.style.display = 'inline-block'; if (gold) word.className = 'g';
      w.split('').forEach(function (ch) { var sp = document.createElement('span'); sp.textContent = ch; word.appendChild(sp); chars.push(sp); }); el.appendChild(word); }); });
  return chars; }
function dftPlay(st, R, n) {
  dftKill(); if (!R) return; var I = dftInfo(st, R, n), d = document.createElement('div'); d.id = 'dft'; d.className = (I.rep ? 'rep ' : '') + (I.boss ? 'boss' : 'reg');
  d.innerHTML = '<div id="dGray"></div><div class="dstage"><div id="dShake"><div id="dWash" class="L"></div><div id="dRays" class="L"></div><div id="dDots" class="L"></div><div id="dVig" class="L"></div>' +
    '<div id="dBack"><i></i><i></i></div><div id="dWin"><div id="dFrame"></div><div id="dClip"><img id="dImg" alt=""><div id="dShade"></div><div id="dPflash"></div></div></div>' +
    '<div id="dPlate"><div class="n"><b></b><small></small></div><div class="hp"><span>HP LEFT</span><u></u><span class="hn"></span></div></div>' +
    '<div id="dSay"><div class="tail"></div><div class="box"><div class="t"></div></div><div class="who"></div><div class="tick"></div></div>' +
    '<div id="dStamp"><span class="k">\u6557\u5317</span><span class="p">DEFEAT</span></div><div id="dLoss"><small>' + (I.boss ? 'BOSS FIGHT' : 'KNOCKED OUT') + '</small><b></b><em></em></div><div id="dChips"></div><div id="dSlash"></div>' +
    '</div></div><div id="dRflash"></div><div id="dFlash"></div>';
  var q = function (s) { return d.querySelector(s); };
  q('#dPlate b').textContent = I.name; if (String(I.name).length > 14) q('#dPlate b').style.fontSize = '21px'; q('#dPlate small').textContent = I.sub; q('#dSay .who').textContent = String(I.name).split(' ')[0];
  if (I.hp) { q('#dPlate .hn').textContent = I.hp[0] + '/' + I.hp[1]; q('#dPlate u').style.setProperty('--f', Math.round(I.hp[0] / Math.max(1, I.hp[1]) * 100) + '%'); } else q('#dPlate .hp').classList.add('no');
  q('#dLoss b').textContent = 'LOSS \u00d7' + Math.max(1, n); q('#dLoss em').textContent = I.rep ? (DFT_REPEAT[I.bid] ? 'HE REMEMBERS' : 'AGAIN') : '';
  if (I.more) q('#dChips').innerHTML = '<i>+' + I.more + '</i>';
  if (I.url) q('#dImg').src = I.url; else q('#dWin').style.display = 'none';
  DFT.chars = dftText(q('#dSay .t'), I.line); DFT.voiceWho = I.who || I.bid; DFT.voiceLine = I.line; /* v6.7.32 */
  var sc = Math.min(window.innerWidth / 390, window.innerHeight / 844); q('.dstage').style.transform = 'scale(' + sc.toFixed(4) + ')';
  document.body.appendChild(d); DFT.el = d; DFT.R = R; DFT.ph = 0; R.classList.add('dft-on');
  d.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); }, true); /* skipping only through FFF_NGSKIP */
  if (window.FFF_NGSKIP) window.FFF_NGSKIP.arm('ch1:defeat', { name: 'ch1:defeat', chapter: 'any', swallow: 1,
    active: function () { return DFT.el === d && DFT.ph < 3; },
    skip: function () { if (SAVE && SAVE.ngp) { dftSkip(true); } } });
  void d.offsetWidth; dftCls('go'); ev('world:dft:show:' + (I.boss ? 'boss' : 'reg') + ':' + I.bid + ':' + n + (I.rep && DFT_REPEAT[I.bid] ? ':line2' : ''));
  if (I.rep) { /* the fast retry loop stays quick: no slam, straight to the portrait and the line (~2 s) */
    dftCls('s-gray'); dftCls('s-rays'); dftAt(120, function () { dftCls('s-dock'); dftCls('s-panel'); dftSnd('whoosh'); });
    dftAt(220, function () { dftCls('s-portrait'); }); dftAt(700, function () { dftCls('s-name'); dftSnd('tap'); }); dftAt(860, function () { dftCls('s-say'); dftSnd('tap'); }); dftAt(1150, dftType); return; }
  dftAt(240, function () { dftCls('s-gray'); });
  dftAt(420, function () { dftCls('s-rays'); dftSnd('whoosh'); });
  dftAt(780, function () { dftCls('s-stamp'); dftSnd('boom'); });
  dftAt(1760, function () { dftCls('s-dock'); dftSnd('whoosh_c'); });
  dftAt(2050, function () { dftCls('s-panel'); });
  dftAt(2150, function () { dftCls('s-portrait'); dftSnd('whoosh'); });
  dftAt(2780, function () { dftCls('s-name'); dftSnd('tap'); });
  dftAt(3000, function () { dftCls('s-say'); dftSnd('tap'); });
  dftAt(3350, dftType);
}
function dftType() { if (!DFT.el) return; DFT.ph = 1; dftCls('s-say'); try { if (root.CH1_VOICE && DFT.voiceLine) root.CH1_VOICE.playLine(DFT.voiceWho, DFT.voiceLine, { source: 'KO_TAUNT loss screen' }); } catch (eV) {} /* v6.7.32 */ var i = 0, N = DFT.chars.length;
  (function step() { if (!DFT.el || DFT.ph !== 1) return; if (i < N) { DFT.chars[i].classList.add('on'); if (i % 3 === 0) dftSnd('tick'); i++; dftAt(34, step); } else dftDone(false); })(); }
function dftDone(fast) { if (!DFT.el) return; dftClr(); DFT.chars.forEach(function (c) { c.classList.add('on'); }); DFT.ph = 2; dftCls('s-done'); ev('world:dft:line');
  dftAt(fast ? 650 : 1500, dftEnd); }
function dftEnd() { var d = DFT.el; if (!d) return; if (window.FFF_NGSKIP) window.FFF_NGSKIP.disarm('ch1:defeat');  dftClr(); DFT.ph = 3; d.classList.add('out'); var R = DFT.R; if (R) R.classList.remove('dft-on'); ev('world:dft:end');
  setTimeout(function () { if (DFT.el === d) dftKill(); var f = document.querySelector('#goActs [data-g="retry"]'); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }, 400); }
function dftSkip(all) { if (!DFT.el || DFT.ph >= 3 || !(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp)) return; ev('world:dft:skip:' + DFT.ph);
  if (all === true) { try { if (root.CH1_VOICE) root.CH1_VOICE.stop('dft:kill'); } catch (eV) {} dftEnd(); return; }
  if (DFT.ph === 0) { dftClr(); var d = DFT.el; d.classList.add('skipping'); ['s-gray', 's-rays', 's-dock', 's-panel', 's-portrait', 's-name'].forEach(dftCls); setTimeout(function () { if (DFT.el === d) { d.classList.remove('skipping'); dftType(); } }, 60); return; }
  if (DFT.ph === 1) { dftDone(true); return; }
  if (DFT.ph === 2) { dftEnd(); return; } }
(function () { if (document.getElementById('dftCss')) return; var c = document.createElement('style'); c.id = 'dftCss'; c.textContent = "#dft{position:fixed;inset:0;z-index:60;overflow:hidden;pointer-events:auto;font-family:'Racing Sans One',Impact,sans-serif;color:#fff;-webkit-user-select:none;user-select:none;--red:#e0141e;--red2:#7a0b14;--gold:#ffcf40;--gold2:#ff9a1a}\n#dft *{box-sizing:border-box;margin:0;padding:0}\n#dft .dstage{position:absolute;left:50%;top:50%;width:390px;height:844px;margin:-422px 0 0 -195px;transform-origin:50% 50%}\n#dft .L{position:absolute;inset:0;pointer-events:none}\n#dft #dShake{position:absolute;inset:0}\n#dft #dGray{position:fixed;inset:0;background:rgba(14,14,18,.62);opacity:0}\n#dft #dWash{background:linear-gradient(180deg,rgba(5,6,10,.92) 0,rgba(5,6,10,.7) 150px,transparent 190px),radial-gradient(120% 70% at 50% 38%,rgba(122,11,20,0) 0,rgba(122,11,20,.42) 70%),linear-gradient(180deg,rgba(5,6,10,.55),rgba(5,6,10,.15) 40%,rgba(5,6,10,.7));opacity:0}\n#dft #dVig{background:radial-gradient(130% 100% at 50% 45%,transparent 45%,rgba(0,0,0,.88) 100%);opacity:0}\n#dft #dRays{inset:-60% -60%;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(224,20,30,.28) 0 1.2deg,transparent 1.2deg 9deg);-webkit-mask-image:radial-gradient(circle at 50% 50%,transparent 14%,#000 46%);mask-image:radial-gradient(circle at 50% 50%,transparent 14%,#000 46%)}\n#dft #dDots{opacity:0;background:radial-gradient(circle,rgba(0,0,0,.55) 1.3px,transparent 1.8px) 0 0/9px 9px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 60%);mask-image:linear-gradient(180deg,#000,transparent 60%)}\n#dft #dStamp{position:absolute;left:16px;top:20px;width:176px;transform-origin:50% 50%;opacity:0;--dx:96px;--dy:262px}\n#dft #dStamp .k{display:block;font:900 84px/.92 \"Hiragino Mincho ProN\",\"Noto Serif CJK JP\",\"Yu Mincho\",serif;letter-spacing:-4px;color:var(--red);-webkit-text-stroke:2px #fff;paint-order:stroke fill;transform:rotate(-5deg);text-shadow:3px 3px 0 #1a0204,6px 6px 0 #1a0204,0 0 22px rgba(224,20,30,.7)}\n#dft #dStamp .p{display:block;margin:2px 0 0 6px;width:150px;background:#fff;color:#0a0a0a;font:400 20px/1 'Racing Sans One',Impact,sans-serif;letter-spacing:5px;text-align:center;padding:4px 0 3px;transform:skewX(-14deg) rotate(-2deg);box-shadow:4px 4px 0 var(--red)}\n#dft #dSlash{position:absolute;left:-40px;top:392px;width:470px;height:8px;background:linear-gradient(90deg,transparent,#fff 12%,#fff 88%,transparent);transform:rotate(-18deg) scaleX(0);opacity:0;box-shadow:0 0 18px #fff,0 0 40px var(--red)}\n#dft #dFlash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none}\n#dft #dRflash{position:fixed;inset:0;background:radial-gradient(circle at 50% 40%,rgba(255,60,60,.85),rgba(224,20,30,0) 70%);opacity:0;pointer-events:none}\n#dft #dLoss{position:absolute;right:14px;top:34px;width:170px;text-align:right;opacity:0;transform:translateX(30px)}\n#dft #dLoss small{display:block;font:400 10px/1.2 'Racing Sans One',Impact,sans-serif;letter-spacing:2.5px;color:#9aa3c0}\n#dft #dLoss b{display:block;font:400 30px/1.05 'Racing Sans One',Impact,sans-serif;color:var(--gold);text-shadow:2px 2px 0 #000;letter-spacing:1px}\n#dft #dLoss em{display:inline-block;font:normal 400 10px/1 'Racing Sans One',Impact,sans-serif;letter-spacing:1.5px;color:#fff;background:var(--red2);padding:3px 7px;margin-top:3px;transform:skewX(-14deg)}\n#dft #dLoss em:empty{display:none}\n#dft #dChips{position:absolute;right:14px;top:112px;display:flex;gap:4px;opacity:0}\n#dft #dChips i{font:normal 400 11px/1 'Racing Sans One',Impact,sans-serif;letter-spacing:1px;background:#07080d;border:1px solid var(--red);padding:3px 6px;transform:skewX(-14deg)}\n#dft #dBack{position:absolute;left:-30px;top:150px;width:440px;height:318px;transform:translateX(120%)}\n#dft #dBack i{position:absolute;inset:0;display:block;clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);background:linear-gradient(100deg,#0a0a10 0,#0a0a10 28%,var(--red2) 28%,var(--red) 62%,#ff3a3a 100%)}\n#dft #dBack i+i{background:radial-gradient(circle,rgba(0,0,0,.5) 1.3px,transparent 1.8px) 0 0/8px 8px;-webkit-mask-image:linear-gradient(90deg,transparent 20%,#000);mask-image:linear-gradient(90deg,transparent 20%,#000)}\n#dft #dWin{position:absolute;left:34px;top:140px;width:322px;height:322px;transform:translateX(120%);filter:drop-shadow(0 8px 0 rgba(0,0,0,.65))}\n#dft #dFrame{position:absolute;inset:0;clip-path:polygon(11% 0,100% 0,89% 100%,0 100%);background:linear-gradient(135deg,var(--gold),#fff 40%,var(--gold2))}\n#dft #dClip{position:absolute;inset:4px;clip-path:polygon(11% 0,100% 0,89% 100%,0 100%);background:#0b0912;overflow:hidden}\n#dft #dImg{position:absolute;left:-6%;top:-4%;width:112%;height:auto;transform:scale(1.18);transform-origin:50% 22%}\n#dft #dShade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,rgba(10,6,16,.7))}\n#dft #dPflash{position:absolute;inset:0;background:#fff;opacity:0}\n#dft #dPlate{position:absolute;left:0;top:428px;width:310px;transform:translateX(-120%)}\n#dft #dPlate .n{display:block;background:#07080d;border-left:8px solid var(--gold);padding:8px 18px 6px 14px;transform:skewX(-14deg);box-shadow:5px 5px 0 var(--red)}\n#dft #dPlate .n b{display:block;font:400 26px/1 'Racing Sans One',Impact,sans-serif;letter-spacing:1.5px;color:#fff;transform:skewX(14deg);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#dft #dPlate .n small{display:block;font:400 11px/1.3 'Racing Sans One',Impact,sans-serif;letter-spacing:2px;color:var(--gold);transform:skewX(14deg);margin-top:3px;text-transform:uppercase}\n#dft #dPlate .n small:empty{display:none}\n#dft #dPlate .hp{display:flex;align-items:center;gap:6px;margin:6px 0 0 18px;font:400 10px/1 'Racing Sans One',Impact,sans-serif;letter-spacing:1.5px;color:#cfd5ea;transform:skewX(-14deg)}\n#dft #dPlate .hp u{display:block;width:84px;height:6px;background:#22263a;text-decoration:none;position:relative}\n#dft #dPlate .hp u:after{content:\"\";position:absolute;left:0;top:0;bottom:0;width:var(--f,50%);background:linear-gradient(90deg,#33d45a,#9bff6a)}\n#dft #dPlate .hp.no{display:none}\n#dft #dSay{position:absolute;left:28px;top:512px;width:338px;min-height:100px;opacity:0;transform:scale(.55) skewX(-6deg);transform-origin:90% 0}\n#dft #dSay .box{position:relative;background:#06060b;border:3px solid var(--red);padding:18px 16px 14px 44px;box-shadow:6px 6px 0 rgba(224,20,30,.9),0 0 0 2px #000;min-height:96px}\n#dft #dSay .box:before{content:\"\\201C\";position:absolute;left:8px;top:-2px;font:400 62px/1 'Racing Sans One',Impact,sans-serif;color:var(--red)}\n#dft #dSay .tail{position:absolute;right:46px;top:-16px;width:26px;height:16px;background:var(--red);clip-path:polygon(0 100%,100% 100%,70% 0)}\n#dft #dSay .t{font:400 24px/1.22 'Racing Sans One',Impact,sans-serif;letter-spacing:.6px;color:#fff;text-shadow:2px 2px 0 #000}\n#dft #dSay .t span span{visibility:hidden}\n#dft #dSay .t span span.on{visibility:visible}\n#dft #dSay .t .g{color:var(--gold)}\n#dft #dSay .who{position:absolute;right:10px;bottom:-12px;background:var(--red);color:#fff;font:400 10px/1 'Racing Sans One',Impact,sans-serif;letter-spacing:2px;padding:4px 8px 3px;transform:skewX(-14deg);opacity:0;text-transform:uppercase}\n#dft #dSay .tick{position:absolute;right:12px;bottom:8px;width:0;height:0;border:7px solid transparent;border-top:10px solid var(--gold);opacity:0}\n#dft #dHint{position:absolute;left:0;right:0;bottom:22px;text-align:center;font:400 10px/1 'Racing Sans One',Impact,sans-serif;letter-spacing:3px;color:#8d96b6;opacity:0}\n#dft.go #dHint{opacity:.7;transition:opacity .4s 1s}\n#dft.s-gray #dGray{opacity:1;transition:opacity .42s ease-out}\n#dft.s-gray #dWash,#dft.s-gray #dVig{opacity:1;transition:opacity .5s ease-out}\n#dft.s-rays #dRays,#dft.s-rays #dDots{opacity:1;transition:opacity .5s}\n#dft.s-rays #dRays{animation:dftRays .6s cubic-bezier(.2,.8,.2,1) both}\n@keyframes dftRays{0%{transform:scale(1.5) rotate(-4deg)}100%{transform:scale(1) rotate(0)}}\n#dft.s-stamp #dStamp{animation:dftSlam .62s cubic-bezier(.2,.9,.25,1) both}\n@keyframes dftSlam{0%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(6.2) rotate(-16deg)}38%{opacity:1;transform:translate(var(--dx),var(--dy)) scale(1.62) rotate(-3deg)}54%{transform:translate(var(--dx),var(--dy)) scale(1.9) rotate(-5deg)}74%{transform:translate(var(--dx),var(--dy)) scale(1.74) rotate(-4.5deg)}100%{opacity:1;transform:translate(var(--dx),var(--dy)) scale(1.79) rotate(-4.5deg)}}\n#dft.s-dock #dStamp{animation:dftDock .52s cubic-bezier(.5,0,.15,1) both}\n@keyframes dftDock{0%{opacity:1;transform:translate(var(--dx),var(--dy)) scale(1.79) rotate(-4.5deg)}100%{opacity:1;transform:none}}\n#dft.rep #dStamp{opacity:1;animation:dftIn .25s ease-out both}\n@keyframes dftIn{0%{opacity:0}100%{opacity:1}}\n#dft.s-stamp #dSlash{animation:dftSlash .5s cubic-bezier(.1,.8,.2,1) both}\n@keyframes dftSlash{0%{opacity:1;transform:rotate(-18deg) scaleX(0)}35%{opacity:1;transform:rotate(-18deg) scaleX(1)}100%{opacity:0;transform:rotate(-18deg) scaleX(1.05)}}\n#dft.s-stamp #dFlash{animation:dftFlash .34s ease-out both}\n@keyframes dftFlash{0%{opacity:.92}100%{opacity:0}}\n#dft.s-stamp #dRflash{animation:dftRf .7s ease-out both}\n@keyframes dftRf{0%{opacity:1}100%{opacity:0}}\n#dft.s-stamp #dShake{animation:dftShake .38s linear both}\n@keyframes dftShake{0%{transform:translate(0,0)}8%{transform:translate(-11px,7px) rotate(-.5deg)}18%{transform:translate(10px,-8px) rotate(.4deg)}30%{transform:translate(-7px,6px)}44%{transform:translate(5px,-4px)}60%{transform:translate(-3px,3px)}80%{transform:translate(1px,-1px)}100%{transform:translate(0,0)}}\n#dft.s-dock #dLoss,#dft.s-dock #dChips{opacity:1;transform:none;transition:opacity .35s .22s,transform .45s .22s cubic-bezier(.2,1.2,.3,1)}\n#dft.s-panel #dBack{animation:dftBack .5s cubic-bezier(.15,.9,.2,1) both}\n@keyframes dftBack{0%{transform:translateX(120%)}100%{transform:translateX(0)}}\n#dft.s-portrait #dWin{animation:dftWin .62s cubic-bezier(.2,.9,.25,1) both}\n@keyframes dftWin{0%{transform:translateX(120%)}62%{transform:translateX(-14px)}82%{transform:translateX(5px)}100%{transform:translateX(0)}}\n#dft.s-portrait #dImg{animation:dftPz 5.5s cubic-bezier(.2,.7,.2,1) both}\n@keyframes dftPz{0%{transform:scale(1.2)}100%{transform:scale(1.04)}}\n#dft.s-portrait #dPflash{animation:dftFlash .3s .34s ease-out both}\n#dft.s-name #dPlate{animation:dftPlate .45s cubic-bezier(.2,1.2,.3,1) both}\n@keyframes dftPlate{0%{transform:translateX(-120%)}100%{transform:translateX(0)}}\n#dft.s-say #dSay{animation:dftSay .38s cubic-bezier(.2,1.5,.35,1) both}\n@keyframes dftSay{0%{opacity:0;transform:scale(.55) skewX(-6deg)}100%{opacity:1;transform:scale(1) skewX(-6deg)}}\n#dft.s-say #dSay .who{opacity:1;transition:opacity .2s .3s}\n#dft.s-done #dSay .tick{opacity:1;animation:dftTick .7s ease-in-out 4 alternate}\n@keyframes dftTick{0%{transform:translateY(0)}100%{transform:translateY(4px)}}\n#dft.out{opacity:0;transition:opacity .38s ease;pointer-events:none}\n#dft.skipping *,#dft.skipping *:before,#dft.skipping *:after{animation-duration:1ms!important;animation-delay:0s!important;transition-duration:1ms!important;transition-delay:0s!important}\n#result.dft-on{background:transparent!important}#result.dft-on>*{visibility:hidden!important}\n@media (prefers-reduced-motion:reduce){#dft.s-stamp #dShake,#dft.s-stamp #dFlash,#dft.s-stamp #dRflash,#dft.s-stamp #dSlash{animation:none}}"; (document.head || document.documentElement).appendChild(c); })();
root.FFF_DFT = { st: DFT, skip: dftSkip, kill: dftKill, repeat: DFT_REPEAT };
root.FFF_GO = { why: goWhy, newest: goNewest, retry: goRetry, st: GOV, foeLock: function () { return svFoeLock(); } };
/* ---------- Save Code ---------- */
function svCodeMake(raw) { var b = btoa(unescape(encodeURIComponent(raw))); return 'FFF1-' + b + '-' + svHash(raw); }
var SV_MIN = 300; /* oldest save version a code may carry (svV); fresh() stamps SAVE_V */
function svCodeRead(code) {
  var c = String(code || '').replace(/\s+/g, ''); var m = /^FFF1-([A-Za-z0-9+/=]+)-([0-9a-f]{8})$/.exec(c);
  if (!m) return { err: 'That isn\u2019t a save code. Codes start with FFF1-.' };
  var raw; try { raw = decodeURIComponent(escape(atob(m[1]))); } catch (e) { return { err: 'That code is incomplete. Copy the whole code and try again.' }; }
  if (svHash(raw) !== m[2]) return { err: 'That code is damaged or cut off. Copy the whole code and try again.' };
  var o = svValid(raw), s = o && slotSum(o); if (!o || !s || s.bad) return { err: 'That code doesn\u2019t hold a game save.' };
  var v = o.svV | 0; /* the same save-version rule as the slots: older codes are migrated by load() when the game boots with them; too old (before SV_MIN) or unstamped ones are refused with a plain message */
  if (v < SV_MIN) return { err: 'This code is from an older version and can\u2019t be loaded.', tooOld: 1 };
  if (v > SAVE_V) return { err: 'This code is from a newer version of the game. Update the game first.', tooNew: 1 };
  return { raw: raw, o: o, s: s, migrate: v < SAVE_V };
}
function svCodeCard() {
  return '<article class="sv-card sv-code" data-slot="code"><div class="sv-face sv-codeic"><span></span></div><div class="sv-meta"><b>Save Code <span class="sv-tag">Backup</span></b>' +
    '<div class="sv-loc">Copy the game you are playing as a text code and keep it somewhere safe, or paste a code to load it.</div></div>' +
    '<div class="sv-acts"><button type="button" class="fff-btn primary" data-a="scodecopy">Copy code</button><button type="button" class="fff-btn sv-sec" data-a="scodepaste">Paste code</button></div></article>';
}
function svCodeClose() { var p = document.getElementById('svCode'); if (p) p.remove(); }
function svCodePanel(mode) {
  svCodeClose(); var host = document.getElementById('wpause'); if (!host) return null;
  var p = document.createElement('div'); p.id = 'svCode'; p.className = mode;
  var copy = mode === 'copy';
  p.innerHTML = '<div class="svc-box"><h2>' + (copy ? 'Your save code' : 'Paste a save code') + '</h2>' +
    '<p class="svc-txt">' + (copy ? 'This code is the game you are playing. Keep it in Notes or send it to yourself. Paste it here later to get this game back.' : 'Paste a code you copied before. Loading it replaces the game you are playing.') + '</p>' +
    '<textarea spellcheck="false" autocomplete="off" autocapitalize="off"' + (copy ? ' readonly' : ' placeholder="FFF1-\u2026"') + '></textarea><p class="svc-msg" aria-live="polite"></p>' +
    '<div class="svc-acts">' + (copy ? '<button type="button" class="fff-btn primary" data-c="copy">Copy</button>' : '<button type="button" class="fff-btn sv-sec" data-c="paste">Paste</button><button type="button" class="fff-btn primary" data-c="load">Load code</button>') +
    '<button type="button" class="fff-btn sv-sec" data-c="close">Close</button></div></div>';
  p.onclick = function (e) { e.stopPropagation(); }; host.appendChild(p); return p;
}
function svCopyText(ta, msg) {
  var txt = ta.value, done = function (ok) { msg.textContent = ok ? 'Copied. Paste it somewhere safe.' : 'Select the code and copy it.'; msg.className = 'svc-msg ' + (ok ? 'ok' : ''); ev('world:code:copy:' + (ok ? 1 : 0)); };
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { ta.focus(); ta.select(); var k = false; try { k = document.execCommand('copy'); } catch (e) {} done(k); }); return; } } catch (e) {}
  ta.focus(); ta.select(); var k2 = false; try { k2 = document.execCommand('copy'); } catch (e2) {} done(k2);
}
function svCodeCopy() {
  if (!svBusy(true)) { SV.force = 1; try { save(); } catch (e) {} SV.force = 0; }
  var raw = null; try { raw = localStorage.getItem('fff_world'); } catch (e) {} if (!svValid(raw)) { try { raw = JSON.stringify(SAVE); } catch (e2) {} }
  var p = svCodePanel('copy'); if (!p) return; var ta = p.querySelector('textarea'), msg = p.querySelector('.svc-msg'); ta.value = svCodeMake(raw);
  p.querySelector('[data-c="copy"]').onclick = function () { AU.play('ui_sel'); svCopyText(ta, msg); };
  p.querySelector('[data-c="close"]').onclick = function () { AU.play('ui_back'); svBackup(); };
  ev('world:code:show'); svCopyText(ta, msg);
}
function svCodePaste() {
  var p = svCodePanel('paste'); if (!p) return; var ta = p.querySelector('textarea'), msg = p.querySelector('.svc-msg'), btn = p.querySelector('[data-c="load"]'), got = null;
  function bad(t) { msg.textContent = t; msg.className = 'svc-msg err'; got = null; btn.textContent = 'Load code'; ev('world:code:bad'); }
  ta.oninput = function () { got = null; btn.textContent = 'Load code'; msg.textContent = ''; msg.className = 'svc-msg'; };
  p.querySelector('[data-c="paste"]').onclick = function () { AU.play('ui_sel'); try { if (navigator.clipboard && navigator.clipboard.readText) { navigator.clipboard.readText().then(function (t) { ta.value = t || ''; ta.oninput(); }, function () { ta.focus(); msg.textContent = 'Tap and hold in the box, then Paste.'; }); return; } } catch (e) {} ta.focus(); msg.textContent = 'Tap and hold in the box, then Paste.'; };
  p.querySelector('[data-c="close"]').onclick = function () { AU.play('ui_back'); svBackup(); };
  btn.onclick = function () {
    if (got) { AU.play('ui_sel'); ev('world:code:load'); if (!svLoadText(got.raw, 'code')) bad('Could not load this code. Your current game is untouched.'); return; }
    var r = svCodeRead(ta.value); if (r.err) { AU.play('ui_back'); bad(r.err); return; }
    got = r; AU.play('ui_sel'); msg.className = 'svc-msg ok'; msg.textContent = 'Found: ' + slotLine(r.s) + '. ' + (r.migrate ? 'It is from an older version and will be updated as it loads. ' : '') + 'Tap Load to play it. The game you are playing now is replaced.'; btn.textContent = 'Load'; ev('world:code:ok');
  };
  setTimeout(function () { try { ta.focus(); } catch (e) {} }, 30);
}
function svCodeBind() { var o = document.getElementById('wpause'); if (!o) return; [].forEach.call(o.querySelectorAll('[data-a="sbackup"]'), function (b) { b.onclick = function (e) { e.stopPropagation(); AU.play('ui_sel'); svBackup(); }; }); }
var savesPane40 = savesPane;
savesPane = function () { var h = savesPane40.apply(this, arguments); setTimeout(svCodeBind, 0); return h.replace('<span></span></h1></header>', '<span></span></h1><button type="button" class="sv-bk" data-a="sbackup">Backup</button></header>'); };
function svBackup() { /* one tap in from Saves: Copy my code / Paste a code */
  svCodeClose(); var host = document.getElementById('wpause'); if (!host) return null;
  var p = document.createElement('div'); p.id = 'svCode'; p.className = 'backup';
  p.innerHTML = '<div class="svc-box"><h2>Backup</h2><p class="svc-txt">A save code is your game as a line of text. Keep it somewhere safe, and paste it back here to get that game back.</p>' +
    '<div class="svc-acts col"><button type="button" class="fff-btn primary" data-c="bcopy">Copy my code</button><button type="button" class="fff-btn sv-sec" data-c="bpaste">Paste a code</button></div>' +
    '<div class="svc-acts"><button type="button" class="fff-btn sv-sec" data-c="close">Close</button></div></div>';
  p.onclick = function (e) { e.stopPropagation(); }; host.appendChild(p);
  p.querySelector('[data-c="bcopy"]').onclick = function () { AU.play('ui_sel'); svCodeCopy(); };
  p.querySelector('[data-c="bpaste"]').onclick = function () { AU.play('ui_sel'); svCodePaste(); };
  p.querySelector('[data-c="close"]').onclick = function () { AU.play('ui_back'); svCodeClose(); };
  ev('world:backup:open'); return p;
}
var phSavesScreen40 = phSavesScreen;
phSavesScreen = function () { var r = phSavesScreen40.apply(this, arguments); svCodeBind(); return r; };
(function () { if (document.getElementById('svsolidcss')) return; var st = document.createElement('style'); st.id = 'svsolidcss'; st.textContent =
  '#svInd{max-width:72vw;white-space:normal;position:fixed;z-index:70;right:10px;top:calc(env(safe-area-inset-top,0px) + 64px);display:flex;align-items:center;gap:6px;padding:5px 10px 5px 8px;background:rgba(18,16,40,.82);box-shadow:inset 0 0 0 1px rgba(255,207,64,.45);clip-path:polygon(0 5px,5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%);color:#f4f1ea;font:800 11px/1 -apple-system,system-ui,sans-serif;letter-spacing:.04em;opacity:0;transform:translateY(-4px);transition:opacity .2s ease,transform .2s ease;pointer-events:none;}' +
  '#svInd.on{opacity:1;transform:none;}#svInd i{position:relative;width:11px;height:11px;border:2px solid #ffcf40;border-radius:2px;box-sizing:border-box;}#svInd i::before{content:"";position:absolute;left:1px;right:1px;top:0;height:3px;background:#ffcf40;}' +
  '#svInd.saving i{border-color:#b9b0e0;}#svInd.saving i::before{background:#b9b0e0;}#svInd.bad{box-shadow:inset 0 0 0 1px rgba(255,138,122,.8);}#svInd.bad i{border-color:#ff8a7a;}#svInd.bad i::before{background:#ff8a7a;}#svInd.saved i{border-color:#4fd1b5;}#svInd.saved i::before{background:#4fd1b5;}' +
  
  '#wpause.sv-on .sv-card.sv-code{box-shadow:inset 3px 0 0 #b9b0e0, inset 0 0 0 1px rgba(185,176,224,.35);}#wpause.sv-on .sv-codeic{display:flex;align-items:center;justify-content:center;}' +
  '#wpause.sv-on .sv-codeic span{width:30px;height:22px;border:2px solid #b9b0e0;position:relative;}#wpause.sv-on .sv-codeic span::before,#wpause.sv-on .sv-codeic span::after{content:"";position:absolute;left:4px;right:4px;height:2px;background:#b9b0e0;top:5px;}#wpause.sv-on .sv-codeic span::after{top:11px;right:10px;}' +
  '#svCode{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(7,6,15,.72);box-sizing:border-box;font-family:-apple-system,system-ui,sans-serif;color:#eef;}' +
  '#svCode .svc-box{width:100%;max-width:420px;background:rgba(28,22,58,.96);box-shadow:inset 3px 0 0 #ffcf40, inset 0 0 0 1px rgba(255,207,64,.35);clip-path:polygon(0 8px,8px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%);padding:14px;display:flex;flex-direction:column;gap:10px;box-sizing:border-box;}' +
  '#svCode h2{margin:0;font:800 18px/1.1 -apple-system,system-ui,sans-serif;color:#fff;}#svCode .svc-txt{margin:0;font:600 13px/1.35 -apple-system,system-ui,sans-serif;color:#b9b0e0;}' +
  '#svCode textarea{width:100%;height:120px;box-sizing:border-box;resize:none;border:0;border-radius:0;padding:8px;background:#0f0d22;color:#f4f1ea;box-shadow:inset 0 0 0 1px rgba(185,176,224,.35);font:600 11px/1.3 ui-monospace,Menlo,monospace;word-break:break-all;-webkit-user-select:text;user-select:text;}' +
  '#svCode .svc-msg{margin:0;min-height:16px;font:700 12px/1.35 -apple-system,system-ui,sans-serif;color:#b9b0e0;}#svCode .svc-msg.ok{color:#4fd1b5;}#svCode .svc-msg.err{color:#ff8a7a;}' +
  '#svCode textarea:focus{outline:2px solid #ffcf40;outline-offset:0;}#svCode .svc-acts{display:flex;gap:8px;}#result.gover #goActs{display:flex;flex-direction:column;gap:8px;width:100%;max-width:360px;margin:10px auto 0;}#result.gover .go-b{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:52px;gap:3px;font-size:17px;}#result.gover .go-b small{font-size:11px;font-weight:600;opacity:.75;}#result.gover .go-ask{margin:0 0 4px;text-align:center;color:#f4f1ea;font:800 16px/1.3 system-ui;}#result.gover .go-ask small{display:block;margin-top:4px;font-weight:600;font-size:12px;opacity:.75;}#result.gover .go-b:focus-visible{outline:2px solid #ffcf40;outline-offset:2px;}#svCode .svc-acts.col{flex-direction:column;}#svCode .svc-acts.col .fff-btn{min-height:54px;font-size:16px;}#wpause.sv-on .sv-bk{margin-left:auto;min-height:34px;padding:0 14px;border:0;background:rgba(18,16,40,.6);box-shadow:inset 0 0 0 1px rgba(255,207,64,.45);clip-path:polygon(0 5px,5px 0,100% 0,100% calc(100% - 5px),calc(100% - 5px) 100%,0 100%);color:#f4f1ea;font:800 12px/1 -apple-system,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;}#svCode .fff-btn{min-height:46px;padding:0 8px;white-space:nowrap;}';
  document.head.appendChild(st); })();
root.FFF_SV.quick = svQuick; root.FFF_SV.menuWhy = menuWhy; root.FFF_SV.put = svPut; root.FFF_SV.valid = svValid; root.FFF_SV.busy = svBusy; root.FFF_SV.recover = svRecover; root.FFF_SV.codeMake = svCodeMake; root.FFF_SV.codeRead = svCodeRead; root.FFF_SV.loadText = svLoadText; root.FFF_SV.ind = svInd; root.FFF_SV.flame = svFlame; root.FFF_SV.pickAuto = svPickAuto; root.FFF_SV.roll = svRoll; root.FFF_SV.migrate = svMigrate;

/* ---------- GGD-350: alley-entrance checkpoint + escape retreat (Ch2 only; Chapter 1 never has a c2Room) ----------
 * Alleys (the Ch2 stealth streets) register themselves in FFF_CKPT.alleys[roomKey] (entry, swap, escape). Rules:
 *  - ONE checkpoint per alley, at its entrance (the stealth module calls FFF_CKPT.save when Ryo arrives and after an escape retreat).
 *  - no autosave inside an alley, mid-wave, or within CK_DANGER px of an enemy: the autosave waits (svDefer / svPendTick) until it is calm.
 *    A manual / forced save inside an alley is written at the entrance with the street's men back at their checkpoint state.
 *  - open streets (c2 town): the position of the last autosave that was clear of every enemy is the safe spot; escaping a fight returns Ryo + Aoi there
 *    with a brief re-tag cooldown. */
var CK_DANGER = 260;
var CKP = root.FFF_CKPT || (root.FFF_CKPT = { alleys: {} }); if (!CKP.alleys) CKP.alleys = {};
CKP.safe = CKP.safe || null;
function ckAlley() { try { var k = c2Room(); return k ? (CKP.alleys[k] || null) : null; } catch (e) { return null; } }
function ckDanger() {
  try { if (c2Room() !== 'town' || !W.ryo) return '';
    if (W.waveQ || W.wavePend) return 'wave';
    var r = W.ryo, L = (W.dgF || []).concat(W.foes || []), i, f, s;
    for (i = 0; i < L.length; i++) { f = L[i]; s = f && (f.s || f); if (!s || typeof s.x !== 'number' || !s.el || !s.el.isConnected || f.off || f.downed || f.dead || s.el.style.visibility === 'hidden') continue;
      if (Math.hypot(s.x - r.x, s.y - r.y) < CK_DANGER) return 'danger'; }
  } catch (e) {} return ''; }
function ckLock() { if (SV.ck) return ''; if (ckAlley()) return 'alley'; return ckDanger(); }
function ckSwapOut() { var A = ckAlley(); return A && A.swap ? A.swap() : null; }
function ckSafeNote() { try { if (c2Room() !== 'town' || !W.ryo || ckDanger()) return; CKP.safe = { x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), t: Date.now() }; } catch (e) {} }
CKP.save = function (key, why, kind) { var f0 = SV.force, c0 = SV.ck, k0 = SV.ckKind; SV.force = 1; SV.ck = 1; SV.ckKind = kind || 'alley'; if (Date.now() - SV.indT > 5000) SV.indT = 0; var ok = false; try { ok = save(); } catch (e) {} SV.force = f0; SV.ck = c0; SV.ckKind = k0; ev('world:ck:save:' + (key || '') + ':' + (why || '') + ':' + (ok ? 1 : 0)); return ok; };

/* ---------- GGD-360: guaranteed checkpoint saves (Chapter 2 on): before a base entrance, before a boss door, before a crew (takeover) choice. Written at the door, even if
   an autosave was waiting; never inside an alley (the alley has its own entrance checkpoint). A door met mid-scene waits for the calm and is then written as the same checkpoint. ---------- */
var CK_GRP = { arcade: ['arcade'], game: ['game', 'gc', 'gcback', 'gccard', 'gccam'], sento: ['sento', 'sentoU', 'sentoK'], depot: ['depot', 'dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut'], casino: ['club', 'ckback', 'ckoff', 'cadoor', 'castock', 'cahold', 'cacage', 'cacam'], tower: ['roof'], market: ['market'], pier: ['pier'], dock: ['dock'] };
var CK_BOSSD = { dshut: 1, sentoK: 1, ckoff: 1 };
function ckGrp(k) { for (var g in CK_GRP) if (CK_GRP[g].indexOf(k) >= 0) return g; return ''; }
CKP.cp = function (kind) {
  try { if (SV.reloading || !built || !W.placed || !W.ryo || !c2On() || ckAlley()) return false;
    var why = svBusy(true) || svFoeLock(); if (why === 'fade') why = '';
    if (why) { SV.ckWant = kind; svDefer('cp:' + kind); ev('world:ck:cp:wait:' + kind + ':' + why); return false; }
    return CKP.save(kind, 'cp', kind); } catch (e) { return false; } };
var ig40 = intGo;
intGo = function (id) { try { var D = INT[id], to = D && D.c2; if (to && W.placed && c2On()) { var from = c2Room() || '', gT = ckGrp(to), gF = ckGrp(from), kind = ''; if (gT && gT !== gF) kind = 'base'; else if (CK_BOSSD[to] && from !== to) kind = 'boss'; if (kind) CKP.cp(kind); } } catch (eG) {} return ig40.apply(this, arguments); };
var lmb40 = c2LmBoss;
c2LmBoss = function (k) { try { if (W.c2n && W.c2n.boss && !W.c2busy && !W.busy) CKP.cp('boss'); } catch (eB) {} return lmb40.apply(this, arguments); };
var dlg40 = dialog;
dialog = function (html, btns) { try { if (btns && btns.some && btns.some(function (b) { return b && /^(Shake on it|Commit to)/.test(String(b[0])); })) CKP.cp('take'); } catch (eD) {} return dlg40.apply(this, arguments); };
/* masa-depot-fixes post-fight (Ernest t4777u, Dec 18 2026): once Masa is beaten, a save made in the Lift Shutter boss room (dshut) is written as the Lift antechamber (dant),
   just south of the steel door from the shutter, so reloading never puts Ryo back inside the boss room and never re-triggers the boss fight or the freight-lift scene. */
var isaMasa = intSaveAt;
intSaveAt = function () { var r = isaMasa.apply(this, arguments); try { if (r && INT[r.id] && INT[r.id].c2 === 'dshut') { var S5 = c2S(), ns5 = (S5 && S5.e && S5.e.nq) || {}, st5 = ns5.dep || '', won5 = st5 === 'won' || st5 === 'done' || (S5.q && S5.q.cq2_s2_depot === 9) || !!(S5.e && S5.e.seal_depot); if (won5 && INT.c2_nq_dant) { r = { id: 'c2_nq_dant', x: 420, y: 330, d: 0 }; ev('world:s2p5:save:dshut->dant'); } } } catch (eM) {} return r; };
/* a save made inside an alley lands at the entrance *//* a save made inside an alley lands at the entrance */
var isa40 = intSaveAt;
intSaveAt = function () { var r = isa40.apply(this, arguments); try { var A = r && ckAlley(); if (A) { r.x = A.entry[0]; r.y = A.entry[1]; r.d = A.entry[2] | 0; } } catch (e) {} return r; };
/* GG-244 PR A (Issue #27): shared route-keyed post-boss outside-reload helper for Chapter 2 and later boss / sub-boss rooms.
   Chapter 1 is locked: nothing here touches Ch1 rooms or scenes. Rule (Ch2+): entering a boss / sub-boss room starts the encounter
   (cinematics and bond scenes belong before entry or after defeat), and a reload after the boss fight + post-boss scene puts Ryo & Aoi
   cleanly OUTSIDE the boss room with the fight and scene marked done, so the boss never re-triggers and nobody is trapped inside.
   Registry CH2_BOSS_ROOMS, keyed by the room key (INT[id].c2). Each entry:
     { id: building id, room: room key, chapter: 2, boss: enemy id,
       doneFlag / sceneFlag: c2S().e flags (or a function) that say the fight / the post-boss scene are done,
       outside: { loc: INT id, x, y, d } or a route-keyed map { '*': {...}, arc: {...}, neo: {...}, bat: {...}, dep: {...} } (route = c2S().e.run_fac),
       exempt: 'own-faction-handover' + exemptRoutes: [routes] when the room legitimately hands over to the player's own chosen faction,
       legacy: true when the room keeps its own verified save handler (Masa's dshut -> dant at the masa-depot-fixes block above) }
   PR C registers and migrates the remaining Ch2 rooms; until then they are audited as WARN by building_check --boss-rooms. */
var CH2_BOSS_ROOMS = {};
function c2BossRoute() { try { var e = c2S().e || {}; return e.run_fac || (e.solo ? 'solo' : '') || '*'; } catch (x) { return '*'; } }
function c2BossRoomReg(roomKey, spec) { if (!roomKey || !spec) return null; spec.room = spec.room || roomKey; if (!spec.chapter) spec.chapter = 2; CH2_BOSS_ROOMS[roomKey] = spec; return spec; }
function c2BossFlag(f) { if (!f) return false; if (typeof f === 'function') { try { return !!f(); } catch (x) { return false; } } try { var S = c2S(); return !!((S && S.e && S.e[f]) || (S && S.q && S.q[f] === 9)); } catch (x) { return false; } }
function c2BossExempt(spec, route) { if (!spec || spec.exempt !== 'own-faction-handover') return false; if (!Array.isArray(spec.exemptRoutes) || !spec.exemptRoutes.length) return false; route = route || c2BossRoute(); return spec.exemptRoutes.indexOf(route) >= 0; }
function c2OutsideReloadFor(roomKey, route) {
  var spec = CH2_BOSS_ROOMS[roomKey]; if (!spec || !spec.outside) return null;
  var o = spec.outside; if (!o.loc) { route = route || c2BossRoute(); o = o[route] || o['*']; }
  if (!o || !o.loc) return null;
  return { id: o.loc, x: o.x, y: o.y, d: o.d | 0 }; }
function c2RecordBossClear(roomKey, opts) {
  opts = opts || {}; var spec = CH2_BOSS_ROOMS[roomKey] || {};
  try { var e = c2S().e, flags = [].concat(opts.flags || [], opts.doneFlag || spec.doneFlag || [], opts.sceneFlag || spec.sceneFlag || []);
    flags.forEach(function (f) { if (typeof f === 'string' && f) e[f] = 1; });
    if (opts.save !== false) save();
    ev('world:c2:bossclear:' + roomKey + ':' + c2BossRoute()); } catch (x) {}
  return c2OutsideReloadFor(roomKey, opts.route); }
function c2BossOutsideSave(r) {
  if (!r || !r.id || typeof INT === 'undefined' || !INT[r.id] || typeof SAVE === 'undefined' || !SAVE || (SAVE.chapter | 0) < 2) return r;
  var k = INT[r.id].c2, spec = k && CH2_BOSS_ROOMS[k];
  if (!spec || spec.legacy || (spec.chapter | 0) < 2) return r;
  var route = c2BossRoute(); if (c2BossExempt(spec, route)) return r;
  if (!c2BossFlag(spec.doneFlag) || !(spec.sceneFlag ? c2BossFlag(spec.sceneFlag) : true)) return r;
  var o = c2OutsideReloadFor(k, route); if (!o || !INT[o.id]) return r;
  ev('world:c2:bossout:' + k + '->' + INT[o.id].c2 + ':' + route); return o; }
c2BossRoomReg('dshut', { id: 'masa_depot', room: 'dshut', chapter: 2, boss: 'mb2_depot', doneFlag: function () { try { var S5 = c2S(), ns5 = (S5 && S5.e && S5.e.nq) || {}, st5 = ns5.dep || ''; return st5 === 'won' || st5 === 'done' || (S5.q && S5.q.cq2_s2_depot === 9) || !!(S5.e && S5.e.seal_depot); } catch (x) { return false; } },
  sceneFlag: 'seal_depot', outside: { loc: 'c2_nq_dant', x: 420, y: 330, d: 0 }, exempt: 'own-faction-handover', exemptRoutes: ['dep'], legacy: true });
c2BossRoomReg('sento', { id: 'goda_bathhouse', room: 'sento', chapter: 2, boss: 'mb2_sento',
  doneFlag: function () { try { var S = c2S(), e = (S && S.e) || {}; return !!((SAVE.mb && SAVE.mb.mb2_sento) || e.seal_sento || (e.jr && e.jr.goda)); } catch (x) { return false; } },
  sceneFlag: 'seal_sento',
  outside: { '*': { loc: 'c2_town', x: 380, y: 2670, d: 0 }, neo: { loc: 'c2_town', x: 380, y: 2670, d: 0 } },
  exempt: 'own-faction-handover', exemptRoutes: ['bat'] });
c2BossRoomReg('arcade', { id: 'nails_arcade', room: 'arcade', chapter: 2, boss: 'mb2_arcade',
  doneFlag: function () { try { var S = c2S(), e = (S && S.e) || {}; return !!((SAVE.mb && SAVE.mb.mb2_arcade) || e.seal_arcade || (e.ca && e.ca.betray)); } catch (x) { return false; } },
  sceneFlag: 'seal_arcade',
  outside: { '*': { loc: 'c2_town', x: 2180, y: 3382, d: 0 } },
  exempt: 'own-faction-handover', exemptRoutes: ['arc'] });
c2BossRoomReg('gcback', { id: 'gc_back', room: 'gcback', chapter: 2, boss: 'mb2_game',
  doneFlag: function () { try { var S = c2S(), e = (S && S.e) || {}; return !!((SAVE.mb && SAVE.mb.mb2_game) || e.seal_game || (e.j6 && (e.j6.stg === 'won' || e.j6.stg === 'done'))); } catch (x) { return false; } },
  sceneFlag: 'seal_game',
  outside: { '*': { loc: 'c2_j6_gc', x: 1100, y: 275, d: 1 } },
  exempt: 'own-faction-handover', exemptRoutes: ['neo'] });
c2BossRoomReg('ckoff', { id: 'casino_back', room: 'ckoff', chapter: 2, boss: 'chinpira1',
  doneFlag: function () { try { var S = c2S(), e = (S && S.e) || {}; return !!(e.ckSlip || (e.j6 && e.j6.tetsu)); } catch (x) { return false; } },
  sceneFlag: function () { try { var S = c2S(), e = (S && S.e) || {}; return !!(e.ckSlip || (e.j6 && e.j6.ckLink)); } catch (x) { return false; } },
  outside: { '*': { loc: 'c2_town', x: 3226, y: 1636, d: 0 } } });
c2BossRoomReg('roof', { id: 'central_tower_roof', room: 'roof', chapter: 2, boss: 'c2_boss',
  doneFlag: 'bossWon', sceneFlag: 'ch2done',
  outside: { '*': { loc: 'c2_town', x: 3000, y: 3720, d: 0 } } });
/* GG-273: Ch1 + Ch2 unbeaten boss-room save redirect & post-escape relocation (preserves ckKind === 'boss' checkpoints; does not alter Ch1 story beats/lead-ins) */
c2BossRoomReg('cadoor', { id: 'club_corridor', room: 'cadoor', chapter: 2, boss: 'mb2_arcade',
  doneFlag: function () { try { var S = c2S(), e = (S && S.e) || {}; return !!((SAVE.mb && SAVE.mb.mb2_arcade) || (e.ca && e.ca.nailsDown) || e.seal_arcade); } catch (x) { return false; } },
  outside: { '*': { loc: 'c2_club', x: 300, y: 240, d: 0 } } });
c2BossRoomReg('cahold', { id: 'nails_hold', room: 'cahold', chapter: 2, boss: 'n13flip',
  doneFlag: function () { try { var S = c2S(), e = (S && S.e) || {}; return !!(e.ca && (e.ca.flipDown || e.ca.box)); } catch (x) { return false; } },
  outside: { '*': { loc: 'c2_j6_castock', x: 450, y: 300, d: 0 } } });
var CH1_BOSS_ROOMS = {
  dl_archive: { id: 'dl_archive', boss: 'mb_lib', done: function () { return typeof beaten === 'function' && beaten('mb_lib'); },
    outside: function () { var p = typeof libLand === 'function' && typeof LIBG !== 'undefined' ? libLand(LIBG.ante, 'gW') : [216, 498, 2]; return { id: 'dl_ante', x: Math.round(p[0]), y: Math.round(p[1]), d: p[2] | 0 }; } },
  am_stage: { id: 'am_stage', boss: 'mb_art', done: function () { return typeof beaten === 'function' && beaten('mb_art'); },
    outside: function () { var p = typeof libLand === 'function' && typeof ARTG !== 'undefined' ? libLand(ARTG.hall, 'gN') : [637, 252, 0]; return { id: 'am_hall', x: Math.round(p[0]), y: Math.round(p[1]), d: p[2] | 0 }; } },
  cf_dining: { id: 'cf_dining', boss: 'mb_cafe', done: function () { return typeof beaten === 'function' && beaten('mb_cafe'); },
    outside: function () { var p = typeof libLand === 'function' && typeof CAFG !== 'undefined' ? libLand(CAFG.line, 'gN') : [573, 238, 0]; return { id: 'cf_line', x: Math.round(p[0]), y: Math.round(p[1]), d: p[2] | 0 }; } },
  sf_track: { id: 'sf_track', boss: 'mb_field', done: function () { return typeof beaten === 'function' && beaten('mb_field'); },
    outside: function () { var p = typeof libLand === 'function' && typeof FLDG !== 'undefined' ? libLand(FLDG.lockers, 'gN') : [573, 238, 0]; return { id: 'sf_lockers', x: Math.round(p[0]), y: Math.round(p[1]), d: p[2] | 0 }; } },
  gy_arena: { id: 'gy_arena', boss: 'gouki', final: 1, done: function () { return !!(SAVE.gouki || (typeof goukiDown === 'function' && goukiDown())); },
    outside: function () { var p = typeof libLand === 'function' && typeof GYMG !== 'undefined' ? libLand(GYMG.side, 'gN') : [573, 238, 0]; return { id: 'gy_side', x: Math.round(p[0]), y: Math.round(p[1]), d: p[2] | 0 }; } }
};
function bossRoomOutsideSpot(intId, includeDone) {
  if (!intId || typeof INT === 'undefined' || !INT[intId]) return null;
  var c1 = CH1_BOSS_ROOMS[intId];
  if (c1) {
    if (!includeDone && c1.done()) return null;
    var o1 = c1.outside();
    return o1 && INT[o1.id] ? o1 : null;
  }
  var k = INT[intId].c2, c2 = k && CH2_BOSS_ROOMS[k];
  if (c2) {
    var route = c2BossRoute();
    if (c2BossExempt(c2, route)) return null;
    if (!includeDone && c2BossFlag(c2.doneFlag)) return null;
    var o2 = c2OutsideReloadFor(k, route);
    return o2 && INT[o2.id] ? o2 : null;
  }
  return null;
}
function bossRoomUnbeatenSave(r) {
  if (!r || !r.id) return r;
  var o = bossRoomOutsideSpot(r.id, false);
  if (!o) return r;
  ev('world:boss:save:out:' + r.id + '->' + o.id);
  return o;
}
function bossEscapeRelocate(fromId) {
  var o = bossRoomOutsideSpot(fromId, true);
  if (!o || !INT[o.id]) return false;
  var D = INT[o.id], at = [o.x, o.y, o.d | 0];
  W.c2busy = 0; W.gymBossBusy = 0; W.gkCine = 0; W.gkLock = 0; W.fldBossBusy = 0;
  W.busy = false; W.dlg = false; W.cut = false; W.forced = null; W.path = []; W.arrive = null; W.dgFight = null;
  if (D.c2 && typeof c2Go === 'function') { W.ckQuietGo = 1; c2Go(D.c2, at); }
  else if (D.lib && typeof libGo === 'function') libGo(D.lib, at);
  else if (D.art && typeof artGo === 'function') artGo(D.art, at);
  else if (D.cafe && typeof cafGo === 'function') cafGo(D.cafe, at);
  else if (D.field && typeof fldGo === 'function') fldGo(D.field, at);
  else if (D.gym && typeof gymGo === 'function') gymGo(D.gym, at);
  else if (typeof intGo === 'function') intGo(o.id, { at: at });
  if (W.ryo) { W.ryo.x = o.x; W.ryo.y = o.y; W.ryo.dir = o.d | 0; W.ryo.v = 0; W.ryo.moving = false; place(W.ryo, 0); }
  if (typeof resetTrail === 'function') resetTrail(o.x, o.y, o.d | 0);
  if (W.aoi) place(W.aoi, 0);
  if (typeof camera === 'function') camera(true);
  W.busy = false; W.dlg = false; W.cut = false; W.c2busy = 0; W.gymBossBusy = 0;
  ev('world:boss:escape:out:' + fromId + '->' + o.id);
  return true;
}
var isaBossOut = intSaveAt;
intSaveAt = function () { var r = isaBossOut.apply(this, arguments); try { r = c2BossOutsideSave(r); r = bossRoomUnbeatenSave(r); } catch (eBO) {} return r; };
try {
  root.CH1_BOSS_ROOMS = CH1_BOSS_ROOMS; root.CH2_BOSS_ROOMS = CH2_BOSS_ROOMS;
  root.c2RecordBossClear = c2RecordBossClear; root.c2OutsideReloadFor = c2OutsideReloadFor;
  root.FFF_GG273 = { CH1_BOSS_ROOMS: CH1_BOSS_ROOMS, CH2_BOSS_ROOMS: CH2_BOSS_ROOMS, FINAL_BOSS_IDS: FINAL_BOSS_IDS, BOSS_MINI_IDS: BOSS_MINI_IDS, escChance: escChance, bossRoomOutsideSpot: bossRoomOutsideSpot };
} catch (eBX) {}
/* GG-245 PR T1 (Issue #31): Chapter 2 street takeovers resolve from the CONTROLLING faction (the run's faction, c2S().e.run_fac).
   Chapter 1 is locked: nothing here touches Chapter 1. Rule: every corrupted citizen, ambient callout, street prop / banner / marker and
   street beat on a street taken for a faction comes from THAT faction's spec, never another faction's (no Nails copy, Punks crew or
   crimson arcade motifs under Masa's Riders, and so on). Checked by tools/takeover_check/takeover_check.py (release gate).
   Registry CH2_TAKEOVER_FACTIONS, keyed by route (arc Nails / Punks, dep Masa / Riders, bat Goda / Hustlers, neo Jin / Syndicate). Each entry:
     { route, boss, who, crew, crewSprite, lm (home landmark), ally (map legend letter), color 'r,g,b' (STORY_BIBLE faction colour),
       live: true when the faction's own street-takeover campaign is built (arc now; dep arrives in PR T2; bat / neo later),
       order: rival landmark order for Four Corners (null = the plain landmark order c2lKeys()),
       rivalsFromTkq: true when that order is FFF_TKQ.ORDER (Nails' fixed Punks order),
       citizens: { look, lines } = the FFF_TERR / FFF_ROSTER controller keys for the corrupted look and lines,
       ambient: { shout, warn } = the FFF_ROSTER callout keys,
       props: { mapPaint: null (keep each street's registered map colour) or { color, glyph } for the Map paint,
                markerRun: the FFF_TURF marker run name, markerAlly: the taken-marker colour letter },
       beats: { campaign, briefing, homeToll } quest-hook metadata }
   PR T1 keeps every route's CURRENT behaviour: arc reads its own spec; dep / bat keep the legacy map paint (null) and no markers;
   neo keeps its GGD-369 blue paint. PR T2 flips dep to live with its Riders campaign. */
var CH2_TAKEOVER_FACTIONS = {
  arc: { route: 'arc', boss: 'nails', who: 'Nails', crew: 'the Punks', crewSprite: 'c2_punk', lm: 'arcade', ally: 'P', color: '214,36,58', live: true,
    order: ['depot', 'sento', 'game', 'arcade'], rivalsFromTkq: true,
    citizens: { look: 'nails', lines: 'nails' }, ambient: { shout: 'nails', warn: 'nails' },
    props: { mapPaint: null, markerRun: 'nails', markerAlly: 'P' },
    beats: { campaign: 'tkq', briefing: ['masa', 'goda', 'jin'], homeToll: true } },
  dep: { route: 'dep', boss: 'masa', who: 'Masa', crew: 'the Riders', crewSprite: 'c2_boso', lm: 'depot', ally: 'R', color: '31,122,114', live: true,
    order: ['sento', 'game', 'arcade', 'depot'], rivalsFromTkq: false,
    citizens: { look: 'masa', lines: 'masa' }, ambient: { shout: 'masa', warn: 'masa' },
    props: { mapPaint: { color: '31,122,114', glyph: '\u8d70' }, markerRun: 'masa', markerAlly: 'R' },
    beats: { campaign: 'mr', briefing: ['goda_mr', 'jin_mr', 'nails_mr'], homeToll: false } },
  bat: { route: 'bat', boss: 'goda', who: 'G\u014dda', crew: 'the Hustlers', crewSprite: 'c2_hustler', lm: 'sento', ally: 'H', color: '232,168,40', live: true,
    order: ['depot', 'game', 'arcade', 'sento'], rivalsFromTkq: false, /* GG-245 T4: proposed order (STORY_BIBLE 5 route orders are TODO); rival doors enforce no order */
    citizens: { look: 'goda', lines: 'goda' }, ambient: { shout: 'goda', warn: 'goda' },
    props: { mapPaint: { color: '232,168,40', glyph: '\u6e6f' }, markerRun: 'goda', markerAlly: 'H' },
    beats: { campaign: 'bt', briefing: ['masa_br', 'jin_br', 'nails_br'], homeToll: false } },
  neo: { route: 'neo', boss: 'jin', who: 'Jin', crew: 'the Syndicate', crewSprite: 'c2_suit', lm: 'game', ally: 'S', color: '64,112,220', live: true,
    order: ['sento', 'depot', 'arcade', 'game'], rivalsFromTkq: false,
    citizens: { look: 'jin', lines: 'jin' }, ambient: { shout: 'jin', warn: 'jin' },
    props: { mapPaint: { color: '64,112,220', glyph: '\u4ec1' }, markerRun: 'jin', markerAlly: 'S' },
    beats: { campaign: 'jr', briefing: ['goda_jr', 'masa_jr', 'nails_jr'], homeToll: false } }
};
function c2TakeoverRoute() { try { var e = c2S().e || {}; return e.run_fac || ''; } catch (x) { return ''; } }
function c2TakeoverSpec(route) { route = route || c2TakeoverRoute(); return (route && CH2_TAKEOVER_FACTIONS[route]) || null; }
function c2TakeoverBoss(route) { var s = c2TakeoverSpec(route); return s ? s.boss : null; }
/* rival landmark order: FFF_TKQ.ORDER on Nails' run (1:1), else spec.order when set (e.g. Masa's Riders), else null = plain order */
function c2TakeoverOrder(route) { var s = c2TakeoverSpec(route); if (!s) return null; if (s.rivalsFromTkq) { try { return (window.FFF_TKQ && window.FFF_TKQ.ORDER) || s.order || null; } catch (x) { return s.order || null; } } return (Array.isArray(s.order) && s.order.length) ? s.order : null; }
/* Map paint override for a captured street: { color, glyph } or null = keep the street's registered paint */
function c2TakeoverMapPaint(route) { var s = c2TakeoverSpec(route); return (s && s.props && s.props.mapPaint) || null; }
try { root.CH2_TAKEOVER_FACTIONS = CH2_TAKEOVER_FACTIONS; root.c2TakeoverSpec = c2TakeoverSpec; root.c2TakeoverBoss = c2TakeoverBoss; root.c2TakeoverOrder = c2TakeoverOrder; root.c2TakeoverMapPaint = c2TakeoverMapPaint; } catch (eTK) {}
/* GG-245 PR T2 review (Issue #33): Masa's Riders (dep) pre-base handoffs. On a dep run, the first time Ryo uses a rival boss door in Kitsune-Chuo
 * (Kitsune-no-Yu sento, Neon Game Center, Ginko Arcade) Sada's briefing plays on the street via FFF_G355.run('goda_mr' | 'jin_mr' | 'nails_mr');
 * the door then opens as usual. Order follows dep.order ['sento', 'game', 'arcade', 'depot']. FFF_G355.hold(key) is true on dep while that briefing
 * is still pending and the rival still stands. arc (Flip: masa / goda / jin), neo (Chip: goda_jr) and Chapter 1 are untouched. */
(function () {
  try {
    var MR = { sento: 'goda_mr', game: 'jin_mr', arcade: 'nails_mr' };
    function depOn() { try { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2) && c2S().e.run_fac === 'dep'; } catch (e) { return false; } }
    function mrKey(a) { var m = /^lm_(sento|game|arcade)$/.exec(String(a || '')); return m ? MR[m[1]] : null; }
    var G5 = root.FFF_G355;
    if (G5 && G5.hold && !G5.hold._mr) { var h0 = G5.hold; G5.hold = function (k) { try { if (/^(goda|jin|nails)_mr$/.test(String(k))) { if (!depOn()) return false; if (G5.done && G5.done(k)) return false; var lm = k.split('_')[0] === 'goda' ? 'sento' : k.split('_')[0] === 'jin' ? 'game' : 'arcade'; return !c2S().e['seal_' + lm]; } } catch (e) {} return h0.apply(this, arguments); }; G5.hold._mr = 1; }
    function wire() { if (typeof c2ActC !== 'function' || c2ActC._mrBrief) return;
      var a0 = c2ActC;
      c2ActC = function (k, a) {
        try {
          var key = mrKey(a), G = root.FFF_G355;
          if (key && k === 'town' && depOn() && G && G.run && !G.on && !(G.done && G.done(key)) && typeof c2LmOpen === 'function' && c2LmOpen(String(a).slice(3))) {
            var lm = String(a).slice(3);
            if (!c2S().e['seal_' + lm]) {
              try { ev('world:mr:brief:' + key); } catch (e0) {}
              var opt = { unlock: function () { try { G.mark(key); } catch (eM) {} }, done: function () { setTimeout(function () { try { if (c2Room() === 'town' && !W.fading) c2Enter(lm); } catch (eE) {} }, 60); } };
              if (lm === 'sento') G.run('goda_mr', opt); else if (lm === 'game') G.run('jin_mr', opt); else G.run('nails_mr', opt);
              return true; } } }
        catch (eB) { try { ev('world:mr:brief:err:' + (eB && eB.message)); } catch (e1) {} }
        return a0.apply(this, arguments); };
      c2ActC._mrBrief = 1; }
    wire(); setTimeout(wire, 0);
  } catch (eAll) { try { root.__MR_BRIEF_ERR = String(eAll && eAll.message); } catch (e2) {} }
})();
/* GG-245 PR T3 (Issue #35): Jin's Syndicate (neo) rival-door briefings. On a neo run, the first time Ryo uses an open rival boss door in Kitsune-Chuo
 * (Subway Freight Depot lk_depot / lm_depot, Ginko Arcade lm_arcade) Chip's briefing plays on the street via FFF_G355.run('masa_jr' | 'nails_jr');
 * it marks FFF_G355.done(key), then the door opens as usual. A closed door plays no briefing. G\u014dda's Bathhouse (lm_sento) keeps Chip's existing
 * goda_jr path (JR b355 town tick after Bath Row falls): the door never starts goda_jr, and once that briefing has played (b355 = 2 / g355d.goda)
 * the bath door opens with no second briefing. FFF_G355.hold('masa_jr' | 'nails_jr') is true on neo while that briefing is pending and the rival stands.
 * Rival doors can be used in any order; both briefings read cleanly either way. arc / dep / bat and Chapter 1 are untouched. */
(function () {
  try {
    var JRK = { depot: 'masa_jr', arcade: 'nails_jr' };
    function neoOn() { try { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2) && c2S().e.run_fac === 'neo'; } catch (e) { return false; } }
    function jrLm(a) { a = String(a || ''); if (a === 'lk_depot' || a === 'lm_depot') return 'depot'; var m = /^lm_(arcade|sento)$/.exec(a); return m ? m[1] : null; }
    function godaJrPlayed() { try { var G = root.FFF_G355; if (G && G.done && (G.done('goda_jr') || G.done('goda'))) return true; var j = c2S().e.jr; return !!(j && j.b355 === 2); } catch (e) { return false; } }
    var G5 = root.FFF_G355;
    if (G5 && G5.hold && !G5.hold._jr3) { var h0 = G5.hold; G5.hold = function (k) { try { k = String(k);
        if (/^(masa|nails)_jr$/.test(k)) { if (!neoOn()) return false; if (G5.done && G5.done(k)) return false; return !c2S().e['seal_' + (k === 'masa_jr' ? 'depot' : 'arcade')]; }
        if (k === 'goda_jr') { if (!neoOn()) return false; if (godaJrPlayed()) return false; return !c2S().e.seal_sento; } } catch (e) {} return h0.apply(this, arguments); }; G5.hold._jr3 = 1; }
    function wire() { if (typeof c2ActC !== 'function' || c2ActC._jrBrief) return;
      var a0 = c2ActC;
      c2ActC = function (k, a) {
        try {
          var lm = jrLm(a), G = root.FFF_G355;
          if (lm && k === 'town' && neoOn() && G && G.run && !G.on) {
            if (lm === 'sento') {
              /* existing goda_jr path owns the bath door: never start it here; if Chip's briefing is still pending, let it play first */
              var j = c2S().e.jr;
              if (j && j.b355 === 1 && !godaJrPlayed() && typeof c2LmOpen === 'function' && c2LmOpen('sento') && !c2S().e.seal_sento) { try { ev('world:jr:brief:goda_jr:pending'); } catch (e3) {} return true; }
            } else {
              var key = JRK[lm];
              if (!(G.done && G.done(key)) && typeof c2LmOpen === 'function' && c2LmOpen(lm) && !c2S().e['seal_' + lm]) {
                try { ev('world:jr:brief:' + key); } catch (e0) {}
                var opt = { unlock: function () { try { G.mark(key); } catch (eM) {} }, done: function () { setTimeout(function () { try { if (c2Room() === 'town' && !W.fading) c2Enter(lm); } catch (eE) {} }, 60); } };
                if (lm === 'depot') G.run('masa_jr', opt); else G.run('nails_jr', opt);
                return true; } } } }
        catch (eB) { try { ev('world:jr:brief:err:' + (eB && eB.message)); } catch (e1) {} }
        return a0.apply(this, arguments); };
      c2ActC._jrBrief = 1; }
    wire(); setTimeout(wire, 0);
  } catch (eAll) { try { root.__JR_BRIEF_ERR = String(eAll && eAll.message); } catch (e2) {} }
})();
/* GG-245 PR T4 (Issue #40): G\u014dda\u2019s Hustlers (bat) rival-door briefings. On a bat run, the first time Ryo uses an open rival boss door in Kitsune-Ch\u016b\u014d
 * (Subway Freight Depot lk_depot / lm_depot, Neon Game Center lm_game, Ginko Arcade lm_arcade) Kaneda\u2019s briefing plays on the street via
 * FFF_G355 (keys masa_br / jin_br / nails_br); it marks FFF_G355.done(key), then the door opens as usual. A closed door plays no briefing.
 * FFF_G355.hold('masa_br' | 'jin_br' | 'nails_br') is true on bat while that briefing is pending and the rival stands.
 * Rival doors can be used in any order; all three briefings read cleanly either way. G\u014dda\u2019s own bath door (lm_sento) is untouched.
 * arc / dep / neo and Chapter 1 are untouched. */
(function () {
  try {
    var BRK = { depot: 'masa_br', game: 'jin_br', arcade: 'nails_br' };
    function batOn() { try { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2) && c2S().e.run_fac === 'bat'; } catch (e) { return false; } }
    function brLm(a) { a = String(a || ''); if (a === 'lk_depot' || a === 'lm_depot') return 'depot'; var m = /^lm_(game|arcade)$/.exec(a); return m ? m[1] : null; }
    var G5 = root.FFF_G355;
    if (G5 && G5.hold && !G5.hold._br4) { var h0 = G5.hold; G5.hold = function (k) { try { k = String(k);
        if (/^(masa|jin|nails)_br$/.test(k)) { if (!batOn()) return false; if (G5.done && G5.done(k)) return false; return !c2S().e['seal_' + (k === 'masa_br' ? 'depot' : k === 'jin_br' ? 'game' : 'arcade')]; } } catch (e) {} return h0.apply(this, arguments); }; G5.hold._br4 = 1; }
    function wire() { if (typeof c2ActC !== 'function' || c2ActC._brBrief) return;
      var a0 = c2ActC;
      c2ActC = function (k, a) {
        try {
          var lm = brLm(a), G = root.FFF_G355;
          if (lm && k === 'town' && batOn() && G && G.run && !G.on) {
            var key = BRK[lm];
            if (!(G.done && G.done(key)) && typeof c2LmOpen === 'function' && c2LmOpen(lm) && !c2S().e['seal_' + lm]) {
              try { ev('world:br:brief:' + key); } catch (e0) {}
              var opt = { unlock: function () { try { G.mark(key); } catch (eM) {} }, done: function () { setTimeout(function () { try { if (c2Room() === 'town' && !W.fading) c2Enter(lm); } catch (eE) {} }, 60); } };
              if (lm === 'depot') G.run('masa_br', opt); else if (lm === 'game') G.run('jin_br', opt); else G.run('nails_br', opt);
              return true; } } }
        catch (eB) { try { ev('world:br:brief:err:' + (eB && eB.message)); } catch (e1) {} }
        return a0.apply(this, arguments); };
      c2ActC._brBrief = 1; }
    wire(); setTimeout(wire, 0);
  } catch (eAll) { try { root.__BR_BRIEF_ERR = String(eAll && eAll.message); } catch (e2) {} }
})();
/* escaping: alley -> entrance checkpoint (the module re-posts the crew); open street -> the last safe autosave spot */
function ckSafeSpot() { var p = CKP.safe; if (p && typeof p.x === 'number') return p;
  try { var o = JSON.parse(SV.lastGood || localStorage.getItem('fff_world') || 'null'); if (o && !o.int && typeof o.x === 'number') return { x: o.x, y: o.y, t: 0, fromSave: 1 }; } catch (e) {} return null; }
function ckSafeReturn() {
  try { if (c2Room() !== 'town' || !W.ryo || W.dgFight || W.dlg || W.cut) return false; var p = ckSafeSpot(); if (!p) return false;
    W.path = []; W.arrive = null; W.ryo.v = 0; W.ryo.moving = false; W.ryo.x = p.x; W.ryo.y = p.y; place(W.ryo, 0);
    if (W.aoi) { W.aoi.x = p.x; W.aoi.y = p.y + 26; W.aoi.v = 0; place(W.aoi, 0); } try { resetTrail(p.x, p.y, 3); } catch (e1) {}
    try { camera(true); } catch (e2) {} W.cool = Math.max(W.cool || 0, 3); W.c2v2Grace = performance.now() + 6000; W.tagSig = '';
    ev('world:ck:safe:return:' + p.x + ',' + p.y); return true; } catch (e) { return false; } }
var esc40 = escaped;
escaped = function (st) { var r = esc40.apply(this, arguments);
  try { var c = st && st.ctx; if (c && c.dg === 'c2') { var rk = c2Room(), A = rk && CKP.alleys[rk];
      if (A) setTimeout(function () { try { A.escape(); } catch (e) { ev('world:ck:err:esc:' + (e && e.message)); } }, 180);
      else if (rk === 'town') setTimeout(ckSafeReturn, 160); } } catch (e) {}
  return r; };
CKP.safeSpot = ckSafeSpot; CKP.danger = ckDanger; CKP.lock = ckLock;
/* @@FFF_SAVESOLID_END */

/* v6.5.31 sit art (generated) */
var SIT_ART = {"ryo_sit": {"file": "ryo_sit.png", "px": [141, 246], "world": [42.784, 74.645], "anchor": [0.851, 2.504], "scale": 3, "ear": [37.91, 16.82], "ofuda": [22.89, 57.45], "spork": [47.01, 57.45]}, "aoi_sit": {"file": "aoi_sit.png", "px": [185, 198], "world": [42.859, 45.87], "anchor": [-10.237, -6.339], "scale": 3, "ear": [81.33, 20.7], "ofuda": [51.75, 83.62], "spork": [75.87, 83.62]}, "ryo_midsit": {"file": "ryo_midsit.png", "px": [140, 229], "world": [41.534, 67.936], "anchor": [16.928, -0.585], "scale": 3, "ear": [35.4, 16.47], "ofuda": [22.22, 56.59], "spork": [44.83, 56.59]}, "aoi_midsit": {"file": "aoi_midsit.png", "px": [185, 213], "world": [37.925, 43.665], "anchor": [15.089, -11.684], "scale": 3, "ear": [80.67, 19.41], "ofuda": [50.33, 83.82], "spork": [76.9, 83.82]}, "aoi_sit_annex": {"file": "aoi_sit_annex.png", "px": [185, 198], "world": [42.859, 45.87], "anchor": [-10.237, -6.339], "scale": 3, "ear": [81.33, 20.7], "ofuda": [51.75, 83.62], "spork": [75.87, 83.62]}};
root.SIT_ART = SIT_ART;
IMG['ryo_sit'] = 'world/ryo_sit.webp?v=v6742';
if (root.IMG) root.IMG['ryo_sit'] = IMG['ryo_sit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['ryo_sit'] = IMG['ryo_sit'];
IMG['gov_phones_ryo_sit'] = 'world/gov_phones_ryo_sit.webp?v=ra2';
if (root.IMG) root.IMG['gov_phones_ryo_sit'] = IMG['gov_phones_ryo_sit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_phones_ryo_sit'] = IMG['gov_phones_ryo_sit'];
IMG['gov_lampglass_ryo_sit'] = 'world/gov_lampglass_ryo_sit.webp?v=ra2';
if (root.IMG) root.IMG['gov_lampglass_ryo_sit'] = IMG['gov_lampglass_ryo_sit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_lampglass_ryo_sit'] = IMG['gov_lampglass_ryo_sit'];
IMG['gov_spork_ryo_sit'] = 'world/gov_spork_ryo_sit.webp?v=ra2';
if (root.IMG) root.IMG['gov_spork_ryo_sit'] = IMG['gov_spork_ryo_sit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_spork_ryo_sit'] = IMG['gov_spork_ryo_sit'];
IMG['aoi_sit'] = 'world/aoi_sit.webp?v=as1';
if (root.IMG) root.IMG['aoi_sit'] = IMG['aoi_sit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['aoi_sit'] = IMG['aoi_sit'];
IMG['gov_phones_aoi_sit'] = 'world/gov_phones_aoi_sit.webp?v=as1';
if (root.IMG) root.IMG['gov_phones_aoi_sit'] = IMG['gov_phones_aoi_sit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_phones_aoi_sit'] = IMG['gov_phones_aoi_sit'];
IMG['gov_lampglass_aoi_sit'] = 'world/gov_lampglass_aoi_sit.webp?v=as1';
if (root.IMG) root.IMG['gov_lampglass_aoi_sit'] = IMG['gov_lampglass_aoi_sit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_lampglass_aoi_sit'] = IMG['gov_lampglass_aoi_sit'];
IMG['gov_spork_aoi_sit'] = 'world/gov_spork_aoi_sit.webp?v=as1';
if (root.IMG) root.IMG['gov_spork_aoi_sit'] = IMG['gov_spork_aoi_sit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_spork_aoi_sit'] = IMG['gov_spork_aoi_sit'];
IMG['ryo_midsit'] = 'world/ryo_midsit.webp?v=v6742';
if (root.IMG) root.IMG['ryo_midsit'] = IMG['ryo_midsit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['ryo_midsit'] = IMG['ryo_midsit'];
IMG['gov_phones_ryo_midsit'] = 'world/gov_phones_ryo_midsit.webp?v=ra2';
if (root.IMG) root.IMG['gov_phones_ryo_midsit'] = IMG['gov_phones_ryo_midsit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_phones_ryo_midsit'] = IMG['gov_phones_ryo_midsit'];
IMG['gov_lampglass_ryo_midsit'] = 'world/gov_lampglass_ryo_midsit.webp?v=ra2';
if (root.IMG) root.IMG['gov_lampglass_ryo_midsit'] = IMG['gov_lampglass_ryo_midsit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_lampglass_ryo_midsit'] = IMG['gov_lampglass_ryo_midsit'];
IMG['gov_spork_ryo_midsit'] = 'world/gov_spork_ryo_midsit.webp?v=ra2';
if (root.IMG) root.IMG['gov_spork_ryo_midsit'] = IMG['gov_spork_ryo_midsit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_spork_ryo_midsit'] = IMG['gov_spork_ryo_midsit'];
IMG['aoi_midsit'] = 'world/aoi_midsit.webp?v=as1';
if (root.IMG) root.IMG['aoi_midsit'] = IMG['aoi_midsit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['aoi_midsit'] = IMG['aoi_midsit'];
IMG['gov_phones_aoi_midsit'] = 'world/gov_phones_aoi_midsit.webp?v=as1';
if (root.IMG) root.IMG['gov_phones_aoi_midsit'] = IMG['gov_phones_aoi_midsit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_phones_aoi_midsit'] = IMG['gov_phones_aoi_midsit'];
IMG['gov_lampglass_aoi_midsit'] = 'world/gov_lampglass_aoi_midsit.webp?v=as1';
if (root.IMG) root.IMG['gov_lampglass_aoi_midsit'] = IMG['gov_lampglass_aoi_midsit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_lampglass_aoi_midsit'] = IMG['gov_lampglass_aoi_midsit'];
IMG['gov_spork_aoi_midsit'] = 'world/gov_spork_aoi_midsit.webp?v=as1';
if (root.IMG) root.IMG['gov_spork_aoi_midsit'] = IMG['gov_spork_aoi_midsit'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_spork_aoi_midsit'] = IMG['gov_spork_aoi_midsit'];
IMG['aoi_sit_annex'] = 'world/aoi_sit_annex.webp?v=as1';
if (root.IMG) root.IMG['aoi_sit_annex'] = IMG['aoi_sit_annex'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['aoi_sit_annex'] = IMG['aoi_sit_annex'];
IMG['gov_phones_aoi_sit_annex'] = 'world/gov_phones_aoi_sit_annex.webp?v=as1';
if (root.IMG) root.IMG['gov_phones_aoi_sit_annex'] = IMG['gov_phones_aoi_sit_annex'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_phones_aoi_sit_annex'] = IMG['gov_phones_aoi_sit_annex'];
IMG['gov_lampglass_aoi_sit_annex'] = 'world/gov_lampglass_aoi_sit_annex.webp?v=as1';
if (root.IMG) root.IMG['gov_lampglass_aoi_sit_annex'] = IMG['gov_lampglass_aoi_sit_annex'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_lampglass_aoi_sit_annex'] = IMG['gov_lampglass_aoi_sit_annex'];
IMG['gov_spork_aoi_sit_annex'] = 'world/gov_spork_aoi_sit_annex.webp?v=as1';
if (root.IMG) root.IMG['gov_spork_aoi_sit_annex'] = IMG['gov_spork_aoi_sit_annex'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['gov_spork_aoi_sit_annex'] = IMG['gov_spork_aoi_sit_annex'];
/* v6.5.31 (Ernest): Ch1 sofa sitting, Bond +N pop, WORLD_API test hooks.
 * Injected inside the world IIFE. Sit art (IMG.ryo_sit etc.) is prepended by build.py. */

/* ---------- Bond +N popup (teal / navy / gold; used by bxpPop) ---------- */
function bondPop(n, up) {
  n = n | 0; if (!n) return;
  /* Reuse the existing +HP / +SP floater (same slot, animation, font). */
  if (typeof vitFlo === 'function') vitFlo('bond', n);
  ev('world:bxp:pop:' + n + (up ? ':up' : ''));
}

/* ---------- Sitting (4 Ch1 break-room sofas only) ---------- */
var SIT_XP = 4;
/* v6.5.35: reusable Ch2-ready beanbag pair. ryo/aoi are hair-registration world points;
 * approach is approachDy (default 113) south of each seat; bag:1 keeps midsit hips in the bags. */
function sitBeanbagPair(opts) {
  var r = opts.ryo, a = opts.aoi, dy = opts.approachDy != null ? opts.approachDy : 113, sofa = opts.sofa;
  if (!sofa) sofa = [Math.min(r[0], a[0]) - 74, Math.min(r[1], a[1]) - 70, Math.max(r[0], a[0]) + 108, Math.max(r[1], a[1]) + 69];
  return {
    go: opts.go, sofa: sofa,
    seat: { ryo: [r[0], r[1]], aoi: [a[0], a[1]] },
    approach: { ryo: [r[0], r[1] + dy], aoi: [a[0], a[1] + dy] },
    chat: opts.chat || [], annex: 0, bag: 1
  };
}
var SITR = {
  cf_staff: {
    go: function (at) { cafGo('staff', at); },
    sofa: [800, 600, 1000, 720],
    seat: { ryo: [819, 619], aoi: [862, 622] },
    approach: { ryo: [819, 732], aoi: [862, 732] },
    chat: [['aoi', "Staff room's empty. If the teachers went the way of the students, nobody's coming to help."], ['ryo', "Then it's us. Sit. I'll watch the door."], ['aoi', '\u2026Okay. Two minutes.']],
    annex: 0
  },
  sf_coach: {
    go: function (at) { fldGo('coach', at); },
    sofa: [800, 600, 1000, 720],
    seat: { ryo: [819, 619], aoi: [862, 622] },
    approach: { ryo: [819, 732], aoi: [862, 732] },
    chat: [['aoi', "Coach's whistle is still on the hook. Whatever took them, it took them mid-practice."], ['ryo', 'Yeah.'], ['aoi', '\u2026Sit with me a minute. Until my hands stop shaking.'], ['ryo', 'Take it. Then we finish this.']],
    annex: 0
  },
  gy_annex: {
    go: function (at) { gymGo('annex', at); },
    sofa: [800, 600, 1000, 720],
    seat: { ryo: [819, 619], aoi: [862, 622] },
    approach: { ryo: [819, 732], aoi: [862, 732] },
    chat: [['aoi', "The whole gym's wound tight, and we're sitting here. Doesn't sit right."], ['ryo', "Breathe while you can. They're not done with us."], ['aoi', '\u2026I know. One more minute.']],
    annex: 1
  },
  dl_safeA: {
    go: function (at) { libGo('safeA', at); },
    sofa: [494.7, 520.2, 701.25, 629],
    seat: { ryo: [513.4, 534.95], aoi: [556.4, 537.95] },
    approach: { ryo: [548, 652], aoi: [604, 652] },
    chat: [['aoi', "Quiet in here. I can't remember the last time that felt real."], ['ryo', '\u2026Take it. Five minutes, then we go back in.'], ['aoi', "Five. I'm counting."]],
    annex: 0
  },
  /* v6.5.35: Kiln Lounge pink 2-seater. World = pic * 0.85; standard sofa offsets from top-left. */
  am_kiln: {
    go: function (at) { artGo('kiln', at); },
    sofa: [129.2, 509.15, 279.65, 612],
    seat: { ryo: [148.2, 528.15], aoi: [191.2, 531.15] },
    approach: { ryo: [148.2, 641.15], aoi: [191.2, 644.15] },
    chat: [['aoi', "The kiln's still warm. Funny how quiet a room can be."], ['ryo', "Quiet doesn't mean it's over."], ['aoi', '\u2026I know. One minute.'], ['ryo', 'One minute. Then the hall.']],
    annex: 0
  },
  /* v6.5.35: Committee Room beanbags. Ryo hair 423.44,419.90; Aoi 131.03 east, same y. */
  dl_safeB: sitBeanbagPair({
    go: function (at) { libGo('safeB', at); },
    ryo: [423.44, 419.90], aoi: [554.47, 419.90],
    sofa: [357, 355.3, 656.2, 488.75],
    chat: [['aoi', 'Beanbags and fairy lights. Someone tried to make a safe place out of all this.'], ['ryo', 'Someone who was scared, too.'], ['aoi', '\u2026Yeah.'], ['ryo', "Close your eyes if you need to. I won't."]]
  }),
  /* v6.5.43: Kurogane Boxing Gym couch (block [130,700,330,780]). */
  c2_gym: {
    go: function (at) { c2Go('gym', at); },
    sofa: [130, 700, 330, 780],
    seat: { ryo: [149, 719], aoi: [192, 722] },
    approach: { ryo: [149, 832], aoi: [192, 835] },
    chat: [['aoi', 'Strange. Everything stops when you sit down. All of it\u2019s still out there.'], ['ryo', 'It\u2019ll be there when we stand up. Breathe.'], ['aoi', '\u2026A minute, then. Then we get back to it.']],
    annex: 0
  },
  /* GG-272: Masa's Base Time Clock safe-room gray couch (block [700,572,910,686]). */
  c2_nq_dclock: {
    go: function (at) { c2Go('dclock', at); },
    sofa: [700, 572, 910, 686],
    seat: { ryo: [730, 616], aoi: [776, 619] },
    approach: { ryo: [730, 728], aoi: [776, 731] },
    chat: [['', 'Ryo and Aoi drop onto the gray break-room couch. Outside, the depot hums low through the concrete.'], ['aoi', 'Catch your breath. Then we finish this.']],
    annex: 0
  }
};

function sitRoom() { var I = W.inside; return I && SITR[I.id] || null; }
function sitKey() { var I = W.inside; return I ? ((SAVE.chapter | 0) + ':' + I.id) : ''; }
function sitWho(s) { return (s && s.el && s.el.dataset.who) || (s === W.ryo ? (SAVE.act || 'ryo') : other(SAVE.act || 'ryo')); }
/* Placeholder for the sit/stand frames still under review. Null keeps the current sit and stand art. */

/* Couch sit/stand frames, sized to the standing sprite world scale. */
SIT_ART['ryo_sit_S1'] = {file: 'ryo_S1.webp', px: [72, 248], world: [24.188, 83.312], anchor: [11.758, 80.32], scale: 1, stand: 1};
IMG['ryo_sit_S1'] = 'world/sitframes/ryo_S1.webp?v=sit4';
if (root.IMG) root.IMG['ryo_sit_S1'] = IMG['ryo_sit_S1'];
SIT_ART['ryo_sit_S2'] = {file: 'ryo_S2.webp', px: [73, 255], world: [24.523, 85.664], anchor: [12.43, 82.672], scale: 1, stand: 1};
IMG['ryo_sit_S2'] = 'world/sitframes/ryo_S2.webp?v=sit4';
if (root.IMG) root.IMG['ryo_sit_S2'] = IMG['ryo_sit_S2'];
SIT_ART['ryo_sit_S3'] = {file: 'ryo_S3.webp', px: [72, 246], world: [24.188, 82.641], anchor: [12.43, 79.648], scale: 1, stand: 1};
IMG['ryo_sit_S3'] = 'world/sitframes/ryo_S3.webp?v=sit4';
if (root.IMG) root.IMG['ryo_sit_S3'] = IMG['ryo_sit_S3'];
SIT_ART['ryo_sit_S4'] = {file: 'ryo_S4.webp', px: [130, 262], world: [39.447, 79.5], anchor: [1.155, 2.932], scale: 1};
IMG['ryo_sit_S4'] = 'world/sitframes/ryo_S4.webp?v=sit4';
if (root.IMG) root.IMG['ryo_sit_S4'] = IMG['ryo_sit_S4'];
SIT_ART['ryo_sit_U1'] = {file: 'ryo_U1.webp', px: [128, 238], world: [38.839, 72.217], anchor: [2.207, 2.289], scale: 1};
IMG['ryo_sit_U1'] = 'world/sitframes/ryo_U1.webp?v=sit4';
if (root.IMG) root.IMG['ryo_sit_U1'] = IMG['ryo_sit_U1'];
SIT_ART['ryo_sit_U2'] = {file: 'ryo_U2.webp', px: [130, 262], world: [39.447, 79.5], anchor: [1.155, 2.932], scale: 1};
IMG['ryo_sit_U2'] = 'world/sitframes/ryo_U2.webp?v=sit4';
if (root.IMG) root.IMG['ryo_sit_U2'] = IMG['ryo_sit_U2'];
SIT_ART['ryo_sit_U3'] = {file: 'ryo_U3.webp', px: [72, 246], world: [24.188, 82.641], anchor: [12.43, 79.648], scale: 1, stand: 1};
IMG['ryo_sit_U3'] = 'world/sitframes/ryo_U3.webp?v=sit4';
if (root.IMG) root.IMG['ryo_sit_U3'] = IMG['ryo_sit_U3'];
SIT_ART['ryo_sit_U4'] = {file: 'ryo_U4.webp', px: [72, 248], world: [24.188, 83.312], anchor: [11.758, 80.32], scale: 1, stand: 1};
IMG['ryo_sit_U4'] = 'world/sitframes/ryo_U4.webp?v=sit4';
if (root.IMG) root.IMG['ryo_sit_U4'] = IMG['ryo_sit_U4'];
SIT_ART['aoi_sit_S1'] = {file: 'aoi_S1.webp', px: [68, 235], world: [22.844, 78.945], anchor: [10.75, 74.945], scale: 1, stand: 1};
IMG['aoi_sit_S1'] = 'world/sitframes/aoi_S1.webp?v=sit4';
if (root.IMG) root.IMG['aoi_sit_S1'] = IMG['aoi_sit_S1'];
SIT_ART['aoi_sit_S2'] = {file: 'aoi_S2.webp', px: [66, 213], world: [22.172, 71.555], anchor: [8.734, 67.555], scale: 1, stand: 1};
IMG['aoi_sit_S2'] = 'world/sitframes/aoi_S2.webp?v=sit4';
if (root.IMG) root.IMG['aoi_sit_S2'] = IMG['aoi_sit_S2'];
SIT_ART['aoi_sit_S3'] = {file: 'aoi_S3.webp', px: [70, 235], world: [23.516, 78.945], anchor: [12.094, 74.945], scale: 1, stand: 1};
IMG['aoi_sit_S3'] = 'world/sitframes/aoi_S3.webp?v=sit4';
if (root.IMG) root.IMG['aoi_sit_S3'] = IMG['aoi_sit_S3'];
SIT_ART['aoi_sit_S4'] = {file: 'aoi_S4.webp', px: [183, 201], world: [42.395, 46.565], anchor: [-10.7, -7.497], scale: 1};
IMG['aoi_sit_S4'] = 'world/sitframes/aoi_S4.webp?v=sit4';
if (root.IMG) root.IMG['aoi_sit_S4'] = IMG['aoi_sit_S4'];
SIT_ART['aoi_sit_U1'] = {file: 'aoi_U1.webp', px: [181, 183], world: [41.932, 42.395], anchor: [-11.627, -7.497], scale: 1};
IMG['aoi_sit_U1'] = 'world/sitframes/aoi_U1.webp?v=sit4';
if (root.IMG) root.IMG['aoi_sit_U1'] = IMG['aoi_sit_U1'];
SIT_ART['aoi_sit_U2'] = {file: 'aoi_U2.webp', px: [183, 201], world: [42.395, 46.565], anchor: [-10.7, -7.497], scale: 1};
IMG['aoi_sit_U2'] = 'world/sitframes/aoi_U2.webp?v=sit4';
if (root.IMG) root.IMG['aoi_sit_U2'] = IMG['aoi_sit_U2'];
SIT_ART['aoi_sit_U3'] = {file: 'aoi_U3.webp', px: [70, 235], world: [23.516, 78.945], anchor: [12.094, 74.945], scale: 1, stand: 1};
IMG['aoi_sit_U3'] = 'world/sitframes/aoi_U3.webp?v=sit4';
if (root.IMG) root.IMG['aoi_sit_U3'] = IMG['aoi_sit_U3'];
SIT_ART['aoi_sit_U4'] = {file: 'aoi_U4.webp', px: [68, 235], world: [22.844, 78.945], anchor: [10.75, 74.945], scale: 1, stand: 1};
IMG['aoi_sit_U4'] = 'world/sitframes/aoi_U4.webp?v=sit4';
if (root.IMG) root.IMG['aoi_sit_U4'] = IMG['aoi_sit_U4'];
/* CSS backgrounds can paint an empty frame while the browser decodes a newly swapped image.
   Retain decoded images, and leave the currently displayed pose intact until the next image is ready. */
var couchSitDecoded = {};
function couchSitDecode(key) {
  var src = IMG[key];
  if (!src || typeof Image === 'undefined') return null;
  var entry = couchSitDecoded[src];
  if (entry) return entry;
  entry = couchSitDecoded[src] = { im: new Image(), ready: false, failed: false, waiting: [] };
  function done(ok) {
    if (entry.ready || entry.failed) return;
    if (ok) {
      /* Touch the decoded pixels so the browser has a decoded bitmap before the CSS swap. */
      try {
        var cv = document.createElement('canvas');
        cv.width = entry.im.naturalWidth || 1; cv.height = entry.im.naturalHeight || 1;
        var cx = cv.getContext('2d');
        if (cx) cx.drawImage(entry.im, 0, 0);
      } catch (eD) {}
      entry.ready = true;
    } else entry.failed = true;
    var waiting = entry.waiting; entry.waiting = [];
    waiting.forEach(function (s) {
      if (s && s.sitKey && s.el) sitPlace(s);
    });
  }
  entry.im.src = src;
  try {
    if (entry.im.decode) entry.im.decode().then(function () { done(true); }, function () {
      if (entry.im.complete && entry.im.naturalWidth) done(true); else done(false);
    });
    else if (entry.im.complete && entry.im.naturalWidth) done(true);
    else {
      entry.im.onload = function () { done(true); };
      entry.im.onerror = function () { done(false); };
    }
  } catch (eDec) { done(false); }
  return entry;
}
function preloadCouchSitFrames() {
  try {
    var keys = ['ryo_walk', 'aoi_walk', 'ryo_midsit', 'aoi_midsit', 'aoi_sit_annex'];
    ['ryo', 'aoi'].forEach(function (who) {
      keys.push(who + '_sit');
      ['S1', 'S2', 'S3', 'S4', 'U1', 'U2', 'U3', 'U4'].forEach(function (fr) { keys.push(who + '_sit_' + fr); });
    });
    keys.forEach(couchSitDecode);
  } catch (eP) {}
}
preloadCouchSitFrames();
function couchSitStandFrame(who, phase, s) {
  var st = W.sit;
  if (!st || (who !== 'ryo' && who !== 'aoi')) return null;
  var key = null;
  if (st.phase === 'anim') {
    var t = (s && s === W.aoi) ? st.partT : st.leadT;
    if (!(t >= 0)) return null;
    var k = t / 0.32;
    var idx = Math.max(0, Math.min(3, Math.floor(k * 4)));
    key = who + '_sit_' + ['S1', 'S2', 'S3', 'S4'][idx];
  } else if (st.phase === 'stand') {
    var ks = (st.standT || 0) / 0.28;
    var j = Math.max(0, Math.min(3, Math.floor(ks * 4)));
    key = who + '_sit_' + ['U1', 'U2', 'U3', 'U4'][j];
  }
  return key && IMG[key] ? key : null;
}
function sitArtKey(who, mid, s) {
  var hooked = couchSitStandFrame(who, mid ? 'mid' : 'sit', s);
  if (hooked) return hooked;
  if (mid) return who === 'aoi' ? 'aoi_midsit' : 'ryo_midsit';
  if (who === 'aoi' && W.sit && W.sit.annex) return 'aoi_sit_annex';
  return who === 'aoi' ? 'aoi_sit' : 'ryo_sit';
}
function sitMeta(key) { return (root.SIT_ART && root.SIT_ART[key]) || (typeof SIT_ART !== 'undefined' && SIT_ART[key]) || null; }
function sitDisplayedMeta(s) { return s && sitMeta(s.sitKey); }

function sitPlace(s) {
  var key = s.sitKey, el = s.el; if (!el || !IMG[key]) return;
  if (/^(ryo|aoi)_(sit|midsit)(_|$)/.test(key)) {
    var decoded = couchSitDecode(key);
    if (decoded && !decoded.ready && !decoded.failed) {
      if (decoded.waiting.indexOf(s) < 0) decoded.waiting.push(s);
      return; /* Keep the previous frame, size and position until this image is decoded. */
    }
  }
  var meta = sitDisplayedMeta(s) || sitMeta(key);
  var k = s.k || 1;
  var ww = (meta ? meta.world[0] : SPW) * k, hh = (meta ? meta.world[1] : SPH) * k;
  var ax = meta ? meta.anchor[0] * k : ww * 0.5, ay = meta ? meta.anchor[1] * k : 8 * k;
  var wpx = ww + 'px', hpx = hh + 'px';
  if (el.style.width !== wpx || el.style.height !== hpx) { el.style.width = wpx; el.style.height = hpx; }
  if (s.sheet !== key) {
    s.sheet = key; s._shk = key;
    el.style.backgroundImage = 'url(' + IMG[key] + ')';
    el.style.backgroundSize = '100% 100%';
    el.style.backgroundPosition = '0 0';
    el.classList.add('sitting');
    el.dataset.gait = 'sit';
  }
  var px = s.x, py = s.y;
  if (meta && meta.stand) {
    var Rst = sitRoom(), whoSt = sitWho(s);
    if (Rst && Rst.approach && Rst.approach[whoSt]) { px = Rst.approach[whoSt][0]; py = Rst.approach[whoSt][1]; }
  } else if (W.sit && W.sit.phase === 'stand' && meta) {
    /* Keep the lowered get-up frames on the seat. The stand lerp would otherwise slide them onto the floor or table. */
    var Rseat = sitRoom(), whoSeat = sitWho(s);
    if (Rseat && Rseat.seat && Rseat.seat[whoSeat]) { px = Rseat.seat[whoSeat][0]; py = Rseat.seat[whoSeat][1]; }
  }
  var tf = 'translate3d(' + (px - ax).toFixed(1) + 'px,' + (py - ay).toFixed(1) + 'px,0)';
  var zi = 100 + Math.round(s.y);
  s.el.style.zIndex = zi;
  if (s._tf !== tf) { s._tf = tf; el.style.transform = tf; }
  sitGearSync(s);
}

function sitGovKey(item, key) {
  var k = 'gov_' + item + '_' + key;
  if (IMG[k]) return k;
  k = k.replace('_annex', '');
  return IMG[k] ? k : '';
}

function sitOfudaPos(el) {
  var tag = el && el.querySelector(':scope > .wofuda');
  if (!tag) return;
  var s = (W.ryo && W.ryo.el === el) ? W.ryo : (W.aoi && W.aoi.el === el) ? W.aoi : null;
  var meta = s && sitDisplayedMeta(s), hip = meta && meta.ofuda;
  if (!hip) { tag.classList.add('ofuda-off'); return; }
  tag.classList.remove('ofuda-off');
  var xs = hip[0] + '%', ys = hip[1] + '%';
  if (tag._ox !== xs) { tag._ox = xs; tag.style.setProperty('--ofuda-x', xs); }
  if (tag._oy !== ys) { tag._oy = ys; tag.style.setProperty('--ofuda-y', ys); }
}

function sitGearSync(s) {
  var el = s && s.el, key = s && s.sitKey; if (!el || !key || !IMG[key]) return;
  if (s._shk !== key && IMG[key]) {
    s._shk = key;
    el.style.backgroundImage = 'url(' + IMG[key] + ')';
    el.style.backgroundSize = '100% 100%';
    el.style.backgroundPosition = '0 0';
  }
  if (el._gov && el._gov.length) {
    el._gov.forEach(function (o) {
      if (o.id === 'ofuda') return;
      var k = sitGovKey(o.id, key, capOn), st = o.e.style;
      if (!k) { if (st.display !== 'none') st.display = 'none'; return; }
      if (o.k !== k) { o.k = k; st.backgroundImage = 'url(' + IMG[k] + ')'; }
      if (st.display) st.display = '';
      if (st.backgroundSize !== '100% 100%') st.backgroundSize = '100% 100%';
      if (st.backgroundPosition !== '0 0') st.backgroundPosition = '0 0';
      if (o.id === 'lampglass') {
        var meta = sitDisplayedMeta(s), ear = meta && meta.ear;
        if (ear) {
          var xs = ear[0] + '%', ys = ear[1] + '%';
          if (o._ex !== xs) { o._ex = xs; st.setProperty('--ear-x', xs); }
          if (o._ey !== ys) { o._ey = ys; st.setProperty('--ear-y', ys); }
        }
      }
    });
  }
  sitOfudaPos(el);
}

function sitClearPose(s) {
  if (!s || !s.el) return;
  delete s.sitKey; s.sheet = null; s._shk = null; s._tf = null;
  s.el.classList.remove('sitting');
  s.el.style.width = SPW * (s.k || 1) + 'px';
  s.el.style.height = SPH * (s.k || 1) + 'px';
  place(s, 0);
}

function sitEnd(keepPath) {
  var st = W.sit;
  if (W.ryo) sitClearPose(W.ryo);
  if (W.aoi) sitClearPose(W.aoi);
  W.sit = null;
  sitHookPlace(false);
  if (!keepPath) { W.path = []; W.arrive = null; }
  ev('world:sit:end');
}

function sitHit(p) {
  var R = sitRoom(); if (!R || !p) return null;
  var pad = SNK.tapPx / (W.S || 1), r = R.sofa;
  if (p.x >= r[0] - pad && p.x <= r[2] + pad && p.y >= r[1] - pad && p.y <= r[3] + pad) return R;
  return null;
}

function sitFeetOf(room, who) {
  var key = sitArtKey(who, 0), meta = sitMeta(key), a = room.seat[who];
  var ww = meta ? meta.world[1] : SPH, ay = meta ? meta.anchor[1] : 8;
  /* s.x/s.y stay the registration (hair) point while sitting, not the feet. */
  return [a[0], a[1]];
}


/* ---- Update 1: Ch1 Couch Rest (prompt, shared restRespawnHeal, post-boss free rest, Gym refresh) ---- */
function couchRegularKey(baseKey, key) {
  if (!key) return false;
  if (baseKey === 'lib') {
    var m = /^([a-zA-Z]+)(\d+)$/.exec(key);
    return !!(m && typeof LIBG === 'object' && LIBG[m[1]]);
  }
  if (baseKey === 'art') {
    var m1 = /^a([a-zA-Z]+)(\d+)$/.exec(key), m2 = /^ah([a-zA-Z]+)(\d+)$/.exec(key);
    return !!((m1 && typeof ARTG === 'object' && ARTG[m1[1]]) || (m2 && typeof ART_HV === 'object' && ART_HV[m2[1]]));
  }
  if (baseKey === 'cafe') {
    if (key === 'gcooler' || key === 'gdock' || key === 'gbakery') return true;
    var m1 = /^c([a-zA-Z]+)(\d+)$/.exec(key), m2 = /^ch([a-zA-Z]+)(\d+)$/.exec(key);
    return !!((m1 && typeof CAFG === 'object' && CAFG[m1[1]]) || (m2 && typeof CAF_HV === 'object' && CAF_HV[m2[1]]));
  }
  if (baseKey === 'field') {
    var m1 = /^f([a-zA-Z]+)(\d+)$/.exec(key), m2 = /^rh([a-zA-Z]+)(\d+)$/.exec(key);
    return !!((m1 && typeof FLDG === 'object' && FLDG[m1[1]]) || (m2 && typeof RACE_HV === 'object' && RACE_HV[m2[1]]));
  }
  if (baseKey === 'gym') {
    var m1 = /^g([a-zA-Z]+)(\d+)$/.exec(key), m2 = /^gh([a-zA-Z]+)(\d+)$/.exec(key);
    return !!((m1 && typeof GYMG === 'object' && GYMG[m1[1]]) || (m2 && typeof GK_HV === 'object' && GK_HV[m2[1]]));
  }
  return false;
}
function gymPostRespawn() {
  if (typeof gymS !== 'function') return [];
  var S = gymS(), cleared = [];
  if (S.f) Object.keys(S.f).forEach(function (k) { if (couchRegularKey('gym', k)) { delete S.f[k]; cleared.push(k); } });
  if (SAVE.gouki) {
    S.postRf = 1;
    S.rf = S.rf && typeof S.rf === 'object' ? S.rf : {};
    Object.keys(S.rf).forEach(function (k) { if (couchRegularKey('gym', k)) { delete S.rf[k]; cleared.push(k); } });
  }
  save();
  return cleared;
}
function restRespawnHeal(baseKey, opts) {
  opts = opts || {};
  var cleared = [];
  var clearMap = function (obj) {
    if (!obj || typeof obj !== 'object') return;
    Object.keys(obj).forEach(function (k) {
      if (couchRegularKey(baseKey, k)) { delete obj[k]; cleared.push(k); }
    });
  };
  if (baseKey === 'gym') {
    cleared = gymPostRespawn();
  } else {
    var S = dgS(baseKey);
    var mb = { lib: 'mb_lib', art: 'mb_art', cafe: 'mb_cafe', field: 'mb_field' }[baseKey];
    var isCleared = !!(mb && typeof beaten === 'function' && beaten(mb));
    clearMap(S.f);
    if (isCleared) {
      SAVE.dgRf = SAVE.dgRf || {};
      SAVE.dgRf[baseKey] = 1;
      if (typeof dgRfVisit === 'function') clearMap(dgRfVisit(baseKey));
      else clearMap(S.rf);
    } else if (S.rf) {
      clearMap(S.rf);
    }
    if (baseKey === 'cafe') {
      S.crGrd = S.crGrd && typeof S.crGrd === 'object' ? S.crGrd : {};
      S.crGrd.cooler = 1; S.crGrd.dock = 1; S.crGrd.bakery = 1;
    }
  }
  var healed = 0;
  if (!opts.skipHeal) {
    var h0 = SAVE.hp;
    SAVE.hp = MAXHP;
    healed = Math.max(0, MAXHP - h0);
  }
  save();
  if (!opts.skipHud && typeof hud === 'function') hud();
  ev('world:couch:respawn:' + baseKey + ':' + cleared.length);
  return { healed: healed, cleared: cleared };
}
function couchBaseInfo(rid) {
  rid = String(rid || '');
  if (rid === 'dl_safeA' || rid === 'dl_safeB') {
    var rk = rid === 'dl_safeA' ? 'safeA' : 'safeB';
    return { base: 'lib', rid: rid, cleared: function () { return typeof beaten === 'function' && beaten('mb_lib'); }, live: function () { return typeof libHushLive === 'function' && libHushLive(); }, armed: function () { return W.libRestArm === rk; }, cards: function () { return typeof libCards === 'function' ? libCards() : 0; }, rest: function () { return typeof libRestUse === 'function' ? libRestUse('sit') : false; } };
  }
  if (rid === 'am_kiln') return { base: 'art', rid: rid, cleared: function () { return typeof beaten === 'function' && beaten('mb_art'); }, live: function () { return typeof artHushLive === 'function' && artHushLive(); }, armed: function () { return W.artRestArm === 'kiln'; }, cards: function () { return typeof artCards === 'function' ? artCards() : 0; }, rest: function () { return typeof artRestUse === 'function' ? artRestUse('sit') : false; } };
  if (rid === 'cf_staff') return { base: 'cafe', rid: rid, cleared: function () { return typeof beaten === 'function' && beaten('mb_cafe'); }, live: function () { return typeof cafHushLive === 'function' && cafHushLive(); }, armed: function () { return W.cafRestArm === 'staff'; }, cards: function () { return typeof cafCards === 'function' ? cafCards() : 0; }, rest: function () { return typeof cafRestUse === 'function' ? cafRestUse('sit') : false; } };
  if (rid === 'sf_coach') return { base: 'field', rid: rid, cleared: function () { return typeof beaten === 'function' && beaten('mb_field'); }, live: function () { return typeof raceLive === 'function' && raceLive(); }, armed: function () { return W.raceRestArm === 'coach'; }, cards: function () { return typeof raceCards === 'function' ? raceCards() : 0; }, rest: function () { return typeof raceRestUse === 'function' ? raceRestUse('sit') : false; } };
  if (rid === 'gy_annex') return { base: 'gym', rid: rid, cleared: function () { return !!SAVE.gouki; }, live: function () { return typeof gkLive === 'function' && gkLive(); }, armed: function () { return W.gkRestArm === 'annex'; }, cards: function () { return typeof gkCards === 'function' ? gkCards() : 0; }, rest: function () { return typeof gymRestUse === 'function' ? gymRestUse('sit') : false; } };
  return null;
}
function couchCanRest(info) {
  if (!info) return { ok: false, mode: 'none' };
  if (info.cleared()) return { ok: true, mode: 'free' };
  /* Erik (Jan 2, 2027): a couch rest doesn't need a Card. It still rings the Bell and resets regular guards. */
  if (info.live() && info.armed()) return { ok: true, mode: 'active' };
  return { ok: false, mode: 'blocked' };
}
function couchRestPrompt(run) {
  var R = sitRoom(); if (!R) return false;
  var rid = W.inside && W.inside.id;
  var info = couchBaseInfo(rid);
  if (W.dlg || W._couchPromptOpen || (W.sit && W.sit.phase)) return true;
  /* Already rested this visit: sit without offering another rest. */
  if (info && !couchCanRest(info).ok) return sitBeginWalk(run, { plainSit: 1 });
  var lead = W.ryo ? sitWho(W.ryo) : 'ryo';
  var partner = lead === 'aoi' ? 'ryo' : 'aoi';
  var pName = partner === 'aoi' ? 'Aoi' : 'Ryo';
  var cleared = info ? info.cleared() : true;
  var line = partner === 'aoi'
    ? (cleared ? "It's quiet now. We can rest, but the guards will return. Are you sure?" : "If we rest, time passes. They'll sense someone was here, and the guards will return. Are you sure?")
    : (cleared ? "Place is quiet. We can sit a while, but the guards'll come back. You sure?" : "Rest here? Time'll pass, and they'll figure out somebody stopped. Guards come back too. Your call.");
  if (!info) line = partner === 'aoi' ? 'Ryo, do you want to rest here?' : 'Do you want to rest here?';
  W._couchPromptOpen = 1;
  ev('world:couch:prompt:' + rid + ':' + partner + ':' + (cleared ? 'cleared' : 'active'));
  dialog('<b>' + pName + '</b><p>' + line + '</p>', [
    ['Rest', function () {
      W._couchPromptOpen = 0;
      var nowInfo = couchBaseInfo(W.inside && W.inside.id);
      if (nowInfo && !couchCanRest(nowInfo).ok) sitBeginWalk(run, { plainSit: 1 });
      else sitBeginWalk(run, { confirmedRest: 1 });
    }, 'hot'],
    ['Not now', function () { W._couchPromptOpen = 0; ev('world:couch:prompt:cancel:' + rid); }]
  ], partner, { choice: 1, who: partner, mood: 'neutral' });
  return true;
}
function couchRunConfirmedRest(st) {
  if (!st || st.restDone) return;
  var info = couchBaseInfo(st.room);
  var avail = info ? couchCanRest(info) : (SITR[st.room] ? { ok: true, mode: 'free' } : { ok: false, mode: 'none' });
  st.restPending = 0;
  if (!avail.ok) return;
  if (!info) info = { base: st.room, rid: st.room, chapter2: true };
  st.restDone = 1;
  st.resting = 1;
  var healedAmt = 0;
  ev('world:couch:rest:start:' + info.base + ':' + avail.mode);
  root.FFF_S2P6.couchRest(function () {
    /* Order: full heal, then active-base Card/Bell, then regular-guard respawn. */
    var h0 = SAVE.hp;
    root.FFF_S2P6.hotelFullHeal();
    healedAmt = Math.max(0, MAXHP - h0);
    save();
    if (typeof hud === 'function') hud();
    try { if (typeof AU !== 'undefined' && AU.play) AU.play('pl_heal', { gain: 0.5 }); } catch (eA) {}
    var didCost = true;
    if (avail.mode === 'active') didCost = !!info.rest();
    if (info.chapter2) { /* No base respawn or Card cost on Chapter 2 couches. */ }
    else if (avail.mode === 'free' || didCost) restRespawnHeal(info.base, { skipHeal: 1 });
    else { SAVE.hp = h0; healedAmt = 0; save(); if (typeof hud === 'function') hud(); }
  }, function () {
    st.resting = 0;
    if (healedAmt > 0 && typeof vitFlo === 'function') { try { vitFlo('hp', healedAmt); } catch (eV) {} }
    ev('world:couch:rest:done:' + info.base + ':' + avail.mode);
  });
}

function sitBeginWalk(run, opt) {
  var R = sitRoom(); if (!R) return false;
  if (!(opt && (opt.confirmedRest || opt.plainSit))) return couchRestPrompt(run);
  preloadCouchSitFrames();
  if (W.sit && (W.sit.chatting || W.sit.restPending || W.sit.resting)) return true;
  if (W.sit && W.sit.phase && W.sit.phase !== 'seated') return true;
  var lead = sitWho(W.ryo), ap = R.approach[lead];
  W.sit = { phase: 'walk', room: W.inside.id, annex: !!R.annex, run: !!run, holdFollow: 0, t: 0, chatting: 0, granted: 0, confirmedRest: !!(opt && opt.confirmedRest), restPending: 0, resting: 0, restDone: 0 };
  sitHookPlace(true);
  ev('world:sit:walk:' + W.inside.id + ':' + lead);
  var d = Math.hypot((W.ryo.x || 0) - ap[0], (W.ryo.y || 0) - ap[1]);
  if (d <= SNK.tapReach) { sitStartAnim(); return true; }
  var ok = walkTo(ap[0], ap[1], true, !!run);
  if (!ok) {
    /* path failed: snap to the nearest walkable front and try again */
    W.ryo.x = ap[0]; W.ryo.y = ap[1]; W.path = [];
    sitStartAnim();
  }
  return true;
}

function sitStartAnim() {
  var R = sitRoom(); if (!R || !W.sit) return;
  W.path = []; W.arrive = null; W.run = false;
  if (W.ryo) { W.ryo.moving = false; W.ryo.v = 0; W.ryo.dir = 3; W.ryo.run = false; }
  W.sit.phase = 'anim';
  W.sit.holdFollow = 1;
  W.sit.t = 0;
  try { if (typeof gearPaint === 'function') gearPaint(); } catch (eG) {}
  W.sit.leadT = 0;
  W.sit.partT = -0.12;
  ev('world:sit:anim:' + W.inside.id);
}

function sitSetPose(s, mid) {
  var who = sitWho(s), key = sitArtKey(who, mid, s);
  s.dir = 0; s.moving = false; s.run = false; s.v = 0; s.lean = 0;
  s.sitKey = key;
  sitPlace(s);
}

function sitLerp(s, from, to, k) {
  k = k < 0 ? 0 : k > 1 ? 1 : k;
  var e = 1 - (1 - k) * (1 - k);
  s.x = from[0] + (to[0] - from[0]) * e;
  s.y = from[1] + (to[1] - from[1]) * e;
}
/* Beanbag mid-sit: keep hips on the final sit path so Aoi does not sit in front of her bag. */
function sitMidKeep(who) {
  var sit = sitMeta(sitArtKey(who, 0)), mid = sitMeta(sitArtKey(who, 1));
  if (!sit || !mid) return [0, 0];
  var sx = sit.world[0] / 2 - sit.anchor[0], mx = mid.world[0] / 2 - mid.anchor[0];
  var sy = 0.54 * (sit.world[1] - sit.anchor[1]), my = 0.54 * (mid.world[1] - mid.anchor[1]);
  return [sx - mx, sy - my];
}
function sitLerpTo(s, from, to, k, mid) {
  sitLerp(s, from, to, k);
  var R = sitRoom();
  if (mid && R && R.bag) {
    var d = sitMidKeep(sitWho(s));
    s.x += d[0]; s.y += d[1];
  }
  sitSetPose(s, mid);
}

function sitTick(dt) {
  var st = W.sit; if (!st) return;
  var R = sitRoom();
  if (!R || (W.inside && W.inside.id !== st.room)) { sitEnd(false); return; }
  st.t += dt;
  if (st.phase === 'walk') {
    /* v6.5.36: stickMove may clear W.path mid-frame; do not start the sit anim while the stick is engaged. */
    if (W.stk && W.stk.on) return;
    var lead = sitWho(W.ryo), ap = R.approach[lead];
    var d = Math.hypot(W.ryo.x - ap[0], W.ryo.y - ap[1]);
    if (d <= SNK.tapReach || (!W.ryo.moving && !W.path)) sitStartAnim();
    return;
  }
  if (st.phase === 'anim') {
    st.leadT += dt; st.partT += dt;
    var ld = 0.32, pd = 0.32;
    if (W.ryo) {
      var lw = sitWho(W.ryo), la = R.approach[lw], ls = R.seat[lw];
      if (st.leadT < 0) { W.ryo.dir = 3; place(W.ryo, 0); }
      else {
        var k = st.leadT / ld;
        /* Beanbags use the same sit frames as the couches, so do not keep the walk sprite through the drop. */
        sitLerpTo(W.ryo, la, ls, k, R.bag ? k < 0.90 : k < 0.62);
      }
    }
    if (W.aoi) {
      var pw = sitWho(W.aoi), pa = R.approach[pw], ps = R.seat[pw];
      if (st.partT < 0) {
        /* walk the last few steps to their own approach */
        var dx = pa[0] - W.aoi.x, dy = pa[1] - W.aoi.y, dd = Math.hypot(dx, dy);
        if (dd > 2) {
          var sp = Math.min(dd, SPEED * 1.2 * dt);
          W.aoi.x += dx / dd * sp; W.aoi.y += dy / dd * sp;
          W.aoi.dir = faceDir(W.aoi.dir, dx, dy); W.aoi.moving = true; animWalk(W.aoi, sp);
        } else { W.aoi.x = pa[0]; W.aoi.y = pa[1]; W.aoi.dir = 3; W.aoi.moving = false; place(W.aoi, 0); }
      } else {
        var k2 = st.partT / pd;
        sitLerpTo(W.aoi, pa, ps, k2, R.bag ? k2 < 0.90 : k2 < 0.62);
      }
    }
    if (st.leadT >= ld && st.partT >= pd) sitFinishAnim();
    return;
  }
  if (st.phase === 'seated') {
    if (W.ryo && W.ryo.sitKey) sitPlace(W.ryo);
    if (W.aoi && W.aoi.sitKey) sitPlace(W.aoi);
    if (st.chatting) {
      st.chatWait = (st.chatWait || 0) - dt;
      if (st.chatWaiting) {
        if (typeof root.commentBusy === 'function' && root.commentBusy()) return;
        st.chatWaiting = 0;
        comment(couchBondChat(st, R));
        st.chatWait = 0.45;
        return;
      }
      var cs = root._commentState && root._commentState();
      var busy = cs && (cs.showing || (cs.queue && cs.queue.length) || cs.timer);
      if (!busy && st.chatWait <= 0) { st.chatting = 0; ev('world:sit:chat:done:' + st.room); if (st.restPending) couchRunConfirmedRest(st); }
    }
    return;
  }
  if (st.phase === 'stand') {
    st.standT += dt;
    var k = st.standT / 0.28;
    if (W.ryo && st.leadFrom) sitLerpTo(W.ryo, st.leadFrom, st.leadTo, k, 1);
    if (W.aoi && st.partFrom) sitLerpTo(W.aoi, st.partFrom, st.partTo, k, 1);
    if (k >= 1) {
      var dest = st.walkAfter; sitEnd(false);
      if (dest) walkTo(dest[0], dest[1], true, !!st.runAfter);
    }
  }
}

function sitFinishAnim() {
  var st = W.sit, R = sitRoom(); if (!st || !R) return;
  st.phase = 'seated'; st.holdFollow = 1;
  if (W.ryo) { var lw = sitWho(W.ryo); W.ryo.x = R.seat[lw][0]; W.ryo.y = R.seat[lw][1]; sitSetPose(W.ryo, 0); }
  if (W.aoi) { var pw = sitWho(W.aoi); W.aoi.x = R.seat[pw][0]; W.aoi.y = R.seat[pw][1]; sitSetPose(W.aoi, 0); }
  ev('world:sit:seated:' + st.room);
  var info = couchBaseInfo(st.room);
  sitMaybeGrant(R);
  if (st.confirmedRest && R.chat && !st.chatting && typeof comment === 'function') {
    /* Play the seat's existing bond conversation; bond XP is still awarded only once. */
    st.chatting = 1; st.chatWait = 0.45;
    try { comment(couchBondChat(st, R)); } catch (eC) { st.chatting = 0; }
  }
  if (st.confirmedRest && st.chatting && typeof root.commentBusy === 'function' && root.commentBusy()) st.chatWaiting = 1;
  if (st.confirmedRest) {
    var avail = info ? couchCanRest(info) : { ok: !!SITR[st.room] };
    if (avail.ok) {
      if (st.chatting) st.restPending = 1;
      else couchRunConfirmedRest(st);
    }
  }
}

function couchBondChat(st, R) {
  var info = couchBaseInfo(st.room);
  if (!info || !info.cleared()) return R.chat;
  /* The Sports Storehouse calls its bells Whistles, and the Gym calls them Buzzers. */
  var re = info.base === 'field' ? /\b(bells?|whistles?)\b/i : info.base === 'gym' ? /\b(bells?|buzzers?)\b/i : /\bbells?\b/i;
  /* Erik (Jan 1, 2027): after Bandō, Aoi's whistle line AND Ryo's "Yeah." reply to it are both cut. */
  var out = [], drop = 0;
  R.chat.forEach(function (line) {
    var txt = String(line[1] || '');
    if (re.test(txt)) { drop = 1; return; }
    if (drop && line[0] === 'ryo' && txt === 'Yeah.') { drop = 0; return; }
    drop = 0; out.push(line);
  });
  return out;
}
function sitMaybeGrant(R) {
  var st = W.sit; if (!st || st.granted) return;
  SAVE.sit = SAVE.sit || {};
  W.sitMem = W.sitMem || {};
  var k = sitKey();
  if (SAVE.sit[k] || W.sitMem[k]) return;
  W.sitMem[k] = 1;
  var g = STORY && STORY.bondGain && STORY.bond(SAVE).path ? STORY.bondGain(SAVE, SIT_XP, 'banter') : null;
  ev('world:sit:xp:' + k + ':' + (g ? SIT_XP : 0));
  if (g) {
    SAVE.sit[k] = 1;
    save(); /* flag and XP together, after the grant */
    st.granted = 1;
    bxpPop(SIT_XP, g.up);
    hud();
  } else {
    W.sitMem[k] = 0;
  }
  if (R.chat && typeof comment === 'function') {
    st.chatting = 1; st.chatWait = 0.45;
    try { comment(couchBondChat(st, R)); } catch (eC) { st.chatting = 0; }
  }
}

function sitStartStand(dest, run) {
  var st = W.sit, R = sitRoom(); if (!st || st.phase !== 'seated' || st.chatting || st.restPending || st.resting) return false;
  var lead = sitWho(W.ryo), part = W.aoi ? sitWho(W.aoi) : null;
  st.phase = 'stand'; st.standT = 0; st.holdFollow = 1;
  st.leadFrom = W.ryo ? [W.ryo.x, W.ryo.y] : null;
  st.leadTo = R.approach[lead];
  st.partFrom = W.aoi ? [W.aoi.x, W.aoi.y] : null;
  st.partTo = part ? R.approach[part] : null;
  st.walkAfter = dest || null; st.runAfter = !!run;
  ev('world:sit:stand:' + st.room);
  return true;
}

function sitStandThen(e) {
  var st = W.sit, R = sitRoom(); if (!st || st.phase !== 'seated' || st.chatting || st.restPending || st.resting) return;
  var dest = null, run = false;
  try {
    var p = toWorld(e);
    dest = [p.x, p.y];
    var lt = W.lastTap, now = performance.now();
    run = !!(lt && now - lt.t < 320 && Math.hypot(e.clientX - lt.x, e.clientY - lt.y) < 56);
    W.lastTap = run ? null : { t: now, x: e.clientX, y: e.clientY };
  } catch (e0) {}
  /* tapping the sofa again while seated does nothing */
  if (dest && sitHit({ x: dest[0], y: dest[1] })) { ev('world:sit:retap'); return; }
  sitStartStand(dest, run);
}

function sitOnTap(e) {
  if (!W.on || W.busy || W.dlg || W.pan || W.scr || W.cut || W.paused || W.fading) return false;
  if (W.sit && W.sit.phase) return false;
  if (!sitRoom()) return false; /* no per-frame work: bail before toWorld when not in a sofa room */
  var p; try { p = toWorld(e); } catch (err) { return false; }
  if (!sitHit(p)) return false;
  var run = false;
  try {
    var now = performance.now(), lt = W.lastTap;
    run = !!(lt && now - lt.t < 320 && Math.hypot(e.clientX - lt.x, e.clientY - lt.y) < 56);
    W.lastTap = run ? null : { t: now, x: e.clientX, y: e.clientY };
  } catch (e1) {}
  return couchRestPrompt(run);
}

/* wraps \u2014 place() is only replaced while a sit is in progress, so overworld walking keeps the original hot path. */
var place31 = place;
function sitPlaceWrap(s, bob, extra) {
  if (s && s.sitKey) { sitPlace(s); return; }
  return place31(s, bob, extra);
}
function sitHookPlace(on) {
  if (on) { if (place !== sitPlaceWrap) place = sitPlaceWrap; }
  else if (place === sitPlaceWrap) place = place31;
}
var follow31 = follow;
follow = function (dt) {
  if (W.sit) { sitTick(dt); if (W.sit && W.sit.holdFollow) return; }
  return follow31(dt);
};
var onTap31 = onTap;
onTap = function (e) {
  if (W.sit && W.sit.phase) {
    if (W.sit.phase === 'seated' && !W.sit.chatting && !W.sit.restPending && !W.sit.resting) sitStandThen(e);
    return;
  }
  if (sitOnTap(e)) return;
  return onTap31(e);
};
/* v6.5.36: floating stick / WASD / pad all go through stickVec. Buttons mode uses onTap (already wrapped). */
var stickVec31 = stickVec;
stickVec = function (dt) {
  if (!W.sit || !W.sit.phase) return stickVec31(dt);
  var sv = stickVec31(dt);
  if (W.sit.phase === 'walk') {
    if (sv) { sitEnd(false); return sv; }
    return sv;
  }
  if (W.sit.phase === 'seated') {
    if (W.sit.chatting || W.sit.restPending || W.sit.resting) { W.stv = null; return null; }
    if (sv && Math.hypot(sv[0], sv[1]) > 0.04) {
      sitStartStand(null, false);
      W.stv = null;
      return null;
    }
    W.stv = null;
    return null;
  }
  /* anim or stand: never glide in a sit / mid-sit pose */
  W.stv = null;
  return null;
};
var stickMove31 = stickMove;
stickMove = function (e) {
  stickMove31(e);
  /* k.on clears W.path even in the deadzone; cancel a sit-walk immediately so sitTick cannot start the anim. */
  if (W.sit && W.sit.phase === 'walk' && W.stk && W.stk.on) sitEnd(false);
};
var swapTap31 = swapTap;
swapTap = function () {
  if (W.sit && W.sit.phase && W.sit.phase !== 'seated') { ev('world:swap:busy'); return false; }
  if (W.sit && W.sit.phase === 'seated') { ev('world:swap:sitting'); return false; }
  return swapTap31();
};
var intExit31 = intExit;
intExit = function () {
  if (W.sit) sitEnd(false);
  return intExit31.apply(this, arguments);
};

if (typeof ofudaPosSync === 'function' && !ofudaPosSync._sit31) {
  var ofudaPos31 = ofudaPosSync;
  ofudaPosSync = function (el, sh, fr, row) {
    if (el && el.classList.contains('sitting')) { sitOfudaPos(el); return; }
    return ofudaPos31(el, sh, fr, row);
  };
  ofudaPosSync._sit31 = 1;
}

/* EXIT-SFX:BEGIN banner hold (t1351u): a banner fired in the same tick as an exit fade waits for the fade-in */
(function () {
  if (typeof qBanner !== 'function' || qBanner._exHold) return;
  var qbH = qBanner, Q = [], armed = 0;
  function flush() { var L = Q.splice(0); L.forEach(function (c) { try { qbH.apply(c[0], c[1]); } catch (e) {} }); }
  function wait(n) { if (W && W.fading && n < 40) { setTimeout(function () { wait(n + 1); }, 100); return; } setTimeout(function () { armed = 0; flush(); try { ev('world:exitsfx:banner:held'); } catch (e) {} }, 320); }
  qBanner = function () {
    if (W && W.fading) { Q.push([this, arguments]); if (!armed) { armed = 1; wait(0); } return; }
    var self = this, a = arguments;
    if (armed) { Q.push([self, a]); return; }
    Promise.resolve().then(function () {
      if (W && W.fading) { Q.push([self, a]); if (!armed) { armed = 1; wait(0); } return; }
      try { qbH.apply(self, a); } catch (e) {}
    });
  };
  qBanner._exHold = 1;
})();
/* EXIT-SFX:END banner hold */
/* ---------- WORLD_API test hooks ---------- */
if (typeof nurseSay === 'function') root.nurseSay = nurseSay;
if (root.WORLD_API) {
  root.WORLD_API.sitGoX = function (id, at) {
    var map = { staff: 'cf_staff', coach: 'sf_coach', annex: 'gy_annex', safeA: 'dl_safeA', kiln: 'am_kiln', safeB: 'dl_safeB', gym: 'c2_gym' };
    var rid = map[id] || id, R = SITR[rid];
    if (!R) return null;
    W.fading = false; W.dlg = false;
    R.go(at || [R.approach.ryo[0], R.approach.ryo[1], 3]);
    return W.inside && W.inside.id;
  };
  root.WORLD_API.sitTapX = function () {
    var R = sitRoom(); if (!R) return false;
    var c = { x: (R.sofa[0] + R.sofa[2]) / 2, y: (R.sofa[1] + R.sofa[3]) / 2 };
    /* synthesize a client point via the inverse of toWorld, then reuse couchRestPrompt */
    return couchRestPrompt(false);
  };
  root.WORLD_API.restRespawnHeal = restRespawnHeal;
  root.WORLD_API.gymPostRespawn = gymPostRespawn;
  root.WORLD_API.couchTestX = { W: function () { return W; }, SAVE: function () { return SAVE; }, MAXHP: function () { return MAXHP; }, SITR: SITR, HELP: HELP, CXD: CXD, libS: libS, artS: artS, cafS: cafS, fldS: fldS, gymS: gymS, cafGo: cafGo, gymGo: gymGo, dgAfter: dgAfter, okAt: okAt, leaderSprites: leaderSprites, dgFrame: dgFrame, c2Begin: c2Begin, c2Leave: c2Leave, c2Restore: c2Restore, save: save, hud: hud, couchBaseInfo: couchBaseInfo, couchCanRest: couchCanRest,
    restFallback: function (base) {
      var uses = { lib: libRestUse, art: artRestUse, cafe: cafRestUse, field: raceRestUse, gym: gymRestUse };
      var oldComment = comment, oldToast = toast, out = [];
      try {
        comment = undefined;
        toast = function (t) { out.push(String(t)); };
        var ok = uses[base]('sit');
        return { ok: !!ok, out: out };
      } finally { comment = oldComment; toast = oldToast; }
    } };
  root.WORLD_API.sitStateX = function () {
    var st = W.sit || null, B = STORY && STORY.bond ? STORY.bond(SAVE) : {};
    return {
      inside: W.inside && W.inside.id,
      phase: st && st.phase || null,
      chatting: !!(st && st.chatting),
      granted: !!(st && st.granted),
      flag: !!(SAVE.sit && SAVE.sit[sitKey()]),
      key: sitKey(),
      px: B.px,
      act: SAVE.act,
      leadWho: W.ryo ? sitWho(W.ryo) : null,
      partWho: W.aoi ? sitWho(W.aoi) : null,
      ryo: W.ryo ? { x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), sit: W.ryo.sitKey || null, sh: W.ryo._shk || null, gov: W.ryo.el && W.ryo.el._gov ? W.ryo.el._gov.map(function (o) { return o.id + ':' + (o.k || ''); }) : [] } : null,
      aoi: W.aoi ? { x: Math.round(W.aoi.x), y: Math.round(W.aoi.y), sit: W.aoi.sitKey || null, sh: W.aoi._shk || null, gov: W.aoi.el && W.aoi.el._gov ? W.aoi.el._gov.map(function (o) { return o.id + ':' + (o.k || ''); }) : [] } : null
    };
  };
  root.WORLD_API.sitStandX = function () {
    if (!W.sit || W.sit.phase !== 'seated') return false;
    W.sit.chatting = 0;
    var R = sitRoom(), lead = sitWho(W.ryo);
    sitStandThen({ clientX: 0, clientY: 0, _dest: R && R.approach[lead] });
    return true;
  };
  root.WORLD_API.sitClearX = function () { sitEnd(false); return true; };
    root.WORLD_API.nurseSayX = function (line) { if (typeof nurseSay === 'function') nurseSay(line); };
  root.WORLD_API.switchCharX = function (to) { return switchChar(to); };
  root.WORLD_API.cafGoX = function (k, at) { W.fading = false; W.dlg = false; cafGo(k, at); return W.inside && W.inside.id; };
  root.WORLD_API.fldGoX = function (k, at) { W.fading = false; W.dlg = false; fldGo(k, at); return W.inside && W.inside.id; };
  root.WORLD_API.gymGoX = function (k, at) { W.fading = false; W.dlg = false; gymGo(k, at); return W.inside && W.inside.id; };
}

/* v6.5.33 kit / reach / cabinet / craft art (generated) */
var WKIT_TABLE = {"wall":[{"id":"am_band","key":"band","go":"art","n":"Art & Music \\u00b7 Band Room","s":1.05,"face":"right","dir":2,"kit":[1117.2,420.0],"stand":[1088.2,454.5],"normal":{"gauze":1,"tape":1},"attach_pic":[1064.0,400.0],"states":{"ajar":{"img":"wkitcab_am_band_ajar","pic":[1035.4,357.1],"size":[33,52],"world":[1087.2,375.0],"world_size":[33,52],"attach_pic":[1064.0,400.0],"attach_sprite":[30,45]},"open_items":{"img":"wkitcab_am_band_open_items","pic":[1030.7,357.1],"size":[38,52],"world":[1082.2,375.0],"world_size":[38,52],"attach_pic":[1064.0,400.0],"attach_sprite":[35,45]},"open_empty":{"img":"wkitcab_am_band_open_empty","pic":[1030.7,357.1],"size":[38,52],"world":[1082.2,375.0],"world_size":[38,52],"attach_pic":[1064.0,400.0],"attach_sprite":[35,45]}}},{"id":"am_clay","key":"clay","go":"art","n":"Art & Music \\u00b7 Ceramics Studio","s":0.95,"face":"left","dir":1,"kit":[81.7,275.5],"stand":[109.7,310.0],"normal":{"gauze":1,"tape":1},"attach_pic":[86.0,290.0],"states":{"ajar":{"img":"wkitcab_am_clay_ajar","pic":[82.8,242.6],"size":[33,52],"world":[78.7,230.5],"world_size":[33,52],"attach_pic":[86.0,290.0],"attach_sprite":[3,45]},"open_items":{"img":"wkitcab_am_clay_open_items","pic":[82.8,242.6],"size":[38,52],"world":[78.7,230.5],"world_size":[38,52],"attach_pic":[86.0,290.0],"attach_sprite":[3,45]},"open_empty":{"img":"wkitcab_am_clay_open_empty","pic":[82.8,242.6],"size":[38,52],"world":[78.7,230.5],"world_size":[38,52],"attach_pic":[86.0,290.0],"attach_sprite":[3,45]}}},{"id":"am_hall","key":"hall","go":"art","n":"Art & Music \\u00b7 Practice Hall","s":1.2,"face":"back","dir":3,"kit":[1419.6,160.8],"stand":[1419.6,220.8],"normal":{"gauze":1,"tape":1},"attach_pic":[1183.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[1158.0,98.2],"size":[50,46],"world":[1389.6,117.8],"world_size":[50,46],"attach_pic":[1183.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[1158.0,98.2],"size":[50,46],"world":[1389.6,117.8],"world_size":[50,46],"attach_pic":[1183.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[1158.0,98.2],"size":[50,46],"world":[1389.6,117.8],"world_size":[50,46],"attach_pic":[1183.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[1158.0,98.2],"size":[50,46],"world":[1389.6,117.8],"world_size":[50,46],"attach_pic":[1183.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[1158.0,98.2],"size":[50,46],"world":[1389.6,117.8],"world_size":[50,46],"attach_pic":[1183.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[1158.0,98.2],"size":[50,46],"world":[1389.6,117.8],"world_size":[50,46],"attach_pic":[1183.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[1158.0,98.2],"size":[50,46],"world":[1389.6,117.8],"world_size":[50,46],"attach_pic":[1183.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[1158.0,98.2],"size":[50,46],"world":[1389.6,117.8],"world_size":[50,46],"attach_pic":[1183.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"am_lobby","key":"lobby","go":"art","n":"Art & Music \\u00b7 Entrance Gallery","s":1.0,"face":"back","dir":3,"kit":[700.0,134.0],"stand":[700.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[700.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"am_print","key":"print","go":"art","n":"Art & Music \\u00b7 Print Studio","s":1.0,"face":"back","dir":3,"kit":[700.0,134.0],"stand":[700.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[700.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[670.0,91.0],"size":[50,46],"world":[670.0,91.0],"world_size":[50,46],"attach_pic":[700.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"am_stage","key":"stage","go":"art","n":"Art & Music \\u00b7 Music Hall Stage","s":1.15,"face":"left","dir":1,"kit":[87.4,496.8],"stand":[115.4,531.3],"normal":{"gauze":1,"tape":1},"attach_pic":[76.0,432.0],"states":{"ajar":{"img":"wkitcab_am_stage_ajar","pic":[73.4,392.9],"size":[33,52],"world":[84.4,451.8],"world_size":[33,52],"attach_pic":[76.0,432.0],"attach_sprite":[3,45]},"open_items":{"img":"wkitcab_am_stage_open_items","pic":[73.4,392.9],"size":[38,52],"world":[84.4,451.8],"world_size":[38,52],"attach_pic":[76.0,432.0],"attach_sprite":[3,45]},"open_empty":{"img":"wkitcab_am_stage_open_empty","pic":[73.4,392.9],"size":[38,52],"world":[84.4,451.8],"world_size":[38,52],"attach_pic":[76.0,432.0],"attach_sprite":[3,45]}}},{"id":"cf_dining","key":"dining","go":"caf","n":"Cafeteria \\u00b7 Dining Hall","s":1.2,"face":"back","dir":3,"kit":[240.0,160.8],"stand":[240.0,220.8],"normal":{"gauze":1,"tape":1},"attach_pic":[200.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[175.0,98.2],"size":[50,46],"world":[210.0,117.8],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[175.0,98.2],"size":[50,46],"world":[210.0,117.8],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[175.0,98.2],"size":[50,46],"world":[210.0,117.8],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[175.0,98.2],"size":[50,46],"world":[210.0,117.8],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[175.0,98.2],"size":[50,46],"world":[210.0,117.8],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[175.0,98.2],"size":[50,46],"world":[210.0,117.8],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[175.0,98.2],"size":[50,46],"world":[210.0,117.8],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[175.0,98.2],"size":[50,46],"world":[210.0,117.8],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"cf_kitchen","key":"kitchen","go":"caf","n":"Cafeteria \\u00b7 Kitchen","s":1.0,"face":"back","dir":3,"kit":[125.0,134.0],"stand":[125.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[125.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[95.0,91.0],"size":[50,46],"world":[95.0,91.0],"world_size":[50,46],"attach_pic":[125.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[95.0,91.0],"size":[50,46],"world":[95.0,91.0],"world_size":[50,46],"attach_pic":[125.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[95.0,91.0],"size":[50,46],"world":[95.0,91.0],"world_size":[50,46],"attach_pic":[125.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[95.0,91.0],"size":[50,46],"world":[95.0,91.0],"world_size":[50,46],"attach_pic":[125.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[95.0,91.0],"size":[50,46],"world":[95.0,91.0],"world_size":[50,46],"attach_pic":[125.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[95.0,91.0],"size":[50,46],"world":[95.0,91.0],"world_size":[50,46],"attach_pic":[125.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[95.0,91.0],"size":[50,46],"world":[95.0,91.0],"world_size":[50,46],"attach_pic":[125.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[95.0,91.0],"size":[50,46],"world":[95.0,91.0],"world_size":[50,46],"attach_pic":[125.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"cf_line","key":"line","go":"caf","n":"Cafeteria \\u00b7 Lunch Line","s":1.0,"face":"back","dir":3,"kit":[155.0,134.0],"stand":[155.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[155.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[125.0,91.0],"size":[50,46],"world":[125.0,91.0],"world_size":[50,46],"attach_pic":[155.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[125.0,91.0],"size":[50,46],"world":[125.0,91.0],"world_size":[50,46],"attach_pic":[155.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[125.0,91.0],"size":[50,46],"world":[125.0,91.0],"world_size":[50,46],"attach_pic":[155.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[125.0,91.0],"size":[50,46],"world":[125.0,91.0],"world_size":[50,46],"attach_pic":[155.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[125.0,91.0],"size":[50,46],"world":[125.0,91.0],"world_size":[50,46],"attach_pic":[155.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[125.0,91.0],"size":[50,46],"world":[125.0,91.0],"world_size":[50,46],"attach_pic":[155.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[125.0,91.0],"size":[50,46],"world":[125.0,91.0],"world_size":[50,46],"attach_pic":[155.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[125.0,91.0],"size":[50,46],"world":[125.0,91.0],"world_size":[50,46],"attach_pic":[155.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"dl_av","key":"av","go":"lib","n":"Library \\u00b7 AV Room","s":0.9,"face":"left","dir":1,"kit":[58.5,558.0],"stand":[86.5,592.5],"normal":{"gauze":1,"tape":1},"attach_pic":[65.0,620.0],"states":{"ajar":{"img":"wkitcab_dl_av_ajar","pic":[61.7,570.0],"size":[33,52],"world":[55.5,513.0],"world_size":[33,52],"attach_pic":[65.0,620.0],"attach_sprite":[3,45]},"open_items":{"img":"wkitcab_dl_av_open_items","pic":[61.7,570.0],"size":[38,52],"world":[55.5,513.0],"world_size":[38,52],"attach_pic":[65.0,620.0],"attach_sprite":[3,45]},"open_empty":{"img":"wkitcab_dl_av_open_empty","pic":[61.7,570.0],"size":[38,52],"world":[55.5,513.0],"world_size":[38,52],"attach_pic":[65.0,620.0],"attach_sprite":[3,45]}}},{"id":"dl_carrels","key":"carrels","go":"lib","n":"Library \\u00b7 Study Carrels","s":1.05,"face":"back","dir":3,"kit":[970.2,111.3],"stand":[970.2,171.3],"normal":{"gauze":2,"tape":2},"attach_pic":[924.0,106.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[895.4,65.0],"size":[50,46],"world":[940.2,68.3],"world_size":[50,46],"attach_pic":[924.0,106.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[895.4,65.0],"size":[50,46],"world":[940.2,68.3],"world_size":[50,46],"attach_pic":[924.0,106.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[895.4,65.0],"size":[50,46],"world":[940.2,68.3],"world_size":[50,46],"attach_pic":[924.0,106.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[895.4,65.0],"size":[50,46],"world":[940.2,68.3],"world_size":[50,46],"attach_pic":[924.0,106.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[895.4,65.0],"size":[50,46],"world":[940.2,68.3],"world_size":[50,46],"attach_pic":[924.0,106.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[895.4,65.0],"size":[50,46],"world":[940.2,68.3],"world_size":[50,46],"attach_pic":[924.0,106.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[895.4,65.0],"size":[50,46],"world":[940.2,68.3],"world_size":[50,46],"attach_pic":[924.0,106.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[895.4,65.0],"size":[50,46],"world":[940.2,68.3],"world_size":[50,46],"attach_pic":[924.0,106.0],"attach_sprite":[30.0,43.0]}},"lootFrom":"dl_gallery"},{"id":"dl_copy","key":"copy","go":"lib","n":"Library \\u00b7 Copy Room","s":0.9,"face":"back","dir":3,"kit":[531.0,127.8],"stand":[531.0,187.8],"normal":{"gauze":2,"tape":2},"attach_pic":[590.0,142.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[556.7,94.2],"size":[50,46],"world":[501.0,84.8],"world_size":[50,46],"attach_pic":[590.0,142.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[556.7,94.2],"size":[50,46],"world":[501.0,84.8],"world_size":[50,46],"attach_pic":[590.0,142.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[556.7,94.2],"size":[50,46],"world":[501.0,84.8],"world_size":[50,46],"attach_pic":[590.0,142.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[556.7,94.2],"size":[50,46],"world":[501.0,84.8],"world_size":[50,46],"attach_pic":[590.0,142.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[556.7,94.2],"size":[50,46],"world":[501.0,84.8],"world_size":[50,46],"attach_pic":[590.0,142.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[556.7,94.2],"size":[50,46],"world":[501.0,84.8],"world_size":[50,46],"attach_pic":[590.0,142.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[556.7,94.2],"size":[50,46],"world":[501.0,84.8],"world_size":[50,46],"attach_pic":[590.0,142.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[556.7,94.2],"size":[50,46],"world":[501.0,84.8],"world_size":[50,46],"attach_pic":[590.0,142.0],"attach_sprite":[30.0,43.0]}},"lootFrom":"dl_archive"},{"id":"dl_foyer","key":"foyer","go":"lib","n":"Library \\u00b7 Foyer","s":0.9,"face":"back","dir":3,"kit":[645.3,120.6],"stand":[645.3,180.6],"normal":{"gauze":2,"tape":2},"attach_pic":[717.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[683.7,86.2],"size":[50,46],"world":[615.3,77.6],"world_size":[50,46],"attach_pic":[717.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[683.7,86.2],"size":[50,46],"world":[615.3,77.6],"world_size":[50,46],"attach_pic":[717.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[683.7,86.2],"size":[50,46],"world":[615.3,77.6],"world_size":[50,46],"attach_pic":[717.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[683.7,86.2],"size":[50,46],"world":[615.3,77.6],"world_size":[50,46],"attach_pic":[717.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[683.7,86.2],"size":[50,46],"world":[615.3,77.6],"world_size":[50,46],"attach_pic":[717.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[683.7,86.2],"size":[50,46],"world":[615.3,77.6],"world_size":[50,46],"attach_pic":[717.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[683.7,86.2],"size":[50,46],"world":[615.3,77.6],"world_size":[50,46],"attach_pic":[717.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[683.7,86.2],"size":[50,46],"world":[615.3,77.6],"world_size":[50,46],"attach_pic":[717.0,134.0],"attach_sprite":[30.0,43.0]}},"lootFrom":"dl_ante"},{"id":"dl_hall","key":"hall","go":"lib","n":"Library \\u00b7 Reading Hall","s":1.1,"face":"back","dir":3,"kit":[195.8,129.8],"stand":[195.8,189.8],"normal":{"gauze":2,"tape":2},"attach_pic":[178.0,118.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[150.7,78.9],"size":[50,46],"world":[165.8,86.8],"world_size":[50,46],"attach_pic":[178.0,118.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[150.7,78.9],"size":[50,46],"world":[165.8,86.8],"world_size":[50,46],"attach_pic":[178.0,118.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[150.7,78.9],"size":[50,46],"world":[165.8,86.8],"world_size":[50,46],"attach_pic":[178.0,118.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[150.7,78.9],"size":[50,46],"world":[165.8,86.8],"world_size":[50,46],"attach_pic":[178.0,118.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[150.7,78.9],"size":[50,46],"world":[165.8,86.8],"world_size":[50,46],"attach_pic":[178.0,118.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[150.7,78.9],"size":[50,46],"world":[165.8,86.8],"world_size":[50,46],"attach_pic":[178.0,118.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[150.7,78.9],"size":[50,46],"world":[165.8,86.8],"world_size":[50,46],"attach_pic":[178.0,118.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[150.7,78.9],"size":[50,46],"world":[165.8,86.8],"world_size":[50,46],"attach_pic":[178.0,118.0],"attach_sprite":[30.0,43.0]}},"lootFrom":"dl_stacks"},{"id":"dl_office","key":"office","go":"lib","n":"Library \\u00b7 Librarian\\u2019s Office","s":0.9,"face":"right","dir":2,"kit":[855.9,585.0],"stand":[826.9,619.5],"normal":{"gauze":1,"tape":1},"attach_pic":[951.0,650.0],"states":{"ajar":{"img":"wkitcab_dl_office_ajar","pic":[917.7,600.0],"size":[33,52],"world":[825.9,540.0],"world_size":[33,52],"attach_pic":[951.0,650.0],"attach_sprite":[30,45]},"open_items":{"img":"wkitcab_dl_office_open_items","pic":[912.1,600.0],"size":[38,52],"world":[820.9,540.0],"world_size":[38,52],"attach_pic":[951.0,650.0],"attach_sprite":[35,45]},"open_empty":{"img":"wkitcab_dl_office_open_empty","pic":[912.1,600.0],"size":[38,52],"world":[820.9,540.0],"world_size":[38,52],"attach_pic":[951.0,650.0],"attach_sprite":[35,45]}}},{"id":"dl_peri","key":"peri","go":"lib","n":"Library \\u00b7 Periodicals","s":1.0,"face":"right","dir":2,"kit":[947.0,260.0],"stand":[918.0,294.5],"normal":{"gauze":1,"tape":1},"attach_pic":[947.0,260.0],"states":{"ajar":{"img":"wkitcab_dl_peri_ajar","pic":[917.0,215.0],"size":[33,52],"world":[917.0,215.0],"world_size":[33,52],"attach_pic":[947.0,260.0],"attach_sprite":[30,45]},"open_items":{"img":"wkitcab_dl_peri_open_items","pic":[912.0,215.0],"size":[38,52],"world":[912.0,215.0],"world_size":[38,52],"attach_pic":[947.0,260.0],"attach_sprite":[35,45]},"open_empty":{"img":"wkitcab_dl_peri_open_empty","pic":[912.0,215.0],"size":[38,52],"world":[912.0,215.0],"world_size":[38,52],"attach_pic":[947.0,260.0],"attach_sprite":[35,45]}}},{"id":"gy_arena","key":"arena","go":"gym","n":"Gym \\u00b7 Main Court","s":1.2,"face":"back","dir":3,"kit":[360.0,124.8],"stand":[360.0,184.8],"normal":{"gauze":1,"tape":1},"attach_pic":[300.0,104.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[275.0,68.2],"size":[50,46],"world":[330.0,81.8],"world_size":[50,46],"attach_pic":[300.0,104.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[275.0,68.2],"size":[50,46],"world":[330.0,81.8],"world_size":[50,46],"attach_pic":[300.0,104.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[275.0,68.2],"size":[50,46],"world":[330.0,81.8],"world_size":[50,46],"attach_pic":[300.0,104.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[275.0,68.2],"size":[50,46],"world":[330.0,81.8],"world_size":[50,46],"attach_pic":[300.0,104.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[275.0,68.2],"size":[50,46],"world":[330.0,81.8],"world_size":[50,46],"attach_pic":[300.0,104.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[275.0,68.2],"size":[50,46],"world":[330.0,81.8],"world_size":[50,46],"attach_pic":[300.0,104.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[275.0,68.2],"size":[50,46],"world":[330.0,81.8],"world_size":[50,46],"attach_pic":[300.0,104.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[275.0,68.2],"size":[50,46],"world":[330.0,81.8],"world_size":[50,46],"attach_pic":[300.0,104.0],"attach_sprite":[30.0,43.0]}}},{"id":"gy_concourse","key":"concourse","go":"gym","n":"Gym \\u00b7 Bleacher Concourse","s":1.15,"face":"back","dir":3,"kit":[575.0,119.6],"stand":[575.0,179.6],"normal":{"gauze":1,"tape":1},"attach_pic":[500.0,104.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[473.9,66.6],"size":[50,46],"world":[545.0,76.6],"world_size":[50,46],"attach_pic":[500.0,104.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[473.9,66.6],"size":[50,46],"world":[545.0,76.6],"world_size":[50,46],"attach_pic":[500.0,104.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[473.9,66.6],"size":[50,46],"world":[545.0,76.6],"world_size":[50,46],"attach_pic":[500.0,104.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[473.9,66.6],"size":[50,46],"world":[545.0,76.6],"world_size":[50,46],"attach_pic":[500.0,104.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[473.9,66.6],"size":[50,46],"world":[545.0,76.6],"world_size":[50,46],"attach_pic":[500.0,104.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[473.9,66.6],"size":[50,46],"world":[545.0,76.6],"world_size":[50,46],"attach_pic":[500.0,104.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[473.9,66.6],"size":[50,46],"world":[545.0,76.6],"world_size":[50,46],"attach_pic":[500.0,104.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[473.9,66.6],"size":[50,46],"world":[545.0,76.6],"world_size":[50,46],"attach_pic":[500.0,104.0],"attach_sprite":[30.0,43.0]}}},{"id":"gy_foyer","key":"foyer","go":"gym","n":"Gym \\u00b7 Foyer","s":1.0,"face":"back","dir":3,"kit":[200.0,134.0],"stand":[200.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[200.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"gy_lockers","key":"lockers","go":"gym","n":"Gym \\u00b7 Athlete Lockers","s":1.0,"face":"left","dir":1,"kit":[95.0,501.0],"stand":[123.0,535.5],"normal":{"gauze":1,"tape":1},"attach_pic":[95.0,501.0],"states":{"ajar":{"img":"wkitcab_gy_lockers_ajar","pic":[92.0,456.0],"size":[33,52],"world":[92.0,456.0],"world_size":[33,52],"attach_pic":[95.0,501.0],"attach_sprite":[3,45]},"open_items":{"img":"wkitcab_gy_lockers_open_items","pic":[92.0,456.0],"size":[38,52],"world":[92.0,456.0],"world_size":[38,52],"attach_pic":[95.0,501.0],"attach_sprite":[3,45]},"open_empty":{"img":"wkitcab_gy_lockers_open_empty","pic":[92.0,456.0],"size":[38,52],"world":[92.0,456.0],"world_size":[38,52],"attach_pic":[95.0,501.0],"attach_sprite":[3,45]}}},{"id":"gy_side","key":"side","go":"gym","n":"Gym \\u00b7 Side Court","s":1.0,"face":"back","dir":3,"kit":[200.0,134.0],"stand":[200.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[200.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"gy_trophy","key":"trophy","go":"gym","n":"Gym \\u00b7 Trophy Hall","s":1.0,"face":"back","dir":3,"kit":[130.0,134.0],"stand":[130.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[130.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[100.0,91.0],"size":[50,46],"world":[100.0,91.0],"world_size":[50,46],"attach_pic":[130.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[100.0,91.0],"size":[50,46],"world":[100.0,91.0],"world_size":[50,46],"attach_pic":[130.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[100.0,91.0],"size":[50,46],"world":[100.0,91.0],"world_size":[50,46],"attach_pic":[130.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[100.0,91.0],"size":[50,46],"world":[100.0,91.0],"world_size":[50,46],"attach_pic":[130.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[100.0,91.0],"size":[50,46],"world":[100.0,91.0],"world_size":[50,46],"attach_pic":[130.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[100.0,91.0],"size":[50,46],"world":[100.0,91.0],"world_size":[50,46],"attach_pic":[130.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[100.0,91.0],"size":[50,46],"world":[100.0,91.0],"world_size":[50,46],"attach_pic":[130.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[100.0,91.0],"size":[50,46],"world":[100.0,91.0],"world_size":[50,46],"attach_pic":[130.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"gy_weight","key":"weight","go":"gym","n":"Gym \\u00b7 Weight Room","s":1.0,"face":"left","dir":1,"kit":[95.0,471.0],"stand":[123.0,505.5],"normal":{"gauze":1,"tape":1},"attach_pic":[95.0,471.0],"states":{"ajar":{"img":"wkitcab_gy_weight_ajar","pic":[92.0,426.0],"size":[33,52],"world":[92.0,426.0],"world_size":[33,52],"attach_pic":[95.0,471.0],"attach_sprite":[3,45]},"open_items":{"img":"wkitcab_gy_weight_open_items","pic":[92.0,426.0],"size":[38,52],"world":[92.0,426.0],"world_size":[38,52],"attach_pic":[95.0,471.0],"attach_sprite":[3,45]},"open_empty":{"img":"wkitcab_gy_weight_open_empty","pic":[92.0,426.0],"size":[38,52],"world":[92.0,426.0],"world_size":[38,52],"attach_pic":[95.0,471.0],"attach_sprite":[3,45]}}},{"id":"sf_bay","key":"bay","go":"fld","n":"Storehouse \\u00b7 Equipment Bay","s":1.0,"face":"back","dir":3,"kit":[200.0,134.0],"stand":[200.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[200.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"sf_lockers","key":"lockers","go":"fld","n":"Storehouse \\u00b7 Locker Corridor","s":1.0,"face":"back","dir":3,"kit":[780.0,140.0],"stand":[780.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[780.0,140.0],"states":{"crack":{"img":"wkitcab_sflk_crack","pic":[714.0,43.0],"size":[110,101],"world":[714.0,43.0],"world_size":[110,101],"attach_pic":[780.0,140.0],"attach_sprite":[66.0,94.60000000000001]},"swing1":{"img":"wkitcab_sflk_swing1","pic":[714.0,43.0],"size":[110,101],"world":[714.0,43.0],"world_size":[110,101],"attach_pic":[780.0,140.0],"attach_sprite":[66.0,94.60000000000001]},"swing2":{"img":"wkitcab_sflk_swing2","pic":[714.0,43.0],"size":[110,101],"world":[714.0,43.0],"world_size":[110,101],"attach_pic":[780.0,140.0],"attach_sprite":[66.0,94.60000000000001]},"swing3":{"img":"wkitcab_sflk_swing3","pic":[714.0,43.0],"size":[110,101],"world":[714.0,43.0],"world_size":[110,101],"attach_pic":[780.0,140.0],"attach_sprite":[66.0,94.60000000000001]},"open_items":{"img":"wkitcab_sflk_open_items","pic":[714.0,43.0],"size":[110,101],"world":[714.0,43.0],"world_size":[110,101],"attach_pic":[780.0,140.0],"attach_sprite":[66.0,94.60000000000001]},"open_empty":{"img":"wkitcab_sflk_open_empty","pic":[714.0,43.0],"size":[110,101],"world":[714.0,43.0],"world_size":[110,101],"attach_pic":[780.0,140.0],"attach_sprite":[66.0,94.60000000000001]},"close1":{"img":"wkitcab_sflk_close1","pic":[714.0,43.0],"size":[110,101],"world":[714.0,43.0],"world_size":[110,101],"attach_pic":[780.0,140.0],"attach_sprite":[66.0,94.60000000000001]},"close2":{"img":"wkitcab_sflk_close2","pic":[714.0,43.0],"size":[110,101],"world":[714.0,43.0],"world_size":[110,101],"attach_pic":[780.0,140.0],"attach_sprite":[66.0,94.60000000000001]}}},{"id":"sf_track","key":"track","go":"fld","n":"Storehouse \\u00b7 Outdoor Track","s":1.2,"face":"right","dir":2,"kit":[1462.8,400.8],"stand":[1428.0,435.3],"normal":{"gauze":1,"tape":1},"attach_pic":[1219.0,334.0],"states":{"ajar":{"img":"wkitcab_sf_track_ajar","pic":[1194.0,296.5],"size":[33,52],"world":[1432.8,355.8],"world_size":[33,52],"attach_pic":[1219.0,334.0],"attach_sprite":[30,45]},"open_items":{"img":"wkitcab_sf_track_open_items","pic":[1189.8,296.5],"size":[38,52],"world":[1427.8,355.8],"world_size":[38,52],"attach_pic":[1219.0,334.0],"attach_sprite":[35,45]},"open_empty":{"img":"wkitcab_sf_track_open_empty","pic":[1189.8,296.5],"size":[38,52],"world":[1427.8,355.8],"world_size":[38,52],"attach_pic":[1219.0,334.0],"attach_sprite":[35,45]}}},{"id":"cf_cooler","key":"cooler","go":"caf","n":"Cafeteria \\u00b7 Walk-in Cooler","s":1.0,"face":"back","dir":3,"kit":[230.0,134.0],"stand":[230.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[230.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"cf_dock","key":"dock","go":"caf","n":"Cafeteria \\u00b7 Loading Dock","s":1.0,"face":"back","dir":3,"kit":[950.0,134.0],"stand":[950.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[950.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"cf_dish","key":"dish","go":"caf","n":"Cafeteria \\u00b7 Dish Room","s":1.0,"face":"back","dir":3,"kit":[950.0,134.0],"stand":[950.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[950.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"cf_bakery","key":"bakery","go":"caf","n":"Cafeteria \\u00b7 Bakery","s":1.0,"face":"back","dir":3,"kit":[950.0,134.0],"stand":[950.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[950.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[920.0,91.0],"size":[50,46],"world":[920.0,91.0],"world_size":[50,46],"attach_pic":[950.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"sf_cage","key":"cage","go":"fld","n":"Storehouse \\u00b7 Equipment Cage","s":1.0,"face":"back","dir":3,"kit":[230.0,134.0],"stand":[230.0,182.0],"normal":{"gauze":1,"tape":1},"attach_pic":[230.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[200.0,91.0],"size":[50,46],"world":[200.0,91.0],"world_size":[50,46],"attach_pic":[230.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"sf_showers","key":"showers","go":"fld","n":"Storehouse \\u00b7 Showers","s":1.0,"face":"back","dir":3,"kit":[960.0,134.0],"stand":[960.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[960.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"sf_trainer","key":"trainer","go":"fld","n":"Storehouse \\u00b7 Trainer\\u2019s Room","s":1.0,"face":"back","dir":3,"kit":[960.0,134.0],"stand":[835.0,200.0],"normal":{"gauze":1,"tape":1},"attach_pic":[960.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[930.0,91.0],"size":[50,46],"world":[930.0,91.0],"world_size":[50,46],"attach_pic":[960.0,134.0],"attach_sprite":[30.0,43.0]}}},{"id":"sf_booth","key":"booth","go":"fld","n":"Storehouse \\u00b7 Timing Booth","s":1.0,"face":"back","dir":3,"kit":[200.0,134.0],"stand":[200.0,194.0],"normal":{"gauze":1,"tape":1},"attach_pic":[200.0,134.0],"states":{"crack":{"img":"wkitcab_back_crack","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing1":{"img":"wkitcab_back_swing1","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing2":{"img":"wkitcab_back_swing2","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"swing3":{"img":"wkitcab_back_swing3","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_items":{"img":"wkitcab_back_open_items","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"open_empty":{"img":"wkitcab_back_open_empty","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close1":{"img":"wkitcab_back_close1","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]},"close2":{"img":"wkitcab_back_close2","pic":[170.0,91.0],"size":[50,46],"world":[170.0,91.0],"world_size":[50,46],"attach_pic":[200.0,134.0],"attach_sprite":[30.0,43.0]}}}],"safe":{"dl_safeA":{"kitId":"kitA","go":"lib","key":"safeA","face":"back","dir":3,"stand":[680,285],"r":[634,111,724,258],"s":0.85,"cab_world":[633,110,725,258]},"dl_safeB":{"kitId":"kitB","go":"lib","key":"safeB","face":"back","dir":3,"stand":[608,293],"r":[578,157,646,223],"s":0.85,"cab_world":[577,161,647,218]},"am_kiln":{"kitId":"kitK","go":"art","key":"kiln","face":"back","dir":3,"stand":[680,285],"r":[634,128,724,255],"s":0.85,"cab_world":[633,127,725,256]},"cf_staff":{"kitId":"kitC","go":"caf","key":"staff","face":"back","dir":3,"stand":[800,335],"r":[746,150,852,300],"s":1.0,"cab_world":[745,149,853,301]},"sf_coach":{"kitId":"kitF","go":"fld","key":"coach","face":"back","dir":3,"stand":[800,335],"r":[746,150,852,300],"s":1.0,"cab_world":[745,149,853,301]},"gy_annex":{"kitId":"kitG","go":"gym","key":"annex","face":"back","dir":3,"stand":[800,335],"r":[746,150,852,300],"s":1.0,"cab_world":[745,149,853,301]}},"cabinets":{"dl_safeA":{"id":"dl_safeA","style":"single","s":0.85,"cab":[745,130,853,304],"stand_pic":[800,335],"stand":[680,285],"hinge":"right","states":{"ajar":{"file":"dl_safeA_ajar.png","pic":[746,148],"size":[109,158],"world":[634,126],"world_size":[93,134]},"open_items":{"file":"dl_safeA_open_items.png","pic":[746,148],"size":[194,159],"world":[634,126],"world_size":[165,135]},"open_empty":{"file":"dl_safeA_open_empty.png","pic":[746,148],"size":[194,159],"world":[634,126],"world_size":[165,135]}},"cab_world":[633,110,725,258]},"dl_safeB":{"id":"dl_safeB","style":"single","s":0.85,"cab":[679,189,761,257],"stand_pic":[715,345],"stand":[608,293],"hinge":"left","states":{"ajar":{"file":"dl_safeB_ajar.png","pic":[680,205],"size":[81,54],"world":[578,174],"world_size":[69,46]},"open_items":{"file":"dl_safeB_open_items.png","pic":[614,205],"size":[147,55],"world":[522,174],"world_size":[125,47]},"open_empty":{"file":"dl_safeB_open_empty.png","pic":[614,205],"size":[147,55],"world":[522,174],"world_size":[125,47]}},"cab_world":[577,161,647,218]},"am_kiln":{"id":"am_kiln","style":"single","s":0.85,"cab":[745,149,853,301],"stand_pic":[800,335],"stand":[680,285],"hinge":"right","states":{"ajar":{"file":"am_kiln_ajar.png","pic":[746,179],"size":[109,124],"world":[634,152],"world_size":[93,105]},"open_items":{"file":"am_kiln_open_items.png","pic":[746,179],"size":[194,125],"world":[634,152],"world_size":[165,106]},"open_empty":{"file":"am_kiln_open_empty.png","pic":[746,179],"size":[194,125],"world":[634,152],"world_size":[165,106]}},"cab_world":[633,127,725,256]},"cf_staff":{"id":"cf_staff","style":"single","s":1.0,"cab":[745,149,853,301],"stand_pic":[800,335],"stand":[800,335],"hinge":"right","states":{"ajar":{"file":"cf_staff_ajar.png","pic":[746,179],"size":[109,124],"world":[746,179],"world_size":[109,124]},"open_items":{"file":"cf_staff_open_items.png","pic":[746,179],"size":[194,125],"world":[746,179],"world_size":[194,125]},"open_empty":{"file":"cf_staff_open_empty.png","pic":[746,179],"size":[194,125],"world":[746,179],"world_size":[194,125]}},"cab_world":[745,149,853,301]},"sf_coach":{"id":"sf_coach","style":"single","s":1.0,"cab":[745,149,853,301],"stand_pic":[800,335],"stand":[800,335],"hinge":"right","states":{"ajar":{"file":"sf_coach_ajar.png","pic":[746,179],"size":[109,124],"world":[746,179],"world_size":[109,124]},"open_items":{"file":"sf_coach_open_items.png","pic":[746,179],"size":[194,125],"world":[746,179],"world_size":[194,125]},"open_empty":{"file":"sf_coach_open_empty.png","pic":[746,179],"size":[194,125],"world":[746,179],"world_size":[194,125]}},"cab_world":[745,149,853,301]},"gy_annex":{"id":"gy_annex","style":"single","s":1.0,"cab":[745,149,853,301],"stand_pic":[800,335],"stand":[800,335],"hinge":"right","states":{"ajar":{"file":"gy_annex_ajar.png","pic":[746,179],"size":[109,124],"world":[746,179],"world_size":[109,124]},"open_items":{"file":"gy_annex_open_items.png","pic":[746,179],"size":[194,125],"world":[746,179],"world_size":[194,125]},"open_empty":{"file":"gy_annex_open_empty.png","pic":[746,179],"size":[194,125],"world":[746,179],"world_size":[194,125]}},"cab_world":[745,149,853,301]},"int_room":{"id":"room","style":"nurse","s":0.62,"cab":[35,0,249,207],"stand_pic":[150,232],"stand":[93,144],"hinge":"split","states":{"ajar":{"file":"int_room_ajar.png","pic":[41,131],"size":[204,72],"world":[25,81],"world_size":[126,45]},"open_items":{"file":"int_room_open_items.png","pic":[2,131],"size":[309,73],"world":[1,81],"world_size":[192,45]},"open_empty":{"file":"int_room_open_empty.png","pic":[2,131],"size":[309,73],"world":[1,81],"world_size":[192,45]}},"cab_world":[22,0,154,128]}},"former":{"dl_office":[{"id":"desk","kind":"gauze"},{"id":"file","kind":"tape"},{"id":"side","kind":"tape"}],"dl_hall":[{"id":"counter","kind":"gauze"},{"id":"east","kind":"tape"},{"id":"low","kind":"gauze"}],"dl_foyer":[{"id":"cart","kind":"tape"},{"id":"disp","kind":"gauze"},{"id":"lost","kind":"gauze"}],"dl_peri":[{"id":"mag","kind":"gauze"},{"id":"rack","kind":"tape"},{"id":"crate","kind":"gauze"}],"dl_av":[{"id":"shelf","kind":"tape"},{"id":"cart","kind":"gauze"},{"id":"cab","kind":"tape"}],"dl_stacks":[{"id":"return","kind":"gauze"},{"id":"aisle","kind":"tape"},{"id":"lowsh","kind":"gauze"}],"dl_carrels":[{"id":"pouch","kind":"tape"},{"id":"mid","kind":"gauze"},{"id":"back","kind":"tape"}],"dl_copy":[{"id":"cup","kind":"gauze"},{"id":"cut","kind":"tape"},{"id":"paper","kind":"gauze"}],"dl_gallery":[{"id":"util","kind":"tape"},{"id":"east","kind":"gauze"},{"id":"far","kind":"tape"}],"dl_ante":[{"id":"north","kind":"gauze"},{"id":"mid","kind":"tape"},{"id":"south","kind":"gauze"}],"dl_archive":[{"id":"west","kind":"tape"},{"id":"mid","kind":"gauze"},{"id":"east","kind":"tape"}],"am_clay":[{"id":"tin","kind":"gauze"},{"id":"tools","kind":"tape"}],"am_lobby":[{"id":"desk","kind":"gauze"},{"id":"sup","kind":"tape"}],"am_hall":[{"id":"repair","kind":"tape"},{"id":"piano","kind":"gauze"}],"am_band":[{"id":"pouch","kind":"gauze"},{"id":"cab","kind":"tape"}],"am_print":[{"id":"draw","kind":"gauze"},{"id":"sink","kind":"tape"}],"am_stage":[{"id":"hook","kind":"tape"},{"id":"prop","kind":"gauze"}],"cf_kitchen":[{"id":"wall","kind":"gauze"},{"id":"prep","kind":"tape"},{"id":"dry","kind":"gauze"},{"id":"sink","kind":"tape"}],"cf_line":[{"id":"under","kind":"tape"},{"id":"reg","kind":"gauze"},{"id":"nap","kind":"tape"},{"id":"tray","kind":"gauze"}],"cf_dining":[{"id":"cond","kind":"gauze"},{"id":"util","kind":"tape"},{"id":"teach","kind":"gauze"},{"id":"cart","kind":"tape"}],"sf_coach":[{"id":"table","kind":"tape"}],"sf_bay":[{"id":"lock","kind":"gauze"},{"id":"bag","kind":"tape"},{"id":"hook","kind":"gauze"},{"id":"bench","kind":"tape"}],"sf_lockers":[{"id":"left","kind":"gauze"},{"id":"bench","kind":"tape"},{"id":"right","kind":"gauze"},{"id":"far","kind":"tape"}],"sf_track":[{"id":"lane","kind":"tape"},{"id":"bag","kind":"gauze"},{"id":"crate","kind":"gauze"}],"gy_foyer":[{"id":"draw","kind":"gauze"},{"id":"lost","kind":"tape"}],"gy_concourse":[{"id":"hook","kind":"tape"},{"id":"stash","kind":"gauze"}],"gy_lockers":[{"id":"broke","kind":"gauze"},{"id":"bag","kind":"tape"}],"gy_weight":[{"id":"bench","kind":"gauze"},{"id":"bag","kind":"tape"}],"gy_side":[{"id":"cart","kind":"gauze"},{"id":"lock","kind":"tape"}],"gy_trophy":[{"id":"util","kind":"tape"}],"gy_arena":[{"id":"bench","kind":"gauze"}]},"note":"v6.5.34: smaller 28x38 world-px kits at the approved placements. Back-wall kits use door-swing v2 and Ryo's own raised-arm reach. Side-wall kits use the recentered stand. No kit in Silent Study, Archive, Compact Stacks Gallery, or West Stacks; their normal 1 gauze + 1 tape moved to Foyer, Copy Room, Study Carrels, and Reading Hall so Ch1 wall-kit totals stay 30 gauze and 30 tape. Scarce stocks floor(n/2)=13 of 26 kits (about 1 dressing per 2 rooms). Safe-room and nurse cabinets unchanged.","retired":["dl_ante","dl_archive","dl_gallery","dl_stacks"],"lootMoved":{"dl_ante":"dl_foyer","dl_archive":"dl_copy","dl_gallery":"dl_carrels","dl_stacks":"dl_hall"},"retiredRooms":{"dl_ante":{"id":"dl_ante","key":"ante","go":"lib","n":"Library \\u00b7 Silent Study Room","s":1.0,"stand":[180.0,561.0]},"dl_archive":{"id":"dl_archive","key":"archive","go":"lib","n":"Library \\u00b7 Archive","s":1.15,"stand":[870.5,319.9]},"dl_gallery":{"id":"dl_gallery","key":"gallery","go":"lib","n":"Library \\u00b7 Compact Stacks Gallery","s":1.2,"stand":[136.8,525.6]},"dl_stacks":{"id":"dl_stacks","key":"stacks","go":"lib","n":"Library \\u00b7 West Stacks","s":1.0,"stand":[726.0,286.0]}}};
root.WKIT_TABLE = WKIT_TABLE;
root.WKIT_TABLE = WKIT_TABLE;
root.WKIT_TABLE = WKIT_TABLE;
root.WKIT_TABLE = WKIT_TABLE;
IMG['wkit_closed'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACoAAAAvCAYAAACVDljoAAABgklEQVR4nO2ZMUvDQBiG34ROJYOIk0MxDqH0BxQHcWyFFLqKs/9D+pMcBO0oDiKiHaVDU4IEqSIZQuhmh5rjmrOtsV/Nl3rPdLkLycO9d8clZ+CLvd3KJ5gwDHwjXWcAU0nP7/+90RzsiqPImtwkAcDz+0rCZl4yWdGiFOxsbTeScgkAxuM4P5sfwrpHZUp5CyS8jV4XthemR7UoNVqUmsKIki1PnWpdlM+f76keKyATbdUcvAQjqscp/L/oqTg6PBZlq2xdW2ULAENRAPAu92eubXewwdF3qnW0as7Cey4OGkpdLwxXWg1+Ff06Z7eM7Q7EMGAdvTxWM/fovPjkuNt3XaW9nfVFKVjOetsdKHXsRG9urwBM19Mojprv4UcXYD5GZQojShZ9LwxFedWJ8x1kouvY2skUJnotSo0WpUaLUiPW0afHhzw9llKYHjWB5f8mOWAOA9+QP1E5cHpyhiiOmnKdOHTidHInSyb70ZnTMfkUggOJJJCaTHJD3nBy2Uwm56JowWwOiMAAAAAASUVORK5CYII=';
if (root.IMG) root.IMG['wkit_closed'] = IMG['wkit_closed'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkit_closed'] = IMG['wkit_closed'];
IMG['wkit_open'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEQAAAAvCAYAAABaIGwrAAADzUlEQVR4nO2aX0hTURzHv8YIChGVnDCuSyNmDbmU+GAypIf+SL1FxJCRI3wUH2LswYcg6CFCfBApMIkZQy4+SVCYFYWYgYjB0IESOq/XkVtNGWbSQ/Uw73V3u//U7dwz2Odlu+ece3+/ffc7v3N+2ynBHrU2+z9QQiTKl5hluwRIibHCL5nlQxZ1dockSj6/KCXhS2gTQ6TO7gAATE6N581Gq6stSxRL+sWX6cm8GTfKpZZW2bUgCHmxwzCMYvuxvFgrYApCEJ7nwfM8EVsWANjd3QEAbP/5S8SoEvPz8wCAi41NOO+4ILW3uzvx+MkDYn4URISQhDpB4rHvptqnThCzKQqSQVGQDCz6Q1J43F7VviAXyIEr+0xOjaPV1QYAGOGGiC25gAFBPG4vhLVFCGuLAIDkZjxrTGwjCuHnTu69MwFdQdKFiG1EkfjwaL9PSIDt6IO12gZrNeBkXTmPFtJoCiJGhxgVoeH78I2uy8cs38Pdhy9grbblz0uCHDmpBmd/ITR8Pxe+UIFmhPh7fACAsooqJDfjYDv6wDHKU0bE4/YW9LTRFIRlG8DU1ENYW0RZRVVKmOqnUv+5vdfYRhTCagRAKucwNfVHEkVcYcxAN6n6e3ySKEAqWgD5anP56h0AKTES6ws5cWzl9RnU3VzOybMOgq4gLNuAIBdA/7PnqmOCXAAetxeJ9QWwzbekqVaIGN6YsWyDZn+QCyD4arqg8wegIghjrTzUw5grrfqDVJg/9J25pVjLZKAYITfabpP2A93+btm1GQkVUBFk8OUgAPWCbmVpGp/n5H9daBV/mSjlGfEnREBe3JFGM6m+H+tXbK9ztGR9KHFZ1iK5GYeTdVG9edMUxGY/ixOl5bK239tbWeM8bi/CoSkAqU2aHrSKARxg2XX2DiDs68oSSCwAmZp6Q8+hfY9iSBBn74D0GvZ1ZfUnN+OKEZJZAQe4Md39jNkYjhAlxKniZF26Y/09PsNipCdU0v/LGBIk7OtSjY7YRhSf3o3K2oTVCJjTtdL1m48z1EeGiOEIEcXITKpilZuJsBqBp9N/oMigAU1Bovw3zZuDXAChkPqmm/YEqoSmIBMzyr92p3/QQvr2jaAoSOnxVInT0sQSdYYGqCzu0k8NjXBDRG0rRoiZxyLMRhLk69ysrCO92CKJ0hEqu91OzD6VU8ZMLMD+mQwxmQJAcyMdCVXtcFy+kM6Ckk5eWrS7O7G9s30dAEpPlr7Nlx3Fc6riG5pOMotiAMCPrcQESdsyhU6VV14jaVwP0mIAGUnVDAfUoMmXIkX2+Q+eSVuwuXPdcgAAAABJRU5ErkJggg==';
if (root.IMG) root.IMG['wkit_open'] = IMG['wkit_open'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkit_open'] = IMG['wkit_open'];
IMG['wkit_empty'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEQAAAAvCAYAAABaIGwrAAAB4klEQVR4nO2aMUvDQBTH/5HgIB2kiIOEYB0KLqLFQaV01KKrQ+ncuaOjs/gRipOD+AUEdSyii+iSycHKUURUxKGU4qAOtWnyvKpL3l3x/abeZfi//nK5Julz8MX0lP8BS7i7V46pbAfoymioG1M1fCPjZ0MpSZ4onXjHNhk9Mn4WAFA/O04so5AvfpPiRgcX5/XEwv/K8kohNm42m4nkeJ6nnR9JJG2IGQohSikopViyXADodNoAgNbbO0uojiAIAAALuUXMZufD+XKpgp3dbbY6hmKFcGKdkKfHB6P51gkxjQghiBCClUKid6cHh3us2VYKMYkIIYgQggghiBCClUIK+aKxbCuFAEDjaMZIrrVCTCFCCK5u0ptMc9eBgD1Rj6wQgnaFrBc3uetAdasaG2c2btlrAAYIqe3XuOsIXyEC3Yc7Uz+9cskQRAhBhBBECMFKIdENtVyqsGZbKcQkIoQgQggihKC9U02N/l9PVn5zk//LaFeIybYI04RCrq8uYweiD1uc6FqofN9ny7fykjGJC/R7MqKb6VJuzkxFhEHNcUkR9oJyb14/US5V0Gq31gAgNZY6SSpH26fa+2BTJ3NPBgA8v76ccmbHDE2Mp1c5w3+DWwZANlUTBQzCploEoc8n2414triB21IAAAAASUVORK5CYII=';
if (root.IMG) root.IMG['wkit_empty'] = IMG['wkit_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkit_empty'] = IMG['wkit_empty'];
IMG['wkitcab_dl_safeA_ajar'] = 'assets/img/c007693c6efe56f8.png';
if (root.IMG) root.IMG['wkitcab_dl_safeA_ajar'] = IMG['wkitcab_dl_safeA_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_safeA_ajar'] = IMG['wkitcab_dl_safeA_ajar'];
IMG['wkitcab_dl_safeB_ajar'] = 'assets/img/084c9a3b8b591223.png';
if (root.IMG) root.IMG['wkitcab_dl_safeB_ajar'] = IMG['wkitcab_dl_safeB_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_safeB_ajar'] = IMG['wkitcab_dl_safeB_ajar'];
IMG['wkitcab_am_kiln_ajar'] = 'assets/img/86688505969f2a31.png';
if (root.IMG) root.IMG['wkitcab_am_kiln_ajar'] = IMG['wkitcab_am_kiln_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_kiln_ajar'] = IMG['wkitcab_am_kiln_ajar'];
IMG['wkitcab_cf_staff_ajar'] = 'assets/img/775ff9eaeb1e28d2.png';
if (root.IMG) root.IMG['wkitcab_cf_staff_ajar'] = IMG['wkitcab_cf_staff_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_cf_staff_ajar'] = IMG['wkitcab_cf_staff_ajar'];
IMG['wkitcab_sf_coach_ajar'] = 'assets/img/41a78c8d1614ba8f.png';
if (root.IMG) root.IMG['wkitcab_sf_coach_ajar'] = IMG['wkitcab_sf_coach_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_coach_ajar'] = IMG['wkitcab_sf_coach_ajar'];
IMG['wkitcab_gy_annex_ajar'] = 'assets/img/b9f618a3b21e84c7.png';
if (root.IMG) root.IMG['wkitcab_gy_annex_ajar'] = IMG['wkitcab_gy_annex_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_annex_ajar'] = IMG['wkitcab_gy_annex_ajar'];
IMG['wkitcab_int_room_ajar'] = 'assets/img/60e319f31363b17c.png';
if (root.IMG) root.IMG['wkitcab_int_room_ajar'] = IMG['wkitcab_int_room_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_int_room_ajar'] = IMG['wkitcab_int_room_ajar'];
IMG['wkitcab_dl_safeA_open_items'] = 'assets/img/58d3df9f8e9ae055.png';
if (root.IMG) root.IMG['wkitcab_dl_safeA_open_items'] = IMG['wkitcab_dl_safeA_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_safeA_open_items'] = IMG['wkitcab_dl_safeA_open_items'];
IMG['wkitcab_dl_safeB_open_items'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJMAAAA3CAYAAAAIaHjtAAADYElEQVR4nO3dz0sUUQAH8O+sZtQh/IGWudKmqVCwCR2UsjBLKgqCDt6kw/4HFupRumSXPHQpYg/mBiZ0SIyisEIiMipI0DJCCn+v0YLgJVemw7LPWZsdt3w7b3b2+wFxZt8Tv8jXebO6PgEiIqfRjCc+b5muKohq32dmNQAYH/uQtV+D/3XIf0QDgFzVQZwoHF5SHSFjlJQUi2PTMj15+hjRaNS2QCpMTHxGR3tn0vG3o6M2pslM9XV1CeeiTA/77+hXrl4TA/PzC/alIldYvzLpf1+kSkv32JnFVpFIRHUE1xENejQ4rDKH46yuJi7z5d4yRUmcY3pm1nLcEz8YfvEy7WHI3USZ8jxW04g2JyrU09OtMge5gCiTR/utMge5wPripq0pjEFuwDslkoZlImlEmTRNs5pHtClemUgalomkYZlIGlEmXedrwmhreGUiaVgmkoZlImn4GnBFOjq7TB+/0W3+eCZgmRTo6OzCzPSkOF+OxP6AIbw4h8bmFgCZWSqWyWbxIn378gkAMNbbBq+3EEMjU6ityMer5wMAgJLde3HQ35BRpWKZMlCyJdKMnWVkmRxgaGQKofcrsZPeNgDA6fZ+07lmS+THd2/QeOaiOAcSl0y7sEwOcOFEBYDYMue/fHPT+fHCALHSePf5xLIZL1Ag0JqWrFZYJpsFAq3wlteIq8uB68NYjiyh8NScuE8yzjVjnJNMMNhne6FYJptVV1WKQpmJl8xbXoPqqsqEsWTPAncVFIvz8OIcgNgVauPHpxvLpEC8UBsFg334NTuuIJEcLFOG2Xi/ZHzf2NwiSsp7pixitgQFAq3w118Sx2bjVvdLgUCr7UubEcvkIMblz6wUyZZH47hKLFOKmppOOuLz2JXDTO+9kOU4y5SiUOi+6giOxzKlKLz0U3UE5YqKiizHWaYU1R72q46gXMpb6hBtFctE0rBMJA3LRNKwTCQNy0TSsEwkjeXPmbixPP2LpGVy84byADeVTwfTMp07e97uHI5zvOGY6giO4/P5LMf56xQTxv9URKkTew8ODtx28Z46GnR4MPn1B3pu3cV2TcdR/34UF+RjIbKCB89ecw9GCbLm2Zz217dKDnI1oHDnNhVxXClrygQAHj32BgAeTUN0bRU78nLUhiIiojT6A2gE4tODWBoIAAAAAElFTkSuQmCC';
if (root.IMG) root.IMG['wkitcab_dl_safeB_open_items'] = IMG['wkitcab_dl_safeB_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_safeB_open_items'] = IMG['wkitcab_dl_safeB_open_items'];
IMG['wkitcab_am_kiln_open_items'] = 'assets/img/a8538b32844b3845.png';
if (root.IMG) root.IMG['wkitcab_am_kiln_open_items'] = IMG['wkitcab_am_kiln_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_kiln_open_items'] = IMG['wkitcab_am_kiln_open_items'];
IMG['wkitcab_cf_staff_open_items'] = 'assets/img/a9b02f0b74a11ca8.png';
if (root.IMG) root.IMG['wkitcab_cf_staff_open_items'] = IMG['wkitcab_cf_staff_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_cf_staff_open_items'] = IMG['wkitcab_cf_staff_open_items'];
IMG['wkitcab_sf_coach_open_items'] = 'assets/img/128850ec2139dcff.png';
if (root.IMG) root.IMG['wkitcab_sf_coach_open_items'] = IMG['wkitcab_sf_coach_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_coach_open_items'] = IMG['wkitcab_sf_coach_open_items'];
IMG['wkitcab_gy_annex_open_items'] = 'assets/img/7cb09a4d1d7b3607.png';
if (root.IMG) root.IMG['wkitcab_gy_annex_open_items'] = IMG['wkitcab_gy_annex_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_annex_open_items'] = IMG['wkitcab_gy_annex_open_items'];
IMG['wkitcab_int_room_open_items'] = 'assets/img/69f519ca0f2e84b5.png';
if (root.IMG) root.IMG['wkitcab_int_room_open_items'] = IMG['wkitcab_int_room_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_int_room_open_items'] = IMG['wkitcab_int_room_open_items'];
IMG['wkitcab_dl_safeA_open_empty'] = 'assets/img/43a6e9c5f7278bca.png';
if (root.IMG) root.IMG['wkitcab_dl_safeA_open_empty'] = IMG['wkitcab_dl_safeA_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_safeA_open_empty'] = IMG['wkitcab_dl_safeA_open_empty'];
IMG['wkitcab_dl_safeB_open_empty'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAJMAAAA3CAYAAAAIaHjtAAACN0lEQVR4nO3dz0sUcRzG8ec7mlGnalESDbZzsAUejH4c8lT05xTVuVO3PXQpOhUblNAhIZLAunTIQ5cgo05FirIGe/LirkyHaFRcxyk/O59x9v0CwWX28CBvZ/3FVwkAiiZsfVAdH4u9hnj7vrgUJOnzp499+zH4X2dqE0GSBr2HFFGzueo94cAYGRlO3u8a0+vZV+p0OrkN8rCw8EW3b93Z9fqH+fkc1xxM5ycntz1OYnrx7GF84+bd5MLy8kp+q1AKm3emeOdNanT0ZJ5bctVqtbwnlE5S0MuZOc8dhdNub3+ZPzU+5rSkOH4uLqVej/6+M/f2Xc/HoNySmIaitKcBe0sSqtfvee5ACSQxRWHdcwdKYPPFLWw4zkAZ8JUSzBATzCQxhRDSngfsiTsTzBATzBATzCQxxTF/E4b94c4EM8QEM8QEM8QEM8QEM8QEM8QEM8QEM8QEM8QEM8QEM8QEM8QEM8QEM8QEM5zPlNHU1BXvCe4eP2mkXiemjBqNp94TCo+YMmqu/vKe4K5SqaReJ6aMzp2teU9wl/lIHWC/iAlmiAlmiAlmiAlmiAlmiAlmUn/OxMHy+Be7xlTmA+UlDpXvha4xXbt6Pe8dhXP50kXvCYVTrVZTr/PrlC62/qciZJecPTgz/aDEZ+oExYr09dsP1e8/0uEQ60LttIaPH9NKa03P37znDEYDffPdXNjxqTKgwSCdOHrIY04p9U1MkhTFf94kKQpBnY22jgwN+I4CAPTQbwGJW5klSGlYAAAAAElFTkSuQmCC';
if (root.IMG) root.IMG['wkitcab_dl_safeB_open_empty'] = IMG['wkitcab_dl_safeB_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_safeB_open_empty'] = IMG['wkitcab_dl_safeB_open_empty'];
IMG['wkitcab_am_kiln_open_empty'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAAB9CAYAAADwfbyRAAADvUlEQVR4nO3dz2qUVxiA8ed8M4pWUJtocGoEXXQREf8gabHaQJFSRPAK9CqUdOHajdB7aP1zCd6BIILSTaELl1onWC2EQhcm+U4XmnHOzOhENDkzc57fJnmjMa/MPJl8ceIBSZIAwvorf/7xOOZcRO83d+x0+PqrlrfPZ/TkeTt0z83u4cWLv7d2Gw01M7M/9wpFaPa+4cGDhzn20ABnznw78O03frnJ0aNzW7zN+Gs0m1z68cLAX+sLQeOh3V7KvcLYmT0023n93u2bEeDilcUAhjC2Wq0DuVcYK8M+cfSFsLK6msyHZg9+3o30Xk+f/ZV7hWJVuReQRoEhSBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBBiCBGzgVM3z53/Yij0E/PrbndwrFCPG9K4/NIS7t7xxNHnWwq5kHhrC0stXm7aMUtPT07lXKMa1qz8n89AQTp44vmnLKOU5y1unWa8ksxfLKtLC/CkW5k915qGPCNIk2hn/S2ZDUJG21avJbAgqUuiZvUaQ8BFBhYo9jwmGoCL1fmlkCCpSiOnsNYKEjwgqVWgkoyGoSCvVRz77VJpE/1Y7k9kQVKT7j35PZi+WVaTY2M7r+t03UQ1BRTr73Tznzn3Tmf3SSEU6uHcHdaw7syGoSA1e0+j652VDUJEidTIbgsrU8xwLQ1ChDEGi9/mnhqAihWgIEqHnBxIMQUXa9cX2ZDYEFalqeLEsEf0JNamfIUgYggQYggoVep5rZAgqVvfTjQxBwhAkwBAkwBAkwBAkwHOWR4rnLOfjOcsSnrM8UjxnOR/PWR4hnrOcjxfLEoYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgAYYgARv4T4A1mtrtpdwrTBRDGFOt1oHcK0yUvhAWvj+bYw8BR44c3tDvu351cXMXKVASwszM/lx7SFl1Qpg7djrkXEQf9uR5OwAsXv4pVqxABREI1FREpr7cS4hQUQ98/5qKUMFaHVleXqZZBfZNTVG9PX4+xDcvYxWpgSoOuTt0H1s/yAffPxBDg5ev/mFtLbJ7z25CqFn/GwFUQ/74T5d+AL9rNGbe3HE3/V5SHEMYN3VN1XerBdY/k0qSpE/xPx1fjL+WI1hlAAAAAElFTkSuQmCC';
if (root.IMG) root.IMG['wkitcab_am_kiln_open_empty'] = IMG['wkitcab_am_kiln_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_kiln_open_empty'] = IMG['wkitcab_am_kiln_open_empty'];
IMG['wkitcab_cf_staff_open_empty'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAAB9CAYAAADwfbyRAAADL0lEQVR4nO3dT4uUBQDH8c9Me8woNhcXFfISKKKCh5AokL0EFb2G3kDQJTp47BBdgl6BovsKehHSoVsQeF0XN1cK6qju08E/aP4ZJZ3Hcb6f0/PMP34w8x2YgWFIkgQm9w5+/+3XYcwhebKjx09P3j98sOfnBbqytT158HzlwZPr13fnuyYzra3tH3vCUlj57wWXL/8yxo48xpkzHzz28u9++N6xY0fnvGbxvbGy4otPPn3sdY+EkMVw7drO2BMWzqHDh+4f//jV5wN8/dPPEwphYa2vHxh7wkKZ9cbxSAg3b9166PzwoYMvdlGeaOvq9tgTltZ07AHJq6AQEoWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASPMO/am5snJ3HjuD8hUtjT1haM0PYvLg5jx3JqGaGsLN7Yx47gtXV1bEnLK2ZIZw6eWIeO6L/WR5TH5YThZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohASuzbrCxcXYeO4LzFy6NPWFpzQxh8+LmPHYko5oZws7ujXnsCFZXV8eesLRmhnDq5Il57Ai2rm6PPWFp9WE5UQgJCiFBISQohASFkKAQEhRCgkJIUAgJCiFBISQohASFkKAQEhRCgkJI8Ay/UMur6dq1nbEnvFYKYUGtrx8Ye8Jr5ZEQPv7owzF2BEeOvPdMtzv3zbcvd8gSeiiEtbX9Y+1IRnU/hKPHT0/GHJKnu7K1PYFzX342rExvGoa7VwwTU7etvvsm9kyHicnA8BzP5t5kYvfPf8D+t98ynQwYnn6n/2ty9/HvDZ0M9vam/vjrb8MweGffPlN7L3fDA/rWaMGsTKfcxjDYG+68YAcDwxR3XlTPE0HuKIQFs3fr5tgTkiR5jf0LkN5r0xIhaacAAAAASUVORK5CYII=';
if (root.IMG) root.IMG['wkitcab_cf_staff_open_empty'] = IMG['wkitcab_cf_staff_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_cf_staff_open_empty'] = IMG['wkitcab_cf_staff_open_empty'];
IMG['wkitcab_sf_coach_open_empty'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAAB9CAYAAADwfbyRAAADJ0lEQVR4nO3dQYuUBQDH4WemPZYUm4uLK+QpFFHBQ0gUyB46VNBX6AsEHYIgOnUJOgR9AhX1C/QhpEM3ITy7y5ouXjyq+3bITFMbBZ3XcX7Pad6ZgfnDzG/gHRhekiSByT83/rjy+zDmkDzdkWOnJu9vHOz9eYGubm1PHj5eefjgxo2b812TmdbW9o89YSms/PeOy5d/G2NHnuD06Q+eeP8PP/3o6NEjc16z+N5YWfHFJ58+8bHHQshi2Nm5PvaEhbNxaOPB7Z+/+nyAr3/5dUIhLKz19QNjT1gos744Hgvhzt27jxwf2jj4Yhflqa5tbY89YWlNxx6QvAoKIVEICQohQSEkKIQEhZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohwTNcVXNz88w8dgRnz10Ye8LSmhnCpfMX57EjGdXMEHZ2d+exI1hdXR17wtKaGcLJE8fnsSO6zvKYOllOFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBKzMesLm5pl57AjOnrsw9oSlNTOES+cvzmNHMqqZIezs7s5jR7C6ujr2hKU1M4STJ47PY0dwbWt77AlLq5PlRCEkKIQEhZCgEBIUQoJCSFAICQohQSEkKIQEhZCgEBIUQoJCSFAICQohwTP8Qy2vpp2d62NPeK0UwoJaXz8w9oTXymMhfPzRh2PsCA4ffu+Znvf9N9++3CFL6JEQ1tb2j7UjGdWDEI4cOzUZc0j+39Wt7Ql89+Vnw8r0DsP9B4aJqXtW330Te6bDxGRgeI53c28ycfPWbbD/7X2mk8G/L/CSTQbsYWpv4M9btw3D4J239pnam88GnSMsnJXplD327n9QpxgMDNP7H6rniyB/6+fTBXPv3p2xJyRJ8hr7C4QgZtsoWpfiAAAAAElFTkSuQmCC';
if (root.IMG) root.IMG['wkitcab_sf_coach_open_empty'] = IMG['wkitcab_sf_coach_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_coach_open_empty'] = IMG['wkitcab_sf_coach_open_empty'];
IMG['wkitcab_gy_annex_open_empty'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAAB9CAYAAADwfbyRAAADLklEQVR4nO3dT4vUdQDH8deMe4ukWlxaUshDB0VU8BASBbIHT/YkugdBnYJunQqCHoGKPoIehHToFnTo6Mpu/imo4+r8OviHNbVR0P05O+/XaX4zw/JZvvMemIVlSJIEJg9v/PbrL8OYQ/Jsx06cmXxw+N3O5yX6fXN7svt6ZffFzZu39nZN5lpbOzT2hKWw8t87rl37eYwdeYqzZz986v3ffve948eP7fGaxXdgZcWn588/9bEnQshi2NraGnvCwjl85Mij2z98fmGAL378aUIhLKz19fWxJyyUeW8cT4Swc/fuY9dHDr/3chflma5v3hh7wtKajj0geR0UQqIQEhRCgkJIUAgJCiFBISQohASFkKAQEhRCgkJIUAgJCiFBISQohASFkKAQEhRCgkJIUAgJCiFBISQohASFkKAQEhRCgkJIUAgJCiFBISQohASFkKAQEhRCguf4Vs2NjXN7sSO4eOnK2BOW1twQrl7ucLL/zQ1h+/advdgRrK6ujj1hac0N4fSpk3uxI/qe5TH1YTlRCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASFEKCQkhQCAkKIUEhJCiEBIWQoBASsDLvCRsb5/ZiR3Dx0pWxJyytuSFcvdzhZP+bG8L27Tt7sSNYXV0de8LSmhvC6VMn92JHcH3zxtgTllYflhOFkKAQEhRCgkJIUAgJCiFBISQohASFkKAQEhRCgkJIUAgJCiFBISQohATP8R9qeT1tbW2NPWFfKYQFtb6+PvaEfeWJED75+KMxdgRHj77/XM/7+qsvX+2QJfRYCGtrh8bakYzqUQjHTpyZjDkk/+/3ze0JfPPZhWHFjpnBgMkwNXXPO6tvYGY6TEwGhhc4zdlk4taf/4BDbx00nQwYXv4vsdvkwc9/OHQymM2m/vjrb8Mw8/abB03NXu2GXfqr0YI5YOruzj3Dg9fqMAyGYWCY4v6L6kUiyH2FsGBm93ZMJh1bkiSvxr+fh2/Lq17s3wAAAABJRU5ErkJggg==';
if (root.IMG) root.IMG['wkitcab_gy_annex_open_empty'] = IMG['wkitcab_gy_annex_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_annex_open_empty'] = IMG['wkitcab_gy_annex_open_empty'];
IMG['wkitcab_int_room_open_empty'] = 'assets/img/77bab4922b135a26.png';
if (root.IMG) root.IMG['wkitcab_int_room_open_empty'] = IMG['wkitcab_int_room_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_int_room_open_empty'] = IMG['wkitcab_int_room_open_empty'];
/* v6.5.34 smaller 28x38 wall kits */
IMG['wkitcab_back_close2'] = 'assets/img/8cf1966765538ad5.png';
if (root.IMG) root.IMG['wkitcab_back_close2'] = IMG['wkitcab_back_close2'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_close2'] = IMG['wkitcab_back_close2'];
IMG['wkitcab_back_close1'] = 'assets/img/416d016e1b64ad80.png';
if (root.IMG) root.IMG['wkitcab_back_close1'] = IMG['wkitcab_back_close1'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_close1'] = IMG['wkitcab_back_close1'];
IMG['wkitcab_back_swing3'] = 'assets/img/13d131234a8c0785.png';
if (root.IMG) root.IMG['wkitcab_back_swing3'] = IMG['wkitcab_back_swing3'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_swing3'] = IMG['wkitcab_back_swing3'];
IMG['wkitcab_back_swing2'] = 'assets/img/8cf1966765538ad5.png';
if (root.IMG) root.IMG['wkitcab_back_swing2'] = IMG['wkitcab_back_swing2'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_swing2'] = IMG['wkitcab_back_swing2'];
IMG['wkitcab_back_swing1'] = 'assets/img/d464a8d094efbc47.png';
if (root.IMG) root.IMG['wkitcab_back_swing1'] = IMG['wkitcab_back_swing1'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_swing1'] = IMG['wkitcab_back_swing1'];
IMG['wkitcab_back_crack'] = 'assets/img/6565540bc7e9d2eb.png';
if (root.IMG) root.IMG['wkitcab_back_crack'] = IMG['wkitcab_back_crack'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_crack'] = IMG['wkitcab_back_crack'];
IMG['wkitcab_back_ajar'] = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAuCAYAAABNhcu5AAADmklEQVR4nO2Yy24cRRSGv1PdPT323O04SCHxAgXBjBLiKFmQsGYDG8SLZInEyrwAYsdrIB4hLJBYQCASWViWWOBE8X0809fpqsPCl9gz4yBBT4yQf6k3Xd1VX1WdS9URzkp4s9I3PN7fa2IFllvLnX6/P7MB+/S5vbzM7xsbe0VReKurq7K6ipNjmF6vFyT7+98FQfCh73sOxMwCRMAlSWI2t3Z/HI7ST0+9RwC93ry+MNeS57e6N8ONF5sUhS3dYgTBOce9ex9w5epVXVm5/SgIwrXtnc3NE5AWrc7b7yyu1WtzCzduXNO7d3qSpCki5dCoKrXaPI9/+In3ul2++fZr4p1tsdYSxTH+yYeoIGJGRSErd7p8/tnH0j8Y4plydsg6R6fTZDgYsNNPyQ/2GUSRDXyfMKwYf/wHESFNM/r9IYPhEFMSiHMOYwxJmiEieJ6HgKeqOKdMgBzDeJ7BGFMaCIDnmaOtPhs+RISZeMY/0SXIuC5BxnUJclpiZHocAUCVQ38v68gw2ZeqYnyPvRcvp4AoeJ5PEIb42ajUEB8EVYzxgdHJexFDHsWTIGKEOIrY3d7lYFhurtGiII4ixAvHxjSTIKpKJaxQr8/jcKXmmnpjnrBaIcn1dAM4d36uEWMQOXzKkAhHfb7KNSKCNBtovfYaY52lFIxniOOE3x59Cbt7FwRyJCNCZaFDYe0FgQg466jOVbn71Rc8X1u/2ICmqhR7fTgYXHxkFc/ANPc9lqqePGXodX3pee5rjMEPAnw/KDWO+MFxf/YMRLXZmBJZEYrCkmU5WZaXGlmzZEQxsidXFBHBWUvzyuKUFREoihFZmpBnaakrkmUBRTECqZxpm7o1qkoYhjQaDRQpFaTRbBBWQ6LUTbRPtZHDu4bDuckf/g2Ic+5cg71w9z3WJci4/jMg5xqrteUbq7XnG+tU961WQ1qtOgilBrRWq85cNSTOUqy1OOecGAOqchZE1QW+r09+faYiQpKUX6j5+ckz3u92qTTbtK0zCFjrXpWurjWuLdba3p+3ujersy1dWe7fX+HBRw/o9d79pd1qV4PAb48X8773ff9h4Ps6k5KFAiIuTlKztb37dJgnnwD9paWl2vicO291Og/F6AJ4nM6SZcjDw2K1EgTiVyobpmKfrq+/3FKdrBjleZ7/EQbBAN+WXoW2RxPL0xFxEh1s9+McQA8P+WPQUKvValVmWw7XKIpSIKLsZf/f6C8flK9EtZ9XngAAAABJRU5ErkJggg==';
if (root.IMG) root.IMG['wkitcab_back_ajar'] = IMG['wkitcab_back_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_ajar'] = IMG['wkitcab_back_ajar'];
IMG['wkitcab_back_open_items'] = 'assets/img/b9df769f56bc035e.png';
if (root.IMG) root.IMG['wkitcab_back_open_items'] = IMG['wkitcab_back_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_open_items'] = IMG['wkitcab_back_open_items'];
IMG['wkitcab_back_open_empty'] = 'assets/img/f1c860f89f2f8827.png';
if (root.IMG) root.IMG['wkitcab_back_open_empty'] = IMG['wkitcab_back_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_back_open_empty'] = IMG['wkitcab_back_open_empty'];
IMG['wkitbg_am_band'] = 'assets/img/ab71e8a01eb666c9.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_am_band'] = IMG['wkitbg_am_band'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_am_band'] = IMG['wkitbg_am_band'];
IMG['wkitcab_am_band_ajar'] = 'assets/img/fb2a8c59e3df3537.png';
if (root.IMG) root.IMG['wkitcab_am_band_ajar'] = IMG['wkitcab_am_band_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_band_ajar'] = IMG['wkitcab_am_band_ajar'];
IMG['wkitcab_am_band_open_items'] = 'assets/img/d523d9facb11402d.png';
if (root.IMG) root.IMG['wkitcab_am_band_open_items'] = IMG['wkitcab_am_band_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_band_open_items'] = IMG['wkitcab_am_band_open_items'];
IMG['wkitcab_am_band_open_empty'] = 'assets/img/7333e59ed5dac02f.png';
if (root.IMG) root.IMG['wkitcab_am_band_open_empty'] = IMG['wkitcab_am_band_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_band_open_empty'] = IMG['wkitcab_am_band_open_empty'];
IMG['wkitbg_am_clay'] = 'assets/img/d86a551a3bddca13.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_am_clay'] = IMG['wkitbg_am_clay'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_am_clay'] = IMG['wkitbg_am_clay'];
IMG['wkitcab_am_clay_ajar'] = 'assets/img/88bc7c4123fa3179.png';
if (root.IMG) root.IMG['wkitcab_am_clay_ajar'] = IMG['wkitcab_am_clay_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_clay_ajar'] = IMG['wkitcab_am_clay_ajar'];
IMG['wkitcab_am_clay_open_items'] = 'assets/img/48f1cf79bc108d46.png';
if (root.IMG) root.IMG['wkitcab_am_clay_open_items'] = IMG['wkitcab_am_clay_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_clay_open_items'] = IMG['wkitcab_am_clay_open_items'];
IMG['wkitcab_am_clay_open_empty'] = 'assets/img/f11db8e353f857fe.png';
if (root.IMG) root.IMG['wkitcab_am_clay_open_empty'] = IMG['wkitcab_am_clay_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_clay_open_empty'] = IMG['wkitcab_am_clay_open_empty'];
IMG['wkitbg_am_hall'] = 'assets/img/317a98dcf764d543.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_am_hall'] = IMG['wkitbg_am_hall'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_am_hall'] = IMG['wkitbg_am_hall'];
IMG['wkitbg_am_lobby'] = 'assets/img/1ae051751a27dd6e.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_am_lobby'] = IMG['wkitbg_am_lobby'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_am_lobby'] = IMG['wkitbg_am_lobby'];
IMG['wkitbg_am_print'] = 'assets/img/c1ba986a3f004e71.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_am_print'] = IMG['wkitbg_am_print'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_am_print'] = IMG['wkitbg_am_print'];
IMG['wkitbg_am_stage'] = 'assets/img/7b3939c798040437.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_am_stage'] = IMG['wkitbg_am_stage'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_am_stage'] = IMG['wkitbg_am_stage'];
IMG['wkitcab_am_stage_ajar'] = 'assets/img/5aa28a7d721ecb58.png';
if (root.IMG) root.IMG['wkitcab_am_stage_ajar'] = IMG['wkitcab_am_stage_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_stage_ajar'] = IMG['wkitcab_am_stage_ajar'];
IMG['wkitcab_am_stage_open_items'] = 'assets/img/2bacef77e8e66e69.png';
if (root.IMG) root.IMG['wkitcab_am_stage_open_items'] = IMG['wkitcab_am_stage_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_stage_open_items'] = IMG['wkitcab_am_stage_open_items'];
IMG['wkitcab_am_stage_open_empty'] = 'assets/img/de4d5247c51eaa89.png';
if (root.IMG) root.IMG['wkitcab_am_stage_open_empty'] = IMG['wkitcab_am_stage_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_am_stage_open_empty'] = IMG['wkitcab_am_stage_open_empty'];
IMG['wkitbg_cf_dining'] = 'assets/img/0a2b851cd8e50ed6.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_cf_dining'] = IMG['wkitbg_cf_dining'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_cf_dining'] = IMG['wkitbg_cf_dining'];
IMG['wkitbg_cf_kitchen'] = 'assets/img/6253def0ecf72712.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_cf_kitchen'] = IMG['wkitbg_cf_kitchen'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_cf_kitchen'] = IMG['wkitbg_cf_kitchen'];
IMG['wkitbg_cf_line'] = 'assets/img/5f2c61f0ba7f8907.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_cf_line'] = IMG['wkitbg_cf_line'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_cf_line'] = IMG['wkitbg_cf_line'];
IMG['wkitbg_dl_av'] = 'assets/img/53e3ef88fe7b8b65.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_dl_av'] = IMG['wkitbg_dl_av'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_dl_av'] = IMG['wkitbg_dl_av'];
IMG['wkitcab_dl_av_ajar'] = 'assets/img/5cd921872c3d778e.png';
if (root.IMG) root.IMG['wkitcab_dl_av_ajar'] = IMG['wkitcab_dl_av_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_av_ajar'] = IMG['wkitcab_dl_av_ajar'];
IMG['wkitcab_dl_av_open_items'] = 'assets/img/5aba41fcc976ca44.png';
if (root.IMG) root.IMG['wkitcab_dl_av_open_items'] = IMG['wkitcab_dl_av_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_av_open_items'] = IMG['wkitcab_dl_av_open_items'];
IMG['wkitcab_dl_av_open_empty'] = 'assets/img/93c623a83b61e449.png';
if (root.IMG) root.IMG['wkitcab_dl_av_open_empty'] = IMG['wkitcab_dl_av_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_av_open_empty'] = IMG['wkitcab_dl_av_open_empty'];
IMG['wkitbg_dl_carrels'] = 'assets/img/d082739ad8a0c91e.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_dl_carrels'] = IMG['wkitbg_dl_carrels'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_dl_carrels'] = IMG['wkitbg_dl_carrels'];
IMG['wkitbg_dl_copy'] = 'assets/img/ed5707c62c227c8d.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_dl_copy'] = IMG['wkitbg_dl_copy'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_dl_copy'] = IMG['wkitbg_dl_copy'];
IMG['wkitbg_dl_foyer'] = 'assets/img/0a3165f011a34099.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_dl_foyer'] = IMG['wkitbg_dl_foyer'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_dl_foyer'] = IMG['wkitbg_dl_foyer'];
IMG['wkitbg_dl_hall'] = 'assets/img/18ab6d89281afe53.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_dl_hall'] = IMG['wkitbg_dl_hall'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_dl_hall'] = IMG['wkitbg_dl_hall'];
IMG['wkitbg_dl_office'] = 'assets/img/8fb7d174cb2da51f.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_dl_office'] = IMG['wkitbg_dl_office'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_dl_office'] = IMG['wkitbg_dl_office'];
IMG['wkitcab_dl_office_ajar'] = 'assets/img/74010ac9e8a2c0b5.png';
if (root.IMG) root.IMG['wkitcab_dl_office_ajar'] = IMG['wkitcab_dl_office_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_office_ajar'] = IMG['wkitcab_dl_office_ajar'];
IMG['wkitcab_dl_office_open_items'] = 'assets/img/c2a5f75ce060baee.png';
if (root.IMG) root.IMG['wkitcab_dl_office_open_items'] = IMG['wkitcab_dl_office_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_office_open_items'] = IMG['wkitcab_dl_office_open_items'];
IMG['wkitcab_dl_office_open_empty'] = 'assets/img/fd2d7cd1568f0e5d.png';
if (root.IMG) root.IMG['wkitcab_dl_office_open_empty'] = IMG['wkitcab_dl_office_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_office_open_empty'] = IMG['wkitcab_dl_office_open_empty'];
IMG['wkitbg_dl_peri'] = 'assets/img/3f96fcf0fb49e29c.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_dl_peri'] = IMG['wkitbg_dl_peri'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_dl_peri'] = IMG['wkitbg_dl_peri'];
IMG['wkitcab_dl_peri_ajar'] = 'assets/img/edf155133b1258ac.png';
if (root.IMG) root.IMG['wkitcab_dl_peri_ajar'] = IMG['wkitcab_dl_peri_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_peri_ajar'] = IMG['wkitcab_dl_peri_ajar'];
IMG['wkitcab_dl_peri_open_items'] = 'assets/img/1b8514f61dd756a0.png';
if (root.IMG) root.IMG['wkitcab_dl_peri_open_items'] = IMG['wkitcab_dl_peri_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_peri_open_items'] = IMG['wkitcab_dl_peri_open_items'];
IMG['wkitcab_dl_peri_open_empty'] = 'assets/img/4705d22318fe0673.png';
if (root.IMG) root.IMG['wkitcab_dl_peri_open_empty'] = IMG['wkitcab_dl_peri_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_dl_peri_open_empty'] = IMG['wkitcab_dl_peri_open_empty'];
IMG['wkitbg_gy_arena'] = 'assets/img/4b8e50909446a8a4.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_gy_arena'] = IMG['wkitbg_gy_arena'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_gy_arena'] = IMG['wkitbg_gy_arena'];
IMG['wkitbg_gy_concourse'] = 'assets/img/4e61bb0fd424c6d1.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_gy_concourse'] = IMG['wkitbg_gy_concourse'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_gy_concourse'] = IMG['wkitbg_gy_concourse'];
IMG['wkitbg_gy_foyer'] = 'assets/img/45afceeb0c73708e.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_gy_foyer'] = IMG['wkitbg_gy_foyer'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_gy_foyer'] = IMG['wkitbg_gy_foyer'];
IMG['wkitbg_gy_lockers'] = 'assets/img/9502d0897b324aac.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_gy_lockers'] = IMG['wkitbg_gy_lockers'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_gy_lockers'] = IMG['wkitbg_gy_lockers'];
IMG['wkitcab_gy_lockers_ajar'] = 'assets/img/50c199de2ed492ce.png';
if (root.IMG) root.IMG['wkitcab_gy_lockers_ajar'] = IMG['wkitcab_gy_lockers_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_lockers_ajar'] = IMG['wkitcab_gy_lockers_ajar'];
IMG['wkitcab_gy_lockers_open_items'] = 'assets/img/776db1894a341b89.png';
if (root.IMG) root.IMG['wkitcab_gy_lockers_open_items'] = IMG['wkitcab_gy_lockers_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_lockers_open_items'] = IMG['wkitcab_gy_lockers_open_items'];
IMG['wkitcab_gy_lockers_open_empty'] = 'assets/img/51df731fe0fca546.png';
if (root.IMG) root.IMG['wkitcab_gy_lockers_open_empty'] = IMG['wkitcab_gy_lockers_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_lockers_open_empty'] = IMG['wkitcab_gy_lockers_open_empty'];
IMG['wkitbg_gy_side'] = 'assets/img/3f1c6ee8a7270b1d.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_gy_side'] = IMG['wkitbg_gy_side'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_gy_side'] = IMG['wkitbg_gy_side'];
IMG['wkitbg_gy_trophy'] = 'assets/img/0b18913fd3d409b2.webp';
if (root.IMG) root.IMG['wkitbg_gy_trophy'] = IMG['wkitbg_gy_trophy'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_gy_trophy'] = IMG['wkitbg_gy_trophy'];
IMG['wkitbg_gy_weight'] = 'assets/img/90f2f3ca7ed26975.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_gy_weight'] = IMG['wkitbg_gy_weight'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_gy_weight'] = IMG['wkitbg_gy_weight'];
IMG['wkitcab_gy_weight_ajar'] = 'assets/img/c94e90c4a456b551.png';
if (root.IMG) root.IMG['wkitcab_gy_weight_ajar'] = IMG['wkitcab_gy_weight_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_weight_ajar'] = IMG['wkitcab_gy_weight_ajar'];
IMG['wkitcab_gy_weight_open_items'] = 'assets/img/604135ef81b75966.png';
if (root.IMG) root.IMG['wkitcab_gy_weight_open_items'] = IMG['wkitcab_gy_weight_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_weight_open_items'] = IMG['wkitcab_gy_weight_open_items'];
IMG['wkitcab_gy_weight_open_empty'] = 'assets/img/2742feec9250fe13.png';
if (root.IMG) root.IMG['wkitcab_gy_weight_open_empty'] = IMG['wkitcab_gy_weight_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_gy_weight_open_empty'] = IMG['wkitcab_gy_weight_open_empty'];
IMG['wkitbg_sf_bay'] = 'assets/img/de1b6d8feffc7459.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_sf_bay'] = IMG['wkitbg_sf_bay'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_sf_bay'] = IMG['wkitbg_sf_bay'];
IMG['wkitbg_sf_lockers'] = 'assets/img/7534bab261f52eb7.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_sf_lockers'] = IMG['wkitbg_sf_lockers'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_sf_lockers'] = IMG['wkitbg_sf_lockers'];
IMG['wkitcab_sflk_close2'] = 'assets/img/2b92c54ff090efab.png';
if (root.IMG) root.IMG['wkitcab_sflk_close2'] = IMG['wkitcab_sflk_close2'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sflk_close2'] = IMG['wkitcab_sflk_close2'];
IMG['wkitcab_sflk_close1'] = 'assets/img/648256b69aab2354.png';
if (root.IMG) root.IMG['wkitcab_sflk_close1'] = IMG['wkitcab_sflk_close1'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sflk_close1'] = IMG['wkitcab_sflk_close1'];
IMG['wkitcab_sflk_open_empty'] = 'assets/img/059f9fab41da22d7.png';
if (root.IMG) root.IMG['wkitcab_sflk_open_empty'] = IMG['wkitcab_sflk_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sflk_open_empty'] = IMG['wkitcab_sflk_open_empty'];
IMG['wkitcab_sflk_open_items'] = 'assets/img/a9760d224b501497.png';
if (root.IMG) root.IMG['wkitcab_sflk_open_items'] = IMG['wkitcab_sflk_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sflk_open_items'] = IMG['wkitcab_sflk_open_items'];
IMG['wkitcab_sflk_swing3'] = 'assets/img/43d1ca6d5edc6684.png';
if (root.IMG) root.IMG['wkitcab_sflk_swing3'] = IMG['wkitcab_sflk_swing3'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sflk_swing3'] = IMG['wkitcab_sflk_swing3'];
IMG['wkitcab_sflk_swing2'] = 'assets/img/2b92c54ff090efab.png';
if (root.IMG) root.IMG['wkitcab_sflk_swing2'] = IMG['wkitcab_sflk_swing2'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sflk_swing2'] = IMG['wkitcab_sflk_swing2'];
IMG['wkitcab_sflk_swing1'] = 'assets/img/92ff5ca9f3401a99.png';
if (root.IMG) root.IMG['wkitcab_sflk_swing1'] = IMG['wkitcab_sflk_swing1'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sflk_swing1'] = IMG['wkitcab_sflk_swing1'];
IMG['wkitcab_sflk_crack'] = 'assets/img/395610ef7597d94a.png';
if (root.IMG) root.IMG['wkitcab_sflk_crack'] = IMG['wkitcab_sflk_crack'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sflk_crack'] = IMG['wkitcab_sflk_crack'];
IMG['wkitcab_sf_lockers_ajar'] = 'assets/img/849aa1863e66dcad.png';
if (root.IMG) root.IMG['wkitcab_sf_lockers_ajar'] = IMG['wkitcab_sf_lockers_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_lockers_ajar'] = IMG['wkitcab_sf_lockers_ajar'];
IMG['wkitcab_sf_lockers_open_items'] = 'assets/img/6b7c2e08820d8ec3.png';
if (root.IMG) root.IMG['wkitcab_sf_lockers_open_items'] = IMG['wkitcab_sf_lockers_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_lockers_open_items'] = IMG['wkitcab_sf_lockers_open_items'];
IMG['wkitcab_sf_lockers_open_empty'] = 'assets/img/f771eb9f093250f4.png';
if (root.IMG) root.IMG['wkitcab_sf_lockers_open_empty'] = IMG['wkitcab_sf_lockers_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_lockers_open_empty'] = IMG['wkitcab_sf_lockers_open_empty'];
IMG['wkitbg_sf_track'] = 'assets/img/8b955bb3da216997.webp?v=firstaid1';
if (root.IMG) root.IMG['wkitbg_sf_track'] = IMG['wkitbg_sf_track'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitbg_sf_track'] = IMG['wkitbg_sf_track'];
IMG['wkitcab_sf_track_ajar'] = 'assets/img/cfd4893162b65d46.png';
if (root.IMG) root.IMG['wkitcab_sf_track_ajar'] = IMG['wkitcab_sf_track_ajar'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_track_ajar'] = IMG['wkitcab_sf_track_ajar'];
IMG['wkitcab_sf_track_open_items'] = 'assets/img/905f0060cc74671f.png';
if (root.IMG) root.IMG['wkitcab_sf_track_open_items'] = IMG['wkitcab_sf_track_open_items'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_track_open_items'] = IMG['wkitcab_sf_track_open_items'];
IMG['wkitcab_sf_track_open_empty'] = 'assets/img/4d9775a537b4dd9a.png';
if (root.IMG) root.IMG['wkitcab_sf_track_open_empty'] = IMG['wkitcab_sf_track_open_empty'];
if (root.ASSETS && root.ASSETS.img) root.ASSETS.img['wkitcab_sf_track_open_empty'] = IMG['wkitcab_sf_track_open_empty'];
if (!root.ASSETS) root.ASSETS = {};
if (!root.ASSETS.snd) root.ASSETS.snd = {};
root.ASSETS.snd['craft_wrap'] = 'data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/+6DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAABUAACzlABcXFxciIiIiIi4uLi4uOjo6OjpFRUVFUVFRUVFdXV1dXWhoaGhodHR0dICAgICAi4uLi4uXl5eXl6KioqKurq6urrq6urq6xcXFxcXR0dHR3d3d3d3o6Ojo6PT09PT0/////wAAAABMYXZjNjEuMTkAAAAAAAAAAAAAAAAkBh4AAAAAAAAs5fcNAuEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/+6DEAAAbEeUitMeADAbF6/sw8ABQAAXvjFKOc2eLNOxLEsS3gkDVjjVbYrGTO2A01HO8eahv7P52BWMkqfQ9npR48pm8e/o8eRNX3AV7PZgVisia/gJxDEMVkSGh5ODIdKdD0PZ8MCHoezx8QHjx4/3AVisZKZfvHlKQGBWTJ8nBkOmND0PZ7Kw01HHgMDymd4gPHjzWb3prL9Xq9nsnCdmmo9vFYyRIasVkTUN+/jwFez3xSnu/eRMv3+8U9NZvvEB5qmX7/bArGSGhigiZvvFPTV739KRH8feHisVkzGaB0Mmrv49/wAOn+ACHiGVpNIMTQTMOBJNEAJMhmscFZxK2rXoWfVULgIILhIjl7E1AdfMoCdmWQQyyCvE2cjUglGqUwNZCDzXarMg0kNMxEkKqhm2tnOh6zk4OdLrlVk/Up5HBuA8iR/c/IqbiI9UoQhqiYlfpX28S0RqVKHqtRwnp2oewIY/NhMKueJHy/e323amUighP5rvlQvn2uXcyrj0z9P96xSPd5LHb1cwQrzw5GNjPi7Ar3aJcYas+sUj/V/7338RWv4gSx4+XP0y53V77bdPPIrttbRbtyGfX/x6avm+9Z3Smv////mWd5DtBZIu47BErvUjqX////xobK8vDs/Tb1ij70/03LmGqmTJBAFHAg4sqJNtDy6m8njpRLgfKkMtlOsz/+6LEDQDeSgtcnPYAC9NA6yD2J5HPy6VQlShIPYjDoNY7lIthGLBICgGKwaiuVx0JhwREPCKfrDKQTGJ4OAN1gNE40mBWJiADYr8aJavLT6pJQ5N9EkioZ8XLnJivjTDqSIzwhmLxiYoRHIEaAj9a5F9z82LWHZYTtqX1LuHxwSn0M7RlJ9CVIER/y4yWFOD+XrlL9lj7EF15cH5adfNvgsJ/pj5bDj6lc+0X3Tlx5edtqV8eXEiBYwregPUyNK88dzA51iobXud3cStE9DqZIepFVl8ZI258f2oaJ7pWXEJFNCrFWMpNO3+At3zrhQCRDl9KJ1CjrYIp+GMrjzXhrqU/qE5MBmeOSfLgS4mzGvsyuWUmvUQSnOYdyrNNPM6XVp9pxRJckTMXE/U4Ypfm12vnCyFBY5Fayqt5MWj0iSTzQ6CUceIKJSTh/eXIx6xlkTVsZmYIaJlKakkJWIhPssdMjqh8sagDJDjGzxKk8HQqaItESxgUagKkAiBopoZeXEyISjhKGRKSyQIaa0kHoilZY4TvmaJCUxo+ujGTCVSIkZKobITD3KtDybJcoQoRso80QRUGRE4oX4pDRM0yKSURsFjUSiB7a1QK4QIXEES2VEMtJlWopGjKI+Llkmoo1JRkJSAQAAAAPwWWGjBCgqR9nWrhHyRBzj7AaHkZNHutn6iVwhp1Qto4//ugxBSA37YLVcexPMu3QWt49ichfRzHi2KxpX1pqZyFl3NNEkmVUx4Kk04zAfJ+JJcp8mCbNA0n/SLAwsMxnQFxZFo9lU4Q3z06LxcBASioXjImEVCLpmUjx8d2aOEMfzuE6quO4yItL56Prw9D4eBKcHcoXFRCeiKg8vzGk9SYHT4mNlN+hopVHEniglaMEFBdcUPECJZ6OI2uzpc+2yTMqhQkIdEA6MMChHCzTJwgLEjHQLW2WDwXgSIUTCY9BNsiWc4mSXFVMNCpNV72j8ppECJmjMmEW4wUJFIQBE0my0qoQpudTDVVQymZkAAtAmxFxbw3glJPgDDJtkyL6SoGkO8hBZiAFydsB9qJ6SNOHSnTyT6PZ1LhAznM5OKkViKVpFnurMG8PUMDYemMIkKEG74gYThKLBaheJZPuVzAvHBLIZPGs/iP6JFohJW3pHQlLCssKtFjR9/kO5q/1zy5fcIokLzBYdnqxGKC8IKC4smDTeEw3I4YeRkeo3SOFigpJ3mFDntAjPkJt6yJBA9rQ8gKuPnMJ5SkjeoulPECSZpAwci8wuhlOOTZ1s8PJY6ckkm52Qk6CEFCzSk2EZZEJKJkNKw3dmWgphpWFujBhQo8iI2x9ZcxAgAAAAAAGGWM7xNj1OI8VeiC6nEbjMLMfKpRLMJk3qg9zEZYLoHKXc/DbMxDo4rq//uixBkA364JWcexOoQ4QaqQ97G4fVCHGq3EFKUu0QuxcyheTII7SWmg/Oo5qk8/OifhiEoYAfL5DBMolsQLHZVZaJr5UDfRUsjHFIdvRFdAsXCkSWKyRChHpPwOLnTBODwQSUDzBsCA6RiBNDdAmqjLYbCDIKAWKkTxs8GBUrM51lxWMhINHUz4uhYnCZ44hLgQqyKDbA4VazmWDojNFxwmBvTysjTkyGBO4wWKJwIIrGwOLGkHpqzazg+YZIRVRFrJ6SA1A/qrCKAwZ7UFjJhplkkLTeujMJGBUuXIRNO+kpkAAno2BH1fs9ZjeDFFmJUtnGZa5VTgpS4kFE1gq0VRauaiLo4maZZFCRM5dylJnItnygUuq0MJCq3qqRJ7nScqWDmOlG0RO8l0J2Sw0np1IeFICj4GI5HzgyNKrB8EuM8KqAcDsHxkhDsOKFxmPR8cKVBbNVQ5DqVh6KKVWFIUnhZYKg9lYYDqqYLSGWjooFIqlItD/ZKagiaiKOq1BHksnq1BiH8rL168rGJqtv49XKg0vJjGDyqFJcNjY+NlrC48badN3yqv5xUUnoqjsgoCV45IBUKhkaiW62WV0ZAvZzzD1/rEI6WpC268+tbUKSZDrhNWwJHSmWQ6jYPds6hGhWWLQalknL17NH7qlYRCEQAAAAA9SKaiqJMAZkkHoJ2eCuJyqm4npv/7oMQOANruC1nHsNXMJ8HqUYexuFnCXlxaEW9gHo5m/KgqMyLOFMSI6MjBh47EuxkiWQ4shlMsXORxmomKVThcUwllCMl6qy5RppqQ9LSg5yFc4+hJWXPOT2w11iYK8BZK61yP2/NPicw4XieeWPnKKXYYzl+sSUslWA49UfHLjWPONOTIydYYgSsw3n60YgsiAtQAydxRIKXYMlchykkGOoKopOCvNU9krfsjZG3pGqSc1I5UkZdNAhW0GbITJOSMXuOxzpYeo9jMakjEUbLfOAkABjaF0lFioVuUupfLL7D4uAwyRuuh5lF2T5dh9F8L+kmQ3UuyDETZ8joOQc6uRhIopsmgsG8S4thylQOQxCCj4bWBsH2yKct6knHLLQdZ1p9dM52PC9KmJQfri0ShSFa0f7iTGOBKdPF5OuXEaMlCsuctHg5KUEShBDwRQ8Rk8DZJHxGPkLNox0HozH84dHmIurG/MjAlNDw0zpwZtQD4nOh9LK5x5CHpc0WycMzLVw6DhUfjhMi5cXKJiwnLetFlWPTCxKnMHxIdhOvXmEK/UWHI7qVZ06vXGZaOC8WFS1YrdNF9IzoxgabhSIL8X2rys+VXO1ByeJ9rcrQktLa8WL0MnLSev+qWGhAAZPo+EgNUmRIUYDDUKTLskyAoWrz6T5b3R0l2ixoB+sBiLa4gE5L4vq0hkf/7osQXgN6KDViHsT1EDsHq+PeyONjJ8X06m9zYk0gjTWDxfJR2qxhrtGDjPuG/OVGqJPnSxqYcUQuYRrCmryrth1VlKqpMmOn0NCXGqs7iQj2E5IS5QesycGS4XHzJOOjS6deWyUP30dO6Xcf4dlVLLzJ5g5sVkBJ6dSV1aITjpNWJpw3opVWLZifqGUJYewJljq0/99WgKzhXd9SfXoYVYeSWPmDBozOiqa3zEi3mY0Fs6YJk3mVpOWPn02URGgMCJdRQgSJEZ4hLJNxYgxpRdmCUkEWIGmijqYhQQEABtLsPULgiRwjfPQriDnyJAoTDOBC2Q6VajFGdxQluVJpL5LS6l6jrtSJAvzEsEfMI4OI3lwfo0zTeIonSrRppqBUxYUVsUicViyqMP0YqlDs89nnMaTkpWlZSJdVTtPm6UO1fdDKK1D4hyqSAuoI5F9auiWIZouMWzh8TlSWqopqwlUFlMnucjsXnnDouONlZYiE4k6kMYzc1Vr3LL+fgK1DUcjYyhMkpXhhMK6kH5ez5yqoQqxIRJI0J4V+Mm+ZQztEhlSGN55YdHR8jsY+eK4WT/TRDMFao9eSrTirJao2VT2yWJ1wcCUgckM/ZZyeRsMtoByfPnyVWjTGqhi2FUxIQAAAAAI6dUAQ8XcG0SASEnJiniW8uJ/GqYUNEp7CjDUi+MUhRJk+4PDb/+6DEFoDfrg1Vx7E+g8rB6rj2JyBIEcg/jiNBEoNHUX2RRHkwxI9FSiC3l1ZC8qo5YCjLqmDlgwNJ9WnSdqTZTITx8o9skdppXjsvDLRoeEE6xQ2uVmZo0dFxUYuHxVLBXVIbBiESk3LQzILSdSO14MKYP1EjL+cHSlYpRnsC15a2y64WkYFUAqgceSORCtYQilWBKwAIMSHCBOxcSNGlmgWbaIlgPlhyZg0iTGUSyyIRLCZZIxFsQirY3plt8UCfN0hWwgKTbSq1CeFFjfkqYIFBWCrsMrr6zVMD2JTLoyQgG+u9MshKBCAApgtRGBUD0G8PslQ8hAUyeZ7mCf6yW9XF4hqCChJmx4DWZzEu1lPIQiWVjLeNVSnOiG9XlwN8rEstIJZMSIXTxQZRiGkJ0bpTKhCOwbH5cPzO7Z+wuGspshBCpXltWaxIiCS2i4iKsJco4NqF04QHVRyhFq8A8xQIThzzLg0MkqGBkTIFonzQoSQMRFtWVFFSdFhyNCqXJUR1ESzndCUkk2PAy00Or7JuQnSEyyMUIoTZQzSE3kVaQ6GsEJg4suy61GGUZMoSMy9+MYHkiZlRNhYmSTZkgYXZJTOo1zKdFiOSrZ8bHnyRlJuKKIVstVMSAgAAAAAJKBSKkv4kpoDKQtAnCjUvFKg5jNUTMyKNINECAe5i3PprRqgLunU/mY7/+6LEGQDemg1Vx7DZw/rB6hD2J5iGFVsziW00FanirCWgSWHDy5eeoTgJl5snFUEiCuIpUPURsSyYMjolqjhKUj46XCULjEZk2EXCUBcuFwxEoQWSUekRDWQUWnJKKrRWjwvFA9dRr3roz4nLS09x7hiSjwpmNCkv1AVPXVsIKuJKvKvHyRhc0sXKn2E/sEw7IKEZLtUvciQoNEPVaTsTW57Fgkrbr2ErENfofMunUMrtGvdJkiwMimlAWuBCJ8oJQAIUigtMKIJi3MLmjhtDODHmWPXkjjbGYgABAHgLaQYuwrx+MwzRASDi7q2QljgooCGH4f6eMgjJxG4N1kYkMO0yR/oxaQZxro/ykguBYXJHMqHp83T2SEVKTJcgLnAPJWuTAX5UltgPh+0hBMYEk8BueH5UJUVT48auzq9Iy0gPNGaCGQ1GJmZNHkiSRjFk+UFx8ql1CsbPk1CODRyIa05dH6pUiQj26xIJJBLDrhWQYSjROqFZxNiFADQLPEQM2YmushJF20BDyy5sqMI29CEctMQEpeEzbU0yUlRkxcqHkDJMuHVGCy7KRGZxlMhRTISAivGidIeV58RkiiTljBKFiZtFrxEsXPEopnZCoYcThkmOvirMgkAAQhIkGjUUXptNEu6aOYuJPV2P0/zcPtRp5HnMOqOe/ZpG8mhzR1YiQctXqrjKIynE//ugxBoA3oYPTIexOQN+QWl49hq5kTK/aD4nDWHokj0Xh2EZCNzE9cSKi8cpkNQSzBBaOh2E8PVx0vfKRaKS2E3XCCmHYlJUypCA0wTVo9vHUfKAKmtBckMmdbiJIkunhzITgZEo+5nFg0j6AhPjxKkbmQNSCy8yEdESM4IiFWQ8NNvQ0qzKCMhES80BODSJC4yWNNOZQzOyaZjTKSeiosRUsQyMy1AB4o2JUsqQoSI0TVC6aYWIXkSNeZjGbIGERNK3OBJGWR4Il3LDTST24WeRKkq2wiEJCAACcIoY5lnwEHcidmoUxvk0PoyFWZ0NhTWTTPZkTKWgsJuGgpIMLxoYHY4kZsxVn55crlt5xeqNCWeIlKrx7Nlp2TjUewgoZIdqqSYcE2iQikkmDoTDs2NylsJyXTtDjo4hEMzJbi4wdZME5etRlxKW0qtIvgeVn6xarK7SxIy8cLHbr18S9OsZPVNNUWSpE/AolqrHrZTrs7D6JBClnIHsheKYhBBBNEMeLMRCsSsxGkaMlHWMMKOwjrFYesEUei2GuHzkNSpJ8pPNKIIrJFImkxRFNKbBQf1ZbK2yRgAANpksoVBmFGLoFabKqQkmx3nIW8OjcO7MhsOY1NmKo3EYeh/HNYVaVH5Z49mEB4XzBM0WzCpWHQzDriceeQEp7CnhMR6JqJy8ES50gWwQiUhQ//uixCqA21IJTIexLcs2QWkQ9ho4KlmlwwKzCEuZMU8fXi822JG0DMl2CrLKgjXeJyGMJKLIdQmSYjbwiFTZmUhUmTVcmVk21XF0EyrG0Z0/NGmOjT8e6K6TTDCytNIti92ximaRbAi1Cm0q2k88hwPqThRuN5ElJujYnJlN8l8bJw165yMOqSqUwpk4ojKqAt2UpyZirG1XPY+saJADcK8SgEGTMghrj4NIZxBkNXJPEeojiWm451SzPWE478+iRsoQTHyxOXFKx5YjKoxMR4LKh5Q21AeIERWuXiUc1Pj1autGfFVxx83UK0cDp6mibWlW8B0tvA0V/UMerB4jjybqNNCgYckdeGwTKvEyQMHBxGEC6qrDD0ycimHHamodjmkSpOC/OAp5ZMKHGdAJ5aRTG8gXC5hboTpppZxLemwrT2yWbCSUnKbbDydk1asPTUamjem/qqYfEHOJUcfPhiS58FWlCaGolEQgIQAAAAA4AGAXMNFHDDDNM8YZ/n+JIeJxCGnUcBsIo0FKzr6iOtJjueEkQw4NyQOJGSGYZEdDHcRAsUm60RD1YIgUHnEEuOg3TEhAEswfjZUITb6QQ11tMlXtGBIHw0cMCqQB8RwiKRC2ZiceICUtciLoS6MqJ3xLnCxubJHa4MESztEwlPhcEQwIWKaHG3u5O9LETaGg9pdcsLLJkCGcWP/7oMRRgN2uDUvHsTODN0Gp+PYauC5JGQ5G13nVoGFrmaTgg7eQR9douufxAUDDkpGSxOcQ6bQWjms4jSi/UDRoydRwXqYjQ7T6hck8yVqOnSC102yc297Syi6Sd62nrLBmSCIAqhdTJchRrs9xIAj5JFEcZlniQony+6jma3uamu9VCJQ56eccyeh5SpPTwrMknLjJ/7HaFBGQF5bjOVpi07Q+jEb7GPRndVR8e1LdUNlwwOj659FbB+XPOHqVT/QJeMInGmzxhm7TVHXFxZq9nFU9X0RqY4o2a0ZdcVnqV6N09Zvrkjj6ONlCpViKCVGnZDUSMc5kxUHluccbuFi5WbVHljEuiaR1zmk8jnVeQaSRPQ6CeXG1nQartcQkmCzPysuDZRKRhewfMm6q5aBQQByiZWO8iYCoOac6VMTgbkRC1Awwn6EvEMSrrHJ0O59UkqxFOB7NziTlhYVGyQsEM5qP/EhQQ3j5k4OmHBABgYp6qILvvwmZZrU4LCAuWswrDDbvNj+YKzdiFOwXCxsTUBoMGQxO5Ee7EUWwgJ9gUWZOAQssYG6QQuC4sGHnElik1XWS6skvZzQujeysSIFGzrlmBO87pOmI09YGhWiegmZUhaqC9WsPIGJkaA54rr6TrvTUt+G5GKQSggVR6jQIEELbIlG4sIjizRzz02tOPWp8ov1AgVfJYf/7oMRuANteCUqHsTHMM8FpkYeyaSQgAOoOQOytrz7ruc1nqd6r25K2CzVdQG2OGWTOKrG77lrtfabL3OZx6pwmaLeEzdqoe5LyxA+JWNBCaH4eq+g0cjl+C0vxYy9ivnccA/FovBKHNoVpdzQNCG4HJhTrBzG4SFDlClLBPOi+U4SxguHofz4Dh2ZEkZmZ+JA6mBPPVPHS54qNjjawsXpReoVkEXkwSREK5ikbbElkKE0SttDVQK4XUIWJWizZWhlsXmSeE+OQOIzN5MIi10tLDpYSymbKEiJORhLgHQ8RMwnZug+8OZUOU7bZcUliNxVVdGJDR2wvdlUUyYjZVxOPeWF0LSgwvZKTL1xo1Q8O7L+HNZBlECIsNuEp4bKG6CaWZRQREAAAAD9EiFrL6LiYpc0mSmMQQeEY/ksnWBSH+wpR/Kc06FNzO9R6diOozHCiqFYb1IhznuM8RzYzqFGPUWqGFWQ8JRQCX2On2opNSD5MKkxAJkZQQF5HyxNnHVhU0IRQfEwGmwaXbQ0CQ80CeSWlFlFFQqrlEwpX9PkQiZEnrSFyGbUK7eMTRItdkyycXllp6qSsi5Lkkw09VyJ6gaZXUT7Mk1EMJyqpxcmZdiqybDSesqRhK0aBUEUFKEtzzqv4CgpFOS5G7EPzsEkUqnUiRLZF4+pLMue4ZWRBEANUJIHAQUhRvv/7osR0gNtiCVPHpNuLE8Bq+PSauTifhgEvJwLaP49CDO+lnOY0GhkexXasftSvbTs1SBzzIkZZS5AUFyBCkgTiygFa5IR1JhVyEnDeiufFDnF0iAg+ckJy6MhBs6fSHEko2unOclmErWtss5iCNGjgQCyJqd7K46ydNkgkkQEEUTtjFtqCjpIKrUitzj+yeOTPncx7TTg4Y/uJaXOQKdCioTWjZ+zfmsb2QGbd3FZD9NTpzuSeYem+xlPBkOcq8TYw29i0iCSGyIRx99G4AQAf6aLeK6tJg8ieC3E6VR0sJrELLadBBVaUBynKbw9CHvDlYmM0mB49G8oITWDxZYLbYjixUERGUUOz4gKT4wLwUj4J5FLpJjHEql2FeHaotjqL0RGI9B3Pzstk0PCvdarE5kcAOtFZeP0Ihmo6Ha4kypLrhfZJRJPPiRIzA+bPxOJJsTSaqOi+Uk5F4lElSpJqMxswfnUS8XWoVPsewH8BMJ0Nk2YmLD+JzMkCHFY0j1tMjMA6QEgDE4k6Ib1ENSEZl4YKk5OkcohLCZVMcQpiVNHEltlAy9pZiCLGy3NWw2MkrywyXVoD4hlUkVLtOBkRE5ubTOWGNH3CqpkQgAPkbwtxARZS7D1hIibjwJaTFdHGhZ4sDw3WY4kOqcyuvDIlFIo+ND5MISJIiaB8ApQmGyWUT4hFtLBrRA3/+6DEn4DflglSh7E3yxfBarj0mnFZchYYIl1kWFVKihyM/ZIiQD+ITqKSkIJFjpXZQZNRFMOKRNONJbplAx5B2KJKqGVKGO8bhpqIMOLAyOrJKoUSKM0O1nLOYqINImakSg1rdpnMvCwV8hzeYWJKe+kHY5RmJJnOtSpPIs+T4Mu0yjteJVktVvPp6cw2jmo1o+vRqmjDqUWXZmQyAAAAAKkcTo4DIDvHGI0J6XJChpGgXksRJL4ShQoGxE5YYVGAucPsnMXBMJCdZcjbZMhciLaD4NigTuEAcTICFGRkZcTkSI8VPvhOIqJ1lJhcnRIWhhQSKojbeisnVJyqIdD+qvek5+iQ2UKo0iyhIwyWS1rF0dxNzQX1H8nYtvJdeVG59iVpNkeqo4bXppic5ygaVmvqPFCTJ+TSGlUxtHJ1edQjakqWbi6UPNU5iBijq2T2c6IISYSd4eZXY2KHTlb6nC8xSlorxSXNzrA0wyEhCABHMoTURkpIxBxSqLoJSCPE1EJVS+aSEyQ1lDYT5SQWFXQmNe7+A3I9bVz19gxmaSdxN1csiRbIjO8eqadkQ5yNFobV32lXmswPLopMMSew3Pp2GzWMrFxSmuYECxOiPPKDC65AAxwqND0ihlGSPYJ2BqZO7aIyxohXZJhMQKkFmWE1opcWkgiibmsmIUiIyaUQ6hQRUXpiRCf/+6LEuIDaVgFXx7EsC2dBqvj0m9iin7TLIsZaKnS6ow1ZMuGDkgydJwy2NVvCNOLK8ksQGqt0tJEknJszlhJlQhdMXyr2qVWpTqXuJ0y1nYr6slIAMB8IeJcihxN4+5TrPZDHA7TESCCQ8pcZh82nhSEAKA8LND8fPeParDsPWgqLvF4VrlggHl1J+Pjh6VTo4PMtQrks7hKZnR4ySiQZCcIiFEPJgRlzKombHyYYJUFiomRkYUgkRrQIkAQIWaJdJzaqLRELIWCFo+qpJc2gRqHGGzaEgMFEnjciJCTKmAQ8NowOFfPUWtWblkNgKDCqdPggKl1UDM0bdrkbzQ1Bq+5NyFC0sgdSMixmS6Fllj0wjxd0W2i4lnPGU81A3iLrpdDPq25OaRZtlCtbZ9OMvnQBAACQBv6YNDESg4rksUg4BK5Fx1H0WclQ8y+l6AUVP4zzX7AoZzsiSwQYIQxssmj5LEP24Pow9fbInLLro9GAz+KjdBczIE6yIJachAhYFShUgGYWzRXLftahCW8Sboiu3wEMocZHNWLfq6ZwnopZLFMF4St/kSnNSNGApUA57bz6TSPl5a65JWj5MOQmo8iVBbiUNYfdTBrCK66ZVGkrIJdEEhL9rKiqxEyGaRdasLbq9aukymFoB2PytS9XbW4hZcl3nYgePrvcBo2oLTrXczIu4vV5mcNL//ugxN0A2+4LUIexL825wikRrOCon5GieviCnVfuKPWoishw1cQCwxpsLZY0mBlBH+WosBAiq8PNWa3DzzyBuaG7UpiYpXAUvRzeZORej9KUJ8Sx/UeF0OHGl6wMvBpiajeR5YRrsHvQ/Ka6zIw4kxNvk0ZQR9WcN3bm1p2nUdti0YdtVdx12OqoG76vGoTD4K2KCOZEpG+q5HPVQflOt1mSunDS1H0s9ol0YxAAAAAAE+Q4Kk3iFiSHKYkrknz5NRG3bz1IKqS5kle6c3aSL5+sW2K45CSUSafEVo7EkxKprCNSMvH0RD59fy8dvMUS9KOj7znrhJWlcrkZklH5oepoPcVCCenCA+gLDQ+88R1XLQIj8wcFkzRSarlkCoyMnkyQ2hoLG6kpRIyiNPOuNCEyxkwzbpNHCVV4hMjSsJUZpyZCZ6xYVLNlCy5mSNBJVKdYuhxNekziKFzMollJykQwJ4lRKtHPkmCtEJpBG3QaTUXZLG56u25p92qRGgPJDirSK/UsN4hGkSzezQpIql2UyEACx4CNHYXcRh8Lm/KA4sGcvjrJKxGldTskGNFbVaojtkS8BhbXFOnejiw8+RCMdIo1sOiGcJXCcTVZTgJogvH1yy6hT5PLjcSREWikZnJXPNxNx0bGKQlHCEw+J5quWL7rCmLS+pdQ0qZ4x949UnalapeXnqsm//uixLCA3MoLW8exM8uJwWp49hr5oCteXs6bOwGJVJWl1p1kyWLWKezrVj6CiE77vjjWWGtao2hKyyRacySynBAcKP3UBQ8iWmCglhJMBJj1zIMbhyYdGZAg6Qqyy+TQNgVjkiSRAmNG296mEpSNIyf9A8UxVnNNwpYwkCWYhiASAAAAADIJ+N4nB2CLlouVOTtGIcXIcSqkPijoWQyUBJSaA0uZVAKeMsoonkR2abj4qWFSJNi1jE0DSyFKJEjD6TQqnJEkaoTCkugNjsmEjxCeISIr1BGnBojhpMUFMk3RQ+elku6o6ZhNZdU4XRIzPXPKnCLZNuRU40jIUZ4VGY1aciEMtQTaR/YV4tPkqlLXaqsiwjhs1YawWmyOyVmpqJPJyV5CcRNkCJZIwnREXJViqW6xvdeGlWVQy5hpLKREyE9qXJYlVWZbCKjb9T8ZNTNSwpqoAEJmJoWIbyqEiVB8mHguSSJKZS26OujaqXr53dVQHGdjiLbA5MUfG8tFcSoG1RQhmtTSIYsuOExomYmhs2DKryRqSGYpFbqRIiUiWmkjYIpaSpDztSmXEuLpEwzkSEWPrutJ6xrRTA+diwiahKBTWoIizSrb0W9ogEzZEMPQu5ii7TGrkLJKnDrXJ7EmbOJotBROBroEo6SmwkSXbuUwsnqiQNZRqn6PaAU1E2Ygr8j6ks9Tcv/7oMTHANqWC03HpS3LLsEouPSa+Sg1uG1yh2nHomBWxcUyE0XiAxUGWGEwAAAAAPpuOMSUvAoNnif6vUYxWeBCOp/U/TpReXyrpBdFyZlEXE3kWjVaSJ+0qGIxJikyROUyrH4m9HUUzOwOJ/FWeLEts7S8RS+sH45WiIPRaMgRJa1s9HoBI+2KiMtesDNOViNx6X0i1QnP0oxcHzVqV+v1HtxeCJUOh+LhRLx+sJuFIeli0hmqIhiAwOsY6sDseLyyZCUguFI3Jp4YGuH4krD4pFcoHSc2PTlhGsugmKeKpJMWWE5n561aHsSMEZakOnTE1YcO3yzRk4Eo9WpA+OlpaQ0JafZBYrJybrnGrq1AJpNLyxKJJUKrieSEWWmbxqzh8cSM2mcVROkkqqngrEDAB9VnN9GF2dHUbqGsMV2cxzGjZjUG1QuZplPdIvS6IPKqXasH0WFdML1QyFtSiuL8oYpPjKP5+q1yf5SoScTk/YkUrVcooBPATTA1Wi9OCpXDoyWN+KSxQOjE6OkguHkzgLhKMlxVLIaWKqgyOA2VIQqqLkgyJOsZI2CclLCIhAUlE5GAZiJoQkJKoTCkoTBoFrUD2GwJFJURNxBQhPAkdEg100ZoiOCIyXM2eWWFYoVXBYBS4mgVycCoIrNlzpFp4URDQgwjMiFCkWUOGiFGEVT7BCCSQDAkTf/7osTxAOCyDzXHvY3D+MGlkPYniSRxSZQoWNcTitAWImh5CUaJkcxkyapU8sxSxyrLCojMrLIFqgAA//29exG9Sq6xvHMws6wp1bM4nMttSKMpRL6NP5jVtGw0ifMEEtsVdPiRC1DCEx71vNFGztaUIKWBCJRLA6ACLSm0XxJE4ZCS4ZDyVkZWRsDthjCORsoeiUA2ComnIcjYjmh0IR2e0e4k+w+cD9GPIxO1BWOlycyJzY8llCPj8soZNAicKtdEEdTFMcuiCYrIYokJgGnJEwVQKhUDKESjQAjaaJ9B4VAkaDSy6jzJoBQwBUoS1IEpUTildEiTWtCnBULH44WehaRSQkIZLHSWgVMJrJqgZJUIqOilRq3CEgJfoyKAKWDTTCNCyTRxCkh7KJYqw2QtbMztWVvMvHJitLwVXKxaxo6VJSyORGEFHQlCEWsPoS8pN4uUdqL8Qo+RNQPJ3SqakpWYwUbUkp92y58cj8EQagiB0xiMh6HabeSTwEh2rVc2sAGKIilZCTqSqPrU2eauUhGSoisIyGnJqYvgRQByEY+KpZxKewPFU1OXBKMj66YSntOVrtiqoXLlrrxyoMlz2HJNWmLj1rjifatYPrXJKgcQalmB91dHLRkffx0TiqDV8QTW62B4qg1PmTExJsTR8ylU2XPYSi0ctrDIyPtgs07U5JpiJMUJiun/+6DE6gDfVg8fB7E7A7pB4IDHssDTFxc9Lw9FqA+hW5/MnuJVOSciCZfVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQETy5bH7g5PX0GWA/dMytUzWwPHN0qkNP47TCKEco5h2j2JmTwt5yH+k0gu2B+4Txfmm4r6DJDiOLMrWJSrpMphIm6bx2nse52H+fiLSKKP0/jtPY9zsO87TuO07j1PQ7zsPc7TuO0+EWfifVivfzWrjNN6ivnrEwrpvYGd2yq5OopIpBPqxkaUadRbS7FCVBZjtIEWZgF/ORRqBnvT62q1DBlWmYIWG6d8z9bMtHSVMhpG1jbEEObm5vd/Wrbc2Gj7p8cpkNCQk5wfoj5amQ21is1Jwgh0NIaA8FomCsSCeaGxZEkch5E4rkgzPF7dPrbc2k886uOS8nOHFkxBTUUzLjEwMFX/+6DEgwPfggx8J72VyAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
if (!root.ASSETS) root.ASSETS = {};
if (!root.ASSETS.snd) root.ASSETS.snd = {};
root.ASSETS.snd['craft_finish'] = 'data:audio/mpeg;base64,SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/+6DAAAAAAAAAAAAAAAAAAAAAAABJbmZvAAAADwAAAA0AABySACQkJCQkJCQ2NjY2NjY2NklJSUlJSUlJW1tbW1tbW21tbW1tbW1tgICAgICAgICSkpKSkpKSpKSkpKSkpKS2tra2tra2tsnJycnJycnb29vb29vb2+3t7e3t7e3t/////////wAAAABMYXZjNjEuMTkAAAAAAAAAAAAAAAAkBJIAAAAAAAAcku/BfYkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/+6DEAAAXTcT3TBkty4bAn9m2JnkAEGwC3I4xs5mQuG3G6kTnrEQnZdDkTkQRbhE2CEQ4QDhYR3KwHWQkAKJptIWUECEDwuiBekKCC1wem56gcBgN5BEoJFIQuc/D2Rk6SCKwoigQRR76jIVvogYnSBilCSaTE6iQOrEe4oYQZOaiCFo3UQMo6i3cTZAq9hHPV21HI5ZThQyTkDJOoqK4yYLituoIBXJhRBFv2xNRUNtIItrt0mTpIBQ5Bfh/57OvOfy6RpDCL3f4BrDP+PEAUQIAD8yEqhKt6bbCkt33Zs/sUjaKjbiwgpKGbkTj9mC2rvzJGVuw3DFdIejyFUJdhRD5crD7g/DmkSnKYqHcUCMjIoULTDn7qaHjZCEMqAUEkrm9IufTCRFUrqjtUogbpA6vpAeavOEnP5DSTszhXIbVTNszX6+KCpO1gwhI28OIJsL90ydXisnEB0GJvKkxeiPUCDrqKYpFpDIsBAoXkBDJtHBB1on26C60WDp8MaKFS9NWX0wpi9NWjVQyQIyQLyVNPpPqFEBIkcm1Heda4rIELQUEiNdd1Thm+vL7i9XkPfWY0wOz5GMM8wxC1KGKkkX1iuChJRNVynSdKErpXFea0NDRyCNKpUNgmwkh7nuTUfputp0Ks/R6DGjNDCfiHTopPFzQ04DvLYXU41OuXdTwJdCOd6OJjST/+6LELIPjxgj2DmXhTEDBHoHcsCnO3saWP5jUx3GKtC2ZLwrye6Q5uZ3I3lGrz/NJDZT2b3qsTioeSK5iSqSZFtLJsvKKV54uka3qCdgTlS8wn71QsrCQp84q5ClEpdKpx3ItvUonGZcLxxHZAPdlcnjbCaXNVqVCm45EZCeUYGZeYjLMs/Us2PXEkqwepwrlTumCMiUMfNqVdQjdb0RCVvOBpS5+Omax7H9RTKGYp25pP9jTSNwuoE76Or0wwPWQ+HzBIyni/iNRtscWj2mG+7U7ixlt+rWWzBw055ikCJ9mF3CUVYyQU/E07VuWWcuG0YtHQ+tG41uiISQcB8LCqjgMysdFI0D0sBUDNCebPTFCfLQ9F5U6PQVD8RiaGhLWh6uGs1XE0NF/k4nGYgFSqWXS6XQauLiwN6kIT9LAcnh8TywTyay+Vy8rFINFYO1NEFOAkDogryKJRwTqnI5F06KiQyQjsdVsRwaoiqWVI/E1FEapSOodLkReNi+Pp2RXhUrTslMkllsroiy82gIZIJ1SUW2h5A6Ysa+ZHxkdDmgcWSrC6ZCePhKWjiwOxXDgjF5ctHYsB0fD0jGolg1NhUWubWnYNUapc6ZKzlUVickSxQiCWE7RiPCErPKomjmKE6QzRSTSapjCVQAAln7rzh8AVmh9hSEpb7kO2YRhxtRoFVArBeAVJSx1//ugxBACG0YI9y0lh4QAPRodrDAxEhWCrLlxBClKeE5YjPXY3Up7ATQlLhaQyaiJx0heZIYNR6Eo2HEdjE5ODJUyJPXYjZcf7TmMlIa1YqOUj+A2udKu9rGCcueOnqPO0fcPmZPZTRb1maNeVjESYmXfTPNacu2wyez0qyPtij4qtsPJT12sYIvPGNVp0cyerVxzEcsiSSSzRc0fVLpFjYSGx6+WX1P5RVEZNPHRkurWB5p61s78et9Z6trfXstXNWraf206F3aPZ+V2s9rXhBTUckNFDMAmA/xNoCcgJYYlcgJVlWov5nLxP+8rOmQisNhGHkwLQkl4rqyaPRmWTJDRHyY7UFoklw/Jo5CcRx1JRfNC0SS8cD8IJUQRJLysmkkpGaAZJVhOHEunhsYpl6I+OSuLQbEEwNltHjoqlwtlkrH4iiEQiWaHxysLQNQWEwnmq5tSZFUpHCMxYPjlIjMUqxWenSdQThxKZoWjlIrLIlDyXzQ+hRGSVh/648cpEERQ6E4nmq5tEIwSg8KB/LMCMmiEKRoKh/V0yJJCIZUKSGmOS8Xzg/caOSsUzhWptdcY5frbWzW0+ufVqC/W3rVaz+n62hgw+NUGU0w0U6pMQU1FMy4xMDCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAw//uixASDwAABpAAAACAAADSAAAAEqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqTEFNRTMuMTAwqv/7oMQFA8AAAaQAAAAgAAA0gAAABKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqv9X65DYXEVNXP/7osQEg8AAAaQAAAAgAAA0goAABJ0L/dRsRr6FUG6OJL/qWP+Zixq5vWp6/7nImHyW4SZpx43/69AgAyPmMiRWZ8ANZlegN///pWxWCNmZURwZexRRhvEBmWWMr///rcf5SwFAGKOmMqPaYgIzBlDCuGlQQAYrowv///6Oav5ZD7QUxzBeDCDgzDBtA5MFoEQOIFMEMIr////5PDjI1rlr3nwMQgKAxAgOjBjBNMEYF4SGKDAzDCXBj//////f1MeB0B8uliw7Z3EMOkIswKgXgEAYYEYHgYEIYJoFZgtgZmAQCwHAS///////8D1LCV7PFqQxDm2+VIYMwJgKAgQSGCMAEYN4O5g1gemDqAqKAXmC6BWIgGBoAL/////////+TMsZQ0xBRrkCIKPxOJgRV+3ciJgfAJGC0B8YIgMgGC0AwkgOBrMEQA4wGgdzCdA5MFACgwbgFzCVC/MHEBUwlwQzAaAw//////////////////9x38fFa8y5c+9qmbbsrZPSMPZfRqbu/P//////mBwAwYWgQxgVAmgIJ8wawEzA4AGMDsCMwXAHTBJA7MAkAgGgLgYA8wMQETB4A2YSJAJCEBAMAcGgFlAFAGAEAIAEAKAAKBQMBQDFUCeMLkR00rirDDiDHNOoHgFC0mG2C6YpwQxgRg2GCEBAYJwG5gmBMmF6EeYVgXD/+6DE/4A34i7QGe8ABkJDJb89sAFhHAPlQBkwCACDA9AaMRmjuG428RMgADVSwzY2NUDTVCY4zAM6IzNBwxUtCq8YIlA5eHh0wsnM9QwhPDBJqpEFmBiANLTEBpeqbpm4mARs0EnMwAE6DEwsxQMMMFlSA4tMQDgw4LvCwkWupwMCKWUUMKYBYBCB0AkZatPJOYmIwEBl6xocFAYICBIgEgxZCAxt1zy4viu5bCSDEF2VgoBjwqXHVjLJlvlmPxD+CwjiOIAAAt5B0fZQpBTZqLwuixNqzCGKIXvupiu6LsAdwwgGSYa/IXoVwiPAcjdd/IXGHse6kjrTL8vkcocB6LTAXHht5q0CvJZm68xOvZHKJ25VdduX3HvhiidCZf+ZjUsr01ak1KNu3Lp6ahmGYq/87SUtaq6kYnvz/7lj89b////////////tXbkozvT+v////////////+mqSuZlVml5HgIKAACUlOwZTM5RSASWGCAamDI4GGoMmMwVGOoKhhgGIQACRThAqAIOgcHgQLwhAgwEA8RAqPLCAozFgZR0KjJ8g7zcUMw5qhxd8mAcUCyTnBDiiC2RnQBEi+CSFUI6BnqfTTWOIVFwcW7s1fRdDdV+OO013aadQyZpF35ROX+o8rpsb2spLhMrZJDbcYB2wVFV2C3LUYOXspoChOQxFujFmXKvWRD/+6LEUgCpncU6fdwADGm85WHsvHkMKWKwZcihaGth+WmrYb5rqtLXmUsgVHIF9S10nHByAVYMICrokw4rKXbVCzgKnelNBdpdhK+G0WFol6lmPohW0xrT/PAoOrcpaJTTYcZsy3k+XOX5DLl5sMgBkChKV76Nwfxc73vQsM3NK6MuwkOWcWXIWKV2QyxyVh0jGOqjXfSxalYM0hrbkQG8kleeUy+9DM1hPxj8MdYb3+Gu4fnyvtJPnBAxBYfQEAiATQSQGMPUQ8wjALjA/AMBl5gPHbwHNGiMaOQGjKCQCMYKwk+PEgkZK5fqfBZJr8FQKWeRzCOh/hwLbGZpaDYKMnpmmiS1IG2QkW0vqc0ni/qUcg+za23nqhyeawnQrkwTolwtMNOlU9RBJg5iAMrgiULTiHMTEW48DBcFonSnOUek/SDHkiBXQLpYbwWYoT2KnKLOlTNhCjJcC/GObyjOU0YiKdvGY9JzFTI4VOy6HyeLKzDuPN709c0VxHfQ2NWItghKUtrcW568bazPTpdF2ZC3H24sSuVSGsjCuVKjdn6oFdDboz5XMx2o0tyvU7RqDEYn8jlpPOUrKuJ7yMrjqS1Yk+batmE+ti967x/GrJBrEfQ9QoNZaiAAAcEZiZWmMYMoESLJFA4sEbB4XTMEoSwvkAbR+lsEdVJuiyh+DBDRMkVIcIoS7n8F//ugxBkA4HXjHK7l4MvQOGKV7TwrcIQSeOiglRVJNGCSoAtw2zmPIvp7CTDPLCTknKEog90NLc2sQ9RclMtrJfnauNkuKsZBwn6XJrNxHEiQ4lsoXKQWVK1ocuTmPOGxhyqXYxobImjMHCNAhyHprClJ+Lx9VdFyKWCyGEH6d4YJ+GE3rBTQ0MQBlMxOmqTRco8rCYjK5qS71NR0NRKGt2VT4cquisSufwdMS9KrYUd7V4hzjBZXj6RTJ5hbn0Bm722YksN/Fa5pH25/u8tI130mcZraN5M5pnX1Wu/4OsZpf6/8HGSgCDTZFSMWcA40A9TIySw5qgmBBg19Ux1soyCAqvBcg9B9I1BCyok4FAixDlCQk1kulE8ohuNI6F2TA/EPLwozoJUoUUht4KsSCqEeOtRoUoGZlNgtivSLkm2hzPJcXS2iIORlT6jSZnDyVy6LodR+qpMKbaFMzOhDYdT9hMRc2UKpVshIUSS6zMrVU+OFyeqthL5ZngML1zWD9PRHO2ftC9GOBxO21VUpW+FVb3NRMqxXLht8OOvP9ao4MUNztOtZaokOlomIE2JocR5BtmFJVujuMbFo8e0fuEDO7Rsvr6pqHJmDvW5r3x8QwlwBoCKpINDv5TVfCHMKEAJCsvSCABggFYhAaDAFEBCVjhIsoqsPWoplnW7FliMydhur+N7CmIrA//uixBeD4AXpEg89Ncv0vKKB16b4NgYahb9Ewz8L8eDKhxc1tSqI0EYoHJRJRmK9PnAuU8cBGXZunYaqqbjHip18oUNPV0jJ2qcmZby51UCmdLgvhzL7cfbcklg11VI7hGAqjDSU7o6kSNpOk4VaiZ0PPdWm4dEF1CZS3FYkhSpVYzucBKTHZg9VWzv3zxjTynPR+sJ2CcCAKE6sR1EUMg0A72kz4lELzxEKAUFI+gm2MigWiKU0JhIHgaQ8GkcyKNoiBAZnsjHVYD55wqTQNqLxxNBMzqZ58Ph1AjaU3ITMznbpM4qbQzIYcAajbYMAQSCAKEAIggCkV2mJkKaOUwJe68myKhWMic2eaQkJEMETd23VeVEwp7Vzt8wxL1Tonp6Rh6i6QymIIYaTOUkwwC3FvkQpTsA+0sb2GJGDVbS5LJfDCFvbiWIcTszx8QixGscxlCOE9P4tqbbG93MK+hxK0OPNJ3EzOtzRjSdSmHY9TxDzIXaDFcNHbeeiPRbKNxCEMRJ1wuXxRoyAg6uaLQ4etAohSmXENNUwX7arIB8LMZZbmG0ZS1Xu+Y5nrOwPaub/1MFiip8Hj7jaWmG2oas9gxEpDGtxaRE6VX2vVtJOnLwVuNx3/cXSliUFYQ8feMGblWAAAFcqDgIvlnLoNiTlZ+m887kMYjUoX9IlhH1ZRQLCuQup6XBdqf/7oMQTgNz9pxquPNfMD7ujIcemucZfLXBd2GIBlyWj8u6hrclUnCLafTFGQ3B3LlBk3PQwCERCBMZxHgmmdYTBxHOTtdn8Qk/2ROvDha04+JW0KlowfiNV8hdYMQ704jT3ONUF5bTzVGk4d7goC3lswWw7jDlLsX07z0L6hikdEiPBWbhK9D3SqVCjU7+Q7VztoRkJZb5NHM1RGUyGJlhTPGGdneunbPNF1uLNFs3ZsqYQOTWgcacqfEZCTFBaR+ZqSMTFs1UqhmNKBuUtVo1DikQEG4ASEAGk/EGA0SCEMJ2IXoVK1jIBiK/GhNcZK6Sz25u4lorpqi8GIPPGYzDriMNmnEXI6RuA/D9ZTkD4ZDsOKQ84pCAwHFIFzL62BqBBQkEQ8SCEaEVJ4hIrhwK45Q9son5vEPTxxH8XgA1ElJeuCmPw1hXg0DVL0nECqy5FKQUupxEEOpLHMN9MNaFnMbIcB6GgEMYVGkjhT8Quh+mTEIGXF2dapHwfLE3jJG5pQvHCOij/hI4m7+CZDK3g0KzQrAub8FA4JB4ua0SiwnChLguBzKIeKiIg0HUYhI5oDTmQuhmlzy6q5CgPlFNKScsvrcYqMWk1z15OvewfHYe9/pj5rqU6XSQAAcGKGPBarxxmCoixtZ5EAC4WIuW67mQ/i/65Y+zRoCRkDOUxBS6BH4jkRYw1Bv/7oMQYAd+d0xquvNfbzDoiAcea+XStrdVBHXJ0P07S5i0GMOl2Y6HkGG+OQKcPxMnCM8xBNyEHkPsQk33F+VUYl68TcnIwmRrNgTZWgEQp4SFBnEXUsBCCuHSnzjfo0c42R/rtsKRdoYNwhhbnM9kyfx+nUJirDqkOFQp5bT5AS5otFKwTdQJ06WtfsjoPP5EQlZKhLsdMOHDT5bTTPRSsClPyrzEVPsW4qphs0ORjYbNUaivYuilIbkkUjAoglWQRRglK0HQ4PZCjTiqcpe/qobaJFu21vT822xpWkw6p5HRvOUGfQcBh6tZYseS+a2xhyFPsFVzJ2dNJg6VQGxRyofRuZ0ptI32fZlTCV2t64TxsNwgeKwJYuMxuiShHSFC3FMpD5C9BOrhHC5HibZLUakwURCwWIcyqTxosa86Q9GIpNn8PkTUtpwokASoIhLNCTCCRoZqVXzRWUNHMRRikGBhBBS3I5uNInw9S0IUqWbJnGNCVrmDZTY3TQQpXn4PUdU8RVJ15Kc0ZVOnkZms+Vzs0UNfUcoT5fOFuOYuLLXqY0lVGk1SWZ8no2vOOj3inLwoKPjuxWxckY0iWqtliXfZjTq2ZbWr75l2fMo4NKeFImiogTTUlNwCsxuGFPAYHSZMKvMy9DFXBgEBLrSJik/LEeWIFpmBpWsie6Us5bi3BazAW1gJhzf/7osQag+BV2vIuPTeIAAA0gAAABMyyLIw6cJ14zbUpOXalCGlYZT1TKs4RbSiJGL0TYZI8AFod55mSmAjw7xGRNh2mK3ExHiK8YxfScpUbx2CZFCHTgvo9g0hXTfH6ikKfqFi2hwwjXOk/S4shKi9Cupc0S4ncfaNZjRLsiD/QgXI9Thw3MzE7VrU0obU6SZKBpZaWuyqZVYFiczIhUFQqLEzSplZ5CohpFJVDkkUJUs0QkukJ0MwRLmUWrIcIm2UU4x3+4S/IZs1sclv8pX7Zld5vknBFfpqKDBv9NG34FRRVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
/* v6.5.33 (Ernest): stay-in-place reach/craft, official sprite crop, empty frames,
 * sit/place wrap unification (Ryo no longer vanishes after the sofa).
 * Based on v6.5.32.
 * WKIT_TABLE is prepended by build.py. Injected inside the world IIFE. */


/* v6.5.34: back-wall door swing v2 + raised-arm poses */
var WKIT_BACK_MS = 1000;
var WKIT_BACK_EMPTY_MS = 600;
var WKIT_BACK_BEATS = [0, 90, 200, 330, 460, 600, 760, 900, 1000];
var WKIT_BACK_EMPTY_BEATS = [0, 80, 180, 300, 420, 520, 600];
var WKIT_POSE_SIZE = {}; /* sizes come from wkitSpr() now (ryo_kit cells are 65 x 115) */
function wkitIsBackWall(def) {
  return !!(def && def.kind === 'wall' && def.face === 'back');
}

var WKIT_TOTAL_MS = 1000;
var WKIT_EMPTY_MS = 600;
var WKIT_BEATS = [0, 160, 400, 680, 820, 1000];
var WKIT_EMPTY_BEATS = [0, 140, 420, 600];
var CRAFT_ITEM_MS = [1000, 700, 550, 500, 500];
var CRAFT_FRAMES = 8;
var CRAFT_SEAL = 5;
var CRAFT_HOLD = 220;

function wkitFaceName(dir) { return dir === 1 ? 'left' : dir === 2 ? 'right' : 'back'; }

function wkitWallById(id) {
  var i, L = (typeof WKIT_TABLE !== 'undefined' && WKIT_TABLE.wall) || [];
  for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
  return null;
}
function wkitSafeById(id) {
  return (typeof WKIT_TABLE !== 'undefined' && WKIT_TABLE.safe && WKIT_TABLE.safe[id]) || null;
}
function wkitCabMeta(id) {
  var c = (typeof WKIT_TABLE !== 'undefined' && WKIT_TABLE.cabinets) || {};
  var w;
  if (id === 'room') return c.int_room || c.room || null;
  if (c[id]) return c[id];
  w = wkitWallById(id);
  if (w && w.states) return w;
  return null;
}

/* ---------- strip Ch1 hidden gauze/tape searches (spots, tags, flags) ---------- */
function wkitStripSearches() {
  if (typeof INT === 'undefined') return;
  Object.keys(INT).forEach(function (id) {
    var D = INT[id];
    if (!D || !D.spots) return;
    D.spots = D.spots.filter(function (s) {
      var v = s.v630;
      if (!v) return true;
      return v.kind !== 'gauze' && v.kind !== 'tape';
    });
  });
  if (typeof W !== 'undefined') W.tagSig = '';
}

/* ---------- save flags / migration / scarce ---------- */
function wkitMap() {
  SAVE.wkit = SAVE.wkit && typeof SAVE.wkit === 'object' ? SAVE.wkit : (SAVE.wkit = {});
  return SAVE.wkit;
}
function wkitLooted(id) { return !!wkitMap()[id]; }
function wkitMark(id) { wkitMap()[id] = 1; try { save(); } catch (e) {} if (typeof W !== 'undefined') W.tagSig = ''; }

/* v6564-craft: Ch1 supply. Scarcity is gone; the first-aid wall kits are a fixed, small stock. Only the kits listed here hold a piece
 * (one material each); every other wall cabinet is empty when opened (the existing empty reach + 'Nothing else here.'). Tune here. */
var WKIT_STOCK = { dl_hall: 'gauze', gy_weight: 'tape' };
/* v6565-supplyrooms (Erik t513): Ch1 found supplies follow ROOM COUNT per facility, and each facility's finds are gauze/tape PAIRS
 * (always whole dressings, never all one type). WKIT_STOCK above is kept only as the v6.5.64 layout, so old saves can count what
 * they already took. SUP_PAIRS pairs are shared out by rooms (largest remainder, at least one pair per facility). Every safe-room kit
 * holds one piece; the rest go to random wall cabinets in that facility. Which cabinet holds gauze or tape is random, rolled once and
 * kept in SAVE.supLay so a reload never rerolls. Old saves: pieces already taken under the old layout count toward the pairs. */
var SUP_PAIRS = 9;
/* v6565-supplyrooms (Erik t521): pinned split. The Gym is the last boss and the player walks back to the nurse to craft, so the Gym
 * keeps ONE pair and the extra pair goes to the Library (most rooms). Pinned so largest-remainder can never hand the Gym 2. */
var SUP_PIN = { lib: 3, gym: 1, art: 1, caf: 2, fld: 2 }; /* GGD-89 (Erik t547u): Cafeteria and Storehouse grew to 8 rooms; each yields 2 kits (9 pairs) */
var SUP_RISK = { caf: ['cf_cooler', 'cf_dock', 'cf_bakery'], fld: ['sf_bay', 'sf_lockers'] };
var SUP_FAC = [['lib', 'LIBG', ['dl_safeA', 'dl_safeB']], ['art', 'ARTG', ['am_kiln']], ['caf', 'CAFG', ['cf_staff']], ['fld', 'FLDG', ['sf_coach']], ['gym', 'GYMG', ['gy_annex']]];
var SUP_KITID = { kitA: 'dl_safeA', kitB: 'dl_safeB', kitK: 'am_kiln', kitC: 'cf_staff', kitF: 'sf_coach', kitG: 'gy_annex' };
var SUP_OLDSAFE = { dl_safeA: 'gauze', dl_safeB: 'tape', am_kiln: 'gauze', cf_staff: 'tape', sf_coach: 'gauze', gy_annex: 'tape' };
function supRooms() {
  var G = { lib: typeof LIBG !== 'undefined' && LIBG, art: typeof ARTG !== 'undefined' && ARTG, caf: typeof CAFG !== 'undefined' && CAFG, fld: typeof FLDG !== 'undefined' && FLDG, gym: typeof GYMG !== 'undefined' && GYMG }, o = {};
  SUP_FAC.forEach(function (f) { o[f[0]] = G[f[0]] ? Object.keys(G[f[0]]).length : 0; });
  return o;
}
function supPairs() {
  if (SUP_PIN) { var pin = {}; SUP_FAC.forEach(function (f) { pin[f[0]] = SUP_PIN[f[0]] | 0; }); return pin; }
  var R = supRooms(), tot = 0, out = {}, rem = [], used = 0;
  SUP_FAC.forEach(function (f) { tot += R[f[0]]; });
  SUP_FAC.forEach(function (f) { var q = tot ? SUP_PAIRS * R[f[0]] / tot : 0, n = Math.max(1, Math.floor(q)); out[f[0]] = n; used += n; rem.push([q - Math.floor(q), f[0]]); });
  rem.sort(function (a, b) { return b[0] - a[0]; });
  for (var i = 0; used < SUP_PAIRS && i < rem.length; i++) { out[rem[i][1]]++; used++; }
  return out;
}
function supFacOf(cab) { var w = wkitWallById(cab); if (w) return w.go; for (var i = 0; i < SUP_FAC.length; i++) if (SUP_FAC[i][2].indexOf(cab) >= 0) return SUP_FAC[i][0]; return null; }
function supSafeTaken(cab) {
  var kid = null; Object.keys(SUP_KITID).forEach(function (k) { if (SUP_KITID[k] === cab) kid = k; });
  var S = null; try { S = { lib: libS, art: artS, caf: cafS, fld: fldS, gym: gymS }[supFacOf(cab)](); } catch (e) {}
  return !!(S && S.kit && kid && S.kit[kid] && !S.kit[kid].length);
}
function supShuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function supRoll() {
  var P = supPairs(), lay = {}, walls = (typeof WKIT_TABLE !== 'undefined' && WKIT_TABLE.wall) || [];
  SUP_FAC.forEach(function (f) {
    var fac = f[0], n = P[fac] | 0, had = { gauze: 0, tape: 0 }, slots = [], free = [], need = [], k;
    f[2].forEach(function (cab) { if (supSafeTaken(cab)) had[SUP_OLDSAFE[cab]]++; else slots.push(cab); });
    walls.forEach(function (w) { if (w.go !== fac) return; if (wkitLooted(w.id)) { if (WKIT_STOCK[w.id]) had[WKIT_STOCK[w.id]]++; } else free.push(w.id); });
    for (k = Math.max(0, n - had.gauze); k > 0; k--) need.push('gauze');
    for (k = Math.max(0, n - had.tape); k > 0; k--) need.push('tape');
    supShuffle(need); slots = supShuffle(slots).concat(supShuffle(free));
    for (k = 0; k < need.length && k < slots.length; k++) lay[slots[k]] = need[k];
    /* GGD-89: at least one piece sits in a guarded / patrolled room */
    var RK = SUP_RISK[fac], laid = slots.slice(0, Math.min(need.length, slots.length));
    if (RK && laid.length && !laid.some(function (c) { return RK.indexOf(c) >= 0; })) { var alt = slots.slice(laid.length).filter(function (c) { return RK.indexOf(c) >= 0; })[0], mv = laid.filter(function (c) { return f[2].indexOf(c) < 0; })[0]; if (alt && mv) { lay[alt] = lay[mv]; delete lay[mv]; } }
  });
  return lay;
}
function supLay() {
  if (typeof SAVE === 'undefined' || !SAVE) return {};
  var L = SAVE.supLay;
  if (!L || typeof L !== 'object' || L.v !== 1 || !L.c) { L = SAVE.supLay = { v: 1, c: supRoll() }; try { ev('world:sup:roll:' + Object.keys(L.c).map(function (k) { return k + '=' + L.c[k]; }).join(',')); } catch (e) {} }
  return L.c;
}
function supSafeGive(kitId, kit) { var cab = SUP_KITID[kitId]; if (!cab) return kit && kit.give; var k = supLay()[cab]; return k ? [k] : []; }
function wkitStockedSet() { var o = {}, L = supLay(); Object.keys(L).forEach(function (k) { if (wkitWallById(k)) o[k] = 1; }); return o; }
function wkitIsStocked(id) { return !!(wkitWallById(id) && supLay()[id]); }
function wkitGive(id) {
  if (wkitLooted(id)) return [];
  var k = supLay()[id];
  return k && wkitWallById(id) ? [k] : [];
}
root.FFF_SUP = { pairs: supPairs, rooms: supRooms, lay: supLay, roll: supRoll, safeGive: supSafeGive, kitCab: SUP_KITID, fac: SUP_FAC, legacy: WKIT_STOCK };
function wkitMigrate() {
  var f = {};
  try { f = (typeof v630FindMap === 'function') ? v630FindMap() : (SAVE.find || {}); } catch (e) { f = SAVE.find || {}; }
  var former = (typeof WKIT_TABLE !== 'undefined' && WKIT_TABLE.former) || {};
  Object.keys(former).forEach(function (room) {
    if (room === 'sf_coach') return; /* cabinet is independent; hidden tape is dropped */
    if (wkitMap()[room]) return;
    var spots = former[room] || [], leftover = false, foundAny = false, i, sp;
    for (i = 0; i < spots.length; i++) {
      sp = spots[i];
      if (f[room + ':' + sp.id]) { foundAny = true; continue; }
      leftover = true; break;
    }
    /* Only rooms the player actually searched. Unvisited rooms keep a fresh kit. */
    if (spots.length && !leftover && foundAny) wkitMap()[room] = 1;
  });
  /* Keep the dropped coach table-tape from ever being re-injected as a search. */
  try { f['sf_coach:table'] = f['sf_coach:table'] || 1; } catch (e3) {}
}

function wkitStripFindHi() {
  try { if (SAVE) delete SAVE.findHi; } catch (e) {}
  try { if (typeof ST !== 'undefined' && ST.set) { delete ST.set.findHi; ST.set.findHi = undefined; } } catch (e2) {}
  try { document.documentElement.classList.remove('hi-find'); } catch (e3) {}
}

/* ---------- props ---------- */
function wkitLayer() {
  /* Inside a room, walkers live on #wisp (z-index 2). Door/kit nodes
   * must share that layer so z-index 85/90 sorts behind walkers (100+y).
   * Appending them to #wimap (intDom) puts them in a higher stacking
   * context than #wisp, which hides Ryo/Aoi behind the open door. */
  try { if (typeof layer !== 'undefined' && layer) return layer; } catch (e0) {}
  var sp = document.getElementById('wisp');
  if (sp) return sp;
  try { if (typeof intDom === 'function') return intDom(); } catch (e) {}
  return document.getElementById('wimap');
}
function wkitClearEl(sel) {
  sel = sel || '.wkit, .wkit-door';
  var seen = [], i, L, nodes = [wkitLayer(), document.getElementById('wisp'), document.getElementById('wimap')];
  for (i = 0; i < nodes.length; i++) {
    L = nodes[i];
    if (!L || seen.indexOf(L) >= 0) continue;
    seen.push(L);
    L.querySelectorAll(sel).forEach(function (e) { e.remove(); });
  }
}
function wkitPlaceEl(cls, imgKey, x, y, w, h) {
  var layer = wkitLayer(); if (!layer || !IMG[imgKey]) return null;
  var e = document.createElement('i');
  e.className = cls;
  e.dataset.spr = imgKey;
  e.style.backgroundImage = 'url(' + IMG[imgKey] + ')';
  e.style.left = (x - w / 2) + 'px';
  e.style.top = (y - h) + 'px';
  e.style.width = w + 'px';
  e.style.height = h + 'px';
  e.style.zIndex = String(85);
  layer.appendChild(e);
  return e;
}
function wkitDoorEl(imgKey, wx, wy, ww, wh) {
  var layer = wkitLayer(); if (!layer || !IMG[imgKey]) return null;
  var e = document.createElement('i');
  e.className = 'wkit-door';
  e.dataset.key = imgKey;
  e.style.backgroundImage = 'url(' + IMG[imgKey] + ')';
  e.style.left = wx + 'px';
  e.style.top = wy + 'px';
  e.style.width = ww + 'px';
  e.style.height = wh + 'px';
  /* Wall layer \u2014 always behind walkers (walker z is 100+y). */
  e.style.zIndex = '90';
  layer.appendChild(e);
  return e;
}

function wkitHideFloorBox() {
  if (typeof W !== 'undefined' && W.libKit && W.libKit.el) {
    try { W.libKit.el.remove(); } catch (e) {}
    W.libKit = null;
  }
  var layer = wkitLayer();
  if (layer) layer.querySelectorAll('.lkit').forEach(function (e) { e.remove(); });
}

function wkitIdleSprite(def) {
  /* Wall kits are baked into the room background \u2014 no idle overlay, no glow. */
  wkitClearEl('.wkit');
  wkitClearEl('.wkit-door');
  W._wkitEl = null;
  W._wkitDoor = null;
}

function wkitSetSprite(key, def) {
  var w = (key === 'wkit_closed') ? 42 : 68, h = 47;
  /* Keep the closed body's left edge fixed when the door swings out to the right. */
  var x = def.kit[0] + (w - 42) / 2;
  wkitClearEl('.wkit');
  W._wkitEl = wkitPlaceEl('wkit', key, x, def.kit[1], w, h);
}

function wkitSetDoor(roomId, state) {
  wkitClearEl('.wkit-door');
  if (!state) return;
  var meta = wkitCabMeta(roomId), st = meta && meta.states && meta.states[state];
  if (!st) return;
  var key = st.img || ('wkitcab_' + (roomId === 'room' ? 'int_room' : roomId) + '_' + state);
  W._wkitDoor = wkitDoorEl(key, st.world[0], st.world[1], st.world_size[0], st.world_size[1]);
}

/* ---------- current room def ---------- */
function wkitKind() {
  if (!W.inside) return null;
  var id = W.inside.id;
  if (wkitWallById(id)) return 'wall';
  if (wkitSafeById(id)) return 'safe';
  if (id === 'room') return 'nurse';
  return null;
}
function wkitDefNow() {
  if (!W.inside) return null;
  var id = W.inside.id, w = wkitWallById(id), s = wkitSafeById(id);
  if (w) return { kind: 'wall', id: id, face: w.face, dir: w.dir, kit: w.kit, stand: w.stand, name: w.n };
  if (s) return { kind: 'safe', id: id, face: 'back', dir: 3, kit: s.stand, stand: s.stand, r: s.r || s.cab_world, name: s.id, kitId: s.kitId };
  if (id === 'room') {
    var cab = wkitCabMeta('room') || {};
    var sp = (INT.room && INT.room.spots || []).filter(function (q) { return q.id === 'cabinet'; })[0];
    var stand = (sp && sp.at) || cab.stand || [93, 144];
    var r = (sp && sp.r) || cab.cab_world;
    return { kind: 'nurse', id: 'room', face: 'back', dir: 3, kit: stand, stand: stand, r: r, name: 'White cabinet' };
  }
  return null;
}

function wkitBakedSrc(id) {
  return (typeof IMG !== 'undefined' && IMG['wkitbg_' + id]) || null;
}
function wkitApplyBakedBg(id) {
  var D, m, src;
  try {
    D = typeof INT !== 'undefined' && INT[id];
    src = wkitBakedSrc(id);
    m = (typeof intDom === 'function' && intDom()) || document.getElementById('wimap');
    if (D && src && m && !D.tiles && m.dataset && m.dataset.int === id) {
      m.style.backgroundImage = 'url(' + src + ')';
    }
  } catch (e) {}
}

function wkitOnEnter() {
  try { if (W.inside && W.inside.id) wkitApplyBakedBg(W.inside.id); } catch (eB) {}
  try { wkitPreload(); } catch (eP) {}
  wkitStripSearches();
  wkitHideFloorBox();
  wkitClearEl();
  W._wkitEl = null; W._wkitDoor = null;
  if (W.kit && W.kit.phase && W.kit.room && W.inside && W.kit.room !== W.inside.id) wkitEnd(false);
  var def = wkitDefNow();
  if (!def) return;
  if (def.kind === 'wall') wkitIdleSprite(def);
}

/* ---------- reach animation ---------- */
function wkitReachKey(dir, pose) { return 'wkitryo_' + wkitFaceName(dir) + '_' + pose; }

/* the cabinet / box search poses and the bandage / potion craft frames are cells of the code-painted sheets ryo_kit / ryo_craft (the worn outfit's
 * sheet via ofApply), never a separate image per pose: wkitSpr(key) maps the old pose key to {src, cols, rows, col, row, h} (tools/ryoaoi/actkit.js) */
var WKIT_KIT_COL = { stand: 0, open: 1, reach: 2, pocket: 3, lift: 4, pull: 5 }, WKIT_KIT_ROW = { left: 0, right: 1, back: 2 };
function wkitSpr(key) {
  var m = /^wkitryo_(left|right|back)_(\w+)$/.exec(key || '');
  if (m) { if (!IMG.ryo_kit || WKIT_KIT_COL[m[2]] == null) return null; return { src: IMG.ryo_kit, cols: 6, rows: 3, col: WKIT_KIT_COL[m[2]], row: WKIT_KIT_ROW[m[1]], ch: 368, fh: 352 }; }
  m = /^wkitcraft_(pot_)?([1-8])$/.exec(key || '');
  if (m) { if (!IMG.ryo_craft) return null; return { src: IMG.ryo_craft, cols: 8, rows: 2, col: +m[2] - 1, row: m[1] ? 1 : 0, ch: 272, fh: 256 }; }
  return null;
}
/* element size of a sheet pose at scale k: the 192 x fh frame inside the 208 x ch cell is drawn at the walker's own scale (SPW x SPH for 192 x 256), like frameBg */
function wkitSprBox(sp, k) { var kk = k || 1, w = (typeof SPW !== 'undefined' ? SPW : 65) * kk, h = (typeof SPH !== 'undefined' ? SPH : 86) * kk * sp.fh / 256; return [w, h]; }
function wkitSprPaint(el, sp, w, h) {
  var sc = w / 192, sv = h / sp.fh, st = el.style, bs = (sp.cols * 208 * sc) + 'px ' + (sp.rows * sp.ch * sv) + 'px', bp = (typeof dpx === 'function' ? dpx(-(sp.col * 208 + 8) * sc) : -(sp.col * 208 + 8) * sc) + 'px ' + (typeof dpx === 'function' ? dpx(-(sp.row * sp.ch + 8) * sv) : -(sp.row * sp.ch + 8) * sv) + 'px';
  if (st.backgroundSize !== bs) st.backgroundSize = bs;
  if (st.backgroundPosition !== bp) st.backgroundPosition = bp;
}
function wkitApplyPoseImg(s, key) {
  var sp = wkitSpr(key);
  if (!s || !s.el || !sp) return false;
  var st = s.el.style, bx = wkitSprBox(sp, s.k);
  if (s.el.getAttribute('data-act')) s.el.removeAttribute('data-act'); /* actPaint keys its image on data-act: let it put its own sheet back if an action is still running */
  st.backgroundImage = 'url(' + sp.src + ')';
  st.backgroundRepeat = 'no-repeat';
  st.width = bx[0] + 'px';
  st.height = bx[1] + 'px';
  wkitSprPaint(s.el, sp, bx[0], bx[1]);
  return true;
}

function wkitSetReachPose(dir, pose) {
  var s = W.ryo, key = wkitReachKey(dir, pose);
  if (!s || !s.el) return;
  s.dir = dir; s.moving = false; s.run = false; s.v = 0;
  /* Aoi can lead, but there is no Aoi reach sheet \u2014 keep her own facing pose. */
  if (wkitLeadWho() !== 'ryo') {
    if (s._wkitPose) delete s._wkitPose;
    if (typeof place === 'function') place(s, 0);
    return;
  }
  if (!wkitSpr(key)) return;
  s._wkitPose = key;
  wkitApplyPoseImg(s, key);
  if (typeof place === 'function') place(s, 0);
}

function wkitClearPose() {
  var s = W.ryo;
  if (!s || !s.el) return;
  if (s._wkitPose) {
    delete s._wkitPose;
    s.sheet = null; s._shk = null; s._tf = null;
    /* the pose boxes are taller than the walker (kit 352 px frames): give the walker its own box back, else the shadow and the sheet sit off the feet */
    var kk = s.k || 1; s.el.style.width = (typeof SPW !== 'undefined' ? SPW : 65) * kk + 'px'; s.el.style.height = (typeof SPH !== 'undefined' ? SPH : 86) * kk + 'px';
    if (typeof place === 'function') place(s, 0);
  }
}

function wkitEnd(keepBusy) {
  wkitClearPose();
  wkitSetDoor(W.inside && W.inside.id, null);
  var def = wkitDefNow();
  if (def && def.kind === 'wall') wkitIdleSprite(def);
  W.kit = null;
  if (!keepBusy) W.busy = false;
}

function wkitEmptyMsg(kind) {
  /* Safe cabinets: no message (toast backstop already silenced the old line; t_toast expects silence).
   * Wall kits replace searches: existing sayCh empty line. Nurse keeps its own dialog. */
  if (kind !== 'wall') return;
  try {
    if (typeof sayCh === 'function') sayCh((typeof SAY !== 'undefined' && SAY.hint && SAY.hint.nothing_else) || 'Nothing else here.', 'Nothing else here.');
  } catch (e) {}
}

function wkitGrantWall(def) {
  var got = wkitGive(def.id);
  wkitMark(def.id);
  ev('world:wkit:' + def.id + ':' + (got.join(',') || 'empty'));
  if (!got.length) { wkitEmptyMsg('wall'); return; }
  got.forEach(function (k) { if (typeof phMatAdd === 'function') phMatAdd(k, 1); });
  try { if (typeof hud === 'function') hud(); } catch (eH) {}
  try { if (typeof W !== 'undefined') W.noPickOnce = 1; } catch (e) {}
  /* v6.5.36: no Found-card dialog; phMatAdd already fires matFlo. */
}

function wkitGrantSafe(def) {
  W._wkitGranting = 1;
  try {
    var fn = { dl_safeA: typeof libKit === 'function' && libKit, dl_safeB: typeof libKit === 'function' && libKit,
      am_kiln: typeof artKit === 'function' && artKit, cf_staff: typeof cafKit === 'function' && cafKit,
      sf_coach: typeof fldKit === 'function' && fldKit, gy_annex: typeof gymKit === 'function' && gymKit }[def.id];
    if (fn) fn(def.kitId);
    else if (typeof phOpenKit === 'function') ev('world:wkit:safe:missingfn:' + def.id);
  } finally { W._wkitGranting = 0; }
}

function wkitGrantNurse() {
  W._wkitGranting = 1;
  try { if (typeof n9Cabinet === 'function') n9Cabinet(); }
  finally { W._wkitGranting = 0; }
}

function wkitDoorState(kind, i, empty) {
  var def = W.kit && W.kit.def;
  if (wkitIsBackWall(def)) {
    if (empty) return [null, 'crack', 'swing1', 'swing3', 'open_empty', 'close1', null][i] || null;
    return [null, 'crack', 'swing1', 'swing2', 'swing3', 'open_items', 'open_empty', 'close2', null][i] || null;
  }
  if (empty) return i >= 1 ? 'open_empty' : null;
  return i === 1 ? 'ajar' : (i === 2 ? 'open_items' : (i === 3 || i === 4 ? 'open_empty' : null));
}
function wkitPoseName(i, empty) {
  var def = W.kit && W.kit.def;
  if (wkitIsBackWall(def)) {
    if (empty) return ['stand', 'lift', 'pull', 'reach', 'reach', 'pocket', 'stand'][i] || 'stand';
    return ['stand', 'lift', 'pull', 'pull', 'reach', 'reach', 'pocket', 'lift', 'stand'][i] || 'stand';
  }
  if (empty) return i === 1 || i === 2 ? 'open' : 'stand';
  return ['stand', 'open', 'reach', 'pocket', 'stand', 'stand'][i] || 'stand';
}
function wkitApplyBeat() {
  var st = W.kit, def, beats, i, empty, doneAt;
  if (!st || st.phase !== 'anim') return;
  def = st.def; empty = !!st.empty;
  if (wkitIsBackWall(def)) {
    beats = empty ? WKIT_BACK_EMPTY_BEATS : WKIT_BACK_BEATS;
    doneAt = empty ? WKIT_BACK_EMPTY_MS : WKIT_BACK_MS;
  } else {
    beats = empty ? WKIT_EMPTY_BEATS : WKIT_BEATS;
    doneAt = empty ? WKIT_EMPTY_MS : WKIT_TOTAL_MS;
  }
  i = 0;
  while (i + 1 < beats.length && st.t >= beats[i + 1]) i++;
  if (st.beat !== i) {
    var _prevBeat = st.beat;
    st.beat = i;
    wkitSetReachPose(def.dir, wkitPoseName(i, empty));
    wkitSetDoor(def.id, wkitDoorState(def.kind, i, empty));
    if (i === 1 && _prevBeat < 1) {
      try {
        var _au = (typeof AU !== 'undefined' && AU) || root.AUDIO;
        if (_au && _au.play) _au.play('kit_open', { gain: 0.9 });
      } catch (eS) {}
      ev('world:wkit:snd:kit_open:' + (def.kind || '') + ':' + def.id);
    }
  }
  if (st.t >= doneAt) wkitFinish();
}
function wkitFinish() {
  var st = W.kit; if (!st) return;
  var def = st.def, empty = !!st.empty, kind = def.kind;
  /* Snap to the last closed pose, then grant / existing dialog. */
  wkitSetDoor(def.id, null);
  if (kind === 'wall') wkitIdleSprite(def);
  wkitClearPose();
  W.kit = null;
  W.busy = false;
  if (kind === 'wall') {
    if (empty) { wkitMark(def.id); wkitEmptyMsg('wall'); }
    else wkitGrantWall(def);
  } else if (kind === 'safe') {
    if (empty) { ev('world:wkit:safe:empty:' + def.id); }
    else wkitGrantSafe(def);
  } else if (kind === 'nurse') {
    wkitGrantNurse();
  }
}

function wkitSkip() {
  if (!W.kit || W.kit.phase !== 'anim') return;
  W.kit.t = 1e9;
  wkitApplyBeat();
}

function wkitLeadWho() {
  return (W.ryo && W.ryo.el && W.ryo.el.dataset.who) || (typeof SAVE !== 'undefined' && SAVE.act) || 'ryo';
}

/* In range: already within tap reach of the stand, OR already closer to the
 * fixture than the stand is (so we never walk or snap backward). */
function wkitInRange(def, x, y) {
  var reach = (typeof SNK !== 'undefined' && SNK.tapReach) || 80;
  if (def && def.kind === 'wall') reach = (def.face === 'back') ? 10 : 18;
  var st = def.stand, dStand = Math.hypot((x || 0) - st[0], (y || 0) - st[1]);
  if (dStand <= reach) return true;
  var fx, fy;
  if (def.kind === 'wall' && def.kit) { fx = def.kit[0]; fy = def.kit[1]; }
  else if (def.r) { fx = (def.r[0] + def.r[2]) / 2; fy = def.r[3]; }
  else return false;
  var dFix = Math.hypot(x - fx, y - fy);
  var standToFix = Math.hypot(st[0] - fx, st[1] - fy);
  return dFix <= standToFix + 10;
}
function wkitNurseIsEmpty() {
  try { return !(SAVE.cabR || (SAVE.sc && SAVE.sc.dress === 'fetch')); } catch (e) { return false; } /* v6565-nursecab: no timer */
}

function wkitStartAnim(def, empty) {
  /* Stay exactly where the opener is standing. Only face the fixture. */
  if (W.ryo) { W.ryo.dir = def.dir; W.ryo.moving = false; W.ryo.v = 0; W.ryo.run = false; }
  W.path = []; W.arrive = null; W.run = false;
  W.busy = true;
  W.kit = { phase: 'anim', room: def.id, def: def, empty: !!empty, t: 0, beat: -1 };
  ev('world:wkit:anim:' + def.kind + ':' + def.id + (empty ? ':empty' : ''));
  wkitApplyBeat();
}

function wkitBegin(run) {
  var def = wkitDefNow(); if (!def) return false;
  if (W.kit && W.kit.phase) return true;
  if (W.craft && W.craft.phase) return true;
  var empty = false;
  if (def.kind === 'wall') empty = !wkitGive(def.id).length;
  else if (def.kind === 'safe') {
    /* Already emptied in this save? S.kit[id] = [] after phOpenKit. */
    empty = wkitSafeIsEmpty(def);
  }
  /* Nurse always plays the reach; its own dialog handles cooldown / lesson. */
  if (def.kind === 'nurse') empty = wkitNurseIsEmpty();
  W.kit = { phase: 'walk', room: def.id, def: def, empty: empty, t: 0 };
  ev('world:wkit:walk:' + def.id);
  if (wkitInRange(def, W.ryo.x, W.ryo.y)) { wkitStartAnim(def, empty); return true; }
  var ok = false;
  try { ok = walkTo(def.stand[0], def.stand[1], true, !!run); } catch (e) { ok = false; }
  /* Path failed: reach from here. Never snap backward to the stand point. */
  if (!ok) { W.path = []; wkitStartAnim(def, empty); }
  return true;
}

function wkitSafeIsEmpty(def) {
  try {
    var stores = {
      dl_safeA: typeof libS === 'function' && libS(),
      dl_safeB: typeof libS === 'function' && libS(),
      am_kiln: typeof artS === 'function' && artS(),
      cf_staff: typeof cafS === 'function' && cafS(),
      sf_coach: typeof fldS === 'function' && fldS(),
      gy_annex: typeof gymS === 'function' && gymS()
    };
    var S = stores[def.id];
    if (!S || !S.kit) return false;
    /* v6.5.36: if this cabinet has a kitId, only that slot counts (dl_safeA kitA and dl_safeB kitB share libS().kit). */
    if (def.kitId) return !!(S.kit[def.kitId] && !S.kit[def.kitId].length);
    var ids = Object.keys(S.kit), i;
    for (i = 0; i < ids.length; i++) if (S.kit[ids[i]] && !S.kit[ids[i]].length) return true;
    return false;
  } catch (e) { return false; }
}

function wkitTick(dt) {
  var st = W.kit; if (!st) return;
  if (!W.inside || W.inside.id !== st.room) { wkitEnd(false); return; }
  if (st.phase === 'walk') {
    var def = st.def;
    if (wkitInRange(def, W.ryo.x, W.ryo.y) || (!W.ryo.moving && !W.path)) wkitStartAnim(def, st.empty);
    return;
  }
  if (st.phase === 'anim') { st.t += (dt * 1000); wkitApplyBeat(); }
}

function wkitHit(p) {
  var def = wkitDefNow(); if (!def) return false;
  var pad = ((typeof SNK !== 'undefined' && SNK.tapPx) || 30) / (W.S || 1);
  var box, rec, st;
  if (def.kind === 'wall') {
    rec = wkitWallById(def.id) || {};
    st = rec.states && (rec.states.open_items || rec.states.ajar || rec.states.open_empty);
    if (st && st.world && st.world_size) {
      box = [st.world[0] - pad, st.world[1] - pad,
             st.world[0] + st.world_size[0] + pad, st.world[1] + st.world_size[1] + pad];
    } else {
      box = [def.kit[0] - 16 - pad, def.kit[1] - 42 - pad, def.kit[0] + 16 + pad, def.kit[1] + pad];
    }
  }
  else if (def.r) box = [def.r[0] - pad, def.r[1] - pad, def.r[2] + pad, def.r[3] + pad];
  else box = [def.stand[0] - 30 - pad, def.stand[1] - 80 - pad, def.stand[0] + 30 + pad, def.stand[1] + pad];
  return p.x >= box[0] && p.x <= box[2] && p.y >= box[1] && p.y <= box[3];
}
function wkitOnTap(e) {
  if (!W.on || W.busy || W.dlg || W.pan || W.scr || W.cut || W.paused || W.fading) return false;
  if (W.craft && W.craft.phase) return false;
  if (W.kit && W.kit.phase) return false;
  if (!wkitKind()) return false;
  var p; try { p = toWorld(e); } catch (err) { return false; }
  if (!wkitHit(p)) return false;
  var run = false;
  try {
    var now = performance.now(), lt = W.lastTap;
    run = !!(lt && now - lt.t < 320 && Math.hypot(e.clientX - lt.x, e.clientY - lt.y) < 56);
    W.lastTap = run ? null : { t: now, x: e.clientX, y: e.clientY };
  } catch (e1) {}
  return wkitBegin(run);
}

/* ---------- craft ---------- */
function craftItemMs(i) {
  var v = CRAFT_ITEM_MS[Math.min(i, CRAFT_ITEM_MS.length - 1)];
  return Math.max(500, v | 0);
}
function craftChipEl() {
  var host = document.getElementById('world') || document.body;
  var el = document.getElementById('wcraftchip');
  if (!el) { el = document.createElement('div'); el.id = 'wcraftchip'; host.appendChild(el); }
  else if (el.parentNode !== host) host.appendChild(el);
  return el;
}
var _craftChipSig = '';
function craftPaintChip() {
  try { var _cs = (typeof SAVE !== 'undefined' && SAVE && SAVE.craft) ? JSON.stringify(SAVE.craft) : ''; if (_cs && _cs === _craftChipSig && document.getElementById('craftChip')) return; _craftChipSig = _cs; } catch (eCC) {}
  var st = W.craft; if (!st) return;
  var el = craftChipEl();
  var n = Math.min(st.q, (st.done | 0) + (st.phase === 'play' ? 1 : 0));
  if (st.phase === 'done' || st.phase === 'fade') n = st.done | 0;
  var last = n >= st.q;
  el.className = 'on' + (last ? ' gold' : '');
  el.innerHTML = '<i class="ic"></i><b>' + n + '/' + st.q + '</b>';
  var s = W.ryo, host = document.getElementById('world') || document.body;
  if (s && s.el) {
    var rec = s.el.getBoundingClientRect(), box = host.getBoundingClientRect();
    el.style.position = 'absolute';
    el.style.zIndex = '40';
    el.style.left = Math.round(rec.left - box.left + rec.width / 2) + 'px';
    el.style.top = Math.round(rec.top - box.top - 6) + 'px';
    el.style.transform = 'translate(-50%, -100%)';
  }
}
function craftFadeChip() {
  var el = document.getElementById('wcraftchip'); if (!el) return;
  el.classList.add('out'); el.classList.remove('on');
  setTimeout(function () { if (el.parentNode) el.remove(); }, 450);
}
function craftSetFrame(i) {
  var s = W.ryo, key = 'wkitcraft_' + (i + 1);
  if (!s || !s.el) return;
  s.moving = false; s.run = false; s.v = 0; s.dir = 0;
  if (wkitLeadWho() !== 'ryo') {
    if (s._wkitPose) delete s._wkitPose;
    if (typeof place === 'function') place(s, 0);
    return;
  }
  if (!wkitSpr(key)) return;
  s._wkitPose = key;
  wkitApplyPoseImg(s, key);
  if (typeof place === 'function') place(s, 0);
}
function craftPlay(name) {
  try { if (AU && AU.play) AU.play(name, { gain: 0.9 }); } catch (e) {}
}
function craftNeedOf(id) {
  return id === 'potion' ? [['leaf', 1], ['ginger', 1]] : [['gauze', 1], ['tape', 1]];
}
function craftFinishOne(id) {
  var need = craftNeedOf(id), out = id === 'potion' ? 'potion' : 'dress';
  need.forEach(function (n) { if (typeof phMatAdd === 'function') phMatAdd(n[0], -n[1]); });
  SAVE.heal = SAVE.heal || [];
  SAVE.heal.push(out);
  try { save(); } catch (e) {}
  try { hud(); } catch (e2) {}
  ev('world:phone:craft:' + out + ':1');
}
function craftStartItem() {
  var st = W.craft; if (!st) return;
  st.itemT = 0; st.frame = 0; st.seated = 0; st.itemMs = craftItemMs(st.done);
  craftSetFrame(0);
  craftPlay('craft_wrap');
  craftPaintChip();
}
function craftEndAll() {
  var st = W.craft; if (!st) return;
  W.craft.phase = 'fade';
  wkitClearPose();
  W.busy = false;
  craftPaintChip();
  setTimeout(function () { craftFadeChip(); if (W.craft && W.craft.phase === 'fade') W.craft = null; }, 500);
}
function craftAdvanceItem() {
  var st = W.craft; if (!st) return;
  craftFinishOne(st.id);
  st.done++;
  ev('world:craft:item:' + st.done + '/' + st.q);
  if (st.done >= st.q) { craftEndAll(); return; }
  craftStartItem();
}
function craftTick(dt) {
  var st = W.craft; if (!st) return;
  if (st.phase === 'fade' || st.phase === 'hold') return;
  if (craftIsSpotted()) { craftInterrupt(); return; }
  st.itemT += dt * 1000;
  var fr = Math.min(CRAFT_FRAMES - 1, Math.floor((st.itemT / st.itemMs) * CRAFT_FRAMES));
  if (fr !== st.frame) {
    st.frame = fr;
    craftSetFrame(fr);
    if (fr === CRAFT_SEAL && !st.seated) { st.seated = 1; craftPlay('craft_finish'); }
  }
  craftPaintChip();
  if (st.itemT >= st.itemMs) craftAdvanceItem();
}
function craftSkip() {
  var st = W.craft; if (!st || st.phase !== 'play') return;
  if (craftIsSpotted()) return;
  /* Finish the current item (if mid-way) and every remaining one instantly. */
  while (W.craft && W.craft.phase === 'play' && W.craft.done < W.craft.q) craftAdvanceItem();
}
function craftInterrupt() {
  var st = W.craft; if (!st || st.phase !== 'play') return;
  ev('world:craft:interrupt:' + st.done + '/' + st.q);
  W.craft.phase = 'fade';
  W.craft.spotted = 1;
  wkitClearPose();
  W.busy = false;
  craftPaintChip();
  /* Chip stays, then fades. */
  setTimeout(function () { craftFadeChip(); if (W.craft && W.craft.spotted) W.craft = null; }, 900);
}
function craftIsSpotted() {
  if (W.ambOn || W.dgFight || W.forced || W.cut) return true;
  var list = [], i, q;
  try { list = (typeof ambList === 'function') ? ambList() : (W.inside ? (W.dgF || []) : (W.roam || [])); } catch (e) { list = W.dgF || W.roam || []; }
  for (i = 0; i < list.length; i++) {
    q = list[i];
    if (!q) continue;
    if (q.st === 'alert' || q.st === 'chase' || q.st === 'force' || q.st === 'emerge' || q.st === 'fight') return true;
  }
  return false;
}
function craftStart(id, q) {
  if (!(q > 0)) return;
  W.path = []; W.arrive = null; W.run = false;
  if (W.ryo) { W.ryo.moving = false; W.ryo.v = 0; W.ryo.run = false; }
  W.busy = true;
  W.craft = { phase: 'play', id: id, q: q, done: 0, itemT: 0, frame: 0, spotted: 0 };
  ev('world:craft:start:' + id + ':' + q);
  craftStartItem();
}

/* ---------- wrappers ---------- */
function wkitWrapGoes() {
  function wrap(fn) {
    if (typeof fn !== 'function') return fn;
    return function () {
      var r = fn.apply(this, arguments);
      try { wkitOnEnter(); } catch (e) {}
      return r;
    };
  }
  if (typeof libGo === 'function') libGo = wrap(libGo);
  if (typeof artGo === 'function') artGo = wrap(artGo);
  if (typeof cafGo === 'function') cafGo = wrap(cafGo);
  if (typeof fldGo === 'function') fldGo = wrap(fldGo);
  if (typeof gymGo === 'function') gymGo = wrap(gymGo);
  if (typeof intGo === 'function') intGo = wrap(intGo);
}

/* phOpenKit: skip the pick-crouch. Grants + Found cards stay. hideKitSprite is now a no-op. */
if (typeof v630ShowMats === 'function') {
  var v630ShowMats32 = v630ShowMats;
  v630ShowMats = function (kinds, where) {
    var no = W.noPickOnce || W._wkitGranting;
    W.noPickOnce = 0;
    if (!no) return v630ShowMats32(kinds, where);
    var act = typeof actPlay === 'function' ? actPlay : null;
    if (act) {
      actPlay = function () { return false; };
      try { return v630ShowMats32(kinds, where); }
      finally { actPlay = act; }
    }
    return v630ShowMats32(kinds, where);
  };
  if (typeof window !== 'undefined') window.v630ShowMats = v630ShowMats;
}

function wkitWrapKitFns() {
  function wrap(fn, roomId) {
    if (typeof fn !== 'function') return fn;
    return function (id) {
      if (W._wkitGranting || (typeof root !== 'undefined' && root.FFF_FAST_KIT)) return fn.apply(this, arguments);
      var def = wkitDefNow();
      if (!def || def.id !== roomId) return fn.apply(this, arguments);
      /* World use (tag): play the reach, then grant. */
      wkitBegin(false);
      /* If we are already in reach, anim is running; grant happens at the end. */
      return;
    };
  }
  if (typeof libKit === 'function') {
    var libKit0 = libKit;
    libKit = function (id) {
      var rid = (W.inside && W.inside.id) || '';
      if (W._wkitGranting || (root && root.FFF_FAST_KIT)) return libKit0(id);
      if (rid === 'dl_safeA' || rid === 'dl_safeB') { wkitBegin(false); return; }
      return libKit0(id);
    };
  }
  if (typeof artKit === 'function') {
    var artKit0 = artKit;
    artKit = function (id) {
      if (W._wkitGranting || (root && root.FFF_FAST_KIT)) return artKit0(id);
      if (W.inside && W.inside.id === 'am_kiln') { wkitBegin(false); return; }
      return artKit0(id);
    };
  }
  if (typeof cafKit === 'function') {
    var cafKit0 = cafKit;
    cafKit = function (id) {
      if (W._wkitGranting || (root && root.FFF_FAST_KIT)) return cafKit0(id);
      if (W.inside && W.inside.id === 'cf_staff') { wkitBegin(false); return; }
      return cafKit0(id);
    };
  }
  if (typeof fldKit === 'function') {
    var fldKit0 = fldKit;
    fldKit = function (id) {
      if (W._wkitGranting || (root && root.FFF_FAST_KIT)) return fldKit0(id);
      if (W.inside && W.inside.id === 'sf_coach') { wkitBegin(false); return; }
      return fldKit0(id);
    };
  }
  if (typeof gymKit === 'function') {
    var gymKit0 = gymKit;
    gymKit = function (id) {
      if (W._wkitGranting || (root && root.FFF_FAST_KIT)) return gymKit0(id);
      if (W.inside && W.inside.id === 'gy_annex') { wkitBegin(false); return; }
      return gymKit0(id);
    };
  }
  if (typeof n9Cabinet === 'function') {
    var n9Cabinet32 = n9Cabinet;
    n9Cabinet = function () {
      if (W._wkitGranting || (root && root.FFF_FAST_KIT)) return n9Cabinet32();
      if (W.inside && W.inside.id === 'room' && ((SAVE.sc && SAVE.sc.dress === 'fetch') || SAVE.cabR)) { wkitBegin(false); return; } /* v6564-craft: the reach animation plays for the dressing lesson; v6565-nursecab: and for a waiting quest restock */
      return n9Cabinet32();
    };
  }
}

if (typeof phDoCraft === 'function') {
  var phDoCraft32 = phDoCraft;
  phDoCraft = function (id) {
    var lesson = W.v630Lesson === id;
    if (id !== 'potion' && dressRoom() < 1) { toast('Dressing bag is full (' + DRESS_CAP + '). Use one first.'); ev('world:craft:cap'); return; }
    if (lesson) return phDoCraft32(id);
    var key = id === 'potion' ? 'potion' : 'dress';
    if (!(SAVE.craft && SAVE.craft[key])) return phDoCraft32(id);
    var q = Math.max(1, (W.phQty && W.phQty[id]) | 0);
    if (typeof phCraftMax === 'function' && phCraftMax(craftNeedOf(id)) < q) return phDoCraft32(id);
    try { if (typeof phClose === 'function') phClose(); } catch (e) {}
    W.paused = false; W.dlg = false;
    craftStart(id, q);
  };
}

if (typeof lootBox === 'function') {
  var lootBox32 = lootBox;
  lootBox = function (t) {
    if (!t) return false;
    /* Kits and the nurse cabinet must never join the loot-highlight system. */
    var id = t.act && t.act.int;
    if (id === 'cabinet' || (id && /^kit/.test(id)) || t.wkit) return false;
    return lootBox32(t);
  };
}

if (typeof hideKitSprite === 'function') {
  var hideKitSprite32 = hideKitSprite;
  hideKitSprite = function () { wkitHideFloorBox(); try { hideKitSprite32(); } catch (e) {} };
}

var walkTo32 = typeof walkTo === 'function' ? walkTo : null;
if (walkTo32) {
  walkTo = function () {
    if (W.craft && W.craft.phase === 'play') return false;
    if (W.kit && W.kit.phase === 'anim') return false;
    return walkTo32.apply(this, arguments);
  };
}

var onTap32 = onTap;
onTap = function (e) {
  if (W.craft && W.craft.phase === 'play') { craftSkip(); return; }
  if (W.kit && W.kit.phase === 'anim') { wkitSkip(); return; }
  if (W.kit && W.kit.phase === 'walk') return;
  if (wkitOnTap(e)) return;
  return onTap32(e);
};

var follow32 = follow;
follow = function (dt) {
  if (W.kit) wkitTick(dt);
  if (W.craft && W.craft.phase === 'play') craftTick(dt);
  return follow32(dt);
};

/* Unified place(): sit, kit/craft poses, and idle all share the SAME function.
 * v6.5.32 used ay=8 (sprite top at s.y-8 instead of s.y-SPH+4), a ~74px downward
 * jump that looked like a backstep or a vanish. It also replaced `place` in a
 * way that sitHookPlace later restored the original, dropping the kit wrap \u2014
 * after sitting, cabinet/craft poses fought with the walk sheet.
 * This wrap is never uninstalled. sitHookPlace is a no-op. */
var placeCore = place;
place = function (s, bob, extra) {
  if (s && s.sitKey && typeof sitPlace === 'function') { sitPlace(s); return; }
  if (s && s._wkitPose && (IMG[s._wkitPose] || wkitSpr(s._wkitPose)) && s.el) {
    var k = s.k || 1, spr = wkitSpr(s._wkitPose);
    var sz = spr ? wkitSprBox(spr, 1) : (typeof WKIT_POSE_SIZE !== 'undefined' && WKIT_POSE_SIZE[s._wkitPose]) || null;
    var ww = ((sz && sz[0]) || (typeof SPW !== 'undefined' ? SPW : 65)) * k;
    var hh = ((sz && sz[1]) || (typeof SPH !== 'undefined' ? SPH : 86)) * k;
    var y = s.y - hh + 4 - (bob || 0);
    var tf = 'translate3d(' + (s.x - ww / 2).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    s.el.style.width = ww + 'px';
    s.el.style.height = hh + 'px';
    if (spr) wkitSprPaint(s.el, spr, ww, hh);
    s.el._wkitBox = 1;
    s.el.style.zIndex = 100 + Math.round(s.y);
    if (s._tf !== tf) { s._tf = tf; s.el.style.transform = tf; }
    return;
  }
  if (s && s.el && s.el._wkitBox) { s.el._wkitBox = 0; var k2 = s.k || 1; s.el.style.width = (typeof SPW !== 'undefined' ? SPW : 65) * k2 + 'px'; s.el.style.height = (typeof SPH !== 'undefined' ? SPH : 86) * k2 + 'px'; s._tf = null; }
  return placeCore(s, bob, extra);
};
if (typeof sitHookPlace === 'function') {
  sitHookPlace = function (on) { /* no swap \u2014 unified place handles sitKey */ };
}

function wkitPreload() {
  W._wkitIm = W._wkitIm || {};
  [IMG.ryo_kit, IMG.ryo_craft].forEach(function (src) {
    if (!src || W._wkitIm[src]) return;
    var im = new Image();
    im.src = src;
    if (im.decode) try { im.decode().catch(function () {}); } catch (e) {}
    W._wkitIm[src] = im;
  });
}
try { wkitPreload(); } catch (ePre) {}

if (typeof alertOn === 'function') {
  var alertOn32 = alertOn;
  alertOn = function () {
    try { if (W.craft && W.craft.phase === 'play') craftInterrupt(); } catch (e) {}
    return alertOn32.apply(this, arguments);
  };
}

if (typeof load === 'function') {
  var load32 = load;
  load = function () {
    var r = load32.apply(this, arguments);
    try { wkitStripFindHi(); } catch (e) {}
    try { wkitMigrate(); } catch (e2) {}
    try { wkitStripSearches(); } catch (e3) {}
    return r;
  };
}

/* phSaveSet / settings: stop copying findHi (the row is also removed by build.py). */
if (typeof phSaveSet === 'function') {
  var phSaveSet32 = phSaveSet;
  phSaveSet = function () {
    var r = phSaveSet32.apply(this, arguments);
    wkitStripFindHi();
    return r;
  };
}

wkitWrapGoes();
wkitWrapKitFns();
try { wkitStripSearches(); wkitStripFindHi(); } catch (eInit) {}

/* ---------- WORLD_API ---------- */
if (root.WORLD_API) {
  var GO = { lib: typeof libGo === 'function' && libGo, art: typeof artGo === 'function' && artGo,
    caf: typeof cafGo === 'function' && cafGo, fld: typeof fldGo === 'function' && fldGo,
    gym: typeof gymGo === 'function' && gymGo };
  root.WORLD_API.wkitGoX = function (id, at) {
    var w = wkitWallById(id), s = wkitSafeById(id), stand, fn, key;
    W.fading = false; W.dlg = false;
    if (id === 'room' || id === 'nurse') {
      var nstand = (wkitCabMeta('room') && wkitCabMeta('room').stand) || [93, 144];
      if (typeof intGo === 'function') intGo('room', at || [nstand[0], nstand[1] + 50, 3]);
      return W.inside && W.inside.id;
    }
    if (w) { fn = GO[w.go]; stand = w.stand; key = w.key; }
    else if (s) { fn = GO[s.go]; stand = s.stand; key = s.key; }
    else {
      var rr = (typeof WKIT_TABLE !== 'undefined' && WKIT_TABLE.retiredRooms && WKIT_TABLE.retiredRooms[id]) || null;
      if (!rr) return null;
      fn = GO[rr.go]; stand = rr.stand; key = rr.key;
    }
    if (!fn) return null;
    fn(key, at || [stand[0], stand[1] + 40, 3]);
    return W.inside && W.inside.id;
  };
  root.WORLD_API.wkitTapX = function () { return wkitBegin(false); };
  root.WORLD_API.wkitSkipX = function () { wkitSkip(); return !!(W.kit === null || (W.kit && W.kit.phase !== 'anim')); };
  root.WORLD_API.wkitStateX = function () {
    var def = wkitDefNow(), st = W.kit, c = def && def.kind === 'wall' ? wkitGive(def.id) : null;
    return {
      inside: W.inside && W.inside.id,
      kind: def && def.kind,
      looted: def ? wkitLooted(def.id) : false,
      stocked: def && def.kind === 'wall' ? wkitIsStocked(def.id) : null,
      give: c,
      stockedN: Object.keys(wkitStockedSet()).length,
      wallN: ((WKIT_TABLE && WKIT_TABLE.wall) || []).length,
      phase: st && st.phase || null,
      beat: st && st.beat,
      empty: !!(st && st.empty),
      door: (function () { var d = document.querySelector('.wkit-door'); return d && d.dataset ? (d.dataset.key || '') : null; })(),
      kitSpr: (function () { var d = document.querySelector('.wkit'); return d && d.dataset ? (d.dataset.spr || '') : (d ? 'on' : null); })(),
      lead: wkitLeadWho(),
      ryo: W.ryo ? { x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), dir: W.ryo.dir, pose: W.ryo._wkitPose || null } : null,
      findHi: !!(SAVE && SAVE.findHi),
      setFindHi: !!(typeof ST !== 'undefined' && ST.set && ST.set.findHi),
      hiClass: document.documentElement.classList.contains('hi-find'),
      gauzeTapeSpots: (W.inside && INT[W.inside.id] && (INT[W.inside.id].spots || []).filter(function (s) { return s.v630 && (s.v630.kind === 'gauze' || s.v630.kind === 'tape'); }).length) || 0,
      floorKit: !!(W.libKit && W.libKit.el && W.libKit.el.parentNode),
      tagLootNear: !!(document.querySelector('#wtags .wtag.obj.loot.near')),
      tagKitLoot: (function () {
        var n = 0;
        (W.tagL || []).forEach(function (t) { if (t.el && t.el.classList && t.el.classList.contains('loot')) n++; });
        return n;
      })()
    };
  };
  root.WORLD_API.wkitStockedX = function () { return Object.keys(wkitStockedSet()); };
  root.WORLD_API.wkitContentsX = function (id) { return wkitGive(id); };
  root.WORLD_API.wkitTableX = function () { return WKIT_TABLE; };
  root.WORLD_API.craftStartX = function (q, id) {
    q = Math.max(1, q | 0); id = id || 'dress';
    if (typeof phClose === 'function') try { phClose(); } catch (e) {}
    W.paused = false; W.dlg = false;
    craftStart(id, q);
    return true;
  };
  root.WORLD_API.craftSkipX = function () { craftSkip(); return true; };
  root.WORLD_API.craftInterruptX = function () { craftInterrupt(); return true; };
  root.WORLD_API.craftStateX = function () {
    var st = W.craft, chip = document.getElementById('wcraftchip');
    var herbs = (typeof herbN === 'function') ? { gauze: herbN('gauze') | 0, tape: herbN('tape') | 0 } : (SAVE.herbs || {});
    var count = 0;
    (SAVE.heal || []).forEach(function (k) { if (k === 'dress') count++; });
    return {
      phase: st && st.phase || null,
      id: st && st.id, q: st && st.q, done: st && st.done, frame: st && st.frame,
      spotted: !!(st && st.spotted), busy: !!W.busy,
      chip: chip ? { text: (chip.textContent || '').replace(/\s+/g, ''), gold: chip.classList.contains('gold'), on: chip.classList.contains('on') } : null,
      herbs: herbs, dress: count,
      lesson: W.v630Lesson || ''
    };
  };
  if (!root.WORLD_API.INT && typeof INT !== 'undefined') root.WORLD_API.INT = INT;
  if (!root.WORLD_API.saveX) root.WORLD_API.saveX = function () { return SAVE; };
  root.WORLD_API.wkitStripFindHiX = wkitStripFindHi;
  root.WORLD_API.phDoCraft = (typeof phDoCraft === 'function' ? phDoCraft : root.WORLD_API.phDoCraft);
  root.WORLD_API.phOpenKit = (typeof phOpenKit === 'function' ? phOpenKit : root.WORLD_API.phOpenKit);
  root.WORLD_API.n9Cabinet = (typeof n9Cabinet === 'function' ? n9Cabinet : root.WORLD_API.n9Cabinet);
  root.WORLD_API.lootBox = (typeof lootBox === 'function' ? lootBox : root.WORLD_API.lootBox);
}

/* HEALSTYLE_BEGIN v6564-healstyle (preview): chapter healing style. ONE remedy slot whose item follows the chapter
 * (Ch1 Healing Dressing, Ch2 Kampo Potion after Dr. Tsukikage's lesson). Carry cap 5. The lesson converts leftover
 * Ch1 supplies. No new loops: everything here runs on hud() / taps / the scene. */
var HS_CAP = 5;
var HS_REM = {
  dress: { id: 'dress', n: 'Healing Dressing', mats: [['gauze', 1], ['tape', 1]], who: 'Nurse Shiraishi', heal: function () { return '+10 HP'; }, perf: function () { return '+14 HP'; } },
  potion: { id: 'potion', n: 'Kampo Potion', mats: [['leaf', 1], ['ginger', 1]], who: 'Dr. Tsukikage', heal: function () { return '+' + Math.ceil(MAXHP * 0.25) + ' HP'; }, perf: function () { return '+' + Math.ceil(MAXHP * 0.35) + ' HP'; }, pctTxt: '25% max HP \u00b7 perfect 35%' }
};
if (HITEM.potion) { HITEM.potion.pct = 0.25; HITEM.potion.n = 'Kampo Potion'; }
if (HITEM.dress) HITEM.dress.n = 'Healing Dressing';
function hsKey() { var c = SAVE.craft || {}; if ((SAVE.chapter | 0) >= 2 && c.potion) return 'potion'; return c.dress ? 'dress' : ''; }
function hsSvg(k, cls) {
  cls = cls || 'hsic';
  if (k === 'potion') return '<svg class="' + cls + '" viewBox="0 0 40 40" aria-hidden="true"><path d="M15 5h10v4h-10z" fill="#b98a52" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><path d="M16 9h8v5c5 2 8 6 8 11v7a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-7c0-5 3-9 8-11z" fill="#6b3f1f" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><path d="M10.5 24c4 2.4 15 2.4 19 0v8a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#8c5a2b"/><rect x="12" y="21" width="16" height="10" rx="2" fill="#efe4c8" stroke="#14110d" stroke-width="1.6"/><path d="M20 30c-3-2-5-4-5-6.5 2 .4 3.4-.6 3.6-2 1 .9 1.8.9 2.8 0 .2 1.4 1.6 2.4 3.6 2-.1 2.5-2 4.5-5 6.5z" fill="#5f9e4a" stroke="#14110d" stroke-width="1.2" stroke-linejoin="round"/><path d="M20 29.5v-6" stroke="#cfe8a8" stroke-width="1"/><path d="M18 12.5h4" stroke="#f0c890" stroke-width="1.4"/><path d="M27 17c1.4 1.3 2.2 3 2.4 5" stroke="#d9a868" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
  return '<svg class="' + cls + '" viewBox="0 0 40 40" aria-hidden="true"><path d="M7 15c0-4 3-6 7-6h12c4 0 7 2 7 6v10c0 4-3 6-7 6H14c-4 0-7-2-7-6z" fill="#f4f1ea" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><path d="M7 20h26" stroke="#d8d1c0" stroke-width="1.4"/><path d="M12 9v22M17 9v22M23 9v22M28 9v22" stroke="#e2dccd" stroke-width="1"/><rect x="15" y="11" width="10" height="18" rx="2" fill="#7ecfc6" stroke="#14110d" stroke-width="1.8" transform="rotate(-18 20 20)"/><path d="M16.5 17l7-2.3M17.6 20.4l7-2.3M18.7 23.8l7-2.3" stroke="#2f7f78" stroke-width="1.1" transform="rotate(-18 20 20) rotate(18 20 20)"/><path d="M17 18.5h6M17 21.5h6" stroke="#e84a4a" stroke-width="2.2" stroke-linecap="round"/><path d="M20 15.5v9" stroke="#e84a4a" stroke-width="2.2" stroke-linecap="round"/></svg>';
}
function hsCss() {
  if (document.getElementById('hscss')) return;
  var s = document.createElement('style'); s.id = 'hscss';
  s.textContent = '#wbag button.phq.hsrem{width:76px;height:32px;background:#1c3348;box-shadow:inset 0 0 0 1.5px #7ecfc6;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:4px;padding:0 6px 0 4px;opacity:1;filter:none;pointer-events:auto}' +
    '#wbag button.phq.hsrem.k-potion{box-shadow:inset 0 0 0 1.5px #d9a868;background:#2b2118}' +
    '#wbag button.phq.hsrem .hsic{width:28px!important;height:28px!important;min-width:28px;flex:0 0 28px;display:block;filter:drop-shadow(0 1px 0 rgba(0,0,0,.45))}' +
    '#wbag button.phq.hsrem .hsct{position:static;font:900 14px/1 system-ui;color:#f4f7fb;font-style:normal;letter-spacing:.2px;white-space:nowrap}' +
    '#wbag button.phq.hsrem .hsct small{font-size:9px;opacity:.7;margin-left:1px}' +
    '#wbag button.phq.hsrem.zero .hsct{color:#9fb0c2}#wbag button.phq.hsrem.zero .hsic{opacity:.55}' +
    '#wbag button.phq.hsrem.capf .hsct{color:#ffd25a}' +
    '#hspanel{position:absolute;z-index:42;width:224px;background:#14202e;border-radius:12px;box-shadow:0 0 0 1.5px #7ecfc6,0 8px 20px rgba(0,0,0,.5);padding:10px 10px 10px;color:#f4f7fb;font:600 12px/1.3 system-ui;transform-origin:20px 0;animation:hspop .16s ease-out}' +
    '#hspanel.k-potion{box-shadow:0 0 0 1.5px #d9a868,0 8px 20px rgba(0,0,0,.5);background:#1e1812}' +
    '@keyframes hspop{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}' +
    '#hspanel .hsh{display:flex;align-items:center;gap:8px}#hspanel .hsh .hsbig{width:40px;height:40px;flex:0 0 40px}' +
    '#hspanel .hsh b{display:block;font:900 14px/1.1 system-ui}#hspanel .hsh small{display:block;color:#b9c8d6;font-weight:600;font-size:11px;margin-top:2px}' +
    '#hspanel .hsx{position:absolute;right:6px;top:4px;border:0;background:none;color:#9fb0c2;font:700 18px/1 system-ui;padding:2px 6px}' +
    '#hspanel .hsrow{display:flex;justify-content:space-between;margin-top:8px;padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.06);font-size:11px;color:#dfe8f0}' +
    '#hspanel .hsrow em{font-style:normal;font-weight:900;color:#fff}' +
    '#hspanel .hsbt{display:flex;gap:8px;margin-top:9px}#hspanel .hsbt button{flex:1;height:38px;border:0;border-radius:9px;font:900 14px system-ui;color:#fff;background:#1f7a72;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}' +
    '#hspanel.k-potion .hsbt button.use{background:#9a5a22}#hspanel .hsbt button.cr{background:#2c4a6a}#hspanel .hsbt button:disabled{opacity:.45}' +
    '#hspanel .hsbt button small{display:block;font:700 9px system-ui;opacity:.8;margin-top:1px}' +
    '#hscmp{position:absolute;left:14px;right:14px;top:212px;z-index:44;display:flex;gap:10px;justify-content:center;pointer-events:none;animation:hspop .25s ease-out}' +
    '#hscmp .c{flex:1;max-width:158px;background:#fbf6ea;border-radius:14px;box-shadow:0 0 0 2.5px #14110d,0 6px 0 rgba(20,17,13,.35);padding:10px 8px 10px;text-align:center;color:#14110d;font:700 12px/1.25 system-ui;position:relative;transition:transform .35s,opacity .35s,filter .35s}' +
    '#hscmp .c svg{width:64px;height:64px;display:block;margin:0 auto 4px}#hscmp .c b{display:block;font:900 15px/1.1 system-ui}#hscmp .c .v{display:block;margin-top:5px;font:900 18px/1 system-ui;color:#1f7a72}' +
    '#hscmp .c .t{display:block;margin-top:4px;font-size:11px;color:#6b5f4c}' +
    '#hscmp .c.kp{background:#fff3dc;box-shadow:0 0 0 2.5px #14110d,0 0 0 6px #d9a868,0 6px 0 rgba(20,17,13,.35)}#hscmp .c.kp .v{color:#9a4a12}' +
    '#hscmp .c.kp.hid{opacity:0;transform:translateY(16px) scale(.9)}' +
    '#hscmp .c.old.dim{background:#e6e1d6;transform:scale(.92)}#hscmp .c.old.dim>*{filter:grayscale(.9);opacity:.55}#hscmp .c.old.dim::after{content:"";position:absolute;left:12%;right:12%;top:50%;height:5px;background:#e84a4a;border-radius:3px;transform:rotate(-14deg);box-shadow:0 0 0 2px #14110d}' +
    '#hscmp .vs{align-self:center;flex:0 0 auto;margin:0 -4px;font:900 italic 20px "Arial Black",system-ui;color:#fff;text-shadow:0 2px 0 #14110d,0 0 6px #14110d}' +
    '.hscard{text-align:center;color:#f4f1ea}.hscard .hsbig{width:72px;height:72px;display:block;margin:4px auto 2px}.hscard h4{margin:2px 0 2px;font:900 12px system-ui;letter-spacing:2px;color:#ffd25a;text-transform:uppercase}' +
    '.hscard b.nm{display:block;font:900 20px/1.1 system-ui}.hscard p{margin:6px 0 0;font:600 13px/1.35 system-ui}.hscard .hsl{margin:8px auto 0;max-width:290px;text-align:left}' +
    '.hscard .hsl div{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;margin-top:5px;border-radius:8px;background:rgba(255,255,255,.09);font:700 12px/1.2 system-ui;color:#f4f1ea}.hscard .hsl i{font-style:normal;color:#ffd25a;font-weight:900}' +
    '.hscard .hsl div span:last-child{text-align:right;white-space:nowrap}' +'.cxart.hscx{text-align:left;padding-bottom:8px}.cxart.hscx>.hsbig,.cxart.hscx>.hsf{width:52px;height:52px;display:block;margin:0 auto}.cxart.hscx>.hsf{position:relative;margin-left:auto;margin-right:auto}' +'.cxart.hscx>b.nm{display:block;text-align:center;font:800 18px/1.15 Georgia,serif;color:#f6f1e4;margin:2px 0 0}.cxart.hscx>p.lead{text-align:center;margin:0 0 4px;color:#d5e4f2}' +'.cxart.hscx h4{margin:6px 0 2px;color:#e7d7b0;font:800 11px/1 system-ui;letter-spacing:.08em}.cxart.hscx .cxbox{margin:3px 0;padding:6px 8px}.cxart.hscx .cxbox p{margin:0 0 4px}.cxart.hscx .cxbox p:last-child{margin:0}' +'.hscxtabs{margin-top:0!important}';
  document.head.appendChild(s);
}
/* ---------- v6564-healstyle t418/t419: crafting only at stations, count-only HUD slot, beat wrap on use ---------- */
var HS_FINE = { dress: 'dressF', potion: 'potionF' };
var HS_PCT = { dress: 0.2, dressF: 0.3, potion: 0.25, potionF: 0.35 }, HS_BONUS = 0.05;
var HS_ST = {
  dress: { n: 'Dressing Cart', verb: 'Wrap', ing: 'Wrapping', who: 'Nurse Shiraishi', line: 'Tight and flat. No bunching.', room: 'room' },
  potion: { n: 'Brewing Bowl', verb: 'Brew', ing: 'Brewing', who: 'Dr. Tsukikage', line: 'Low heat. Stir when it rolls.', room: 'clinic' }
};
(function () {
  if (HITEM.dress) { HITEM.dress.pct = HS_PCT.dress; }
  if (!HITEM.dressF && HITEM.dress) { HITEM.dressF = Object.assign({}, HITEM.dress, { n: 'Fine Dressing', pct: HS_PCT.dressF, rank: (HITEM.dress.rank | 0) + 1 }); }
  if (!HITEM.potionF && HITEM.potion) { HITEM.potionF = Object.assign({}, HITEM.potion, { n: 'Fine Kampo', pct: HS_PCT.potionF, rank: (HITEM.potion.rank | 0) + 1 }); }
})();
function hsN(k) { return phCount(k) + phCount(HS_FINE[k]); }
function hsHp(pct) { return Math.ceil(MAXHP * pct * (1 + gearFx('hb'))); }
function hsSvgF(k, cls) { /* the fine item: same icon, gold ring + star (handmade, matches the slot icon) */
  return '<span class="hsf ' + (cls || '') + '">' + hsSvg(k, cls) + '<svg class="hsstar" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8l1.5 3.3 3.6.4-2.7 2.4.8 3.6L6 8.7 2.8 10.5l.8-3.6L.9 4.5l3.6-.4z" fill="#ffd25a" stroke="#14110d" stroke-width="1"/></svg></span>';
}
function hsCss2() {
  if (document.getElementById('hscss2')) return;
  var s = document.createElement('style'); s.id = 'hscss2';
  s.textContent =
    '#wbag button.phq.hsrem .hsct b{font-weight:900}#wbag button.phq.hsrem .hsfn{display:inline-flex;align-items:center;gap:1px;margin-left:3px;font:900 10px/1 system-ui;color:#ffd25a}#wbag button.phq.hsrem .hsfn svg{width:9px;height:9px}' +
    '.hsf{position:relative;display:inline-block;width:40px;height:40px;vertical-align:middle}.hsf>svg:first-child{width:100%!important;height:100%!important;filter:drop-shadow(0 0 2px #ffd25a)}.hsf>.hsstar{position:absolute;right:-8%;top:-8%;width:38%!important;height:38%!important}' +
    '#hsst{position:absolute;inset:0;z-index:46;background:rgba(8,10,16,.55);display:flex;align-items:flex-end;animation:hsfade .15s ease-out}' +
    '@keyframes hsfade{from{opacity:0}to{opacity:1}}' +
    '#hsst .box{width:100%;background:#16202c;border-radius:18px 18px 0 0;box-shadow:0 -2px 0 #7ecfc6;padding:14px 14px 18px;color:#f4f7fb;font:600 12px/1.3 system-ui;box-sizing:border-box}' +
    '#hsst.k-potion .box{background:#1e1812;box-shadow:0 -2px 0 #d9a868}' +
    '#hsst .hd{display:flex;align-items:center;gap:10px}#hsst .hd .stic{width:46px;height:46px;flex:0 0 46px}#hsst .hd b{display:block;font:900 17px/1.1 system-ui}#hsst .hd small{display:block;color:#b9c8d6;font-size:11px;margin-top:2px}' +
    '#hsst .hd .car{margin-left:auto;text-align:right;font:700 10px/1.2 system-ui;color:#b9c8d6}#hsst .hd .car em{display:block;font:900 16px/1 system-ui;color:#fff;font-style:normal}' +
    '#hsst .rc{margin-top:12px;display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.06);border-radius:12px;padding:10px}#hsst .rc .hsbig{width:52px;height:52px;flex:0 0 52px}' +
    '#hsst .rc b{display:block;font:900 15px/1.1 system-ui}#hsst .rc p{margin:3px 0 0;color:#dfe8f0;font-size:11px}#hsst .rc p i{font-style:normal;color:#ffd25a;font-weight:900}' +
    '#hsst .mats{display:flex;gap:8px;margin-top:10px}#hsst .mat{flex:1;display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.06);border-radius:10px;padding:6px 8px}#hsst .mat .shsvg,#hsst .mat svg{width:26px;height:26px;flex:0 0 26px}' +
    '#hsst .mat span{display:block;font:700 11px/1.15 system-ui}#hsst .mat em{display:block;font:900 13px/1.1 system-ui;font-style:normal}#hsst .mat.lo em{color:#ff8a7a}' +
    '#hsst .qty{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:12px}#hsst .qty button{width:44px;height:40px;border:0;border-radius:10px;background:#2c4a6a;color:#fff;font:900 20px system-ui}#hsst .qty button.t{width:56px;font-size:12px;background:#24384e}' +
    '#hsst .qty b{min-width:46px;text-align:center;font:900 26px/1 system-ui}#hsst .qty button:disabled{opacity:.35}' +
    '#hsst .nt{margin-top:6px;text-align:center;color:#b9c8d6;font-size:11px}' +
    '#hsst .go{display:flex;gap:8px;margin-top:12px}#hsst .go button{flex:1;height:46px;border:0;border-radius:12px;font:900 15px system-ui;color:#fff;background:#1f7a72;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25)}#hsst.k-potion .go button.cr{background:#9a5a22}' +
    '#hsst .go button.lv{flex:0 0 88px;background:#33404e}#hsst .go button:disabled{opacity:.45}' +
    '#hsmg{position:absolute;inset:0;z-index:47;background:rgba(8,10,16,.72);display:flex;align-items:center;justify-content:center;touch-action:none;animation:hsfade .15s ease-out}' +
    '#hsmg .hsc{width:330px;background:#16202c;border-radius:18px;box-shadow:0 0 0 2px #7ecfc6,0 10px 30px rgba(0,0,0,.5);padding:14px;color:#f4f7fb;font:600 12px/1.3 system-ui;text-align:center;box-sizing:border-box}' +
    '#hsmg.k-potion .card{background:#1e1812;box-shadow:0 0 0 2px #d9a868,0 10px 30px rgba(0,0,0,.5)}' +
    '#hsmg h4{margin:0;font:900 12px system-ui;letter-spacing:2px;color:#ffd25a;text-transform:uppercase}#hsmg .pg{margin-top:2px;font:900 18px/1.1 system-ui}' +
    '#hsmg .art{position:relative;height:96px;margin:8px 0 4px}#hsmg .art svg{height:96px;background:none}' +
    '#hsmg .ga{position:relative;height:30px;margin:8px 4px 0;border-radius:15px;background:#0c131b;box-shadow:inset 0 0 0 2px #3a4a5c;overflow:hidden}' +
    '#hsmg .ga .ok{position:absolute;top:0;bottom:0;background:#2e6b4a}#hsmg .ga .fn{position:absolute;top:0;bottom:0;background:#ffd25a;box-shadow:0 0 8px #ffd25a}' +
    '#hsmg .ga .nd{position:absolute;left:0;top:-2px;bottom:-2px;width:6px;margin-left:-3px;background:#fff;border-radius:3px;box-shadow:0 0 0 2px #14110d;will-change:transform}' +
    '#hsmg .lab{display:flex;justify-content:space-between;margin:4px 6px 0;font:700 10px system-ui;color:#9fb0c2}' +
    '#hsmg .fx{height:24px;margin-top:6px;font:900 italic 20px "Arial Black",system-ui;color:#fff;text-shadow:0 2px 0 #14110d}#hsmg .fx.fine{color:#ffd25a}' +
    '#hsmg .tap{display:block;width:100%;height:52px;margin-top:6px;border:0;border-radius:14px;background:#1f7a72;color:#fff;font:900 18px system-ui;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25)}#hsmg.k-potion .tap{background:#9a5a22}' +
    '#hsmg .sk{margin-top:8px;border:0;background:none;color:#9fb0c2;font:700 12px system-ui;text-decoration:underline}' +
    '#hsmg .res{margin-top:6px;text-align:left}#hsmg .res div{display:flex;align-items:center;gap:8px;padding:6px 8px;margin-top:6px;border-radius:10px;background:rgba(255,255,255,.07);font:700 13px/1.2 system-ui}' +
    '#hsmg .res div.f{background:rgba(255,210,90,.14);box-shadow:inset 0 0 0 1.5px #ffd25a}#hsmg .res div>svg,#hsmg .res div>.hsf{width:34px;height:34px;flex:0 0 34px}#hsmg .res div span{flex:1}#hsmg .res div em{font-style:normal;font-weight:900;color:#ffd25a}' +
    '#hsbw{position:absolute;inset:0;z-index:47;display:flex;align-items:center;justify-content:center;touch-action:none;background:rgba(8,10,16,.35)}' +
    '#hsbw .bw{position:relative;width:280px;height:224px;text-align:center;color:#fff;font:900 13px system-ui;text-shadow:0 2px 0 #14110d}' +
    '#hsbw .tg{position:absolute;left:80px;top:28px;width:120px;height:120px;border-radius:50%;box-shadow:0 0 0 1.5px #14110d;background:rgba(20,30,44,.78)}#hsbw .pz{position:absolute;left:140px;top:88px;width:0;height:0;pointer-events:none}#hsbw .pz>i{position:absolute;border-radius:50%;box-sizing:border-box;border:0 solid rgba(255,210,90,.62);box-shadow:0 0 0 1.5px #14110d,inset 0 0 0 1.5px #14110d}'+
    '#hsbw .tg>svg,#hsbw .tg>.hsf{position:absolute;left:24px;top:24px;width:72px;height:72px}' +
    '#hsbw .rg{position:absolute;left:80px;top:28px;width:120px;height:120px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #fff,0 0 0 1.5px #fff,0 0 0 3px #14110d,inset 0 0 0 3px #14110d;will-change:transform}' +
    '#hsbw .hint{position:absolute;left:0;right:0;top:0;white-space:nowrap}#hsbw .fx{position:absolute;left:0;right:0;top:156px;font:900 italic 22px "Arial Black",system-ui}#hsbw .fx.p{color:#ffd25a}' +
    '#hsbw .sk{position:absolute;left:50%;top:196px;transform:translateX(-50%);white-space:nowrap;border:0;border-radius:14px;padding:6px 14px;background:rgba(20,30,44,.9);color:#dfe8f0;font:800 12px system-ui;box-shadow:0 0 0 1.5px #3a4a5c}' +
    '.hscart{position:absolute;width:58px;height:62px;margin-left:-29px;background-size:100% 100%;pointer-events:none}';
  document.head.appendChild(s);
}
/* HUD: one slot, count only. Tap uses it (with the beat wrap). */
phQuick = function () {
  var bg = $('#wbag'); if (!bg) return; hsCss(); hsCss2();
  var k = hsKey(); bg.className = 'has phquick hs1';
  if (!k) { bg.innerHTML = '<button type="button" class="phq blank" disabled aria-label="Remedy slot. No remedy learned yet"></button>'; return; }
  var n = hsN(k), f = phCount(HS_FINE[k]), R = HS_REM[k];
  bg.innerHTML = '<button type="button" class="phq hsrem k-' + k + (n ? '' : ' zero') + (n >= HS_CAP ? ' capf' : '') + '" data-k="rem" aria-label="' + R.n + ', ' + n + ' of ' + HS_CAP + (f ? ', ' + f + ' fine' : '') + '. Tap to use">' + hsSvg(k) + '<em class="hsct">' + n + '<small>/' + HS_CAP + '</small></em></button>';
};
function hsPanelClose() { W.hsPanel = 0; }
function hsPanel() { return hsUse(); }
var hsUseType0 = phUseType;
phUseType = function (k) { if (k === 'rem') return hsUse(); return hsUseType0(k); };
/* which one to drink: the fine one only when the normal one would not cover the missing HP */
function hsPick(k) {
  var miss = MAXHP - SAVE.hp, nN = phCount(k), nF = phCount(HS_FINE[k]);
  if (!nN && !nF) return '';
  if (!nF) return k; if (!nN) return HS_FINE[k];
  return miss > hsHp(HITEM[k].pct) ? HS_FINE[k] : k;
}
function hsUse() {
  var k = hsKey(); if (!k) return false;
  if (typeof gkHealLocked === 'function' && gkHealLocked()) { AU.play('tap'); toast('Not during this.'); return false; }
  var it = hsPick(k); if (!it) { AU.play('tap'); toast(HS_REM[k].n + ': none left. ' + (k === 'potion' ? 'Brew more at the clinic bowl.' : 'Wrap more at the nurse\u2019s cart.')); ev('world:hs:use:none'); return false; }
  if (SAVE.hp >= MAXHP || W.busy || (!W.on && !W.room)) return useHeal(SAVE.heal.indexOf(it)); /* its own refusals (HP full banter etc.) */
  AU.play('ui_sel');
  hsBeat(it, function (perfect) {
    var i = SAVE.heal.indexOf(it); if (i < 0) return;
    var I = HITEM[it], p0 = I.pct; if (perfect) I.pct = p0 + HS_BONUS;
    try { useHeal(i); } finally { I.pct = p0; }
    ev('world:hs:use:' + it + ':' + (perfect ? 'perfect' : 'base'));
  });
  return true;
}
/* (b) beat wrap: one ring closes on the icon in ~1.6 s. Tap on the beat = +5% max HP. Skip, a miss or no tap = the item's full heal. rAF only while open.
 * v6566-healcircle (Erik t549u): the drawn circle and the hit test share ONE value. The ring's white line sits on radius HS_BEAT.R * scale;
 * a tap is perfect when that line is inside the gold band, i.e. |scale - 1| <= tol, and the gold band is drawn from R*(1-tol) to R*(1+tol).
 * tol comes from the old timing window (110 ms at 1.6 s, so the same difficulty). The hit test reads the scale that is on screen, and the
 * ring now keeps closing past the target (it used to stop on it, so taps on a ring resting inside the circle counted as Good). */
var HS_BEAT = { R: 60, grow: 1.6, min: 0.55, winMs: 110 };
function hsBeatTol(T) { return HS_BEAT.grow * (root.FFF_HS_BEAT_WIN || HS_BEAT.winMs) / T; }
function hsBeatScale(t, T) { return Math.max(HS_BEAT.min, 1 + HS_BEAT.grow * (1 - t / T)); }
function hsBeatHit(s, tol) { return Math.abs(s - 1) <= tol + 1e-9; }
function hsBeat(it, done) {
  if (root.FFF_HS_BEAT_OFF) { done(false); return; }
  hsCss2();
  var base = it.replace(/F$/, ''), fine = it !== base, host = document.getElementById('world') || document.body;
  var T = root.FFF_HS_BEAT_T || 1600, tol = hsBeatTol(T), R = HS_BEAT.R, ri = R * Math.max(0, 1 - tol), ro = R * Math.min(1 + HS_BEAT.grow, 1 + tol); /* clamps only matter for test overrides of FFF_HS_BEAT_WIN */
  var o = document.createElement('div'); o.id = 'hsbw'; o.className = 'k-' + base;
  o.innerHTML = '<div class="bw"><div class="hint">' + (base === 'potion' ? 'Tap when the ring meets the bottle' : 'Tap when the ring meets the wrap') + '</div><div class="tg">' + (fine ? hsSvgF(base) : hsSvg(base)) + '</div>' +
    '<div class="pz"><i style="left:' + (-ro).toFixed(2) + 'px;top:' + (-ro).toFixed(2) + 'px;width:' + (2 * ro).toFixed(2) + 'px;height:' + (2 * ro).toFixed(2) + 'px;border-width:' + (ro - ri).toFixed(2) + 'px"></i></div>' +
    '<div class="rg"></div><div class="fx"></div><button type="button" class="sk">Skip \u00b7 full heal</button></div>';
  host.appendChild(o);
  var rg = o.querySelector('.rg'), fx = o.querySelector('.fx'), t0 = performance.now(), raf = 0, end = 0, b0 = W.busy, shown = hsBeatScale(0, T);
  W.busy = true; W.path = []; if (W.ryo) W.ryo.v = 0;
  function draw(s) { shown = s; rg.style.transform = 'scale(' + s.toFixed(4) + ')'; }
  function frame(now) { if (end) return; var t = now - t0; draw(hsBeatScale(t, T)); if (t > T + 420) finish(false, 'skip'); else raf = requestAnimationFrame(frame); }
  function finish(perfect, why) {
    if (end) return; end = 1; cancelAnimationFrame(raf);
    fx.textContent = perfect ? 'PERFECT +5%' : why === 'skip' ? '' : 'Good';
    fx.className = 'fx' + (perfect ? ' p' : '');
    ev('world:hs:beat:' + it + ':' + (perfect ? 'perfect' : why));
    setTimeout(function () { o.remove(); W.busy = b0; done(perfect); }, perfect || why === 'tap' ? 380 : 0);
  }
  o.__hs = { tol: tol, R: R, ri: ri, ro: ro, scale: function () { return shown; }, hit: function () { return hsBeatHit(shown, tol); } };
  o.addEventListener('pointerdown', function (e) {
    e.stopPropagation(); e.preventDefault();
    if (e.target.closest('.sk')) { AU.play('ui_back'); finish(false, 'skip'); return; }
    var p = hsBeatHit(shown, tol); AU.play(p ? 'ui_sel' : 'tap');
    finish(p, 'tap');
  });
  if (root.FFF_HS_BEAT_FREEZE != null) { draw(hsBeatScale(root.FFF_HS_BEAT_FREEZE, T)); return; }
  draw(shown); raf = requestAnimationFrame(frame);
}
/* Bag: items only. The Crafting tab is gone (stations craft). */
phBag = function () { W.phBagTab = 'items'; return phItems(); };
phCraft = function () { return phItems(); };
/* ===== MENUX (menu-fixes, Dec 16 2026, Erik-approved menu additions): status strip + story so far on the Menu home, New dots
 * (per item, mark all seen, tab dot only when something inside is new), Bag sections + new-first sort + last section remembered,
 * slim Player strip + hero slide-in, Bond as a story record, Journal "Story so far", swipe between tabs (an extra; off on
 * sideways controls). Styling lives in the "menu-fixes" CSS block (mx-* classes). Save fields: SAVE.mxSeen (seen keys), SAVE.mxBagSec. */
var MX_ORDER = ['player', 'equip', 'bag', 'journal', 'bond'];
var MX_FOOD = { candy: 1, ramen: 1, brine_stew: 1, ginger_dashi: 1, tide_tonic: 1 };
var MX_TECH = { sneak: 'Sneak Attack', assist: 'Sync Break', cover: 'Cover Up' };
/* badge kinds: add a new kind here (e.g. a future "up" tag) and call mxBadge('up') */
var MX_BADGE = { 'new': { cls: 'mx-dot', label: 'New' } };
function mxBadge(kind) { var b = MX_BADGE[kind || 'new']; return b ? '<i class="' + b.cls + '" aria-label="' + b.label + '"></i>' : ''; }
function mxCh() { try { return typeof chN === 'function' ? chN() : ((SAVE.chapter | 0) || 1); } catch (e) { return 1; } }
/* everything that can be "new": outfits, techniques and bag stacks (keys are stable strings) */
function mxThings() {
  var out = [];
  try { if (typeof OF_KEYS !== 'undefined' && typeof ofOwned === 'function') OF_KEYS.forEach(function (k) { if (ofOwned(k)) out.push('of:' + k); }); } catch (e) {}
  try { var L = SAVE.c2les || {}; Object.keys(MX_TECH).forEach(function (k) { if (L[k]) out.push('tech:' + k); }); } catch (e) {}
  try { var st = phStacks(); phItemRows().forEach(function (k) { if (st[k]) out.push('it:' + k); }); } catch (e) {}
  try { Object.keys(SODAS).forEach(function (k) { if (SAVE.soda && SAVE.soda[k] > 0) out.push('it:soda:' + k); }); } catch (e) {}
  try { ['gauze', 'tape', 'leaf', 'ginger'].forEach(function (k) { if (phMatN(k) > 0) out.push('it:' + k); }); var hs = herbS(); if (hs.seed > 0) out.push('it:seed'); if (hs.gseed > 0) out.push('it:gseed'); } catch (e) {}
  try { if (SAVE.cx && SAVE.cx.c2_slip) out.push('it:c2_slip'); if (SAVE.sota && SAVE.sota.kbKey) out.push('it:kb_broken'); } catch (e) {}
  return out;
}
/* the seen set; the first time it runs on a save, everything already owned counts as seen (old saves get no dots) */
function mxSeen() {
  var s = SAVE.mxSeen;
  if (!s || typeof s !== 'object') { s = SAVE.mxSeen = { _v: 1 }; mxThings().forEach(function (k) { s[k] = 1; }); }
  return s;
}
function mxIsNew(k) { return !mxSeen()[k]; }
function mxSee(keys) { var s = mxSeen(), ch = false; (keys || []).forEach(function (k) { if (!s[k]) { s[k] = 1; ch = true; } }); return ch; }
function mxNewIn(prefix) { var s = mxSeen(); return mxThings().filter(function (k) { return k.indexOf(prefix) === 0 && !s[k]; }); }
function mxCxNew() { try { return window.CX2 ? ['people', 'enemies', 'places', 'items', 'skills', 'tutorials'].reduce(function (a, t) { return a + CX2.rows(t, 'all').filter(function (x) { return x.isNew; }).length; }, 0) : 0; } catch (e) { return 0; } }
function mxTabNew(tab) {
  if (tab === 'equip') return mxNewIn('of:').length > 0;
  if (tab === 'bag') return mxNewIn('it:').length > 0;
  if (tab === 'player') return mxNewIn('tech:').length > 0;
  if (tab === 'codex') return mxCxNew() > 0;
  return false;
}
function mxAllSeen() { mxSee(mxThings()); try { if (SAVE.cx2New) Object.keys(SAVE.cx2New).forEach(function (k) { delete SAVE.cx2New[k]; }); } catch (e) {} try { save(); } catch (e2) {} }
try { if (typeof ngKeep === 'function') ngKeep(['mxSeen']); } catch (eK) {}

/* ---- Menu home: status strip (2 lines) + story so far (1 line) ---- */
function mxPlace() { try { var s = svLoc(SAVE, slotSum(SAVE)) || ''; return s.replace(/^Chapter (One|Two|Three)\s*\u00b7\s*/, ''); } catch (e) { return ''; } }
function mxQuest() { try { var id = phTrackId(); if (!id) return ''; var q = questDetail(id); var st = phObj(q); return (q.n ? q.n : '') + (st && st !== q.n ? ': ' + st : ''); } catch (e) { return ''; } }
function mxBar(cls, f) { return '<i class="mx-bar ' + cls + '"><u style="width:' + Math.round(Math.max(0, Math.min(1, f)) * 100) + '%"></u></i>'; }
function mxStrip() {
  var pl = mxPlace(), q = mxQuest(), hp = (SAVE.hp | 0) / Math.max(1, MAXHP);
  var h = '<div class="mx-strip"><p class="mx-l1"><b>' + phEsc(pl || 'On the map') + '</b>' + (q ? ' \u00b7 ' + phEsc(q) : '') + '</p><div class="mx-l2">';
  h += '<span class="mx-hp"><small>HP</small>' + mxBar('hp', hp) + '<em>' + (SAVE.hp | 0) + '</em></span>';
  ['ryo', 'aoi'].forEach(function (c) { h += '<span class="mx-sp"><small>' + CNAME[c] + '</small>' + mxBar('sp', phSp(c) / Math.max(1, SPMAX)) + '<em>' + (phSp(c) | 0) + '</em></span>'; });
  h += '<span class="mx-yen">\u00a5' + (SAVE.items | 0) + '</span></div></div>';
  return h;
}
/* story so far: done main quests of this chapter + the current one, from the quest data (no future steps) */
function mxStoryRows() {
  var ch = mxCh(), done = [];
  if (ch >= 2) {
    if (SAVE.ch1) done.push('Chapter 1: His Game, Your Clock');
    try { var q2 = (typeof c2S === 'function' && c2S().q) || {}; Object.keys(q2).forEach(function (k) { if (q2[k] !== 9) return; var q = questDetail(k); if (q && q.n && q.kind === 'main') done.push(q.n); }); } catch (e) {}
  } else {
    try { (typeof doneStoryRows === 'function' ? doneStoryRows() : []).forEach(function (r) { if (r.kind === 'main' && r.n) done.push(r.n); }); } catch (e) {}
  }
  return done;
}
function mxStoryLine() {
  var d = mxStoryRows(), cur = ''; try { var id = phTrackId(); var q = id ? questDetail(id) : null; if (q && q.kind === 'main' && q.n) cur = q.n; } catch (e) {}
  var ch = mxCh() >= 2 ? 'Chapter 2' : 'Chapter 1';
  if (!d.length && !cur) return '';
  return '<p class="mx-story1"><b>Story so far:</b> ' + (cur ? 'Now: ' + phEsc(cur) : '') + (d.length && cur ? ' \u00b7 ' : '') + (d.length ? phEsc(d[d.length - 1]) + ' \u2713' : '') + '</p>';
}

/* ---- Bag: sections, new first, last section remembered ---- */
var MX_SECS = [['all', 'All'], ['heal', 'Healing'], ['food', 'Food & drink'], ['mat', 'Materials'], ['key', 'Key items']];
function mxPct(x) { return x.kind === 'heal' && HITEM[x.k] ? (HITEM[x.k].pct || 0) : 0; }
phItems = function () {
  W.phSel = W.phSel || '';
  var st = phStacks(), ch1 = mxCh() === 1, G = { heal: [], food: [], mat: [], key: [] };
  phItemRows().forEach(function (k) { (MX_FOOD[k] ? G.food : G.heal).push({ k: k, key: 'it:' + k, kind: 'heal' }); });
  Object.keys(SODAS).forEach(function (k) { if (SAVE.soda && SAVE.soda[k] > 0) G.food.push({ k: 'soda:' + k, key: 'it:soda:' + k, kind: 'soda', sk: k }); });
  ['gauze', 'tape', 'leaf', 'ginger'].forEach(function (k) { if (phMatN(k) > 0) G.mat.push({ k: k, key: 'it:' + k, kind: 'mat', n: phMatN(k), name: PH_MAT[k], d: (ch1 && PH_MAT_D1[k]) || PH_MAT_D[k] }); });
  try { var hs = herbS(); if (!ch1 && hs.seed > 0) G.mat.push({ k: 'seed', key: 'it:seed', kind: 'mat', n: hs.seed | 0, name: 'Mugwort seed', d: 'Plant one per pot in the clinic\u2019s top row. It grows after your next quest.' });
    if (!ch1 && hs.gseed > 0) G.mat.push({ k: 'gseed', key: 'it:gseed', kind: 'mat', n: hs.gseed | 0, name: 'Ginger seed', d: 'Plant one per pot in the clinic\u2019s bottom row. It grows after your next quest.' }); } catch (eH) {}
  if (SAVE.sota && SAVE.sota.kbKey) G.key.push({ k: 'kb_broken', key: 'it:kb_broken', kind: 'key', name: 'Sota\u2019s Kitsune BOY (broken)', ic: '\ud83c\udfae', d: SAVE.hh && SAVE.hh.cracked ? 'Cracked across the screen now. Tap to look.' : 'Taped corners. The screen won\u2019t come on.' });
  try { if (!ch1 && SAVE.cx && SAVE.cx.c2_slip && CXD.c2_slip) G.key.push({ k: 'c2_slip', key: 'it:c2_slip', kind: 'key', name: 'Tetsu\u2019s Ledger', d: CXD.c2_slip.a }); } catch (eS) {}
  var nw = function (x) { return mxIsNew(x.key) ? 1 : 0; };
  G.heal.sort(function (a, b) { return nw(b) - nw(a) || mxPct(b) - mxPct(a); });
  G.food.sort(function (a, b) { return nw(b) - nw(a) || mxPct(b) - mxPct(a); });
  G.mat.sort(function (a, b) { return nw(b) - nw(a); });
  var secs = MX_SECS.filter(function (s) { return s[0] === 'all' || G[s[0]].length; });
  var sec = SAVE.mxBagSec; if (!secs.some(function (s) { return s[0] === sec; })) sec = 'all';
  var h = '<div class="ph-sheet">';
  if (secs.length > 2) h += '<div class="mx-secs" role="tablist">' + secs.map(function (s) { var any = s[0] !== 'all' && G[s[0]].some(function (x) { return mxIsNew(x.key); }); return '<button type="button" data-a="mxsec" data-s="' + s[0] + '"' + (sec === s[0] ? ' class="on"' : '') + '>' + s[1] + (any ? mxBadge('new') : '') + '</button>'; }).join('') + '</div>';
  function row(x) {
    var dot = mxIsNew(x.key) ? mxBadge('new') : '';
    if (x.kind === 'heal') { var H = HITEM[x.k]; return '<button type="button" class="item' + (W.phSel === x.k ? ' on' : '') + '" data-a="isel" data-k="' + x.k + '" data-mx="' + x.key + '"><span><b>' + H.ic + ' ' + phEsc(H.n) + dot + '</b><small>Restores ' + Math.round(H.pct * 100) + '% max HP' + (x.k === 'potion' && !ch1 ? ' (35% on a Fine drink)' : '') + (x.k === 'candy' ? ', full HP on a mini-game win' : '') + '. Used from the bag.</small></span><em class="ct">x' + (st[x.k] | 0) + '</em></button>'; }
    if (x.kind === 'soda') return '<button type="button" class="item' + (W.phSel === x.k ? ' on' : '') + '" data-a="isel" data-k="' + x.k + '" data-mx="' + x.key + '"><span><b>\ud83e\udd64 ' + phEsc(SODAS[x.sk]) + dot + '</b><small>+5 Spirit. \u00a53. Drunk on the map.</small></span><em class="ct">x' + (SAVE.soda[x.sk] | 0) + '</em></button>';
    if (x.kind === 'key') return '<div class="item keyitem" data-k="' + x.k + '" data-mx="' + x.key + '"><span><b>' + (x.ic ? x.ic + ' ' : '') + phEsc(x.name) + dot + '</b><small>' + phEsc(x.d) + '</small></span></div>';
    return '<div class="item" data-mx="' + x.key + '"><span><b>' + phEsc(x.name) + dot + '</b><small>' + phEsc(x.d) + '</small></span><em class="ct">x' + x.n + '</em></div>';
  }
  var any = false;
  [['heal', 'Healing'], ['food', 'Food & drink'], ['mat', 'Materials'], ['key', 'Key items']].forEach(function (s) {
    if ((sec !== 'all' && sec !== s[0]) || !G[s[0]].length) return; any = true;
    h += '<h3 class="sec-h">' + s[1] + '</h3>' + G[s[0]].map(row).join('');
  });
  if (!any) h += '<p class="dim">No items yet.</p>';
  if (sec === 'all') {
    var g = gearS(), own = Object.keys(GEAR).filter(function (id) { return g.own[id]; });
    if (own.length) { h += '<h3 class="sec-h">Equipment</h3>'; own.forEach(function (id) { var wearer = ['ryo', 'aoi'].filter(function (c) { return gearEq(GEAR[id].slot, c) === id; }); h += '<button type="button" class="item" data-a="go" data-s="equip"><span><b>' + phEsc(GEAR[id].n) + '</b><small>' + phEsc(GEAR[id].fx) + '</small><small>' + (wearer.length ? 'Equipped by ' + wearer.map(function (c) { return CNAME[c]; }).join(' & ') : 'In bag \u00b7 Not equipped') + '</small></span></button>'; }); }
  }
  if (ch1 && (sec === 'all' || sec === 'food')) h += '<p class="dim">Vending food is eaten at the machine: \u00a5' + FOOD.cost + ', +' + Math.round(FOOD.pct * 100) + '% HP, on the spot. It is not stored. Sodas are \u00a5' + SODA.cost + ' and restore +5 Spirit on the map.</p>';
  var ub = phUseBar(); if (ub) h += '<div class="ph-usebar">' + ub + '</div>';
  return h + '</div>';
};

/* ---- Player: slim strip (techniques, medallions, Bond) + hero slide-in ---- */
function mxPlayerStrip(ch) {
  var X = STORY && STORY.bondBar ? STORY.bondBar(SAVE) : { lv: playerLv() }, L = SAVE.c2les || {}, tech = Object.keys(MX_TECH).filter(function (k) { return L[k]; }), h = '<div class="mx-pstrip">';
  if (mxCh() >= 2) {
    var tn = tech.some(function (k) { return mxIsNew('tech:' + k); });
    h += '<button type="button" data-a="mxgo" data-s="tech"><small>Techniques' + (tn ? mxBadge('new') : '') + '</small><b>' + tech.length + '</b></button>';
    var md = 0; try { md = typeof c2Seals === 'function' ? c2Seals() | 0 : 0; } catch (e) {}
    h += '<button type="button" data-a="mxgo" data-s="medal"><small>Medallions</small><b>' + md + ' / 4</b></button>';
  }
  h += '<button type="button" data-a="mxgo" data-s="bond"><small>Bond</small><b>Lv ' + (X.lv || playerLv()) + '</b></button></div>';
  if (tech.length) h += '<p class="mx-tech">' + tech.map(function (k) { return phEsc(MX_TECH[k]) + (mxIsNew('tech:' + k) ? mxBadge('new') : ''); }).join(' \u00b7 ') + '</p>';
  try { var p = STORY.bond(SAVE).path, BD = STORY.BOND, C = root.ENGINE.cards(), sig = p ? (ch === 'aoi' ? BD.ASIG[p] : BD.SIG[p]) : ''; if (p) h += '<p class="mx-sig"><b>' + BD.N[p] + '</b> \u00b7 Special: ' + phEsc((C[sig] && C[sig].n) || sig) + ' \u00b7 ' + STORY.bondDmg(X.lv) + ' dmg</p>'; } catch (eS) {}
  return h;
}
phPlayer = function () {
  var ch = phWho(), X = STORY && STORY.bondBar ? STORY.bondBar(SAVE) : { lv: playerLv(), at: 0, need: 1, frac: 0 };
  var h = '<div class="mx-hero ' + ch + (root.FFF_TIER && FFF_TIER.lo ? ' lo' : '') + '" aria-hidden="true"><img alt="" src="' + dollArt(ch) + '"></div>';
  h += '<div class="who-row"><div class="ph-switch" role="tablist"><button type="button" data-a="pch" data-ch="ryo"' + (ch === 'ryo' ? ' class="on"' : '') + '>Ryo</button><button type="button" data-a="pch" data-ch="aoi"' + (ch === 'aoi' ? ' class="on"' : '') + '>Aoi</button></div>' + phFace(ch) + '</div>';
  h += '<p class="dim">Name</p><h2 style="margin:0;font:700 42px/1 Georgia,serif">' + CNAME[ch] + '</h2><p class="dim">' + SURNAME[ch] + (ch === SAVE.act ? ' \u00b7 Lead' : ' \u00b7 Partner') + '</p>';
  h += '<div class="ph-lv"><b>' + (X.lv || playerLv()) + '</b><span><small>Bond XP ' + (X.at | 0) + ' / ' + (X.need | 0) + '</small><i class="bar"><i style="width:' + Math.round((X.frac || 0) * 100) + '%"></i></i></span></div>';
  h += '<div class="vit"><p><b>HP</b><em>' + SAVE.hp + ' / ' + MAXHP + '</em></p><i class="bar hp"><i style="width:' + Math.round(SAVE.hp / MAXHP * 100) + '%"></i></i><p><b>Spirit</b><em>' + phSp(ch) + ' / ' + SPMAX + '</em></p><i class="bar"><i style="width:' + Math.round(phSp(ch) / SPMAX * 100) + '%"></i></i></div>';
  h += mxPlayerStrip(ch); /* menu-fixes 1.1 / 1.3 / P2: replaces the perk grid that repeated the Bond tab */
  h += '<h3>Equipped effects</h3>';
  var any = false;
  ['head', 'acc'].forEach(function (s) { var id = gearEq(s, ch); if (!id || !GEAR[id]) return; any = true; h += '<div class="fx"><span><small>' + (s === 'head' ? 'Headwear' : 'Accessory') + '</small><b>' + phEsc(GEAR[id].n) + '</b><small>Equipped by ' + CNAME[ch] + '</small><small>' + phEsc(GEAR[id].fx) + '</small></span></div>'; });
  var of4 = typeof ofEq === 'function' && ofSlotOpen() ? ofEq(ch) : null;
  if (of4) { any = true; h += '<div class="fx"><span><small>Outfit</small><b>' + phEsc((typeof OF_N !== 'undefined' && OF_N[of4]) || of4) + '</b><small>Worn by ' + CNAME[ch] + '</small><small>Changes how ' + CNAME[ch] + ' looks. No stat change.</small></span></div>'; }
  if (!any) h += '<p class="dim">Nothing equipped. Effects show here when a piece is worn.</p>';
  if (SAVE.sodaOn && SAVE.sodaK && SODA_K[SAVE.sodaK]) h += '<div class="fx"><span><b>' + SODA_K[SAVE.sodaK].n + ' soda</b><small>' + phEsc(SODA_K[SAVE.sodaK].fx) + '. Not a heal. One soda works at a time.</small></span></div>';
  h += '<div class="ph-usebar"><button type="button" class="ph-cta" data-a="go" data-s="equip">View equipment</button></div>';
  return h;
};

/* ---- menu-fixes 3.5 (Dec 16 2026): outfit descriptions that fit the hero wearing them. OF_D stays the wearer-less text (shop, Codex); OF_DH has the Ryo / Aoi wording. ---- */
OF_D.hoodie = 'Drawstring hoodie with a kangaroo pocket. Ryo\u2019s is heather gray, Aoi\u2019s a pink sweater dress.';
OF_D.suit = 'Charcoal tailoring, nothing like their usual clothes. Ryo wears a suit, Aoi a blazer and pleated skirt.';
OF_D.sukajan = 'Satin souvenir jacket with an embroidered fox on the back. Magenta on Ryo, violet on Aoi.';
OF_D.yankiis = 'The tokk\u014dfuku look with round tinted shades. Ryo wears a red shirt under it.';
var OF_DH = {
  hoodie: { ryo: 'Heather-gray pullover hoodie, drawstrings and a kangaroo pocket.', aoi: 'Pink hooded sweater dress, drawstrings and a kangaroo pocket.' },
  rider: { ryo: 'Black tokk\u014dfuku-cut rider jacket, red piping, a fox crest on the sleeve.', aoi: 'Black tokk\u014dfuku-cut rider jacket over a short pleated skirt, red piping.' },
  suit: { ryo: 'Charcoal double-breasted suit over a dark shirt. Not his usual clothes.', aoi: 'Charcoal blazer over a pleated skirt. Not her usual clothes.' },
  sukajan: { ryo: 'Magenta satin souvenir jacket, embroidered fox on the back.', aoi: 'Violet satin souvenir jacket over a pleated skirt, embroidered fox on the back.' },
  kitsune: { ryo: 'Crimson satin bomber, black collar band and ribbed hem, a gold fox mask on the back. Jin\u2019s floor runners wear it.', aoi: 'Crimson satin bomber with a black collar band, over a long black pleated skirt. Jin\u2019s floor runners wear it.' },
  yuhappi: { ryo: 'Indigo happi with a white collar band and the white \u6e6f crest on the back. G\u014dda\u2019s bath-house colours.', aoi: 'Indigo happi with a white collar band, over a navy pleated skirt. G\u014dda\u2019s bath-house colours.' },
  nightrun: { ryo: 'Long charcoal tokk\u014dfuku with orange \u591c\u8d70 down the back, orange lining, an orange hachimaki. Masa\u2019s riders.', aoi: 'Long charcoal tokk\u014dfuku coat with orange lining and an orange hachimaki, over a pleated skirt. Masa\u2019s riders.' },
  yankii: { ryo: 'Long tokk\u014dfuku with \u5929\u4e0a\u5929\u4e0b down the back, black over a sarashi, white hachimaki.', aoi: 'Long sukeban-white tokk\u014dfuku with \u5929\u4e0a\u5929\u4e0b down the back, over an ankle-length skirt.' },
  yankiis: { ryo: 'The tokk\u014dfuku look over a red shirt, with round tinted shades.', aoi: 'The sukeban look with round tinted shades.' },
  yankiil: { ryo: 'The tokk\u014dfuku look with a leopard hachimaki and leopard coat lining. Nails\u2019 colours.', aoi: 'The sukeban look with a leopard hachimaki and leopard coat lining. Nails\u2019 colours.' }
};
function ofDescFor(k, ch) { var h = OF_DH[k]; return (h && ch && h[ch]) || (typeof OF_D !== 'undefined' && OF_D[k]) || ''; }

/* ---- Bond: a story record (level, next level, how to earn Bond XP, Bond Moments) ---- */
/* ---- Bond Moments (menu-fixes 1, Dec 16 2026, Ernest t4444u): the calls made in Chapter 2 and what each changed. Only moments already played in this save are listed; nothing ahead is named. Effects listed are only the ones the code applies; where a lasting effect is not confirmed (G\u014dda), only the state is shown. ---- */
var MXBM_ORDER = ['c2_masa_after', 'c2_goda', 'c2_offer', 'c2_ledger', 'c2_eve', 'c2_jin_after', 'c2_kagero'];
var MXBM_NAME = { c2_masa_after: 'Masa at the shutter', c2_goda: 'G\u014dda on the clay', c2_offer: 'The coat\u2019s offer', c2_ledger: 'Tetsu\u2019s ledger', c2_eve: 'The night before the roof', c2_jin_after: 'Jin at the prize safe', c2_kagero: 'Kager\u014d\u2019s roof' };
var MXBM_PN = { fierce: 'Fierce', strategic: 'Strategic', balanced: 'Compassionate' };
var MXBM_SHOP = ['Izakaya Tanuki', 'Tetsuo\u2019s ramen stall', 'the karaoke bar'];
function mxBmList(a) { return a.length > 2 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a.join(' and '); }
function mxBmCap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function mxBmWords(id, p, n, o) { o = o || {}; var lead = '', fx = [], res = '', s;
  if (id === 'c2_masa_after') { res = 'Crates stopped: ' + n + ' of 3'; s = 3 - n; lead = n >= 3 ? 'You stopped every crate, so nothing reached the roof.' : n === 0 ? 'Every crate got through. All three are waiting on the roof.' : 'You stopped ' + n + ' of the crates. ' + mxBmCap(s === 1 ? 'one' : 'two') + ' got through to the roof.'; if (s > 0) fx.push(s + ' crate' + (s > 1 ? 's' : '') + ' on the roof: extra Guard for the boss up there'); if (p === 'fierce') fx.push('The snapping lift chain cost you 4 HP'); if (p === 'balanced') fx.push('Jamming the side emergency brake wheel cost you 2 Spirit'); }
  else if (id === 'c2_goda') { res = n >= 3 ? 'Bath whole' : n === 2 ? 'Bath half open' : n === 1 ? 'Bath wrecked' : 'Scorched, bath wrecked'; lead = n >= 3 ? 'The bathhouse came through the fight whole.' : n === 2 ? 'Half of the bathhouse is still open.' : n === 1 ? 'The bathhouse was wrecked in the fight.' : 'G\u014dda went down scorched, and the bathhouse was wrecked.'; }
  else if (id === 'c2_offer') { res = 'Crews woken: ' + n + ' of 3'; lead = n === 0 ? 'Nobody in the Hold woke up.' : n >= 3 ? 'You woke all three crews in the Hold.' : 'You woke ' + (n === 1 ? 'one' : 'two') + ' of the three crews in the Hold.'; if (p === 'strategic') fx.push('Reading the serials took time: one more Leopard Punk joins a later fight'); }
  else if (id === 'c2_ledger') { res = n === 0 ? 'The book is ash' : 'Pages saved: ' + n + ' of 3'; lead = n === 0 ? 'Tetsu\u2019s ledger burned before you could save a page.' : n >= 3 ? 'You saved every page of Tetsu\u2019s ledger.' : 'You saved ' + n + ' of the 3 ledger pages.'; if (n >= 2) fx.push('Aoi read enough to call a big hit in a later boss fight'); }
  else if (id === 'c2_eve') { res = n >= 3 ? 'The gym holds' : n === 2 ? 'Genji is fine' : n === 1 ? 'Genji hurt, gym wrecked' : 'Genji out cold'; lead = n >= 3 ? 'The gym held, and Genji walked away fine.' : n === 2 ? 'You got the rack off Genji. He is fine.' : n === 1 ? 'Genji got hurt, and the gym was wrecked.' : 'Genji was knocked out cold.'; if (n >= 2) fx.push('Genji will call a big hit in a later boss fight'); }
  else if (id === 'c2_jin_after') { res = 'Deeds saved: ' + n + ' of 3'; var lost = MXBM_SHOP.slice(n), kept = p === 'balanced'; lead = n >= 3 ? 'You got all three deeds back to the shops.' : n === 0 ? 'Chip got away with all three deeds.' : 'You saved ' + (n === 1 ? 'one' : 'two') + ' of the three deeds from Chip.';
    if (lost.length && kept) fx.push('Chip kept the other deed' + (lost.length > 1 ? 's' : '') + ' and didn\u2019t burn ' + (lost.length > 1 ? 'them' : 'it') + '. No price rise');
    else if (lost.length) { lead = n === 0 ? 'Chip got away with all three deeds, so Jin\u2019s prices are up 50% at all three shops.' : lead.replace(/\.$/, '') + ', so Jin\u2019s prices are up 50% at ' + mxBmList(lost) + '.'; fx.push('+50% at ' + mxBmList(lost) + ' (rounded up), until the Tower falls' + (o.towerDown ? ' \u2014 the Tower has fallen, prices are back to normal' : '')); } }
  else if (id === 'c2_kagero') { res = 'Streams cut: ' + n + ' of 4'; var m = 4 - n; lead = n >= 4 ? 'You cut all four streams before the fight.' : 'You cut ' + n + ' of the four streams. ' + mxBmCap(m === 1 ? 'one' : m === 2 ? 'two' : m === 3 ? 'three' : 'four') + ' still poured power into him.'; if (m > 0) fx.push('Kager\u014d started that fight with +' + (m * 6) + ' HP'); }
  return { lead: lead, res: res, fx: fx }; }
function mxBmRows() { var out = []; try { var bm = c2S().e.bm || {}, B = STORY.bond(SAVE) || {}; MXBM_ORDER.forEach(function (id) { var r = bm[id]; if (!r || r.v !== 1 || r.ng !== (SAVE.ngp | 0) || r.n == null) return; var p = r.p || (B.picks || {})[id]; if (!MXBM_PN[p]) return; var Q = (typeof BOND_Q !== 'undefined' && BOND_Q[id]) || { o: {} };
    var w = mxBmWords(id, p, r.n | 0, { towerDown: !!(SAVE.mb && SAVE.mb.c2_boss) }); w.id = id; w.name = MXBM_NAME[id]; w.p = p; w.ans = (Q.o[p] || [p])[0]; out.push(w); }); } catch (e) {} return out; }
function mxBmHtml() { var R = mxBmRows(); if (!R.length) return '';
  var h = '<section class="bmk"><div class="bmk-h"><b>Bond Moments</b><em>' + R.length + ' of 7</em></div><p class="bmk-i">The calls you and Aoi made in Chapter 2, and what they changed.</p>';
  R.forEach(function (w) { h += '<article class="bmk-r ' + w.p + '"><small class="bmk-n">' + phEsc(w.name) + '</small><b class="bmk-l">' + phEsc(w.lead) + '</b>' + (w.fx.length ? '<ul>' + w.fx.map(function (f) { return '<li>' + phEsc(f) + '</li>'; }).join('') + '</ul>' : '') + '<p class="bmk-s"><i>' + MXBM_PN[w.p] + '</i> \u201c' + phEsc(w.ans) + '\u201d \u00b7 ' + phEsc(w.res) + '</p></article>'; });
  if (R.length < 7) h += '<p class="bmk-more">' + (7 - R.length) + ' more moment' + (7 - R.length > 1 ? 's' : '') + ' ahead.</p>';
  return h + '</section>'; }

/* menu-fixes 4: Sync Break (and Sync Break II / In Sync) is a Chapter 2 technique, so Chapter 1 (not New Game Plus) never lists it: not under Next, not under Unlocked, not on the level-up card. */
function mxCh2Tech(n) { return mxCh() < 2 && !(SAVE.ngp | 0) && /Sync Break|In Sync/.test(n || ''); }
var mxBUL0 = bondUnlockLines;
bondUnlockLines = function () { return mxBUL0.apply(this, arguments).filter(function (L) { return !mxCh2Tech(L[0]); }); };
var mxLvD0 = lvDiff;
lvDiff = function () { return mxLvD0.apply(this, arguments).filter(function (r) { return !mxCh2Tech(r.n); }); };
var mxBond0 = bondPane;
bondPane = function () {
  var h = mxBond0.apply(this, arguments);
  try {
    var B = STORY.bond(SAVE), p = B.path, X = STORY.bondBar(SAVE), lv = X.lv, add = '';
    if (p) {
      var now = {}; bondUnlockLines(p, lv).forEach(function (L) { now[L[0]] = 1; });
      var nx = bondUnlockLines(p, lv + 1).filter(function (L) { return !now[L[0]]; });
      add += '<section class="mx-next"><b>Next: Lv ' + (lv + 1) + '</b><small>' + Math.max(0, (X.need | 0) - (X.at | 0)) + ' Bond XP to go</small>' + (nx.length ? nx.map(function (L) { return '<p><strong>' + L[0] + '</strong> ' + L[1] + '</p>'; }).join('') : '<p>Your special hits a little harder.</p>') + '</section>';
    }
    add += '<section class="mx-earn"><b>How to earn Bond XP</b><p>Win fights. Better grades pay more, and foes far below your level pay very little.</p><p>Beat a boss for the first time for a big share.</p><p>Finish quests. The Journal shows what each one pays.</p></section>';
    if (mxCh() >= 2) add += mxBmHtml();
    h = h.replace('</section>', '</section>' + add); /* right after the level card */
  } catch (e) {}
  return h;
};

/* ---- Journal: "Story so far" at the top of In progress (inserted into the rendered Journal by mxAfter, so phJournal gets no extra override: the quest_menu_check override ratchet stays at 10) ---- */
function mxJournalRecap() {
  try {
    if (W.jtab === 'done') return '';
    var d = mxStoryRows(), cur = '', step = ''; var id = phTrackId(), q = id ? questDetail(id) : null; if (q && q.kind === 'main') { cur = q.n || ''; step = phObj(q); }
    if (!d.length && !cur) return '';
    return '<section class="mx-recap"><b>Story so far</b><small>' + (mxCh() >= 2 ? 'Chapter Two: Fall Three, Burn Four' : 'Chapter 1') + '</small>' + (d.length ? '<ol>' + d.map(function (n) { return '<li>' + phEsc(n) + '</li>'; }).join('') + '</ol>' : '') + (cur ? '<p><b>Now:</b> ' + phEsc(cur) + (step && step !== cur ? '. ' + phEsc(step) : '') + '</p>' : '') + '</section>';
  } catch (e) { return ''; }
}

/* ---- the shell: dots, home strip, per-item seen, extra buttons, swipe ---- */
var mxShell0 = phShell;
phShell = function (tab) {
  mxSeen();
  var r = mxShell0.apply(this, arguments);
  try { mxAfter(tab); } catch (e) {}
  return r;
};
function mxAfter(tab) {
  var o = document.getElementById('wpause'); if (!o) return;
  var body = o.querySelector('.ph-body');
  if (tab === 'home' && body) {
    var any = ['equip', 'bag', 'player', 'codex'].filter(mxTabNew);
    body.insertAdjacentHTML('afterbegin', mxStrip() + mxStoryLine() + (any.length ? '<button type="button" class="mx-allseen" data-a="mxseen">Mark all seen</button>' : ''));
    any.forEach(function (t) { var b = o.querySelector('[data-a="go"][data-s="' + t + '"]'); if (b && !b.querySelector('.mx-dot')) b.insertAdjacentHTML('beforeend', mxBadge('new')); });
  }
  if (tab === 'journal' && body && !body.querySelector('.mx-recap')) { var rc = mxJournalRecap(), jb = body.querySelector('[data-a="jtab"]'), jt = jb && jb.parentNode; if (rc) { if (jt) jt.insertAdjacentHTML('afterend', rc); else body.insertAdjacentHTML('afterbegin', rc); } }
  var seen = [];
  if (tab === 'bag') o.querySelectorAll('[data-mx]').forEach(function (e) { seen.push(e.getAttribute('data-mx')); });
  if (tab === 'player') mxNewIn('tech:').forEach(function (k) { seen.push(k); });
  if (tab === 'equip') o.querySelectorAll('.dtile.oft[data-o]').forEach(function (e) { var k = 'of:' + e.getAttribute('data-o'); if (mxIsNew(k)) { var b = e.querySelector('b'); if (b) b.insertAdjacentHTML('beforeend', mxBadge('new')); } seen.push(k); });
  if (tab === 'equip' && mxNewIn('of:').length) { var ts = o.querySelector('.dslot.tm'); if (ts && !ts.querySelector('.mx-dot')) ts.insertAdjacentHTML('beforeend', mxBadge('new')); }
  if (seen.length && mxSee(seen)) { try { save(); } catch (eS) {} }
  o.querySelectorAll('button[data-a^="mx"]').forEach(function (b) {
    b.onclick = function (e) {
      e.stopPropagation(); var a = b.dataset.a; AU.play('ui_sel');
      if (a === 'mxseen') { mxAllSeen(); pause('home'); return; }
      if (a === 'mxsec') { SAVE.mxBagSec = b.dataset.s; W.phScroll = W.phScroll || {}; W.phScroll.bag = 0; pause('bag'); return; }
      if (a === 'mxgo') { var s = b.dataset.s; if (s === 'bond') { pause('bond'); return; } if (s === 'medal') { pause('journal'); return; } W.phBack = 'player'; pause('codex'); try { if (window.CX2) CX2.open('skills', String(mxCh())); } catch (eC) {} return; }
    };
  });
  if (body && MX_ORDER.indexOf(tab) >= 0) mxSwipe(body, tab);
}
/* swipe left / right moves to the next / previous tab (the tab buttons stay; off on sideways controls and open sheets) */
function mxSwipe(body, tab) {
  var x0 = 0, y0 = 0, t0 = 0, ok = false;
  body.addEventListener('touchstart', function (e) { var t = e.touches[0]; ok = e.touches.length === 1 && !(e.target.closest && e.target.closest('.set-seg,.mx-secs,.ph-tabs,.ph-switch,.doll-tabs,.doll-sheet,.ds-grid,input,.qty')) && !(W.phEq && W.phEq.sheet && tab === 'equip'); x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); }, { passive: true });
  body.addEventListener('touchend', function (e) { if (!ok) return; ok = false; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (Math.abs(dx) < 70 || Math.abs(dy) > 45 || Date.now() - t0 > 700) return; var i = MX_ORDER.indexOf(tab) + (dx < 0 ? 1 : -1); if (i < 0 || i >= MX_ORDER.length) return; AU.play('ui_sel'); pause(MX_ORDER[i]); }, { passive: true });
}
/* ===== MENUX end ===== */
/* ---------- (a) the station ---------- */
function hsStIcon(k) {
  if (k === 'potion') return '<svg class="stic" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 22h36c0 10-8 18-18 18S6 32 6 22z" fill="#c9a24a" stroke="#14110d" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="24" cy="22" rx="18" ry="5" fill="#5a3a1c" stroke="#14110d" stroke-width="2.2"/><ellipse cx="24" cy="22" rx="13" ry="3" fill="#7a4e24"/><path d="M12 30c4 3 20 3 24 0" stroke="#e8cf7a" stroke-width="1.6" fill="none"/><path d="M17 15c-2-3 2-4 0-8M24 14c-2-3 2-4 0-8M31 15c-2-3 2-4 0-8" stroke="#dfe8f0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></svg>';
  return '<svg class="stic" viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="16" width="34" height="5" rx="1.5" fill="#cfd8de" stroke="#14110d" stroke-width="2"/><rect x="7" y="31" width="34" height="5" rx="1.5" fill="#cfd8de" stroke="#14110d" stroke-width="2"/><path d="M9 21v19M39 21v19" stroke="#14110d" stroke-width="2.4"/><circle cx="9" cy="42" r="2.4" fill="#33404e" stroke="#14110d" stroke-width="1.4"/><circle cx="39" cy="42" r="2.4" fill="#33404e" stroke="#14110d" stroke-width="1.4"/><rect x="12" y="7" width="9" height="9" rx="4.5" fill="#f4f1ea" stroke="#14110d" stroke-width="1.8"/><rect x="24" y="9" width="11" height="7" rx="3.5" fill="#7ecfc6" stroke="#14110d" stroke-width="1.8"/><path d="M14 27h20" stroke="#e84a4a" stroke-width="2.4" stroke-linecap="round"/><path d="M24 23v8" stroke="#e84a4a" stroke-width="2.4" stroke-linecap="round"/></svg>';
}
function hsStation(k, opt) {
  opt = opt || {}; hsCss(); hsCss2();
  var R = HS_REM[k], S = HS_ST[k], have = hsN(k), room = Math.max(0, HS_CAP - have), mx = Math.min(room, phCraftMax(R.mats));
  W.hsQ = W.hsQ || {}; var q = Math.max(1, Math.min(Math.max(1, mx), W.hsQ[k] || mx || 1)); W.hsQ[k] = q;
  if (opt.lesson) { mx = Math.max(1, mx); q = 1; }
  var host = document.getElementById('world') || document.body, o = document.getElementById('hsst');
  if (!o) { o = document.createElement('div'); o.id = 'hsst'; host.appendChild(o); W.dlg = true; W.path = []; if (W.ryo) W.ryo.v = 0; }
  o.className = 'k-' + k;
  var fp = Math.round(HS_PCT[HS_FINE[k]] * 100), np = Math.round(HS_PCT[k] * 100);
  var mats = R.mats.map(function (m) { var n = phMatN(m[0]), need = m[1] * q; return '<div class="mat' + (n < need ? ' lo' : '') + '">' + (typeof herbSvg === 'function' ? herbSvg(m[0]) : '') + '<div><span>' + phEsc(PH_MAT[m[0]]) + '</span><em>' + n + ' <small>/ ' + need + '</small></em></div></div>'; }).join('');
  var can = mx >= q && room > 0, lab = room < 1 ? 'Carrying ' + HS_CAP + '/' + HS_CAP : mx < 1 ? 'Need ingredients' : S.verb + ' \u00d7' + q;
  o.innerHTML = '<div class="box"><div class="hd">' + hsStIcon(k) + '<div><b>' + S.n + '</b><small>' + S.who + ': \u201c' + S.line + '\u201d</small></div><div class="car">Carrying<em>' + have + '/' + HS_CAP + '</em></div></div>' +
    '<div class="rc">' + hsSvg(k, 'hsbig') + '<div><b>' + R.n + '</b><p>Heals ' + np + '% max HP (+' + hsHp(HS_PCT[k]) + ') \u00b7 <i>Fine ' + fp + '% (+' + hsHp(HS_PCT[HS_FINE[k]]) + ')</i></p><p>One tap per ' + (k === 'potion' ? 'brew' : 'wrap') + '. Hit the gold for a Fine one.</p></div></div>' +
    '<div class="mats">' + mats + '</div>' +
    (opt.lesson ? '<div class="nt">Your first one. Watch the gauge.</div>' : '<div class="qty"><button type="button" class="t" data-a="min"' + (q > 1 ? '' : ' disabled') + '>Min</button><button type="button" data-a="dn"' + (q > 1 ? '' : ' disabled') + '>\u2212</button><b>' + q + '</b><button type="button" data-a="up"' + (q < mx ? '' : ' disabled') + '>+</button><button type="button" class="t" data-a="max"' + (q < mx ? '' : ' disabled') + '>Max</button></div>' +
    '<div class="nt">' + (room < 1 ? (k === 'dress' ? 'Dressing bag is full (' + HS_CAP + '). Use one first. Your gauze and tape keep.' : 'You can carry ' + HS_CAP + '. Use one first.') : 'Room for ' + room + ' more' + (can ? ' \u00b7 after: ' + (have + q) + '/' + HS_CAP : '')) + '</div>') +
    '<div class="go">' + (opt.lesson ? '' : '<button type="button" class="lv" data-a="x">Leave</button>') + '<button type="button" class="cr" data-a="go"' + (can ? '' : ' disabled') + '>' + lab + '</button></div></div>';
  o.onpointerdown = function (e) { e.stopPropagation(); };
  o.onclick = function (e) {
    e.stopPropagation(); var b = e.target.closest('button'); if (!b || b.disabled) { if (e.target === o && !opt.lesson) hsStClose(); return; }
    var a = b.dataset.a;
    if (a === 'x') { AU.play('ui_back'); hsStClose(); return; }
    if (a === 'up' || a === 'dn' || a === 'min' || a === 'max') { AU.play('tap'); W.hsQ[k] = a === 'up' ? q + 1 : a === 'dn' ? q - 1 : a === 'min' ? 1 : mx; hsStation(k, opt); return; }
    if (a === 'go') { AU.play('ui_sel'); o.remove(); hsMini(k, q, opt); }
  };
  ev('world:hs:station:' + k + ':' + have + ':' + mx);
}
function hsStClose() { var o = document.getElementById('hsst'); if (o) o.remove(); W.dlg = false; ev('world:hs:station:close'); try { root.FFF_FRZ_SETTLE('hs'); } catch (eS) {} }
/* the gauge: a needle sweeps back and forth; one tap per item. Gold = Fine. */
var HS_MG = { ok: [0.22, 0.78], fine: [0.43, 0.57], sweep: 900 };
function hsMiniArt(k, step) {
  if (k === 'potion') return '<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="88" rx="44" ry="5" fill="rgba(0,0,0,.35)"/><path d="M14 44h92c0 24-20 42-46 42S14 68 14 44z" fill="#c9a24a" stroke="#14110d" stroke-width="3" stroke-linejoin="round"/><ellipse cx="60" cy="44" rx="46" ry="11" fill="#4a2e14" stroke="#14110d" stroke-width="3"/><ellipse cx="60" cy="45" rx="36" ry="7" fill="' + (step ? '#7a4e24' : '#5b8a3c') + '"/><path d="M28 64c10 8 54 8 64 0" stroke="#e8cf7a" stroke-width="3" fill="none"/><path d="M84 6l-14 34" stroke="#8a6a44" stroke-width="5" stroke-linecap="round"/><path d="M84 6l-14 34" stroke="#14110d" stroke-width="1.4" stroke-linecap="round" opacity=".5"/><path d="M42 30c-3-6 3-8 0-14M60 28c-3-6 3-8 0-14" stroke="#dfe8f0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/></svg>';
  return '<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="88" rx="44" ry="5" fill="rgba(0,0,0,.35)"/><path d="M22 70c0-16 16-30 38-30s38 14 38 30v8H22z" fill="#e9c9a6" stroke="#14110d" stroke-width="3" stroke-linejoin="round"/><path d="M30 52h60v20H30z" fill="#f4f1ea" stroke="#14110d" stroke-width="2.6"/><path d="M44 52v20M58 52v20M72 52v20" stroke="#d8d1c0" stroke-width="2"/><path d="M80 48c10-4 18 2 18 10s-8 10-14 6" fill="#f4f1ea" stroke="#14110d" stroke-width="2.6"/><rect x="34" y="58" width="18" height="8" rx="2" fill="#7ecfc6" stroke="#14110d" stroke-width="2"/></svg>';
}
function hsMini(k, q, opt) {
  hsCss2(); opt = opt || {};
  var S = HS_ST[k], R = HS_REM[k], host = document.getElementById('world') || document.body, o = document.createElement('div');
  o.id = 'hsmg'; o.className = 'k-' + k; host.appendChild(o); W.dlg = true;
  var got = [], i = 0, raf = 0, t0 = performance.now(), busy = 0, frozen = root.FFF_HS_MG_FREEZE;
  function pos(now) { var u = ((now - t0) % (2 * HS_MG.sweep)) / HS_MG.sweep; return u <= 1 ? u : 2 - u; }
  function draw() {
    o.innerHTML = '<div class="hsc"><h4>' + S.ing + '</h4><div class="pg">' + R.n + ' ' + Math.min(i + 1, q) + ' / ' + q + '</div><div class="art">' + hsMiniArt(k, i) + '</div>' +
      '<div class="ga"><i class="ok" style="left:' + HS_MG.ok[0] * 100 + '%;right:' + (100 - HS_MG.ok[1] * 100) + '%"></i><i class="fn" style="left:' + HS_MG.fine[0] * 100 + '%;right:' + (100 - HS_MG.fine[1] * 100) + '%"></i><i class="nd"></i></div>' +
      '<div class="lab"><span>' + (k === 'potion' ? 'too cool' : 'loose') + '</span><span style="color:#ffd25a">FINE</span><span>' + (k === 'potion' ? 'scorched' : 'too tight') + '</span></div>' +
      '<div class="fx"></div><button type="button" class="tap">' + (k === 'potion' ? 'Stir!' : 'Pull!') + '</button>' + (opt.lesson ? '' : '<button type="button" class="sk">Skip \u00b7 all normal</button>') + '</div>';
  }
  draw();
  var nd = o.querySelector('.nd'), ga = o.querySelector('.ga');
  var gw = 0, drawnP = frozen != null ? +frozen : 0;
  function setNd(p) { drawnP = p; if (!gw) gw = ga.getBoundingClientRect().width; nd.style.transform = 'translate3d(' + (p * gw).toFixed(2) + 'px,0,0)'; }
  function hsFineHit() {
    /* v6568-dressing: score the needle that was drawn, not a later clock.
       The marker is 6px wide (centered) with a 2px outline; any visible overlap
       with the yellow band counts, plus 2px forgiveness at the edges. */
    var fn = o.querySelector('.fn'), pad = 4; /* 2px outline + 2px pad */
    if (nd && fn) {
      var nr = nd.getBoundingClientRect(), fr = fn.getBoundingClientRect();
      if (nr.width || fr.width) return nr.right + pad > fr.left && nr.left - pad < fr.right;
    }
    var half = gw ? (3 + pad) / gw : 0;
    return drawnP + half >= HS_MG.fine[0] && drawnP - half <= HS_MG.fine[1];
  }
  function frame(now) { if (!nd.isConnected) return; setNd(pos(now)); raf = requestAnimationFrame(frame); }
  if (frozen != null) setNd(frozen); else raf = requestAnimationFrame(frame);
  function grant(f) { got.push(f ? 1 : 0); }
  function next() {
    i++; if (i >= q) { cancelAnimationFrame(raf); o.remove(); /* frz: the gauge goes first, so a throw below can never leave it stuck over the map */ try { hsCraftDone(k, got, opt); } catch (eD) { W.dlg = false; W.busy = false; ev('world:hs:craft:err'); } try { root.FFF_FRZ_SETTLE('hs'); } catch (eS) {} return; }
    draw(); nd = o.querySelector('.nd'); ga = o.querySelector('.ga'); gw = 0; busy = 0; t0 = performance.now(); if (frozen == null) raf = requestAnimationFrame(frame); else setNd(frozen);
  }
  o.onpointerdown = function (e) {
    e.stopPropagation(); e.preventDefault(); if (busy) return;
    if (e.target.closest('.sk')) { AU.play('ui_back'); cancelAnimationFrame(raf); while (got.length < q) grant(0); i = q - 1; ev('world:hs:mini:skip'); next(); return; }
    if (!e.target.closest('.tap') && !e.target.closest('.ga') && !e.target.closest('.art')) return;
    busy = 1; cancelAnimationFrame(raf);
    var f = false; try { f = hsFineHit(); } catch (eF) {} /* frz: a throw here left the wrap game stuck on busy for good */
    if (root.FFF_HS_MG_FORCE != null) f = !!root.FFF_HS_MG_FORCE;
    grant(f); var fx = o.querySelector('.fx'); fx.textContent = f ? 'FINE!' : 'Done'; fx.className = 'fx' + (f ? ' fine' : '');
    try { AU.play(k === 'potion' ? 'craft_pot_work' : 'craft_wrap', { gain: 0.7 }); } catch (eA) {}
    ev('world:hs:mini:' + (f ? 'fine' : 'normal'));
    setTimeout(next, root.FFF_HS_MG_FAST ? 0 : 420);
  };
}
function hsCraftDone(k, got, opt) {
  var R = HS_REM[k], fine = got.filter(Boolean).length, norm = got.length - fine;
  R.mats.forEach(function (m) { phMatAdd(m[0], -m[1] * got.length); });
  for (var i = 0; i < fine; i++) SAVE.heal.push(HS_FINE[k]);
  for (i = 0; i < norm; i++) SAVE.heal.push(k);
  SAVE.craft = SAVE.craft || {}; SAVE.craft[k] = 1;
  try { AU.play(k === 'potion' ? 'craft_pot_finish' : 'craft_finish', { gain: 0.8 }); } catch (eA) {}
  save(); hud(); ev('world:hs:craft:' + k + ':' + norm + ':' + fine);
  hsResult(k, norm, fine, function () {
    W.dlg = false;
    if (opt.lesson) { W.v630Lesson = ''; SAVE.sc = SAVE.sc || {}; SAVE.sc.dress = 'learned'; save(); hud(); try { hsDressLearned(); } catch (e) { try { v630Learned('dress'); } catch (e2) {} } }
  });
}
/* the dressing lesson's close: the learned card (with how to use it) and Shiraishi's how-to lines (Erik: lessons explain using a remedy) */
var HS_DRESS_USE = [
  ['nurse', 'When it stings, tap that slot under your health.', { mood: 'neutral' }],
  ['nurse', 'Press the tape down when the ring closes. Miss it, you still get the whole dressing.', { mood: 'neutral' }],
  ['nurse', 'The Fine ones go first. Unless a plain one covers the scrape. Don\u2019t waste good work on a scratch.', { mood: 'neutral' }],
  ['nurse', 'Take that one. The first is on me.']
];
function hsDressLearned() {
  var o = document.getElementById('wpause'); if (o) o.className = ''; W.paused = false; hsCss(); hsCss2();
  dialog('<div class="hscard"><h4>New remedy learned</h4>' + hsSvg('dress', 'hsbig') + '<b class="nm">Healing Dressing</b><p>Heals ' + Math.round(HS_PCT.dress * 100) + '% max HP.<br>A Fine wrap heals ' + Math.round(HS_PCT[HS_FINE.dress] * 100) + '%.</p><div class="hsl"><div><span>Recipe</span><span>1 Clean Gauze + 1 Medical Tape</span></div><div><span>Wrap at</span><span>the cart, here</span></div><div><span>Carry</span><span>up to ' + HS_CAP + '</span></div><div><span>Use</span><span>Tap the slot \u00b7 Fine first</span></div></div></div>', [['OK', function () { scene(null, HS_DRESS_USE); }, 'hot']]);
  try { AU.play('pl_heal', { gain: 0.5 }); } catch (e) {}
  ev('world:recipe:dress');
}
function hsResult(k, norm, fine, then) {
  var R = HS_REM[k], host = document.getElementById('world') || document.body, o = document.createElement('div');
  o.id = 'hsmg'; o.className = 'k-' + k; host.appendChild(o);
  o.innerHTML = '<div class="hsc"><h4>' + (k === 'potion' ? 'Brewed' : 'Wrapped') + '</h4><div class="res">' +
    (fine ? '<div class="f">' + hsSvgF(k) + '<span>Fine ' + (k === 'potion' ? 'Kampo' : 'Dressing') + ' \u00d7' + fine + '</span><em>' + Math.round(HS_PCT[HS_FINE[k]] * 100) + '% \u00b7 +' + hsHp(HS_PCT[HS_FINE[k]]) + '</em></div>' : '') +
    (norm ? '<div>' + hsSvg(k) + '<span>' + R.n + ' \u00d7' + norm + '</span><em style="color:#dfe8f0">' + Math.round(HS_PCT[k] * 100) + '% \u00b7 +' + hsHp(HS_PCT[k]) + '</em></div>' : '') +
    '</div><div class="nt" style="margin-top:8px;color:#b9c8d6">Carrying ' + hsN(k) + '/' + HS_CAP + '. Tap the slot under your HP to use one.</div><button type="button" class="tap">OK</button></div>';
  o.onpointerdown = function (e) { e.stopPropagation(); };
  o.onclick = function (e) { e.stopPropagation(); if (!e.target.closest('.tap')) return; AU.play('ui_sel'); o.remove(); try { if (then) then(); } catch (eT) { W.dlg = false; } try { root.FFF_FRZ_SETTLE('hs'); } catch (eS) {} }; /* frz */
}
/* Ch1: the dressing cart in the nurse's office (handmade prop, right of the desk, by the curtained cot) */
var HS_CART = { at: [335, 298], spot: { id: 'dcart', r: [306, 240, 364, 300], at: [335, 322], face: 3 }, block: [310, 284, 360, 300] };
function hsCartSvg() {
  var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 52" width="48" height="52"><ellipse cx="24" cy="49" rx="20" ry="2.6" fill="rgba(40,50,60,.35)"/>' +
    '<path d="M7 22v24M41 22v24M7 38h34" stroke="#14110d" stroke-width="2.6"/><path d="M7 22v24M41 22v24" stroke="#9aa8b2" stroke-width="1.2"/>' +
    '<rect x="4" y="34" width="40" height="6" rx="2" fill="#cfd8de" stroke="#14110d" stroke-width="2"/><rect x="4" y="18" width="40" height="6" rx="2" fill="#e3eaee" stroke="#14110d" stroke-width="2"/>' +
    '<circle cx="8" cy="47" r="2.6" fill="#33404e" stroke="#14110d" stroke-width="1.4"/><circle cx="40" cy="47" r="2.6" fill="#33404e" stroke="#14110d" stroke-width="1.4"/>' +
    '<ellipse cx="13" cy="13" rx="6" ry="6.5" fill="#f4f1ea" stroke="#14110d" stroke-width="1.8"/><ellipse cx="13" cy="13" rx="2" ry="2.2" fill="#d8d1c0"/>' +
    '<rect x="21" y="9" width="10" height="10" rx="5" fill="#7ecfc6" stroke="#14110d" stroke-width="1.8"/><circle cx="26" cy="14" r="2" fill="#2f7f78"/>' +
    '<path d="M34 17l7-9M37 17l2-9" stroke="#14110d" stroke-width="1.6"/><circle cx="40.5" cy="7" r="1.8" fill="none" stroke="#14110d" stroke-width="1.3"/>' +
    '<rect x="10" y="29" width="12" height="5" rx="1" fill="#fff" stroke="#14110d" stroke-width="1.4"/><path d="M14 31.5h4M16 29.6v3.8" stroke="#e84a4a" stroke-width="1.4"/><ellipse cx="32" cy="32" rx="7" ry="2.4" fill="#cfd8de" stroke="#14110d" stroke-width="1.4"/></svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
}
(function () {
  var D = INT.room; if (!D || D._hsCart) return; D._hsCart = 1;
  D.spots.push(HS_CART.spot); D.block.push(HS_CART.block); OBJ.dcart = 1;
  TAGS_IN.room = TAGS_IN.room || {}; TAGS_IN.room.dcart = 'Craft';
})();
var hsRoomVend0 = roomVend;
roomVend = function () {
  hsRoomVend0.apply(this, arguments);
  var wsp = document.getElementById('wisp'); if (!wsp) return; hsCss2();
  var e = document.createElement('i'); e.className = 'hscart'; e.id = 'hscart';
  e.style.left = HS_CART.at[0] + 'px'; e.style.top = (HS_CART.at[1] - 60) + 'px'; e.style.zIndex = String(100 + HS_CART.at[1]); e.style.backgroundImage = hsCartSvg();
  wsp.appendChild(e); W.ints.push({ el: e });
};
var hsTagDefs0 = tagDefs;
tagDefs = function () {
  var out = hsTagDefs0.apply(this, arguments);
  if (W.inside && W.inside.id === 'room' && !(SAVE.craft && SAVE.craft.dress) && !(SAVE.sc && SAVE.sc.dress === 'cine')) out = out.filter(function (t) { return !(t && t.act && t.act.int === 'dcart'); });
  return out;
};
var hsIntAct0 = intAct;
intAct = function (a) {
  if (a === 'dcart' && W.inside && W.inside.id === 'room') { ev('world:int:act:room:dcart'); hsStation('dress', { lesson: SAVE.sc && SAVE.sc.dress === 'cine' }); return; }
  return hsIntAct0.apply(this, arguments);
};
/* the nurse lesson ends at the cart now, not in the Bag */
/* @@FFF_NC_BEGIN v6568-nursecart (Erik t903u): after the cabinet grab Ryo walks to the dressing cart (letterbox, a small camera
 * drift that follows him), sets the gauze and tape down on it, and THEN the first-wrap scene and the lesson station start there.
 * Input stays locked (W.cut + W.dlg) the whole way; a 6 s watchdog snaps him to the cart so it can never hang. Uses W.cutRun /
 * W.pan inside the existing world frame: no new loop. FFF_NC_OFF=1 restores the old in-place start. */
var NC = { dx: -40, dy: 4, sp: 150, lift: 200, reach: 420, stand: 240, drift: 0.14, driftMax: 22, wd: 6000 };
function ncSupplies(on) {
  var e = document.getElementById('ncsup');
  if (!on) { if (e && e.parentNode) e.remove(); return; }
  var wsp = document.getElementById('wisp'); if (!wsp || e) return;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 14" width="26" height="14"><ellipse cx="13" cy="12.6" rx="11" ry="1.4" fill="rgba(40,50,60,.3)"/>' +
    '<rect x="2" y="3.5" width="11" height="8" rx="1.6" fill="#fbfaf6" stroke="#14110d" stroke-width="1.3"/><path d="M4.5 5.5h6M4.5 7.5h6M4.5 9.5h6" stroke="#d9d3c4" stroke-width=".9"/>' +
    '<ellipse cx="19.5" cy="8" rx="4.6" ry="4.2" fill="#f2efe6" stroke="#14110d" stroke-width="1.3"/><ellipse cx="19.5" cy="8" rx="1.8" ry="1.6" fill="#b9b2a2" stroke="#14110d" stroke-width=".8"/></svg>';
  e = document.createElement('i'); e.id = 'ncsup'; e.setAttribute('aria-hidden', 'true');
  e.style.cssText = 'position:absolute;pointer-events:none;width:26px;height:14px;margin-left:-13px;background:url("data:image/svg+xml,' + encodeURIComponent(svg) + '") 0 0/100% 100% no-repeat';
  e.style.left = (HS_CART.at[0] + 2) + 'px'; e.style.top = (HS_CART.at[1] - 51) + 'px'; e.style.zIndex = String(101 + HS_CART.at[1]);
  wsp.appendChild(e); if (W.ints) W.ints.push({ el: e });
}
function ncCartWalk(done) {
  var r = W.ryo, gen = W.scGen | 0, fired = false, wd = null, to = [HS_CART.at[0] + NC.dx, HS_CART.at[1] + NC.dy]; /* beside the cart's left end, facing it, so the cart and what he sets down stay in view */
  if (root.FFF_NC_OFF || !r || !r.el || !W.inside || W.inside.id !== 'room') { done(); return; }
  W.cut = 1; W.ncCut = 1; W.path = []; W.arrive = null; r.v = 0; r.moving = false; r.run = false; W.run = false; W.dlg = true;
  try { cinBars(1); } catch (eB) {}
  ev('world:nc:walk');
  var pts = null; try { pts = findPath(r.x, r.y, to[0], to[1]); } catch (eP) { pts = null; }
  pts = (pts || []).map(function (q) { return [q[0], q[1]]; });
  if (pts.length) pts[pts.length - 1] = [to[0], to[1]]; else pts = [[to[0], to[1]]];
  var c0 = [W.cam.x, W.cam.y], r0 = [r.x, r.y];
  W.pan = { nc: 1, run: function () { if (!W.ncCut || !W.ryo) return; if (!scOk(gen) || !W.inside || W.inside.id !== 'room') { bail(); return; } var k = NC.drift, m = NC.driftMax;
    W.cam.x += (c0[0] + Math.max(-m, Math.min(m, (W.ryo.x - r0[0]) * k)) - W.cam.x) * 0.12;
    W.cam.y += (c0[1] + Math.max(-m, Math.min(m, (W.ryo.y - r0[1]) * k)) - W.cam.y) * 0.12; } };
  W.cutRun = function (dt) { if (!scOk(gen) || !W.inside || W.inside.id !== 'room') { bail(); return; } var t = pts[0]; if (!t) return; var dx = t[0] - r.x, dy = t[1] - r.y, d = Math.hypot(dx, dy), st = NC.sp / Math.max(0.05, cinK()) * dt;
    if (d <= st) { r.x = t[0]; r.y = t[1]; pts.shift(); } else { r.x += dx / d * st; r.y += dy / d * st; }
    var gx = to[0] - r.x, gy = to[1] - r.y; if (Math.hypot(gx, gy) > 4) r.dir = Math.abs(gx) > Math.abs(gy) ? (gx < 0 ? 1 : 2) : (gy < 0 ? 3 : 0); /* steady facing toward the cart, no zigzag flicker */ animWalk(r, Math.min(d, st)); place(r, 0); if (!pts.length) arrive(); }; var run0 = W.cutRun;
  wd = setTimeout(function () { ev('world:nc:watchdog'); arrive(); }, NC.wd);
  function bail() { if (fired) return; fired = true; clearTimeout(wd); ev('world:nc:bail'); off(1); } /* scene reset / room change mid-walk: let go at once */
  function arrive() { if (fired) return; fired = true; clearTimeout(wd); W.cutRun = null;
    if (!scOk(gen) || !W.inside || W.inside.id !== 'room') { ev('world:nc:bail'); off(1); return; }
    r.x = to[0]; r.y = to[1]; r.dir = 2; r.moving = false; r.v = 0; animWalk(r, 0); place(r, 0); ev('world:nc:at');
    var k = Math.max(0.05, cinK()), T = function (f, ms) { setTimeout(function () { if (!scOk(gen)) { ev('world:nc:bail'); off(1); return; } f(); }, Math.round(ms * k)); };
    try { wkitSetReachPose(2, 'open'); } catch (e1) {}
    T(function () { try { wkitSetReachPose(2, 'reach'); } catch (e2) {} ncSupplies(true); try { AU.play('place', { gain: 0.55 }); } catch (eA) {} ev('world:nc:set');
      T(function () { try { wkitSetReachPose(2, 'stand'); } catch (e3) {}
        T(function () { try { wkitClearPose(); } catch (e4) {} off(); ev('world:nc:done'); done(); }, NC.stand); }, NC.reach); }, NC.lift); }
  function off(drop) { var mine = W.ncCut; try { wkitClearPose(); } catch (eP) {}
    if (drop) { var dd = document.getElementById('wdlg'); if (!(dd && dd.offsetParent) && !document.getElementById('hsst')) W.dlg = false; } /* the lesson will not go on from here: never leave the input lock behind (state stays 'cine', the cart's Craft tag resumes it) */
    W.ncCut = 0; if (mine) { W.cut = 0; if (W.cutRun === run0) W.cutRun = null; } if (W.pan && W.pan.nc) W.pan = null; try { cinBars(0); } catch (eB) {}
    try { var a = W.aoi, n = 20; if (a && W.ryo) { W.trail = []; for (var i = 0; i <= n; i++) W.trail.push([a.x + (W.ryo.x - a.x) * i / n, a.y + (W.ryo.y - a.y) * i / n]); } } catch (eT) {} }
}
v630DressFetch = (function (f0) { return function () {
  phMatAdd('gauze', 1); phMatAdd('tape', 1);
  SAVE.sc = SAVE.sc || {}; SAVE.sc.dress = 'cine'; save();
  try { if (typeof cabArtSync === 'function') cabArtSync(); } catch (eC) {}
  try { v630SeeMat('gauze'); v630SeeMat('tape'); } catch (e0) {}
  W.dlg = true;
  ev('world:dress:cine');
  ncCartWalk(function () {
    W.dlg = true;
    try { nurseAnim('band'); } catch (e) {}
    try { actPlay('bandage'); } catch (e2) {}
    scene(null, [
      ['', '<p class="dim">Shiraishi rolls the cart over and wraps her own hand, neat and tight. Ryo copies it. The gauze bunches. The tape sticks to itself.</p>'],
      ['nurse', 'Good enough. Now one for the bag. Pull it tight on the beat.']
    ], function () { try { nurseAnimStop(true); } catch (e) {} ncSupplies(false); W.v630Lesson = 'dress'; W.dlg = false; hsStation('dress', { lesson: true }); });
  });
}; })(v630DressFetch);
/* @@FFF_NC_END */
var hsDressTalk0 = v630DressTalk;
v630DressTalk = function () { if (SAVE.sc && SAVE.sc.dress === 'cine') { W.v630Lesson = 'dress'; hsStation('dress', { lesson: true }); return; } return hsDressTalk0.apply(this, arguments); };
/* Ch2: the big bowl at the clinic's center is the brewing station */
var hsC2Tags0 = c2Tags;
c2Tags = function (id, D) {
  var out = hsC2Tags0.apply(this, arguments) || [];
  try {
    (out || []).forEach(function (t) { if (t && t.key === 'c2_clinic:sumire') t.fol = 'sumire'; }); /* v6.5.66: her Talk bubble rides on her, not on her counter spot */
    if (id === 'clinic' && hsLearned() && D && D.spots) {
      var s = D.spots.find(function (x) { return x.id === 'kettle'; });
      if (s && !out.some(function (t) { return t && t.act && t.act.int === 'kettle'; })) out.push({ key: 'clinic:kettle', lab: 'Brew', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: 84, obj: s.r, act: { int: 'kettle', face: s.face, id: 'int:kettle' } });
    }
  } catch (e) {}
  return out;
};
var hsTagsFrame0 = tagsFrame;
tagsFrame = function () {
  try { var L = W.tagL; if (L && L.length) for (var i = 0; i < L.length; i++) { var t = L[i]; if (t.fol === 'sumire') { var su = hsSu(); if (su && su.el) { var ny = su.y - 94; if (t.x !== su.x || t.y !== ny) { t.x = su.x; t.y = ny; t.ax = su.x; t.ay = su.y + 70; } } } } } catch (e) {}
  return hsTagsFrame0.apply(this, arguments);
};
/* v6568-oldwoman: Talk "..." bubbles sit above the NPC's head.
   c2Tags used y = s.r[1] - 4, which is right for furniture Look rects but lands
   at the waist or feet when a Talk rect was authored at the sprite's foot Y
   (Tome-baa in sentoU; any other short or old NPC with a feet-level box).
   Student NPCs, street crews, and Sumire already use sprite.y - ~94. */
(function () {
  var HEAD_PAD = 8; /* SPH + 8 = 94 at scale 1, matching Sumire / informant */
  function talkId(t) {
    if (t.fol && t.fol !== 'npc' && t.fol !== 'sumire') return t.fol;
    if (t.act && t.act.int) return t.act.int;
    if (t.key) { var p = String(t.key).split(':'); return p[p.length - 1]; }
    return '';
  }
  var TM = null; /* fxperf: per-tagsFrame who -> first live sprite map (the same first match the scan below finds), built once per frame instead of one W.ints scan per Talk tag */
  function talkMap() { var M = {}, list = W.ints || [], i, s, who; for (i = 0; i < list.length; i++) { s = list[i]; if (!s || s.gone || !s.el || !s.el.parentNode) continue; who = (s.el.dataset && (s.el.dataset.npc || s.el.dataset.who)) || s.nqid || s.id || ''; if (who && !(who in M)) M[who] = s; } return M; }
  var TMC = null, TMN = -1, TMF = -1, TMR = 0; /* GGD-341: the map survives across frames; it is rebuilt (at most once a frame) when W.ints changes length, a cached hit is no longer live/that person, or a tag misses */
  function tmWho(s) { return (s.el.dataset && (s.el.dataset.npc || s.el.dataset.who)) || s.nqid || s.id || ''; }
  function tmLive(s, sid) { return !!(s && !s.gone && s.el && s.el.parentNode && tmWho(s) === sid); }
  function tmGet(fr) { var n = (W.ints || []).length; if (!TMC || n !== TMN) { TMC = talkMap(); TMN = n; TMR = fr; } return TMC; }
  function tmFresh(fr) { if (TMR === fr) return false; TMC = talkMap(); TMN = (W.ints || []).length; TMR = fr; TM = TMC; return true; }
  function talkSpr(t) {
    if (t.fol === 'sumire' && typeof hsSu === 'function') return hsSu();
    var sid = talkId(t);
    if (!sid) return null;
    if (TM) { if (TM[sid] && tmLive(TM[sid], sid)) return TM[sid]; if (tmFresh(TMF) && TM[sid]) return TM[sid]; if (W.c2n && W.c2n[sid] && W.c2n[sid].el && W.c2n[sid].el.parentNode) return W.c2n[sid]; return null; }
    var list = W.ints || [], i, s, who;
    for (i = 0; i < list.length; i++) {
      s = list[i];
      if (!s || s.gone || !s.el || !s.el.parentNode) continue;
      who = (s.el.dataset && (s.el.dataset.npc || s.el.dataset.who)) || s.nqid || s.id || '';
      if (who === sid) return s;
    }
    if (W.c2n && W.c2n[sid] && W.c2n[sid].el && W.c2n[sid].el.parentNode) return W.c2n[sid];
    return null;
  }
  function talkHead(s) {
    var who = s.el && s.el.dataset && s.el.dataset.who, k = s.k != null ? s.k : ((typeof C2K !== 'undefined' && C2K[who]) || 1);
    var ph = (typeof SPH === 'number' ? SPH : 86);
    var h = ph * k;
    if (s.nqSit) h = h * 0.70; /* seated figure is shorter than the full cell */
    return s.y - h - HEAD_PAD;
  }
  function stickTalk(t) {
    if (!t || t.lab !== 'Talk' || t.obj) return;
    var s = talkSpr(t);
    if (!s || s.x == null || s.y == null) return;
    var ny = talkHead(s);
    if (t.x !== s.x || t.y !== ny) {
      t.x = s.x; t.y = ny;
      if (t.ax == null) t.ax = s.x;
      if (t.ay == null) t.ay = s.y + 36;
    }
    t.fol = t.fol || 'npc';
  }
  var tags0 = c2Tags;
  c2Tags = function (id, D) {
    var out = tags0.apply(this, arguments) || [];
    try { (out || []).forEach(stickTalk); } catch (e) { ev('world:oldwoman:err:tags:' + (e && e.message)); }
    return out;
  };
  var frame0 = tagsFrame;
  tagsFrame = function () {
    try {
      var L = W.tagL, i;
      if (L && L.length) { TM = null; TMF++; for (i = 0; i < L.length; i++) if (L[i] && L[i].lab === 'Talk') { if (!TM) TM = tmGet(TMF); stickTalk(L[i]); } }
    } catch (e) {}
    TM = null;
    return frame0.apply(this, arguments);
  };
})();

var hsTagTap0 = tagTap; tagTap = function () { if (HS.on) return false; return hsTagTap0.apply(this, arguments); };
var hsInteract0 = interact; interact = function () { if (HS.on) return false; return hsInteract0.apply(this, arguments); };
var hsC2Act0 = c2ActD;
c2ActD = function (k, a) {
  if (a === 'kettle' && k === 'clinic') { if (hsLearned()) hsStation('potion'); return true; }
  return hsC2Act0.apply(this, arguments);
};
/* ---------- the switch: Dr. Tsukikage's Kampo lesson ---------- */
function hsConvert() {
  var out = { dress: 0, kampo: 0, extra: 0, pairs: 0, loose: 0, yen: 0 };
  if (SAVE.sc && SAVE.sc.hsSwitch) return out;
  var heal = SAVE.heal || [], keep = [];
  heal.forEach(function (k) { if (k === 'dress' || k === 'bandage') out.dress++; else keep.push(k); });
  var pot = keep.filter(function (k) { return k === 'potion'; }).length, room = Math.max(0, HS_CAP - pot);
  out.kampo = Math.min(out.dress, room); out.extra = out.dress - out.kampo;
  for (var i = 0; i < out.kampo; i++) keep.push('potion');
  SAVE.heal = keep;
  var g = phMatN('gauze'), t = phMatN('tape'); out.pairs = Math.min(g, t) + out.extra; out.loose = g + t - 2 * Math.min(g, t); out.yen = out.loose;
  phMatAdd('gauze', -g); phMatAdd('tape', -t);
  if (out.pairs) { phMatAdd('leaf', out.pairs); phMatAdd('ginger', out.pairs); }
  if (out.yen) SAVE.items = (SAVE.items | 0) + out.yen;
  SAVE.sc = SAVE.sc || {}; SAVE.sc.hsSwitch = { v: 1, dress: out.dress, kampo: out.kampo, pairs: out.pairs, yen: out.yen }; save(); hud();
  ev('world:hs:convert:' + out.dress + ':' + out.kampo + ':' + out.pairs + ':' + out.yen);
  return out;
}
function hsCmpCard(stage) {
  var host = document.getElementById('world') || document.body, c = document.getElementById('hscmp');
  if (stage === 'off') { if (c) c.remove(); return; }
  if (!c) { c = document.createElement('div'); c.id = 'hscmp'; c.className = 'dlgcard'; c.setAttribute('aria-hidden', 'true'); host.appendChild(c);
    c.innerHTML = '<div class="c old">' + hsSvg('dress') + '<b>Healing Dressing</b><span class="v">+10 HP</span><span class="t">closes a cut</span></div><span class="vs">VS</span><div class="c kp hid">' + hsSvg('potion') + '<b>Kampo Potion</b><span class="v">+25% HP</span><span class="t">Fine brew 35%</span></div>'; }
  var kp = c.querySelector('.kp'), old = c.querySelector('.old');
  if (stage === 'kampo' || stage === 'win') kp.classList.remove('hid');
  if (stage === 'win') old.classList.add('dim');
}
function hsStage(stage, ms) { return ['@fn', function (next) { hsCmpCard(stage); if (stage === 'kampo') { try { AU.play('pl_heal', { gain: 0.4 }); } catch (e) {} } if (stage === 'win') { try { AU.play('place', { gain: 0.7 }); } catch (e2) {} } setTimeout(next, ms || 380); }]; }

/* ---------- the lesson cinematic: she brews, dips and pours into a bottle in her hand, walks it down and hands it to Ryo.
 * v6.5.66 herbcine (Erik t608/t609): no free-floating props. The bottle is a child of whoever holds it (Sumire's sprite, then Ryo's),
 * so it rides with them. The dipper is the only prop that moves on its own and it starts and ends hung on the brazier's corner.
 * Props are DOM in the sprite layer (world px, z = 100 + feet y), WAAPI / CSS animations of fixed length, finite c2Walk and camera moves.
 * A tap during a staged beat fast-forwards it; every timer / animation / walk checks HS.g, so a Reset / NG+ / slot load / room change
 * (scene generation) or the end of the scene drops the whole thing with nothing left behind. ---------- */
var HSC = { K: [611, 421], SU: [678, 450], RYO: [598, 612], AOI: [532, 624], HAND: [622, 606], VIA: [668, 522], GRIP: [676, 400], BP: [24, 38], BC: [35, 45], RH: [41, 49] };
var HS = { g: 0, on: false, ph: false, skip: false, t0: 0, timers: [], anims: [], walk: null, home: null, bound: false, sg: 0 };
function hsLayer() { return document.getElementById('wisp') || (typeof layer !== 'undefined' ? layer : null); }
function hsProp(id, x, y, w, h, html, z) { var L = hsLayer(); if (!L) return null; var e = document.getElementById(id); if (!e) { e = document.createElement('i'); e.id = id; e.className = 'hsprop'; L.appendChild(e); }
  e.style.left = (x - w / 2) + 'px'; e.style.top = (y - h) + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.zIndex = String(z != null ? z : 100 + Math.round(y)); if (html != null) e.innerHTML = html; return e; }
function hsPropsOff() { ['hssteam', 'hsstream', 'hsladle', 'hsbot', 'hsanchor'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); }
function hsBottleSvg(fill) { return '<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true"><defs><clipPath id="hsbcl"><path d="M16.8 10h6.4v4.6c4.6 1.9 7.6 5.6 7.6 10.4v6.8a3.4 3.4 0 0 1-3.4 3.4H12.6a3.4 3.4 0 0 1-3.4-3.4V25c0-4.8 3-8.5 7.6-10.4z"/></clipPath></defs><path d="M15 5h10v4h-10z" fill="#b98a52" stroke="#14110d" stroke-width="2"/><path d="M16 9h8v5c5 2 8 6 8 11v7a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-7c0-5 3-9 8-11z" fill="rgba(210,230,240,.35)" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><g clip-path="url(#hsbcl)"><rect class="hslq" x="8" y="10" width="24" height="30" fill="#7a4520" style="transform:translateY(' + (30 * (1 - (fill || 0))).toFixed(1) + 'px)"/></g><rect x="12" y="21" width="16" height="10" rx="2" fill="#efe4c8" stroke="#14110d" stroke-width="1.4" opacity=".9"/><path d="M20 30c-3-2-5-4-5-6.5 2 .4 3.4-.6 3.6-2 1 .9 1.8.9 2.8 0 .2 1.4 1.6 2.4 3.6 2-.1 2.5-2 4.5-5 6.5z" fill="#5f9e4a" stroke="#14110d" stroke-width="1"/><path d="M11 15c-1.2 1.6-2 3.4-2.2 5.4" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7" stroke-linecap="round"/></svg>'; }
/* the brass dipper: handle to the right (grip at x=44), bowl at the left end. Hung from the brazier's corner it points straight down. */
function hsDipperSvg() { return '<svg viewBox="0 0 44 24" width="100%" height="100%" aria-hidden="true"><path d="M14 10h26" stroke="#14110d" stroke-width="5" stroke-linecap="round"/><path d="M14 10h26" stroke="#b98a52" stroke-width="2.6" stroke-linecap="round"/><circle cx="42" cy="10" r="2.2" fill="none" stroke="#14110d" stroke-width="1.6"/><path d="M1.5 9h15a7.5 7.5 0 0 1-15 0z" fill="#d9b04a" stroke="#14110d" stroke-width="1.8" stroke-linejoin="round"/><ellipse class="hsdq" cx="9" cy="9.3" rx="6" ry="1.5" fill="#7a4520" opacity="0"/><path d="M4 12.5c1 2 3 3 5 3" stroke="#fff3c4" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/></svg>'; }
function hsCineCss() { if (document.getElementById('hscine')) return; var s = document.createElement('style'); s.id = 'hscine';
  s.textContent = 'body.hscine #wbub,body.hscine #wmark{display:none!important}body.hscine #wtags{display:none!important}body.hscine #wtags .wtag{pointer-events:none!important}' + '.hsprop{position:absolute;display:block;pointer-events:none}' +
    '#hssteam b{position:absolute;bottom:0;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff 0,#f2efe8 45%,rgba(240,236,228,0) 72%);opacity:0;animation:hspuff 1.5s ease-out 4}' +
    '#hssteam b:nth-child(2){animation-delay:.5s;left:60%}#hssteam b:nth-child(3){animation-delay:1s;left:35%}#hssteam b:nth-child(1){left:50%}' +
    '@keyframes hspuff{0%{opacity:0;transform:translate(0,0) scale(.5)}20%{opacity:.95}100%{opacity:0;transform:translate(6px,-34px) scale(1.9)}}' +
    '#hsladle{transform-origin:27px 10px;will-change:transform}#hsladle svg{overflow:visible}' +
    '#hsstream{background:linear-gradient(#a9692f,#7a4520);border-radius:0 0 2px 2px;transform-origin:50% 0;transform:scaleY(0);opacity:.95}' +
    '.hsbc{position:absolute;width:18px;height:18px;pointer-events:none;z-index:4;display:block}.hsbc svg{display:block;overflow:visible}.hsbc .hslq{transition:none}' +
    '@media (prefers-reduced-motion:reduce){#hssteam b{animation-duration:2.4s;animation-iteration-count:1}}';
  document.head.appendChild(s); }
function hsSu() { return W.c2n && W.c2n.sumire; }
function hsK(ms) { return root.FFF_HS_FAST ? 30 : (HS.skip ? 16 : ms); }
function hsAlive(g) { if (g !== HS.g) return false; if ((W.scGen | 0) !== HS.sg) { hsCineEnd(true); return false; } return true; }
function hsWait(ms, f) { var g = HS.g, t = { id: 0, f: null }; t.f = function () { var i = HS.timers.indexOf(t); if (i >= 0) HS.timers.splice(i, 1); if (!hsAlive(g)) return; f(); }; HS.timers.push(t); t.id = setTimeout(t.f, hsK(ms)); }
function hsAnim(el, frames, ms, done, ease) { var g = HS.g, a = null;
  if (el && el.animate) { try { a = el.animate(frames, { duration: Math.max(1, hsK(ms)), easing: ease || 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); } catch (e) { a = null; } }
  if (!a) { if (done) hsWait(ms, done); return null; }
  HS.anims.push(a); a.onfinish = function () { var i = HS.anims.indexOf(a); if (i >= 0) HS.anims.splice(i, 1); if (!hsAlive(g)) return; if (done) done(); }; return a; }
function hsSeq(list, done) { var i = 0, g = HS.g; (function nx() { if (!hsAlive(g)) return; if (i >= list.length) { if (done) done(); return; } var f = list[i++]; f(nx); })(); }
function hsWalk(s, x, y, sp, done) { var g = HS.g; if (!s || !s.el) { if (done) done(); return; } HS.walk = { s: s, x: x, y: y };
  c2Walk(s, x, y, root.FFF_HS_FAST ? sp * 10 : sp, function () { if (HS.walk && HS.walk.s === s) HS.walk = null; if (!hsAlive(g)) return; if (done) done(); }); }
/* tap / Enter / Space / Esc during a staged beat (never during a dialogue line) fast-forwards it. The 350 ms guard keeps the tap that
 * pressed Next from skipping the beat it just started. */
function hsFlush() { if (!HS.on || !HS.ph || HS.skip) return; HS.skip = true; ev('world:hs:cine:skip');
  HS.timers.slice().forEach(function (t) { clearTimeout(t.id); t.id = setTimeout(t.f, 0); });
  HS.anims.slice().forEach(function (a) { try { a.finish(); } catch (e) {} });
  if (HS.walk && HS.walk.s) { HS.walk.s.x = HS.walk.x; HS.walk.s.y = HS.walk.y; } }
function hsSkipBind() { if (HS.bound) return; HS.bound = true; var w = document.getElementById('world') || document.body;
  w.addEventListener('pointerdown', function () { if (HS.on && HS.ph && performance.now() - HS.t0 > 350) hsFlush(); }, true);
  root.addEventListener('keydown', function (e) { if (HS.on && HS.ph && performance.now() - HS.t0 > 350 && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) hsFlush(); }, true); }
function hsPhase(fn) { return function (next) { HS.ph = true; HS.skip = false; HS.t0 = performance.now(); var done = false;
  fn(function () { if (done) return; done = true; HS.ph = false; HS.skip = false; next(); }); }; }
/* the bottle belongs to whoever holds it: a child of that sprite, positioned by its centre in the sprite's own box.
 * While she walks it to Ryo it sits at her waist (HSC.BC) with no extra drawn hands \u2014 the bottle rides on her figure. */
function hsBottleIn(parent, cx, cy, fill) { var b = document.getElementById('hsbot'); if (b && b.parentNode !== parent) { b.remove(); b = null; }
  if (!b) { b = document.createElement('i'); b.id = 'hsbot'; b.className = 'hsbc'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = hsBottleSvg(fill || 0); parent.appendChild(b); }
  b.style.left = (cx - 9) + 'px'; b.style.top = (cy - 9) + 'px'; return b; }
function hsLiq(b, from, to, ms, done) { var q = b && b.querySelector('.hslq'); if (!q) { if (done) hsWait(ms, done); return; }
  hsAnim(q, [{ transform: 'translateY(' + (30 * (1 - from)).toFixed(1) + 'px)' }, { transform: 'translateY(' + (30 * (1 - to)).toFixed(1) + 'px)' }], ms, done, 'ease-in-out'); }
/* sprite box -> world: the sprite box is 68x91 for Sumire (feet at +87), SPW x SPH for the walkers */
function hsBoxO(s) { var k = s.k || 1; return [s.x - SPW * k / 2, s.y - SPH * k + 4]; }
function hsPose(g, d) { var P = HSC.GRIP; return 'translate(' + (g[0] - P[0]).toFixed(1) + 'px,' + (g[1] - P[1]).toFixed(1) + 'px) rotate(' + d + 'deg)'; }
function hsCineSetup(next) { hsCineCss(); HS.g++; HS.on = true; HS.skip = false; HS.timers = []; HS.anims = []; HS.walk = null; HS.sg = W.scGen | 0; hsSkipBind();
  try { document.body.classList.add('hscine'); } catch (eB) {} var su = hsSu(), L = [], g = HS.g; HS.home = su ? [su.x, su.y] : null;
  if (W.ryo) L.push([W.ryo, HSC.RYO[0], HSC.RYO[1], 90]); if (W.aoi && W.aoi.el && W.aoi.el.parentNode) L.push([W.aoi, HSC.AOI[0], HSC.AOI[1], 90]);
  if (su && su.el) { try { if (typeof celLoopOff === 'function') celLoopOff(su); } catch (e) {} L.push([su, HSC.SU[0], HSC.SU[1], 70]); }
  var a = hsProp('hsanchor', HSC.K[0], HSC.K[1] + 30, 2, 60, ''); /* live framing (e4139c5): same anchor, zoom and ease */
  L.forEach(function (q) { q[3] = root.FFF_HS_FAST ? q[3] * 10 : q[3]; });
  try { if (root.FFF_SCAM && a) FFF_SCAM.shot({ el: a }, { z: 1.32, ms: 2200, f: 0.42 }); } catch (e2) {}
  c2WalkAll(L, function () { if (!hsAlive(g)) return; if (W.ryo) { W.ryo.dir = 3; place(W.ryo, 0); } if (W.aoi && W.aoi.el) { W.aoi.dir = 3; place(W.aoi, 0); }
    if (su && su.el) { su.fa = Math.PI; try { waddle(su, 0, su.fa); } catch (e3) {} place(su, 0); }
    ev('world:hs:cine:setup'); hsWait(1300, next); }); }
/* brew: steam, she takes a glass bottle in her hands, unhooks the dipper, dips it into the bowl and tips it into the bottle (twice) */
function hsCineBrew(next) { var su = hsSu(), g = HS.g; if (!su || !su.el) { hsWait(600, next); return; }
  hsProp('hssteam', 611, 398, 30, 44, '<b></b><b></b><b></b>', 900); try { AU.play('craft_pot_work', { gain: 0.8 }); } catch (e) {}
  var BP = HSC.BP, BC = HSC.BC, P0 = HSC.GRIP;
  var bot = hsBottleIn(su.el, BC[0], BC[1], 0), dp = hsProp('hsladle', P0[0], P0[1] + 12, 44, 24, hsDipperSvg(), 100 + HSC.SU[1] + 6);
  dp.style.left = (P0[0] - 27) + 'px'; dp.style.top = (P0[1] - 10) + 'px';
  function pz(bx, by, d) { var r = d * Math.PI / 180; return hsPose([bx + 18 * Math.cos(r), by + 18 * Math.sin(r)], d); } /* bowl centre + angle -> pose (grip is 18 px behind the bowl) */
  var HANG = hsPose([659, 453], -90), UP = hsPose([664, 432], -62), DIP = pz(648, 414, -35), DIP2 = pz(647, 417, -38), LIFT = pz(650, 398, 5), OVER = pz(669, 391, -12), POUR = pz(668, 395, -36);
  dp.style.transform = HANG;
  var mx = su.x - 34 + BP[0] - 3, my = su.y - 87 + BP[1] - 7; /* the bottle's mouth, a little left of centre where the lip lands */
  var sm = hsProp('hsstream', mx + 1, my + 5, 4, 8, '', 100 + HSC.SU[1] + 8);
  function dq(on) { var q = dp.querySelector('.hsdq'); if (q) q.setAttribute('opacity', on ? '1' : '0'); }
  function pour(from, to, nx) { hsSeq([
    function (n) { hsAnim(dp, [{ transform: LIFT }, { transform: OVER }], 450, n); },
    function (n) { hsAnim(dp, [{ transform: OVER }, { transform: POUR }], 320, n, 'ease-in'); },
    function (n) { dq(false); hsAnim(sm, [{ transform: 'scaleY(0)', opacity: 0.95 }, { transform: 'scaleY(1)', opacity: 0.95 }], 140, null, 'ease-in'); hsLiq(bot, from, to, 760, null); try { AU.play('craft_pot_work', { gain: 0.35 }); } catch (e) {} hsWait(800, n); },
    function (n) { hsAnim(sm, [{ transform: 'scaleY(1)', opacity: 0.95 }, { transform: 'scaleY(1)', opacity: 0 }], 160, null); hsAnim(dp, [{ transform: POUR }, { transform: OVER }], 300, n); }
  ], nx); }
  function dip(pose, nx) { hsSeq([
    function (n) { hsAnim(dp, [{ transform: pose }, { transform: pose.replace(/translate\(([-\d.]+)px,([-\d.]+)px\)/, function (m, a, b) { return 'translate(' + a + 'px,' + (parseFloat(b) + 3) + 'px)'; }) }], 260, n, 'ease-in-out'); },
    function (n) { dq(true); try { AU.play('place', { gain: 0.25 }); } catch (e) {} hsAnim(dp, [{ transform: pose }, { transform: LIFT }], 420, n); }
  ], nx); }
  hsSeq([
    function (n) { try { AU.play('place', { gain: 0.5 }); } catch (e) {} hsAnim(bot, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 280, n, 'ease-out'); },
    function (n) { hsAnim(bot, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + (BP[0] - BC[0]) + 'px,' + (BP[1] - BC[1]) + 'px)' }], 420, n); },
    function (n) { hsWait(500, n); },
    function (n) { hsAnim(dp, [{ transform: HANG }, { transform: UP }], 380, function () { hsAnim(dp, [{ transform: UP }, { transform: DIP }], 300, n); }); },
    function (n) { dip(DIP, n); },
    function (n) { pour(0, 0.5, n); },
    function (n) { hsAnim(dp, [{ transform: OVER }, { transform: DIP2 }], 420, n); },
    function (n) { dip(DIP2, n); },
    function (n) { pour(0.5, 0.92, n); },
    function (n) { dq(false); hsAnim(dp, [{ transform: OVER }, { transform: UP }], 380, function () { hsAnim(dp, [{ transform: UP }, { transform: HANG }], 340, n); }); },
    function (n) { try { AU.play('craft_pot_finish', { gain: 0.8 }); } catch (e) {} hsAnim(bot, [{ transform: 'translate(' + (BP[0] - BC[0]) + 'px,' + (BP[1] - BC[1]) + 'px)' }, { transform: 'translate(0,0)' }], 420, n); },
    function (n) { var st = document.getElementById('hssteam'); if (st) st.remove(); var sx = document.getElementById('hsstream'); if (sx) sx.remove(); ev('world:hs:cine:pour'); hsWait(350, n); }
  ], next); }
/* hand-off: she walks down with the bottle at her waist, stops facing Ryo, holds it out; he takes it hand to hand */
function hsCineHand(next) { var su = hsSu(), b = document.getElementById('hsbot'), ry = W.ryo, g = HS.g, BC = HSC.BC;
  if (!su || !su.el || !ry) { hsWait(500, next); return; }
  if (b) b.classList.add('carry'); /* held low at her waist for the walk (no extra hands) */
  hsSeq([
    function (n) { hsWalk(su, HSC.VIA[0], HSC.VIA[1], 62, n); },
    function (n) { hsWalk(su, HSC.HAND[0], HSC.HAND[1], 62, n); },
    function (n) { su.fa = Math.PI; try { waddle(su, 0, su.fa); } catch (e) {} place(su, 0); ry.dir = 2; place(ry, 0); if (W.aoi && W.aoi.el) { W.aoi.dir = 2; place(W.aoi, 0); }
      hsWait(450, n); },
    function (n) { /* she holds it out toward him, lowering it to where his hand is */
      var o = hsBoxO(ry); HS.offer = [ry.x + 13, ry.y - 34]; HS.offerD = [HS.offer[0] - (su.x - 34 + BC[0]), HS.offer[1] - (su.y - 87 + BC[1])];
      hsAnim(b, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + HS.offerD[0].toFixed(1) + 'px,' + HS.offerD[1].toFixed(1) + 'px)' }], 560, n); },
    function (n) { /* he takes it: same world point, new owner, so it never jumps; then it settles in his hand */
      var o = hsBoxO(ry), lx = HS.offer[0] - o[0], ly = HS.offer[1] - o[1], RH = HSC.RH;
      try { b.getAnimations().forEach(function (q) { q.cancel(); }); } catch (e) {} hsBottleIn(ry.el, lx, ly, 0.92); b = document.getElementById('hsbot');
      try { AU.play('place', { gain: 0.6 }); } catch (e2) {} ev('world:hs:cine:give');
      hsAnim(b, [{ transform: 'translate(0,0)' }, { transform: 'translate(' + (RH[0] - lx).toFixed(1) + 'px,' + (RH[1] - ly).toFixed(1) + 'px)' }], 420, n); },
    function (n) { hsWait(450, n); }
  ], next); }
/* the end of the lesson: the bottle goes to his bag, she walks back to her counter, the camera eases out */
function hsCineBack(next) { var su = hsSu(), b = document.getElementById('hsbot'), g = HS.g, h = HS.home;
  try { if (root.FFF_SCAM) FFF_SCAM.end(); } catch (e) {}
  if (b) hsAnim(b, [{ opacity: 1, transform: b.style.transform || 'none' }, { opacity: 0, transform: 'translateY(-10px) scale(.4)' }], 420, function () { if (b.parentNode) b.remove(); }, 'ease-in');
  try { AU.play('pl_heal', { gain: 0.4 }); } catch (e1) {}
  if (!su || !su.el || !h) { hsWait(500, next); return; }
  hsSeq([
    function (n) { su.fa = Math.atan2(HSC.VIA[1] - su.y, HSC.VIA[0] - su.x); hsWalk(su, HSC.VIA[0], HSC.VIA[1], 62, n); },
    function (n) { hsWalk(su, HSC.SU[0], HSC.SU[1], 62, n); },
    function (n) { hsWalk(su, h[0], h[1], 62, n); },
    function (n) { if (W.ryo) { W.ryo.dir = 3; place(W.ryo, 0); } hsWait(300, n); }
  ], next); }
function hsCineEnd(stale) { HS.g++; HS.on = false; HS.ph = false; HS.skip = false; HS.timers = []; HS.walk = null; HS.anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); HS.anims = [];
  try { document.body.classList.remove('hscine'); } catch (eB) {} hsPropsOff(); var su = hsSu();
  if (stale) { try { if (root.FFF_SCAM && FFF_SCAM.clear) FFF_SCAM.clear(); } catch (eC) {} } /* a Reset / leave mid-beat drops the story camera too */
  if (stale && su && su.el && HS.home) { su.x = HS.home[0]; su.y = HS.home[1]; try { place(su, 0); } catch (eP) {} }
  if (su && su.el) { try { if (IMG.tsukikage_idle && typeof celLoop === 'function') celLoop(su, 'tsukikage_idle', 0, { ms: 420 }); } catch (e) {} } }
var hsScKill0 = scKill;
scKill = function () { try { if (HS.on) hsCineEnd(true); } catch (e) {} return hsScKill0.apply(this, arguments); };
var HS_LESSON = function () { return [
  ['@fn', hsPhase(hsCineSetup)],
  ['', '<p class="dim">She drops the mugwort and the ginger into the big brass bowl and lets it roll.</p>'],
  ['@fn', hsPhase(hsCineBrew)],
  ['', '<p class="dim">Steam rolls off it. She fills a little glass bottle from the bowl, dipper by dipper. It comes out dark. Ryo coughs.</p>'],
  ['tsukikage', 'Bitter means it works.'],
  ['@fn', hsPhase(hsCineHand)],
  ['ryo', 'It\u2019s warm.'],
  ['tsukikage', 'Now. Show me what you two have been patching yourselves up with.', { mood: 'neutral' }],
  hsStage('dress'),
  ['ryo', 'School nurse taught us. Gauze, tape. Wrap it tight.'],
  ['tsukikage', 'Neat. It closes a cut. It doesn\u2019t fix what\u2019s under it.', { mood: 'neutral' }],
  hsStage('kampo', 520),
  ['tsukikage', 'This works from the inside. Bruised ribs. The shaking after a fight. A dressing holds you together. This puts you back.', { mood: 'neutral' }],
  ['aoi', 'And it heals more?'],
  ['tsukikage', 'A lot more. And it grows stronger the stronger you get.', { mood: 'neutral' }],
  hsStage('win', 520),
  ['tsukikage', 'So stop using those. Hand me what\u2019s left. From now on, you drink this.', { mood: 'neutral' }],
  ['ryo', 'It smells like a gym bag.'],
  ['tsukikage', 'Then hold your nose. You brew your own at that bowl. One mugwort, one ginger. Come back a quarter dead.', { mood: 'neutral' }],
  ['tsukikage', 'When you need one, tap the slot under your health.', { mood: 'neutral' }],
  ['tsukikage', 'Drink as the ring meets the bottle and it works harder. Miss, you still get it all.', { mood: 'neutral' }],
  ['aoi', 'And the good ones?'],
  ['tsukikage', 'Fine brews go first. Unless a plain one already covers what you\u2019ve lost.', { mood: 'neutral' }],
  hsStage('off', 200),
  ['@fn', hsPhase(hsCineBack)]
]; };
function hsLearnedCard(then) {
  W.paused = false;
  dialog('<div class="hscard"><h4>New remedy learned</h4>' + hsSvg('potion', 'hsbig') + '<b class="nm">Kampo Potion</b><p>Heals ' + HS_REM.potion.heal() + '.<br>A Fine brew heals ' + HS_REM.potion.perf() + '.</p><div class="hsl"><div><span>Recipe</span><span>1 Mugwort Leaf + 1 Ginger Root</span></div><div><span>Brew at</span><span>the big bowl, here</span></div><div><span>Carry</span><span>up to ' + HS_CAP + '</span></div><div><span>Remedy slot</span><span>Dressing <i>\u2192</i> Kampo</span></div><div><span>Use</span><span>Tap the slot \u00b7 Fine first</span></div></div></div>', [['Next \u25b8', then, 'hot']]);
  try { AU.play('pl_heal', { gain: 0.5 }); } catch (e) {}
}
function hsSwapCard(o, then) {
  var rows = '';
  rows += '<div><span>' + o.dress + ' Healing Dressing' + (o.dress === 1 ? '' : 's') + '</span><span><i>\u2192</i> ' + o.kampo + ' Kampo Potion' + (o.kampo === 1 ? '' : 's') + '</span></div>';
  rows += '<div><span>' + o.pairs + ' Gauze + Tape set' + (o.pairs === 1 ? '' : 's') + '</span><span><i>\u2192</i> ' + o.pairs + ' Mugwort + ' + o.pairs + ' Ginger</span></div>';
  if (o.free) rows += '<div><span>First bottle</span><span><i>\u2192</i> 1 Kampo Potion, free</span></div>';
  if (o.yen) rows += '<div><span>' + o.yen + ' loose roll' + (o.yen === 1 ? '' : 's') + '</span><span><i>\u2192</i> \u00a5' + o.yen + '</span></div>';
  dialog('<div class="hscard"><h4>Old supplies traded in</h4><p>Dr. Tsukikage takes your dressings and gauze for the clinic.</p><div class="hsl">' + rows + '</div><p style="font-size:12px;color:#b9c8d6">Nothing was lost. Your remedy slot now holds Kampo.</p></div>', [['OK', then, 'hot']]);
}
function hsLesson(done) {
  W.dlg = true; ev('world:hs:lesson:start');
  scene(null, HS_LESSON(), function () {
    hsCmpCard('off'); hsCineEnd();
    SAVE.craft = SAVE.craft || {}; SAVE.craft.potion = 1; SAVE.sc = SAVE.sc || {};
    var o = hsConvert();
    if (!SAVE.sc.potGranted) { if (phCount('potion') < HS_CAP) { SAVE.heal.push('potion'); o.free = 1; } SAVE.sc.potGranted = 1; }
    SAVE.sc.pot = 'learned'; W.v630Lesson = ''; save(); hud(); try { hsVendors(); } catch (eV) {}
    hsLearnedCard(function () { hsSwapCard(o, function () { W.dlg = false; ev('world:hs:lesson:done'); if (done) done(); }); });
  });
}
if (typeof v630PotCine === 'function') v630PotCine = function () { hsLesson(); };
/* an old save that already learned Kampo before this build: convert once, the next time the bag is opened in Ch2 */
var hsPause0 = pause;
pause = function (tab) { hsPanelClose(); try { if ((SAVE.chapter | 0) >= 2 && SAVE.craft && SAVE.craft.potion && !(SAVE.sc && SAVE.sc.hsSwitch)) hsConvert(); } catch (e) {} return hsPause0.apply(this, arguments); };

/* ---------- after the lesson: Ch2 vendors, foe drops (Erik t416/t417) ---------- */
function hsLearned() { return (SAVE.chapter | 0) === 2 && !!(SAVE.craft && SAVE.craft.potion); }
/* c2gauze (Ernest t4231u/t4235u): Chapter 2 has no gauze or tape at all, before or after the Kampo lesson. Its healing materials come from the plants. */
function c2NoMed() { return typeof SAVE !== 'undefined' && !!SAVE && (SAVE.chapter | 0) === 2; }
var HS_ONO_PRE = 'Nothing on the shelves today. Try me later.';
var HS_ONO = []; /* Erik t1864u: Ono sells no seeds; Dr. Tsukikage's clinic is the one home for mugwort + ginger seed and pots */
var HS_V0 = null;
function hsVendors() {
  var ono = SHOPS.nq_gk2, mot = SHOPS.nq_motors, hase = SHOPS.s2_hase, P2M = (root.FFF_S2P2 && FFF_S2P2.MENU) || (hase && hase.items);
  if (!HS_V0) HS_V0 = { ono: ono ? ono.items.slice() : null, onoHi: ono && ono.hi, mot: mot ? mot.items.slice() : null, motHi: mot && mot.hi, hase: P2M ? P2M.slice() : null, haseHi: hase && hase.hi };
  var on = hsLearned(), nm = c2NoMed(), med = function (it) { return !(it.k === 'herb' && (it.hb === 'gauze' || it.hb === 'tape')); };
  function put(arr, list) { if (!arr || !list) return; arr.length = 0; list.forEach(function (x) { arr.push(x); }); }
  if (ono && HS_V0.ono) { put(ono.items, on ? HS_ONO : nm ? HS_V0.ono.filter(med) : HS_V0.ono); ono.hi = on ? 'Nothing here for you now. The doctor at the clinic has your herbs.' : nm ? HS_ONO_PRE : HS_V0.onoHi; }
  if (mot && HS_V0.mot) { put(mot.items, on || nm ? HS_V0.mot.filter(med) : HS_V0.mot); mot.hi = on || nm ? 'Cold cans. The bike stuff\u2019s not for kids.' : HS_V0.motHi; }
  if (P2M && HS_V0.hase) { put(P2M, on || nm ? HS_V0.hase.filter(med) : HS_V0.hase); if (hase) hase.hi = on || nm ? 'I fix bikes. Nothing on the shelf for you.' : HS_V0.haseHi; }
  try { if (root.FFF_S2MENUS && FFF_S2MENUS.syncShops) FFF_S2MENUS.syncShops(); } catch (eS) {}
  if (root.FFF_S2MENUS && FFF_S2MENUS.SHOPS && FFF_S2MENUS.SHOPS.s2_hase && FFF_S2MENUS.SHOPS.s2_hase.hi) { var H = FFF_S2MENUS.SHOPS.s2_hase; if (!H._hi0) H._hi0 = H.hi; H.hi = on || nm ? { fierce: 'I fix bikes. Nothing on the shelf for you.', strategic: 'I fix bikes. Nothing on the shelf for you.', balanced: 'I am still here. I fix bikes.' } : H._hi0; }
  return on;
}
var hsShop0 = c2Shop; c2Shop = function (id) { try { hsVendors(); } catch (e) {} return hsShop0.apply(this, arguments); };
var hsQuiet0 = koQuietMats;
koQuietMats = function (list, why) { if (hsLearned()) list = list.map(function (k) { return k === 'gauze' || k === 'tape' ? c2HerbDrop() : k; }); else if (c2NoMed()) { list = list.filter(function (k) { return k !== 'gauze' && k !== 'tape'; }); if (!list.length) { ev('world:c2gauze:drop:none:' + why); return; } } /* c2gauze: no Ch2 gauze/tape drops before the lesson either */ return hsQuiet0(list, why); };
/* ---------- save migration (silent) ---------- */
function hsMigrate() {
  if (!SAVE || !Array.isArray(SAVE.heal)) return;
  var n = 0; SAVE.heal = SAVE.heal.map(function (k) { if (k === 'bandage') { n++; return 'dress'; } return k; });
  if (SAVE.heal.indexOf('dress') >= 0) { SAVE.craft = SAVE.craft || {}; if (!SAVE.craft.dress) SAVE.craft.dress = 1; }
  if (hsLearned() && !(SAVE.sc && SAVE.sc.hsSwitch)) hsConvert();
  if (n) { try { save(); } catch (e) {} ev('world:hs:migrate:bandage:' + n); }
  try { hsVendors(); } catch (e2) {}
}
var hsLoad0 = load; load = function () { var r = hsLoad0.apply(this, arguments); try { hsMigrate(); } catch (e) { ev('world:hs:migrate:err'); } return r; };
/* after the lesson a quest pays herbs instead of medical stock: HS_QREW mugwort + ginger (balance_sim.py) */
var HS_QREW = { leaf: 1, ginger: 1 };
function hsQHerbs() { return hsLearned() && (SAVE.chapter | 0) >= 2; }
if (typeof qReward === 'function') { var hsQRew0 = qReward; qReward = function () {
  var swap = hsQHerbs(), r = hsQRew0.apply(this, arguments);
  try {
    if (swap) { phMatAdd('leaf', HS_QREW.leaf); phMatAdd('ginger', HS_QREW.ginger); save(); ev('world:hs:qrew:herbs'); /* c2gauze: the base no longer pays Ch2 gauze/tape, so nothing to take back */
      if (typeof r === 'string') r = '+' + HS_QREW.leaf + ' Mugwort Leaf \u00b7 +' + HS_QREW.ginger + ' Ginger Root' + (r.indexOf('Done') === 0 ? r.slice(4) : ' \u00b7 ' + r.replace(' Bond XP', ' XP')); }
    hsMigrate(); hud();
  } catch (e) {} return r; }; }
if (typeof rewardMain === 'function') { var hsRewMain0 = rewardMain; rewardMain = function (id) { var s = hsRewMain0.apply(this, arguments); if (hsQHerbs() && typeof s === 'string' && (s === 'Story progress' || /^\+\d+ Bond XP$/.test(s))) s = (HS_QREW.leaf + ' Mugwort Leaf and ' + HS_QREW.ginger + ' Ginger Root') + (s === 'Story progress' ? '' : ' \u00b7 ' + s); return s; }; }
/* ginger seed packet icon (handmade, the mugwort packet's shape with a ginger knob) */
var hsHerbSvg0 = herbSvg;
herbSvg = function (k) {
  if (k === 'gseed') return '<svg class="hbsvg" viewBox="0 0 40 40" aria-hidden="true"><path d="M9 6h22l-1 28H10z" fill="#e8d6b0" stroke="#14110d" stroke-width="2" stroke-linejoin="round"/><path d="M9 6l4 4h14l4-4" fill="#cdb98e" stroke="#14110d" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 26c1-4 6-5 8-2 2-3 7-2 8 1 2 0 3 3 1 4H13c-2 0-2-2-1-3z" fill="#d9a65a" stroke="#14110d" stroke-width="1.6"/><path d="M20 23c-1-5-3-8-6-10 4 1 6 4 6 10zM20 23c1-5 3-8 6-10-4 1-6 4-6 10z" fill="#6f9a4c" stroke="#14110d" stroke-width="1.2"/></svg>';
  return hsHerbSvg0.apply(this, arguments);
};

/* Codex how-to pages for Healing Dressing and Kampo Potion (Erik: amounts, use, Fine-first, cap, station, ingredients). Numbers come from HS_PCT / HS_CAP / HS_BONUS so the page stays in sync. */
function hsCxArt(k) {
  hsCss();
  var pot = k === 'potion', R = HS_REM[k], S = HS_ST[k];
  var n = Math.round(HS_PCT[k] * 100), f = Math.round(HS_PCT[HS_FINE[k]] * 100), b = Math.round(HS_BONUS * 100);
  var nh = hsHp(HS_PCT[k]), fh = hsHp(HS_PCT[HS_FINE[k]]), bh = hsHp(HS_BONUS);
  var ring = pot ? 'bottle' : 'wrap', verb = S.verb, sta = pot ? 'the big bowl in Dr. Tsukikage\u2019s clinic' : 'the cart in the nurse\u2019s office';
  var recipe = pot ? '1 Mugwort Leaf + 1 Ginger Root' : '1 Clean Gauze + 1 Medical Tape';
  var ing = pot
    ? '<p><b>Mugwort.</b> The clinic\u2019s top-row pots. Dr. Tsukikage sells the seed after the lesson.</p><p><b>Ginger.</b> The clinic\u2019s bottom-row pots, grown from ginger seed (Dr. Tsukikage\u2019s shop, \u00a52 a packet). Street drops and quests pay herbs after the lesson.</p>'
    : '<p><b>Gauze and tape.</b> Chapter One only: street drops, kits around the school, and the nurse\u2019s first lesson. Chapter Two has none.</p>';
  return '<div class="cxart hscx">' + hsSvg(k, 'hsbig') + '<b class="nm">' + R.n + '</b><p class="lead dim">' + R.who + ' taught this.</p>'
    + '<h4>HEALS</h4><div class="cxbox"><p>A regular one restores <b>' + n + '% max HP</b> (+' + nh + '). A Fine one restores <b>' + f + '%</b> (+' + fh + ').</p></div>'
    + '<h4>USE</h4><div class="cxbox"><p>Tap the remedy slot under your health. The ring closes on the ' + ring + '. Tap when they meet for a <b>+' + b + '% max HP</b> bonus (+' + bh + '). Miss or skip and you still get the full heal.</p><p>Fine ones are used first, unless a regular one already covers what you\u2019re missing, so a Fine isn\u2019t wasted.</p></div>'
    + '<h4>CARRY</h4><div class="cxbox"><p>Up to <b>' + HS_CAP + '</b> in total, regular and Fine together.</p></div>'
    + '<h4>MAKE</h4><div class="cxbox"><p>' + recipe + '. ' + verb + ' at ' + sta + '.</p><p>One tap per ' + (pot ? 'brew' : 'wrap') + '. Hit the gold on the gauge for a Fine one.</p></div>'
    + '<h4>INGREDIENTS</h4><div class="cxbox">' + ing + '</div></div>';
}
var hsArt0 = v630Article;
v630Article = function (cat, sel) {
  if (sel && sel.ok && sel.id === 'heal_dress') return hsCxArt('dress');
  if (sel && sel.ok && sel.id === 'heal_potion') return hsCxArt('potion');
  return hsArt0.apply(this, arguments);
};
/* a tapped remedy opens a detail page (full how-to fits the 390 screen); All items returns to the list */
var hsSec0 = v630Section;
v630Section = function (cat) {
  if (cat === 'food' && W.cxSel && (W.cxSel === 'heal_dress' || W.cxSel === 'heal_potion')) {
    var list = v630List(cat), sel = list.filter(function (x) { return x.id === W.cxSel; })[0];
    if (sel && sel.ok) {
      var heals = list.filter(function (x) { return x.id === 'heal_dress' || x.id === 'heal_potion'; });
      var tabs = heals.length > 1 ? ('<div class="cxtabs hscxtabs" role="tablist">' + heals.map(function (x) {
        return '<button type="button" role="tab" data-a="cx" data-id="' + x.id + '"' + (x.id === sel.id ? ' class="on" aria-selected="true"' : '') + '>' + x.lab + '</button>';
      }).join('') + '</div>') : '';
      return '<button type="button" class="cxback" data-a="cxhome">All sections</button><button type="button" class="cxback" data-a="cxcat" data-s="food" style="margin-left:14px">All items</button>' + tabs + v630Article(cat, sel);
    }
  }
  return hsSec0.apply(this, arguments);
};
var hsItems0 = v630Items;
v630Items = function () {
  var out = hsItems0.apply(this, arguments);
  try {
    out.forEach(function (x) {
      if (x.id === 'heal_dress' && (SAVE.craft || {}).dress) x.sub = Math.round(HS_PCT.dress * 100) + '% HP, Fine ' + Math.round(HS_PCT.dressF * 100) + '%. Wrap at the nurse\u2019s cart.';
      if (x.id === 'heal_potion') x.sub = Math.round(HS_PCT.potion * 100) + '% HP, Fine ' + Math.round(HS_PCT.potionF * 100) + '%. Brew at the clinic\u2019s bowl.';
    });
  } catch (e) {}
  return out;
};

root.FFF_HS = { station: hsStation, stClose: hsStClose, mini: hsMini, result: hsResult, beat: hsBeat, use: hsUse, pick: hsPick, n: hsN, pct: HS_PCT, mg: HS_MG, cart: HS_CART, vendors: hsVendors, migrate: hsMigrate, learned: hsLearned, noMed: c2NoMed, key: hsKey, panel: hsPanel, close: hsPanelClose, lesson: hsLesson, convert: hsConvert, cmp: hsCmpCard, cap: HS_CAP, cx: hsCxArt, bonus: HS_BONUS };
/* HEALSTYLE_END */

root.FFF_WKIT = { table: function () { return WKIT_TABLE; }, stocked: wkitStockedSet, give: wkitGive, strip: wkitStripSearches };
/* HH_BEGIN v6566-handheld */
/* v6566-handheld (GGD-93, Erik pt623u): the Kitsune BOY handheld. Chapter One side quest + six walk-up challengers + a menu tab.
 * Arai Sota (On-Call Room, Nurse's Hallway; v6568-staffroom) gives the quest after the Library; the handheld sits in the annex Print Room paper cabinet (sun1-faculty; the Staff Room confiscation box holds the note pointing there) (was: a desk in the new
 * Staff Room, now the On-Call Room). Walk up to a gold-ringed Talk bubble (handheld badge) to play one
 * Shonen Showdown match on the handheld's green LCD. A first win vs a new player gives your fighter 1/4 star (4 quarters = a star,
 * all stats up); all six fighters are playable from the start (v6568-hhsp; idea for later: a Ch3 unlock); rematch bets (v6567) move yen between Ryo and the challenger's finite purse. Beat the five, the fifth names Glitch
 * Kono (Storehouse Showers, v6.5.67); beating him (after the confrontation scene, v6568-cheats) gives the DOUBLE SHOT cheat (one early SUPER a match) and a passing rumor (v6568-hhch2: no journal lead in Chapter One). Menu > More > Handheld: VS CPU
 * practice anytime, rivals, the cheat pocket (one cheat, loads on start). Banter: BANTER.md as approved (tools/hh/hh_banter.js).
 * The handheld overlay runs its own rAF only while open and freezes the world layers like the Game Center cabinets. */
(function () {
  try {
  /* generated by tools/hh/banter_js.py from BANTER.md (approved by Erik, t598u). Do not edit by hand. */
var HH_BANTER = {"fierce":{"walk":[[["ryo","They've got a handheld out. I'm taking the match."],["aoi","{fast}I still don't like that we're stopping.{/fast} I know why we are."],["ryo","Then don't lecture. I play, we go."]],[["ryo","Every match is fire I don't burn wild in a real fight."],["aoi","I wish I hadn't been the one to say that first."],["ryo","You can hate it and still watch."]],[["aoi","Don't swing like you're already in the gym."],["ryo","I learn it when they hit the ground."],["aoi","{slow}Learn it cleaner.{/slow} That's the only reason I'm still standing here."]]],"named":{"sota":[["ryo","The kid who told us about it. I'm starting with him."],["aoi","He thinks he lent you a game. Don't you dare tell him what it's really for."],["ryo","I'm not stupid. He asked for a match. That's all he gets."]],"rin":[["ryo","She looks half-asleep. This'll be quick."],["aoi","She's holding a Ronin, Kazan, not a pillow. And she doesn't need our problems."],["ryo","Quiet match. I'm starting."]],"kaito":[["ryo","Music Hall kid wants a match. He picked the sharp one."],["aoi","He already got cornered once today. Win, then leave him his handheld."],["ryo","I'll win. I'm not doing a victory lap."]],"haru":[["ryo","First-year with the big one. I'll put him down quick."],["aoi","He's taking his mind off the hall, Kazan. You hear how that sounded?"],["ryo","I hear a match. That's all I'm saying out loud."]],"yuto":[["ryo","Yuto's got my fighter on that screen."],["aoi","So you're going to take it personally, of course."],["ryo","It's my stance. I'm taking it back. Then we move."]]},"super":[[["aoi","You spent the super the second it filled."],["ryo","That's what it's for."],["aoi","It's also a habit. Timing is what we're here to train."]],[["aoi","Loud. And completely untimed."],["ryo","They're still on the ground."],["aoi","And you threw it without reading him. Read first."]],[["aoi","You didn't even let the glow settle."],["ryo","Settling loses fights."],["aoi","Throwing it blind loses the next exchange. That's why we're here."]]],"low":[[["aoi","{fast}You're eating every hit. Guard exists, Kazan.{/fast}"]],[["aoi","One more like that and the match is over."],["ryo","Then I end it first."],["aoi","End it without throwing the match away. That's the deal I didn't want."]],[["aoi","You're one hit from a reset and still walking forward."],["ryo","Forward is how I got this far."],["aoi","Forward is also how you got that red bar. Guard."]]],"first":[[["ryo","First time against them. That's a win."],["aoi","Your fighter ticked up. A quarter star. Did you notice, or just the knockout?"],["ryo","I noticed the knockout."],["aoi","Notice the fire too. It ran cleaner. I still wish I didn't have to care."]],[["ryo","New name, new win. The fighter got stronger."],["aoi","That part's the game getting good. The other part is you. Don't mix them up in front of him."],["ryo","I wasn't going to."]],[["aoi","A quarter star. The system's working."],["ryo","Good. Then this stop counted."],["aoi","It counted. I don't like the clock. I'm folding anyway."]]],"rematch":[[["ryo","Again. Their money, my hands."],["aoi","A rematch is still a drill. Don't play like the first one never happened."],["ryo","I heard you."]],[["aoi","You're lining up another one. The hall isn't getting quieter."],["ryo","Then I'll win it faster."],["aoi","Win it cleaner. That's the only reason I haven't pulled you off."]],[["ryo","They want another. Fine."],["aoi","Fine. I hate how fine this is becoming."],["ryo","You can hate it after I win."]]],"loss":[[["ryo","Tch. I had that."],["aoi","You had it and threw it away. That's a lost drill, not a lost war."],["ryo","Next one, I keep some."]],[["aoi","You walked into it. I saw it. You saw it later."],["ryo","I felt it."],["aoi","Then use it. This is why I let you play."]],[["ryo","They read my jump."],["aoi","Because you jumped on the same breath three times. Break the habit."],["ryo","Then coach me."]]],"glitch":{"ap":[[["ryo","So this is the one they can't beat."],["aoi","And the one they think is cheating. I don't like the stop, Kazan. Don't rush it just to prove them wrong."],["ryo","I'm not proving anything. I'm playing him."]],[["ryo","Nobody can beat him, and they say he cheats or something. I was always going to play him."],["aoi","Keep your head. Prove it on the screen, not with your mouth. And nothing about the fire in front of him."],["ryo","On a handheld. Fine."]]],"win":[[["aoi","{slow}Double Shot.{/slow} One super off a half bar, once a match. Then the bar's empty."],["ryo","And a tournament at the arcade, later. I'll be there."],["aoi","Of course you will. Try arriving with a plan, and a clean read."]],[["aoi","{slow}Double Shot.{/slow} A super before the bar's full, one a match. That was his secret."],["ryo","And a tournament later, real cabinets. I'm in."],["aoi","Of course you are. Go in with a plan, not a charge."]]],"loss":[[["ryo","He threw a super off half a bar. That's not in the how-to."],["aoi","You saw the screen flicker and kept swinging anyway. Next time, {slow}watch{/slow} first. And keep your guard up."]],[["ryo","The screen glitched and then I was on the floor. That's cheating."],["aoi","Maybe. Prove it by winning. And listen when I say wait."]]]}},"strategic":{"walk":[[["ryo","They want a match. Good. We can use this."],["aoi","Same read. You play, I watch the habits."],["ryo","Call them if I miss one."]],[["aoi","Watch their intro. You can learn a pattern before the first hit."],["ryo","I'll learn it faster if you point it out."],["aoi","I will. That's why I'm here."]],[["ryo","Another screen. We don't have much clock."],["aoi","Then we make the minutes count. Clean combos, then we move."],["ryo","Your count."]]],"named":{"sota":[["ryo","We start with the kid who tipped us."],["aoi","He thinks he's teaching you a game. Let him. We take the lesson and we don't explain the rest."],["ryo","Fair match. That's all."]],"rin":[["aoi","She plays quiet. Don't give her a reason to look up."],["ryo","Ronin, late hits. You call the wait?"],["aoi","I'll tap your shoulder when she commits."]],"kaito":[["ryo","He picked the sharp one."],["aoi","He already got cornered once today. Win clean, leave him his zine."],["ryo","Clean. Then we go."]],"haru":[["ryo","First-year, heavy fighter."],["aoi","He wants a simple match. Give him one. You work on the timing."],["ryo","I can do both."]],"yuto":[["ryo","He's on my fighter."],["aoi","Then this is a good drill. Same stance, tighter output. I'll call the openings."],["ryo","Call them. I'm taking it back."]]},"super":[[["aoi","Hey. Not yet. Let him commit first."],["ryo","I already sent it."],["aoi","Next time you wait for my count."]],[["aoi","{brisk}Now.{/brisk} He's recovering."],["ryo","Got it."],["aoi","That's the timing I wanted."]],[["aoi","You used it on a guess."],["ryo","It looked open."],["aoi","Tell me before you throw it. We can be surer."]]],"low":[[["aoi","{fast}Guard.{/fast} You're eating it."]],[["aoi","Hey. Back a step. He's baiting the chase."],["ryo","I see it late."],["aoi","You see it now. Hold."]],[["aoi","One hit from a reset. Don't spend what's left on pride."],["ryo","Then tell me when."],["aoi","When he drops the guard. Not before."]]],"first":[[["ryo","First win. Quarter star."],["aoi","Good. The game's getting sharper. Your fire should follow."],["ryo","I'll take both."]],[["aoi","You read cleaner than the opener."],["ryo","Because you called the last one."],["aoi","I'll keep calling them. Put the star on the fighter and we move."]],[["ryo","New name, new win."],["aoi","Log it. Pattern, read, result. Same as a real door."],["ryo","Already logged."]]],"rematch":[[["aoi","Same opponent. We should already know the timing."],["ryo","Then call the change if they switch."],["aoi","I will. That's a rematch worth taking."]],[["ryo","Their money this time."],["aoi","The yen is theirs. The drill is ours. Don't mix the reasons out loud."],["ryo","I won't."]],[["aoi","If they repeat the delayed special, you wait."],["ryo","I bit it once already."],["aoi","Then this one is the proof."]]],"loss":[[["ryo","I saw it late."],["aoi","Then we count that habit, and we don't repeat it. I'm still with you."]],[["aoi","You chased a hit you didn't need and gave them the opening."],["ryo","I felt it."],["aoi","Earlier on the next one. I'll say it out loud if you want."]],[["ryo","They had my jump timed."],["aoi","Because you jumped on the same breath three times. I'll call the third one off next time."]]],"glitch":{"ap":[[["aoi","Last name on the list. Nobody's beaten him, and they think he cheats."],["ryo","So he wanted the match after we'd learned the rest."],["aoi","{brisk}Watch for anything that isn't on the how-to.{/brisk} And keep the fire out of the conversation."]],[["ryo","Last name, and everyone says he cheats or something."],["aoi","Then we watch the bar, not the fighter. You call it when it's wrong."],["ryo","Same read. I call it when it's wrong."]]],"win":[[["aoi","There it is. {slow}Double Shot.{/slow} One early super a match, bar back to zero."],["ryo","That's the rule that wasn't written down."],["aoi","Pocket it. One code a match. Time it, don't throw it in blind."],["ryo","He says the arcade's running a tournament. Real cabinets."],["aoi","Then we scout the board before we enter. Same as here."]],[["aoi","{slow}Double Shot.{/slow} An early super, once, then you start from zero. Write that down."],["ryo","Already written. And a tournament on real cabinets, later."],["aoi","Then we scout the board first. Same method as here."]]],"loss":[[["ryo","His super fired off a half bar. The screen flickered first."],["aoi","Then that's the tell. One early super a match, I'd guess. Throw yours first, or bait it out."],["ryo","Same read. Throw mine on the first, check the second."]],[["ryo","I saw the flicker and still ate the super."],["aoi","Knowing isn't the same as waiting. Don't repeat it."],["ryo","Next time I wait. Same read, just later."]]]}},"balanced":{"walk":[[["ryo","They look ready. I'll keep it clean."],["aoi","Good. They're hiding in a handheld. Let them have that."],["ryo","I will. I'm still here for the fire, not the fun."]],[["aoi","I keep thinking we should already be down the hall."],["ryo","We should. This still might help me reach them."],["aoi","I know. I'm coming around. I just haven't landed yet."]],[["ryo","Another challenger. You watching this one with me?"],["aoi","I was going to anyway. {quiet}Win or lose, I'm still here.{/quiet} Even when I argue with myself about the clock."]]],"named":{"sota":[["aoi","Arai-kun pointed us to this. Be decent to him, Kazan."],["ryo","I will. He earned a fair match."],["aoi","He trusted you with a secret. He doesn't need the other one."]],"rin":[["aoi","Ueda-san just got those headphones off. Don't make this another shock."],["ryo","I won't. A quiet match. She can have the first move if she wants it."],["aoi","That's the one I hoped you'd pick."]],"kaito":[["ryo","He wants a match. He picked the sharp one."],["aoi","He already got cornered once today. Leave him a win or a kind loss, not a story about us."],["ryo","I'll win clean. That's all."]],"haru":[["aoi","He's a first-year, Kazan. He's taking his mind off the hall."],["ryo","I hear it. I'll keep it fair."],["aoi","Fair, and then we go help the ones who can't play."]],"yuto":[["ryo","Yuto's got my fighter on that screen."],["aoi","Then be careful with your pride. He's just warming up so he doesn't hear the hum."],["ryo","I'll take the stance back. I won't make it cruel."]]},"super":[[["aoi","You spent it the second it filled."],["ryo","That's what it's for."],["aoi","Sometimes. Sometimes timing matters more, and that's what we came here for. I'm still deciding which this was."]],[["aoi","That one was clean. I felt it."],["ryo","So it is helping."],["aoi","I think so. Keep it up."]],[["aoi","Loud. Maybe too loud for a drill we should be finishing."],["ryo","It landed."],["aoi","It landed. I'm proud, and I'm looking at the door. Both can be true."]]],"low":[[["aoi","{fast}You're eating every hit. Guard exists, Kazan.{/fast}"]],[["aoi","One more like that and the match is over."],["ryo","Then I end it first."],["aoi","Please. I don't want this to be a waste of the time we borrowed."]],[["aoi","You're one hit from a reset and still walking forward."],["ryo","Forward is how I got this far."],["aoi","Forward is also how you got that red bar. I'm still with you. Guard anyway."]]],"first":[[["ryo","First time against them. That's a win."],["aoi","Your fighter ticked up. A quarter star."],["ryo","I noticed the knockout."],["aoi","I noticed you weren't shaking after. That's the part that's winning me over."]],[["ryo","New name, new win."],["aoi","Good. Thank them like it was only a game."],["ryo","It is, for them."],["aoi","For them. I'm glad we stayed. I think."]],[["aoi","A quarter star, and you kept it kind."],["ryo","That was the deal."],["aoi","I'm proud of that. I'm also watching the hall. Let me be both."]]],"rematch":[[["ryo","They want another."],["aoi","I was going to say no, and then I thought of the fire."],["ryo","So that's a yes?"],["aoi","A careful yes. Then we really go."]],[["aoi","A rematch is fine if you keep it light for them."],["ryo","I will. Lunch money, not a grudge."],["aoi","Good. I'm still nervous about the clock. I'm staying anyway."]],[["ryo","One more. Then we go."],["aoi","You said that last time."],["ryo","I mean it more now."],["aoi","I'll hold you to it. Then we move."]]],"loss":[[["ryo","I had that."],["aoi","You almost did. It's all right. This was a drill, not someone we failed."],["ryo","Next one, I keep my guard up."]],[["aoi","You walked into it."],["ryo","I felt it late."],["aoi","Then we take the lesson and we don't let it sour the stop. I'm still here."]],[["ryo","They had my jump timed."],["aoi","Because you jumped on the same breath three times. Next time, wait one beat."]]],"glitch":{"ap":[[["ryo","So this is the last one. The one they couldn't beat."],["aoi","And the one they think cheats. Be careful, not cruel. He doesn't need to hear the rest of why we play."],["ryo","I'll play him straight. Even if he doesn't."]],[["aoi","Last one. They said nobody can beat him, and that he might be cheating."],["ryo","I'll play him straight. You stay close."],["aoi","I'm already close. Even on the days I wobble about this."]]],"win":[[["aoi","{slow}Double Shot.{/slow} One early super a match, and the bar starts over."],["ryo","Still feels like cheating."],["aoi","It's a pocket code, not a stolen wallet. You can leave it unused."],["ryo","He also mentioned a tournament. Arcade cabinets. Later."],["aoi","We'll go. Together. You don't have to walk in alone."]],[["ryo","Double Shot. One early super a match. Feels crooked."],["aoi","Then we don't have to use it. The tournament news is enough."],["ryo","Arcade cabinets, later. We'll go. Together."]]],"loss":[[["ryo","His super came out before his bar was full. How?"],["aoi","That's his trick. You still played him fair."],["ryo","Next time we watch for the flicker. Stay with me on it."]],[["ryo","The screen flickered and I got hit by a super I didn't see coming."],["aoi","I know. You still didn't get ugly about it. That's what I'm proud of."],["ryo","Next time, slow and honest."]]]}}};
  /* glitchdbg: Glitch's win / loss banter now describes DEBUG MODE (the generated HH_BANTER line above still has the old Double Shot text; walk-up 'ap' lines are unchanged). */
  (function (G) { Object.keys(G).forEach(function (p) { var b = HH_BANTER[p] && HH_BANTER[p].glitch; if (b) { b.win = G[p].win; b.loss = G[p].loss; } }); })({"fierce":{"win":[[["aoi","{slow}Debug mode.{/slow} Half a bar at the start of every round. Supers that go through a block. Fifteen percent left after each one."],["ryo","And a tournament at the arcade, later. I'll be there."],["aoi","Of course you will. Try arriving with a plan, and a clean read."]],[["aoi","{slow}Debug mode.{/slow} A head start every round, and a super your block can't stop. That was his secret."],["ryo","And a tournament later, real cabinets. I'm in."],["aoi","Of course you are. Go in with a plan, not a charge."]]],"loss":[[["ryo","He started the round half charged. My block didn't even slow his super."],["aoi","Then we stop standing behind a guard. Make him spend that bar early, and get out of its way."]],[["ryo","The screen tore and then I was on the floor. My guard did nothing."],["aoi","Maybe it was never going to. Prove it by winning. Don't block the tear. {slow}Move.{/slow}"]]]},"strategic":{"win":[[["aoi","There it is. {slow}Debug mode.{/slow} A half bar every round, supers that ignore a block, and fifteen percent back after each."],["ryo","That's the rule that wasn't written down."],["aoi","Pocket it. It's always on. Don't lean on it blind."],["ryo","He says the arcade's running a tournament. Real cabinets."],["aoi","Then we scout the board before we enter. Same as here."]],[["aoi","{slow}Debug mode.{/slow} A head start every round, and a super that walks through a guard. Write that down."],["ryo","Already written. And a tournament on real cabinets, later."],["aoi","Then we scout the board first. Same method as here."]]],"loss":[[["ryo","His super went right through my block. The screen tore first."],["aoi","Then that's the tell. A block won't save you from it. Jump it, or step out. And count his bar."],["ryo","Same read. Don't block the tear."]],[["ryo","He starts every round half full, and I still ate the super."],["aoi","Knowing isn't the same as moving. Don't repeat it."],["ryo","Next time I move. Same read, just earlier."]]]},"balanced":{"win":[[["aoi","{slow}Debug mode.{/slow} Half a bar to start every round, supers through a block, and fifteen percent back after each."],["ryo","Still feels like cheating."],["aoi","It's an always-on build, not a stolen wallet. You can take it out of the handheld any time."],["ryo","He also mentioned a tournament. Arcade cabinets. Later."],["aoi","We'll go. Together. You don't have to walk in alone."]],[["ryo","Debug mode. A head start every round, and my guard's worthless against his super. Feels crooked."],["aoi","Then we don't have to use it. The tournament news is enough."],["ryo","Arcade cabinets, later. We'll go. Together."]]],"loss":[[["ryo","His super went straight through my guard. How?"],["aoi","That's his trick. You still played him fair."],["ryo","Next time we watch for the screen tearing. And I move."]],[["ryo","The screen tore and a super I blocked hit me anyway."],["aoi","I know. You still didn't get ugly about it. That's what I'm proud of."],["ryo","Next time, slow and honest. And out of the way."]]]}});
    /* sun3-kboy: SPIRIT CONDITIONING CONFIG. FINAL (Ernest t3320u/t3321u): Conditioning makes COMBOS cheaper ONLY. Specials are untouched (full 40 bar, dumped),
   * sigReady, the Shared Double, SPMAX (40) and keepSp are unchanged. Everything tunable lives in this one object; hh.js and the engine only read it.
   * unlock : pooled handheld stars (1 + floor(all fighters' first-win quarters / 4)) needed for Conditioning I, II, III (array length = number of levels).
   *          3 / 6 / 9 stars = 8 / 20 / 32 first wins. Chapter 1 has only 6 first wins, so Conditioning I opens in Chapter 2. No per-chapter cap: stars gate it.
   * who    : the party members whose combos cost less (both, so the Shared Double bench and a swap-in stay consistent).
   * combo  : spirit cost of a double / triple / quad by level (index 0 = no conditioning). Each level takes 5 off; the engine cuts (level 0 cost - level cost)
   *          from the cost that already includes the legendary +5, then clamps to floor.
   * floor  : lowest cost a conditioned combo can reach (key = cards in the combo). */
  root.FFF_COND = root.FFF_COND || {
    unlock: [3, 6, 9],
    who: ['ryo', 'aoi'],
    combo: { 2: [10, 5, 5, 5], 3: [20, 15, 10, 10], 4: [30, 25, 20, 15] },
    floor: { 2: 5, 3: 10, 4: 15 }
  };
  var HHA = function () { return root.FFF_S2ARC || null; };
  var HH_FIG = { ryo: 'Raven Cross', aoi: 'Lady Reika', masa: 'Son Genz\u014d', nails: 'Lucien de Valmont', goda: 'Magnus Steelborne', jin: 'Sh\u014dn\u2019Ryu' }; /* gg259: Six Realms roster on Kitsune BOY; ids unchanged so saves keep working */ /* v6568-hhsp renamed nails / goda / jin (see tools/hhsp/NOTES.md); ids unchanged so saves keep working */
  var HH_FORDER = ['ryo', 'aoi', 'masa', 'nails', 'goda', 'jin'];
  var HH_ORDER = ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch'];
  /* v6567-hh rematch wagers (Erik t673u): each challenger carries a finite purse ("<Name>'s money"). Winning a bet takes the stake out of it, losing puts it back
   * (never above the max), no bet pays nothing. No refill inside a chapter; HH_PURSE_NEXT is the next-chapter reset, TODO and deliberately NOT active. NG+ = a fresh SAVE.hh = full purses. */
  var HH_PURSE = { sota: 12, rin: 18, kaito: 20, haru: 22, yuto: 22, glitch: 30 };
  var HH_CAP = { sota: 3, rin: 3, kaito: 3, haru: 3, yuto: 3, glitch: 5 };
  var HH_PURSE_NEXT = null; /* TODO(next chapter): { sota: .., ... } applied once when the next chapter starts; null = not active */
  /* hhbroke (Erik t4155u / t4156u): when a player has no yen left he opens with his OWN line (one per player, his voice). The bet is locked at \u00a50 and the match is "just for fun". */
  var HH_BROKE = {
    sota: 'That\u2019s all my lunch money, Ryo. I can still lose to you for free.',
    rin: 'The ledger\u2019s blank. Play for free, and I\u2019ll mark you down as owed.',
    kaito: 'Tip jar\u2019s empty and the zines are all sold. Free game?',
    haru: 'Not one coin left. The vending machine got the last of it. Play for fun?',
    yuto: 'No yen left. Sports drinks and bus fare. Race you for nothing?',
    glitch: 'Balance: zero. You\u2019ve got my code and my money. We play free now.',
    mayu: 'Not a yen left, not even for a refill. Play me for free and I\u2019ll sketch you instead.',
    gen: 'You took the dango money, kid. One for free, then. Nothing left to lose.',
    koji: 'Nothing left till payday, and I can\u2019t expense this one. Free game?',
    dash: 'Flat broke, no tips till my next drop. Free round? Make it quick.',
    hayami: 'Ponta\u2019s tab ate my last yen. We play for nothing tonight, kid.',
    emi: 'No yen for the next song. Play for fun? Loser hums the chorus.' };
  var HH_SHORT = { sota: 'Sota', rin: 'Rin', kaito: 'Kaito', haru: 'Haru', yuto: 'Yuto', glitch: 'Glitch' };
  var HH_BETQ = { sota: 'Okay. Lunch money on it. Small.', rin: 'Whisper a number. Loser pays.', kaito: 'Stakes? Winner takes the tip jar.',
    haru: 'Vending-machine money, then. How many coins?', yuto: 'Yen on the line? Loser buys lunch.', glitch: 'Cash makes it honest. Name your number.' };
  /* where / who. at, talk: dungeon room px (lw for the library); fa: facing; seat: [sheet, row] for the seated pair */
  var HH_CH = {
    /* v6568-staffroom (GGD-107): Sota sits on the On-Call Room sofa (nurse-side room); Rin / Haru / Kaito / Yuto each have their own room off the Nurse's Hallway */
    sota: { n: 'Arai Sota', aiHabit: 'rushdown_air', npc: 's_boy', mb: 'mb_lib', room: 'oncall', id: 'hstaff', where: 'Nurse\u2019s Hallway', f: 'aoi', st: 1, art: 's_boy_map', at: [255, 560], pace: 70, /* t3418u: Sota stands and paces (no chair) */
      q: 'You found one too? Okay, quick match. Loser buys my soda.' },
    /* kbspread (Ernest t4221u): the five stand in their own sub-bases once it is cleared: Rin = Library Silent Study, Kaito = Print Studio, Haru = Cafeteria Break Room, Yuto = Storehouse Coach's Office (Sota stays on his hallway script) */
    /* kbhome (Ernest t4238u): once rescued they go home to their v6.5.86 spots in the nurse's building (at-risk events unchanged). Haru waits for the Cafeteria (he is at risk there); Yuto's spot is set by yutoPlace() */
    rin: { n: 'Ueda Rin', aiHabit: 'zoner_antiair', npc: 's_pony', mb: 'mb_lib', room: 'c1a', id: 'c1a', where: 'Nurse\u2019s Hallway \u00b7 Class 1-A', f: 'masa', st: 1.25, seat: ['lshp_pony_sit', 2], art: 'dl_pony_sit', at: [626, 356], tk: [530, 372],
      q: 'Sound off, volume down. Librarian rules. Now hand me a fighter.' },
    kaito: { n: 'Fujii Kaito', aiHabit: 'trickster', npc: 'art_stu', mb: 'mb_art', room: 'cmus', id: 'cmus', where: 'Nurse\u2019s Hallway \u00b7 Music Room', f: 'nails', st: 1.5, at: [236, 410], fa: Math.PI / 2,
      q: 'You got us out. One round. Then I\u2019m going back to the nurse.' },
    haru: { n: 'Taniguchi Haru', aiHabit: 'heavy_brawler', npc: 'cafe_stu', mb: 'mb_cafe', room: 'c1b', id: 'c1b', where: 'Nurse\u2019s Hallway \u00b7 Class 1-B', f: 'goda', st: 1.75, at: [480, 470], fa: Math.PI / 2,
      q: 'One round. I need my hands to stop shaking.' },
    yuto: { n: 'Sakai Yuto', aiHabit: 'bait_punish', npc: 'yuto', mb: 'mb_lib', room: 'coach', id: 'sf_coach', where: 'Storehouse \u00b7 Coach\u2019s Office', f: 'ryo', st: 2, at: [300, 430], fa: Math.PI,
      q: 'Raven Cross versus Raven Cross. Let\u2019s see who plays him better.' },
    glitch: { n: 'Glitch K\u014dno', aiHabit: 'rushdown_air', npc: 'glitch', dg: 'field', mb: 'mb_field', room: 'showers', id: 'sf_showers', where: 'Storehouse \u00b7 Showers', f: 'jin', st: 2, at: [880, 250], /* v6.5.67 (Erik t641u): behind the stall wall in the Showers, so his banter fits */ seat: ['lshp_boy_sit', 2], art: 'dl_boy_sit', get cheat() { return hhS().cheats.dbg ? 0 : 1; }, /* glitchdbg: he cheats (DEBUG MODE) until you have won it; the info line follows */
      q: 'So you finished the list. Sh\u014dn\u2019Ryu. And I don\u2019t play fair.' }
  };
  /* v6568-staffroom (Erik t914u / t919u): every Ch1 challenger talks normally first. Until Sota's quest is done (h.taught) that is ALL they do:
   * no gold ring, no Play. After it: the same chat line, then the Play dialog (C.q is the pre-match game talk). */
  var HH_CHAT = {
    rin: [['s_pony', 'Classroom\u2019s quieter than the library now. Nobody reads aloud in here.'], ['s_pony', 'I keep sitting where I sat before. Habit, I guess.']],
    kaito: [['art_stu', 'Music room has better light than the Print Studio. Don\u2019t tell the art teacher.'], ['art_stu', 'That piano key still hums. I\u2019m trying to draw the sound.']],
    haru: [['cafe_stu', 'Vending machine by the nurse ate two of my coins. Bad day for coins.'], ['cafe_stu', 'Class 1-B. Nobody\u2019s taking attendance, so I\u2019m always on time.']],
    yuto: [['yuto', 'Bag work. If I keep my hands busy, I don\u2019t hear the hum.'], ['yuto', 'The mat\u2019s free if you want to train. I\u2019m just warming up.']],
    glitch: [['glitch', '...'], ['glitch', 'You\u2019re standing in my light.']],
    sota: [['s_boy', 'Thanks for getting my brother’s Kitsune BOY back.']] };
  function hhTaught() { var h = SAVE.hh; return !!(h && h.taught); }
  /* ======================= v6568-hhch2: town customers, second chapter (Erik pt688u) =======================
   * Five regulars in the town shops of the second chapter, real talkable NPCs exactly like the Chapter One challengers: walk-up, name plate, their own portrait, the money
   * strip, Play / Not now (+ Talk for banter), rematch bets, first win = +1/4 star. Each has an own sprite (tools/hhch2/specs.py), an own bust
   * (tools/hhch2/paint_busts.py) and an own way of playing one of the six fighters (C.ai -> s2arc_fight aiStyle; the CPU level is the usual formula).
   * Each first win drops one piece of the arcade-tournament rumor; after three, the Regular at the Neon Game Center starts "The Arcade Tournament". */
  var HH_ORDER2 = ['mayu', 'gen', 'koji', 'dash', 'hayami', 'emi'];
  function hhC2st() { try { return c2S(); } catch (e) { return { e: {}, q: {} }; } }
  function hhP6() { return root.FFF_S2P6 || null; }
  Object.assign(HH_PURSE, { mayu: 40, gen: 55, koji: 55, dash: 40, hayami: 70, emi: 55 }); /* GGD-318: adult Ch2 rematch purses/caps (docs/GAME_BALANCE.md 1.8) */
  Object.assign(HH_CAP, { mayu: 5, gen: 7, koji: 7, dash: 5, hayami: 10, emi: 7 });
  Object.assign(HH_SHORT, { mayu: 'Mayu', gen: 'Gen', koji: 'K\u014dji', dash: 'Dash', hayami: 'Hayami', emi: 'Emi' });
  Object.assign(HH_BETQ, { mayu: 'Coffee money. Small stakes, clean lines.', gen: 'Dango money on it. Loser buys the box.', koji: 'Expense it. I mean\u2026 a small bet. Very small.',
    dash: 'Tip money, fast. Name it.', hayami: 'A drink\u2019s worth. Ponta keeps the tab honest.', emi: 'Booth money. Loser buys the next song.' });
  /* at = feet (room px), talk = where Ryo stands, th = tag height, sit = seated (legs clipped like the Kissa customers), k = sprite scale */
  HH_CH.mayu = { ch: 2, n: 'Hoshino Mayu', aiHabit: 'trickster', npc: 'hc2_mayu', pre: 'hc2_mayuY', base: 'npc_clerk', k: 1.39, id: 'c2_gekko', where: 'Kissa Gekko \u00b7 corner table', f: 'aoi', st: 2.25, ai: 'zoner', style: 'Zoner: keeps away, fires from range',
    at: [406, 712], fa: 0, sitSheet: 'hc2_mayuY_sit', sitRow: 1, talk: [406, 772], th: 40, /* GGD-388 step 5: she sits on the right-hand chair of the bottom corner table, facing the table (her own baked sit sheet, row 1 = side view facing west; feet at at[1], hips on the seat) */ /* GGD-348: was seated INSIDE the t3 table footprint (feet y676 < table z700, legs clipped 52%), so the table plate painted over her whole body and only the ... bubble showed. She now stands full-body on open floor just right of the corner table */
    cond: function () { var S = hhC2st(), n = (S.e || {}).n13; return ['paid', 'exch', 'look', 'done'].indexOf(n) >= 0 || (S.q || {}).cq2_n_tin === 9; },
    q: 'You keep looking at my handheld. Blue Lotus, keep-away. Want to get drawn into a corner?',
    walk: [['hc2_mayu', 'I sketch everyone who sits in here. You two make a good silhouette. Ready?'], ['aoi', 'She plays keep-away. Close the gap, don\u2019t chase.']],
    chat: [[['hc2_mayu', 'Gekko lets me sit here all night on one blend. I draw the regulars. You\u2019re in the book now.'], ['ryo', 'Give me a stronger jaw.']],
      [['hc2_mayu', 'Blue Lotus is all about space. Make them walk into it. It\u2019s just composition.'], ['aoi', 'She\u2019s not wrong.']],
      [['hc2_mayu', 'The deadline\u2019s at six a.m. So, obviously, I\u2019m playing handheld.']]],
    first: [['hc2_mayu', 'Ugh. You cut straight through my whole layout.']], rem: [['hc2_mayu', 'Fine. I\u2019m drawing you with a worse haircut.']], loss: [['hc2_mayu', 'Space wins. Come back when you can close a gap.']] };
  HH_CH.gen = { ch: 2, n: 'Ishida Gen', aiHabit: 'heavy_brawler', npc: 'hc2_gen', pre: 'hc2_genY', base: 'npc_fence2', k: 1.1, id: 'c2_nq_waga', where: 'Chiyo Wagashi \u00b7 on the stool by the steamer', f: 'goda', st: 2.5, ai: 'grapple', style: 'Grappler: walks you down and throws',
    at: [1075, 717], fa: 0, sitSheet: 'hc2_genY_sit', sitRow: 1, talk: [1075, 776], th: 44, /* GGD-388 step 5: he sits on the new wooden stool (cushion y~690), side view facing west toward the steamer, feet at at[1] */
    cond: function () { var S2 = root.FFF_S2; return !!((S2 && S2.qDone && S2.qDone()) || (hhC2st().q || {}).cq2_s2_waga === 9); },
    q: 'Lunch is dango and one round. Ironclad. I grab, I throw, I eat. You in?',
    walk: [['hc2_gen', 'Chiyo\u2019s anko is the only reason I survive the site. Let\u2019s go, kid.'], ['ryo', 'He grabs. Don\u2019t stand next to him doing nothing.']],
    chat: [[['hc2_gen', 'Since you two ran the punks out, I can buy sweets without paying a toll. I owe you a dango.']],
      [['hc2_gen', 'Thirty years pouring concrete. Grabbing is honest work.']],
      [['hc2_gen', 'Don\u2019t tell my wife about the second box. Or the handheld.'], ['aoi', 'Our lips are sealed.']]],
    first: [['hc2_gen', 'Ha! You threw ME around. Good hands, kid.']], rem: [['hc2_gen', 'Again! Ha. My knees are done.']], loss: [['hc2_gen', 'Got you! That\u2019s a site lift. Bend the knees next time.']] };
  HH_CH.koji = { ch: 2, n: 'Nakamura K\u014dji', aiHabit: 'bait_punish', npc: 'hc2_koji', pre: 'hc2_kojiY', base: 'kenta', k: 1.31, id: 'c2_nq_udon', where: 'Kitsune Udon \u00b7 the counter', f: 'masa', st: 2.5, ai: 'turtle', style: 'Turtle: blocks, waits, punishes',
    at: [810, 478], fa: 0, sitSheet: 'hc2_kojiY_sit', sitRow: 2, talk: [810, 540], th: 44, /* GGD-348 v3 (Erik t2279u): a real seated pose, not a clipped half-body. hc2_kojiY_sit.webp is baked from his own CKO rig (tools/ch2redraw bake.py, sitPose: thighs level, shins down, hands on the knees; same 208x272 cells as his idle, side view row 2) so palette, proportions and scale match his standing sheet; legs fully drawn, feet at at[1], hips over the fifth counter stool cushion (y~451). No CSS clip / inset / squash. GGD-336 history: seated ON the fifth counter stool */ /* GGD-336: seated ON the fifth counter stool (was the booth bench: only a tiny head showed behind the table, the bubble floated over an empty stool) */
    cond: function () { return true; },
    q: 'My lunch break got moved to nine p.m. One match. The Ronin waits. You\u2019ll get bored first.',
    walk: [['hc2_koji', 'Spreadsheets all day, then this. Blocking is the only thing I\u2019m good at.'], ['aoi', 'He turtles. Let him swing, then punish.']],
    chat: [[['hc2_koji', 'Oda-san keeps this stool for me. Same kitsune udon since the day I was hired.']],
      [['hc2_koji', 'My boss plays too. I let him win. Not you, though.']],
      [['hc2_koji', 'Patience is free. Mistakes cost. That\u2019s the job, and it\u2019s the game.']]],
    first: [['hc2_koji', 'You waited me out. Nobody waits me out.']], rem: [['hc2_koji', 'I\u2019ll file that under lessons learned.']], loss: [['hc2_koji', 'You swung first. Everybody swings first.']] };
  HH_CH.dash = { ch: 2, n: 'Sugimoto \u201cDash\u201d Daisuke', aiHabit: 'rushdown_air', npc: 'hc2_dash', pre: 'hc2_dashY', base: 'informant', k: 1.08, id: 'c2_j6_ramen', where: 'Ramen Kitsuneya \u00b7 at the counter', f: 'jin', st: 2.75, ai: 'rush', style: 'Rushdown: never stops coming',
    at: [244, 426], fa: 0, sitSheet: 'hc2_dashY_sit', sitRow: 2, talk: [250, 486], th: 44, /* GGD-388 step 5: he sits on the first red counter stool (cushion y~399), side view facing east, feet at at[1] */
    cond: function () { var P6 = hhP6(); if (!P6) return false; try { return P6.ORDER.indexOf(P6.stg()) >= 1 || !!P6.qDone(); } catch (e) { return false; } },
    q: 'Two minutes till my next drop. Long Fang, full throttle. Keep up?',
    walk: [['hc2_dash', 'Night shift, no brakes. Quick, my noodles are getting soggy.'], ['ryo', 'He rushes. Block, then hit back.']],
    chat: [[['hc2_dash', 'After you knocked those suits out, Tetsuo started feeding the riders for free. Best stop on my route.']],
      [['hc2_dash', 'I deliver to every arcade on the strip. I hear everything.']],
      [['hc2_dash', 'Long Fang\u2019s like the bike. Lean in and don\u2019t look back.']]],
    first: [['hc2_dash', 'Whoa. You actually blocked that? Nobody blocks that.']], rem: [['hc2_dash', 'Okay, okay. I\u2019m late anyway.']], loss: [['hc2_dash', 'Too slow! Gotta go, gotta go.']] };
  HH_CH.hayami = { ch: 2, n: 'Hayami Sh\u016bz\u014d', aiHabit: 'zoner_antiair', npc: 'hc2_hayami', pre: 'hc2_hayamiY', base: 'npc3_net', k: 1.36, id: 'c2_j6_izak', where: 'Izakaya Tanuki \u00b7 at the bar', f: 'ryo', st: 3, ai: 'counter', style: 'Counter-puncher: blocks, then answers',
    at: [979, 423], fa: 0, sitSheet: 'hc2_hayamiY_sit', sitRow: 2, talk: [979, 486], th: 44, /* GGD-388 step 5: his table has no chair, so he sits on the free bar stool at x 979 (cushion y~396), side view facing east; where: at the bar */ /* GGD-348 v2: was seated behind his table with the lower 52% clipped, so only a tiny head showed over the tabletop and the bubble floated ~73px above it over another NPC; now stands full-body just south of his table */
    cond: function () { return true; },
    pre1: [['j6_ponta', 'Hayami-san. I keep telling you, my regulars are dead.'], ['hc2_hayami', 'Not dead. Pacing myself.'], ['j6_ponta', 'Twenty years of pacing. He used to own the Neon Game Center boards. Go on, kids, he bites.']],
    q: 'Kaze Tenma. I played him when the cabinet was new. Sit. Show me what kids do now.',
    walk: [['hc2_hayami', 'Neon Game Center, nineteen eighty-something. My initials were on every board.'], ['aoi', 'He waits for your mistake. Don\u2019t give him one.']],
    chat: [[['hc2_hayami', 'Ponta pours, I sit. That\u2019s been the arrangement for twenty years.']],
      [['hc2_hayami', 'The Game Center used to be loud. Real crowds. Now it\u2019s the Regular and the kid in the jacket.']],
      [['hc2_hayami', 'Don\u2019t press buttons. Answer them.']]],
    first: [['hc2_hayami', 'Heh. You answered. Been a long time since anyone answered.']], rem: [['hc2_hayami', 'You again. Good. Keeps me awake.']], loss: [['hc2_hayami', 'Patience, kid. The old men always wait.']] };

  HH_CH.emi = { ch: 2, n: 'Sakuraba Emi', aiHabit: 'trickster', npc: 'tn_emi', pre: 'tn_emiY', base: 'npc_clerk', k: 1.39, id: 'c2_j6_kara', where: 'Karaoke Kitsune \u00b7 between sets', f: 'aoi', st: 2.75, ai: 'rush', style: 'Showboat: struts, taunts, then lunges in',
    at: [960, 680], fa: Math.PI / 2, talk: [960, 762], th: 30, /* GGD-348 v2: was a floating head (lower 52% clipped, no booth or table in front of her); now stands full-body in the lobby */
    cond: function () { return true; },
    q: 'Booth 2 is mine after this drink. Blue Lotus, showboat rules. You singing or playing?',
    walk: [['tn_emi', 'Idol practice is a long break between songs. One match. I lunge, you panic.'], ['aoi', 'She telegraphs. Don\u2019t buy the taunt, punish the lunge.']],
    chat: [[['tn_emi', 'Kaede-san lets me sit out here if I don\u2019t belt in the lobby.'], ['ryo', 'Deal. We\u2019ll keep it to the handheld.']],
      [['tn_emi', 'I want my initials on the Sh\u014dnen board. You two have been collecting rumors.'], ['aoi', 'So have you, I take it.']],
      [['tn_emi', 'Next set is a duet I haven\u2019t learned. Hence the handheld.']]],
    first: [['tn_emi', 'Ah! I lunged too early. Again.']], rem: [['tn_emi', 'Encore. I owe the booth a better showing.']], loss: [['tn_emi', 'See? You bought the taunt. I\u2019ll be in Booth 2.']] };
  /* the tournament rumor, one piece per customer beaten (in the order you beat them): who runs it, where, the place, the rule, the prize */
  var HH_RUMOR = [
    'Since you beat me, here\u2019s a rumor: somebody\u2019s putting together a real Sh\u014dnen Showdown tournament. The Regular, they say. The guy who never leaves the cabinets.',
    'Tournament? It\u2019s across town, on the strip. Past the ramen place, under the pink sign.',
    'The Neon Game Center. That\u2019s where the tournament is. Old cabinets, sticky floors. Ask the Regular.',
    'Entry rule\u2019s simple: bring your own handheld, and the regulars have to say you beat them. Real players only.',
    'Prize is a cheat code nobody in town has seen. That\u2019s everything I know.'];
  var HH_SVG = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="3" y="0.8" width="6" height="10.4" rx="1.2" fill="#2a1c00"/><rect x="4" y="2" width="4" height="3.4" fill="#9bbc0f"/><rect x="4.1" y="7.6" width="1.8" height=".7" fill="#f2b632"/><rect x="4.65" y="7.05" width=".7" height="1.8" fill="#f2b632"/><circle cx="7.4" cy="8" r=".6" fill="#f2b632"/></svg>';
  function hhEv(k) { try { ev('world:hh:' + k); } catch (e) {} }
  /* ---------- save (SAVE.hh, a key in fresh() so load keeps it) ---------- */
  function hhS() { var h = SAVE.hh; if (!h || typeof h !== 'object') h = SAVE.hh = {};
    if (!h.unl || !h.unl.allv) h.unl = { ryo: 1, aoi: 1, masa: 1, nails: 1, goda: 1, jin: 1, allv: 1 }; /* v6568-hhsp: every fighter from the start; older saves (ryo + beaten owners) migrate here */ if (!h.qs) h.qs = {}; if (!h.beat) h.beat = {}; if (!h.bn) h.bn = []; if (!h.cheats) h.cheats = {}; if (!h.bp) h.bp = {}; if (!h.named) h.named = {}; if (!h.gl) h.gl = {};
    if (!h.sel || !h.unl[h.sel]) h.sel = 'ryo';
    if (h.cheats.dbl && !h.cheats.dbg) h.cheats.dbg = 1; /* v6.7.17: DOUBLE SHOT is its own cartridge in Kitsune BOY Color, so a loaded Double Shot stays loaded (was rewritten to DEBUG MODE) */ /* glitchdbg save migration: Double Shot owners get DEBUG MODE (so Glitch stops cheating), and a loaded Double Shot loads DEBUG MODE */
    /* v6568-hhch2 save migration: Glitch used to open the journal lead "The Arcade Tournament" (h.lead) in Chapter One. Now he only drops a rumor (h.rumor);
     * the quest (h.tq) starts with the Regular at the Neon Game Center in the second chapter. qs (star quarters) are kept as they are. */
    /* v6568-staffroom old saves: a Sota win = the quest is done; owning the handheld (old Staff Room pickup) or an old tip = quest started with the key */
    if (h.beat && h.beat.sota && !h.taught) { h.taught = 1; h.tip = 1; h.key = 1; h.ann = 1; }
    if (!h.kbm) { h.kbm = 1; if (h.own || h.taught) { h.rs = { ent: 1, staff: 1, prin: 1, print: 1 }; h.clr = 1; h.cine = 1; } } /* kboyscript: saves from before the room search are auto-cleared, never stranded */
    if ((h.own || h.tip) && !h.key) { h.tip = 1; h.key = 1; if (h.own) h.ann = 1; }
    if (h.lead) { h.rumor = 1; delete h.lead; } if (!h.rum || typeof h.rum !== 'object') h.rum = {}; if (!h.c2) h.c2 = {};
    return h; }
  function hhOwn() { return !!(SAVE.hh && SAVE.hh.own); }
  function hhMax(id) { return HH_PURSE[id] | 0; }
  function hhMoney(id) { var h = hhS(); if (!h.pu || typeof h.pu !== 'object') h.pu = {}; var m = h.pu[id]; if (typeof m !== 'number' || m !== m) m = hhMax(id); return (h.pu[id] = Math.max(0, Math.min(hhMax(id), Math.floor(m)))); }
  function hhBroke(id) { return hhMoney(id) < 1; } /* hhbroke: out of yen = gray-silver ring + slump idle + his own opener + a \u00a50 "just for fun" match */
  function hhBetMax(id, yen) { return Math.max(0, Math.min(HH_CAP[id] | 0, (yen == null ? SAVE.items : yen) | 0, hhMoney(id))); }
  /* settle a stake: win = the stake moves from their money to yours; loss = from yours to theirs, capped at their max. Returns the signed yen change for Ryo. */
  function hhSettle(id, won, wg) { var h = hhS(); wg = wg | 0; if (wg < 1) return 0; var d;
    if (won) { d = Math.min(wg, hhMoney(id)); h.pu[id] = hhMoney(id) - d; SAVE.items = (SAVE.items | 0) + d; }
    else { d = -Math.min(wg, SAVE.items | 0); h.pu[id] = Math.min(hhMax(id), hhMoney(id) - d); SAVE.items = (SAVE.items | 0) + d; }
    save(); try { hud(); } catch (e) {} hhEv('bet:' + id + ':' + (won ? 'w' : 'l') + ':' + d); return d; }
  /* v6568-hhch2 (Erik pt688u): stars cap at 10 (was 5), still +1/4 per first win. Stars 1-5 boost exactly as before (+6% dmg, +6% hp, +4% speed each);
   * each star from 6 to 10 adds half that (+3 / +3 / +2). Chapter One can never pass 5 (six first wins = 1.5 stars), so it is untouched. */
  var HH_STAR_MAX = 10;
  function hhStars(f) { var q = (hhS().qs[f] | 0); return Math.min(HH_STAR_MAX, 1 + Math.floor(q / 4)); }
  function hhQ(f) { var q = (hhS().qs[f] | 0); return hhStars(f) >= HH_STAR_MAX ? 4 : q % 4; }
  function hhStarV(f) { var st = hhStars(f); return st >= HH_STAR_MAX ? HH_STAR_MAX : st + hhQ(f) / 4; } /* stars with quarters, for the display */
  /* ---------- sun3-kboy: SPIRIT CONDITIONING (Ernest t3312u / t3320u). Pooled stars from every fighter unlock levels; each level makes COMBOS cost less. Specials are untouched.
   * Every number (unlock stars, costs, floors) is in FFF_COND (tools/hh/cond_cfg.js). The engine hook is tools/kcond/patch_cond.py (comboCost); gearPst below hands the level over. ---------- */
  var COND = root.FFF_COND, HH_ROMAN = ['', 'I', 'II', 'III', 'IV'];
  function hhPoolQ() { var q = hhS().qs || {}, n = 0; for (var k in q) n += q[k] | 0; return n; }
  function hhPoolStars() { return Math.min(HH_STAR_MAX, 1 + Math.floor(hhPoolQ() / 4)); }
  function hhPoolV() { var n = hhPoolQ(), st = hhPoolStars(); return st >= HH_STAR_MAX ? HH_STAR_MAX : st + (n % 4) / 4; }
  function hhCondLevel() { if (!hhOwn()) return 0; var st = hhPoolStars(), n = 0; for (var i = 0; i < COND.unlock.length; i++) if (st >= COND.unlock[i]) n = i + 1; return n; }
  function hhCondNums(l) { var o = {}; [2, 3, 4].forEach(function (n) { var a = COND.combo[n]; o[n] = Math.max((COND.floor && COND.floor[n]) || 0, a[Math.max(0, Math.min(a.length - 1, l))]); }); return { dbl: o[2], tri: o[3], quad: o[4] }; }
  function hhCondFmt(t, l) { var k = hhCondNums(l); return String(t).replace(/\{dbl\}/g, k.dbl).replace(/\{tri\}/g, k.tri).replace(/\{quad\}/g, k.quad); }
  function hhCondTxt(l) { var k = hhCondNums(l); return 'Double ' + k.dbl + ' \u00b7 Triple ' + k.tri + (l >= COND.unlock.length ? ' \u00b7 Four ' + k.quad : ''); }
  var hhGP0 = gearPst; gearPst = function (pst, who) { var p = hhGP0.apply(this, arguments); try { var l = hhCondLevel(); if (l && p && typeof p === 'object' && COND.who.indexOf(who || SAVE.act) >= 0) p.cond = l; } catch (e) {} return p; };
  /* returns the new level (and toasts) the first time a level is reached; quiet = no toast (the first-win result card already lists it) */
  function hhCondCheck(quiet) { var h = hhS(), l = hhCondLevel(); if (l <= (h.cs | 0)) return 0; h.cs = l; save(); hhEv('cond:up:' + l); if (!quiet) toast('Spirit Conditioning ' + HH_ROMAN[l] + ' \u00b7 ' + hhCondTxt(l)); return l; }
  var COND_L = {
    accept: { fierce: [['ryo', 'No. Gouki\u2019s still out there. I\u2019m not detouring for a game.'], ['aoi', 'Wait.'], ['ryo', 'People are still getting dragged into that gym, and you want me to fetch a toy?'], ['aoi', 'I said wait. We take the key. I\u2019ll tell you why when I know why.'], ['ryo', 'Tch. Fast, then. I\u2019m not playing once we have it.']],
      strategic: [['ryo', 'We have a trail. I\u2019m not detouring for a game while he\u2019s feeding.'], ['aoi', 'Wait.'], ['ryo', 'Give me one reason that isn\u2019t \u201cbecause he asked.\u201d'], ['aoi', 'I don\u2019t have one yet. That\u2019s why I want to look. We take the key and keep it short.'], ['ryo', 'Your count. We don\u2019t linger.']],
      balanced: [['ryo', 'A game. People are still getting hurt, and you want me to go play one?'], ['aoi', 'Wait. Kazan\u2014'], ['ryo', 'We don\u2019t have time for this.'], ['aoi', 'I know we don\u2019t. I\u2019m asking you to get it anyway. Please.'], ['ryo', '\u2026Fast. The people who need us come first.']] },
    /* The pickup and first-match scenes carry these conversations; kept empty to avoid duplicate explanations. */
    pick: { fierce: [], strategic: [], balanced: [] },
    teach: { fierce: [], strategic: [], balanced: [] },
    up: { 1: {
      fierce: [["aoi", "It’s holding longer."], ["ryo", "Works how?"], ["aoi", "Doubles cost less now: {dbl}. Triples cost {tri}. Don’t waste what that saves."]],
      strategic: [["aoi", "It’s holding longer. Doubles cost less now: {dbl}. Triples cost {tri}."], ["ryo", "Same hits?"], ["aoi", "Same hits, cheaper chain. Use it."]],
      balanced: [["aoi", "It’s holding longer."], ["ryo", "So it did help."], ["aoi", "Doubles cost less now: {dbl}. Triples cost {tri}. Spend it like it matters. For them."]] },
      2: {
      fierce: [["aoi", "Again. It’s holding longer. Triples {tri} now. Don’t waste what it saves."]],
      strategic: [["aoi", "Second step. It’s holding longer. Triples {tri}. The chain gets cheaper, so your bar goes further."]],
      balanced: [["aoi", "It’s holding longer. Triples cost less now: {tri}."]] },
      3: {
      fierce: [["aoi", "Third. It’s still holding. Four-hit chains cost {quad} now, whenever you can use them."]],
      strategic: [["aoi", "Third step. It’s still holding. Four-hit chains drop to {quad}, whenever we can use them."]],
      balanced: [["aoi", "Third. It’s still holding. Four-hit chains cost {quad} now, whenever you can use them."]] } } };
  function hhCl(ex) { return ex.map(function (l) { return l[0] ? [l[0], l[1], { mood: 'neutral' }] : [l[0], l[1]]; }); }
  function hhCondLines(l) { var p = hhPath(), U = COND_L.up[Math.min(3, l)] || COND_L.up[1], a = (U[p] || U.balanced); return hhCl(a.map(function (x) { return [x[0], hhCondFmt(x[1], l)]; })); }
  function hhBoost(st) { var k = Math.max(0, st - 1), a = Math.min(k, 4), b = Math.max(0, k - 4); return { k: 1 + 0.06 * a + 0.03 * b, h: 1 + 0.06 * a + 0.03 * b, s: 1 + 0.04 * a + 0.02 * b }; }
  function hhStarTxt(st) { var w = Math.floor(st), r = st - w; return '\u2605' + w + (r >= 0.74 ? '\u00be' : r >= 0.49 ? '\u00bd' : r >= 0.24 ? '\u00bc' : ''); }
  /* v6568-hhsp: star perks live in the fighter engine (FFF_S2ARC.PERKS[id][star - 2] = [name, text, mods]) */
  function hhPerk(f, st) { var A = HHA(), L = A && A.PERKS && A.PERKS[f]; return L && st >= 2 ? L[st - 2] || null : null; }
  function hhPerkHtml(f) { var st = hhStars(f), mx = typeof HH_STAR_MAX === 'number' ? HH_STAR_MAX : 5, cur = hhPerk(f, st), nx = st < mx ? hhPerk(f, st + 1) : null; /* HH_STAR_MAX: the v6568-hhch2 10-star cap */
    return '<em class="pk">' + (cur ? '\u2605' + st + ' ' + cur[0] + '<i>' + cur[1] + '</i>' : '') + (nx ? '<u>Next \u2605' + (st + 1) + ': ' + (HH_NEXT_HIDE ? '???' : nx[0]) + '</u>' : '') + '</em>'; }
  function hhFive() { var h = hhS(); return ['sota', 'rin', 'kaito', 'haru', 'yuto'].filter(function (k) { return h.beat[k]; }).length; }
  function hhPath() { try { var B = STORY && STORY.bond ? STORY.bond(SAVE) : null, p = B && B.path; return p === 'fierce' || p === 'strategic' ? p : 'balanced'; } catch (e) { return 'balanced'; } }
  /* ---------- banter (no repeats until a pool cycles) ---------- */
  function hhPick(key, list) { if (!list || !list.length) return null; var h = hhS(), used = h.bp[key] || [], free = []; for (var i = 0; i < list.length; i++) if (used.indexOf(i) < 0) free.push(i);
    if (!free.length) { used = []; free = list.map(function (q, i) { return i; }); } var k = free[Math.floor(Math.random() * free.length)]; used.push(k); h.bp[key] = used; return list[k]; }
  function hhLines(ex) { return (ex || []).map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }); }
  function hhWalkUp(id) { var p = hhPath(), B = HH_BANTER[p]; if (!B) return null; var h = hhS(); var kbw = kbWalk(id, p, h); if (kbw !== undefined) return kbw; /* kboyscript */
    if (id === 'glitch') { if (h.gl.ap) return null; h.gl.ap = 1; return hhPick(p + ':gap', B.glitch.ap); }
    var nk = p + ':' + id; if (B.named[id] && !h.named[nk]) { h.named[nk] = 1; return B.named[id]; }
    if (HH_CH[id] && HH_CH[id].walk && !h.named['c2:' + id]) { h.named['c2:' + id] = 1; return HH_CH[id].walk; }
    return hhPick(p + ':walk', B.walk); }
  function hhAfterLines(id, won, first) { var p = hhPath(), B = HH_BANTER[p], h = hhS(); if (!B || !id) return null; var kba = kbAfter(id, won, first, p, h); if (kba !== undefined) return kba; /* kboyscript */
    if (id === 'glitch') { if (won) { if (!first) return null; return hhPick(p + ':gwin', B.glitch.win); } if (h.gl.loss || h.cheats.dbg) return null; h.gl.loss = 1; return hhPick(p + ':gloss', B.glitch.loss); } /* glitchdbg: once you own the cheat his old cheater-loss banter is retired (his rematch line replaces it) */
    if (!won) return hhPick(p + ':loss', B.loss); return first ? hhPick(p + ':first', B.first) : hhPick(p + ':rematch', B.rematch); }
  function hhMidLines(kind) { var p = hhPath(), B = HH_BANTER[p]; if (!B) return null; return hhPick(p + ':' + kind, B[kind]); }
  function hhStrip(t) { return String(t || '').replace(/\{\/?[a-z]+(=\d+)?\}/g, ''); }
  /* ---------- v6568-cheats (GGD-124, Erik t745u): the cheat story ----------
   * Ryo and Aoi do not know Glitch cheats, and no student says so, EXCEPT the fifth one beaten (whoever that is): they cannot beat Kono, think he is using a cheat or
   * something, and send you because you seem good (hhHint, one voice per student). After you beat Kono the two of you call him out on it, he gives in (hhConfront, then the
   * existing "Fine. The code's yours" line). The Double Shot code is granted by hhReward and the confrontation plays once (h.gl.conf). Banter that described the old Double Shot
   * or assumed Ryo and Aoi already knew is replaced below (HH_BANTER_PATCH) so this block does not touch the big generated HH_BANTER line. */
  /* ---------- v6568-cheats (Erik t751u): "CHEAT ACQUIRED" card, the same popup as an accessory find (#gfind, gf-* styles) ----------
   * Two buttons: Load into Handheld (the one equipped slot, h.cOn) or Save to Cartridge Case (h.cheats = everything owned). The Handheld menu > Cheats tab
   * is where you load / take out later. A cheat is added to the case when it is won; nothing is auto-loaded.
   * Registry lives on root.HH_CHEATS so later branches (v6568-tourney REWIND) can add an entry without editing this block.
   * Shape: { n, fx, how, cd (menu glyph), body (owned tile, optional), won, lock, mark (cartridge stamp) }. */
  var HH_CHEATS = root.HH_CHEATS = root.HH_CHEATS || {};
  var DBL = { n: 'DOUBLE SHOT', fx: 'Fire your special once before it\u2019s fully charged.', how: 'Once per match \u00b7 bar 30%+ \u00b7 press B (SPECIAL)', cd: '\u2191\u2191\u2193\u2193 B A', body: 'Once per match, fire your SUPER before the bar is full (bar 30%+, press B / SPECIAL). The bar drops to 0.', won: 'Won from Glitch K\u014dno.', lock: 'A shady player carries this one.', mark: 'B A' };
  if (!HH_CHEATS.dbl) HH_CHEATS.dbl = DBL;
  else { HH_CHEATS.dbl.how = DBL.how; HH_CHEATS.dbl.body = DBL.body; } /* rewrite if an earlier module (rewind) registered the old A+B how-text */
  function hhCart(mark) { mark = mark || 'B A'; return '<svg class="hh-cart" viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="6" width="40" height="52" rx="5" fill="#4a4658" stroke="#14101c" stroke-width="3"/><path d="M12 14h40" stroke="#14101c" stroke-width="3"/><rect x="18" y="20" width="28" height="22" rx="3" fill="#f2b632" stroke="#14101c" stroke-width="2.5"/><rect x="21" y="23" width="22" height="9" fill="#9bbc0f" stroke="#14101c" stroke-width="1.5"/><text x="32" y="38.5" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="6.5" fill="#2a1c00">' + mark + '</text><rect x="20" y="49" width="24" height="9" fill="#d8b24a" stroke="#14101c" stroke-width="2"/><path d="M24 49v9M28 49v9M32 49v9M36 49v9M40 49v9" stroke="#14101c" stroke-width="1.2"/><circle cx="46" cy="10" r="1.6" fill="#7aff9a"/></svg>'; }
  var HH_CART = hhCart('B A');
  var DBG = { n: 'DEBUG MODE', fx: 'Always on. Every round starts with your super bar half full, your supers ignore blocking, and the bar rolls back to 15% after each one.', how: 'Always on while loaded in the handheld', cd: 'DBG', body: 'Always on: every round starts with the super bar at 50%, your supers go through a block, and the bar rolls back to 15% instead of 0.', won: 'Won from Glitch K\u014dno.', lock: 'A shady player carries this one.', mark: 'DBG' };
  if (!HH_CHEATS.dbg) HH_CHEATS.dbg = DBG; /* glitchdbg: Glitch's cheat. Double Shot stays for Max (Chapter Two) and for saves that already own it */
  /* glitchdbg: handheld match flags. dbg: p = your DEBUG MODE (loaded), e = Glitch's own copy until you have won it. dbl: Double Shot only (Glitch's old 'e' is gone). */
  function hhDbgFlag(o) { var h = hhS(); return (h.cOn === 'dbg' && h.cheats.dbg ? 'p' : '') + (o && o.ch === 'glitch' && !h.cheats.dbg ? 'e' : ''); }
  function hhDblFlag(o) { var d = String((o && o.dbl) || ''); return o && o.ch === 'glitch' ? d.replace('e', '') : d; }
  function hhCheatIds() { var ids = [], k, h0 = hhS(), od = !!(h0.cheats && h0.cheats.dbl); if (HH_CHEATS.dbg) ids.push('dbg'); if (HH_CHEATS.dbl && od) ids.push('dbl'); for (k in HH_CHEATS) if (Object.prototype.hasOwnProperty.call(HH_CHEATS, k) && ids.indexOf(k) < 0 && (k !== 'dbl' || od)) ids.push(k); return ids; } /* glitchdbg: Double Shot's tile only for saves that own it */
  function hhCheatName(id) { return id && HH_CHEATS[id] ? HH_CHEATS[id].n : ''; }
  var HH_CASE_PADS = ['An arcade tournament prize, later', 'Another shady player, somewhere in town', 'The tournament finals'];
  function hhCheatTile(h, id) { var C = HH_CHEATS[id]; if (!C) return ''; var on = h.cOn === id, own = !!(h.cheats && h.cheats[id]);
    if (!own) return '<div class="hh-c lk"><span class="cd">? ? ? ?</span><b>Locked</b><small>' + (C.lock || 'Not found yet.') + '</small></div>';
    return '<button type="button" class="hh-c' + (on ? ' on' : '') + '" data-hh="cheat" data-v="' + id + '"><span class="cd">' + (C.cd || 'CODE') + '</span><b>' + C.n + '</b><small>' + (C.body || C.fx) + (C.won ? ' ' + C.won : '') + ' <u>' + (on ? 'LOADED \u00b7 tap to take out' : 'In the case \u00b7 tap: Load into Handheld') + '</u></small></button>'; }
  function hhCaseTiles(h) { var ids = hhCheatIds(), used = {}, i, nPad = 0, x = '';
    for (i = 0; i < ids.length; i++) { var C = HH_CHEATS[ids[i]]; x += hhCheatTile(h, ids[i]); if (C && C.lock) used[String(C.lock).replace(/[. ]+$/, '')] = 1; }
    for (i = 0; i < HH_CASE_PADS.length && ids.length + nPad < 4; i++) { if (used[String(HH_CASE_PADS[i]).replace(/[. ]+$/, '')]) continue; x += '<div class="hh-c lk"><span class="cd">? ? ? ?</span><b>Locked</b><small>' + HH_CASE_PADS[i] + '</small></div>'; nPad++; }
    return x; }
  function hhCaseLine(h) { var n = hhCheatName(h.cOn); if (n) return n + ' is loaded in the handheld.';
    var own = hhCheatIds().filter(function (k) { return h.cheats && h.cheats[k]; });
    if (own.length === 1) return HH_CHEATS[own[0]].n + ' is in the Cartridge Case.';
    if (own.length) return 'In the case. One cheat slot in the handheld.';
    return 'Empty. Shady players carry codes.'; }
  function hhCheatCard(id, then) { var C = HH_CHEATS[id], h = hhS(); if (!C) { if (then) then(); return false; }
    h.cheats[id] = 1; if (!h.gl) h.gl = {}; h.gl.card = id; save(); W.dlg = true; W.path = []; try { stickEnd(); } catch (e0) {}
    var o = gfindEl(); W.gfind = { cheat: id }; W.gfindThen = then || null;
    o.setAttribute('aria-label', 'Cheat acquired'); var cur = h.cOn && h.cOn !== id && HH_CHEATS[h.cOn] ? HH_CHEATS[h.cOn].n : '';
    o.innerHTML = '<div class="gf-dim"></div><div class="gf-pool"></div><div class="gf-icon" id="gfIcon">' + hhCart(C.mark || 'B A') + '</div><div class="gf-stack"><div class="gf-copy"><span class="gf-tag">CHEAT ACQUIRED</span><b class="gf-name">' + C.n + '</b><span class="gf-fx">' + C.fx + '</span></div>' +
      '<div class="gf-acts"><button type="button" class="gf-hot" data-a="load">Load into Handheld</button><button type="button" class="gf-sub" data-a="save">Save to Cartridge Case</button><span class="gf-hint">' + C.how + (cur ? ' \u00b7 replaces ' + cur : '') + '</span></div></div><div class="gf-bagline" id="hhBagline"></div>';
    o.className = 'on'; hhEv('card:' + id);
    /* close() of the calling line drops W.dlg 50ms later if #wdlg is off, even while #gfind is on. Re-assert the walk lock. */
    function hold() { if (W.gfind && W.gfind.cheat) { W.dlg = true; W.path = []; try { stickEnd(); } catch (eH) {} } }
    [0, 50, 60, 80, 150, 200].forEach(function (ms) { (root.FFF_NATIVE_TO || setTimeout)(hold, ms); });
    o.querySelectorAll('button').forEach(function (b) { b.onclick = function (e) { if (e && e.stopPropagation) e.stopPropagation(); if (W.gfind && W.gfind.lock) return; W.gfind.lock = 1; var load = b.getAttribute('data-a') === 'load', hs = hhS();
        if (load) { hs.cOn = id; hhEv('card:load:' + id); try { AU.play('equip_swish', { gain: 0.9 }); } catch (e1) {} } else { hhEv('card:save:' + id); try { AU.play('place', { gain: 0.7 }); } catch (e2) {} }
        hs.gl.card = 0; save(); var bl = document.getElementById('hhBagline'); if (bl) bl.textContent = load ? 'Loaded into Handheld' : 'Saved to Cartridge Case'; o.classList.add('bag'); o.classList.add('hhdone');
        (root.FFF_NATIVE_TO || setTimeout)(function () { gfindClose(); }, 750); }; });
    /* A tap on the dim / card (not Load or Save) stashes the cheat and closes \u2014 so a player cannot walk off with the overlay up if the lock slips. */
    o.addEventListener('click', function (e) {
      if (e && e.target && e.target.closest && e.target.closest('button')) return;
      if (e && e.stopPropagation) e.stopPropagation();
      hhGfindStash('dim');
    });
    return true; }
  function hhGfindStash(why) {
    if (!(W.gfind && W.gfind.cheat) || W.gfind.lock) return false;
    W.gfind.lock = 1;
    var id = W.gfind.cheat, hs = hhS();
    hs.gl.card = 0; save();
    hhEv('card:save:' + id + (why ? ':' + why : ''));
    try { AU.play('place', { gain: 0.7 }); } catch (e2) {}
    try { gfindClose(); } catch (e3) {}
    return true; }
  /* Keep W.dlg while the card is up: close() would otherwise clear it 50ms after the rumor line ends. */
  if (typeof close === 'function' && !close._hhGfind) {
    var hhClose0 = close;
    close = function () {
      hhClose0.apply(this, arguments);
      if (W.gfind && W.gfind.cheat) {
        W.dlg = true;
        (root.FFF_NATIVE_TO || setTimeout)(function () { if (W.gfind && W.gfind.cheat) W.dlg = true; }, 60);
      }
    };
    close._hhGfind = 1;
  }
  try {
    var hhDlg = document.getElementById('wdlg');
    if (hhDlg && typeof MutationObserver !== 'undefined') {
      new MutationObserver(function () {
        if (hhDlg && /\bon\b/.test(hhDlg.className)) hhGfindStash('dlg');
      }).observe(hhDlg, { attributes: true, attributeFilter: ['class'] });
    }
  } catch (eMO) {}
  function hhGPlace() { var r = HH_CH.glitch.room; return r === 'showers' ? 'the Storehouse Showers' : r === 'coach' ? 'the Coach\u2019s Office' : HH_CH.glitch.where; }
  var HH_HINT = {
    sota: ['One more. K\u014dno, in {P}. I can\u2019t beat him. Not once.', 'Honestly? I think he\u2019s using a cheat or something. But you two are good. Go challenge him.'],
    rin: ['One more. K\u014dno. He\u2019s in {P}. I can\u2019t touch him.', 'Something\u2019s off about how he plays. A cheat, probably. You seem good. Go beat him.'],
    kaito: ['Okay, one more, and I\u2019m not kidding this time. K\u014dno, in {P}. I lose every single time.', 'I think he\u2019s got a cheat or something. You seem good, though. Go challenge him.'],
    haru: ['There\u2019s one more. K\u014dno, in {P}. I can\u2019t beat him.', 'He\u2019s probably running a cheat or something. You two seem good. Go see.'],
    yuto: ['One more. K\u014dno, in {P}. I can\u2019t beat him, and I don\u2019t say that often.', 'He has to be using a cheat or something. You\u2019re good. Go challenge him.']
  };
  /* sun1-challines (Erik t998u): every Ch1 challenger says ONE line of their own right after the match, before the Ryo / Aoi talk.
   * loss = Ryo beat them, win = they beat Ryo. Same line on first matches and rematches (tools/challines/DRAFT.md). */
  var HH_LASTWG = 0; /* sodagift: the stake of the match being played (0 = free / just for fun) */
  var HH_C1L = {
    sota: { loss: function () { var h = hhS(), el = fffPlayMs() - (typeof h.tm0 === 'number' ? h.tm0 : 0), m = el / 60000; /* hhquip: real play time since Sota taught you (total play time on a save from before the stamp; an untracked old save gets the middle line) */
      if (typeof h.tm0 !== 'number' && el < 60000) m = 30;
      var a = m < 10 ? 'Seriously? I taught you this five minutes ago.' : m < 60 ? 'I taught you this game, like, today. Today!' : m < 180 ? 'A couple hours ago you didn\u2019t know which button was A.' : 'I created a monster. My brother\u2019s gonna love this.';
      /* sodagift: the soda is only on the first match (it is actually given then); rematches end on the stakes */
      return a + ' ' + (!h.ci ? (m < 180 ? 'Fine. Soda\u2019s on me.' : 'Soda\u2019s on me.') : HH_LASTWG ? 'Take the yen. That was my soda money.' : 'Good thing that one was free.'); }, win: 'Quick pokes, never overreach. That\u2019s lesson two. And you owe me a soda. Grape.' },
    rin: { loss: '\u2026Quietly done. I\u2019m writing that one in the ledger. Under \u201cowed: one rematch.\u201d', win: 'Shh. You rushed. The Ronin waits, and you didn\u2019t. That goes in my ledger too.' },
    kaito: { loss: 'Aw, man. Now I owe you twice. You\u2019re going on the front page of my next zine.', win: 'Told you I\u2019d pay you back with a beating. Not kidding this time. Ink\u2019s still wet!' },
    haru: { loss: 'Ow. Ironclad was supposed to be the one nobody moves. I need a melon pan.', win: 'Felt that, right? Like a vending machine falling over. Nobody pushes me around today.' },
    yuto: { loss: 'So you do play him better. Fine. I\u2019ll run laps until that stops stinging.', win: 'Same fighter, faster hands. Maybe the hero should hit the bag a little more.' },
    glitch: { loss: '\u2026Huh. Nobody beats me back here. Nobody. Don\u2019t get used to it.', win: 'Told you I don\u2019t play fair. Now get out of my light.' } };
  try { if (typeof NM === 'object' && !NM.glitch) NM.glitch = 'K\u014dno \u201cGlitch\u201d'; } catch (eNM) {} /* sun1-challines: the 'glitch' speaker key (his confrontation / code lines) showed a raw "glitch" name plate */
  function hhC1Line(id, won) { var C = HH_CH[id], T = HH_C1L[id]; if (!C || C.ch || !T) return null; var t = won ? T.loss : T.win; if (typeof t === 'function') t = t(); return t ? [id === 'glitch' ? 'glitch' : C.npc, t, { mood: 'neutral' }] : null; } /* Glitch: the same speaker key as his confrontation / code lines (same bust) */
  function hhHint(C) { var id = Object.keys(HH_CH).filter(function (k) { return HH_CH[k] === C; })[0];
    var T = HH_HINT[id] || HH_HINT.yuto, pl = hhGPlace();
    return T.map(function (x) { return [C.npc, x.replace('{P}', pl), { mood: 'neutral' }]; }); }
  var HH_CONF = {
    fierce: [['ryo', 'You start every round half charged. My guard did nothing against your super. And the screen tore every single time.'], ['aoi', 'That isn\u2019t a feature, K\u014dno. That\u2019s a cheat.'], ['glitch', '\u2026It\u2019s a debug build. Always on. Nobody ever switched it off.'], ['ryo', 'Hand it over. Then we\u2019re even.']],
    balanced: [['aoi', 'K\u014dno. You started every round half charged, and our guard never mattered against your super. The screen tore each time.'], ['ryo', 'That\u2019s a cheat, isn\u2019t it? You used it on us.'], ['glitch', '\u2026Maybe. Doesn\u2019t mean I have to hand it over.'], ['aoi', 'We won fair. Please. Give it to us so nobody else gets caught out.']],
    strategic: [['aoi', '{brisk}Half a bar at the start of every round. Supers that walk through a block. The screen tears just before.{/brisk} That isn\u2019t in the manual.'], ['ryo', 'A debug build. The rules nobody wrote down.'], ['glitch', '\u2026You noticed. Of course you noticed.'], ['aoi', 'Hand it over, K\u014dno. We won clean.']]
  };
  function hhConfront() { var h = hhS(); if (h.gl.conf) return []; h.gl.conf = 1; return hhLines(HH_CONF[hhPath()] || HH_CONF.balanced); }
  /* sun3-kboy: the Glitch Kono lines now come straight from BANTER.md (the old HH_BANTER_PATCH override is gone). */
    /* ---------- CSS ---------- */
  var HH_CSS = "#wpause.ph .ph-m.hh{position:relative}\n#wpause.ph.hh .ph-body{padding-top:2px}\n#wpause.ph.hh .ph-tabs{margin:0 -14px 10px;padding:6px 14px 8px;position:sticky;top:0;z-index:2;background:rgba(14,24,38,.94)}\n#wpause.ph.hh .ph-tabs button em{font-style:normal;margin-left:6px;padding:1px 7px;border-radius:9px;background:rgba(0,0,0,.28);font:800 12px system-ui}\n.hh-dev{position:relative;margin:2px 6px 12px;padding:12px 14px 12px;border-radius:18px 18px 46px 18px;background:linear-gradient(180deg,#ece6d6,#d9d1bd);box-shadow:inset 0 0 0 2px #1b2a3c,inset 0 -6px 0 rgba(0,0,0,.08),0 8px 18px rgba(0,0,0,.3)}\n.hh-bez{position:relative;padding:12px 18px 10px 28px;border-radius:10px 10px 28px 10px;background:#4a5262;box-shadow:inset 0 0 0 2px #1b2a3c}\n.hh-bez .led{position:absolute;left:9px;top:46px;width:8px;height:8px;border-radius:50%;background:#ff3a4a;box-shadow:0 0 6px #ff3a4a}\n.hh-bez .bl{display:block;margin:-6px 0 6px;color:#b8c0d0;font:800 7.5px/1 system-ui;letter-spacing:.06em}\n.hh-lcd{position:relative;height:118px;border-radius:4px;background:#9bbc0f;box-shadow:inset 0 0 0 2px #306230;overflow:hidden;display:flex;color:#0f380f}\n.hh-lcd:after{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(15,56,15,.08) 0 1px,transparent 1px 3px);pointer-events:none}\n.hh-lcd .fig{flex:0 0 108px;background:center 8%/cover no-repeat;filter:grayscale(1) contrast(1.35) brightness(.95);mix-blend-mode:multiply}\n.hh-lcd .side{flex:1;padding:8px 8px 6px 6px;display:flex;flex-direction:column}\n.hh-lcd .logo{font:900 17px/0.95 \"Courier New\",monospace;letter-spacing:.02em;text-shadow:1px 1px 0 #8bac0f}\n.hh-lcd .jp{font:800 10px/1 system-ui;margin:2px 0 7px;color:#306230}\n.hh-lcd .mn{font:800 13px/1.5 \"Courier New\",monospace}\n.hh-lcd .mn i{font-style:normal;display:inline-block;width:14px}\n.hh-lcd .mn .on{background:#0f380f;color:#9bbc0f;padding:0 4px;margin-left:-4px;border-radius:2px}\n.hh-lcd .st{margin-top:auto;font:800 10px/1.2 \"Courier New\",monospace}\n.hh-brand{margin:6px 2px 4px;color:#1b2a3c;font:italic 900 15px/1 Georgia,serif}.hh-brand i{font:900 15px/1 system-ui;color:#1f7a72;margin-left:3px;font-style:normal;letter-spacing:.05em}\n.hh-ctl{position:relative;height:62px}\n.hh-dpad{position:absolute;left:14px;top:4px;width:54px;height:54px}\n.hh-dpad:before,.hh-dpad:after{content:\"\";position:absolute;background:#1b2a3c;border-radius:4px}\n.hh-dpad:before{left:18px;top:0;width:18px;height:54px}.hh-dpad:after{left:0;top:18px;width:54px;height:18px}\n.hh-ab{position:absolute;right:10px;top:2px;display:flex;gap:12px;transform:rotate(-22deg)}\n.hh-ab i{width:36px;height:36px;border-radius:50%;background:#a3324a;box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),0 0 0 2px #1b2a3c;color:#f6e9ec;font:900 13px/36px system-ui;text-align:center;font-style:normal}\n.hh-ab i:first-child{margin-top:14px}\n.hh-go{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;margin:0 0 12px;padding:8px 14px;border:0;border-radius:16px;background:#1f7a72;color:#f4fffc;text-align:left;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}\n.hh-go b{font:800 20px/1 system-ui}.hh-go small{display:block;font:600 12px/1.2 system-ui;color:#c9efe9;margin-top:3px}\n.hh-go .pl{font:900 22px/1 system-ui;width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,.2);display:flex;align-items:center;justify-content:center}\n#wpause.ph .hh h3,#wpause.ph h3.hh3{display:flex;align-items:baseline;gap:8px;margin:4px 2px 8px}\n#wpause.ph h3.hh3 small{color:#9fb3c6;font:600 12px system-ui}\n.hh-fg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}\n.hh-f{position:relative;border-radius:14px;background:#f6f1e4;color:#1a2740;padding:5px 5px 7px;box-shadow:0 6px 14px rgba(0,0,0,.18);text-align:center}\n.hh-f .im{height:66px;border-radius:9px;background:#2a1a14 center bottom/contain no-repeat}\n.hh-f b{display:block;margin:5px 0 2px;font:800 12.5px/1.05 system-ui;letter-spacing:-.01em}\n.hh-f .sr{display:block;font:700 12px/1 system-ui;color:#c8961e;letter-spacing:1px}.hh-f .sr s{text-decoration:none;color:#c9c2b0}\n.hh-f .pp{display:flex;justify-content:center;gap:4px;margin-top:5px}\n.hh-f .pp i{width:9px;height:9px;transform:rotate(45deg);border-radius:2px;background:#d8d0bc;box-shadow:inset 0 0 0 1px #b8ae96}\n.hh-f .pp i.on{background:#f0b429;box-shadow:inset 0 0 0 1px #9a6a00}\n.hh-f small{display:block;margin-top:3px;color:#5c6b7c;font:700 10px/1.1 system-ui}\n.hh-f.sel{box-shadow:0 0 0 3px #1f7a72,0 6px 14px rgba(0,0,0,.18)}.hh-f.sel:after{content:\"BRING\";position:absolute;top:-7px;left:50%;transform:translateX(-50%);background:#1f7a72;color:#fff;font:900 9px/1 system-ui;padding:3px 6px;border-radius:6px;letter-spacing:.06em}\n.hh-f.lock .im{filter:brightness(0) opacity(.55)}.hh-f.lock{background:#d9d3c4}\n.hh-cp{display:flex;align-items:center;gap:10px;margin-top:12px;padding:10px 12px;border-radius:14px;background:rgba(16,32,48,.72);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}\n.hh-cp .ic{width:38px;height:38px;border-radius:10px;background:#2b2140;box-shadow:inset 0 0 0 1.5px #b48cff;display:flex;align-items:center;justify-content:center;font:900 13px \"Courier New\",monospace;color:#d8c4ff}\n.hh-cp b{display:block;font:800 15px/1.1 system-ui}.hh-cp small{display:block;color:#9fb3c6;font:600 12px/1.25 system-ui}\n.hh-cp u{margin-left:auto;text-decoration:none;padding:7px 10px;border-radius:10px;background:#31475f;color:#d5e2ee;font:800 12px system-ui}\n.hh-r{display:flex;align-items:center;gap:10px;margin:0 0 8px;padding:8px 10px;border-radius:16px;background:#f6f1e4;color:#1a2740;box-shadow:0 6px 14px rgba(0,0,0,.16)}\n.hh-r .pt{flex:0 0 auto;width:54px;height:54px;border-radius:50%;background:#d5e4f2 center 18%/cover no-repeat;box-shadow:0 0 0 2.5px #f2b632}\n.hh-r.beat .pt{box-shadow:0 0 0 2px #b8c6d4;filter:saturate(.75)}\n.hh-r .tx{flex:1;min-width:0}.hh-r .tx b{display:block;font:750 16px/1.1 Georgia,Palatino,serif}\n.hh-r .tx small{display:block;margin-top:2px;color:#5c6b7c;font:700 11.5px/1.2 system-ui}\n.hh-r .tx em{display:flex;align-items:center;gap:5px;margin-top:3px;font:800 11.5px/1 system-ui;font-style:normal;color:#1d4a66}\n.hh-r .tx em img{width:22px;height:16px;object-fit:cover;object-position:50% 10%;border-radius:4px}\n.hh-r .ch{flex:0 0 auto;text-align:center;padding:6px 7px;border-radius:10px;font:900 11px/1.15 system-ui;min-width:62px}\n.hh-r .ch small{display:block;font:700 9.5px/1.15 system-ui;margin-top:2px}\n.hh-r .ch.new{background:#fff3cf;color:#7a4e00;box-shadow:inset 0 0 0 2px #f2b632}\n.hh-r .ch.ok{background:#e3efe8;color:#2c6b47;box-shadow:inset 0 0 0 1.5px #8cc4a2}\n.hh-r .ch.lk{background:#2b2140;color:#d8c4ff;box-shadow:inset 0 0 0 1.5px #b48cff}\n.hh-r.shady{background:#262038;color:#e9e1ff}.hh-r.shady .tx b{color:#e9e1ff}.hh-r.shady .tx small{color:#a99cc8}.hh-r.shady .tx em{color:#cdb8ff}\n.hh-r.shady .pt{background:#3a3150;box-shadow:0 0 0 2px #6b5a94;display:flex;align-items:center;justify-content:center;font:900 26px/1 Georgia,serif;color:#9d8bc8}\n.hh-note{margin:8px 2px 0;padding:9px 12px;border-radius:12px;background:rgba(242,182,50,.12);box-shadow:inset 0 0 0 1px rgba(242,182,50,.45);color:#f3e2b8;font:600 12.5px/1.35 system-ui}\n.hh-cg{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.hh-c{position:relative;min-height:118px;padding:10px;border-radius:16px;background:#262038;color:#e9e1ff;box-shadow:inset 0 0 0 1.5px #6b5a94}\n.hh-c .cd{display:inline-block;padding:3px 7px;border-radius:6px;background:#0f380f;color:#9bbc0f;font:900 12px/1 \"Courier New\",monospace;letter-spacing:.04em}\n.hh-c b{display:block;margin-top:7px;font:800 15px/1.1 system-ui}.hh-c small{display:block;margin-top:3px;color:#b9abd9;font:600 11.5px/1.25 system-ui}\n.hh-c.on{background:#2f2650;box-shadow:inset 0 0 0 2.5px #f2b632,0 0 14px rgba(242,182,50,.25)}\n.hh-c.on:after{content:\"ON NEXT MATCH\";position:absolute;right:8px;top:8px;background:#f2b632;color:#2a1c00;font:900 9px/1 system-ui;padding:3px 6px;border-radius:6px}\n.hh-c.lk{background:rgba(16,32,48,.72);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);color:#8fa3b8}.hh-c.lk .cd{background:#31475f;color:#9fb3c6}.hh-c.lk small{color:#7f93a8}\n/* challenger marker */\n#wtags .wtag.talk.vs span.tb{border:2px solid #f2b632;box-shadow:0 0 0 1.5px #3a2600,0 0 8px rgba(255,190,40,.8);background:#fffaf0}\n#wtags .wtag.talk.vs span.tb::after{border-top-color:#f2b632;filter:drop-shadow(0 1.5px 0 #3a2600)}\n/* hhbroke: out of yen = the same ring in a dull gray-silver (no glow), no handheld badge */\n#wtags .wtag.talk.vs.hhbk span.tb{border-color:#9ea4ab;box-shadow:0 0 0 1.5px #2b2f34;background:#eceef0}\n#wtags .wtag.talk.vs.hhbk span.tb::after{border-top-color:#9ea4ab;filter:drop-shadow(0 1.5px 0 #2b2f34)}\n#wtags .wtag.hhq span.tb,#wtags .wtag.hhq span.tb::after,#wtags .wtag.hhq .vsi{display:none!important}\n.hh-lcd .hhfig{flex:0 0 auto;width:72px;height:118px;object-fit:cover;object-position:50% 0;image-rendering:pixelated;display:block}\n.hh-lcd .hhside{flex:1 1 auto;min-width:0;padding:7px 6px 5px 10px;display:flex;flex-direction:column;position:static}\n.hh-lcd .logo{font-size:16px}\n.hh-dev{padding:10px 12px 8px}.hh-bez{padding:10px 14px 8px 24px}.hh-bez .led{top:40px;left:8px}\n.hh-ctl{height:48px}.hh-dpad{transform:scale(.8);transform-origin:0 0;left:10px;top:2px}.hh-ab{transform:rotate(-22deg) scale(.85);top:-4px}\n.hh-brand{margin:5px 2px 3px;font-size:13px}.hh-brand i{font-size:13px}\n.hh-go{min-height:52px;margin-bottom:10px}.hh-f .im{height:56px}\n.hh-lcd .hhside>*{display:block!important;position:static!important;float:none!important}\n.hh-lcd .hhside .logo{margin-top:2px}.hh-lcd .hhside .jp{margin:3px 0 6px}\n.hh-lcd .mn>div{display:block;white-space:nowrap}\n.hh-f.lock .im{filter:grayscale(1) brightness(.3)!important;position:relative}\n.hh-f.lock .im:after{content:\"?\";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#cfc6b0;font:900 30px/1 Georgia,serif}\n.hh-c.on:after{top:auto;bottom:8px}\n.hh-c.on{padding-bottom:30px}\n/* v6566-handheld: menu cards are buttons */\n#wpause.ph.hh button.hh-f{border:0;width:100%;font:inherit;cursor:pointer}\n#wpause.ph.hh button.hh-cp{border:0;width:100%;text-align:left;color:#f4f7fb;font:inherit;cursor:pointer}\n#wpause.ph.hh button.hh-c{border:0;width:100%;text-align:left;font:inherit;cursor:pointer}\n#wpause.ph.hh .hh-cp .ic{flex:0 0 auto}\n#wpause.ph.hh .hh-lcd .hhfig{background:#9bbc0f}\n/* the handheld overlay */\n#j6hh{position:fixed;inset:0;z-index:9200;background:#10141c;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,sans-serif}\n#j6hh canvas{position:absolute;left:0;top:0;width:100%;height:100%}\n#j6hh .hhx{position:absolute;z-index:3;margin:0;border:0;border-radius:10px;background:transparent;box-sizing:border-box;display:flex;align-items:center;gap:6px;color:#1b2a3c;font:900 11px/1 system-ui;letter-spacing:.06em;text-transform:uppercase;cursor:pointer;-webkit-tap-highlight-color:transparent}\n#j6hh .hhx span{padding-bottom:2px}\n#j6hh .hhx kbd{font:800 9px/1 system-ui;letter-spacing:0;text-transform:none;padding:2px 4px;border-radius:4px;border:1px solid rgba(27,42,60,.45);color:#3a4a5c}\n#j6hh .hhx:focus-visible{outline:2px solid #1f7a72;outline-offset:-2px}\n/* sun1-kboy: Shut off lowers the console (no sound) */\n#j6hh.lower{background:transparent;transition:background-color .12s linear}\n#j6hh.lower canvas,#j6hh.lower .hhx,#j6hh.lower .hhfun,#j6hh.lower .hhmid{transform:translateY(105vh);transition:transform .35s cubic-bezier(.55,0,.85,.35)}\n/* sun1-kboy: pause / controls / confirm panel on the LCD, green palette */\n#j6hh .hhpan{position:absolute;z-index:4;box-sizing:border-box;padding:14px 14px 12px;border-radius:10px;background:#9bbc0f;color:#0f380f;box-shadow:inset 0 0 0 3px #306230,0 0 0 3px #0f380f;font:800 13px/1.3 system-ui;text-align:center}\n#j6hh .hhpan b{display:block;font:900 22px/1.1 \"Courier New\",monospace;letter-spacing:.08em;margin-bottom:8px}\n#j6hh .hhpan p{margin:0 0 12px}\n#j6hh .hhpan .row{display:flex;gap:10px}\n#j6hh .hhpan button{flex:1;min-height:48px;padding:8px 6px;border-radius:12px;border:3px solid #0f380f;background:#306230;color:#e0f8d0;font:900 15px system-ui;box-shadow:0 4px 0 #0f380f;cursor:pointer}\n#j6hh .hhpan button.pri{background:#8bac0f;color:#0f380f}\n#j6hh .hhpan i,#j6hh .hhres i{display:inline-block;width:20px;height:20px;margin-right:6px;border-radius:50%;background:#0f380f;color:#9bbc0f;font:900 12px/20px system-ui;font-style:normal;vertical-align:1px}\n#j6hh .hhpan button:not(.pri) i,#j6hh .hhres button:not(.pri) i{background:#9bbc0f;color:#0f380f}\n#j6hh .hhpan.help{text-align:left;cursor:pointer}\n#j6hh .hhpan.help b{text-align:center}\n#j6hh .hhpan ul{list-style:none;margin:0 0 10px;padding:0}\n#j6hh .hhpan li{display:flex;align-items:center;gap:10px;padding:6px 0;border-bottom:2px dotted rgba(15,56,15,.35)}\n#j6hh .hhpan li kbd{flex:0 0 96px;font:900 12px/1.2 \"Courier New\",monospace;color:#9bbc0f;background:#0f380f;border-radius:4px;padding:3px 5px;text-align:center}\n#j6hh .hhpan small{display:block;text-align:center;font:800 11px system-ui;color:#306230}\n#j6hh .hhmid{position:absolute;z-index:2;display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:8px;background:rgba(15,56,15,.9);color:#e0f8d0;box-shadow:inset 0 0 0 2px #8bac0f;font:700 13px/1.25 system-ui;opacity:0;transition:opacity .2s;pointer-events:none;box-sizing:border-box}\n#j6hh .hhmid.on{opacity:1}\n#j6hh .hhfun{position:absolute;z-index:3;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 8px;border-radius:7px;background:#0f380f;color:#9bbc0f;box-shadow:inset 0 0 0 2px #306230;font:900 11px/1 system-ui;letter-spacing:.06em;white-space:nowrap;pointer-events:none;box-sizing:border-box}\n#j6hh .hhfun span{font-weight:700;letter-spacing:.03em;color:#8bac0f;opacity:.95}\n#j6hh .hhmid .pt{width:38px;height:38px;border-radius:6px;background:#306230 center 15%/cover no-repeat;flex:0 0 auto;filter:grayscale(1) sepia(1) hue-rotate(40deg) saturate(1.5)}\n#j6hh .hhmid b{display:block;font:900 11px/1.2 system-ui;color:#9bbc0f;letter-spacing:.04em}\n#j6hh .hhres{position:absolute;z-index:3;display:flex;gap:12px}\n#j6hh .hhres button{flex:1;padding:12px 8px;border-radius:14px;border:3px solid #0f380f;background:#306230;color:#e0f8d0;font:900 16px system-ui;box-shadow:0 4px 0 #0f380f}\n#j6hh .hhres button.pri{background:#9bbc0f;color:#0f380f}\n/* challengers */\n.hhglitch{filter:brightness(.95) saturate(.75) contrast(1.05) drop-shadow(0 0 3px rgba(90,255,90,.75))}\n.wprop.hhboy{background-size:100% 100%;background-repeat:no-repeat}\n/* v6567-hh yen pop-up: the HP +N component (.wvitflo) in gold, red when yen drops */\n.wvitflo.yen{height:18px;line-height:18px;padding:0 8px;border-radius:9px;background:#1a1222;box-shadow:inset 0 0 0 1.5px rgba(255,207,64,.55),0 2px 4px rgba(0,0,0,.6);color:#ffcf40;font:900 13px/18px system-ui,sans-serif;overflow:hidden;animation:hhyen 1.5s ease-out forwards;z-index:15}\n.wvitflo.yen.neg{color:#ff6a6a;box-shadow:inset 0 0 0 1.5px rgba(255,106,106,.55),0 2px 4px rgba(0,0,0,.6)}\n@keyframes hhyen{0%{opacity:0;transform:translateY(8px)}14%{opacity:1;transform:none}72%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-16px)}}\n/* v6567-hh: overworld bet UI (Erik t673u) - the talk-menu family (#wdlg.d3), NOT the handheld LCD */\n#wdlg .hhm{position:relative;display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:2px 0 7px;padding:5px 10px 7px;border-radius:7px;background:rgba(12,10,28,.72);box-shadow:inset 0 0 0 1.5px rgba(255,207,64,.5);overflow:hidden;font:800 13px/1.2 -apple-system,system-ui,\"Segoe UI\",Roboto,sans-serif;color:#ffe08a;text-shadow:0 1px 2px rgba(0,0,0,.7)}\n#wdlg .hhm .n{color:#eeefff;font-weight:700}\n#wdlg .hhm b{font-weight:900;color:#ffcf40;font-size:14px;letter-spacing:.02em}\n#wdlg .hhm u{position:absolute;left:0;bottom:0;height:3px;background:#ffcf40;text-decoration:none}\n#wdlg .hhm.broke b{color:#ff8a7a}#wdlg .hhm.broke u{background:#ff8a7a}\n#wdlg.hhbet .d2-list{display:grid;grid-template-columns:repeat(var(--hhn,3),1fr);gap:8px}\n#wdlg.hhbet .d2-opt:first-child{grid-column:1/-1}\n#wdlg.hhbet .d2-opt:not(:first-child) .rib{justify-content:center;padding:0 4px}\n#wdlg.hhbet .d2-opt:not(:first-child) i{display:none}\n#wdlg.hhbet .d2-opt:not(:first-child) span{font-weight:900;color:#ffcf40;font-size:19px}\n#witems.hhup b{color:#fff3b0;text-shadow:0 0 6px rgba(255,207,64,.9)}#witems.hhdn b{color:#ff8a8a;text-shadow:0 0 6px rgba(255,90,90,.8)}\n.hh-f em.pk{display:block;margin-top:4px;font:800 9.5px/1.15 system-ui;font-style:normal;color:#1f7a72}.hh-f em.pk i{display:block;font:600 8.5px/1.15 system-ui;font-style:normal;color:#3a4a5c}.hh-f em.pk u{display:block;margin-top:2px;text-decoration:none;font:700 8.5px/1.15 system-ui;color:#8a7a5a}\n/* v6568-hhch2: star text + thin bar (cap 10), chapter headers in Rivals */\n.hh-f .sx{color:#8a7f66;font-size:11px;letter-spacing:0}.hh-f .sx b{color:#c8961e;font-size:12px}\n.hh-f .sb{display:block;height:4px;margin:5px 12px 0;border-radius:2px;background:#d8d0bc;box-shadow:inset 0 0 0 1px #b8ae96;overflow:hidden}.hh-f .sb u{display:block;height:100%;background:#f0b429;text-decoration:none}\n.hh3.hhch{display:flex;justify-content:space-between;align-items:baseline;margin-top:10px}\n/* v6568-hhch2: do not raise all of #wdlg to 100. Scene talk stays at 40 so pause (#wpause 45),\n   the deck (#wcards 46), quest FX / #wquest / #toast / #banner (55-70), NG+ (#ngplus 80),\n   fades (#wfade 90) and the chapter card (#wchap 95) can still sit above it. #gfind (72) is a\n   modal until Load / Save; if a talk opens over a leftover card, drop the card under the box\n   so Talk OK is tappable. */\nbody.fff-dlg-on #gfind.on{z-index:35;pointer-events:none}\n/* sun1-kboy: result buttons in the LCD palette (a global .hot{\u2026!important} painted Again orange, so the class is .pri); B left, A right */\n#j6hh .hhres button,#j6hh .hhres button.pri{min-height:48px;background:#306230;color:#e0f8d0;border:3px solid #0f380f;box-shadow:0 4px 0 #0f380f;background-image:none}\n#j6hh .hhres button.pri{background:#9bbc0f;color:#0f380f}\n/* sun1-kboy: the menu's mini screen is a button (VS CPU, the line its cursor is on) */\n.hh-lcd.go{cursor:pointer;-webkit-tap-highlight-color:transparent;transition:filter .08s}\n.hh-lcd.go:active{filter:brightness(.92)}\n.hh-lcd.go:focus-visible{outline:3px solid #1f7a72;outline-offset:2px}\n.hh-cd:not(.on) .ic{background:#223040;box-shadow:inset 0 0 0 1.5px #4d6a85;color:#8aa3ba}\n.hh-cd.on .ic{background:#3a2a12;box-shadow:inset 0 0 0 1.5px #ffc24a;color:#ffe29a}\n.hh-cd u{pointer-events:none}\n#hhsel{position:fixed;inset:0;z-index:9150;background:rgba(8,12,20,.86);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;font-family:system-ui,sans-serif}\n#hhsel .hs-p{width:100%;max-width:372px;max-height:100%;overflow:auto;box-sizing:border-box;background:#162233;border-radius:18px;padding:12px 12px 14px;box-shadow:0 0 0 2px #31475f,0 18px 40px rgba(0,0,0,.5);color:#eaf1f8}\n#hhsel .hs-hd{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}#hhsel .hs-hd b{font:900 15px system-ui;letter-spacing:.08em;color:#ffe29a}#hhsel .hs-hd span{font:700 13px system-ui;color:#9fb3c6}\n#hhsel .hs-s{margin:2px 0 10px;font:600 12.5px/1.3 system-ui;color:#c8d6e4}#hhsel .hs-s i{color:#8aa3ba}\n#hhsel button.hh-f{border:0;width:100%;font:inherit;cursor:pointer}\n#hhsel .hh-f{padding:4px 4px 6px}#hhsel .hh-f .im{height:50px}#hhsel .hh-f em.pk{display:none}\n#hhsel .hs-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:50px;margin-top:12px;border:0;border-radius:14px;background:#1f7a72;color:#fff;font:900 16px system-ui;cursor:pointer}\n#hhsel .hs-go .pl{font-size:13px}#hhsel .hs-bk{display:block;width:100%;min-height:40px;margin-top:6px;border:0;border-radius:12px;background:#31475f;color:#d5e2ee;font:800 13px system-ui;cursor:pointer}";
  function hhCss() { if (document.getElementById('hh-css')) return; var s = document.createElement('style'); s.id = 'hh-css'; s.textContent = HH_CSS; (document.head || document.documentElement).appendChild(s); }
  hhCss();
  /* ---------- fighter art (drawn by the fighter engine itself, cached) ---------- */
  var HH_IMG = {};
  function hhFigUrl(f, w, h, sc, lcd) { var key = f + ':' + w + ':' + h + ':' + (lcd ? 1 : 0); if (HH_IMG[key]) return HH_IMG[key]; var A = HHA(); if (!A || !A.GAMES || !A.GAMES.fighter || !A.K) return '';
    try { var G = A.GAMES.fighter(A.K, A.CABS.fighter), c = document.createElement('canvas'); c.width = w; c.height = h; var q = c.getContext('2d');
      if (!lcd) { var gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a4e'); gr.addColorStop(1, '#1a1228'); q.fillStyle = gr; q.fillRect(0, 0, w, h); }
      G.figure(q, f, w / 2, h - 4, sc, 'win'); if (lcd) hhGreen(q, w, h, true); HH_IMG[key] = c.toDataURL('image/png'); try { if (G.dispose) G.dispose(); } catch (e2) {} c.width = c.height = 0; } catch (e) { HH_IMG[key] = ''; }
    return HH_IMG[key]; }
  /* the green LCD: keep the picture's light, swap its colour for the four greens, then the dot grid */
  var HH_DOTS = null;
  function hhDots(w, h) { if (HH_DOTS && HH_DOTS.width === w && HH_DOTS.height === h) return HH_DOTS; var c = document.createElement('canvas'); c.width = w; c.height = h; var q = c.getContext('2d'); q.fillStyle = 'rgba(15,56,15,.10)';
    for (var y = 0; y < h; y += 3) q.fillRect(0, y, w, 1); for (var x = 0; x < w; x += 3) q.fillRect(x, 0, 1, h); HH_DOTS = c; return c; }
  /* v6568-hhsp: LCD tint is baked into the cached fighter sprites; dots are a single source-atop blit on the dirty box (no CSS filter). */
  function hhGreenFB(q, r, F) { var k = F.k; q.globalCompositeOperation = 'source-atop'; q.imageSmoothingEnabled = false; q.drawImage(hhDots(SW, SH), r[0] / k + F.origin[0], r[1] / k + F.origin[1], r[2] / k, r[3] / k, r[0], r[1], r[2], r[3]); }
  function hhSnap4(q, w, h) { /* gg259 */
    try { var id = q.getImageData(0, 0, w, h), d = id.data;
      for (var i = 0; i < d.length; i += 4) { var r = d[i], g = d[i + 1], b = d[i + 2];
        if ((r === 155 && g === 188 && b === 15) || (r === 139 && g === 172 && b === 15) || (r === 48 && g === 98 && b === 48) || (r === 15 && g === 56 && b === 15)) continue;
        var lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum >= 165) { d[i] = 155; d[i + 1] = 188; d[i + 2] = 15; } else if (lum >= 110) { d[i] = 139; d[i + 1] = 172; d[i + 2] = 15; } else if (lum >= 55) { d[i] = 48; d[i + 1] = 98; d[i + 2] = 48; } else { d[i] = 15; d[i + 1] = 56; d[i + 2] = 15; } }
      q.putImageData(id, 0, 0); } catch (eS) {} }
  function hhGreen(q, w, h, noDots) {
    /* GG-259: Strict 4-shade Game Boy DMG monochrome (#9bbc0f / #8bac0f / #306230 / #0f380f) for Kitsune BOY */
    try {
      var id = q.getImageData(0, 0, w, h), d = id.data;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 16) continue;
        var lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum >= 165) { d[i] = 155; d[i + 1] = 188; d[i + 2] = 15; }
        else if (lum >= 110) { d[i] = 139; d[i + 1] = 172; d[i + 2] = 15; }
        else if (lum >= 55) { d[i] = 48; d[i + 1] = 98; d[i + 2] = 48; }
        else { d[i] = 15; d[i + 1] = 56; d[i + 2] = 15; }
      }
      q.putImageData(id, 0, 0);
    } catch (eGb) {
      q.save(); q.globalCompositeOperation = 'color'; q.fillStyle = '#8bac0f'; q.fillRect(0, 0, w, h); q.restore();
    }
  }

  /* ======================= the handheld (overlay) ======================= */
  var HHP = null; /* the open handheld */
  /* keys: one capture listener installed at load, ahead of the controller layer (which stops arrows while the world is paused) */
  root.addEventListener('keydown', function (e) { if (HHP && HHP.key) HHP.key(e, true); }, true); root.addEventListener('keyup', function (e) { if (HHP && HHP.key) HHP.key(e, false); }, true);
  var SX = 14, SY = 78, SW = 362, SH = 500;
  /* v6567-hh controls (design units, 390 x 844): the stick zone is everything from the top of the LCD down, minus A / B and a margin.
   * btn = A / B hit radius, ex = the dead margin around them, dead = walk dead zone, jump = swipe-up distance (the arcade's 32 px rule), trail = how far the base lets the thumb stray */
  var HHC = { top: SY, btn: 44, ex: 58, dead: 12, jump: 32, trail: 40, A: [334, 696], B: [258, 740], DP: [88, 724], padR: 80 };
  function hhZone(x, y) { var da = Math.hypot(x - HHC.A[0], y - HHC.A[1]), db = Math.hypot(x - HHC.B[0], y - HHC.B[1]);
    if (da < HHC.btn) return 'a'; if (db < HHC.btn) return 'sp'; if (Math.abs(x - HHK.ST[0]) < HHK.stR[0] && Math.abs(y - HHK.ST[1]) < HHK.stR[1]) return 'start'; if (Math.abs(x - HHK.SE[0]) < HHK.stR[0] && Math.abs(y - HHK.SE[1]) < HHK.stR[1]) return 'select'; /* sun1-kboy */
    if (da < HHC.ex || db < HHC.ex) return 'margin'; if (y < HHC.top) return 'none';
    if (Math.abs(x - HHC.DP[0]) < HHC.padR && Math.abs(y - HHC.DP[1]) < HHC.padR) return 'pad'; return 'stk'; }
  function hhPaint(p) { var K = HHA().K, rr = K.rr, txt = K.txt;
    /* sun1-kboy: no backdrop fill here (#j6hh's own background is the same #10141c), so the console can lower over the world on Shut off */
    var bg = p.createLinearGradient(0, 0, 0, 844); bg.addColorStop(0, '#ece6d6'); bg.addColorStop(1, '#d6cdb6'); rr(p, 3, 4, 384, 836, [18, 18, 70, 18], bg, 3, '#1b2a3c');
    p.fillStyle = 'rgba(0,0,0,.07)'; p.fillRect(8, 30, 374, 2); p.fillRect(8, 36, 374, 1);
    /* sun1-kboy: the OFF / ON slide switch slot on the top edge (the knob is drawn live in present) */
    rr(p, 20, 10, 66, 18, 8, '#bdb39c', 1.5, 'rgba(27,42,60,.55)'); p.fillStyle = 'rgba(0,0,0,.18)'; p.fillRect(26, 12, 54, 2);
    rr(p, 6, 44, 378, 548, [10, 10, 40, 10], '#4a5262', 2, '#1b2a3c');
    p.fillStyle = '#7a3a5a'; p.fillRect(22, 54, 120, 2); p.fillStyle = '#2a3a6a'; p.fillRect(22, 58, 120, 2); p.fillStyle = '#7a3a5a'; p.fillRect(248, 54, 120, 2); p.fillStyle = '#2a3a6a'; p.fillRect(248, 58, 120, 2);
    txt(p, 'DOT MATRIX WITH STEREO SOUND', 195, 58, 8, '#b8c0d0', 'center', 800);
    rr(p, SX - 3, SY - 3, SW + 6, SH + 6, 4, '#306230', 0);
    p.beginPath(); p.arc(22, 586, 4, 0, 7); p.fillStyle = '#5a2630'; p.fill(); /* sun1-kboy: LED off until the switch (lit in present) */ txt(p, 'BATTERY', 32, 586, 7, '#b8c0d0', 'left', 800);
    p.font = 'italic 900 22px Georgia,serif'; p.textAlign = 'left'; p.textBaseline = 'middle'; p.fillStyle = '#1b2a3c'; p.fillText('Kitsune', 22, 622); p.font = '900 22px system-ui,sans-serif'; p.fillStyle = '#1f7a72'; p.fillText('BOY', 110, 622); txt(p, '\u2122', 158, 614, 9, '#1b2a3c');
    /* D-pad */
    var dx = 88, dy = 724; p.fillStyle = 'rgba(0,0,0,.12)'; p.beginPath(); p.arc(dx, dy, 62, 0, 7); p.fill();
    rr(p, dx - 19, dy - 56, 38, 112, 6, '#1b2a3c', 0); rr(p, dx - 56, dy - 19, 112, 38, 6, '#1b2a3c', 0);
    p.fillStyle = '#2a3a50'; p.beginPath(); p.arc(dx, dy, 11, 0, 7); p.fill();
    [[0, -40, 0], [0, 40, 1], [-40, 0, 2], [40, 0, 3]].forEach(function (a) { p.fillStyle = '#5a6a80'; p.beginPath(); var x = dx + a[0], y = dy + a[1], r = 7;
      if (a[2] === 0) { p.moveTo(x, y - r); p.lineTo(x - r, y + r * 0.6); p.lineTo(x + r, y + r * 0.6); } else if (a[2] === 1) { p.moveTo(x, y + r); p.lineTo(x - r, y - r * 0.6); p.lineTo(x + r, y - r * 0.6); }
      else if (a[2] === 2) { p.moveTo(x - r, y); p.lineTo(x + r * 0.6, y - r); p.lineTo(x + r * 0.6, y + r); } else { p.moveTo(x + r, y); p.lineTo(x - r * 0.6, y - r); p.lineTo(x - r * 0.6, y + r); } p.closePath(); p.fill(); });
    txt(p, 'JUMP', dx, dy - 72, 8, '#5c6b7c', 'center', 800);
    /* A / B on a tilted pad */
    p.save(); p.translate(296, 716); p.rotate(-0.42); rr(p, -78, -36, 156, 72, 36, 'rgba(0,0,0,.1)', 0); p.restore();
    [[258, 740, 'B', 'SPECIAL'], [334, 696, 'A', 'ATTACK']].forEach(function (b) { p.fillStyle = 'rgba(0,0,0,.25)'; p.beginPath(); p.arc(b[0], b[1] + 3, 31, 0, 7); p.fill(); p.fillStyle = '#a3324a'; p.beginPath(); p.arc(b[0], b[1], 31, 0, 7); p.fill(); p.lineWidth = 2; p.strokeStyle = '#1b2a3c'; p.stroke(); txt(p, b[2], b[0], b[1] + 1, 18, '#f6e9ec'); txt(p, b[3], b[0], b[1] + 46, 9, '#1b2a3c', 'center', 800); });
    /* select / start */
    [[160, 'SELECT'], [230, 'START']].forEach(function (b) { p.save(); p.translate(b[0], 806); p.rotate(-0.42); rr(p, -20, -6, 40, 12, 6, '#8a8f9a', 1.5, '#1b2a3c'); p.restore(); txt(p, b[1], b[0] + 4, 826, 8, '#1b2a3c', 'center', 800); });
    /* speaker */
    p.save(); p.translate(330, 790); p.rotate(-0.42); for (var i = 0; i < 6; i++) rr(p, -30 + i * 11, -22, 5, 44, 2.5, 'rgba(27,42,60,.55)', 0); p.restore();
  }
  function hhFreeze(on) { var skip = document.getElementById('j6hh');
    if (on) { var hid = []; function hide(e) { if (!e || e === skip || (skip && skip.contains(e))) return; hid.push([e, e.style.visibility]); e.style.visibility = 'hidden'; }
      ['world', 'wv', 'wimap', 'wmap', 'wsky', 'wrain', 'wisp'].forEach(function (id) { hide(document.getElementById(id)); }); [].forEach.call(document.querySelectorAll('canvas'), hide); return hid; }
    return null; }
  function hhUnfreeze(hid) { (hid || []).forEach(function (p) { try { p[0].style.visibility = p[1]; } catch (e) {} }); }
  /* hhPlay(o): o = { foe, foeSt, me, title, ch (challenger id or ''), dbl, onEnd(won, quit) } */
  /* sun1-kboy (Erik t997u, all nine approved): using the Kitsune BOY like a real handheld.
   * Shut off = the painted OFF/ON slide switch on the top edge (hit area >= 44 px). No sound: the music cuts, the LCD fades to unlit, the LED goes dark, then the
   * console lowers (sun1-kbsnd: now with a switch click + power-down blip; the forfeit confirm has its own). A confirm only when a bet would be forfeited; Esc takes the same path. START pauses (Resume / Shut off) and is no longer part of the stick;
   * SELECT shows the controls. Result: A = Again, B = Done. Again keeps the console on (no reboot, straight to VS). Boot: the switch lights the LED, the LCD
   * fades in from unlit, the logo (the shell's lettering) drops and the ping plays when it lands (~1.6 s, a tap skips). Buttons press in, no click.
   * A small-speaker filter sits on the music only while the console is open. Desktop shows keyboard hints. Everything runs inside the overlay's own rAF. */
  var HHK = { sw: 0.1, lit: 0.35, land: 1.1, boot: 1.6, skip: 0.12, off: 0.4, lower: 0.35, knob: 0.12, unlit: '#868f69', ST: [230, 806], SE: [160, 806], stR: [30, 24] };
  var HH_WARM = null; /* Again: the console stays on and is handed to the next match */
  function hhDesk() { try { return !!(root.matchMedia && root.matchMedia('(hover: hover) and (pointer: fine)').matches); } catch (e) { return false; } }
  /* small speaker: highpass + presence peak + lowpass between the music bus and its usual output, only while the console is open */
  var HH_SPK = null;
  function hhSpkOut(st) { return st.hi && st.hf && st.hf.mus ? st.hf.mus[0] : st.master; }
  function hhSpeaker(on) { try { var AU0 = root.AUDIO, st = AU0 && AU0.st, c = st && st.ctx; if (!c || !st.mus) return false;
      if (on) { if (HH_SPK && HH_SPK.c === c) return true; var hp = c.createBiquadFilter(), pk = c.createBiquadFilter(), lp = c.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 520; hp.Q.value = 0.8; pk.type = 'peaking'; pk.frequency.value = 1700; pk.gain.value = 5; pk.Q.value = 1.1; lp.type = 'lowpass'; lp.frequency.value = 3400; lp.Q.value = 0.9;
        hp.connect(pk); pk.connect(lp); lp.connect(hhSpkOut(st)); st.mus.disconnect(); st.mus.connect(hp); HH_SPK = { c: c, n: [hp, pk, lp] }; hhEv('spk:on'); return true; }
      if (!HH_SPK) return false; try { st.mus.disconnect(); } catch (e1) {} HH_SPK.n.forEach(function (n) { try { n.disconnect(); } catch (e2) {} }); HH_SPK = null; st.mus.connect(hhSpkOut(st)); hhEv('spk:off'); return true; } catch (e) { return false; } }
  /* the boot logo in the shell's own lettering: italic serif "Kitsune" + bold "BOY", measured so the two words never touch */
  function hhLogo(q, cx, y) { q.save(); q.textBaseline = 'middle'; q.textAlign = 'left'; var f1 = 'italic 900 36px Georgia,serif', f2 = '900 34px system-ui,sans-serif';
    q.font = f1; var w1 = q.measureText('Kitsune').width; q.font = f2; var w2 = q.measureText('BOY').width, gap = 12, x = cx - (w1 + gap + w2) / 2;
    q.font = f1; q.fillStyle = '#0f380f'; q.fillText('Kitsune', x, y); q.font = f2; q.fillStyle = '#306230'; q.fillText('BOY', x + w1 + gap, y);
    q.font = '900 12px system-ui,sans-serif'; q.fillStyle = '#0f380f'; q.fillText('\u2122', x + w1 + gap + w2 + 2, y - 13); q.restore(); return { x: x, w1: w1, gap: gap, w2: w2 }; }
  function hhPlay(o) {
    if (root.FFF_KBC && typeof root.FFF_KBC.open === 'function') {
      o = o || {};
      var h0 = hhS();
      var isWarm = !!(HH_WARM && performance.now() - HH_WARM.t < 2000);
      HH_WARM = null;
      return root.FFF_KBC.open({ mode: 'handheld', startScreen: 'rival', warm: isWarm, me: o.me || h0.sel || 'jin', foe: o.foe, foeSt: o.foeSt, ch: o.ch, wager: o.wager, aiHabit: o.aiHabit || (o.ch && HH_CH[o.ch] && HH_CH[o.ch].aiHabit) || '', title: o.title, onResult: o.onResult, onEnd: o.onEnd });
    }
    var A = HHA(); if (!A || !A.GAMES || !A.GAMES.fighter) { toast('The handheld will not turn on.'); return false; }
    var warm = HH_WARM && performance.now() - HH_WARM.t < 2000 ? HH_WARM : null; HH_WARM = null;
    if (HHP) HHP.kill(true);
    var desk = hhDesk(), prev = warm ? warm.prev : { paused: W.paused, dlg: W.dlg }, h = hhS(), me = o.me || h.sel, mb = hhBoost(hhStars(me)), eb = hhBoost(o.foeSt || 1);
    var mid = 0, t = 0, st = warm ? 'intro' : 'boot', stT = 0, done = false, res = null, last = performance.now(), raf = 0;
    var hw = warm ? 5 : 0, fought = false, led = !!warm, knob = warm ? 1 : 0, pinged = !!warm, offT = -1, offRes = false, lastFr = null, panel = null, pkind = '', pback = 'play', pv = {}, logo = null;
    var CHK = o.ch && HH_CH[o.ch], cfg = { look: o.ch && root.FFF_CHAL ? root.FFF_CHAL.look(o.ch) : null, foeName: CHK ? CHK.n : '', foeWhere: CHK && root.FFF_CHAL && root.FFF_CHAL.where ? root.FFF_CHAL.where(o.ch) : '', foePt: CHK && typeof dlgPtUrl === 'function' ? dlgPtUrl(CHK.npc) : '', me: me, foe: o.foe, pst: hhStars(me), est: o.foeSt || 1, lv: Math.max(0, ((o.foeSt || 1) - 1) * 1.6), pk: mb.k, ph: mb.h, ps: mb.s, ek: eb.k, eh: eb.h, es: eb.s, dbl: hhDblFlag(o), dbg: hhDbgFlag(o), rw: o.rw || '', ai: o.ai || '', title: o.title || 'VS CPU',
      on: function (k) { if (k === 'super' && o.ch && !mid) midSay('super'); } };
    var C = Object.create(A.CABS.fighter); C.hh = cfg;
    /* sun1-kbsnd (Erik pt1022u): the match plays through the Kitsune BOY voice (punchier pulse-wave hits); the arcade cabinet keeps its own */
    var KH = A.K; if (A.hhTone && A.hhDrum) { KH = Object.create(A.K); KH.tone = A.hhTone; KH.drum = A.hhDrum; }
    var G = A.GAMES.fighter(KH, C); G.in = G.in || {}; hhGhostReset();
    var el = document.createElement('div'); el.id = 'j6hh'; if (desk) el.className = 'desk'; (document.body || document.documentElement).appendChild(el);
    var hid = warm ? warm.hid : hhFreeze(true); W.paused = true; W.dlg = true; W.path = []; if (W.ryo) W.ryo.v = 0;
    /* save-solid: opened from the Menu (the Menu holds the game clock), the console needs a live clock to boot; the hold goes back on when it closes */
    try { if (root.FFF_MENU_OPEN && root.FFF_THAW) root.FFF_THAW(true); } catch (eMH) {}
    if (!warm) { try { if (root.AUDIO && root.AUDIO.music) root.AUDIO.music(null); } catch (e1) {} }
    try { var ac = A.actx && A.actx(); if (ac && ac.state !== 'running' && ac.resume) ac.resume(); } catch (e2) {}
    hhSpeaker(true); hhEv(warm ? 'warm' : 'switch:on');
    var cv = document.createElement('canvas'), W0 = el.clientWidth || innerWidth, H0 = el.clientHeight || innerHeight; cv.width = Math.round(W0); cv.height = Math.round(H0); el.appendChild(cv);
    var g = cv.getContext('2d'); g.imageSmoothingEnabled = false; var s = Math.min(W0 / 390, H0 / 844), ox = (W0 - 390 * s) / 2, oy = (H0 - 844 * s) / 2;
    var plate = warm && warm.plate && warm.plate.width === cv.width && warm.plate.height === cv.height ? warm.plate : null;
    if (!plate) { plate = document.createElement('canvas'); plate.width = cv.width; plate.height = cv.height; var pq = plate.getContext('2d'); pq.setTransform(s, 0, 0, s, ox, oy); hhPaint(pq); }
    /* v6568-hhsp: still plate + 1x LCD in the DOM; scene and fighters draw straight onto it (no lo copy, no 2x canvas). */
    var scr = document.createElement('canvas'); scr.width = SW; scr.height = SH;
    var sg = scr.getContext('2d', { alpha: false }); sg.imageSmoothingEnabled = false;
    scr.style.cssText = 'position:absolute;left:' + (ox + SX * s) + 'px;top:' + (oy + SY * s) + 'px;width:' + (SW * s) + 'px;height:' + (SH * s) + 'px;pointer-events:none;image-rendering:pixelated';
    el.appendChild(scr);
    g.drawImage(plate, 0, 0);
    /* the Shut off switch: painted slot + knob on the top edge; this transparent button over it (and its printed label) is the hit area */
    var wgr = o.wager | 0, lv = document.createElement('button'); lv.type = 'button'; lv.className = 'hhx'; lv.setAttribute('aria-label', 'Shut off');
    lv.innerHTML = '<span>Shut off</span>' + (desk ? '<kbd>Esc</kbd>' : '');
    lv.style.cssText = 'left:' + (ox + 8 * s) + 'px;top:' + oy + 'px;width:' + Math.max(120, 196 * s) + 'px;height:' + Math.max(44, 46 * s) + 'px;padding-left:' + (90 * s) + 'px';
    el.appendChild(lv);
    lv.addEventListener('click', function (e) { e.stopPropagation(); shutOff('switch'); });
    var bx = document.createElement('div'); bx.className = 'hhmid'; bx.style.cssText = 'left:' + (ox + (SX + 8) * s) + 'px;top:' + (oy + (SY + 64) * s) + 'px;width:' + ((SW - 16) * s) + 'px'; el.appendChild(bx);
    if (o.fun) { var fn = document.createElement('div'); fn.className = 'hhfun'; fn.setAttribute('aria-label', 'Just for fun, no stakes'); fn.innerHTML = '<b>JUST FOR FUN</b><span>\u00a50 \u00b7 no winnings</span>'; /* hhbroke: top of the shell, never a bottom HUD */
      fn.style.cssText = 'left:' + (ox + 168 * s) + 'px;top:' + (oy + 9 * s) + 'px;width:' + (206 * s) + 'px;height:' + (28 * s) + 'px;font-size:' + Math.max(9, 11 * s) + 'px'; el.appendChild(fn); }
    var rb = null;
    function midSay(kind) { if (mid || !o.ch) return; mid = 1; var ex = hhMidLines(kind); if (!ex || !ex.length) return; hhEv('mid:' + kind); var i = 0;
      (function next() { if (done || i >= ex.length) { bx.classList.remove('on'); return; } var l = ex[i++], who = l[0];
        bx.innerHTML = '<i class="pt" style="background-image:url(' + (typeof dlgPtUrl === 'function' ? dlgPtUrl(who) : '') + ')"></i><span><b>' + (who === 'aoi' ? 'Aoi' : 'Ryo') + '</b>' + hhStrip(l[1]) + '</span>'; bx.classList.add('on');
        setTimeout(next, Math.max(1700, 900 + hhStrip(l[1]).length * 45)); })(); }
    function des(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / s, (e.clientY - r.top - oy) / s]; }
    var ptr = {}, BT = { a: [334, 696], sp: [258, 740] }, DP = [88, 724], jumpT = -9;
    function jump(dx) { if (G.swipeUp) G.swipeUp(dx); jumpT = t; }
    function padSet(P, x, y) { var dx = (x - DP[0]) / 56, dy = (y - DP[1]) / 56, I = G.in; I.l = dx < -0.3; I.r = dx > 0.3; if (dy < -0.45 && !P.up && st === 'play') { P.up = 1; jump(I.l ? -30 : I.r ? 30 : 0); } if (dy > -0.2) P.up = 0; }
    function padOff() { G.in.l = G.in.r = false; }
    /* v6567-hh (Erik pt666u): overworld-style virtual stick. A finger that lands on the LCD or the lower shell (not on A / B or their margin)
     * steers: drag left / right = walk, the base trails the thumb so a reversal is instant; a swipe up (32 px, the arcade rule) = jump. Nothing is drawn. */
    function stkSet(P, x, y) { var I = G.in, dx = x - P.ax; if (dx > HHC.trail) { P.ax = x - HHC.trail; dx = HHC.trail; } else if (dx < -HHC.trail) { P.ax = x + HHC.trail; dx = -HHC.trail; }
      if (y > P.ay) P.ay = y; var dy = y - P.ay; I.l = dx < -(I.l ? HHC.dead * 0.6 : HHC.dead); I.r = dx > (I.r ? HHC.dead * 0.6 : HHC.dead);
      if (P.up && y > P.fy + 6) P.up = 0;
      if (st === 'play' && !P.up && -dy > HHC.jump && -dy > Math.abs(dx) * 0.8) { P.up = 1; P.fy = y; P.ay = y; jump(I.l ? -30 : I.r ? 30 : 0); } }
    function dirPtr() { for (var k in ptr) if (ptr[k].k === 'pad' || ptr[k].k === 'stk') return k; return null; }
    /* held fighter buttons let go when the game stops listening (pause, controls, confirm, result) */
    function dropHeld() { padOff(); ['a', 'sp'].forEach(function (b) { if (G.in[b]) { G.in[b] = false; try { if (G.release) G.release(b); } catch (e) {} } }); for (var k in ptr) if (ptr[k].k === 'btn') ptr[k].vis = 1; else if (ptr[k].k !== 'sys') delete ptr[k]; }
    function startMatch() { if (st !== 'boot') return; led = true; knob = 1; G.start(); go('intro'); try { if (A.fgMus) A.fgMus(me); } catch (eM) {} }
    function skipBoot() { if (st !== 'boot' || stT < HHK.skip) return; hhEv('boot:skip'); startMatch(); }
    /* sun1-kbsnd (Erik pt1022u): Done, Again, Shut off and the forfeit confirm each get a Kitsune BOY blip (A / B in the match stay silent) */
    function hhSnd(k) { try { if (A.cue) A.cue('hh', k); } catch (eS) {} hhEv('sfx:' + k); }
    function resPick(again) { if (st !== 'result' || done) return; var ag = !!(again && o.again); hhSnd(ag ? 'again' : 'done'); if (ag) finish(true); else finish(); }
    function resA() { resPick(true); }
    function sysPress(z) { hhEv('btn:' + z);
      if (st === 'boot') { skipBoot(); return; }
      if (z === 'start') { if (st === 'play' || st === 'intro') openPanel('pause'); else if (st === 'pause' || st === 'help') closePanel(); else if (st === 'result') resA(); return; }
      if (z === 'select') { if (st === 'play' || st === 'intro' || st === 'pause') openPanel('help'); else if (st === 'help') closePanel(); } }
    function fightBtn(k, dn) { /* A / B in every state; in play they drive the fighter */
      if (!dn) return;
      if (st === 'boot') { skipBoot(); return; }
      if (st === 'intro') { if (stT > 0.8) go('play'); return; }
      if (st === 'result') { if (k === 'a') resA(); else resPick(false); return; }
      if (st === 'pause' || st === 'help' || st === 'confirm') { closePanel(); return; } }
    function down(e) { if (done) return; e.preventDefault(); var q = des(e), x = q[0], y = q[1];
      if (st === 'off') return;
      var z = hhZone(x, y);
      if (z === 'start' || z === 'select') { ptr[e.pointerId] = { k: 'sys', b: z }; pv[z] = 1; sysPress(z); return; }
      if (z === 'a' || z === 'sp') { var k = z === 'a' ? 'a' : 'sp'; pv[k] = 1;
        if (st === 'play') { ptr[e.pointerId] = { k: 'btn', b: k }; G.in[k] = true; if (G.press) G.press(k); return; }
        ptr[e.pointerId] = { k: 'btn', b: k, vis: 1 }; fightBtn(k, true); return; }
      if (st === 'help') { closePanel(); return; }
      if (st === 'boot') { skipBoot(); return; }
      if (st === 'intro') { if (stT > 0.8) go('play'); return; } if (st !== 'play') return;
      if (z === 'pad' || z === 'stk') { var old = dirPtr(); if (old != null && !e.isPrimary) return; if (old != null) { delete ptr[old]; padOff(); }
        var P = ptr[e.pointerId] = z === 'pad' ? { k: 'pad', x0: x, y0: y } : { k: 'stk', ax: x, ay: y, fy: y }; try { cv.setPointerCapture(e.pointerId); } catch (eC) {} if (z === 'pad') padSet(P, x, y); } }
    function move(e) { var P = ptr[e.pointerId]; if (!P || done || st !== 'play') return; var q = des(e); if (P.k === 'pad') { padSet(P, q[0], q[1]); if (!P.up && P.y0 - q[1] > HHC.jump && P.y0 - q[1] > Math.abs(q[0] - P.x0) * 0.8) { P.up = 1; jump(G.in.l ? -30 : G.in.r ? 30 : 0); } } else if (P.k === 'stk') stkSet(P, q[0], q[1]); }
    function up(e) { var P = ptr[e.pointerId]; if (!P) return; delete ptr[e.pointerId]; if (P.k === 'pad' || P.k === 'stk') padOff(); else if (P.k === 'sys') pv[P.b] = 0; else if (P.k === 'btn') { pv[P.b] = 0; if (!P.vis) { G.in[P.b] = false; if (G.release) G.release(P.b); } } }
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    var KD = { ArrowLeft: 'l', ArrowRight: 'r', a: 'l', d: 'r' }, KU = { ArrowUp: 1, w: 1, ' ': 1 }, KA = { z: 'a', j: 'a', x: 'sp', k: 'sp' }, KS = { Enter: 'start', Shift: 'select' }, held = {};
    function key(e, dn) { if (done) return; var k = e.key; if (!(k in KD || k in KU || k in KA || k in KS || k === 'Escape')) return; e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (k === 'Escape') { if (dn && !held[k]) shutOff('esc'); held[k] = dn; return; }
      if (st === 'off') return;
      if (KS[k]) { var z = KS[k]; pv[z] = dn ? 1 : 0; if (dn && !held[k]) sysPress(z); held[k] = dn; return; }
      if (KA[k] && st !== 'play') { var b0 = KA[k]; pv[b0] = dn ? 1 : 0; if (dn && !held[k]) fightBtn(b0, true); held[k] = dn; return; }
      if (st === 'boot') { if (dn) skipBoot(); return; }
      if (st === 'intro') { if (dn && stT > 0.8) go('play'); return; }
      if (st === 'help') { if (dn) closePanel(); return; }
      if (st !== 'play') return;
      if (KD[k]) { G.in[KD[k]] = dn; return; } if (KU[k]) { if (dn && !held[k]) jump(G.in.l ? -30 : G.in.r ? 30 : 0); held[k] = dn; return; }
      if (KA[k]) { var b = KA[k]; pv[b] = dn ? 1 : 0; if (dn && !held[k]) { G.in[b] = true; if (G.press) G.press(b); } else if (!dn && held[k]) { G.in[b] = false; if (G.release) G.release(b); } held[k] = dn; } }
    function go(k) { st = k; stT = 0; if (k === 'play') fought = true; hhEv('st:' + k); }
    /* ---- pause / controls / confirm: one green panel on the LCD; the game stops stepping and the frame holds ---- */
    var HELP = desk ? [['\u2190 \u2192', 'Walk'], ['\u2191 / W / Space', 'Jump'], ['Z / J', 'A \u00b7 Attack (tap for a 3-hit combo)'], ['X / K', 'B \u00b7 Special (hold to charge, SUPER when it glows)'], ['Enter', 'START \u00b7 Pause'], ['Shift', 'SELECT \u00b7 Controls'], ['Esc', 'Shut off']]
      : [['\u25c0 \u25b6', 'Drag left / right to walk'], ['\u25b2', 'Swipe up to jump'], ['A', 'Attack (tap for a 3-hit combo)'], ['B', 'Special (hold to charge, SUPER when it glows)'], ['START', 'Pause'], ['SELECT', 'Controls'], ['OFF\u00b7ON', 'Shut off']];
    function panelBtn(txt, hot, fn) { var b = document.createElement('button'); b.type = 'button'; if (hot) b.className = 'pri'; b.innerHTML = txt; b.addEventListener('click', function (e) { e.stopPropagation(); fn(); }); return b; }
    function openPanel(kind) { if (done || st === 'off') return; if (panel) { panel.remove(); panel = null; } else pback = st; dropHeld(); st = kind; pkind = kind; stT = 0; hhEv('st:' + kind);
      panel = document.createElement('div'); panel.className = 'hhpan ' + kind; panel.style.cssText = 'left:' + (ox + (SX + 16) * s) + 'px;width:' + ((SW - 32) * s) + 'px;top:' + (oy + (SY + (kind === 'help' ? 40 : 120)) * s) + 'px';
      if (kind === 'help') { panel.innerHTML = '<b>CONTROLS</b><ul>' + HELP.map(function (r) { return '<li><kbd>' + r[0] + '</kbd><span>' + r[1] + '</span></li>'; }).join('') + '</ul><small>' + (desk ? 'Shift or any key to go back' : 'Tap anywhere to go back') + '</small>'; panel.addEventListener('click', function (e) { e.stopPropagation(); closePanel(); }); }
      else { var row = document.createElement('div'); row.className = 'row';
        panel.innerHTML = kind === 'pause' ? '<b>PAUSED</b>' : '<b>SHUT OFF?</b><p>The match is on. You forfeit \u00a5' + wgr + '.</p>';
        if (kind === 'pause') { row.appendChild(panelBtn('<i>A</i>Resume', 1, function () { closePanel(); })); row.appendChild(panelBtn('Shut off', 0, function () { shutOff('pause'); })); }
        else { row.appendChild(panelBtn('<i>A</i>Keep playing', 1, function () { closePanel(); })); row.appendChild(panelBtn('Shut off \u00b7 \u2212\u00a5' + wgr, 0, function () { powerDown(); })); }
        panel.appendChild(row); }
      el.appendChild(panel); sg.setTransform(1, 0, 0, 1, 0, 0); sg.fillStyle = 'rgba(15,56,15,.55)'; sg.fillRect(0, 0, SW, SH); present(); }
    function closePanel(silent) { if (!panel) return; panel.remove(); panel = null; pkind = ''; if (silent) return; var b = pback === 'intro' ? 'intro' : pback === 'result' ? 'result' : 'play'; st = b; stT = b === 'intro' ? 0.9 : 0; hhEv('st:' + b); last = performance.now(); }
    /* ---- Shut off ---- */
    function shutOff(src) { if (done || st === 'off') return; hhEv('shut:' + (src || 'switch'));
      if (wgr && fought && !res && st !== 'confirm') { openPanel('confirm'); return; }
      powerDown(); }
    function powerDown() { if (done || st === 'off') return; var pst = st === 'pause' || st === 'help' || st === 'confirm' ? pback : st, ff = st === 'confirm'; closePanel(true); dropHeld();
      offRes = pst === 'result'; st = 'off'; stT = 0; offT = 0; led = false; hhEv('st:off'); hhEv('switch:off');
      try { if (A.fgMusOff) A.fgMusOff(); if (root.AUDIO && root.AUDIO.music) root.AUDIO.music(null); } catch (eO) {}
      hhSnd(ff ? 'forfeit' : 'off');
      bx.classList.remove('on'); if (rb) rb.style.display = 'none'; lv.disabled = true;
      lastFr = document.createElement('canvas'); lastFr.width = SW; lastFr.height = SH; lastFr.getContext('2d').drawImage(scr, 0, 0); }
    function tick(ts) { if (done) return; var dt = Math.min(0.05, Math.max(0, (ts - last) / 1000)); last = ts; t += dt; stT += dt;
      if (st === 'off') { offT += dt; knob = Math.max(0, 1 - offT / HHK.knob);
        if (offT >= HHK.off && !el.classList.contains('lower')) { el.classList.add('lower'); hhUnfreeze(hid); hid = null; hhEv('lower'); }
        if (offT >= HHK.off + HHK.lower) { if (offRes) finish(); else kill(true); return; }
        draw(); raf = requestAnimationFrame(tick); return; }
      if (hw < 5 && A.hhWarm && ((st === 'boot' && stT > 0.4) || st === 'intro')) { A.hhWarm(hw); hw++; } /* sun1-kbsnd: one voice piece per frame */
      if (st === 'boot') { knob = Math.min(1, stT / HHK.sw); if (stT >= HHK.sw) led = true;
        if (!pinged && stT >= HHK.land) { pinged = true; try { if (A.cue) A.cue('hh', 'ping'); } catch (eS) {} hhEv('sfx:ping'); }
        if (stT >= HHK.boot) startMatch(); }
      if (st === 'intro' && stT > 2.6) go('play');
      if (st === 'play') { var r = G.step(dt); if (o.ch && !mid) { try { var pe = G._pe(), P = pe && pe[0]; if (P && P.hp > 0 && P.hp / P.max < 0.3 && G.phase() === 'fight') midSay('low'); } catch (eP) {} }
        if (r === 'clear' || r === 'win') end(true); else if (r === 'dead') end(false); }
      if (st === 'pause' || st === 'help' || st === 'confirm') { present(); raf = requestAnimationFrame(tick); return; } /* the frame holds; only the buttons redraw */
      draw(); raf = requestAnimationFrame(tick); }
    function draw() { var K = A.K; sg.setTransform(1, 0, 0, 1, 0, 0);
      if (st === 'off') { if (lastFr && offT <= HHK.off + 0.06) { var f = Math.min(1, offT / HHK.off); sg.drawImage(lastFr, 0, 0); sg.globalAlpha = f; sg.fillStyle = HHK.unlit; sg.fillRect(0, 0, SW, SH); sg.globalAlpha = 1; } }
      else if (st === 'boot') { var lit = Math.max(0, Math.min(1, (stT - HHK.sw) / (HHK.lit - HHK.sw))); sg.fillStyle = HHK.unlit; sg.fillRect(0, 0, SW, SH);
        if (lit > 0) { sg.globalAlpha = lit; sg.fillStyle = '#9bbc0f'; sg.fillRect(0, 0, SW, SH); var k = Math.max(0, Math.min(1, (stT - HHK.lit) / (HHK.land - HHK.lit))); logo = hhLogo(sg, SW / 2, -40 + k * 240); sg.globalAlpha = 1;
          if (stT >= HHK.land) K.txt(sg, '\u00ae KITSUNE SOFT', SW / 2, 240, 12, '#306230', 'center', 800); } }
      else { if (st === 'intro' && G.introDraw) { if (root.FFF_HH_INTRO_FULL) G.draw(sg, t); G.introDraw(sg, stT); } else G.draw(sg, t); /* sun1-perf: the VS intro paints the whole LCD opaque (gradient fillRect 0,0,SW,SH), so the arena frame under it was drawn and thrown away every intro frame; skipped (FFF_HH_INTRO_FULL = 1 restores it for the pixel check) */
        if (st === 'intro') { if (desk) { K.txt(sg, '\u2190 \u2192 WALK \u00b7 \u2191 JUMP \u00b7 Z ATTACK \u00b7 X SPECIAL', SW / 2, SH - 44, 11, '#fff', 'center', 800); K.txt(sg, 'ENTER PAUSE \u00b7 SHIFT CONTROLS \u00b7 ESC SHUT OFF', SW / 2, SH - 26, 11, '#fff', 'center', 800); }
          else { K.txt(sg, 'DRAG LEFT / RIGHT TO WALK', SW / 2, SH - 44, 11, '#fff', 'center', 800); K.txt(sg, 'SWIPE UP TO JUMP \u00b7 A ATTACK \u00b7 B SPECIAL', SW / 2, SH - 26, 11, '#fff', 'center', 800); } }
        if (st === 'result' && res) { sg.fillStyle = 'rgba(0,0,0,.5)'; sg.fillRect(0, 0, SW, SH); K.otxt(sg, res.won ? 'YOU WIN!' : 'YOU LOSE', SW / 2, 150, 38, res.won ? '#ffd860' : '#ff5a6a');
          (res.lines || []).forEach(function (l, i) { K.txt(sg, l, SW / 2, 214 + i * 30, 15, '#fff', 'center', 800); }); }
        hhGreen(sg, SW, SH); hhGhost(sg, st); if (G.post) G.post(sg, t); /* glitchdbg: drawn after the green LCD grade so its cyan / magenta split stays in colour */
        hhSnap4(sg, SW, SH); /* gg259: ghost trails / post FX re-snap to the 4 DMG shades so the Kitsune BOY LCD stays strict 4-shade monochrome */ }
      present(); }
    function present() {
      /* plate is painted once; restore the live rects (buttons, D-pad, START / SELECT, LED, switch), then the lights and pressed buttons. The 1x LCD is a DOM canvas. */
      g.setTransform(1, 0, 0, 1, 0, 0);
      function rest(x, y, w, h) { var X = ox + x * s, Y = oy + y * s, Wd = w * s, Hd = h * s; g.clearRect(X, Y, Wd, Hd); g.drawImage(plate, X, Y, Wd, Hd, X, Y, Wd, Hd); }
      rest(288, 650, 92, 92); rest(206, 688, 104, 104); rest(14, 650, 148, 148); rest(126, 788, 138, 34); rest(14, 578, 16, 16); rest(18, 8, 74, 22);
      var pr = G.in || {}, play = st === 'play';
      press(BT.a, pv.a || (play && pr.a), 'A'); press(BT.sp, pv.sp || (play && pr.sp), 'B');
      pill(HHK.SE, pv.select); pill(HHK.ST, pv.start);
      if (play) { litPad(); var gl = G.panel && G.panel.btns && G.panel.btns[1] && G.panel.btns[1].glow && G.panel.btns[1].glow(); if (gl) { g.save(); g.globalAlpha = 0.45 + 0.35 * Math.sin(t * 8); g.strokeStyle = '#9bfa6a'; g.lineWidth = 4 * s; g.beginPath(); g.arc(ox + BT.sp[0] * s, oy + (BT.sp[1] + (pv.sp || pr.sp ? 2 : 0)) * s, 37 * s, 0, 7); g.stroke(); g.restore(); } }
      g.save(); g.translate(ox, oy); g.scale(s, s);
      if (led) { g.fillStyle = 'rgba(255,58,74,.35)'; g.beginPath(); g.arc(22, 586, 7, 0, 7); g.fill(); g.fillStyle = '#ff3a4a'; g.beginPath(); g.arc(22, 586, 4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(20.8, 584.8, 1.2, 0, 7); g.fill(); }
      A.K.rr(g, 24 + knob * 38, 13, 24, 12, 5, '#8a8f9a', 1.5, '#1b2a3c'); g.fillStyle = 'rgba(27,42,60,.45)'; for (var i = 0; i < 3; i++) g.fillRect(31 + knob * 38 + i * 4, 15.5, 1.5, 7);
      g.restore(); }
    /* pressed buttons sink 2 px into the shell (no click sound): cover the resting cap, then the cap lower and darker over a shorter shadow */
    function press(b, on, L) { if (!on) return; g.save(); g.translate(ox, oy); g.scale(s, s); g.fillStyle = '#c9c1ad'; g.beginPath(); g.arc(b[0], b[1] + 1, 32.5, 0, 7); g.fill();
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(b[0], b[1] + 3, 31, 0, 7); g.fill(); g.fillStyle = '#8c2a40'; g.beginPath(); g.arc(b[0], b[1] + 2, 31, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#1b2a3c'; g.stroke();
      A.K.txt(g, L, b[0], b[1] + 3, 18, '#e6d6da'); g.restore(); }
    function pill(b, on) { if (!on) return; g.save(); g.translate(ox + b[0] * s, oy + (b[1] + 1.5) * s); g.scale(s, s); g.rotate(-0.42); A.K.rr(g, -22, -8, 44, 16, 8, '#d6cdb6', 0); A.K.rr(g, -20, -6, 40, 12, 6, '#6c717c', 1.5, '#1b2a3c'); g.restore(); }
    /* v6567-hh: the painted D-pad lights the arm that is active (walk left / right, jump flashes the up arm); drawn only inside the existing frame, no new loop */
    function litPad() { var I = G.in, ju = t - jumpT < 0.22; if (!I.l && !I.r && !ju) return; var K = A.K, X = DP[0], Y = DP[1]; g.save(); g.translate(ox, oy); g.scale(s, s);
      function arm(on, x, y, w, h, tx, ty, d) { if (!on) return; K.rr(g, x, y, w, h, 6, '#1f7a72', 0); g.fillStyle = '#e0f8d0'; g.beginPath(); var r = 7;
        if (d === 0) { g.moveTo(tx, ty - r); g.lineTo(tx - r, ty + r * 0.6); g.lineTo(tx + r, ty + r * 0.6); } else if (d === 2) { g.moveTo(tx - r, ty); g.lineTo(tx + r * 0.6, ty - r); g.lineTo(tx + r * 0.6, ty + r); } else { g.moveTo(tx + r, ty); g.lineTo(tx - r * 0.6, ty - r); g.lineTo(tx - r * 0.6, ty + r); } g.closePath(); g.fill(); }
      arm(I.l, X - 56, Y - 19, 37, 38, X - 40, Y, 2); arm(I.r, X + 19, Y - 19, 37, 38, X + 40, Y, 3); arm(ju, X - 19, Y - 56, 38, 37, X, Y - 40, 0); g.restore(); }
    function end(won) { if (res || st === 'off') return; res = { won: won, lines: [] }; if (panel) closePanel(true); dropHeld(); try { if (A.fgMusOff) A.fgMusOff(); if (A.cue) A.cue('hh', won ? 'win' : 'lose'); } catch (eS) {} hhEv('sfx:' + (won ? 'win' : 'lose')); try { if (o.onResult) res.lines = o.onResult(won) || []; } catch (eR) { hhEv('err:res:' + (eR && eR.message)); } try { if (G.hush) G.hush(); } catch (eH) {} /* sun1-perf: no ROUND / FIGHT! call-out under the result */ go('result'); bx.classList.remove('on');
      rb = document.createElement('div'); rb.className = 'hhres'; rb.style.cssText = 'left:' + (ox + 40 * s) + 'px;width:' + (310 * s) + 'px;top:' + (oy + (SY + SH - 86) * s) + 'px';
      /* B left, A right, like the buttons below */
      var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'hhb'; b1.innerHTML = (o.again ? '' : '<i>A</i>') + '<i>B</i>Done'; b1.addEventListener('click', function (e) { e.stopPropagation(); resPick(false); }); rb.appendChild(b1);
      if (o.again) { var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'pri hha'; /* not .hot: a global .hot{\u2026!important} paints it orange */ b2.innerHTML = '<i>A</i>Again'; b2.addEventListener('click', function (e) { e.stopPropagation(); resPick(true); }); rb.appendChild(b2); }
      el.appendChild(rb); hhEv('end:' + (o.ch || 'cpu') + ':' + (won ? 'win' : 'loss')); }
    function finish(again) { var r = res; if (again && o.again && !done) { HH_WARM = { t: performance.now(), hid: hid, prev: prev, plate: plate }; kill(false, true);
        setTimeout(function () { if (HH_WARM && HH_WARM.hid === hid) hhWarmDrop(); }, 0); } else kill(false);
      if (o.onEnd) o.onEnd(r ? r.won : false, false, again); }
    function kill(quit, warmOut) { if (done) return; var played = fought && !res; done = true; cancelAnimationFrame(raf); if (panel) { panel.remove(); panel = null; }
      try { if (G.dispose) G.dispose(); } catch (eD) {} if (!warmOut) plate.width = plate.height = 0; scr.width = scr.height = 0; cv.width = cv.height = 0; if (lastFr) lastFr.width = lastFr.height = 0; if (el.parentNode) el.parentNode.removeChild(el); HHP = null;
      if (warmOut) { hhEv('close:warm'); return; }
      hhUnfreeze(hid); hid = null; hhSpeaker(false); try { if (root.FFF_MENU_OPEN && root.FFF_FREEZE) root.FFF_FREEZE(true); } catch (eMF) {} /* the Menu is still open: hold the game again */
      W.paused = prev.paused; W.dlg = prev.dlg; if (W.ryo) W.ryo.v = 0; W.path = []; try { if (A.fgMusOff) A.fgMusOff(); } catch (eF) {} try { wMus(); } catch (eM) {} try { yenSync(); } catch (eY) {} hhEv('close:' + (quit ? 'quit' : 'done'));
      if (quit && o.onEnd) o.onEnd(false, true, false, played); }
    HHP = { key: key, kill: kill, st: function () { return st; }, G: G, cfg: cfg, go: go, end: end, res: function () { return res; },
      shut: shutOff, sys: sysPress, btn: fightBtn, panel: function () { return pkind; }, warm: !!warm, desk: desk,
      power: function () { return { led: led, knob: knob, offT: offT, pinged: pinged, lower: el.classList.contains('lower'), logo: logo, spk: !!HH_SPK }; } };
    hhEv('open:' + (o.ch || 'cpu') + ':' + me + ':' + o.foe); if (warm) { G.start(); go('intro'); try { if (A.fgMus) A.fgMus(me); } catch (eW) {} } raf = requestAnimationFrame(tick); return true; }
  /* an Again hand-off nobody picked up: give the world back */
  function hhWarmDrop() { var w = HH_WARM; HH_WARM = null; if (!w) return; hhUnfreeze(w.hid); hhSpeaker(false); try { if (root.FFF_MENU_OPEN && root.FFF_FREEZE) root.FFF_FREEZE(true); } catch (eMF) {} try { w.plate.width = w.plate.height = 0; } catch (e) {} W.paused = w.prev.paused; W.dlg = w.prev.dlg; try { var A = HHA(); if (A && A.fgMusOff) A.fgMusOff(); } catch (e2) {} try { wMus(); } catch (e3) {} hhEv('warm:drop'); }

  /* ======================= challengers in the world ======================= */
  function hhSpawnable(id) { var C = HH_CH[id], h = hhS(); if (id === 'sota' && ((typeof sotaGone === 'function' && sotaGone()) || (typeof sotaPianoPending === 'function' && sotaPianoPending()))) return false; /* sun3-sota: Ban, at the shrine */ if (C.ch === 2) { if (!h.own) return false; try { return !!C.cond(); } catch (e) { return false; } }
    if (!beaten(C.mb)) return false;
    if (typeof libLostId === 'function' && libLostId(C.npc)) return false; /* t3446u: a Lost Rin / Yuto is one match fewer */
    return true; /* v6568-staffroom: they live in their rooms once their base is clear and just talk until Sota's quest is done */ }
  /* v6568-hhicon (Erik t739u / t740u / t742u): one shared rule for every NPC who gives the quest to obtain the handheld. */
  var HH_GIVE = [
    { id: 'sota', qid: 'hh_q', name: 'Arai Sota', quest: 'A Game in the Staff Room',
      open: function (h) { try { return !!(typeof beaten === 'function' && beaten('mb_lib') && !h.taught && (!h.tip || h.own)); } catch (e) { return false; } } /* v6568-staffroom: gold ! before the quest, gold ? once the handheld comes back */ }
  ];
  function hhGive(id) { for (var i = 0; i < HH_GIVE.length; i++) if (HH_GIVE[i].id === id) return HH_GIVE[i]; return null; }
  /* kbhome (Ernest t4238u): one Yuto. At risk (Library cleared, Storehouse live, not yet saved): the Coach's Office (E4, as v6.5.87).
   * Rescued (E4 won, or Bando down): his v6.5.86 spots: the Nurse's Hallway pacing spot while the Bando quest is open, the Training Room once it is turned in.
   * Picked once per room visit so he never pops out of the room you are standing in. */
  var YUTO_SPOT = { coach: { id: 'sf_coach', room: 'coach', at: [300, 430], fa: Math.PI, where: 'Storehouse \u00b7 Coach\u2019s Office' },
    hall: { id: 'hall', room: 'hall', at: [1320, 440], fa: Math.PI / 2, where: 'Nurse\u2019s Hallway' },
    train: { id: 'train', room: 'train', at: [130, 560], fa: 0, where: 'Nurse\u2019s Hallway \u00b7 Training Room' } };
  function yutoSaved() { try { if (beaten('mb_field')) return true; var h = typeof raceH === 'function' ? raceH() : null; return !!(h && h.roll && h.roll.yuto === 'saved'); } catch (e) { return false; } }
  function yutoSpotKey() { if (!yutoSaved()) return 'coach'; var st = 0; try { st = sqState('sq_yuto').st | 0; } catch (e) {} return beaten('mb_field') && st === 9 ? 'train' : 'hall'; }
  function yutoPlace(C, I) { if (!C) return; var rk = I ? I.id : ''; if (C._rk === rk && C._k) return; var k = yutoSpotKey(), P = YUTO_SPOT[k];
    C._rk = rk; C._k = k; C.id = P.id; C.room = P.room; C.at = P.at.slice(); C.fa = P.fa; C.where = P.where; C.spot = k; }
  root.FFF_YUTO = { key: yutoSpotKey, SPOT: YUTO_SPOT };
  function yutoQuestMark() { try { return !!(typeof sqMarkKind === 'function' && sqMarkKind('yuto')); } catch (e) { return false; } }
  function yutoQuestOpen() { try { var s = sqState('sq_yuto').st | 0; return s >= 1 && s <= 3; } catch (e) { return false; } }
  function hhGiveOpen(id) { var G = hhGive(id); if (!G) return false; try { return !!G.open(hhS()); } catch (e) { return false; } }
  var HH_TURN = 0;
  function hhPaintMarks() { (W.hhS || []).forEach(function (q) { if (!q || !q.s || !q.s.el) return;
    if (q.id === 'yuto') { var yk = ''; try { yk = typeof sqMarkKind === 'function' ? sqMarkKind('yuto') : ''; } catch (eY) {} var ym = q.s.el.querySelector('.qmark.sqw'); if (!yk) { if (ym) ym.remove(); } else { if (!ym) { ym = document.createElement('i'); ym.className = 'qmark sqw'; q.s.el.appendChild(ym); } ym.textContent = yk; ym.style.color = '#fff'; } return; } /* kbspread: his side-quest ! / ? follows him to the Coach's Office */
    var open = hhGiveOpen(q.id), m = q.s.el.querySelector('.qmark.hhq');
    if (HH_TURN && !W.dlg && !W.kbStg) HH_TURN = 0; /* a scene cut short gives the ? back */
    if (!open && q.id === 'sota' && !HH_TURN && typeof sotaNewsDue === 'function' && sotaNewsDue()) { if (!m) { m = document.createElement('i'); m.className = 'qmark hhq'; m.setAttribute('aria-hidden', 'true'); q.s.el.appendChild(m); } m.textContent = '!'; return; } /* GGD-365: Sota has news / a briefing */
    if (!open || (HH_TURN && q.id === 'sota')) { if (m) m.remove(); return; } /* hhbroke: no ? over Sota while his turn-in plays; after it the quest is closed so it never returns */
    if (!m) { m = document.createElement('i'); m.className = 'qmark hhq'; m.setAttribute('aria-hidden', 'true'); q.s.el.appendChild(m); }
    m.textContent = hhS().own ? '?' : '!'; }); }
  function hhMarked(id) { var h = hhS(); if (!h.own || !h.taught) return false; /* v6568-staffroom t919u: no gold rings until Sota teaches the game */ /* v6568-hhicon (and v6567-hh pt666u): gold ring stays after the first win and when broke */ if (hhGiveOpen(id)) return false; if (id === 'glitch') return hhFive() >= 5; return true; }
  function hhClearOther(I) {
    /* drop challenger sprites/records that do not belong in this room so a leftover Talk tag or figure cannot follow you */
    W.hhS = (W.hhS || []).filter(function (q) {
      var here = I && HH_CH[q.id] && HH_CH[q.id].id === I.id && q.s && q.s.el && q.s.el.parentNode;
      if (!here && q.s) { q.s.gone = 1; try { if (q.s.el && q.s.el.parentNode) q.s.el.remove(); } catch (e) {} }
      return !!here;
    });
    try {
      var host = (typeof layer !== 'undefined' && layer) || document.getElementById('wisp');
      if (host) [].forEach.call(host.querySelectorAll('.hhstu'), function (e) {
        var id = e.dataset.hh, C = id && HH_CH[id];
        if (!I || !C || C.id !== I.id) e.remove();
      });
    } catch (e) {}
    try {
      var prefix = I && I.id ? I.id + ':hh:' : null;
      W.tagL = (W.tagL || []).filter(function (t) {
        return !t || !t.key || t.key.indexOf(':hh:') < 0 || (prefix && t.key.indexOf(prefix) === 0);
      });
    } catch (e) {}
  }
  var HH_ROOMS = { hstaff: 1, c1a: 1, c1b: 1, cmus: 1, train: 1, hall: 1 }; /* sun3-sota: Sota's hallway spots */ /* v6568-staffroom: non-dungeon rooms that hold challengers */
  function hhSpawn() { var I = W.inside; if (typeof sotaPlace === 'function') sotaPlace(HH_CH.sota, hhS()); yutoPlace(HH_CH.yuto, I); hhClearOther(I); if (!I) return; var D = INT[I.id]; if (!D || !(D.dg || HH_ROOMS[I.id])) return;
    if (W.cut || W.intBul) return;
    HH_ORDER.concat(HH_ORDER2).forEach(function (id) { var C = HH_CH[id]; if (C.id !== I.id || !hhSpawnable(id)) return; if (W.hhS.some(function (q) { return q.id === id; })) return;
      var at, talk, R = null, s;
      if (C.ch === 2) { s = hhC2Sprite(id); if (!s) return; W.hhS.push({ id: id, s: s, talk: C.talk.slice(), th: C.th }); hhEv('spawn:' + id); return; }
      if (C.lib) { R = LIBG[C.room]; var q = LSHP[C.lib]; at = lw(R, q.at); talk = lw(R, q.talk); } else { at = C.at.slice(); talk = C.tk ? C.tk.slice() : [C.at[0], C.at[1] + 44]; }
      if (C.seat) { s = intSprite(C.art, SPH, 'ldaze'); s.el.classList.add('hhstu'); s.x = at[0]; s.y = at[1]; place(s, 0); celLoop(s, C.seat[0], C.seat[1], { ms: 420 }); }
      else { s = stuSprite0(C.npc, 1); if (!s) return; s.el.classList.add('hhstu'); s.x = at[0]; s.y = at[1]; place(s, 0); waddle(s, 0, C.fa || 0); if (C.pace && typeof stuPace === 'function') stuPace(s, C.pace); }
      s.el.dataset.hh = id; if (id === 'glitch') { s.el.classList.add('hhglitch'); talk = [at[0] + 56, at[1] + 20]; }
      W.hhS.push({ id: id, s: s, talk: talk, th: C.seat ? 84 : 96 }); hhEv('spawn:' + id); }); try { hhPaintMarks(); } catch (eP) {} try { hhBrokeSync(); } catch (eB) {} }
  function hhTags() { var I = W.inside; if (!I || !W.hhS || !W.hhS.length) return []; return W.hhS.filter(function (q) { return !(q.id === 'sota' && typeof sotaPianoPending === 'function' && sotaPianoPending()) && q.s.el && q.s.el.parentNode && HH_CH[q.id].id === I.id; }).map(function (q) { var open = hhGiveOpen(q.id) || (q.id === 'yuto' && yutoQuestMark()), mk = !open && hhMarked(q.id); /* kbhome: Yuto's ! / ? reads like the v6.5.86 hall quest giver (no talk bubble over it) */
      return { key: I.id + ':hh:' + q.id, lab: 'Talk', x: q.s.x, y: q.s.y - q.th, below: false, ax: q.talk[0], ay: q.talk[1], R: HH_CH[q.id].ch === 2 ? 84 : 78 /* v6568-hhch2: live town-NPC size */, vm: false, cls: mk ? (hhBroke(q.id) ? ' vs hhbk' : ' vs') : (open ? ' hhq' : ''), hhIcon: mk, hhBk: mk && hhBroke(q.id), hhQuest: open, fn: function () { hhTalk(q.id, q); } }; }); }
  /* hhbroke (Erik t4155u / t4156u): the broke idle. tools/hhbroke/make_broke.py bakes a small slump (head and shoulders sag, head tips forward) into each player's CURRENT idle sheet
   * (same 4x4 cel layout, feet fixed) as world/hhb_<sheet>_idle.webp; Rin's seat sheet gets the same (hhb_pony_sit). It swaps in through celIdleOf / celLoop only when a player is
   * out of yen, on spawn and when the money changes (hhSettle -> tagsRebuild). No timers, no new loop (the normal 4-frame idle loop just plays a different sheet). */
  var HHB_V = 'hhb1';
  function hhBkSig() { var a = W.hhS || [], o = ':b'; for (var i = 0; i < a.length; i++) o += a[i] && hhBroke(a[i].id) ? 1 : 0; return o; }
  function hhBkReg(id) { var C = HH_CH[id], k = C.npc + '_idleb'; if (IMG[k]) return k; IMG[k] = 'world/hhb_' + (C.pre || C.npc) + '_idle.webp?v=' + HHB_V; SHC[k] = 4; return k; }
  function hhBkSeat(C) { var k = 'hhb_' + String(C.seat[0]).replace(/^lshp_/, ''); if (!IMG[k]) { IMG[k] = 'world/' + k + '.webp?v=' + HHB_V; SHC[k] = 4; } return k; }
  var hhCI0 = celIdleOf; celIdleOf = function (s) { if (s && s.hhB) { var id = String(s.src || '').replace(/_map$/, '').replace(/_cw$/, ''); if (IMG[id + '_idleb']) return id + '_idleb'; } return hhCI0.apply(this, arguments); };
  function hhBrokeSync() { (W.hhS || []).forEach(function (q) { if (!q || !q.s || !q.s.el) return; var want = hhBroke(q.id) ? 1 : 0, s = q.s;
    if ((s.hhB | 0) === want && s.hhBd) return; if (!s.hhBd && !want) { s.hhBd = 1; s.hhB = 0; return; } var C = HH_CH[q.id]; s.hhBd = 1; s.hhB = want; s.el.classList.toggle('hhbroke', !!want); if (C.sitSheet) return; /* GGD-348 v3: a seated sheet sprite keeps its sit loop */
    try { if (want && !C.seat) hhBkReg(q.id);
      if (C.seat) { if (s.loop) celLoop(s, want ? hhBkSeat(C) : C.seat[0], C.seat[1], { ms: 420 }); }
      else { var d = W.ryo ? Math.atan2(W.ryo.y - s.y, W.ryo.x - s.x) : (C.fa || 0); if (s.loop) celLoopOff(s); waddle(s, 0, C.sit ? (C.fa || 0) : d); } } catch (e) { hhEv('err:broke:' + q.id + ':' + (e && e.message)); }
    hhEv('broke:' + q.id + ':' + want); }); }
  function hhSig() { var h = SAVE.hh, n = (W.hhS || []).length; return ':hh' + (h && h.own ? 1 : 0) + (h && h.tip ? 1 : 0) + (h && h.taught ? 't' : '') + Object.keys((h && h.beat) || {}).join('') + n + (W.cut || W.intBul ? 'c' : '') + hhBkSig() + (typeof sotaNewsSig === 'function' ? sotaNewsSig() : ''); }
  function hhFace(q) { if (!q || !q.s || HH_CH[q.id].seat || HH_CH[q.id].sit || HH_CH[q.id].sitSheet) return; try { waddle(q.s, 0, Math.atan2(W.ryo.y - q.s.y, W.ryo.x - q.s.x)); } catch (e) {} }
  function hhTalk(id, q) { if (id === 'sota' && typeof sotaSpotKey === 'function' && !sotaGone() && !sotaSpotKey(hhS())) return; try { hhGfindStash('talk'); } catch (eT) {} var h = hhS(), C = HH_CH[id]; hhEv('talk:' + id); hhFace(q);
    if (id === 'yuto' && yutoQuestOpen()) { var fq = { pause: 0, el: q && q.s && q.s.el }; try { if (sqTalk('yuto', fq)) { if (typeof sqPaintMarks === 'function') sqPaintMarks(); hhPaintMarks(); return; } } catch (eQ) {} } /* kbspread: his side quest travels with him */ if (!h.met) h.met = {}; if (!h.met[id]) { h.met[id] = 1; save(); } /* v6568-challengers: met = talked to (Codex Challengers tab unlocks the entry) */
    if (id === 'sota' && !h.taught) { if (typeof sotaGiftPre === 'function' && sotaGiftPre(function () { hhSota(q); })) return; hhSota(q); return; } /* sodagift a0 */
    if (id === 'sota' && typeof sotaTalk === 'function' && sotaTalk(function () { hhAsk(id); })) return; /* sun3-sota: the Ramune, the hallway spots */
    if (!C.ch && !h.taught) { hhChatOnly(id); return; } /* t919u: talk normally only until the quest is done */
    if (C.ch === 2 && C.pre1 && !h.c2['p1:' + id]) { h.c2['p1:' + id] = 1; save(); W.dlg = true; scene(null, C.pre1.map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }), function () { W.dlg = false; hhAsk(id); }); return; }
    if (!C.ch && HH_CHAT[id] && !(id === 'glitch' && hhFive() < 5)) { var cl = hhPick('chat1:' + id, hhChatL(id)); W.dlg = true; scene(null, [[cl[0], cl[1], { mood: 'neutral' }]], function () { W.dlg = false; hhAsk(id); }); return; }
    if (id === 'glitch' && hhFive() < 5) { W.dlg = true; scene(null, [['glitch', (typeof libFiveLost === 'function' && libFiveLost()) ? 'A name\u2019s missing from your list. No code from me.' : 'Five names first. Then we\u2019ll talk.', { mood: 'neutral' }]], function () { W.dlg = false; }); return; }
    hhAsk(id); }
  function hhChatL(id) { if (id === 'yuto' && HH_CH.yuto.spot && YUTO_CHAT[HH_CH.yuto.spot]) return YUTO_CHAT[HH_CH.yuto.spot]; return HH_CHAT[id]; }
  var YUTO_CHAT = { hall: [['yuto', 'Walking helps. If I stop, I hear the gym.']], coach: [['yuto', 'I only came in for water. The track\u2019s too loud tonight.']] }; /* kbhome: hall = his v6.5.86 hallway line; Training Room keeps HH_CHAT */
  function hhChatOnly(id) { var L = hhChatL(id) || [[HH_CH[id].npc, 'Hey.']], cl = hhPick('chat0:' + id, L); W.dlg = true; scene(null, [[cl[0], cl[1], { mood: 'neutral' }]], function () { W.dlg = false; }); hhEv('chat0:' + id); }
  /* ---------- v6568-staffroom (GGD-107): Arai Sota, the On-Call Room (FF8-style talk menu) ---------- */
  var SOTA_L = {
    open: [['s_boy', 'You came back. The nurse said stay where she can see me.', { mood: 'neutral' }],
      ['s_boy', 'Gossip, or a match?', { mood: 'happy' }]],
    again: [['s_boy', 'Back already? Gossip, or the game?', { mood: 'neutral' }]],
    gossip: [[['s_boy', 'The nurse circled her own name on the duty roster. Twice. Nobody else showed.', { mood: 'neutral' }], ['s_boy', 'The teachers all left after last bell. The tea\u2019s still warm, though. Weird, right?', { mood: 'neutral' }]],
      [['s_boy', 'Mio counts the hums. Seven a minute. I timed it too.', { mood: 'neutral' }], ['s_boy', 'She\u2019s right. Which is worse.', { mood: 'neutral' }]],
      [['s_boy', 'The nurse keeps counting the cots. I count with her. It helps.', { mood: 'neutral' }]]],
    game: [['s_boy', 'The teachers took my Kitsune BOY. It\u2019s in the confiscation box in the Staff Room building.', { mood: 'neutral' }]],
    remind: [['s_boy', 'Staff Room building, on Staff Walk. You\u2019ve got the key.', { mood: 'neutral' }]],
    back: [['s_boy', 'Rematch? Loser buys the soda.', { mood: 'happy' }]] };
  /* KBS_BEGIN sun3-kboyscript (Ernest t3388u / t3391u / t3392u): ONE combined Kitsune BOY quest + banter script.
   * Source of truth: /workspace/sun3/kboy/KBOY_SCRIPT_REWRITE.md. Spliced into the HH block by tools/kboy/kboy_script_edits.py (never hand-edit index.html).
   * Replaces: SOTA_L.game / remind / back (first time), COND_L.accept / pick / teach, the Sota walk-up and first-win banter, and the
   * named + first-win banter of Rin / Kaito / Haru / Yuto. Everything else (walk / rematch / loss / super / low / glitch / COND_L.up) is untouched. */
  var KB_N = { mood: 'neutral' }, KB_A = { mood: 'angry' }, KB_H = { mood: 'happy' };
  function kbP(o) { return o[hhPath()] || o.balanced; }
  function kbDim(t) { return ['', '<p class="dim">' + t + '</p>']; }
  function kbRsN() { var h = hhS(), r = h.rs || {}; return ['ent', 'staff', 'prin', 'print'].filter(function (k) { return r[k]; }).length; }
  /* Scene 1: "Tell me about the game" (steps 1-2) */
  function kbGive() {
    return [
      ["s_boy", "My brother’s Kitsune BOY. The Shōnen Showdown edition.", KB_N],
      ["s_boy", "The teachers took it. It’s in the Staff Room confiscation box.", KB_N],
      ["s_boy", "Could you get it back? Please?", KB_N],
      ["ryo", "People are getting dragged into that gym. I’m not making a toy run.", KB_N],
      ["s_boy", "He made me promise to keep it safe. I tried to go in. Twice. My legs wouldn’t.", KB_N],
      ["aoi", kbP({ fierce: "Kazan. It’s on the way. In and out. Five minutes.", strategic: "Kazan. It’s on our route. Five minutes.", balanced: "Kazan. It’s on the way. Five minutes." }), KB_N],
      ["ryo", kbP({ fierce: "…Fine. Fast. We don’t stay.", strategic: "…Fine. Five minutes. Then we go.", balanced: "…Fine. Fast." }), KB_N],
      ["s_boy", "Janitor’s key. I borrowed it. And bring yourselves back too. Okay?", KB_H]]; }
  function kbRemind() { return [["s_boy", "Staff Walk, the Staff Room building. You’ve got the key.", {"mood": "neutral"}]]; }
  /* Scene 1c: handheld in the bag, rooms not all searched */
  function kbEarly() { return [['s_boy', 'You got it? Did you check every room? Anyone in there?', KB_N], ['ryo', 'Not all of them yet.', KB_N], ['s_boy', '\u2026Okay. Okay. Go ahead.', KB_N]]; }
  /* Scene 2: the pickup (step 3) */
  function kbPickup() {
    var L = [
      kbDim("Under the reams of A4, in a shoebox marked 没収: a cream handheld, scuffed, taped at the corners."),
      kbDim("KITSUNE BOY, Shōnen Showdown Edition. The cartridge still in it."),
      ["ryo", "Here. Sota’s game.", KB_N],
      kbDim("Under it, a second shoebox. Another cream handheld, clean, no tape. A confiscation slip stapled to the lid: LAST SPRING."),
      ["ryo", "…Two?", KB_N],
      ["aoi", "Last spring. Nobody ever came back for that one.", KB_N],
      kbDim("Ryo’s thumb catches the power switch. Four notes. His knuckles glow orange, and for once, it doesn’t flare."),
      ["aoi", "…Kazan. Did you feel that?", KB_N],
      ["ryo", "It’s a game.", KB_N],
      ["aoi", "It didn’t flare. Arai-kun said a real fighter holds it.", KB_N],
      ["aoi", kbP({ fierce: "Bring both. Let’s ask him now.", strategic: "Bring both. Ask him what it means.", balanced: "Bring both. Ask him." }), KB_N]];
    if (kbRsN() < 4) L = L.concat([
      ["aoi", "We still need to search every room, Kazan.", KB_N],
      ["ryo", "Fast.", KB_N]]);
    return L; }
  /* Scene 3: the "he lied" cutscene lines (step 4); staged by sr.js (kbCine) */
  function kbCine() {
    var T = {
      fierce: [["aoi", "That’s every room, Kazan. Nobody in any of them."], ["ryo", "…Not a sound in here."], ["aoi", "Arai-kun couldn’t make himself come in here. Let’s get these back to him."]],
      strategic: [["aoi", "Four rooms. Nobody locked in, nobody hurt. Only the ones who came at us."], ["ryo", "…Not a sound in here."], ["aoi", "Arai-kun couldn’t make himself come in here. Let’s get these back to him."]],
      balanced: [["aoi", "Every room. Nobody here but the ones who came after us."], ["ryo", "…Not a sound in here."], ["aoi", "Arai-kun couldn’t make himself come in here. Let’s get these back to him."]] };
    return kbP(T).map(function (x) { return [x[0], x[1], KB_N]; }); }
  /* Scene 4: the turn-in (step 5), first time only; hhSota appends "Go on, pick who you're bringing." */
  function kbTurnIn() {
    return [
      ["s_boy", "You’re back. Both of you. …Good.", KB_N],
      ["ryo", "Nobody in there. Not in one room.", KB_N],
      ["s_boy", "And the box?", KB_N],
      ["ryo", "Two handhelds. The taped one’s yours.", KB_N],
      ["s_boy", "The tape’s mine. I dropped it my first week. He didn’t even yell.", KB_N],
      ["s_boy", "My brother taught me on this. Every night, till he got sick.", KB_N],
      ["s_boy", "Sundays I visit. I tell him I’m winning.", KB_N],
      ["s_boy", "…I wasn’t. Not till now.", KB_N],
      ["aoi", kbP({ fierce: "Arai-kun… you didn’t have to carry that alone.", strategic: "Oh, Arai-kun. That was a lot to carry.", balanced: "Oh, Arai-kun." }), KB_N],
      ["ryo", kbP({ fierce: "Sunday, you tell him straight. You got it back.", strategic: "On Sunday, you tell him you got it back.", balanced: "Sunday, you tell him you got it back." }), KB_N],
      ["s_boy", "I’ll tell him someone brave got it back.", KB_N],
      ["s_boy", "Keep the other one, Ryo. You’ve earned it. Now we can link up.", KB_N],
      ["ryo", "When I switched it on, my hands went orange.", KB_N],
      ["s_boy", "Did it flare?", KB_N],
      ["ryo", "…No. For a second, it held.", KB_N],
      ["aoi", "It held. I’ve never seen it hold.", KB_N],
      ["s_boy", "My brother says Shōnen Showdown reads the player, not the buttons.", KB_N],
      ["s_boy", "Win, and that fire learns to hold. Like a meter you don’t waste.", KB_N],
      ["s_boy", "I’ll be watching every match.", KB_N],
      ["s_boy", "Okay. Shake it awake, B and A on the title. Pick a fighter.", KB_N],
      ["s_boy", "My brother taught me this. Left side moves, A hits, B guards.", KB_N],
      ["s_boy", "My brother says guard eats the hit, then you punish. Fill the meter and your SUPER goes off.", KB_N],
      ["s_boy", "He says that’s the whole game. The rest is reading people.", KB_N],
      ["s_boy", "Anyone who plays has a gold ring on their chat bubble now. Beat them. I’ll tell you what I see.", KB_N],
      ["s_boy", "But first, me. And don’t think I’m going easy on you.", KB_N],
      ["ryo", "Wouldn’t expect you to.", KB_N],
      ["s_boy", "Loser buys my soda.", KB_N]]; }
  /* Scene 5: after the FIRST Sota match, win or lose (step 6). hhAfter adds the "step away" narration line first. */
  function kbTeach() {
    return kbP({
      fierce: [["s_boy", "I saw the glow, Ryo. It showed up while you were playing."], ["s_boy", "Play it whenever you can."], ["ryo", "Gouki’s got kids in the bleachers."], ["s_boy", "Then use it. You’ll hit harder if you practice. I saw that much."], ["ryo", "…Between fights."]],
      strategic: [["s_boy", "I saw it, Ryo. The glow lasted longer than a pulse."], ["s_boy", "Play it in the gaps."], ["ryo", "Five minutes. Not one more."], ["s_boy", "Five minutes is enough to see what changes."], ["ryo", "When there’s a gap."]],
      balanced: [["s_boy", "I saw the glow, Ryo."], ["s_boy", "When you can, play it."], ["ryo", "{quiet}It’s your brother’s game.{/quiet}"], ["s_boy", "I know. That’s why it matters."], ["ryo", "…When there’s a gap."]] }); }
  /* Scene 6 (step 7): new Ch1 opponents, first meeting. walk = before the match, first = after the first win (quarter-star win: Aoi never says "quarter star", t3392u) */
  var KB_GROW = {
    fierce: {
      rin: { walk: [['aoi', 'She waits for you to commit. Don\u2019t.'], ['ryo', 'I make her commit first.']], first: [['aoi', 'You held your swing until she committed. You\u2019re getting sharper, Kazan. Keep training.'], ['ryo', 'Next time I hold sooner.']] },
      kaito: { walk: [['aoi', 'He chains fast. Find the gap between hits.'], ['ryo', 'I\u2019ll find it.']], first: [['aoi', 'You found the gap in his chain. That\u2019s sharper. Keep training.'], ['ryo', 'It was there. I took it.']] },
      haru: { walk: [['aoi', 'Heavy and slow. Don\u2019t trade blows with him.'], ['ryo', 'I hit before he swings.']], first: [['aoi', 'You didn\u2019t trade with him. You\u2019re getting sharper, Kazan.'], ['ryo', 'I hit first. Every time.']] },
      yuto: { walk: [['aoi', 'Same fighter as you. Whoever\u2019s cleaner wins.'], ['ryo', 'Then it\u2019s me.']], first: [['aoi', 'Cleaner than him, on his own fighter. Keep training.'], ['ryo', 'Cleaner next time too.']] } },
    strategic: {
      rin: { walk: [['aoi', 'She counters late. Count two after her guard drops.'], ['ryo', 'Two. Got it.']], first: [['aoi', 'You counted two and punished once. That\u2019s your timing improving. Keep training.'], ['ryo', 'Two works.']] },
      kaito: { walk: [['aoi', 'Three-hit strings. Block the first, punish the third.'], ['ryo', 'Block, then punish.']], first: [['aoi', 'You blocked the first and punished the third. Your reads are improving.'], ['ryo', 'The count held.']] },
      haru: { walk: [['aoi', 'Every swing leaves him open for a full second.'], ['ryo', 'I\u2019ll take that second.']], first: [['aoi', 'You took the second after every swing. Your patience is improving.'], ['ryo', 'It was always there.']] },
      yuto: { walk: [['aoi', 'Mirror match. Watch his spacing, not his hands.'], ['ryo', 'Spacing. Understood.']], first: [['aoi', 'You won on spacing. That\u2019s improving, and it\u2019s what we\u2019re training.'], ['ryo', 'Spacing. Noted.']] } },
    balanced: {
      rin: { walk: [['aoi', 'Let her make the first move. See what she does.'], ['ryo', 'I\u2019ll let her lead, then answer.']], first: [['aoi', 'You let her lead and didn\u2019t rush your answer. You\u2019re growing, Kazan. Keep training.'], ['ryo', 'Slowly.']] },
      kaito: { walk: [['aoi', 'He rushes when he\u2019s nervous. Stay steady and he\u2019ll tire.'], ['ryo', 'Steady. Understood.']], first: [['aoi', 'You stayed steady while he rushed. You\u2019re getting better at that.'], ['ryo', 'It helped.']] },
      haru: { walk: [['aoi', 'Slow, but strong. Take your time and don\u2019t force it.'], ['ryo', 'I won\u2019t force it.']], first: [['aoi', 'You didn\u2019t force it, and it still landed. You\u2019re improving.'], ['ryo', 'I waited for it.']] },
      yuto: { walk: [['aoi', 'Same fighter. Just play your own game, not his.'], ['ryo', 'My own.']], first: [['aoi', 'You played your own game, and it was better. You\u2019re improving, Kazan.'], ['ryo', 'It was.']] } } };
  /* full-star completion (the win whose quarter makes a whole star): Aoi marks a real step */
  var KB_FULL = { fierce: [['aoi', 'That\u2019s a full step. Your fire\u2019s more refined.'], ['ryo', 'I felt it.']],
    strategic: [['aoi', 'That\u2019s a full step. The rhythm\u2019s more refined, and it holds.'], ['ryo', 'Then it\u2019s working.']],
    balanced: [['aoi', 'That\u2019s a full step, Kazan. Your fire\u2019s more refined. I can see it.'], ['ryo', 'I can feel it.']] };
  /* hhWalkUp prelude: undefined = carry on with the old banter, null = no walk-up, an array = play it */
  function kbWalk(id, p, h) {
    if (id === 'sota') { ['fierce', 'strategic', 'balanced'].forEach(function (k) { h.named[k + ':sota'] = 1; }); if (h.kbs) return undefined; h.kbs = 1; return h.beat && h.beat.sota ? undefined : null; } /* the turn-in already did Ryo/Aoi's side; the old named.sota (\u201cHe thinks he lent you a game\u201d) never plays */
    var G = KB_GROW[p] && KB_GROW[p][id], nk = p + ':' + id;
    if (G && !h.named[nk]) { h.named[nk] = 1; return h.beat[id] ? undefined : G.walk; } /* a student beaten before this slot was used never gets the old named banter either */
    return undefined; }
  /* hhAfterLines prelude */
  function kbAfter(id, won, first, p, h) {
    if (id === 'sota') { if (won && first) return null; if (!won && !h.ci) return null; return undefined; } /* the first match is covered by kbTeach (hhAfter, once) */
    var G = KB_GROW[p] && KB_GROW[p][id];
    if (G && won && first) return h.starUp && h.starUp === h.sel ? KB_FULL[p] : G.first;
    return undefined; }
  var KBS_API = { give: kbGive, remind: kbRemind, early: kbEarly, pickup: kbPickup, cine: kbCine, turnIn: kbTurnIn, teach: kbTeach, GROW: KB_GROW, FULL: KB_FULL, walk: kbWalk, after: kbAfter, rsN: kbRsN };
  /* KBS_END */
  /* ---------- sun3-kboy (Ernest t3327u): the very first Sota match opens the Kitsune BOY fighter select ---------- */
  function hhSelClose() { var e = document.getElementById('hhsel'); if (e) { if (e._k) root.removeEventListener('keydown', e._k, true); e.remove(); } }
  function hhSelect(done) { var h = hhS(), old = document.getElementById('hhsel'); if (old) hhSelClose(); W.dlg = true;
    if (!h.unl[h.sel]) { var f0 = HH_FORDER.filter(function (f) { return h.unl[f]; })[0]; if (f0) h.sel = f0; }
    var e = document.createElement('div'); e.id = 'hhsel'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Pick your fighter');
    function paint() { e.innerHTML = '<div class="hs-p"><div class="hs-hd"><b>KITSUNE BOY</b><span>Pick your fighter</span></div><p class="hs-s">\u201cGo on, pick who you\u2019re bringing. I\u2019ll wait.\u201d <i>\u2014 Sota</i></p>' + hhFighterGrid(h)
      + '<button type="button" class="hs-go" data-hs="go"><span class="pl">\u25b6</span>Play as ' + HH_FIG[h.sel] + '</button><button type="button" class="hs-bk" data-hs="back">Back</button></div>'; }
    function back() { hhSelClose(); hhEv('select:back'); scene(null, [['s_boy', 'Hey, you promised me a quick match. Pick someone, and I\u2019ll show you the rest.', { mood: 'neutral' }]], function () { hhSelect(done); }); }
    function go() { hhSelClose(); save(); hhEv('select:go:' + h.sel); done(h.sel); }
    e.addEventListener('click', function (ev0) { var t = ev0.target.closest('[data-hs],[data-hh=sel]'); if (!t) return; ev0.stopPropagation();
      if (t.dataset.hs === 'go') { go(); return; } if (t.dataset.hs === 'back') { back(); return; }
      var f = t.dataset.v; if (h.unl[f]) { h.sel = f; save(); paint(); hhEv('select:pick:' + f); } else toast('Beat its owner to unlock it.'); });
    e._k = function (k) { if (k.key === 'Escape') { k.preventDefault(); k.stopPropagation(); back(); } else if (k.key === 'Enter' && document.activeElement && document.activeElement.tagName !== 'BUTTON') { k.preventDefault(); go(); } };
    root.addEventListener('keydown', e._k, true); paint(); document.body.appendChild(e); hhEv('select:open'); return e; }
  function hhSota(q) { var h = hhS(); W.dlg = true; /* kboyscript: the turn-in needs the handheld AND every room searched (h.clr) */
    if (h.own) { if (!h.clr) { scene(null, kbEarly(), function () { W.dlg = false; }); return; } var first = !h.beat.sota; if (first && q && !q.__st) { q.__st = 1; HH_TURN = 1; W.dlg = true; try { hhPaintMarks(); } catch (eM) {} kbSotaStage(q, function () { hhSota(q); }); return; } if (q) q.__st = 0; scene(null, first ? kbTurnIn().concat([['s_boy', 'Go on, pick who you\u2019re bringing. I\u2019ll wait.', { mood: 'happy' }]]) : SOTA_L.back, function () { kbRelease(); HH_TURN = 0; h.taught = 1; if (typeof h.tm0 !== 'number') h.tm0 = fffPlayMs(); save(); hhEv('taught'); try { if (typeof qBanner === 'function') qBanner('QUEST COMPLETE', 'A Game in the Staff Room', 'Gold-ringed chat bubbles are challengers now'); } catch (eB) {} tagsRebuild(); if (first) hhSelect(function () { hhGo('sota'); }); else hhGo('sota'); }); return; } /* sun3-kboy: the first match opens the fighter select */
    scene(null, h.tip ? SOTA_L.again : SOTA_L.open, function () { hhSotaMenu(); }); }
  function hhSotaMenu() { var h = hhS(); W.dlg = true; hhEv('sota:menu');
    dialog('<b>Arai Sota</b><p class="q">' + 'Gossip, or how to get in?' + '</p>', [
      ['Latest gossip', function () { var L = hhPick('sota:gossip', SOTA_L.gossip); W.dlg = true; scene(null, L, function () { hhSotaMenu(); }); }],
      ['About the Staff Room', function () { W.dlg = true; if (h.tip) { scene(null, kbRemind(), function () { hhSotaMenu(); }); /* kboyscript */ return; } scene(null, kbGive(), function () { hhQuestStart(); }); /* kboyscript */ }, 'hot'],
      ['Later', function () { W.dlg = false; hhEv('sota:bye'); }]], 's_boy', { choice: 1, name: 'Arai Sota', mood: 'smile' }); }
  function hhQuestPop() { var h = hhS(), was = !!h.tip; h.tip = 1; h.key = 1; save(); hhEv('tip'); hhEv('key'); AU.play('pickup', { gain: 0.8 }); /* ch1-script #11: the quest pops inside the piano scene */
    if (!was) try { if (typeof qBanner === 'function') qBanner('NEW QUEST', 'A Game in the Staff Room', 'Go to the Staff Room building on Staff Walk'); } catch (eB) {}
    toast('Got: \ud83d\udd11 Staff Room Key'); tagsRebuild(); }
  function hhQuestStart() { var h = hhS(), was = !!h.tip; h.tip = 1; h.key = 1; save(); hhEv('tip'); hhEv('key'); AU.play('pickup', { gain: 0.8 });
    if (!was) try { if (typeof qBanner === 'function') qBanner('NEW QUEST', 'A Game in the Staff Room', 'Go to the Staff Room building on Staff Walk'); } catch (eB) {}
    toast('Got: \ud83d\udd11 Staff Room Key'); W.dlg = false; tagsRebuild(); }
  function hhMoneyStrip(id) { var m = hhMoney(id), x = hhMax(id), d = document.createElement('div'); d.className = 'hhm' + (m ? '' : ' broke'); d.setAttribute('data-hhm', m + '/' + x);
    d.innerHTML = '<span class="n">' + HH_SHORT[id] + '\u2019s money</span><b>\u00a5' + m + '/\u00a5' + x + '</b><u style="width:' + Math.round(100 * m / Math.max(1, x)) + '%"></u>'; return d; }
  function hhDlgPlace(el, nm) { var d = document.getElementById('wdlg'); if (!d) return; var n = d.querySelector('.d3-nm, .d2-nm'); if (n && n.parentNode) n.parentNode.insertBefore(el, n.nextSibling); else { var l = d.querySelector('.d2-list'); if (l && l.parentNode) l.parentNode.insertBefore(el, l); } }
  function hhAsk(id) { var h = hhS(), C = HH_CH[id], first = !h.beat[id], broke = !first && hhMoney(id) < 1, yen = SAVE.items | 0, cap = HH_CAP[id];
    var info = 'Sh\u014dnen Showdown \u00b7 plays ' + HH_FIG[C.f] + ' (CPU ' + hhStarTxt(C.st) + ')' + (C.cheat ? ' + a hidden rule' : '') + ' \u00b7 ' + (first ? 'first win: +\u00bc\u2605 for ' + HH_FIG[h.sel] + '' : broke ? 'just for fun \u00b7 bet locked at \u00a50 \u00b7 ' + HH_SHORT[id] + ' is out of money, no winnings' : yen < 1 ? 'rematch \u00b7 no bet, you have no yen' : 'rematch \u00b7 optional bet up to \u00a5' + cap + ' \u00b7 winnings come out of ' + HH_SHORT[id] + '\u2019s money');
    var q = first ? C.q : broke ? (HH_BROKE[id] || 'I\u2019m broke. Play for fun?') : 'Back for another round?';
    var bt = [['Not now', function () { hhEv('ask:no:' + id); }], [broke ? 'Play for fun' : 'Play', function () { hhGo(id); }, 'hot']];
    if (C.ch === 2) bt.splice(1, 0, ['Talk', function () { hhChat(id); }]); /* v6568-hhch2: banter first, then back to the same question */
    dialog('<b>' + C.n + '</b><p class="q">\u201c' + q + '\u201d</p><p class="dim">' + info + '</p>', bt, C.npc, { versus: 1, mood: id === 'sota' ? (broke ? 'sheepish' : 'happy') : (broke ? 'neutral' : undefined) }); /* W2H-SOTAFACES: friendly offer, not the versus-angry bust */
    if (!first) try { hhDlgPlace(hhMoneyStrip(id)); } catch (eM) {}
    hhEv('ask:' + id + (broke ? ':broke' : '')); }
  /* the bet itself is a spoken exchange between Ryo and the student: it uses the overworld dialogue UI (name plate, portrait, line, buttons), not the handheld LCD */
  /* GGD-318: n <= 5 keeps the old 1..n row (Ch1 students, low cash). Above 5 (the Ch2 adults' 7/10 caps) it is four stepped picks that always end on n:
     n 6-8 -> 2/4/5/n (n=7: 2/4/5/7), n 9+ -> 2/5/7/n (n=10: 2/5/7/10). */
  function hhBetPicks(n) { n = n | 0; var a = [], i; if (n <= 5) { for (i = 1; i <= n; i++) a.push(i); return a; } return (n <= 8 ? [2, 4, 5, n] : [2, 5, 7, n]); }
  function hhBetAsk(id, cb) { var C = HH_CH[id], n = hhBetMax(id); if (n < 1) { cb(0); return; }
    var btns = [['No bet', function () { hhEv('bet:no:' + id); cb(0); }, 'hot']];
    var picks = hhBetPicks(n);
    picks.forEach(function (v) { btns.push(['\u00a5' + v, function () { hhEv('bet:pick:' + id + ':' + v); cb(v); }]); });
    dialog('<b>' + C.n + '</b><p class="q">\u201c' + HH_BETQ[id] + '\u201d</p><p class="dim">You have \u00a5' + (SAVE.items | 0) + ' \u00b7 the winner takes the stake</p>', btns, C.npc, { versus: 1, mood: id === 'sota' ? 'happy' : undefined });
    try { var d = document.getElementById('wdlg'); d.classList.add('hhbet'); d.style.setProperty('--hhn', picks.length); hhDlgPlace(hhMoneyStrip(id)); } catch (eB) {}
    hhEv('bet:ask:' + id + ':' + n); }
  function hhGo(id) { var h = hhS(), rem = !!h.beat[id], ex = hhWalkUp(id); save(); W.dlg = true;
    function start(wg) { hhChallenge(id, wg | 0); }
    function walk(wg) { if (ex && ex.length) scene(null, hhLines(ex), function () { start(wg); }); else start(wg); }
    if (rem && hhBetMax(id) > 0) hhBetAsk(id, walk); else walk(0); }
  function hhChallenge(id, wg) { var h = hhS(), C = HH_CH[id], first = !h.beat[id], me = h.sel || 'jin', dbl = (h.cOn === 'dbl' && h.cheats.dbl ? 'p' : '') + (C.cheat ? 'e' : ''), rw = (h.cOn === 'rw' && h.cheats.rw ? 'p' : '') + (C.rewind ? 'e' : ''); wg = first ? 0 : Math.min(wg | 0, hhBetMax(id));
    HH_LASTWG = first ? 0 : (wg | 0); hhPlay({ foe: C.f, foeSt: C.st, me: me, ch: id, dbl: dbl, rw: rw, wager: wg, fun: !first && hhBroke(id) ? 1 : 0, ai: C.ai || '', aiHabit: C.aiHabit || '', title: 'VS ' + C.n.toUpperCase(),
      onResult: function (won) { return hhReward(id, won, first, me, wg); },
      onEnd: function (won, quit, again, played) { W.dlg = true; if (quit) { if (wg && played) { var d = hhSettle(id, false, wg); toast('Forfeit: \u2212\u00a5' + Math.abs(d)); } W.dlg = false; return; } hhAfter(id, won, first); } }); }
  function hhReward(id, won, first, me, wg) { var h = hhS(), C = HH_CH[id], out = []; if (won) h.w = (h.w | 0) + 1; else h.l = (h.l | 0) + 1;
    if (!h.rec) h.rec = {}; var rq = h.rec[id] || (h.rec[id] = { w: 0, l: 0 }); if (won) rq.w++; else rq.l++; /* v6568-challengers: a per-challenger record for the Codex Challengers tab */
    if (won && first) { var s0 = hhStars(me); h.beat[id] = 1; if (h.bn.indexOf(id) < 0) h.bn.push(id); h.qs[me] = (h.qs[me] | 0) + 1; out.push('+\u00bc\u2605 ' + HH_FIG[me].toUpperCase()); var cu = hhCondCheck(1); if (cu) { h.condNew = cu; out.push('SPIRIT CONDITIONING ' + HH_ROMAN[cu] + ' \u00b7 ' + hhCondTxt(cu).toUpperCase()); }
      if (hhStars(me) > s0) { out.push(HH_FIG[me].toUpperCase() + ' ' + hhStarTxt(hhStars(me)) + ' \u00b7 ALL STATS UP'); h.starUp = me; }
      if (h.starUp === me) { var npk = hhPerk(me, hhStars(me)); if (npk) out.push('NEW PERK: ' + npk[0].toUpperCase()); } /* v6568-hhsp: each star brings a perk */
      if (!h.unl[C.f]) { h.unl[C.f] = 1; out.push('NEW FIGHTER: ' + HH_FIG[C.f].toUpperCase()); h.newF = C.f; }
      if (id === 'glitch') { h.cheats.dbg = 1; h.rumor = 1; } /* v6568-cheats: Cartridge Case + card decide load; v6568-hhch2: rumor, not a Ch1 journal lead */
      if (!C.ch && id !== 'sota') { try { sotaPing(id, out); } catch (eSP) {} } /* GGD-365: LINK \u00b7 SOTA ping */
      if (HH_CH[id].ch === 2) hhRumor(id, out); }
    else if (!first) { wg = wg | 0; /* rematch: no free payout any more, only the stake changes hands */
      if (wg) { var d = hhSettle(id, won, wg), m = hhMoney(id); out.push(d >= 0 ? 'BET WON +\u00a5' + d : 'BET LOST \u2212\u00a5' + Math.abs(d)); out.push(HH_SHORT[id].toUpperCase() + '\u2019S MONEY \u00a5' + m + '/\u00a5' + hhMax(id)); if (won && !m) out.push('CLEANED OUT'); }
      else out.push(hhBroke(id) ? (won ? 'JUST FOR FUN \u00b7 \u00a50 STAKES' : 'JUST FOR FUN \u00b7 NOTHING LOST') : won ? 'NO BET \u00b7 JUST FOR FUN' : 'Rematch anytime.'); }
    else out.push('No star this time. Talk to them again.');
    save(); hhEv('reward:' + id + ':' + (won ? 'w' : 'l') + ':' + (first ? 1 : 0)); return out; }
  function hhAfter(id, won, first) { var h = hhS(), C = HH_CH[id], L = [], ex = hhAfterLines(id, won, won && first);
    var c1 = id === 'glitch' && !first && h.cheats.dbg ? ['glitch', 'No codes. You\u2019ve got them. I play it straight now. Mostly.', { mood: 'neutral' }] : hhC1Line(id, won); if (c1) L.push(c1); if (id === 'sota' && !first && typeof sotaMentor === 'function') { try { L = L.concat(sotaMentor(won)); } catch (eMn) {} } /* GGD-365: his coaching, quoting his brother */ /* glitchdbg: his rematch line replaces the cheater lines */ /* sun1-challines: the challenger speaks first */
    if (won && first && id === 'glitch') L = L.concat(hhConfront()); /* v6568-cheats */
    if (won && first && id === 'glitch') L.push(['glitch', 'Fine. It\u2019s yours. The whole debug build, always on, nothing to type. Heard there\u2019s a tournament at an arcade across town. Real players only.', { mood: 'neutral' }]);
    if (C.ch === 2) L = L.concat(hhC2After(id, won, first)); else if (ex) L = L.concat(hhLines(ex));
    if (id === 'sota' && !h.ci && typeof sotaMatchLines === 'function') L = L.concat(sotaMatchLines(won)); /* sun3-sota: a short win / loss reaction, first match only */
    if (id === 'sota' && !h.ci) { h.ci = 1; L = L.concat(hhCl(kbTeach())); /* kboyscript */ } /* Sota's feedback, once, after the first match */
    if (won && first && h.condNew) { L = L.concat(hhCondLines(h.condNew)); }
    if (won && first && id !== 'glitch' && !C.ch && hhFive() === 5 && !h.hint) { h.hint = id; L = L.concat(hhHint(C)); } /* v6568-cheats: fifth student in their own voice */
    save(); var fin = function () { W.dlg = false; tagsRebuild(); if (won && first) { if (id === 'glitch') { hhCheatCard('dbg', function () { toast('Cheat pocket: DEBUG MODE'); }); } else if (C.ch === 2 && h.rumT) toast(h.rumT + (h.newF ? ' \u00b7 New fighter: ' + HH_FIG[h.newF] : '')); else if (h.newF) toast('New fighter: ' + HH_FIG[h.newF]); }
      h.rumT = null; h.condNew = null; try { hhCondCheck(0); } catch (eC) {}
      h.newF = null; h.starUp = null; save(); hhEv('after:' + id); };
    if (L.length) scene(null, L, fin); else fin(); }
  /* ---------- v6568-hhch2: town customers ---------- */
  function hhC2Look(id) { var C = HH_CH[id], k = C.npc; if (C.lk) return; C.lk = 1; /* own sheets (world/<pre>_*.webp), own name, own scale, own painted bust */
    try { nqOwnLook(k, C.pre, C.base); } catch (e) { ['walk', 'idle', 'map', 'fig'].forEach(function (sh) { IMG[k + '_' + sh] = 'world/' + C.pre + '_' + sh + '.webp'; }); }
    try { NM[k] = C.n; C2K[k] = C.k; } catch (e2) {} }
  function hhC2Sprite(id) { var C = HH_CH[id]; hhC2Look(id); var s;
    try { s = c2Npc(C.npc, C.at[0], C.at[1], C.fa || 0); } catch (e) { hhEv('err:c2spr:' + id + ':' + (e && e.message)); return null; }
    if (!s || !s.el) return null; s.el.classList.add('hhstu', 'hhc2'); s.el.dataset.hh = id;
    if (C.sitSheet) { var sn = C.npc + '_sit'; try { IMG[sn] = wUrl(C.sitSheet); SHC[sn] = 4; SHR[sn] = 4; celLoop(s, sn, C.sitRow || 0, { ms: 520 }); s.el.dataset.seated = '1'; } catch (eSit) { hhEv('err:sit:' + id + ':' + (eSit && eSit.message)); } } /* GGD-348 v3: seated = a drawn sit sheet (legs on the seat), never a clipped stand sprite */ /* seated, like the Kissa Gekko customers (GGD-336: a sheet can set its own hip cut, sitClip / sitM: Koji's map sprite has ~30% empty headroom, so 52% cut everything but a tiny head) */
    return s; }
  function hhC2Rum() { var h = hhS(); return HH_ORDER2.filter(function (k) { return h.beat[k]; }).length; }
  function hhRumor(id, out) { var h = hhS(); if (h.rum[id]) return; var n = hhC2Rum(); h.rum[id] = n; out.push('RUMOR ' + n + ' / 5');
    h.rumT = n >= 3 && !h.tq ? 'Rumor ' + n + '/5 \u00b7 ask the Regular at the Neon Game Center' : 'Tournament rumor ' + n + '/5'; hhEv('rumor:' + id + ':' + n); }
  function hhC2After(id, won, first) { var C = HH_CH[id], h = hhS(), L = [], nl = function (a) { return (a || []).map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }); };
    if (won && first) { L = nl(C.first); var n = h.rum[id] | 0; if (n >= 1 && HH_RUMOR[n - 1]) L.push([C.npc, HH_RUMOR[n - 1], { mood: 'neutral' }]);
      if (n === 3 && !h.tq) L.push(['aoi', 'Three of them say the same thing. The Regular at the Neon Game Center.', { mood: 'neutral' }]); }
    else if (won) L = nl(C.rem); else L = nl(C.loss);
    var ex = hhAfterLines(id, won, won && first); if (ex && !(won && first)) L = L.concat(hhLines(ex)); return L; }
  function hhChat(id) { var C = HH_CH[id], ex = hhPick('c2chat:' + id, C.chat); hhEv('chat:' + id); W.dlg = true;
    scene(null, (ex || []).map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }), function () { W.dlg = false; hhAsk(id); }); }
  /* the Regular (j6_gamer, Neon Game Center): after three rumors he gets a "The tournament" option that starts the journal quest; the bracket is coming soon */
  function hhRegHook() { var P6 = hhP6(); if (!P6 || !P6.TALK || !P6.TALK.j6_gamer || P6.TALK.j6_gamer.hh) return; var t0 = P6.TALK.j6_gamer;
    var f = function () { var h = SAVE.hh ? hhS() : null; if (!h || !h.own || (hhC2Rum() < 3 && !h.tq)) return t0.apply(this, arguments); if (W.dlg || W.cut) return true;
      var q = h.tq ? 'Bracket\u2019s not ready. Soon. Keep your thumbs warm.' : 'You two again. Something on your mind?';
      dialog('<b>Regular</b><p class="q">\u201c' + q + '\u201d</p><p class="dim">' + (h.tq ? 'The Arcade Tournament \u00b7 coming soon' : 'Three regulars told you about a tournament') + '</p>',
        [['Arcade stuff', function () { t0(); }], [h.tq ? 'The tournament?' : 'The tournament', function () { hhTourney(); }, 'hot']], 'j6_gamer');
      hhEv('reg:ask:' + (h.tq ? 1 : 0)); return true; };
    f.hh = 1; P6.TALK.j6_gamer = f; }
  function hhTourney() { var h = hhS(); W.dlg = true;
    if (h.tq) { scene(null, [['j6_gamer', 'Still putting the bracket together. Handhelds only. I\u2019ll call your names. Coming soon.', { mood: 'neutral' }]], function () { W.dlg = false; }); return; }
    scene(null, [['ryo', 'We heard you\u2019re running a tournament.', { mood: 'neutral' }],
      ['j6_gamer', 'Who talked? \u2026 The regulars. Of course. Fine. Sh\u014dnen Showdown, handhelds only, real players.', { mood: 'neutral' }],
      ['j6_gamer', 'You beat three of them, so you\u2019re in. I\u2019m still getting the bracket together. Come back soon.', { mood: 'neutral' }],
      ['aoi', 'Write our names down. Neatly.', { mood: 'neutral' }]], function () { h.tq = 1; save(); W.dlg = false; hhEv('tq:start'); toast('Journal: The Arcade Tournament'); tagsRebuild(); }); }
  function tagsRebuild() { try { W.tagSig = ''; tagsBuild(); } catch (e) {} }
  function hhPractice() { var h = hhS(), pool = HH_FORDER.filter(function (f) { return f !== h.sel; }), foe = pool[Math.floor(Math.random() * pool.length)];
    hhPlay({ foe: foe, foeSt: 1.5, me: h.sel, ch: '', dbl: h.cOn === 'dbl' && h.cheats.dbl ? 'p' : '', rw: h.cOn === 'rw' && h.cheats.rw ? 'p' : '', title: 'VS CPU \u00b7 PRACTICE', again: 1,
      onResult: function (won) { var hs = hhS(); if (won) hs.w = (hs.w | 0) + 1; else hs.l = (hs.l | 0) + 1; save(); return ['Practice \u00b7 no stars, no yen']; },
      onEnd: function (won, quit, again) { if (again) { hhPractice(); return; } if (W.ptab === 'hh') pause('hh'); } }); }

  /* ======================= the Staff Room ======================= */
  INT.hall.spots.forEach(function (s) { if (s.id === 'lockers' && s.r[0] === 1604) { s.r = [1700, 72, 1766, 224]; s.at = [1733, 246]; } });
  INT.hall.spots.push({ id: 'sdoor', r: [1600, 70, 1690, 214], at: [1645, 246], face: 3 });
  TRANS.sdoor = 1; CLS_DOOR.sdoor = 'hstaff';
  CLS_OBJ.hstaff = [{ id: 'cbox', r: [640, 336, 712, 380], at: [676, 458], face: 3 }, { id: 'cab', r: [96, 176, 202, 250], at: [150, 268], face: 3 }, { id: 'tea', r: [736, 172, 882, 252], at: [808, 270], face: 3 }];
  INT.hstaff = clsInt('hstaff', 'On-Call Room', 'sdoor', [[96, 170, 204, 254], [736, 160, 884, 254], [204, 262, 420, 442], [514, 262, 730, 442], [96, 466, 300, 542], [128, 542, 264, 570], [750, 450, 854, 552], [846, 494, 902, 570]]);
  INT.hstaff.src = 'world/int_staff.webp'; INT.hstaff.stu = 1;
  TAGS_IN.hstaff = { chalk: 1, cbox: 1, cab: 1, tea: 1 }; OBJ.cbox = 1; OBJ.tea = 1;
  CLS_TXT.hstaff = 'The duty roster. Every name is crossed out except the nurse\u2019s, circled twice.';
  CLS_LOOK.hstaff = { cab: 'Report cards, filed by class. One drawer is labelled \u201cHums?\u201d in red.', tea: 'A kettle and five mugs. One is still warm.', cbox: 'An empty box marked \u6ca1\u53ce. Taped on top: CONFISCATED ITEMS \u2192 STAFF ROOM.' }; /* v6568-staffroom */
  var HH_PATCH = { src: 'world/int_hall_sdoor.webp', box: [1594, 48, 176, 188] };
  function hhDoorSync() { var m = document.getElementById('wimap'); if (!m) return; var e = m.querySelector('.hhsdoor'), on = W.inside && W.inside.id === 'hall' && /int_hall\.webp/.test(INT.hall.src || '') && !INT.hall.tiles;
    if (!on) { if (e) e.style.display = 'none'; return; }
    if (!e) { e = document.createElement('i'); e.className = 'hhsdoor'; var b = HH_PATCH.box; e.style.cssText = 'position:absolute;left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;background:url(' + HH_PATCH.src + '?v=' + BUILD + ') 0 0/100% 100% no-repeat;pointer-events:none;z-index:0'; m.insertBefore(e, m.firstChild); }
    e.style.display = 'block'; }
  function hhBoxProp() { return; /* v6568-staffroom: the prize lies on the annex Print Room paper cabinet (sr.js srPop) */ if (!W.inside || W.inside.id !== 'hstaff' || hhOwn()) return; var e = document.createElement('i'); e.className = 'wprop hhboy'; e.style.cssText = 'left:663px;top:330px;width:28px;height:20px;background-image:url(world/hh_boy.webp?v=' + BUILD + ');z-index:' + (100 + 352); (layer || document.getElementById('wisp')).appendChild(e); W.ints.push({ el: e, x: 677, y: 352 }); }
  /* hhbroke staging (Ernest t-review): the turn-in and the cabinet beat play where they happen. Ryo and Aoi walk up (one finite opnPath each), then face the target. */
  function kbFreeAt(x, y) { try { var c = cellOf(x, y); return free(c[0], c[1]); } catch (e) { return true; } }
  function kbWalkUp(P, A, fx, fy, done) { var r = W.ryo, a = W.aoi, n = 0, k = 0, fin = function () { if (++k < n) return; W.kbStg = 0; try { opnFace(r, fx, fy); if (a && a.el) opnFace(a, fx, fy); } catch (e) {} done(); };
    W.kbStg = 1; W.dlg = true; W.path = []; W.arrive = null; try { stickEnd(); } catch (e0) {} r.v = 0; r.moving = false; if (a) { a.v = 0; a.moving = false; a.actMove = 1; a.kbHold = 1; } /* follow() stands down while she is staged; kbRelease hands her back */
    var go = []; if (Math.hypot(r.x - P[0], r.y - P[1]) > 14) go.push([r, P]); if (a && a.el && A && Math.hypot(a.x - A[0], a.y - A[1]) > 14) go.push([a, A]);
    n = go.length; if (!n) { n = 1; fin(); return; }
    go.forEach(function (g, i) { var pts = null; try { pts = findPath(g[0].x, g[0].y, g[1][0], g[1][1]); } catch (e1) {} if (!pts || !pts.length) pts = [g[1]]; else pts = pts.concat([g[1]]);
      opnPath(g[0], pts, 175, { delay: i ? 140 : 0 }, fin); }); }
  function kbRelease() { var a = W.aoi; if (a && a.kbHold) { a.kbHold = 0; a.actMove = 0; } }
  function kbCabStage(done) { var I = W.inside, D = I && INT[I.id], sp = D && (D.spots || []).filter(function (s) { return s.id === 'sr_pcab'; })[0]; if (!sp) { done(); return; }
    var R = sp.r, y = sp.at ? sp.at[1] : (R[1] + R[3]) / 2, P = [R[0] - 24, y], A = [R[0] - 76, y + 16], cx = (R[0] + R[2]) / 2; /* his own interaction row: beside the cabinet, level with the shoebox shelf */
    if (!kbFreeAt(A[0], A[1])) A = [R[0] - 72, y - 18];
    kbWalkUp(P, A, cx, y, done); }
  function kbSotaStage(q, done) { var s = q && q.s; if (!s || !s.el || !s.el.parentNode) { done(); return; }
    var side = W.ryo.x < s.x ? -1 : 1, P = [s.x + side * 62, s.y + 4], A = [s.x + side * 114, s.y + 16];
    if (!kbFreeAt(P[0], P[1])) { side = -side; P = [s.x + side * 62, s.y + 4]; A = [s.x + side * 114, s.y + 16]; }
    if (!kbFreeAt(A[0], A[1])) A = [P[0] + side * 8, P[1] + 40];
    kbWalkUp(P, A, s.x, s.y, function () { hhFace(q); done(); }); }
  function hhPickup() { var h = hhS(); h.own = 1; h.tip = 1; h.key = 1; h.ann = 1; save(); var p = document.querySelector('.hhboy'); if (p) p.remove(); AU.play('pickup', { gain: 0.8 }); hhEv('pickup');
    W.dlg = true; kbCabStage(function () { scene(null, kbPickup(), function () { W.dlg = false; kbRelease(); tagsRebuild(); try { if (root.FFF_SR && FFF_SR.kb) FFF_SR.kb.clear(1700); } catch (eK) {} }); }); } /* kboyscript; sun1-faculty: the Print Room paper cabinet (sr.js); the menu + challengers open when Sota teaches you */

  /* ======================= hooks ======================= */
  var hhIntGo0 = intGo; intGo = function (id, o) { var r = hhIntGo0.apply(this, arguments); try { if (HH_CH.yuto) HH_CH.yuto._rk = null; /* kbhome: a new visit picks Yuto's spot again */ hhDoorSync(); hhBoxProp(); hhSpawn(); hhRegHook(); tagsBuild(); } catch (e) { hhEv('err:go:' + (e && e.message)); } return r; };
  var hhIntAct0 = intAct; intAct = function (a) { var I = W.inside;
    if (I && I.id === 'hall' && a === 'sdoor' && !beaten('mb_lib')) { hhEv('sdoor:locked'); W.dlg = true; scene(null, [['', '<p class="dim">' + HALL_TXT.d5 + '</p>']], function () { W.dlg = false; }); return; }
    return hhIntAct0.apply(this, arguments); };
  var hhDg0 = dgTags; dgTags = function (id, D) { var o = hhDg0.apply(this, arguments) || []; try { if (!W.cut) { if (D && D.c2) hhSpawn(); /* v6568-hhch2: a town room may finish its entry scene after intGo */ o = o.concat(hhTags()); } } catch (e) {} return o; };
  var hhTD0 = tagDefs; tagDefs = function () { var o = hhTD0.apply(this, arguments) || []; try { var I = W.inside; if (I && INT[I.id] && !INT[I.id].dg && HH_ROOMS[I.id] && !W.cut && !W.intBul) o = o.concat(hhTags()); } catch (e) {} return o; }; /* v6568-staffroom */
  var hhSig0 = tagSig; tagSig = function () { return hhSig0.apply(this, arguments) + hhSig(); };
  var hhBuild0 = tagsBuild; tagsBuild = function () { if (W.aoi && W.aoi.kbHold && !W.dlg && !W.kbStg) kbRelease(); /* a cut scene never strands Aoi */
    try { if (!W.cut && !W.intBul) hhSpawn(); } catch (e) { hhEv('err:tags:' + (e && e.message)); }
    var r = hhBuild0.apply(this, arguments); try { hhPaintMarks(); (W.tagL || []).forEach(function (t) { if (!t.el) return;
      if (t.hhQuest) { t.el.classList.add('hhq'); t.el.classList.remove('vs'); t.el.setAttribute('aria-label', 'Quest available'); var tb0 = t.el.querySelector('.tb'); if (tb0) tb0.remove(); return; }
      if (!t.hhIcon) return; t.el.classList.add('talk', 'vs'); t.el.classList.toggle('hhbk', !!t.hhBk); /* hhbroke: no handheld badge any more; the ring is gold, or gray-silver when he is out of yen */ var tb = t.el.querySelector('.tb'); if (tb) { var vi = tb.querySelector('.vsi'); if (vi) vi.remove(); } }); hhBrokeSync(); } catch (e) {} return r; };
  /* menu: Menu > More > Handheld */
  PH_IC.hh = phSvg('<rect x="15" y="7" width="18" height="34" rx="3"/><rect x="18.5" y="11" width="11" height="10" rx="1"/><path d="M20 29h4M22 27v4"/><circle cx="28.5" cy="28" r="1.4"/><circle cx="26" cy="32" r="1.4"/>');
  var hhHome0 = phHome; phHome = function () { var hs = hhHome0.apply(this, arguments); if (!hhOwn() || !hhTaught()) return hs; /* v6568-staffroom: after Sota teaches you */ var b = '<button type="button" class="ph-m" data-a="go" data-s="hh">' + PH_IC.hh + 'Handheld</button>', k = hs.indexOf('</div><p class="ph-foot">'); return k < 0 ? hs : hs.slice(0, k) + b + hs.slice(k); };
  var hhTitle0 = phTitle; phTitle = function (tab) { return tab === 'hh' ? 'Handheld' : hhTitle0.apply(this, arguments); };
  var hhBody0 = phBody; phBody = function (tab) { return tab === 'hh' ? hhPane() : hhBody0.apply(this, arguments); };
  var hhClicks0 = phClicks; phClicks = function (o, tab) { hhClicks0.apply(this, arguments); if (tab !== 'hh') return;
    o.querySelectorAll('[data-hh][role=button]').forEach(function (b) { b.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }; }); /* sun1-kboy: the mini screen */
    o.querySelectorAll('[data-hh]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var a = b.dataset.hh; hhBlipFor(a, b); hhEv('menu:' + a + ':' + (b.dataset.v || ''));
      if (a === 'tab') { W.hhTab = b.dataset.v; pause('hh'); return; }
      if (a === 'cpu') { hhPractice(); return; }
      if (a === 'sel') { var h = hhS(); if (h.unl[b.dataset.v]) { h.sel = b.dataset.v; save(); toast('Bringing ' + HH_FIG[h.sel] + '.'); } else toast('Beat its owner to unlock it.'); pause('hh'); return; }
      if (a === 'cheat') { var h2 = hhS(); if (!h2.cheats[b.dataset.v]) { toast('Locked.'); return; } h2.cOn = h2.cOn === b.dataset.v ? '' : b.dataset.v; save(); toast(h2.cOn ? (HH_CHEATS[h2.cOn] ? HH_CHEATS[h2.cOn].n : 'Cheat') + ' loads on your next match.' : 'Cheat off.'); pause('hh'); return; } }; }); };
  /* v6568-hhch2: "\u2605N\u00bd / 10" and a thin bar (was a row of five star icons + quarter pips) */
  function hhStarBar(f) { var v = hhStarV(f); return '<span class="sr sx"><b>' + hhStarTxt(v) + '</b> / ' + HH_STAR_MAX + '</span><span class="sb"><u style="width:' + Math.round(100 * v / HH_STAR_MAX) + '%"></u></span>'; }
  function hhChap() { var n = 1; try { n = SAVE.chapter | 0; } catch (e) {} return n >= 2 ? 2 : 1; }
  function hhRivN(ch) { var h = hhS(), L = ch === 2 ? HH_ORDER2 : HH_ORDER; return L.filter(function (k) { return h.beat[k]; }).length + '/' + L.length; }
  function hhFighterGrid(h) { return '<div class="hh-fg">' + HH_FORDER.map(function (f) { var u = !!h.unl[f], src = HH_ORDER.filter(function (k) { return HH_CH[k].f === f && k !== 'yuto'; })[0], sub;
        if (u) sub = hhStars(f) >= HH_STAR_MAX ? 'max' : hhQ(f) + ' / 4 to \u2605' + (hhStars(f) + 1); else sub = (typeof libLostId === 'function' && HH_CH[src] && HH_CH[src].npc && libLostId(HH_CH[src].npc)) ? 'Gone \u00b7 sent to the gym' : 'Beat ' + (src === 'glitch' && hhFive() < 5 ? '???' : HH_CH[src] ? HH_CH[src].n.split(' ')[1] : '???');
        return '<button type="button" class="hh-f' + (h.sel === f ? ' sel' : '') + (u ? '' : ' lock') + '" data-hh="sel" data-v="' + f + '"><div class="im" style="background-image:url(' + hhFigUrl(f, 120, 112, 0.5, true) + ')"></div><b>' + (u ? HH_FIG[f] : '???') + '</b>' + (u ? hhStarBar(f) : '') + '<small>' + sub + '</small>' + (u ? hhPerkHtml(f) : '') + '</button>'; }).join('') + '</div>'; } /* sun3-kboy: the same roster tiles for the Handheld pane and the first-match fighter select */
  function hhCondPane(h) { var l = hhCondLevel(), nx = COND.unlock[l], top = l >= COND.unlock.length, sub, nt;
    if (l) { sub = 'Combos cost less \u00b7 ' + hhCondTxt(l); nt = top ? 'max' : 'Next \u2605' + nx; }
    else { sub = 'Pooled stars from every fighter \u00b7 combos cost less'; nt = '\u2605' + nx; }
    return '<div class="hh-cp hh-cd' + (l ? ' on' : '') + '" data-cond="' + l + '"><span class="ic">' + (l ? HH_ROMAN[l] : '\u2013') + '</span><span><b>Spirit Conditioning</b><small>' + sub + '<br>Your pooled stars: ' + hhStarTxt(hhPoolV()) + (top ? '' : ' / \u2605' + nx) + '</small></span><u>' + nt + '</u></div>'; }
  function hhPane() { var h = hhS(), tab = W.hhTab === 'riv' || W.hhTab === 'cht' ? W.hhTab : 'play', nb = hhRivN(hhChap()), nc = Object.keys(h.cheats).filter(function (k) { return h.cheats[k]; }).length;
    var x = '<div class="ph-tabs" role="tablist">' + [['play', 'Play', ''], ['riv', 'Rivals', nb], ['cht', 'Cheats', nc ? String(nc) : '']].map(function (t) { return '<button type="button" data-hh="tab" data-v="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '>' + t[1] + (t[2] ? '<em>' + t[2] + '</em>' : '') + '</button>'; }).join('') + '</div>';
    if (tab === 'play') {
      x += '<div class="hh-dev"><div class="hh-bez"><i class="led"></i><span class="bl">DOT MATRIX \u00b7 STEREO SOUND</span><div class="hh-lcd go" data-hh="cpu" role="button" tabindex="0" aria-label="Play VS CPU"><img class="hhfig" alt="" src="' + hhFigUrl(h.sel, 72, 118, 0.62, true) + '"><div class="hhside"><span class="logo">SH\u014cNEN<br>SHOWDOWN</span><span class="jp">\u5c11\u5e74\u5bfe\u6c7a</span><div class="mn"><div><i>\u25b6</i><span class="on">VS CPU</span></div><div><i></i>RIVALS ' + nb + '</div><div><i></i>CHEATS' + (h.cOn ? ' \u00b7 ON' : '') + '</div></div><span class="st">' + HH_FIG[h.sel].toUpperCase() + ' ' + hhStarTxt(hhStarV(h.sel)) + '</span></div></div></div><div class="hh-brand">Kitsune<i>BOY</i></div><div class="hh-ctl"><i class="hh-dpad"></i><div class="hh-ab"><i>B</i><i>A</i></div></div></div>';
      x += '<button type="button" class="hh-go" data-hh="cpu"><span class="pl">\u25b6</span><span><b>VS CPU</b><small>Practice anytime \u00b7 no stars, no yen</small></span></button>';
      x += '<h3 class="hh3">Your fighters <small>pick one to bring</small></h3>' + hhFighterGrid(h);
      x += hhCondPane(h);
      x += '<button type="button" class="hh-cp" data-hh="tab" data-v="cht"><span class="ic">' + (h.cOn ? 'ON' : '?') + '</span><span><b>Cartridge Case</b><small>' + hhCaseLine(h) + '<br>One cheat slot in the handheld.</small></span><u>Open</u></button>';
    } else if (tab === 'riv') {
      var riv = function (k) { var C = HH_CH[k], b = !!h.beat[k], hide = k === 'glitch' && !h.hint && !b, pt = hide ? '' : (typeof dlgPtUrl === 'function' ? dlgPtUrl(C.npc) : '');
        var cc = b ? 'ok' : hide ? 'lk' : 'new', c = b ? '\u2713 Beaten' : hide ? '\ud83d\udd12' : 'NEW', cs = b ? (hhMoney(k) ? 'bet \u00a51\u2013\u00a5' + HH_CAP[k] + '<br>money \u00a5' + hhMoney(k) : 'broke<br>play for fun') : hide ? 'beat the<br>other five' : 'win: \u00bc\u2605';
        x += '<div class="hh-r' + (b ? ' beat' : '') + (k === 'glitch' ? ' shady' : '') + '"><i class="pt" style="' + (pt ? 'background-image:url(' + pt + ')' : '') + '">' + (pt ? '' : '?') + '</i><span class="tx"><b>' + (hide ? '???' : C.n) + '</b><small>' + (hide ? 'Nobody talks about him yet' : C.where) + '</small><em>' + (hide ? 'Plays dirty' : HH_FIG[C.f]) + ' \u00b7 CPU ' + hhStarTxt(C.st) + (C.cheat ? ' + cheat' : '') + (C.style ? ' \u00b7 ' + C.style.split(':')[0] : '') + '</em></span><span class="ch ' + cc + '">' + c + '<small>' + cs + '</small></span></div>'; };
      if (hhChap() >= 2) { var nr = hhC2Rum(); x += '<h3 class="hh3 hhch">Around Kitsune-Ch\u016b\u014d <small>' + hhRivN(2) + '</small></h3>'; HH_ORDER2.forEach(riv);
        x += '<p class="hh-note">\u2605 Regulars around town play the same six fighters, each their own way. ' + (h.tq ? '\ud83c\udfc6 The Arcade Tournament: coming soon (Journal).' : 'Tournament rumor ' + nr + '/5' + (nr >= 3 ? ' \u00b7 ask the Regular at the Neon Game Center.' : ' \u00b7 beat them to hear more.')) + '</p>';
        x += '<h3 class="hh3 hhch">Back at school <small>' + hhRivN(1) + '</small></h3>'; }
      HH_ORDER.forEach(riv);
      x += '<p class="hh-note">\u2605 Gold-ringed Talk bubbles are new challengers. ' + (h.hint ? 'K\u014dno waits in ' + hhGPlace() + '.' : 'The fifth student you beat tells you where the sixth one hides.') + '</p>';
    } else {
      x += '<h3 class="hh3" style="display:block">Cartridge Case<small style="display:block;margin-top:3px">Handheld slot: ' + (h.cOn && HH_CHEATS[h.cOn] ? HH_CHEATS[h.cOn].n + ' (loaded)' : 'empty') + ' \u00b7 one cheat at a time</small></h3><div class="hh-cg">';
      x += hhCaseTiles(h) + '</div>';
      x += '<div class="hh-cp"><span class="ic">VS</span><span><b>Next match: ' + HH_FIG[h.sel] + ' ' + hhStarTxt(typeof hhStarV === 'function' ? hhStarV(h.sel) : hhStars(h.sel)) + '</b><small>Cheat: ' + (h.cOn && h.cheats[h.cOn] && HH_CHEATS[h.cOn] ? HH_CHEATS[h.cOn].n : 'none') + '</small></span></div>';
      if (h.rumor) x += '<p class="hh-note">\ud83c\udfc6 K\u014dno: heard there\u2019s a tournament at an arcade across town. Real players only.' + (h.tq ? ' (Journal: The Arcade Tournament)' : '') + '</p>';
    }
    return x; }
  /* journal: the side quest + the lead */
  function hhQSteps() { var h = hhS(), n = kbRsN(); return [['Arai Sota gave you the janitor\u2019s key (Music Room)', !!h.tip], ['Unlock the Staff Room building on Staff Walk with Sota\u2019s key', !!(h.own || h.ann)], ['Search every room (' + n + '/4)', n >= 4 || !!h.clr], ['Find the handheld in the Print Room paper cabinet', !!h.own], ['Bring them back to Sota', !!h.taught]]; } /* kboyscript */
  function hhQOn() { var h = SAVE.hh || {}; return !!(h.tip && !h.taught && !h.lost); } /* sun3-sota: lost = Sota died first */
  var hhRows0 = sideRows; sideRows = function (mode) { var rows = hhRows0.apply(this, arguments) || []; try { var h = SAVE.hh || {};
      if (mode === 'active') { if (hhQOn()) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room', st: 'on' }); if (h.tq) rows.push({ id: 'hh_tour', kind: 'side', n: 'The Arcade Tournament', st: 'on' }); /* v6568-hhch2: started by the Regular, never by Glitch */ }
      else if (mode === 'done') { if (h.taught) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room', st: 'done' }); } } catch (e) {} return rows; };
  /* v6568-staffroom (GGD-107): the quest only exists once Sota gives it (h.tip). Steps / map pin follow the approved Journal mockup (review_journal). */
  var hhQD0 = questDetail; questDetail = function (id) { if (id === 'hh_q') { var st = hhQSteps(), h = hhS(), done = !!h.taught, cur = 0; while (cur < st.length && st[cur][1]) cur++;
      var loc = !st[0][1] || h.clr ? 'Nurse\u2019s Hallway' : h.clue ? 'Staff Walk \u00b7 Staff Room \u00b7 Print Room' : 'Staff Walk \u00b7 Staff Room';
      return { id: id, kind: 'side', n: 'A Game in the Staff Room', giver: 'Arai Sota', reward: 'The Kitsune BOY handheld', steps: st, prog: done ? 'Completed \u2014 the handheld is yours.' : ((h.key && !h.own ? 'Key item: \ud83d\udd11 Staff Room Key \u00b7 ' : '') + 'Step ' + (cur + 1) + ' / ' + st.length + ' \u2014 ' + st[Math.min(cur, st.length - 1)][0] + '.'), loc: loc,
        story: 'Sota’s brother’s Kitsune BOY was confiscated in the Staff Room building. He tried to get it back, but he was too scared to go in. He gave us the janitor’s key. Search every room.' + (h.clr ? ' Every room was empty.' : '') + (h.own ? ' Found in the Print Room. When Ryo switched it on, his knuckles glowed orange, and it didn’t flare.' : ''), canTrack: !!(h.tip && !h.taught), off: (typeof qIsOff === 'function' && qIsOff('hh_q')), status: done ? 'done' : 'on' }; }
    if (id === 'hh_tour') { var h = hhS(); return { id: id, kind: 'side', n: 'The Arcade Tournament', giver: 'The Regular (Neon Game Center)', reward: 'A cheat code nobody has seen (rumor)', steps: [['Hear the tournament rumor from town regulars (' + hhC2Rum() + '/5)', hhC2Rum() >= 3], ['Ask the Regular at the Neon Game Center', !!h.tq], ['The tournament bracket \u2014 coming soon', false]], prog: 'Coming soon: the Regular is still putting the bracket together.', loc: 'Neon Game Center', story: 'Handhelds only, real players. Three regulars vouched for you.' }; }
    if (id === 'hh_lead') return { id: id, kind: 'side', n: 'Lead: The Arcade Tournament', giver: 'Glitch K\u014dno', reward: '', steps: [['Beat Glitch K\u014dno', true], ['Find the arcade tournament, later, on real cabinets', false]], prog: '', loc: 'Somewhere in town \u00b7 later', story: 'K\u014dno says real players settle it at an arcade tournament.' };
    return hhQD0.apply(this, arguments); };
  if (typeof v640Live === 'function') { var hhLive0 = v640Live; v640Live = function (id) { if (id === 'hh_q') return hhQOn(); return hhLive0.apply(this, arguments); }; }
  if (typeof v640Rows === 'function') { var hhV640 = v640Rows; v640Rows = function (done) { var rows = []; try { rows = hhV640.apply(this, arguments) || []; } catch (e) { rows = []; }
    try { var h = SAVE.hh || {}; if (!rows.some(function (r) { return r && r.id === 'hh_q'; })) { if (done) { if (h.taught) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room' }); } else if (hhQOn()) rows.push({ id: 'hh_q', kind: 'side', n: 'A Game in the Staff Room' }); } } catch (e2) {} return rows; }; }
  if (typeof questTargets === 'function') { var hhQT0 = questTargets; questTargets = function (all) { var out = []; try { out = hhQT0.apply(this, arguments) || []; } catch (e) { out = []; }
    try { var h = SAVE.hh || {}; if (hhQOn() && !(typeof c2On === 'function' && c2On()) && (all || !(typeof qIsOff === 'function' && qIsOff('hh_q'))) && !out.some(function (t) { return t.qid === 'hh_q'; })) {
      if (!h.clr) { var pl = (typeof qtPlace === 'function' && qtPlace('staff')) || { x: 2130, y: 2220 }; out.push({ qid: 'hh_q', kind: 'side', lab: h.clue && !h.own ? 'Print Room' : 'Staff Room', x: pl.x + 60, y: (pl.y || 2220) - 40, loc: h.clue && !h.own ? 'Staff Walk \u00b7 Staff Room \u00b7 Print Room' : 'Staff Walk \u00b7 Staff Room', rooms: [] }); } /* sun1-faculty: after the note the pin names the Print Room */
      else { var np = (typeof qtPlace === 'function' && qtPlace('infirmary')) || { x: 2730, y: 3540 }; out.push({ qid: 'hh_q', kind: 'side', lab: 'Sota', x: np.x, y: np.y - 70, loc: 'Nurse\u2019s Hallway \u00b7 On-Call Room', rooms: ['hall', 'hstaff'] }); } } } catch (e2) {} return out; }; }

  /* ======================= v6567-hh: yen pop-up (Erik pt666u) =======================
   * A floating gold +\u00a5N (red \u2212\u00a5N when it drops) beside the \u00a5 counter, the same component as the HP +N (.wvitflo). Event-driven: it rides the
   * existing hud() call (hud runs after every yen change), compares SAVE.items with the last value seen and pops the difference. No loop, no timer
   * except the one-shot removal. A new SAVE object (load / New Game) re-seeds silently; the handheld (world hidden) and an open shop / menu hold the
   * change back or skip it, so the number is never shown to nobody. */
  var YEN = { sv: null, n: 0, act: [] };
  function yenFloat(d) { var host = document.getElementById('world') || document.body, it = document.getElementById('witems'); if (!it) return null;
    var cs = getComputedStyle(it), r = it.getBoundingClientRect(); if (!r.width || cs.visibility === 'hidden' || cs.display === 'none') return null; var wr = host.getBoundingClientRect();
    if (yenHeld()) return null; var el = document.createElement('div'); el.className = 'wvitflo yen' + (d < 0 ? ' neg' : ''); el.textContent = (d > 0 ? '+' : '\u2212') + '\u00a5' + Math.abs(d);
    el.style.left = Math.round(r.left - wr.left + 2 + YEN.act.length * 52) + 'px'; el.style.top = Math.round(r.bottom - wr.top + 1) + 'px'; /* tucked under the counter, clear of the HP numerals; extra pops line up to the right */ host.appendChild(el); YEN.act.push(el);
    var gone = function () { var i = YEN.act.indexOf(el); if (i >= 0) YEN.act.splice(i, 1); if (el.parentNode) el.parentNode.removeChild(el); }; el.addEventListener('animationend', gone); setTimeout(gone, 1900); return el; }
  /* the HUD \u00a5 number ticks to its new value one yen at a time (Erik t673u). One rAF chain that ends itself (plus a timer so a hidden tab can never leave a stale number). */
  function yenShow() { if (yenHeld()) { var b0 = document.querySelector('#witems b'); if (b0) b0.textContent = root.FFF_HUD362.heldYen(); return; } var tw = YEN.tw; if (!tw) return; var b = document.querySelector('#witems b'); if (b) b.textContent = tw.cur; }
  function yenTickEnd() { var tw = YEN.tw; if (!tw) return; YEN.tw = null; clearTimeout(tw.tm); var it = document.getElementById('witems'), b = it && it.querySelector('b'); if (b) b.textContent = SAVE.items | 0; if (it) it.classList.remove('hhup', 'hhdn'); }
  function yenTick(from, to) { var it = document.getElementById('witems'), b = it && it.querySelector('b'); if (!b || from === to) return; if (YEN.tw) clearTimeout(YEN.tw.tm);
    var n = Math.abs(to - from), sg = to > from ? 1 : -1, dur = Math.min(1100, 360 + n * 150), tw = YEN.tw = { from: from, end: to, cur: from, t0: performance.now(), dur: dur, tm: 0 }; b.textContent = from;
    it.classList.remove('hhup', 'hhdn'); it.classList.add(sg > 0 ? 'hhup' : 'hhdn'); tw.tm = setTimeout(function () { if (YEN.tw === tw) yenTickEnd(); }, dur + 400);
    function step(now) { if (YEN.tw !== tw) return; var k = (now - tw.t0) / tw.dur; if (k >= 1) { yenTickEnd(); return; } tw.cur = from + sg * Math.min(n, Math.floor(k * (n + 1))); b.textContent = tw.cur; requestAnimationFrame(step); }
    requestAnimationFrame(step); }
  function yenHeld() { try { var H = root.FFF_HUD362; return !!(H && H.heldYen && H.heldYen() != null); } catch (e) { return false; } }
  function yenSync() { if (yenHeld()) { if (YEN.tw) { clearTimeout(YEN.tw.tm); YEN.tw = null; } var bh = document.querySelector('#witems b'); if (bh) bh.textContent = root.FFF_HUD362.heldYen(); return; } /* U1 win: keep pre-win Yen until the wallet flight lands */
    if (root.FFF_HUD362 && root.FFF_HUD362.takeWinYen && root.FFF_HUD362.takeWinYen()) { YEN.sv = SAVE; YEN.n = SAVE.items | 0; var doneB = document.querySelector('#witems b'); if (doneB) doneB.textContent = SAVE.items | 0; return; }
    if (YEN.sv !== SAVE) { YEN.sv = SAVE; YEN.n = SAVE.items | 0; YEN.tw = null; return; }
    var n = SAVE.items | 0, d = n - YEN.n; if (!d) return; if (document.getElementById('j6hh')) return; /* handheld open: the change waits until it closes */
    var wp = document.getElementById('wpause'); YEN.n = n; if (!W.on || (wp && /\bon\b/.test(wp.className))) return; var shown = YEN.tw ? YEN.tw.cur : n - d; yenFloat(d); yenTick(shown, n); }
  var hhHud0 = hud; hud = function () { var r = hhHud0.apply(this, arguments); try { yenSync(); yenShow(); } catch (e) {} return r; };
/* UI_BEGIN sun3-ui */
/* sun3-ui: approved overworld HUD (Option A ring badge) + menu hub with tabs at the TOP of the sheet.
   Ernest t3561u / t3565u / t3569u / t3572u. Live HP, Spirit, level, XP, yen. No bottom-of-screen UI. */
(function (root) {
  if (root.__FFF_UI_HUD) return;
  root.__FFF_UI_HUD = 1;

  var CSS = ''
    + '#whud.ui-on{background:none;padding:0;align-items:stretch;pointer-events:none;z-index:55}'
    /* #wstat stays as an invisible placeholder over the badge + yen chip: the game measures its bottom to start indoor rooms
       (camAtS: I.hb) and to dock a top dialogue box (dlgDockTop), so both stay clear of the new HUD */
    + '#whud.ui-on #wstat{display:block!important;position:fixed!important;left:3px!important;top:calc(env(safe-area-inset-top,0px) + 4px)!important;width:78px!important;height:107px!important;margin:0!important;padding:0!important;border:0!important;background:none!important;visibility:hidden!important;pointer-events:none!important;z-index:1}'
    + '#whud.ui-on #wstat *{display:none!important}'
    + '#uiBadge{position:fixed;left:3px;top:calc(env(safe-area-inset-top,0px) + 4px);width:78px;height:88px;z-index:58;pointer-events:none}'
    + '#uiBadge svg{display:block;overflow:visible}'
    + '#uiBadge .uiface{position:absolute;left:18px;top:18px;width:42px;height:42px;border-radius:50%;background-repeat:no-repeat;pointer-events:none;z-index:1}'
    + '#uiBadge .uilv{position:absolute;right:-6px;bottom:-2px;width:34px;height:46px;z-index:3;pointer-events:none}'
    + '#uiBadge .uirings{position:absolute;left:0;top:0;width:78px;height:78px;z-index:2;pointer-events:none}'
    + '#uiRow{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:8px;z-index:60;display:flex;gap:5px;align-items:center;pointer-events:none}'
    + '#uiRow>*{position:static!important;margin:0!important;left:auto!important;top:auto!important;right:auto!important;pointer-events:auto}'
    + '#uiRow #wbag{display:block;padding:0!important;background:transparent!important;box-shadow:none!important;align-self:auto}'
    + '#uiRow #wbag button.phq.hsrem{width:62px!important;height:46px!important;min-height:46px;border-radius:13px!important;padding:0 6px!important;gap:3px!important;justify-content:center!important}'
    + '#uiRow #wbag button.phq.hsrem .hsic{width:26px!important;height:26px!important;min-width:26px;flex:0 0 26px}'
    + '#uiRow #wbag button.phq.hsrem .hsct{font-size:15px!important}'
    + '#uiRow #wbag button.phq.hsrem .hsct small{font-size:9px}'
    + '#uiRow #wbag button.phq{width:62px;height:46px}'
    + '#uiRow #wdrink.sd{display:flex!important;width:62px;height:46px;min-height:46px;border-radius:13px;justify-content:center;align-items:center;gap:3px;padding:0 6px;pointer-events:auto;box-sizing:border-box}'
    + '#uiRow #wdrink.sd i{font-size:22px}#uiRow #wdrink.sd b{font-size:17px}'
    + '#uiRow #wSwap{width:60px!important;height:46px!important;display:flex!important;align-items:center;justify-content:center;border-radius:13px}'
    + '#uiRow #wMap,#uiRow #wMenu{width:46px!important;height:46px!important;display:flex!important;align-items:center;justify-content:center;border-radius:13px;padding:0}'
    + '#whud.ui-on #witems{position:fixed!important;left:4px!important;top:calc(env(safe-area-inset-top,0px) + 86px)!important;z-index:58;pointer-events:none;'
    + 'padding:4px 10px!important;border-radius:11px!important;font:900 12px system-ui!important;color:#ffe08a;'
    + 'min-width:48px;width:auto;height:25px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:0;line-height:1;white-space:nowrap}'
    + '#whud.ui-on #witems b{font:900 12px system-ui!important}'
    + '#whud.ui-on #wloc{position:fixed!important;left:96px!important;top:calc(env(safe-area-inset-top,0px) + 62px)!important;width:112px!important;flex:none;z-index:57;pointer-events:none}'
    /* menu-restore (Erik t1232u): the classic Menu hub is back; the v6.5.72 HUD (z 55-60) hides while the hub or any of its screens (#wpause: Player/Equipment/Bag/Journal/Bond/Codex/Saves/Map/Handheld, #wcards: Deck) is open, and returns by itself when it closes (CSS only, no state to leak) */
    + 'body:has(#wpause.on,#wcards.on) :is(#whud,#uiBadge,#uiRow,#witems){visibility:hidden!important;pointer-events:none!important}'
    /* narrow phones (375): row 296 -> 280 so the first-aid button stays clear of the 78px badge (must stay LAST: beats the 62px rules above) */
    + '@media (max-width:389px){#uiRow{gap:4px}#uiRow #wbag button.phq.hsrem,#uiRow #wbag button.phq,#uiRow #wdrink.sd{width:56px!important}}'
    ;

  var START = 145, SWEEP = 250, CX = 39, CY = 39;
  var HP_OUT = 35.4, HP_IN = 29.0, SP_OUT = 27.4, SP_IN = 21.0, EDGE = 1.25;
  var laid = 0, lastWho = '', lastSig = '';

  function $(id) { return document.getElementById(id); }
  function wedge(r0, r1, start, sweep) {
    function xy(r, deg) {
      var a = deg * Math.PI / 180;
      return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
    }
    var a0 = start, a1 = start + sweep, large = Math.abs(sweep) > 180 ? 1 : 0;
    var p0 = xy(r0, a0), p1 = xy(r0, a1), p2 = xy(r1, a1), p3 = xy(r1, a0);
    return 'M' + p0[0].toFixed(3) + ',' + p0[1].toFixed(3)
      + ' A' + r0.toFixed(3) + ',' + r0.toFixed(3) + ' 0 ' + large + ' 1 ' + p1[0].toFixed(3) + ',' + p1[1].toFixed(3)
      + ' L' + p2[0].toFixed(3) + ',' + p2[1].toFixed(3)
      + ' A' + r1.toFixed(3) + ',' + r1.toFixed(3) + ' 0 ' + large + ' 0 ' + p3[0].toFixed(3) + ',' + p3[1].toFixed(3) + ' Z';
  }
  function band(r0, r1, frac, color) {
    frac = Math.max(0, Math.min(1, frac));
    var fill = SWEEP * Math.max(0.02, frac), rest = SWEEP - fill, h = '';
    if (frac < 0.999 && rest > 1) h += '<path d="' + wedge(r0, r1, START + fill, rest) + '" fill="rgba(220,228,236,.22)"/>';
    if (frac > 0) {
      h += '<path d="' + wedge(r0 + EDGE, r1 - EDGE, START - 0.7, fill + 1.4) + '" fill="#000"/>';
      h += '<path d="' + wedge(r0, r1, START, fill) + '" fill="' + color + '"/>';
    }
    return h;
  }
  function faceStyle(ch) {
    var css = '';
    try { if (typeof faceCss === 'function') css = faceCss(ch, 42); } catch (e) {}
    if (!css || css.indexOf('url(') < 0) {
      try { if (typeof svFaceCss === 'function') css = svFaceCss(ch); } catch (e2) {}
    }
    var img = (css.match(/background-image:\s*url\([^)]*\)/) || [])[0];
    /* Painted portraits (360x480) need cover + a face-level position. The old
       250% / 47% 3% values were for the sprite-sheet crop and only show hair
       on the current Ryo art. Use faceCss / svFaceCss size and position for
       every character, not only Aoi. */
    var size = 'cover', pos = 'center 14%';
    var sm = css.match(/background-size:([^;]+)/);
    var pm = css.match(/background-position:([^;]+)/);
    if (sm) size = sm[1].trim();
    if (pm) pos = pm[1].trim();
    return (img ? img + ';' : (css || '')) + 'background-repeat:no-repeat;background-size:' + size + ';background-position:' + pos + ';width:42px;height:42px;border-radius:50%;box-shadow:inset 0 -5px 8px rgba(0,0,0,.35);';
  }
  function bar() {
    var X = { lv: 1, frac: 0, at: 0, need: 90, max: false };
    try { if (STORY && STORY.bondBar) X = STORY.bondBar(SAVE); } catch (e) {}
    return X;
  }
  function maxHp() {
    try { if (typeof hpM === 'function') { var a = hpM(); if (a > 0) return a; } } catch (e) {}
    var cd = root.CARD_DATA, ch = (SAVE && SAVE.act) || 'ryo';
    try { if (cd && cd.chars && cd.chars[ch] && cd.chars[ch].hp) return cd.chars[ch].hp; } catch (e2) {}
    try { if (cd && cd.rules && cd.rules.hp) return cd.rules.hp; } catch (e3) {}
    return 46;
  }
  function maxSp() {
    try { if (typeof spM === 'function') { var a = spM(); if (a > 0) return a; } } catch (e) {}
    try { if (typeof spMax === 'function') { var b = spMax(); if (b > 0) return b; } } catch (e2) {}
    var cd = root.CARD_DATA;
    try { if (cd && cd.rules && cd.rules.spiritMax) return cd.rules.spiritMax; } catch (e3) {}
    return 40;
  }
  function ensureCss() {
    if ($('uiHudCss')) return;
    var s = document.createElement('style');
    s.id = 'uiHudCss'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function layout() {
    ensureCss();
    var hudEl = $('whud'); if (!hudEl) return;
    hudEl.classList.add('ui-on');
    var bag = $('wbag'), drink = $('wdrink'), sw = $('wSwap'), map = $('wMap'), menu = $('wMenu'), items = $('witems');
    if (!$('uiRow')) {
      var row = document.createElement('div'); row.id = 'uiRow';
      var host = document.getElementById('world') || document.body;
      host.appendChild(row);
    }
    var row = $('uiRow');
    [bag, drink, (root.__hudSwGap ? root.__hudSwGap() : sw) /* hud-switch: the empty slot, the button moves onto the portrait */, map, menu].forEach(function (el) { if (el && el.parentNode !== row) row.appendChild(el); });
    if (!$('uiBadge')) {
      var b = document.createElement('div'); b.id = 'uiBadge'; b.setAttribute('aria-hidden', 'true');
      b.innerHTML = '<svg class="uirings" width="78" height="78" viewBox="0 0 78 78">'
        + '<circle cx="39" cy="39" r="36.5" fill="none" stroke="#000" stroke-width="3"/>'
        + '<path fill="#0b1220" fill-rule="evenodd" d="M39,2.5 A36.5,36.5 0 1 1 38.999,2.5 Z M39,18 A21,21 0 1 0 39.001,18 Z"/>'
        + '<g id="uiRings"></g></svg>'
        + '<div class="uiface" id="uiFace"></div>'
        + '<div class="uilv" id="uiLv"></div>';
      (document.getElementById('world') || document.body).appendChild(b);
    }
    laid = 1;
  }
  /* Healing slot, chapter-driven (Ernest t3589u). Each chapter names its HUD heal item, the icon,
     where the count comes from and the recipe flag that unlocks it. The slot shows the latest chapter's item whose
     recipe is learned (carry-over, t3590u), blank (the game's own empty slot) only if none is learned. Future chapters: add an entry. An entry whose key
     is not in HS_REM is drawn from its own icon()/count() here. */
  var HEAL_ITEM_BY_CHAPTER = {
    1: { key: 'dress', name: 'Healing Dressing', recipe: 'dress', from: 'Nurse Shiraishi (optional in Ch1)',
         icon: function (cls) { return hsSvg('dress', cls); }, count: function () { return hsN('dress'); } },
    2: { key: 'potion', name: 'Kampo Potion', recipe: 'potion', from: 'Dr. Tsukikage',
         icon: function (cls) { return hsSvg('potion', cls); }, count: function () { return hsN('potion'); } }
  };
  root.HEAL_ITEM_BY_CHAPTER = HEAL_ITEM_BY_CHAPTER;
  /* carry-over (t3590u): the latest chapter (<= current) whose recipe is learned; blank if none */
  function healEntry() {
    var ch = (root.SAVE && (SAVE.chapter | 0)) || 1, c = (root.SAVE && SAVE.craft) || {};
    var ks = Object.keys(HEAL_ITEM_BY_CHAPTER).map(Number).filter(function (n) { return n <= ch; }).sort(function (a, b) { return b - a; });
    for (var i = 0; i < ks.length; i++) { var e = HEAL_ITEM_BY_CHAPTER[ks[i]]; if (c[e.recipe]) return e; }
    return null;
  }
  function healKey() { var e = healEntry(); return e ? e.key : ''; }
  root.FFF_HEALSLOT = { cfg: HEAL_ITEM_BY_CHAPTER, entry: healEntry, key: healKey };
  if (typeof hsKey === 'function' && !hsKey.__ui) { hsKey = healKey; hsKey.__ui = 1; }
  if (typeof phQuick === 'function' && !phQuick.__ui) {
    var q0 = phQuick;
    phQuick = function () {
      var r = q0.apply(this, arguments);
      try {
        var k = healKey(), e = healEntry(), bg = $('wbag');
        if (k && bg && e && !(typeof HS_REM !== 'undefined' && HS_REM[k])) {
          var n = e.count ? e.count() : 0, cap = (typeof HS_CAP === 'number') ? HS_CAP : 5;
          bg.className = 'has phquick hs1';
          bg.innerHTML = '<button type="button" class="phq hsrem k-' + k + (n ? '' : ' zero') + '" data-k="rem" aria-label="' + e.name + ', ' + n + ' of ' + cap + '. Tap to use">' + e.icon('hsic') + '<em class="hsct">' + n + '<small>/' + cap + '</small></em></button>';
        }
      } catch (eq) {}
      return r;
    };
    phQuick.__ui = 1;
  }
  function paint() {
    if (!root.SAVE) return;
    layout();
    var hpMax = maxHp(), spMaxV = maxSp();
    var hp = (SAVE.hp || 0) / (hpMax || 46);
    var sp = (SAVE.sp || 0) / (spMaxV || 40);
    var who = SAVE.act === 'aoi' ? 'aoi' : 'ryo';
    var X = bar();
    var sig = [who, SAVE.hp, hpMax, SAVE.sp, spMaxV, X.lv, X.frac, X.max, SAVE.items].join(':');
    if (sig === lastSig && lastWho === who) return;
    var g = $('uiRings');
    if (g) {
      while (g.firstChild) g.removeChild(g.firstChild);
      var wrap = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      wrap.innerHTML = band(HP_OUT, HP_IN, hp, '#4fd65a') + band(SP_OUT, SP_IN, sp, '#3aa8ff');
      while (wrap.firstChild) g.appendChild(wrap.firstChild);
    }
    var face = $('uiFace');
    if (face) {
      face.style.cssText = faceStyle(who);
      face.setAttribute('data-who', who);
    }
    var lv = $('uiLv');
    if (lv) {
      var xp = X.max ? 1 : Math.max(0, Math.min(1, X.frac || 0));
      var lab = X.max ? 'MX' : String(X.lv | 0);
      lv.innerHTML = '<svg width="34" height="36" viewBox="0 0 34 36" style="transform:translate(3px,-47px) scale(.92);transform-origin:center">' /* GGD-362 HUD A: hex at the ring's top-right (57.4, 2.4) */
        + '<polygon points="17,1 32,9 32,27 17,35 2,27 2,9" fill="#ffcf40" stroke="#000" stroke-width="3" stroke-linejoin="round"/>'
        + '<text x="17" y="14" text-anchor="middle" style="font:900 7px system-ui" fill="#3a2000">LV</text>'
        + '<text x="17" y="27" text-anchor="middle" style="font:900 15px Georgia,serif" fill="#2a1500">' + lab + '</text></svg>'
        + '<i class="xp362" role="progressbar" aria-label="Party XP" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(xp * 100) + '"><i><b style="width:' + (xp * 100).toFixed(1) + '%"></b></i></i>'; /* GGD-362 HUD A: slim XP bar right of the hex (88, 15) 38x7, the real XP fraction */
    }
    lastSig = sig; lastWho = who;
  }

  function hook() {
    if (typeof hud === 'function' && !hud.__ui) {
      var h0 = hud;
      hud = function () {
        var r = h0.apply(this, arguments);
        try { paint(); } catch (e) { (root || window).__UI_ERR = String(e && e.message || e); }
        return r;
      };
      hud.__ui = 1;
    }
    try { paint(); } catch (e) { (root || window).__UI_ERR = String(e && e.message || e); }
  }
  hook();

  root.__uiPaint = function () { try { paint(); } catch (e) { root.__UI_ERR = String(e && e.message || e); throw e; } };
})(typeof window !== 'undefined' ? window : this);
/* UI_END */
/* HUD362_BEGIN GGD-362 (Erik approved HUD Variant A, Dec 13 2026; mocks review/mock363e_A.png, mock363b_*): the yen pill becomes one split capsule
 * '¥ n | ✦ n' at (4, 86) 89x20; Essence is white with a soft lilac glow. When Essence comes in, spirit powder streams from Ryo into the ✦ half
 * (three tiers: 1-3, 4-9, 10+; the large tier is fewer, softer motes), then the capsule lights (0.12 s rise, ~0.7 s pulse, 0.6 s settle) with a
 * '+N' chip. Food / Drink sit 44 px right; Map / Menu and the location label are unchanged. Powder waits while a fight, its results or the Menu is up. */
(function (root) {
  if (root.FFF_HUD362) return;
  var STAR = '<svg viewBox="0 0 40 40" class="es" aria-hidden="true"><path d="M20 2 C21.6 14 26 18.4 38 20 C26 21.6 21.6 26 20 38 C18.4 26 14 21.6 2 20 C14 18.4 18.4 14 20 2Z" fill="#fbf8ff"/></svg>';
  var CSS = '@property --g{syntax:"<number>";inherits:true;initial-value:0}'
    + '#whud.ui-on #witems.hx362{display:flex!important;align-items:center;gap:0!important;height:20px!important;min-width:0!important;width:auto!important;padding:0!important;border-radius:6px!important;background:rgba(8,10,18,.66)!important;border:1px solid rgba(calc(255 - var(--g) * 35),calc(255 - var(--g) * 50),255,calc(.16 + var(--g) * .54))!important;box-shadow:0 1px 3px rgba(0,0,0,.45),0 0 calc(var(--g) * 11px) rgba(170,140,255,calc(var(--g) * .6))!important;opacity:calc(.9 + var(--g) * .1);color:#f3efe6!important;font:700 12px/1 system-ui,-apple-system,"Noto Sans",sans-serif!important;letter-spacing:.2px;box-sizing:border-box;overflow:visible;line-height:1}'
    + '#witems.hx362 .h3h{position:relative;display:flex;align-items:center;gap:4px;height:18px;padding:0 8px;font-variant-numeric:tabular-nums}'
    + '#witems.hx362 .h3y{color:#ffd23f;font:800 11.5px/1 system-ui,sans-serif;font-style:normal}'
    + '#whud.ui-on #witems.hx362 b,#whud.ui-on #witems.hx362 u{font:700 12px/1 system-ui,-apple-system,"Noto Sans",sans-serif!important;text-decoration:none;color:#f3efe6}'
    + '#witems.hx362 .hdv{width:1px;height:12px;background:rgba(255,255,255,.22);flex:none}'
    + '#witems.hx362 .h3e{isolation:isolate}'
    + '#witems.hx362 .h3e::before{content:"";position:absolute;left:-1px;top:0;right:0;bottom:0;border-radius:0 5px 5px 0;z-index:-1;background:linear-gradient(90deg,rgba(170,140,255,0) 0,rgba(170,140,255,calc(var(--g) * .22)) 30%,rgba(185,155,255,calc(var(--g) * .42)) 100%)}'
    + '#witems.hx362 .es{width:11px;height:11px;flex:none;transform:scale(calc(1 + var(--g) * .28));filter:drop-shadow(0 0 2px rgba(196,170,255,.9)) drop-shadow(0 0 calc(5px + var(--g) * 6px) rgba(170,140,255,calc(.55 + var(--g) * .4)))}'
    + '#witems.hx362 .chip{position:absolute;left:calc(100% + 6px);top:50%;transform:translateY(-50%);font:800 11.5px/1 system-ui,sans-serif;color:#f4eeff;text-shadow:0 0 6px rgba(190,160,255,.95),0 1px 2px #000;opacity:var(--g);font-style:normal;white-space:nowrap}'
    + '#whud.ui-on #witems.hx362.lit{animation:hxLit 1.42s linear both}'
    + '@keyframes hxLit{0%{--g:0}8.5%{--g:1}20%{--g:.86}32%{--g:1}44%{--g:.86}57.7%{--g:1}100%{--g:0}}'
    + '#uiRow #wbag,#uiRow #wdrink{transform:translateX(44px)}'
    + '#uiBadge .uilv .xp362{position:absolute;left:35px;top:-33px;width:38px;height:7px;box-sizing:border-box;padding:1.5px;border-radius:4px;background:#000;display:block;pointer-events:none}'
    + '#uiBadge .uilv .xp362>i{display:block;height:100%;border-radius:3px;background:#2a1a44;overflow:hidden}'
    + '#uiBadge .uilv .xp362 b{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#9550f0,#c58bff);transition:width .6s ease-out}'
    /* results Essence row + Area mastered ribbon */
    + '.smres .smr-r.smr-ess{margin:0 -14px;padding:9px 14px;background:linear-gradient(90deg,rgba(150,120,255,.18),rgba(150,120,255,.06) 60%,rgba(150,120,255,0));border-bottom-color:rgba(200,182,255,.24)}'
    + '.smres .smr-ess .smr-esn{display:inline-flex;align-items:center;gap:7px;color:#fbf8ff;text-shadow:0 0 10px rgba(180,150,255,.85),2px 2px 0 #000}'
    + '.smres .smr-ess .smr-esn .es{width:22px;height:22px;filter:drop-shadow(0 0 3px rgba(196,170,255,.95)) drop-shadow(0 0 9px rgba(170,140,255,.7))}'
    + '.smres .smr-mast{margin:14px -4px 6px;opacity:0;transform:translateY(8px);transition:opacity .35s,transform .45s cubic-bezier(.2,1.3,.4,1)}.smres .smr-mast.in{opacity:1;transform:none}'
    + '.smres .smr-mast .rb{display:flex;align-items:center;justify-content:center;gap:9px;height:40px;padding:0 28px;background:linear-gradient(180deg,#ffe58a,#ffcf40 45%,#e9a91c);color:#2a1500;font:400 22px/1 "Bangers","Arial Black",Impact,system-ui;letter-spacing:1.5px;clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),inset 0 -2px 0 rgba(120,60,0,.35)}'
    + '.smres .smr-mast .rb em{font-style:normal;font-size:13px;color:#8a4a00}.smres .smr-mast .rb svg{width:15px;height:17px;flex:none}'
    + '.smres .smr-mast p{margin:8px 0 0 10px;font:700 13px/1.3 system-ui;color:#e8e1cf}.smres .smr-mast p b{color:#ffd23f;font:900 13px/1.3 system-ui;letter-spacing:.5px;text-shadow:none}'
    /* boss door hint F */
    /* v6.7.16: Approved orange DMC-style boss recommended-level notice + skewed boss map tag */
    + '.bdh362{position:fixed;left:0;top:min(664px,calc(100vh - 110px));width:316px;height:94px;pointer-events:none;z-index:40;transform:translateX(-112%);transition:transform .30s ease-in;filter:drop-shadow(0 6px 14px rgba(0,0,0,.65));font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-sizing:border-box}'
    + '.bdh362 *{box-sizing:border-box}'
    + '.bdh362.on{transform:translateX(0);transition:transform .26s cubic-bezier(.2,.8,.2,1)}'
    + '.bdh362 .plate{position:absolute;inset:0;background:linear-gradient(90deg,rgba(28,22,58,.97) 0%,rgba(12,10,28,.95) 68%,rgba(12,10,28,.80) 100%);clip-path:polygon(0 0,100% 10px,100% calc(100% - 12px),0 100%);box-shadow:inset 0 3px 0 #ff8a3d,inset 5px 0 0 #ff8a3d}'
    + '.bdh362 .plate::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.025) 0 2px,transparent 2px 7px)}'
    + '.bdh362 .tag{position:absolute;left:18px;top:12px;display:inline-block;padding:3px 9px 3px 7px;background:#ff8a3d;color:#140c04;font:900 10px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}'
    + '.bdh362 .tag b{display:inline-block;font-weight:900}'
    + '.bdh362 .nm{position:absolute;left:18px;top:31px;font:900 italic 16px/1.05 "Arial Black",system-ui,sans-serif;color:#fff;letter-spacing:.01em;text-shadow:0 2px 0 rgba(0,0,0,.7);white-space:nowrap}'
    + '.bdh362 .ln{position:absolute;left:18px;font:italic 600 13.5px/1 system-ui,sans-serif;color:#eeefff;text-shadow:0 1px 2px rgba(0,0,0,.75);white-space:nowrap}'
    + '.bdh362 .l1{top:55px}.bdh362 .l2{top:73px}.bdh362 .ln b{font-weight:900;font-style:italic}.bdh362 .rec b{color:#fff}.bdh362 .you b{color:#ffb070}'
    + '@media (prefers-reduced-motion:reduce){.bdh362{transform:translateX(0);opacity:0;transition:opacity .20s linear}.bdh362.on{transform:translateX(0);opacity:1;transition:opacity .20s linear}}'
    + 'body:has(#wpause.on) .bdh362,body:has(#settings.on) .bdh362{opacity:0!important;visibility:hidden!important;pointer-events:none!important;transition:none!important}' /* v6.7.16: the boss notice can never draw over the phone menu/map or Settings */
    + '#wpause .c2map .mk .bmt362{position:absolute;top:-36px;left:50%;height:25px;display:flex;align-items:stretch;transform:translateX(var(--bmx,-50%)) skewX(-10deg);pointer-events:none;z-index:8;background:linear-gradient(90deg,rgba(28,22,58,.98),rgba(12,10,28,.96));box-shadow:inset 4px 0 0 #5fd0c2,inset 0 0 0 1px rgba(232,168,40,.55),0 2px 6px rgba(0,0,0,.7)}'
    + '#wpause .c2map .mk .bmt362 .plate{display:flex;align-items:center;padding:0 7px 0 11px;font:900 italic 12px/1 "Arial Black",system-ui,sans-serif;color:#fff;white-space:nowrap;text-shadow:0 1px 0 rgba(0,0,0,.7)}'
    + '#wpause .c2map .mk .bmt362 .rec{display:flex;align-items:center;padding:0 9px 0 7px;margin:2px 2px 2px 0;background:linear-gradient(180deg,#f2b53c,#e8a828 60%,#d6971d);color:#1a1206;font:900 italic 11px/1 "Arial Black",system-ui,sans-serif;white-space:nowrap;letter-spacing:.01em}'
    + '#wpause .ppane .c2map .mk .bmt362 .plate span,#wpause .ppane .c2map .mk .bmt362 .rec span{display:inline-block;transform:skewX(10deg);position:static;margin:0;padding:0;background:none;border:0;box-shadow:none;font:inherit;color:inherit;border-radius:0}'
    /* Spirit Conditioning card G */
    + '.sc362{margin:14px 0 4px;padding:12px 14px 11px;border-radius:14px;background:linear-gradient(180deg,#1c2640,#141c31);border:1.5px solid rgba(255,207,64,.75);box-shadow:0 0 14px rgba(255,190,60,.12)}'
    + '.sc362 .sch{display:flex;align-items:center;gap:8px}.sc362 .sch svg{width:14px;height:16px;flex:none}.sc362 .sch b{font:800 16px/1.2 system-ui,sans-serif;color:#f3efe6}.sc362 .sch em{margin-left:auto;font:700 13px/1 Georgia,serif;letter-spacing:.08em;color:#ffcf40;font-style:normal;text-transform:uppercase}'
    + '.sc362 .scb{display:flex;gap:6px;margin:9px 0 6px}.sc362 .scb i{flex:1;height:6px;border-radius:3px;background:rgba(255,255,255,.13);overflow:hidden}.sc362 .scb u{display:block;height:100%;background:linear-gradient(90deg,#e9a91c,#ffd76a)}'
    + '.sc362 .scr{display:flex;justify-content:space-between;align-items:baseline;padding:7px 0;border-top:1px solid rgba(255,255,255,.08);font:500 13px/1.2 system-ui,sans-serif;color:#d9d4c8}'
    + '.sc362 .scr b{font:500 13px/1.2 system-ui,sans-serif;color:#9aa3b6;text-align:right}.sc362 .scr s{color:#8b93a6}.sc362 .scr em{font-style:normal;font-weight:800;color:#8fd3ff}.sc362 .scr small{font-size:12px;color:#9aa3b6}'
    + '.sc362 p{margin:6px 0 0;font:500 11.5px/1.35 system-ui,sans-serif;color:#aab1c2}';
  function css() { if (document.getElementById('hud362Css')) return; var st = document.createElement('style'); st.id = 'hud362Css'; st.textContent = CSS; document.head.appendChild(st); }
  function q(s) { return document.querySelector(s); }
  var shown = null, lastE = null, pend = 0, pendT = 0, busy = 0;
  function cap() { var w = document.getElementById('witems'); if (!w) return null;
    if (!w.classList.contains('hx362')) { var y = (w.querySelector('b') || {}).textContent || '0'; w.classList.add('hx362');
      w.innerHTML = '<span class="h3h h3yw"><i class="h3y">\u00a5</i><b>' + y + '</b></span><i class="hdv"></i><span class="h3h h3e">' + STAR + '<u class="hxn">0</u><em class="chip"></em></span>'; w.setAttribute('aria-label', 'yen and Spirit Essence'); }
    return w; }
  function setN(v) { var w = cap(), n = w && w.querySelector('.hxn'); shown = v; if (n) n.textContent = v; }
  function light(k) { var w = cap(); if (!w) return; var c = w.querySelector('.chip'); if (c) c.textContent = '+' + k; w.classList.remove('lit'); void w.offsetWidth; w.classList.add('lit'); try { if (root.AU) AU.play('tick', { gain: 0.35, rate: 1.4 }); } catch (e) {} }
  function blocked() { return !!q('#game.on,#result.on,#smRes,#wpause.on,#wcards.on') || !q('#world.on') || (root.ST && root.ST.inGame); }
  function tgt() { var w = cap(), e = w && w.querySelector('.es'); if (!e) return null; var r = e.getBoundingClientRect(); if (!r.width) return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function src() { var p = root.FFF_RYOSCR && root.FFF_RYOSCR(); if (p && p.x > 0 && p.x < innerWidth && p.y > 0 && p.y < innerHeight) return p; return { x: innerWidth / 2, y: innerHeight * 0.55 }; }
  function spr(r, g, b) { var c = document.createElement('canvas'); c.width = c.height = 32; var x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(' + r + ',' + g + ',' + b + ',.95)'); gr.addColorStop(0.5, 'rgba(' + r + ',' + g + ',' + b + ',.28)'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return c; }
  var SP = null, SPG = null, u1Hold = false;
  function tgtYen() { var w = cap(), e = w && (w.querySelector('.h3yw') || w.querySelector('.h3y')); if (!e) return null; var r = e.getBoundingClientRect(); if (!r.width) return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function powder(n, done, opt) { opt = opt || {}; var isYen = opt.target === 'yen'; var T = isYen ? tgtYen() : tgt(); if (!T) { if (done) done(); if (opt.onDone) opt.onDone(); return; } var S = opt.src || src(), fin = false;
    SP = SP || { p: spr(176, 112, 255), w: spr(236, 228, 255), h: spr(160, 120, 255) };
    SPG = SPG || { p: spr(255, 188, 42), w: spr(255, 244, 180), h: spr(255, 166, 28) };
    var PAL = (isYen || opt.gold) ? SPG : SP;
    var tier = n >= 10 ? 2 : n >= 4 ? 1 : 0, N = [64, 130, 96][tier], SZ = [7, 8, 12][tier], SPN = [0.3, 0.42, 0.55][tier], HZ = [4, 7, 9][tier], HZR = [26, 34, 46][tier], HZA = [0.16, 0.2, 0.17][tier];
    var dpr = Math.min(2, root.devicePixelRatio || 1), Wd = innerWidth, Ht = innerHeight, cv = document.createElement('canvas'); cv.width = Math.round(Wd * dpr); cv.height = Math.round(Ht * dpr);
    cv.style.cssText = 'position:fixed;left:0;top:0;width:' + Wd + 'px;height:' + Ht + 'px;z-index:61;pointer-events:none'; cv.className = 'pw362'; document.body.appendChild(cv); var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var R = Math.random, P = [], i; for (i = 0; i < N; i++) P.push({ ts: Math.pow(R(), 1.3) * SPN, sx: S.x + (R() - 0.5) * 46, sy: S.y + (R() - 0.3) * 44, d1: 0.28 + R() * 0.2, d2: 0.42 + R() * 0.2, th: R() * 6.28, om: 7 + R() * 5, rad: 6 + R() * 18, rise: 26 + R() * 46, cj: (R() - 0.5) * 2, sz: SZ * (0.55 + R() * 0.7), tw: R() * 40, gl: R() < 0.08 });
    var maxT = 0; P.forEach(function (p) { maxT = Math.max(maxT, p.ts + p.d1 + p.d2); }); var t0 = performance.now();
    function pos(p, u) { if (u <= p.d1) { var k = u / p.d1, e = 1 - (1 - k) * (1 - k), a = p.th + p.om * u, r = p.rad * (0.35 + 0.65 * Math.sin(k * 1.57)); return { x: p.sx + Math.cos(a) * r, y: p.sy - p.rise * e + Math.sin(a) * r * 0.38, s: -1 }; }
      var a0 = pos(p, p.d1), s2 = Math.min(1, (u - p.d1) / p.d2), e2 = Math.pow(s2, 2.1), cx = a0.x + (T.x - a0.x) * 0.2 + p.cj * 90, cy = a0.y + (T.y - a0.y) * 0.35 - 30 - Math.abs(p.cj) * 24;
      return { x: (1 - e2) * (1 - e2) * a0.x + 2 * (1 - e2) * e2 * cx + e2 * e2 * T.x, y: (1 - e2) * (1 - e2) * a0.y + 2 * (1 - e2) * e2 * cy + e2 * e2 * T.y, s: s2 }; }
    function frame() { var t = (performance.now() - t0) / 1000; x.clearRect(0, 0, Wd, Ht); x.globalCompositeOperation = 'lighter'; var arr = 0;
      for (i = 0; i < HZ; i++) { var hp = Math.min(1, t / 0.9), ha = HZA * Math.sin(hp * 3.14); if (ha <= 0) break; var hx = S.x + Math.cos(i * 2.4 + t) * 22, hy = S.y - hp * 40 - i * 4, hr = HZR * (0.7 + 0.3 * Math.sin(i)); x.globalAlpha = ha; x.drawImage(PAL.h, hx - hr, hy - hr, hr * 2, hr * 2); }
      for (i = 0; i < P.length; i++) { var p = P[i], u = t - p.ts; if (u < 0) continue; if (u > p.d1 + p.d2) { arr++; continue; } var o = pos(p, u), wv = Math.min(1, u / (p.d1 * 0.9)), tw = 0.7 + 0.3 * Math.sin(t * 28 + p.tw), fa = Math.min(1, u / 0.06), sz = p.sz * (o.s >= 0 ? 0.9 - 0.35 * o.s : 1);
        x.globalAlpha = 0.85 * tw * fa * (1 - wv); x.drawImage(PAL.p, o.x - sz, o.y - sz, sz * 2, sz * 2); x.globalAlpha = 0.9 * tw * fa * wv; x.drawImage(PAL.w, o.x - sz, o.y - sz, sz * 2, sz * 2);
        if (p.gl && tw > 0.85) { x.globalAlpha = 0.7 * fa; x.strokeStyle = isYen ? '#fff5c8' : '#f4eeff'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(o.x - 4, o.y); x.lineTo(o.x + 4, o.y); x.moveTo(o.x, o.y - 4); x.lineTo(o.x, o.y + 4); x.stroke(); } }
      var fr = arr / P.length; if (fr > 0.05) { x.globalAlpha = Math.min(0.6, fr) * (1 - Math.max(0, fr - 0.9) * 10); x.drawImage(PAL.h, T.x - 22, T.y - 22, 44, 44); }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      if (!fin && fr >= 0.62) { fin = true; if (done) done(); }
      if (t < maxT + 0.05) requestAnimationFrame(frame); else { cv.remove(); if (!fin) { fin = true; if (done) done(); } if (opt.onDone) opt.onDone(); } }
    requestAnimationFrame(frame); }
  function flush() { pendT = 0; if (!pend) return; if (blocked() || busy) { pendT = setTimeout(flush, 400); return; } var k = pend, to = lastE; pend = 0; busy = 1;
    powder(k, function () { setN(to); light(k); busy = 0; if (pend) flush(); }); }
  /* GGD-382: a save LOAD is not a pickup. The first hud() runs on the title screen with the default SAVE (ess 0), so lastE started at 0 and the load of a save with Essence
   * (old_v53 mid-Ch2 = 24, the hotel save = 28) then read as a +24 / +28 gain and played the purple powder burst over Ryo at spawn. load() and a swapped SAVE object now
   * re-sync the counter silently; a real pickup (ess goes up while playing) still plays the burst. */
  var saveRef = null;
  function resync() { lastE = null; pend = 0; saveRef = root.SAVE || null; if (!busy) { try { sync(); } catch (e) {} } }
  function sync() { css(); if (u1Hold || !root.SAVE) return; var w = cap(); if (!w) return; var e = SAVE.ess | 0;
    if (saveRef && saveRef !== root.SAVE) { saveRef = root.SAVE; lastE = e; pend = 0; if (!busy) setN(e); return; } saveRef = root.SAVE;
    if (lastE == null) { lastE = e; setN(e); return; }
    if (e > lastE) { pend += e - lastE; lastE = e; if (!pendT && !busy) flush(); }
    else if (e < lastE) { lastE = e; pend = 0; setN(e); }
    else if (shown !== e && !pend && !busy) setN(e); }
  function hook() { if (typeof load === 'function' && !load.__h362) { var l0 = load; load = function () { var rr = l0.apply(this, arguments); try { resync(); } catch (e) {} return rr; }; load.__h362 = 1; } if (typeof hud === 'function' && !hud.__h362) { var h0 = hud; hud = function () { var r = h0.apply(this, arguments); try { sync(); } catch (e) { root.__H362_ERR = String(e && e.message || e); } return r; }; hud.__h362 = 1; } try { sync(); } catch (e) {} }
  hook(); setTimeout(hook, 1500);
  var u1Yen = null, u1YenTicked = false;
  var u1YenReleased = false;
  function setHeldYen(v) { if (!u1Hold) return; u1Yen = v | 0; var b = document.querySelector('#witems b'); if (b) b.textContent = String(u1Yen); }
  function hold(on, yen) { if (u1Hold && !on) u1YenReleased = u1YenTicked; if (on) { u1YenReleased = false; u1YenTicked = false; } u1Hold = !!on; u1Yen = (on && yen != null) ? (yen | 0) : null; if (!on && root.SAVE) { lastE = SAVE.ess | 0; pend = 0; setN(lastE); } }
  function setShown(y, e) { var w = cap(); if (!w) return; var yb = w.querySelector('.h3yw b'); if (yb && y != null) yb.textContent = String(y); if (e != null) setN(e); }
  root.FFF_HUD362 = { resync: resync, sync: sync, light: light, powder: powder, cap: cap, flush: flush, hold: hold, setShown: setShown, heldYen: function () { return u1Hold ? u1Yen : null; }, setHeldYen: function (v) { u1YenTicked = true; setHeldYen(v); }, takeWinYen: function () { var t = u1YenReleased; u1YenReleased = false; return t; }, st: function () { return { lastE: lastE, shown: shown, pend: pend, busy: busy, u1Hold: u1Hold }; } };
})(typeof window !== 'undefined' ? window : this);
/* HUD362_END */
/* HUDSW_BEGIN hud-switch */
/* hud-switch (Erik t1317u): tap the portrait to switch Ryo / Aoi. #wSwap keeps every handler (swapTap lock rules, sit lock, keyboard R,
   pad RT); it only moves out of #uiRow onto the 78px ring badge. Its row slot is #uiSwGap, an empty 60px spacer (nothing re-spaced). */
(function (root) {
  if (root.__hudSwGap) return;
  var CSS = ''
    + '#wSwap#wSwap{position:fixed!important;left:3px!important;top:calc(env(safe-area-inset-top,0px) + 4px)!important;right:auto!important;width:78px!important;height:78px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;box-shadow:none!important;display:block!important;z-index:59;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'
    + '#wSwap#wSwap i{display:none!important}'
    + '#wSwap#wSwap:focus:not(.kfocus){outline:none!important}#wSwap#wSwap.kfocus{outline-offset:0}' /* no browser focus ring over the LV badge; keyboard / pad nav keeps its yellow ring */
    + '#wSwap#wSwap b{position:absolute;left:-2px;top:-2px;width:24px;height:24px;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 15px/1 system-ui!important;color:#fff;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:0 0 0 2px #000,inset 0 1px 0 rgba(255,255,255,.35);pointer-events:none;transition:transform .09s}'
    + '#wSwap#wSwap.to-ryo b{background:linear-gradient(180deg,#e0563a,#7a1a0e)}#wSwap#wSwap.to-aoi b{background:linear-gradient(180deg,#4a8fe8,#1d3f7a)}'
    + '#uiBadge{transition:transform .1s ease-out;transform-origin:39px 39px}#uiBadge.hsw-prs{transform:scale(.93)}#wSwap#wSwap.hsw-prs b{transform:scale(.88)}'
    + '#uiRow #uiSwGap{display:block;flex:0 0 60px;width:60px;height:46px;visibility:hidden;pointer-events:none!important}'
    + 'body:has(#wpause.on,#wcards.on) #wSwap{visibility:hidden!important;pointer-events:none!important}';
  function press(sw) {
    if (sw.__hsw) return; sw.__hsw = 1;
    var t = 0, on = function () { var b = document.getElementById('uiBadge'); clearTimeout(t); sw.classList.add('hsw-prs'); if (b) b.classList.add('hsw-prs'); };
    var off = function () { clearTimeout(t); t = setTimeout(function () { var b = document.getElementById('uiBadge'); sw.classList.remove('hsw-prs'); if (b) b.classList.remove('hsw-prs'); }, 110); };
    sw.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { sw.addEventListener(k, off); });
    sw.addEventListener('click', function () { on(); off(); }); /* keyboard / pad press2() clicks get the same blink */
  }
  root.__hudSwGap = function () {
    if (!document.getElementById('uiHudSwCss')) { var st = document.createElement('style'); st.id = 'uiHudSwCss'; st.textContent = CSS; document.head.appendChild(st); }
    var g = document.getElementById('uiSwGap'); if (!g) { g = document.createElement('span'); g.id = 'uiSwGap'; g.setAttribute('aria-hidden', 'true'); }
    var sw = document.getElementById('wSwap'), host = document.getElementById('world') || document.body;
    if (sw) { if (sw.parentNode !== host) host.appendChild(sw); press(sw); }
    return g;
  };
})(typeof window !== 'undefined' ? window : this);
/* HUDSW_END */

  /* HHUI_BEGIN */
  /* ======================= hhui (Ernest t4206 / t4208): Kitsune BOY tabs Play · Fighters · Records · Cheats =======================
   * Play, VS and Win layouts unchanged. New tabs live inside a Kitsune BOY shell with a four-green LCD.
   * Save (SAVE.hh): slog[f][star] = { r: rival id, c: chapter, t: ms } star-earned log; fwl[f] = { w, l } per fighter; seen['f:star'] = 1 skill seen (NEW badge).
   * Old saves: skills earned before hhui show "EARLIER" and count as seen (h.uiv = 1 marks the one-time migration).
   * Retro touches: LCD pixel grid + 15% ghost in the match (hhGhost), boot logo slide + 2-note chime (first open per session),
   * square blips (move / A / B) + cartridge clunk, printed button hints per tab, contrast light / normal / dark (ST.set.hhCon). */
  var HH_NEXT_HIDE = true; /* t4208u: Play's fighter tiles show "Next ★N: ???" (false = the old named spoiler) */
  var HHU_CON = { light: { f: 'brightness(1.1) saturate(.8) contrast(.86)', c: '#94b41a', m: '#d8e6b0', s: '#24442a' }, normal: { f: '', c: '#8bac0f', m: '#c8d89a', s: '#0f2a0f' }, dark: { f: 'brightness(.86) contrast(1.18)', c: '#7e9e0c', m: '#b0c27c', s: '#061606' } };
  function hhCon() { var k = (ST && ST.set && ST.set.hhCon) || (typeof SAVE !== 'undefined' && SAVE && SAVE.hhCon); return HHU_CON[k] ? k : 'normal'; }
  function hhUi() { var h = hhS(); if (!h.slog) h.slog = {}; if (!h.fwl) h.fwl = {}; if (!h.seen) h.seen = {};
    if (!h.uiv) { HH_FORDER.forEach(function (f) { for (var s = 2; s <= hhStars(f); s++) h.seen[f + ':' + s] = 1; }); h.uiv = 1; } return h; }
  function hhUnseen(f) { var h = hhUi(), n = 0; for (var s = 2; s <= hhStars(f); s++) if (!h.seen[f + ':' + s]) n++; return n; }
  function hhUnseenAll() { return HH_FORDER.reduce(function (a, f) { return a + hhUnseen(f); }, 0); }
  /* ---- reward hook: star log + per-fighter W-L (wraps the existing reward; its text lines are unchanged) ---- */
  var hhReward0 = hhReward; hhReward = function (id, won, first, me) { var s0 = hhStars(me), out = hhReward0.apply(this, arguments);
    try { var h = hhUi(), q = h.fwl[me] || (h.fwl[me] = { w: 0, l: 0 }); if (won) q.w++; else q.l++; var s1 = hhStars(me);
      for (var s = s0 + 1; s <= s1; s++) { (h.slog[me] || (h.slog[me] = {}))[s] = { r: id, c: HH_CH[id] && HH_CH[id].ch === 2 ? 2 : 1, t: Date.now() }; }
      save(); } catch (e) { hhEv('err:hhui:reward:' + (e && e.message)); } return out; };
  /* ---- pixel icons (9-wide bitmaps -> crisp SVG, currentColor) ---- */
  var HHU_IC = { chain: ['.........', '.##...##.', '#..#.#..#', '#..###..#', '#..#.#..#', '.##...##.'], shield: ['#########', '#.......#', '#.#####.#', '#.#####.#', '.#.###.#.', '..#.#.#..', '...#.#...', '....#....'],
    star: ['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '##.....##'], fist: ['.#.#.#...', '#######..', '#######.#', '########.', '#######..', '.#####...', '.#####...'],
    bolt: ['....###..', '...###...', '..###....', '.#######.', '....###..', '...###...', '..##.....', '.#.......'], heart: ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
    boot: ['..####...', '..####...', '..####...', '..######.', '..#######', '#########', '#########'], q: ['..#####..', '.##...##.', '......##.', '.....##..', '....##...', '....##...', '.........', '....##...'],
    lock: ['...###...', '..#...#..', '..#...#..', '.#######.', '.###.###.', '.###.###.', '.#######.'], check: ['........#', '.......##', '......##.', '#....##..', '##..##...', '.####....', '..##.....'] };
  var HHU_SVG = {};
  function hhIc(n) { if (HHU_SVG[n]) return HHU_SVG[n]; var R = HHU_IC[n] || HHU_IC.q, r = '';
    R.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row[x] === '#') r += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>'; });
    return (HHU_SVG[n] = '<svg class="gpi" viewBox="0 0 9 ' + R.length + '" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">' + r + '</svg>'); }
  /* ---- plain-English skill text (checked against s2arc perkOf / moveOf: iv / ah apply to the tap special, iw to the Iai window) ---- */
  function hhPkIc(m) { var k = Object.keys(m)[0]; return { ch: 'chain', iv: 'shield', ah: 'shield', po: 'shield', iw: 'shield', dm: 'fist', rc: 'fist', sd: 'fist', ud: 'star', mg: 'bolt', hp: 'heart', sp: 'boot' }[k] || 'q'; }
  function hhPkPlain(f, m) { var c = (HHA() && HHA().FIGHT_CAST || {})[f] || { mv: { sp: ['Special'], su: ['Super'] } }, k = Object.keys(m)[0], v = m[k], pc = Math.round(v * 100) + '%';
    return { ch: 'Your A combo starts with ' + v + ' extra punch' + (v > 1 ? 'es' : '') + '.', iv: c.mv.sp[0] + ' (tap B) stays untouchable ' + v.toFixed(2).replace(/^0/, '0') + ' s longer.',
      ah: c.mv.sp[0] + ' (tap B) shrugs off ' + v + ' more hit' + (v > 1 ? 's' : '') + '.', iw: c.mv.sp[0] + ' catches for ' + v.toFixed(2) + ' s longer.', po: 'You flinch ' + pc + ' less when hit.',
      dm: 'Punches and kicks hit ' + pc + ' harder.', rc: 'Punches and kicks reach a little further (+' + v + ').', sd: 'Specials hit ' + pc + ' harder.', ud: c.mv.su[0] + ' hits ' + pc + ' harder.',
      mg: 'Your super bar fills ' + pc + ' faster.', hp: 'Max HP +' + pc + '.', sp: 'You walk ' + pc + ' faster.' }[k] || ''; }
  function hhPkTag(m) { var k = Object.keys(m)[0], v = m[k]; return { ch: '+' + v, iv: '+' + v.toFixed(2).replace(/^0/, '') + 's', iw: '+' + v.toFixed(2).replace(/^0/, '') + 's', ah: '+' + v, rc: '+' + v }[k] || '+' + Math.round(v * 100) + '%'; }
  /* ---- move list text, by the engine's move kind (s2arc moveOf + the per-kind comments in its step code) ---- */
  var HHU_MV = { ascent: 'Untouchable from the first frame: a spinning rise. Your answer to attacks and jump-ins.', flip: 'A low, quick forward somersault that lands with a straight kick.',
    cline: 'Armored wind-up, then a charge with the arm out. The clothesline knocks down.', heel: 'Springs forward with a somersault; the heel drops from overhead.',
    iai: 'Guard stance. Catch a hit and he draws straight out of it and knocks down. Nothing comes: a lighter draw.', flurry: 'Six quick fists. Untouchable for a moment at the start.',
    proj: 'A shot that flies across the screen. Hold B a beat longer: it hits harder.', dash: 'A fast forward rush that knocks down. Hold B a beat longer: it hits harder.',
    chain: 'A long-reach sash lash from far away. Hold B a beat longer: it hits harder.',
    fox: 'Untouchable dash. On contact a 9-hit barrage; blocked, it stops dead and you can be hit back.', storm: 'A tall charm whirlwind: up to 4 hits, eats shots, catches jumpers.',
    press: 'A grab. Catch them close, lift and slam. Armor walks it through a swing.', honor: 'Counter stance: catch anything but a throw for a six-hit beatdown. Nothing comes: a chain lash.',
    shutter: 'Armored wind-up; a steel shutter drops where they stood. They can block or dodge it.', comet: 'Untouchable rising uppercut, 5 hits up the screen. A miss leaves you open.' };
  var HHU_TIP = { ryo: 'All-rounder. Poke with the chain, keep them out with Gale Fire, and save Kitsune Ascent for when they jump in.',
    aoi: 'Fast combos. Stay close, tap A for the 4-hit chain, and slip under shots with Lotus Flip.',
    masa: 'Counter and reach. Hang back at long-jab range; when they swing, Iai Counter answers.',
    nails: 'Long pokes, low HP. Fight from the tip of the Long Kick and never trade up close.',
    goda: 'Heavy, hard to stagger. Walk through jabs, end chains with the Piston Kick, grab with Steam Press.',
    jin: 'Fastest legs in the cast. Walk in and tap A for long chains; Dragon Flurry breaks pokes; High Score beats jump-ins.' };
  function hhCast(f) { var A = HHA(); return A && A.FIGHT_CAST && A.FIGHT_CAST[f]; }
  function hhSeq(f) { var c = hhCast(f), A = HHA(), q = (c && c.sty && c.sty.seq) || 'ppk', n = A && A.perkOf ? (A.perkOf(f, hhStars(f)).ch | 0) : 0; return { base: q, extra: n }; }
  /* ---- pixel portraits for the rivals (the dialogue bust, 28 px, four greens) ---- */
  var HHU_PT = {}, HHU_G = [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]];
  function hhPtG(npc, cb) { if (HHU_PT[npc] != null) return HHU_PT[npc]; var u = typeof dlgPtUrl === 'function' ? dlgPtUrl(npc) : ''; if (!u) return (HHU_PT[npc] = '');
    HHU_PT[npc] = ''; var im = new Image(); im.onload = function () { try { var n = 28, c = document.createElement('canvas'); c.width = c.height = n; var q = c.getContext('2d'), w = im.naturalWidth, hh = im.naturalHeight;
        q.drawImage(im, w * 0.14, hh * 0.05, w * 0.72, w * 0.72, 0, 0, n, n); var d = q.getImageData(0, 0, n, n), p = d.data, lo = 255, hi = 0, i;
        for (i = 0; i < p.length; i += 4) { var L = (p[i] * 3 + p[i + 1] * 6 + p[i + 2]) / 10; p[i + 3] = L; if (L < lo) lo = L; if (L > hi) hi = L; }
        for (i = 0; i < p.length; i += 4) { var v = (p[i + 3] - lo) / Math.max(1, hi - lo), G = HHU_G[v < 0.22 ? 0 : v < 0.45 ? 1 : v < 0.72 ? 2 : 3]; p[i] = G[0]; p[i + 1] = G[1]; p[i + 2] = G[2]; p[i + 3] = 255; }
        q.putImageData(d, 0, 0); HHU_PT[npc] = c.toDataURL('image/png'); c.width = c.height = 0; if (cb) cb(HHU_PT[npc]); } catch (e) {} }; im.src = u; return ''; }
  /* ---- sound: square blips + the boot chime, through the Kitsune BOY voice ---- */
  function hhBeep(seq) { try { var A = HHA(), c = A && A.actx && A.actx(); if (!c || !A.hhTone) return; var t = c.currentTime + 0.01; seq.forEach(function (n) { A.hhTone(n[0], t + n[1], n[2], 'square', n[3] || 0.035); }); } catch (e) {} }
  function hhBlip(k) { hhBeep({ mv: [[1320, 0, 0.03]], a: [[1760, 0, 0.045], [2350, 0.04, 0.04]], b: [[880, 0, 0.05], [660, 0.045, 0.05]], load: [[150, 0, 0.06, 0.06], [95, 0.05, 0.09, 0.06], [1500, 0.13, 0.03, 0.025]], eject: [[95, 0, 0.05, 0.06], [150, 0.05, 0.08, 0.05]], chime: [[1046, 0, 0.09, 0.04], [2093, 0.1, 0.32, 0.04]] }[k] || []); }
  function hhBlipFor(a, b) { if (a === 'cheat') { var h = hhS(), v = b && b.dataset.v; if (!h.cheats[v]) { hhBlip('b'); return; } hhBlip(h.cOn === v ? 'eject' : 'load'); return; }
    if (a === 'sel') { var hs = hhS(), sv = b && b.dataset.v; hhBlip(hs.unl && hs.unl[sv] ? 'a' : 'b'); return; }
    hhBlip(a === 'tab' ? 'mv' : 'a'); }
  var hhAUp0 = AU.play; AU.play = function (k) { if (k === 'ui_back' && root.__hhB) { root.__hhB = 0; hhBlip('b'); return; } return hhAUp0.apply(this, arguments); };
  /* ---- match: 15% ghost of the last frame on the 1x LCD (two blits of the small LCD canvas, only while playing) ---- */
  var HHU_GH = null, HHU_GHok = false;
  function hhGhostReset() { HHU_GHok = false; }
  function hhGhost(q, st) { if (st !== 'play' || root.FFF_HH_NOGHOST) { HHU_GHok = false; return; } var cv = q.canvas; if (!HHU_GH || HHU_GH.width !== cv.width || HHU_GH.height !== cv.height) { HHU_GH = document.createElement('canvas'); HHU_GH.width = cv.width; HHU_GH.height = cv.height; HHU_GHok = false; }
    if (HHU_GHok) { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 0.15; q.drawImage(HHU_GH, 0, 0); q.restore(); }
    HHU_GH.getContext('2d').drawImage(cv, 0, 0); HHU_GHok = true; }
  /* ---- the shell + LCD ---- */
  function hhShell(inner, hint) { var ck = hhCon();
    return '<div class="gbd"><div class="gbz"><i class="led"></i><span class="bat">BATTERY</span><span class="bl">DOT MATRIX \u00b7 STEREO SOUND</span><div class="gbl" data-con="' + ck + '">' + inner + '</div></div>' +
      '<div class="gbb"><span class="br">Kitsune<i>BOY</i></span><button type="button" class="gcon" data-hg="con" aria-label="Contrast: ' + ck + '"><i></i>' + ck.toUpperCase() + '</button><span class="hint">' + hint + '</span></div></div>'; }
  function hhBlocks(n, on, sk) { var x = ''; for (var i = 0; i < n; i++) x += '<i class="' + (i < on - (sk || 0) ? 'on' : i < on ? 'sk' : '') + '"></i>'; return '<span class="gbk">' + x + '</span>'; }
  function hhFigSel() { var h = hhS(), f = W.hhFig; return HH_FORDER.indexOf(f) >= 0 ? f : h.sel; }
  function hhFigTop(f, view) { var h = hhS(), c = hhCast(f) || {};
    var strip = '<div class="gsel">' + HH_FORDER.map(function (k) { return '<button type="button" class="gt' + (k === f ? ' on' : '') + '" data-hg="fig" data-v="' + k + '" aria-label="' + HH_FIG[k] + '"><img alt="" src="' + hhFigUrl(k, 48, 66, 0.36, true) + '">' + (hhUnseen(k) ? '<u></u>' : '') + (h.sel === k ? '<s>P1</s>' : '') + '<i>' + hhStarTxt(hhStarV(k)) + '</i></button>'; }).join('') + '</div>';
    var mn = '<div class="gmnu">' + [['st', 'STATS'], ['mv', 'MOVES'], ['sk', 'SKILLS']].map(function (v) { return '<button type="button" class="' + (v[0] === view ? 'on' : '') + '" data-hg="fv" data-v="' + v[0] + '">' + v[1] + (v[0] === 'sk' && hhUnseen(f) ? '<em>NEW</em>' : '') + '</button>'; }).join('') + '</div>';
    return strip + '<div class="gnm"><b>' + HH_FIG[f].toUpperCase() + '</b><span>' + hhStarTxt(hhStarV(f)) + '/' + HH_STAR_MAX + '</span></div><div class="gsub">' + String(c.full || '').toUpperCase() + '</div>' + mn; }
  function hhViewStats(f) { var h = hhUi(), c = hhCast(f) || { hp: 100, spd: 100, mv: { su: ['Super'] } }, sq = hhSeq(f), taps = sq.base.length + sq.extra, st = hhStars(f), q = hhQ(f), wl = h.fwl[f], b = hhBoost(st);
    var rt = '<div class="gbar">HP' + hhBlocks(10, Math.round(c.hp / 12)) + '<b>' + c.hp + '</b></div><div class="gbar">SPEED' + hhBlocks(10, Math.round(c.spd / 11.4)) + '<b>' + c.spd + '</b></div><div class="gbar">COMBO' + hhBlocks(10, taps, sq.extra) + '<b>' + taps + '</b></div>' +
      '<div class="gkv"><b>' + (c.role || '') + '</b><br>SUPER <b>' + String(c.mv.su[0]).toUpperCase() + '</b><br>RECORD <b>' + (wl && (wl.w + wl.l) ? wl.w + '\u2013' + wl.l + ' \u00b7 ' + Math.round(100 * wl.w / (wl.w + wl.l)) + '%' : '\u2014') + '</b></div>';
    var x = '<div class="gstv"><div class="gfig"><img alt="" src="' + hhFigUrl(f, 104, 150, 0.8, true) + '"></div><div class="grt">' + rt + '</div></div>';
    x += '<div class="gbox"><h4>\u2605 STAR ' + st + (st < HH_STAR_MAX ? ' \u00b7 ' + q + '/4 TO \u2605' + (st + 1) : ' \u00b7 MAX') + '</h4><div class="gpq">' + [0, 1, 2, 3].map(function (i) { return '<i' + (i < q ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      '<div style="margin-top:5px">BONUS: HP+' + Math.round((b.h - 1) * 100) + '% DMG+' + Math.round((b.k - 1) * 100) + '% SPD+' + Math.round((b.s - 1) * 100) + '%</div><div>GET \u00bc\u2605 FOR EACH FIRST WIN</div></div>';
    x += '<div class="gbox inv"><h4>HOW TO PLAY ' + (f === 'aoi' || f === 'nails' ? 'THEM' : 'HIM') + '</h4>' + (HHU_TIP[f] || '') + '</div>';
    x += h.sel === f ? '<div class="gbring on">P1 \u00b7 BRINGING ' + HH_FIG[f].toUpperCase() + '</div>' : '<button type="button" class="gbring" data-hh="sel" data-v="' + f + '">A \u00b7 BRING ' + HH_FIG[f].toUpperCase() + '</button>';
    return x; }
  function hhViewMoves(f) { var c = hhCast(f); if (!c) return ''; var M = c.mv, sq = hhSeq(f), all = '';
    function pw(d) { return '<span class="gpw">PWR' + hhBlocks(5, Math.max(1, Math.round(d / 34 * 5))) + '</span>'; }
    for (var i = 0; i < sq.extra; i++) all += '<i class="gx">+1</i>'; for (i = 0; i < sq.base.length; i++) all += sq.base[i] === 'k' ? '<i class="k">K</i>' : '<i>A</i>';
    var np = sq.extra + sq.base.split('').filter(function (k) { return k === 'p'; }).length, nk = sq.base.length - sq.base.replace(/k/g, '').length;
    var ctx = M.p[0] + ' x' + np + (nk ? ', ' + M.k[0] + ' ends it' : '') + '.' + (sq.extra ? ' +1 = your skill.' : '');
    var r = '<div class="gmr"><div class="gbtn"><i>A</i><small>TAP x' + (np + nk) + '</small></div><div class="gtx"><b>COMBO CHAIN</b><p>' + ctx + '</p><div class="gtaps">' + all + '</div></div>' + pw(M.k[1]) + '</div>';
    r += '<div class="gmr"><div class="gbtn"><i>B</i><small>TAP</small></div><div class="gtx"><b>' + M.sp[0].toUpperCase() + '</b><p>' + (HHU_MV[M.sp[2]] || '') + '</p></div>' + pw(M.sp[1]) + '</div>';
    r += '<div class="gmr"><div class="gbtn"><i>B</i><small>HOLD \u00bds</small></div><div class="gtx"><b>' + M.spf[0].toUpperCase() + '</b><p>' + (HHU_MV[M.spf[2]] || '') + '</p></div>' + pw(M.spf[1] * 1.25) + '</div>';
    r += '<div class="gmr"><div class="gbtn"><i>B</i><small>BAR FULL</small></div><div class="gtx"><b>' + M.su[0].toUpperCase() + ' \u00b7 SUPER</b><p>' + (HHU_MV[M.su[2]] || '') + '</p></div>' + pw(M.su[1]) + '</div>';
    r += '<div class="gmr"><div class="gbtn"><i class="sq">\u2191</i><small>SWIPE</small></div><div class="gtx"><b>JUMP</b><p>Swipe up anywhere.</p></div></div>';
    r += '<div class="gmr"><div class="gbtn"><i class="sq">\u25a0</i><small>AUTO</small></div><div class="gtx"><b>GUARD</b><p>You block on your own when you are not attacking.</p></div></div>';
    return '<div class="gmv">' + r + '</div>'; }
  function hhViewSkills(f) { var h = hhUi(), st = hhStars(f), r = '', fx = [];
    for (var s = st; s >= 2; s--) { var pk = hhPerk(f, s); if (!pk) continue; var lg = h.slog[f] && h.slog[f][s], who = lg && HH_CH[lg.r] ? (HH_SHORT[lg.r] || HH_CH[lg.r].n).toUpperCase() : '', nw = !h.seen[f + ':' + s];
      r += '<div class="gmr"><span class="gic">' + hhIc(hhPkIc(pk[2])) + '<small>' + hhPkTag(pk[2]) + '</small></span><div class="gtx"><b>' + pk[0].toUpperCase() + '</b><p>' + hhPkPlain(f, pk[2]) + '</p><p class="gwhen">\u2605' + s + ' \u00b7 ' + (who ? 'BEAT ' + who + ' \u00b7 ' + (lg.c === 2 ? 'TOWN' : 'SCHOOL') : 'EARLIER') + '</p></div>' + (nw ? '<span class="gnw">NEW!</span>' : '') + '</div>';
      fx.push(hhPkPlain(f, pk[2]).replace(/\.$/, '')); }
    if (!r) r = '<div class="gnone">No skills yet. Win your first matches with ' + HH_FIG[f] + ' to earn one.</div>';
    if (st < HH_STAR_MAX && hhPerk(f, st + 1)) { var q = hhQ(f); r += '<div class="gmr"><span class="gic l">' + hhIc('q') + '</span><div class="gtx"><b>???</b><p>Win a first match with ' + HH_FIG[f] + ' to reveal it.</p><div class="gpq">' + [0, 1, 2, 3].map(function (i) { return '<i' + (i < q ? ' class="on"' : '') + '></i>'; }).join('') + '</div><p class="gwhen">' + q + '/4 WINS</p></div></div>'; }
    var b = hhBoost(st), bon = st > 1 ? 'star bonus HP/DMG +' + Math.round((b.h - 1) * 100) + '%, SPD +' + Math.round((b.s - 1) * 100) + '%' : '';
    var box = fx.length || bon ? '<div class="gbox inv"><h4>IN YOUR NEXT MATCH</h4>' + fx.concat(bon ? [bon] : []).join(' \u00b7 ') + '</div>' : '';
    return '<div class="gmv">' + r + '</div>' + box; }
  function hhTabFig() { var f = hhFigSel(), v = W.hhFv === 'mv' || W.hhFv === 'sk' ? W.hhFv : 'st', h = hhUi(), body = v === 'mv' ? hhViewMoves(f) : v === 'sk' ? hhViewSkills(f) : hhViewStats(f);
    if (v === 'sk') { var ch = false; for (var s = 2; s <= hhStars(f); s++) if (!h.seen[f + ':' + s]) { h.seen[f + ':' + s] = 1; ch = true; } if (ch) save(); } /* seen once shown; this render still has its NEW tags */
    return hhShell(hhFigTop(f, v) + body, '<s>\u25c0\u25b6</s>FIGHTER<b>A</b>VIEW'); }
  function hhTabRec() { var h = hhUi(), w = h.w | 0, l = h.l | 0, x = '';
    x += '<div class="ggh inv"><span>SCORECARD</span><span>ALL FIGHTERS</span></div><div class="gsc"><div><b>' + w + '</b><small>WINS</small></div><div><b>' + l + '</b><small>LOSSES</small></div><div class="hl"><b>' + (w + l ? Math.round(100 * w / (w + l)) + '%' : '\u2014') + '</b><small>WIN RATE</small></div></div>';
    var rows = '<tr class="hd"><td></td><td>FIGHTER</td><td>\u2605</td><td>WIN%</td><td class="r">W\u2013L</td></tr>', sw = 0, sl = 0;
    HH_FORDER.forEach(function (f) { var q = h.fwl[f] || { w: 0, l: 0 }, n = q.w + q.l; sw += q.w; sl += q.l;
      rows += '<tr><td class="ti"><img alt="" src="' + hhFigUrl(f, 26, 26, 0.16, true) + '"></td><td>' + HH_FIG[f].toUpperCase() + '</td><td>' + hhStarTxt(hhStarV(f)) + '</td><td>' + (n ? hhBlocks(10, Math.round(10 * q.w / n)).replace('gbk', 'gbk gwl') : '<span class="gdim">\u2014</span>') + '</td><td class="r">' + (n ? q.w + '\u2013' + q.l : '\u2014') + '</td></tr>'; });
    x += '<table class="gft">' + rows + '</table>';
    if (w + l > sw + sl) x += '<p class="gdim gpad">Earlier matches (' + (w - sw) + '\u2013' + (l - sl) + ') were not split by fighter.</p>';
    var nx = null;
    function grid(L, t, bet) { var o = '', nb = 0; /* GGD-318: bet = show each beaten rival's rematch bet range (the Ch2 town adults) */ L.forEach(function (k) { var C = HH_CH[k], b = !!h.beat[k], hide = k === 'glitch' && !h.hint && !b; if (b) nb++; else if (!nx && !hide) nx = k; var pt = hide ? '' : hhPtG(C.npc, function (u) { try { document.querySelectorAll('#wpause [data-pt="' + k + '"]').forEach(function (e) { e.style.backgroundImage = 'url(' + u + ')'; }); } catch (e) {} });
        var rq = h.rec && h.rec[k];
        o += '<div class="gpr' + (b ? '' : hide ? ' hid' : ' nu') + '"><i class="pt" data-pt="' + k + '" style="' + (pt ? 'background-image:url(' + pt + ')' : '') + '">' + (hide ? '?' : '') + '</i>' + (b ? '<i class="ck">' + hhIc('check') + '</i>' : hide ? '' : '<i class="ck nw">NEW</i>') + '<b>' + (hide ? '???' : (HH_SHORT[k] || '').toUpperCase()) + '</b><small>' + (rq && (rq.w + rq.l) ? rq.w + '\u2013' + rq.l : '') + '</small>' + (bet && b ? '<small class="gbet">' + (hhMoney(k) ? '\u00a51\u2013' + HH_CAP[k] : 'broke') + '</small>' : '') + '</div>'; });
      return '<div class="ggh"><span>RIVALS \u00b7 ' + t + '</span><span>' + nb + '/' + L.length + '</span></div><div class="gpg">' + o + '</div>'; }
    x += grid(HH_ORDER, 'SCHOOL'); if (hhChap() >= 2) x += grid(HH_ORDER2, 'TOWN', 1);
    if (nx) { var C = HH_CH[nx]; x += '<div class="gbox"><b>NEXT: ' + C.n.toUpperCase() + '</b><br>' + C.where + '<br>' + HH_FIG[C.f] + ' \u00b7 CPU ' + hhStarTxt(C.st) + ' \u00b7 first win = \u00bc\u2605</div>'; }
    else if (h.hint || hhFive() >= 5) x += '<div class="gbox"><b>ALL RIVALS BEATEN.</b> Rematches still take bets.</div>';
    return hhShell(x, '<s>\u25b2\u25bc</s>SCROLL<b>B</b>BACK'); }
  function hhTabCht() { var h = hhS(), ids = hhCheatIds(), own = ids.filter(function (k) { return h.cheats[k]; }), on = h.cOn && h.cheats[h.cOn] && HH_CHEATS[h.cOn] ? h.cOn : '', C = on ? HH_CHEATS[on] : null, used = {}, x = '', tiles = '', n = 0;
    x += '<div class="ggh inv"><span>CARTRIDGE CASE</span><span>' + own.length + '/' + Math.max(4, ids.length) + ' FOUND</span></div>';
    x += '<div class="gcart' + (C ? '' : ' em') + '"><div class="cg"><span>' + (C ? C.n.replace(' ', '<br>') : 'EMPTY') + '</span></div><div class="gtx"><b>' + (C ? 'IN THE HANDHELD' : 'SLOT EMPTY') + '</b><p>' + (C ? (C.body || C.fx) : own.length ? 'Tap a cartridge below to load it.' : 'No cartridges yet. Some players carry cheats.') + '</p>' + (C ? '<button type="button" class="gtk" data-hh="cheat" data-v="' + on + '">B \u00b7 TAKE OUT</button>' : '') + '</div></div>';
    ids.forEach(function (k) { var Q = HH_CHEATS[k]; if (!Q) return; n++; if (Q.lock) used[String(Q.lock).replace(/[. ]+$/, '')] = 1;
      if (!h.cheats[k]) { tiles += '<div class="gcc lk"><span class="cd">? ? ? ?</span><b>LOCKED</b><p>' + (Q.lock || 'Not found yet.') + '</p><i class="lki">' + hhIc('lock') + '</i></div>'; return; }
      tiles += '<button type="button" class="gcc' + (on === k ? ' on' : '') + '" data-hh="cheat" data-v="' + k + '"><span class="cd">' + (Q.cd || 'CODE') + '</span><b>' + Q.n + '</b><p>' + (on === k ? (Q.won || '') : (Q.fx || Q.body) + (on ? ' A: load (swaps out ' + HH_CHEATS[on].n.toLowerCase().replace(/\b\w/g, function (m) { return m.toUpperCase(); }) + ').' : ' A: load.')) + '</p></button>'; });
    for (var i = 0; i < HH_CASE_PADS.length && n < 4; i++) { if (used[String(HH_CASE_PADS[i]).replace(/[. ]+$/, '')]) continue; tiles += '<div class="gcc lk"><span class="cd">? ? ? ?</span><b>LOCKED</b><p>' + HH_CASE_PADS[i] + '</p><i class="lki">' + hhIc('lock') + '</i></div>'; n++; }
    x += '<div class="gcl">' + tiles + '</div>';
    x += '<div class="gbox"><b>ONE CART AT A TIME.</b> Loading one puts the other back in the case.<br>NEXT MATCH: ' + HH_FIG[h.sel].toUpperCase() + ' ' + hhStarTxt(hhStarV(h.sel)) + (C ? ' + ' + C.n : '') + '</div>';
    if (h.rumor) x += '<div class="gbox">K\u014cNO: Heard there\u2019s a tournament at an arcade across town. Real players only.' + (h.tq ? ' (Journal: The Arcade Tournament)' : '') + '</div>';
    return hhShell(x, '<b>A</b>LOAD<b>B</b>TAKE OUT'); }
  /* ---- the pane: four tabs; Play is the old pane with the new tab bar ---- */
  function hhTabs(tab) { var h = hhUi(), nu = hhUnseenAll(), nc = Object.keys(h.cheats).filter(function (k) { return h.cheats[k]; }).length;
    return '<div class="ph-tabs hh4" role="tablist">' + [['play', 'Play', ''], ['fig', 'Fighters', nu ? 'NEW' : ''], ['rec', 'Records', ''], ['cht', 'Cheats', nc ? String(nc) : '']].map(function (t) { return '<button type="button" data-hh="tab" data-v="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '>' + t[1] + (t[2] ? '<em' + (t[2] === 'NEW' ? ' class="nw"' : '') + '>' + t[2] + '</em>' : '') + '</button>'; }).join('') + '</div>'; }
  /* ---- Play: Game Boy character select (gb_play_select, picked by Ernest). FFF_HH_OLDPLAY = 1 brings back the old pane. ---- */
  var HHU_CART = '<svg viewBox="0 0 12 14" class="hpx-ci" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h9l3 3v11H0z" fill="currentColor"/><path d="M2 2h7v5H2z" fill="#9bbc0f"/><path d="M2 10h1v2H2zM4 10h1v2H4zM6 10h1v2H6zM8 10h1v2H8z" fill="#8bac0f"/></svg>';
  function hhLockWhy(f) { var h = hhS(), src = HH_ORDER.filter(function (k) { return HH_CH[k].f === f && k !== 'yuto'; })[0];
    if (typeof libLostId === 'function' && HH_CH[src] && HH_CH[src].npc && libLostId(HH_CH[src].npc)) return 'GONE \u00b7 SENT TO THE GYM';
    return 'BEAT ' + (src === 'glitch' && hhFive() < 5 ? '???' : HH_CH[src] ? HH_CH[src].n.split(' ')[1].toUpperCase() : '???') + ' TO UNLOCK'; }
  function hhPlayCur() { var h = hhS(), c = W.hhCur; if (HH_FORDER.indexOf(c) < 0) c = W.hhCur = h.sel; return c; }
  function hhTabPlay() { var h = hhUi(), cur = hhPlayCur(), x = '<div class="hpx-bar"><span>PLAYER SELECT</span><span>PICK ONE</span></div><div class="hpx-g" role="listbox" aria-label="Pick a fighter to bring">';
    HH_FORDER.forEach(function (f) { var u = !!h.unl[f], on = f === cur, p1 = f === h.sel;
      x += '<button type="button" class="hpx-c' + (on ? ' cur' : '') + (p1 ? ' p1' : '') + (u ? '' : ' lk') + '" data-hh="sel" data-v="' + f + '" role="option" aria-selected="' + (p1 ? 'true' : 'false') + '" aria-label="' + (u ? HH_FIG[f] : 'Locked fighter') + '">' +
        '<img alt="" src="' + hhFigUrl(f, 74, 102, 0.55, true) + '">' + (p1 ? '<span class="hpx-p1">P1</span>' : '') + (u ? '' : '<span class="hpx-lk">' + hhIc('lock') + '</span>') +
        '<i>' + (u ? HH_FIG[f].toUpperCase() + ' ' + hhStarTxt(hhStarV(f)) : '???') + '</i>' + (on ? '<span class="hpx-cur" aria-hidden="true"><b></b><b></b><b></b><b></b></span>' : '') + '</button>'; });
    x += '</div>';
    var u = !!h.unl[cur], st = hhStars(cur), mx = st >= HH_STAR_MAX, q = hhQ(cur), wl = h.fwl[cur], nx = mx ? null : hhPerk(cur, st + 1), pk = st >= 2 ? hhPerk(cur, st) : null, seg = '';
    for (var i = 0; i < 4; i++) seg += '<i' + (i < q ? ' class="on"' : '') + '></i>';
    x += '<div class="hpx-i"><div class="t"><b>' + (u ? HH_FIG[cur].toUpperCase() : '???') + '</b><span>' + (u ? hhStarTxt(hhStarV(cur)) + '/' + HH_STAR_MAX : '') + '</span></div>';
    if (!u) x += '<div class="r">' + hhLockWhy(cur) + '</div>';
    else x += '<div class="r">' + (mx ? '<span>MAX \u2605' + HH_STAR_MAX + '</span>' : '<span>NEXT \u2605' + (st + 1) + ': ' + (HH_NEXT_HIDE || !nx ? '???' : String(nx[0]).toUpperCase()) + '</span><span class="hpx-s">' + seg + '</span><span>' + q + '/4</span>') +
      '<span class="wl">W\u2013L ' + (wl ? (wl.w | 0) + '\u2013' + (wl.l | 0) : '\u2014') + '</span></div>' + (pk ? '<div class="pk">\u2605' + st + ' ' + String(pk[0]).toUpperCase() + ' \u00b7 ' + (cur === h.sel ? 'BRINGING' : 'A: BRING') + '</div>' : '<div class="pk">' + (cur === h.sel ? 'BRINGING' : 'A: BRING') + ' \u00b7 \u00bc\u2605 PER FIRST WIN</div>');
    x += '</div>';
    var own = Object.keys(h.cheats).filter(function (k) { return h.cheats[k]; }).length, C = h.cOn && h.cheats[h.cOn] && HH_CHEATS[h.cOn];
    x += '<div class="hpx-v"><button type="button" class="go" data-hh="cpu" aria-label="Play VS CPU"><b><u>\u25b6</u>VS CPU</b><small>PRACTICE \u00b7 NO \u2605 \u00b7 NO \u00a5</small></button>' +
      '<button type="button" class="ck' + (C ? '' : ' em') + '" data-hh="tab" data-v="cht" aria-label="Cartridge case"><span>CART<br>' + (C ? C.n.toUpperCase() : own ? 'EMPTY' : 'NONE') + '</span>' + HHU_CART + '</button></div>';
    var l = hhCondLevel(), cx = COND.unlock[l], top = l >= COND.unlock.length;
    x += '<div class="hpx-cd"><span>SPIRIT COND. ' + (l ? HH_ROMAN[l] : '\u2013') + '</span><span>POOL ' + hhStarTxt(hhPoolV()) + (top ? ' \u00b7 MAX' : ' / \u2605' + cx) + '</span></div>';
    return hhShellPlay(x); }
  function hhShellPlay(inner) { var ck = hhCon();
    return '<div class="gbd hpx"><div class="gbz"><i class="led"></i><span class="bat">BATTERY</span><span class="bl">DOT MATRIX \u00b7 STEREO SOUND</span><div class="gbl" data-con="' + ck + '">' + inner + '</div></div>' +
      '<div class="gbb"><span class="br">Kitsune<i>BOY</i></span><button type="button" class="gcon" data-hg="con" aria-label="Contrast: ' + ck + '"><i></i>' + ck.toUpperCase() + '</button><span class="hpx-tag">SH\u014cNEN SHOWDOWN</span></div>' +
      '<div class="hpx-ctl"><span class="hpx-dp"><button type="button" data-hg="cur" data-v="u" aria-label="Cursor up"></button><button type="button" data-hg="cur" data-v="l" aria-label="Cursor left"></button><button type="button" data-hg="cur" data-v="r" aria-label="Cursor right"></button><button type="button" data-hg="cur" data-v="d" aria-label="Cursor down"></button></span><span class="hpx-lb" style="left:14px;top:92px">\u271a PICK</span>' +
      '<button type="button" class="hpx-pl" style="left:112px" data-hh="tab" data-v="cht" aria-label="Select: cartridge case"></button><button type="button" class="hpx-pl" style="left:160px" data-hh="cpu" aria-label="Start: VS CPU"></button>' +
      '<span class="hpx-lb" style="left:110px;top:92px">SELECT</span><span class="hpx-lb" style="left:156px;top:92px">START \u00b7 VS CPU</span>' +
      '<button type="button" class="hpx-ab" style="right:56px;top:34px" data-hg="pb" aria-label="B: back">B</button><button type="button" class="hpx-ab" style="right:8px;top:12px" data-hg="pa" aria-label="A: bring this fighter">A</button>' +
      '<span class="hpx-lb" style="right:56px;top:82px;width:40px;text-align:center">B BACK</span><span class="hpx-lb" style="right:8px;top:60px;width:40px;text-align:center">A SELECT</span></div></div>'; }
  function hhCurMove(d) { var i = HH_FORDER.indexOf(hhPlayCur()), n = HH_FORDER.length, c = 3;
    if (d === 'l') i = (i + n - 1) % n; else if (d === 'r') i = (i + 1) % n; else if (d === 'u' || d === 'd') i = (i + c) % n;
    W.hhCur = HH_FORDER[i]; }
  var hhPane0 = hhPane; hhPane = function () { var tab = W.hhTab === 'riv' ? 'rec' : W.hhTab; if (['fig', 'rec', 'cht'].indexOf(tab) < 0) tab = 'play'; W.hhTab = tab;
    var x; if (tab === 'play' && !root.FFF_HH_OLDPLAY) { x = hhTabs('play') + hhTabPlay(); }
    else if (tab === 'play') { W.hhTab = 'play'; x = hhPane0(); var i = x.indexOf('<div class="ph-tabs"'), j = i >= 0 ? x.indexOf('</div>', i) + 6 : -1; x = (j > 0 ? hhTabs('play') + x.slice(j) : x).replace('<i></i>RIVALS ', '<i></i>RECORDS ');
      x = x.replace('<div class="hh-ab">', '<span class="hh-hint">A \u00b7 VS CPU</span><div class="hh-ab">'); }
    else x = hhTabs(tab) + (tab === 'fig' ? hhTabFig() : tab === 'rec' ? hhTabRec() : hhTabCht());
    return '<div class="hhu" data-con="' + hhCon() + '">' + x + '</div>'; };
  /* ---- clicks for the new controls, the boot logo, the B blip on Back ---- */
  var hhClk1 = phClicks; phClicks = function (o, tab) { hhClk1.apply(this, arguments); if (tab !== 'hh') return;
    o.querySelectorAll('[data-hg]').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); var a = b.dataset.hg, v = b.dataset.v;
      if (a === 'cur') { hhBlip('mv'); hhCurMove(v); }
      else if (a === 'pa') { var t = o.querySelector('.hpx-c[data-v="' + hhPlayCur() + '"]'); if (t) t.click(); return; }
      else if (a === 'pb') { var bb = o.querySelector('.ph-back'); if (bb) bb.click(); return; }
      else if (a === 'fig') { hhBlip('mv'); W.hhFig = v; }
      else if (a === 'fv') { hhBlip('mv'); W.hhFv = v; }
      else if (a === 'con') { var L = ['light', 'normal', 'dark'], k = L[(L.indexOf(hhCon()) + 1) % 3]; ST.set.hhCon = k; try { SAVE.hhCon = k; save(); localStorage.setItem('fff_set', JSON.stringify(ST.set)); } catch (eS) {} hhBlip('a'); hhEv('menu:con:' + k); }
      hhEv('menu:' + a + ':' + (v || '')); pause('hh'); }); });
    var pg = o.querySelector('.hpx-g'); if (pg) pg.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.hpx-c'); if (c) W.hhCur = c.dataset.v; }, true); /* capture: the cursor follows a tap before the bring handler re-renders */
    var bk = o.querySelector('.ph-back'); if (bk) bk.addEventListener('click', function () { root.__hhB = 1; setTimeout(function () { root.__hhB = 0; }, 400); }, true);
    if (!root.__hhBoot) { root.__hhBoot = 1; var L = o.querySelector('.hh-lcd, .gbl'); if (L) { var ov = document.createElement('div'); ov.className = 'hhboot'; ov.innerHTML = '<b>Kitsune<i>BOY</i></b><small>\u00ae KITSUNE SOFT</small>'; L.appendChild(ov);
        /* CSS-timed, not setTimeout: the Menu hold parks timers made before it engages. animationend drives the chime (logo lands) and the removal. */
        var gone = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); };
        ov.addEventListener('animationend', function (e) { if (e.animationName === 'hhbootd') hhBlip('chime'); else if (e.animationName === 'hhbootx') gone(); });
        ov.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); gone(); hhEv('boot:skip'); }, true); hhEv('boot:logo'); } } };
  var HHU_CSS = "#wpause.ph.hh .ph-tabs.hh4{gap:6px}\n#wpause.ph.hh .ph-tabs.hh4 button{padding-left:4px;padding-right:4px;font-size:15px;white-space:nowrap}\n#wpause.ph.hh .ph-tabs.hh4 button em{margin-left:4px;padding:1px 6px}\n#wpause.ph.hh .ph-tabs.hh4 button em.nw{background:#f2b632;color:#3a2600;font:900 10px/1.5 system-ui;letter-spacing:.04em}\n.hh-lcd:after{background:repeating-linear-gradient(0deg,rgba(15,56,15,.08) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(15,56,15,.05) 0 1px,transparent 1px 3px)}\n.hh-ctl .hh-hint{position:absolute;left:50%;top:24px;transform:translateX(-50%);color:#4a5262;font:800 9.5px/1 system-ui;letter-spacing:.06em;white-space:nowrap}\n.hhu[data-con=light] .hh-lcd,.hhu[data-con=light] .gbl{filter:brightness(1.1) saturate(.8) contrast(.86)}\n.hhu[data-con=dark] .hh-lcd,.hhu[data-con=dark] .gbl{filter:brightness(.86) contrast(1.18)}\n.hhboot{position:absolute;inset:0;z-index:3;animation:hhbootx 0s linear 1.5s forwards;background:#9bbc0f;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#0f380f;cursor:pointer}\n.hhboot b{font:italic 900 24px/1 Georgia,serif;color:#0f380f;animation:hhbootd .76s steps(9,end) both}.hhboot b i{font:900 22px/1 system-ui;font-style:normal;margin-left:4px;letter-spacing:.05em}\n.hhboot small{margin-top:8px;font:800 10px/1 \"Courier New\",monospace;color:#306230;visibility:hidden;animation:hhbooti 0s linear .76s forwards}\n@keyframes hhbootd{from{transform:translateY(-140px)}to{transform:translateY(0)}}@keyframes hhbooti{to{visibility:visible}}@keyframes hhbootx{to{visibility:hidden}}\n.gbd{position:relative;margin:2px 0 10px;padding:9px 9px 8px;border-radius:18px 18px 40px 18px;background:linear-gradient(180deg,#ece6d6,#d9d1bd);box-shadow:inset 0 0 0 2px #1b2a3c,inset 0 -6px 0 rgba(0,0,0,.08),0 8px 18px rgba(0,0,0,.3)}\n.gbz{position:relative;padding:16px 9px 9px 20px;border-radius:10px 10px 26px 10px;background:#4a5262;box-shadow:inset 0 0 0 2px #1b2a3c}\n.gbz .led{position:absolute;left:7px;top:52px;width:7px;height:7px;border-radius:50%;background:#ff3a4a;box-shadow:0 0 5px #ff3a4a}\n.gbz .bat{position:absolute;left:3px;top:64px;color:#b8c0d0;font:800 6px/1 system-ui;letter-spacing:.04em;writing-mode:vertical-rl;transform:rotate(180deg)}\n.gbz .bl{position:absolute;left:20px;right:9px;top:4px;text-align:center;color:#b8c0d0;font:800 7.5px/1 system-ui;letter-spacing:.06em}\n.gbl{position:relative;border-radius:4px;background:#9bbc0f;box-shadow:inset 0 0 0 2px #306230;overflow:hidden;color:#0f380f;font-family:\"Courier New\",monospace;padding:8px 9px 9px;text-align:left}\n.gbl:after{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(15,56,15,.08) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(15,56,15,.05) 0 1px,transparent 1px 3px);pointer-events:none;z-index:2}\n#wpause .hhu .gbl button{font:inherit;color:inherit;background:none;border:0;padding:0;text-align:inherit;cursor:pointer}\n.gbb{display:flex;align-items:center;margin:6px 4px 0;gap:8px}\n.gbb .br{color:#1b2a3c;font:italic 900 15px/1 Georgia,serif;white-space:nowrap}.gbb .br i{font:900 15px/1 system-ui;color:#1f7a72;margin-left:3px;font-style:normal;letter-spacing:.05em}\n.gbb .hint{margin-left:auto;font:800 10px/1 system-ui;color:#4a5262;letter-spacing:.03em;white-space:nowrap}\n.gbb .hint b{display:inline-block;width:17px;height:17px;border-radius:50%;background:#a3324a;color:#f6e9ec;font:900 9px/17px system-ui;text-align:center;margin:0 3px 0 6px;box-shadow:0 0 0 1.5px #1b2a3c}\n.gbb .hint s{display:inline-block;text-decoration:none;width:17px;height:17px;border-radius:3px;background:#1b2a3c;color:#d9d1bd;font:900 9px/17px system-ui;text-align:center;margin-right:3px}\n.gcon{display:flex;align-items:center;gap:4px;height:24px;padding:0 7px;border:0;border-radius:12px;background:#cfc7b2;color:#3a4252;font:900 9px/1 system-ui;letter-spacing:.05em;box-shadow:inset 0 0 0 1.5px #9a927e;cursor:pointer}\n.gcon i{width:11px;height:11px;border-radius:50%;background:linear-gradient(90deg,#0f380f 50%,#9bbc0f 50%);box-shadow:0 0 0 1.5px #1b2a3c}\n.gpi{display:block;width:100%;height:auto}\n.gsel{display:flex;gap:3px}\n.gsel .gt{position:relative;flex:1;height:70px;border-radius:3px;background:#76a418;box-shadow:inset 0 0 0 1.5px #306230;overflow:hidden}\n.gsel .gt img{position:absolute;left:50%;top:0;width:48px;height:66px;transform:translateX(-50%);image-rendering:pixelated}\n#wpause .hhu .gsel .gt.on{background:#76a418 !important;color:#0f380f !important;box-shadow:inset 0 0 0 3px #0f380f !important}\n.gsel .gt i{position:absolute;left:0;right:0;bottom:0;background:#9bbc0f;font:900 10.5px/13px \"Courier New\",monospace;text-align:center;font-style:normal;border-top:1.5px solid #306230}\n.gsel .gt.on i{background:#0f380f;color:#9bbc0f;border-top-color:#0f380f}\n.gsel .gt u{position:absolute;right:3px;top:3px;width:7px;height:7px;background:#0f380f;text-decoration:none}\n.gsel .gt s{position:absolute;left:3px;top:3px;background:#0f380f;color:#9bbc0f;text-decoration:none;font:900 8px/1 \"Courier New\",monospace;padding:1px 2px}\n.gnm{display:flex;align-items:flex-end;margin-top:8px}.gnm b{font:900 21px/1 \"Courier New\",monospace;text-shadow:1px 1px 0 #8bac0f}.gnm span{margin-left:auto;font:900 15px/1 \"Courier New\",monospace}\n.gsub{font:800 11.5px/1.2 \"Courier New\",monospace;color:#306230;margin-top:3px}\n.gmnu{display:flex;gap:4px;margin-top:8px;padding:3px;border-radius:3px;box-shadow:inset 0 0 0 1.5px #306230}\n.gmnu button{flex:1;text-align:center;font:900 13.5px/28px \"Courier New\",monospace;border-radius:2px;position:relative}\n#wpause .hhu .gmnu button.on{background:#0f380f !important;color:#9bbc0f !important;box-shadow:none !important}\n.gmnu em{font-style:normal;position:absolute;right:3px;top:-6px;background:#0f380f;color:#9bbc0f;font:900 8.5px/1 \"Courier New\",monospace;padding:2px 3px;box-shadow:0 0 0 1.5px #9bbc0f}\n#wpause .hhu .gmnu button.on em{background:#9bbc0f;color:#0f380f;box-shadow:0 0 0 1.5px #0f380f}\n.gstv{display:flex;gap:9px;margin-top:9px}\n.gfig{flex:0 0 104px;height:150px;border-radius:3px;background:#76a418;box-shadow:inset 0 0 0 1.5px #306230;overflow:hidden}.gfig img{display:block;width:104px;height:150px;image-rendering:pixelated}\n.grt{flex:1;min-width:0}\n.gbar{display:grid;grid-template-columns:52px 1fr 30px;align-items:center;gap:4px;font:900 12px/1 \"Courier New\",monospace;margin-bottom:8px}.gbar b{text-align:right}\n.gbk{display:flex;gap:2px}.gbk i{flex:1;height:9px;background:#8bac0f;box-shadow:inset 0 0 0 1px #306230}.gbk i.on{background:#0f380f;box-shadow:none}.gbk i.sk{background:#306230;box-shadow:none}\n.gkv{font:800 12px/1.4 \"Courier New\",monospace}.gkv b{font-weight:900}\n.gbox{margin-top:8px;padding:6px 7px;border-radius:3px;box-shadow:inset 0 0 0 1.5px #306230;font:800 12px/1.35 \"Courier New\",monospace}\n.gbox.inv{background:#0f380f;color:#9bbc0f;box-shadow:none}.gbox h4{font:900 12px/1 \"Courier New\",monospace;letter-spacing:.06em;margin:0 0 4px}\n.gbring{display:block;width:100%;margin-top:8px;padding:6px;border-radius:3px;text-align:center !important;font:900 13px/1 \"Courier New\",monospace !important;box-shadow:inset 0 0 0 2px #0f380f}\n#wpause .hhu .gbring.on{background:#306230 !important;color:#9bbc0f !important;box-shadow:none !important}\n.gpq{display:flex;gap:3px;margin-top:4px}.gpq i{width:26px;height:8px;background:#8bac0f;box-shadow:inset 0 0 0 1px #306230}.gpq i.on{background:#0f380f;box-shadow:none}\n.gmv{margin-top:4px}\n.gmr{display:flex;gap:8px;align-items:flex-start;padding:5px 0;border-bottom:2px dotted #306230}.gmr:last-child{border-bottom:0}\n.gbtn{flex:0 0 auto;width:42px;text-align:center}\n.gbtn i{display:inline-block;width:24px;height:24px;border-radius:50%;background:#0f380f;color:#9bbc0f;font:900 13px/24px \"Courier New\",monospace;font-style:normal}.gbtn i.sq{border-radius:3px}\n.gbtn small{display:block;margin-top:2px;font:900 9.5px/1.05 \"Courier New\",monospace;color:#306230}\n.gtx{flex:1;min-width:0}.gtx b{display:block;font:900 13.5px/1.1 \"Courier New\",monospace}.gtx p{margin:2px 0 0;font:800 11.5px/1.25 \"Courier New\",monospace;color:#1e4a1e}\n.gtx p.gwhen{color:#306230}\n.gpw{flex:0 0 auto;width:40px;font:900 9px/1 \"Courier New\",monospace;text-align:right}.gpw .gbk{gap:1px;margin-top:3px}.gpw .gbk i{height:6px}\n.gtaps{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}.gtaps i{width:18px;height:18px;border-radius:50%;background:#0f380f;color:#9bbc0f;font:900 10px/18px \"Courier New\",monospace;text-align:center;font-style:normal}\n.gtaps i.k{border-radius:3px}.gtaps i.gx{background:#9bbc0f;color:#0f380f;box-shadow:inset 0 0 0 2px #0f380f}\n.gic{flex:0 0 auto;width:40px;padding:5px 6px 3px;border-radius:3px;background:#0f380f;color:#9bbc0f;text-align:center}\n.gic small{display:block;margin-top:3px;font:900 9.5px/1 \"Courier New\",monospace}\n.gic.l{background:#8bac0f;color:#0f380f;box-shadow:inset 0 0 0 1.5px #306230;padding:7px 8px}\n.gnw{flex:0 0 auto;background:#0f380f;color:#9bbc0f;font:900 10px/1 \"Courier New\",monospace;padding:3px 4px}\n.gnone{padding:8px 0;font:800 12px/1.3 \"Courier New\",monospace}\n.ggh{display:flex;justify-content:space-between;font:900 11px/1 \"Courier New\",monospace;letter-spacing:.05em;margin-top:9px}.ggh:first-child{margin-top:0}\n.ggh.inv{background:#0f380f;color:#9bbc0f;padding:3px 4px}\n.gsc{display:flex;margin-top:6px}.gsc div{flex:1;text-align:center}.gsc b{display:block;font:900 30px/1 \"Courier New\",monospace}.gsc small{font:900 10.5px \"Courier New\",monospace;letter-spacing:.05em}\n.gsc div.hl b{background:#0f380f;color:#9bbc0f;padding:2px 0;margin:0 3px}\n.gft{width:100%;border-collapse:collapse;font:900 12px/1 \"Courier New\",monospace;margin-top:4px}\n.gft td{padding:3px 2px;border-bottom:2px dotted #306230;vertical-align:middle}.gft tr:last-child td{border-bottom:0}.gft td.r{text-align:right}\n.gft .hd td{font-size:9.5px;color:#306230;border-bottom:2px solid #306230}\n.gft td.ti{width:30px}.gft td.ti img{display:block;width:26px;height:26px;background:#76a418;box-shadow:inset 0 0 0 1px #306230;image-rendering:pixelated}\n.gwl{width:58px;gap:1px}.gwl i{height:8px}\n.gdim{color:#306230}.gpad{margin:4px 0 0;font:800 11px/1.25 \"Courier New\",monospace}\n.gpg{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-top:5px}\n.gpr{text-align:center;position:relative}\n.gpr .pt{display:block;width:44px;height:44px;margin:0 auto;background:#8bac0f center/cover no-repeat;image-rendering:pixelated;box-shadow:0 0 0 2px #0f380f;font:900 20px/44px Georgia,serif;font-style:normal;color:#306230}\n.gpr.nu .pt{box-shadow:0 0 0 2px #0f380f,0 0 0 4px #9bbc0f,0 0 0 5.5px #0f380f}\n.gpr b{display:block;margin-top:4px;font:900 10.5px/1 \"Courier New\",monospace}.gpr small{display:block;margin-top:2px;font:800 9.5px/1 \"Courier New\",monospace;color:#306230;min-height:9px}\n.gpr small.gbet{min-height:0;margin-top:1px;color:#0f380f;white-space:nowrap;overflow:hidden}\n.gpg .gpr{min-width:0}\n.gpr .ck{position:absolute;right:-1px;top:-3px;width:15px;height:15px;padding:2px;background:#0f380f;color:#9bbc0f;font-style:normal}\n.gpr .ck.nw{width:auto;padding:0 2px;font:900 8.5px/15px \"Courier New\",monospace}\n.gcart{display:flex;gap:9px;align-items:center;margin-top:6px;padding:8px;border-radius:3px;background:#0f380f;color:#9bbc0f}\n.gcart .cg{flex:0 0 auto;width:62px;height:70px;position:relative;background:#8bac0f;border-radius:3px 9px 3px 3px;box-shadow:inset 0 0 0 2px #306230}\n.gcart .cg:before{content:\"\";position:absolute;left:8px;right:8px;top:9px;height:30px;background:#9bbc0f;box-shadow:inset 0 0 0 2px #0f380f}\n.gcart .cg span{position:absolute;left:8px;right:8px;top:14px;text-align:center;font:900 9px/1.1 \"Courier New\",monospace;color:#0f380f}\n.gcart .cg:after{content:\"\";position:absolute;left:12px;right:12px;bottom:6px;height:8px;background:repeating-linear-gradient(90deg,#306230 0 3px,transparent 3px 6px)}\n.gcart.em .cg{background:#306230;box-shadow:inset 0 0 0 2px #8bac0f}.gcart.em .cg:before{background:#306230;box-shadow:inset 0 0 0 2px #8bac0f}.gcart.em .cg span{color:#8bac0f}\n.gcart .gtx b{font-size:15px}.gcart .gtx p{color:#9bbc0f}\n.gtk{display:inline-block;margin-top:6px;background:#9bbc0f !important;color:#0f380f !important;font:900 10.5px/1 \"Courier New\",monospace !important;padding:4px 5px !important}\n.gcl{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}\n.gcc{min-height:92px;padding:6px !important;border-radius:3px;box-shadow:inset 0 0 0 1.5px #306230;position:relative;display:block;width:100%;text-align:left}\n.gcc .cd{display:inline-block;background:#0f380f;color:#9bbc0f;font:900 10px/1 \"Courier New\",monospace;padding:3px 4px;letter-spacing:.06em}\n.gcc b{display:block;margin-top:5px;font:900 13px/1.05 \"Courier New\",monospace}.gcc p{margin:3px 0 0;font:800 10.5px/1.2 \"Courier New\",monospace;color:#1e4a1e}\n#wpause .hhu .gcc.on{background:none !important;color:#0f380f !important;box-shadow:inset 0 0 0 3px #0f380f !important}\n#wpause .hhu .gcc.on:after{content:\"IN SLOT\";position:absolute;right:5px;top:5px;font:900 9px/1 \"Courier New\",monospace;background:#9bbc0f;color:#0f380f;box-shadow:0 0 0 1.5px #0f380f;padding:2px 3px}\n.gcc.lk{background:#8bac0f}.gcc.lk b{color:#306230}\n.gcc .lki{position:absolute;right:6px;bottom:6px;width:21px;color:#306230}\n#wpause .hhu .gmnu button{text-align:center;font:900 13.5px/28px \"Courier New\",monospace}\n#wpause .hhu .gcc{display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start}\n.hpx .hpx-bar{display:flex;justify-content:space-between;background:#0f380f;color:#9bbc0f;font:900 11px/1 \"Courier New\",monospace;letter-spacing:.05em;padding:3px 4px}\n.hpx .hpx-g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:7px}\n#wpause .hhu .hpx .hpx-c{position:relative;display:block;width:100%;height:126px;padding:0;background:#76a418 !important;color:#0f380f !important;box-shadow:inset 0 0 0 1.5px #306230 !important;border-radius:2px;overflow:visible;text-align:center}\n.hpx .hpx-c img{position:absolute;left:50%;top:4px;width:74px;height:102px;transform:translateX(-50%);image-rendering:pixelated;pointer-events:none}\n.hpx .hpx-c i{position:absolute;left:0;right:0;bottom:0;background:#8bac0f;border-top:1.5px solid #306230;font:900 9.5px/15px \"Courier New\",monospace;text-align:center;font-style:normal;white-space:nowrap;overflow:hidden}\n#wpause .hhu .hpx .hpx-c.p1{box-shadow:inset 0 0 0 3px #0f380f !important}.hpx .hpx-c.p1 i{background:#0f380f;color:#9bbc0f;border-top-color:#0f380f}\n.hpx .hpx-c.lk img{filter:brightness(.4) contrast(1.3)}\n.hpx .hpx-lk{position:absolute;left:50%;top:40px;width:22px;transform:translateX(-50%);color:#9bbc0f}\n.hpx .hpx-p1{position:absolute;left:50%;transform:translateX(-50%);top:0;background:#0f380f;color:#9bbc0f;font:900 9px/1 \"Courier New\",monospace;padding:2px 3px}\n.hpx .hpx-cur{position:absolute;inset:-4px;pointer-events:none;animation:hpxblk 1s steps(1,end) infinite}\n.hpx .hpx-cur b{position:absolute;z-index:2;width:16px;height:16px;border:0 solid #0f380f}\n.hpx .hpx-cur b:nth-child(1){left:0;top:0;border-width:4px 0 0 4px}.hpx .hpx-cur b:nth-child(2){right:0;top:0;border-width:4px 4px 0 0}\n.hpx .hpx-cur b:nth-child(3){left:0;bottom:0;border-width:0 0 4px 4px}.hpx .hpx-cur b:nth-child(4){right:0;bottom:0;border-width:0 4px 4px 0}\n@keyframes hpxblk{50%{visibility:hidden}}\n@media (prefers-reduced-motion:reduce){.hpx .hpx-cur{animation:none}}\n.hpx .hpx-i{margin-top:8px;padding:6px 7px;background:#0f380f;color:#9bbc0f;border-radius:2px;font-family:\"Courier New\",monospace;min-height:66px}\n.hpx .hpx-i .t{display:flex;align-items:baseline}.hpx .hpx-i .t b{font:900 18px/1 \"Courier New\",monospace}.hpx .hpx-i .t span{margin-left:auto;font:900 14px/1 \"Courier New\",monospace}\n.hpx .hpx-i .r{display:flex;align-items:center;gap:6px;margin-top:6px;font:900 11px/1 \"Courier New\",monospace;white-space:nowrap}\n.hpx .hpx-i .pk{margin-top:6px;font:800 10px/1.1 \"Courier New\",monospace;color:#8bac0f}\n.hpx .hpx-s{display:flex;gap:2px}.hpx .hpx-s i{width:20px;height:8px;box-shadow:inset 0 0 0 1.5px #8bac0f}.hpx .hpx-s i.on{background:#9bbc0f;box-shadow:none}\n.hpx .hpx-i .wl{margin-left:auto}\n.hpx .hpx-v{display:flex;align-items:stretch;gap:6px;margin-top:7px}\n#wpause .hhu .hpx .hpx-v button{background:none !important;color:#0f380f !important;box-shadow:inset 0 0 0 2px #0f380f !important;border-radius:2px;padding:5px 6px;text-align:left}\n.hpx .hpx-v .go{flex:1}.hpx .hpx-v .go b{display:block;font:900 17px/1 \"Courier New\",monospace}.hpx .hpx-v .go u{text-decoration:none;display:inline-block;width:13px;animation:hpxblk 1s steps(1,end) infinite}\n.hpx .hpx-v .go small{display:block;margin-top:3px;font:800 10px/1 \"Courier New\",monospace;color:#306230}\n.hpx .hpx-v .ck{flex:0 0 auto;display:flex;align-items:center;gap:5px;font:900 10px/1.1 \"Courier New\",monospace;text-align:right !important}\n.hpx .hpx-v .ck.em .hpx-ci{color:#306230}.hpx .hpx-ci{width:20px;height:24px;display:block;color:#0f380f}\n.hpx .hpx-cd{display:flex;justify-content:space-between;margin-top:6px;padding:3px 4px;border-top:2px dotted #306230;font:900 10.5px/1.2 \"Courier New\",monospace}\n.hpx .gbb .hpx-tag{margin-left:auto;font:900 8px/1 system-ui;color:#4a5262;letter-spacing:.08em;white-space:nowrap}\n.hpx .hpx-ctl{position:relative;height:112px;margin:4px 6px 0}\n.hpx .hpx-dp{position:absolute;left:8px;top:14px;width:70px;height:70px}\n.hpx .hpx-dp:before,.hpx .hpx-dp:after{content:\"\";position:absolute;background:#1b2a3c;border-radius:3px;pointer-events:none}\n.hpx .hpx-dp:before{left:24px;top:0;width:22px;height:70px}.hpx .hpx-dp:after{left:0;top:24px;width:70px;height:22px}\n#wpause .hhu .hpx .hpx-dp button{position:absolute;z-index:1;width:26px;height:26px;padding:0;background:none !important;box-shadow:none !important;border:0}\n.hpx .hpx-dp button[data-v=u]{left:22px;top:-2px}.hpx .hpx-dp button[data-v=d]{left:22px;bottom:-2px}.hpx .hpx-dp button[data-v=l]{left:-2px;top:22px}.hpx .hpx-dp button[data-v=r]{right:-2px;top:22px}\n.hpx .hpx-lb{position:absolute;font:900 9px/1 system-ui;color:#4a5262;letter-spacing:.06em;white-space:nowrap;pointer-events:none}\n#wpause .hhu .hpx .hpx-ab{position:absolute;width:40px;height:40px;padding:0;border-radius:50%;background:#a3324a !important;box-shadow:0 0 0 2px #1b2a3c,inset 0 -3px 0 rgba(0,0,0,.2) !important;color:#f6e9ec !important;font:900 15px/40px system-ui;text-align:center}\n#wpause .hhu .hpx .hpx-pl{position:absolute;top:70px;width:38px;height:11px;padding:0;border-radius:6px;background:#8a8f99 !important;box-shadow:0 0 0 1.5px #1b2a3c !important;transform:rotate(-25deg)}\n#wpause .hhu .hpx .hpx-v .ck{font:900 10px/1.15 \"Courier New\",monospace}";
  var hhCss1 = hhCss; hhCss = function () { hhCss1(); if (document.getElementById('hhu-css')) return; var s = document.createElement('style'); s.id = 'hhu-css'; s.textContent = HHU_CSS; (document.head || document.documentElement).appendChild(s); };
  hhCss();
  /* HHUI_END */
  root.hhPaintMarks = hhPaintMarks; root.FFF_HH = { lastWg: function (v) { if (v != null) HH_LASTWG = v | 0; return HH_LASTWG; }, kbGive: kbGive, kbPop: hhQuestPop, yen: { sync: yenSync, float: yenFloat, tick: yenTick, st: YEN }, zone: hhZone, HHC: HHC, S: hhS, purse: { max: hhMax, money: hhMoney, betMax: hhBetMax, betPicks: hhBetPicks, settle: hhSettle, PURSE: HH_PURSE, CAP: HH_CAP, NEXT: function () { return HH_PURSE_NEXT; }, lines: HH_BETQ }, bet: hhBetAsk, play: hhPlay, practice: hhPractice, cur: function () { return HHP; }, CH: HH_CH, ORDER: HH_ORDER, ORDER2: HH_ORDER2, RUMOR: HH_RUMOR, rum: hhC2Rum, boost: hhBoost, starV: hhStarV, STAR_MAX: HH_STAR_MAX, regHook: hhRegHook, tourney: hhTourney, chat: hhChat, reward: hhReward, afterScene: hhAfter, spawnable: hhSpawnable, taught: hhTaught, sota: { L: SOTA_L, talk: function () { hhSota(); }, menu: hhSotaMenu, start: hhQuestStart }, CHAT: HH_CHAT, rivN: hhRivN, spawn: hhSpawn, clear: hhClearOther, tags: hhTags, talk: function (id) { var q = (W.hhS || []).filter(function (r) { return r.id === id; })[0]; hhTalk(id, q); }, ask: hhAsk, go: hhGo, pickup: hhPickup, stars: hhStars, banter: function () { return HH_BANTER; }, path: hhPath, walkUp: hhWalkUp, after: hhAfterLines, afterWin: hhAfter, c1Line: hhC1Line, C1L: HH_C1L, mid: hhMidLines, five: hhFive, pane: hhPane, fig: hhFigUrl, rebuild: function () { tagsBuild(); }, give: { list: HH_GIVE, of: hhGive, open: hhGiveOpen, paint: hhPaintMarks, marked: hhMarked }, CHEATS: HH_CHEATS, cheatCard: hhCheatCard, cart: hhCart, tell: function (g, F, t, opt) { var T = root.FFF_CHEATS && root.FFF_CHEATS.tell; return T ? T(g, F, t, opt) : null; } };
  root.FFF_CHEATS = root.FFF_CHEATS || {};
  root.FFF_CHEATS.CHEATS = HH_CHEATS;
  root.FFF_CHEATS.hhCheatCard = hhCheatCard;
  root.FFF_CHEATS.cart = hhCart;
  root.FFF_HH.select = { open: hhSelect, close: hhSelClose }; /* sun3-kboy */
  root.FFF_HH.kb = KBS_API; /* kboyscript */
  root.FFF_HH.cond = { cfg: COND, level: hhCondLevel, pool: hhPoolQ, poolStars: hhPoolStars, nums: hhCondNums, check: hhCondCheck, lines: hhCondLines, txt: hhCondTxt, ACCEPT: COND_L.accept, PICK: COND_L.pick, TEACH: COND_L.teach, UP: COND_L.up }; /* sun3-kboy */
  root.FFF_HH.KB = { K: HHK, desk: hhDesk, logo: hhLogo, spk: function () { return !!HH_SPK; }, warm: function () { return HH_WARM; } }; /* sun1-kboy (tests) */

  } catch (eHH) { try { console.warn('HH init', eHH); ev('world:hh:err:init:' + (eHH && eHH.message)); } catch (e2) {} }
})();
/* HH_END */
