#!/usr/bin/env python3
"""Real-tap walk-in check for Chapter 1 (63 interiors) and Chapter 2 (61 interiors).

Invoked via:
  python3 tools/scene_check/room_snapshot_check.py --walk-in --site .
  python3 tools/scene_check/room_snapshot_check.py --walk-in --site . --rooms c2_gym,c2_clinic
  python3 tools/scene_check/room_snapshot_check.py --walk-in --site . --chapter 1

Uses ONLY Playwright real touchscreen taps (pg.touchscreen.tap) for entering doors,
walking inside, and exiting back outside — never intGo, tagTap, c2Act, or W.path writes
for the tested actions. Reuses room_snapshot_check's server, clock, fixed saves, and
room_doors_check's PROPS leak detector.
"""
import asyncio
import json
import os
import time
from collections import deque
from pathlib import Path

import room_doors_check

CH2_STREETS = {
    'c2_town', 'c2_waga_st',
    'c2_gs_hotel', 'c2_gs_udon', 'c2_gs_wall', 'c2_gs_west',
    'c2_jr_hr', 'c2_jr_ud', 'c2_jr_wc', 'c2_jr_ww',
    'c2_js_chuo', 'c2_js_eside', 'c2_js_neblk', 'c2_js_strip',
    'c2_ms_approach', 'c2_ms_bridge', 'c2_ms_minato', 'c2_ms_quay',
}

# Build door graph by inspecting INT, TRANS, WORLD.ents, and room spots (read-only)
BUILD_GRAPH = r"""(function(){
  var edges = [];
  var seenEdge = {};
  function add(e){
    if(!e.from || !e.to || e.from === e.to) return;
    var k = e.from + '->' + e.to + ':' + e.spotId;
    if(seenEdge[k]) return;
    seenEdge[k] = 1;
    edges.push(e);
  }

  // 1. Chapter 1 outdoor entrances from WORLD.ents
  var entMap = {
    hall: 'hall', train: 'train', lib: 'dl_foyer', lib_av: 'dl_av',
    'dg:cafe': 'cf_line', 'dg:art': 'am_lobby', 'dg:field': 'sf_bay',
    gouki: 'gy_foyer', gymside: 'gy_side'
  };
  var entById = {
    main_s: 'mainhall', main_n: 'mainhall', main_w: 'mainhall',
    staff_w: 'sr_ent', staff_n: 'sr_ent'
  };
  var ents = (typeof WORLD !== 'undefined' && WORLD && WORLD.ents) || [];
  ents.forEach(function(e){
    if(!e) return;
    var to = entMap[e.to] || entById[e.id] || (INT[e.to] ? e.to : null);
    if(to && INT[to]){
      var at = e.at || (e.thr ? [(e.thr[0]+e.thr[2])/2, (e.thr[1]+e.thr[3])/2] : null);
      add({from: 'ch1_outdoor', to: to, spotId: e.id, at: at, thr: e.thr || null, kind: 'ch1_ent', ch: 1});
    }
  });

  // 2. Ch1 base graphs: LIBG, ARTG, CAFG, FLDG, GYMG
  [['LIBG','dl_'], ['ARTG','am_'], ['CAFG','cf_'], ['FLDG','sf_'], ['GYMG','gy_']].forEach(function(pair){
    var G = null;
    try{ G = eval(pair[0]); }catch(e){}
    if(!G) return;
    var pref = pair[1];
    Object.keys(G).forEach(function(k){
      var fromId = pref + k;
      if(!INT[fromId]) return;
      var ds = G[k] && G[k].doors;
      if(!ds) return;
      Object.keys(ds).forEach(function(did){
        var d = ds[did];
        if(!d || !d.to) return;
        var toKey = String(d.to).split(':')[0];
        var toId = INT[pref + toKey] ? (pref + toKey) : (INT[toKey] ? toKey : null);
        if(toId){
          var isp = (INT[fromId].spots || []).find(function(s){ return s && s.id === did; });
          add({from: fromId, to: toId, spotId: did, at: (isp && isp.at) || null, thr: (isp && isp.r) || null, kind: 'base_door', ch: 1});
        }
      });
    });
  });

  // 3. Ch1 hall & Staff Room indoor doors
  var ch1Inner = [
    ['hall', 'ndoor', 'room'], ['hall', 'tdoor', 'train'],
    ['hall', 'd1', 'c1a'], ['hall', 'd2', 'c1b'], ['hall', 'd3', 'cmus'], ['hall', 'd4', 'hstaff'],
    ['sr_ent', 'gN', 'sr_staff'], ['sr_ent', 'gE', 'sr_print'], ['sr_staff', 'gW', 'sr_prin'],
    ['dh_art', 'deep', 'dr_art'], ['dh_cafe', 'deep', 'dr_cafe'], ['dh_field', 'deep', 'dr_field']
  ];
  ch1Inner.forEach(function(t){
    var D = INT[t[0]];
    if(!D || !INT[t[2]]) return;
    var sp = (D.spots || []).find(function(s){ return s && s.id === t[1]; });
    if(sp) add({from: t[0], to: t[2], spotId: sp.id, at: sp.at || null, thr: sp.r || null, kind: 'spot', ch: 1});
  });

  // 3b. Ch2 Goldwatch Tower (GWG) if present
  try{
    if(typeof GWG !== 'undefined' && GWG){
      Object.keys(GWG).forEach(function(k){
        var fromId = 'c2_gw_' + k;
        if(!INT[fromId]) return;
        var ds = GWG[k] && GWG[k].doors;
        if(!ds) return;
        Object.keys(ds).forEach(function(did){
          var d = ds[did];
          if(!d || !d.to) return;
          var toKey = String(d.to).split(':')[0];
          var toId = INT['c2_gw_' + toKey] ? ('c2_gw_' + toKey) : (INT[toKey] ? toKey : null);
          if(toId){
            var isp = (INT[fromId].spots || []).find(function(s){ return s && s.id === did; });
            add({from: fromId, to: toId, spotId: did, at: (isp && isp.at) || null, thr: (isp && isp.r) || null, kind: 'gw_door', ch: 2});
          }
        });
      });
    }
  }catch(e){}

  // 4. Ch2 known inner-room doors (sento, hotel, club, depot, j6, gw)
  var ch2Inner = [
    ['c2_sento', 'nq_w_bath', 'c2_nq_sentoU'], ['c2_sento', 'nq_w_kit', 'c2_nq_sentoK'],
    ['c2_nq_sentoU', 'nq_w_up', 'c2_nq_sentoK'],
    ['c2_nq_hotel', 'nq_h_up', 'c2_nq_hup'], ['c2_nq_hotel', 's2_h_up', 'c2_nq_hup'],
    ['c2_club', 'ckback', 'c2_ckback'], ['c2_club', 's2_ck_back', 'c2_ckback'],
    ['c2_nq_dyard', 's2_d_clock', 'c2_nq_dclock'], ['c2_nq_dyard', 's2_d_bay', 'c2_nq_dbay'],
    ['c2_nq_dclock', 's2_d_cbay', 'c2_nq_dbay'],
    ['c2_nq_dbay', 's2_d_cold', 'c2_nq_dcold'], ['c2_nq_dbay', 's2_d_bike', 'c2_nq_dbike'],
    ['c2_nq_dbike', 's2_d_loft', 'c2_nq_dloft'], ['c2_nq_dloft', 's2_d_ant', 'c2_nq_dant'],
    ['c2_nq_dant', 's2_d_shut', 'c2_nq_dshut'],
    ['c2_j6_gc', 'j6_gc_staff', 'c2_j6_gcback'],
    ['c2_j6_gcback', 'j6_gcb_cam', 'c2_j6_gccam'], ['c2_j6_gcback', 'j6_gcb_card', 'c2_j6_gccard'],
    ['c2_j6_kara', 'j6_kara_back', 'c2_j6_karaB'], ['c2_j6_kara', 'j6_kara_vip', 'c2_j6_karaV'],
    ['c2_j6_cadoor', 'j6_ca_cage', 'c2_j6_cacage'], ['c2_j6_cadoor', 'j6_ca_cam', 'c2_j6_cacam'],
    ['c2_j6_cadoor', 'j6_ca_hold', 'c2_j6_cahold'], ['c2_j6_cadoor', 'j6_ca_stock', 'c2_j6_castock']
  ];
  ch2Inner.forEach(function(t){
    var D = INT[t[0]];
    if(!D || !INT[t[2]]) return;
    var sp = (D.spots || []).find(function(s){ return s && s.id === t[1]; });
    if(sp) add({from: t[0], to: t[2], spotId: sp.id, at: sp.at || null, thr: sp.r || null, kind: 'spot', ch: 2});
  });

  // 5. Generic scan over all INT[rid].spots for explicit to/go/int or TRANS targets
  var T = (typeof TRANS !== 'undefined' && TRANS) ? TRANS : {};
  Object.keys(INT || {}).forEach(function(rid){
    var D = INT[rid];
    if(!D || !D.spots) return;
    var ch = /^c2_/.test(rid) ? 2 : (/^c3_/.test(rid) ? 3 : 1);
    (D.spots || []).forEach(function(sp){
      if(!sp || !sp.id) return;
      var targets = [];
      if(sp.go && INT[sp.go]) targets.push(sp.go);
      if(sp.to && INT[sp.to]) targets.push(sp.to);
      if(sp.int && INT[sp.int]) targets.push(sp.int);
      var tr = T[sp.id];
      if(tr){
        if(typeof tr === 'string' && INT[tr]) targets.push(tr);
        else if(tr && tr.to && INT[tr.to]) targets.push(tr.to);
        else if(tr && tr.room && INT[tr.room]) targets.push(tr.room);
      }
      if(INT[sp.id] && sp.id !== rid) targets.push(sp.id);
      if(INT['c2_' + sp.id] && ('c2_' + sp.id) !== rid) targets.push('c2_' + sp.id);
      targets.forEach(function(to){
        add({from: rid, to: to, spotId: sp.id, at: sp.at || null, thr: sp.r || null, kind: 'spot', ch: ch});
      });
    });
  });

  return edges;
})()"""

# Position party outside a door in parent room (setup only — entry itself is a real tap)
PREP_OUTSIDE = r"""(function(arg){
  // arg: {parent, ch, save, spotId, at, thr, quests}
  var R = window.__roomCheck;
  R.clear();
  if(W.inside) try{ intExit(true); }catch(e){}
  R.restore(arg.save);
  __roomClock.reseed(12345);
  layout();
  try{ fight = function(){ return null; }; }catch(e){}
  try{
    W.dlg = false; W.busy = false; W.cut = false; W.paused = false; W.fading = false;
    W.sceneDoor = false; W.doorHold = null; W.forced = null; W.runUp = false; W.dgFight = false;
    W.intBul = null; W.libPend = null; W._doorAnim = false; W.pan = null; W.scr = false;
    W.path = []; W.arrive = null;
    var _wf = document.getElementById('wifade'); if(_wf) _wf.classList.remove('on');
    var _wd = document.getElementById('wdlg'); if(_wd) _wd.classList.remove('on');
  }catch(e){}

  if(arg.ch === 1){
    SAVE.chapter = 1;
    // Unlock Ch1 buildings so all 63 Ch1 interiors can be walked into
    SAVE.sc = SAVE.sc || {};
    SAVE.sc.intro = 1; SAVE.sc.nurse1 = 1; SAVE.sc.hall1 = 1; SAVE.sc.nurse = 1; SAVE.sc.n1 = 1;
    SAVE.q = SAVE.q || {};
    SAVE.known = SAVE.known || {};
    SAVE.beat = SAVE.beat || {};
    ['mb_lib','mb_art','mb_cafe','mb_field'].forEach(function(k){ SAVE.known[k] = 1; SAVE.beat[k] = 1; });
    SAVE.gouki = 0; SAVE.ch1 = 0;
    // Mark Ch1 base first-visit scenes seen & internal doors unlocked (analogous to Ch2 UNLOCK)
    [['libS','LIBG'],['artS','ARTG'],['cafS','CAFG'],['fldS','FLDG'],['gymS','GYMG']].forEach(function(pair){
      try{
        var S = eval(pair[0] + '()'), G = eval(pair[1]);
        if(S && G){
          S.e = S.e || {}; S.v = S.v || {};
          Object.keys(G).forEach(function(k){ S.e[k] = 1; S.v[k] = 1; });
          S.jam = 1; S.key = 1; S.key2 = 1; S.roll = 1; S.open = 1; S.west = 1; S.side = 1; S.av = 1; S.gate = 1; S.e.sidebolt = 1;
        }
      }catch(e){}
    });
    ['libH','artH','cafH','raceH','gkH'].forEach(function(fn){
      try{ var h = eval(fn + '()'); if(h){ h.seen = 1; } }catch(e){}
    });
    if(arg.parent !== 'ch1_outdoor'){
      try{
        if(arg.parent.indexOf('dl_') === 0 && typeof libGo === 'function') libGo(arg.parent.slice(3));
        else if(arg.parent.indexOf('am_') === 0 && typeof artGo === 'function') artGo(arg.parent.slice(3));
        else if(arg.parent.indexOf('cf_') === 0 && typeof cafGo === 'function') cafGo(arg.parent.slice(3));
        else if(arg.parent.indexOf('sf_') === 0 && typeof fldGo === 'function') fldGo(arg.parent.slice(3));
        else if(arg.parent.indexOf('gy_') === 0 && typeof gymGo === 'function') gymGo(arg.parent.slice(3));
        else if(arg.parent.indexOf('sr_') === 0 && typeof srGo === 'function') srGo(arg.parent.slice(3));
        else intGo(arg.parent, {quiet: true});
      }catch(e){}
    }
  } else {
    W._c2SkipCine = 1;
    SAVE.chapter = 2;
    var s = c2S(); s.e = s.e || {}; s.f = s.f || {}; s.q = s.q || {};
    "arrive gymIn cliIn genji sumire reveal punkGone talis turf_neon turf_bridge turf_alley seal_arcade seal_game seal_sento seal_depot roofMet".split(' ').forEach(function(k){ s.e[k] = 1; });
    s.e.eveBmFin = 1;
    if(arg.spotId === 'lk_tower' || arg.parent.indexOf('c2_gw_') === 0){
      "c2sRep roam called c2lMap hbDone huntOn banL2 banL3 solo ckSlip roofTold".split(' ').forEach(function(k){ s.e[k] = 1; });
      ['arcade','game','sento','depot'].forEach(function(k){ s.e['seal_'+k] = 1; s.e['sealIn_'+k] = 1; });
      s.e.gw = {seen:{}, keys:{}, look:{}, 'in':1};
      s.e.bossWon = 0; s.e.ch2done = 0;
      delete s.e.run_fac; s.q.cq2_fifth = 0; s.qa = 'cq2_fifth';
      ['cq2_arrive','cq2_hunt','cq2_scout','cq2_word','cq2_locks'].forEach(function(q){ s.q[q] = 9; });
    } else {
      s.e.bossWon = 1; s.e.ch2done = 1;
      s.e.run_fac = 'arc';
      (arg.quests || []).forEach(function(q){ s.q[q] = 9; });
    }
    s.f.punk1 = 1; s.f.bouncer1 = 1;
    s.e.ns = Object.assign({}, s.e.ns || {}, {cl:{key_cold:1, key_loft:1, key_lift:1, endo:1, kenta:'out', six:1, rag:1}});
    s.e.nq = Object.assign({}, s.e.nq || {}, {udon:1, fin:1, won:{x3:1}});
    s.e.n13corner = 1;
    s.e.ln = Object.assign({}, s.e.ln || {}, {open:1});
    W.ckDoorCool = 0; W.ckHoldDoor = 0; W.ckEntering = 0;
    try{ c2QSync(); }catch(e){}

    if(arg.parent === 'c2_town'){
      var spots = (INT.c2_town && INT.c2_town.spots) || [];
      var sp = spots.filter(function(q){ return q && q.id === arg.spotId; })[0];
      var at0 = (sp && sp.at) ? sp.at : (arg.spotId === 'ckdoor' ? [C2BOUNCER[0], C2BOUNCER[1]+180] : (arg.at || [1080, 900]));
      c2Go('town', [at0[0], at0[1], 0]);
    } else {
      // Parent street or parent interior
      var rk = null;
      if(typeof C2R !== 'undefined' && C2R){
        rk = Object.keys(C2R).find(function(k){ return C2R[k] === arg.parent; });
      }
      if(rk) c2Go(rk);
      else intGo(arg.parent, {quiet: true});
    }
  }

  // Find door coordinates in parent room
  var at = arg.at;
  var D = (W.inside && INT[W.inside.id]) || null;
  if(!at && D && D.spots){
    var sp2 = D.spots.find(function(q){ return q && q.id === arg.spotId; });
    if(sp2 && sp2.at) at = sp2.at;
  }
  if(!at && arg.ch === 1 && !W.inside && typeof WORLD !== 'undefined' && WORLD.ents){
    var ent = WORLD.ents.find(function(q){ return q && (q.id === arg.spotId || q.int === arg.spotId); });
    if(ent) at = ent.at || (ent.thr ? [ent.thr[0] + ent.thr[2]/2, ent.thr[1] + ent.thr[3] + 24] : null);
  }
  var spObj = (D && D.spots) ? D.spots.find(function(q){ return q && q.id === arg.spotId; }) : null;
  var doorRect = (spObj && spObj.r) ? spObj.r : (arg.thr || null);
  var tapPt = doorRect ? [(doorRect[0] + doorRect[2])/2, (doorRect[1] + doorRect[3])/2] : at;
  // Stand 48-68px clear of doorRect on a walkable side so W.doorHold is clear and a real tap walks into the door
  if(tapPt){
    var px = at ? at[0] : tapPt[0], py = at ? at[1] : tapPt[1];
    if(doorRect){
      var sid = String(arg.spotId || '');
      var pref = /_n$/.test(sid) ? [[tapPt[0], doorRect[1] - 48], [tapPt[0], doorRect[3] + 48]]
               : /_e$/.test(sid) ? [[doorRect[2] + 48, tapPt[1]], [doorRect[0] - 48, tapPt[1]]]
               : /_w$/.test(sid) ? [[doorRect[0] - 48, tapPt[1]], [doorRect[2] + 48, tapPt[1]]]
               : [[tapPt[0], doorRect[3] + 48], [tapPt[0], doorRect[1] - 48]];
      var cands = pref.concat([
        [tapPt[0], doorRect[3] + 48], [tapPt[0], doorRect[1] - 48],
        [doorRect[0] - 48, tapPt[1]], [doorRect[2] + 48, tapPt[1]],
        [tapPt[0], doorRect[3] + 72], [tapPt[0], doorRect[1] - 72],
        [doorRect[0] - 72, tapPt[1]], [doorRect[2] + 72, tapPt[1]],
        [px, py + 48], [px, py - 48], [px - 48, py], [px + 48, py]
      ]);
      for(var ci = 0; ci < cands.length; ci++){
        var cx = cands[ci][0], cy = cands[ci][1];
        if(okAt(cx, cy) && (typeof rectDist !== 'function' || rectDist(doorRect, cx, cy) >= 24)){
          px = cx; py = cy; break;
        }
      }
    }
    W.doorHold = null; W.entArm = true;
    W.path = []; W.arrive = null;
    W.ryo.x = px; W.ryo.y = py; place(W.ryo, 0);
    if(W.aoi){ W.aoi.x = px; W.aoi.y = py + 24; place(W.aoi, 0); }
    try{ camera(true); }catch(e){}
  }
  try{
    var nqs = document.getElementById('nqsting'); if(nqs) nqs.remove();
    document.body.classList.remove('fff-dlg-on', 'scene-busy');
    tagsBuild(); if(typeof tagsLive==='function') tagsLive();
  }catch(e){}
  return {
    parentActual: W.inside ? W.inside.id : 'ch1_outdoor',
    ryo: [Math.round(W.ryo.x), Math.round(W.ryo.y)],
    doorAt: tapPt || at, doorRect: doorRect || null,
    tags: (W.tagL || []).map(function(t){ return t.key; }).slice(0, 12)
  };
})"""

# Find screen coordinates of the door tag (.wtag) or threshold to tap with real touchscreen input
FIND_DOOR_TAP = r"""(function(arg){
  // arg: {spotId, doorAt, thr, exitMode}
  try{ tagsBuild(); if(typeof tagsLive==='function') tagsLive(); }catch(e){}
  try{ camera(true); }catch(e){}

  function visRect(el){
    if(!el || !el.isConnected) return null;
    var cs = getComputedStyle(el);
    if(cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return null;
    var r = el.getBoundingClientRect();
    if(r.width < 4 || r.height < 4) return null;
    return {x: r.left + r.width/2, y: r.top + r.height/2, w: r.width, h: r.height};
  }

  // 1. Look for matching W.tagL entry with a visible DOM element (.el)
  var tags = W.tagL || [];
  var match = null;
  if(arg.exitMode){
    match = tags.find(function(t){
      var k = String(t.key || '').split(':').pop();
      return /^(exit|out|leave)$|_(exit|out)$/.test(k) || t.key === 'club:exit';
    });
    if(!match){
      // Any tag whose label says Exit / Out / Leave / Back
      match = tags.find(function(t){
        var tx = (t.el && t.el.textContent || '').trim();
        return /^(Exit|Leave|Out|Outside|Back|Street|Hall|Lobby|Town)/i.test(tx);
      });
    }
  } else {
    match = tags.find(function(t){
      var k = String(t.key || '');
      return k === arg.spotId || k.split(':').pop() === arg.spotId;
    });
  }

  if(match && match.el){
    var targetEl = match.el.querySelector('span') || match.el;
    var vr = visRect(targetEl);
    if(vr && vr.x >= 0 && vr.x <= window.innerWidth && vr.y >= 0 && vr.y <= window.innerHeight){
      return {kind: 'tag', x: vr.x, y: vr.y, key: match.key, text: (match.el.textContent || '').trim()};
    }
  }

  // 2. Fallback: convert world door/threshold coords to viewport screen coords for tap-to-walk
  var wx = null, wy = null;
  if(arg.doorAt){
    wx = arg.doorAt[0];
    wy = arg.doorAt[1];
  } else if(arg.thr){
    wx = (arg.thr[0] + arg.thr[2])/2;
    wy = (arg.thr[1] + arg.thr[3])/2;
  } else if(match && match.ax != null){
    wx = match.ax; wy = match.ay;
  }
  if(wx != null && wy != null){
    var wv = document.getElementById('wv');
    var vr = wv.getBoundingClientRect();
    var sc = W.S || 1;
    var sx = vr.left + (wx - W.cam.x) * sc;
    var sy = vr.top + (wy - W.cam.y) * sc;
    sx = Math.max(10, Math.min(window.innerWidth - 10, sx));
    sy = Math.max(10, Math.min(window.innerHeight - 10, sy));
    return {kind: 'world_tap', x: sx, y: sy, wx: wx, wy: wy};
  }
  return null;
})"""

# Find a walkable world point 45-65px from Ryo and return its viewport screen coords (READ-ONLY, no W.path write!)
FIND_WALK_TAP = r"""(function(){
  var x = W.ryo.x, y = W.ryo.y;
  if(!okAt(x, y)) return {error: 'entry position blocked at ' + Math.round(x) + ',' + Math.round(y)};
  var ds = [[0,-55],[55,0],[-55,0],[0,55],[0,-38],[38,0],[-38,0],[0,38],[35,-35],[-35,-35],[35,35],[-35,35]];
  for(var i = 0; i < ds.length; i++){
    var ax = x + ds[i][0], ay = y + ds[i][1], ok = true;
    for(var j = 1; j <= 6; j++){
      if(!okAt(x + ds[i][0]*j/6, y + ds[i][1]*j/6)){ ok = false; break; }
    }
    if(!ok) continue;
    var wv = document.getElementById('wv');
    var vr = wv.getBoundingClientRect();
    var sc = W.S || 1;
    var sx = vr.left + (ax - W.cam.x) * sc;
    var sy = vr.top + (ay - W.cam.y) * sc;
    if(sx >= 12 && sx <= window.innerWidth - 12 && sy >= 12 && sy <= window.innerHeight - 12){
      return {from: [x, y], to: [ax, ay], sx: sx, sy: sy};
    }
  }
  return {error: 'no walkable tap target inside viewport from ' + Math.round(x) + ',' + Math.round(y)};
})()"""

# Position near exit spot inside room (setup before tapping exit tag)
PREP_EXIT = r"""(function(){
  var id = W.inside && W.inside.id;
  var D = (id && INT[id]) || {};
  var sp = (D.spots || []).find(function(s){
    return s && /^(exit|exit2|exit3|out|leave|door)$|_(exit|out|back)$/.test(String(s.id));
  });
  if(!sp && typeof TRANS !== 'undefined'){
    sp = (D.spots || []).find(function(s){ return s && TRANS[s.id] && s.r; });
  }
  var exRect = sp && sp.r ? sp.r : null;
  var exTap = exRect ? [(exRect[0] + exRect[2])/2, (exRect[1] + exRect[3])/2] : (sp ? sp.at : null);
  if(exTap){
    var ex = sp && sp.at ? sp.at[0] : exTap[0], ey = sp && sp.at ? sp.at[1] : exTap[1];
    if(exRect){
      var ec = [
        [exTap[0], exRect[1] - 48], [exTap[0], exRect[3] + 48],
        [exRect[0] - 48, exTap[1]], [exRect[2] + 48, exTap[1]],
        [exTap[0], exRect[1] - 72], [exTap[0], exRect[3] + 72]
      ];
      for(var ei = 0; ei < ec.length; ei++){
        if(okAt(ec[ei][0], ec[ei][1]) && (typeof rectDist !== 'function' || rectDist(exRect, ec[ei][0], ec[ei][1]) >= 24)){
          ex = ec[ei][0]; ey = ec[ei][1]; break;
        }
      }
    }
    W.doorHold = null;
    W.path = []; W.arrive = null;
    W.ryo.x = ex; W.ryo.y = ey; place(W.ryo, 0);
    try{ camera(true); }catch(e){}
  }
  try{ tagsBuild(); if(typeof tagsLive==='function') tagsLive(); }catch(e){}
  return {inside: id, exitSpot: sp ? sp.id : null, exitAt: exTap, exitRect: exRect};
})()"""


async def dismiss_modals(pg, g):
    for _ in range(12):
        btn = await pg.evaluate("""()=>{
          var sels = ['#wdlg.on button', '#whelp.on button', '#wspot.on button', '#wlvc.on button', '#hsst button', '#cf-tut-modal button', '.modal.on button'];
          for(var i=0;i<sels.length;i++){
            var bs = document.querySelectorAll(sels[i]);
            for(var j=0;j<bs.length;j++){
              var b = bs[j];
              var cs = getComputedStyle(b);
              var r = b.getBoundingClientRect();
              if(cs.display!=='none' && cs.visibility!=='hidden' && r.width>4 && r.height>4){
                return {x: r.left + r.width/2, y: r.top + r.height/2};
              }
            }
          }
          // Some scenes advance by tapping #wdlg itself when no button is shown yet
          var d = document.querySelector('#wdlg.on');
          if(d){
            var r = d.getBoundingClientRect();
            if(r.width > 20 && r.height > 20) return {x: r.left + r.width/2, y: r.top + r.height/2};
          }
          return null;
        }""")
        if not btn:
            break
        await pg.touchscreen.tap(btn['x'], btn['y'])
        await g.advance(6)

async def run_walkin(args, manifest, fixtures, g, pg, discovered):
    """Run real-tap walk-in checks across selected Ch1/Ch2 interiors."""
    selected = [x.strip() for x in (args.rooms or '').split(',') if x.strip()]

    # 1. Enumerate target interiors (63 Ch1, 61 Ch2)
    targets = []
    for r in discovered:
        rid = r['id']
        ch = r['chapter']
        if rid == 'ch1_outdoor' or rid in CH2_STREETS or rid == 'c3_town':
            continue
        if args.chapter == '1' and ch != 1:
            continue
        if args.chapter == '2' and ch != 2:
            continue
        if selected and rid not in selected:
            continue
        targets.append(r)

    # 2. Build door graph from INT/TRANS/WORLD.ents + room_doors_check.DOORS
    edges = await g.call(BUILD_GRAPH)
    # Augment with room_doors_check.DOORS (authoritative Ch2 town door -> target rooms)
    for door_id, room_list in room_doors_check.DOORS:
        for rname in room_list:
            # Map c2 room key to full INT id if needed
            full_id = rname if rname.startswith('c2_') else ('c2_' + rname)
            edges.append({'from': 'c2_town', 'to': full_id, 'spotId': door_id, 'at': None, 'thr': None, 'kind': 'doors_table', 'ch': 2})

    # BFS from outdoor/street roots to find shortest entry edge (parent, spotId, ...) for every interior
    adj = {}
    for e in edges:
        adj.setdefault(e['from'], []).append(e)

    roots = ['ch1_outdoor'] + sorted(CH2_STREETS)
    entry_edge = {}  # rid -> (depth, edge)
    q = deque()
    for rt in roots:
        q.append((rt, 0))
    visited = set(roots)
    while q:
        cur, depth = q.popleft()
        for e in adj.get(cur, []):
            nxt = e['to']
            if nxt not in visited:
                visited.add(nxt)
                entry_edge[nxt] = (depth + 1, e)
                q.append((nxt, depth + 1))

    # Keep viewport at phone size (390x844) for real touch tap coordinates
    await pg.set_viewport_size({'width': 390, 'height': 844})
    await g.call('layout();1')

    results = []
    counts = {'PASS': 0, 'FAIL': 0, 'UNREACHABLE': 0}

    for r in targets:
        rid = r['id']
        ch = r['chapter']
        save = fixtures.get('1' if ch == 1 else '2')
        if not save:
            results.append({'id': rid, 'chapter': ch, 'status': 'FAIL', 'errors': ['missing fixed save']})
            counts['FAIL'] += 1
            continue

        if rid not in entry_edge:
            results.append({'id': rid, 'chapter': ch, 'status': 'UNREACHABLE', 'errors': ['no door edge from outdoor/street in door graph']})
            counts['UNREACHABLE'] += 1
            print(f"UNREACHABLE {rid} (ch{ch}): no door edge found in door graph", flush=True)
            continue

        depth, edge = entry_edge[rid]
        inner = depth > 1
        errors = []
        t0 = time.time()

        try:
            # 1. Setup outside the entrance
            prep = await g.call('(' + PREP_OUTSIDE + ')(' + json.dumps({
                'parent': edge['from'], 'ch': ch, 'save': save,
                'spotId': edge['spotId'], 'at': edge.get('at'), 'thr': edge.get('thr'), 'quests': manifest.get('chapter2_door_quests', [])
            }) + ')')
            for _ in range(15):
                await g.advance(8)
                if await g.call('!W.fading && !(typeof fadeCover==="function" && fadeCover()) && !W.cut && !W.busy && !document.getElementById("nqsting")'):
                    break
                await asyncio.sleep(0.04)
            await dismiss_modals(pg, g)
            await g.call('var _n=document.getElementById("nqsting");if(_n)_n.remove();W.cut=false;W.busy=false;W.dlg=false;1')

            # 2. Record outside view for leak comparison
            await g.call('(' + room_doors_check.PROPS + ')("before")')

            # 3. Tap the door with real Playwright touchscreen tap
            tap = await g.call('(' + FIND_DOOR_TAP + ')(' + json.dumps({
                'spotId': edge['spotId'], 'doorAt': prep.get('doorAt'), 'thr': prep.get('doorRect') or edge.get('thr'), 'exitMode': False
            }) + ')')
            if not tap:
                errors.append(f"could not locate door tap target for {edge['spotId']} in {edge['from']}")
            else:
                await pg.touchscreen.tap(tap['x'], tap['y'])
                entered_id = None
                for _ in range(8):
                    await g.advance(6)
                    st = await g.call(room_doors_check.STATE)
                    if st.get('room') == rid:
                        entered_id = rid
                        break
                    if st.get('line'):
                        btn = await pg.evaluate("""()=>{
                          var d = document.querySelector('#wdlg.on');
                          if(!d) return null;
                          var b = d.querySelector('button');
                          if(!b) return null;
                          var r = b.getBoundingClientRect();
                          return r.width > 0 ? {x: r.left + r.width/2, y: r.top + r.height/2} : null;
                        }""")
                        if btn:
                            await pg.touchscreen.tap(btn['x'], btn['y'])
                if entered_id != rid:
                    st = await g.call(room_doors_check.STATE)
                    errors.append(f"tap ({tap['kind']} {edge['spotId']} @{int(tap['x'])},{int(tap['y'])}) landed in {st.get('room') or 'outdoor'} instead of {rid} (parent={prep.get('parentActual')})")

            # 4. Inside checks: wait for door fade-in & dismiss any entry dialog with a real tap, then DOM visibility, PROPS('inside'), and walk test
            if not errors:
                for _ in range(28):
                    await dismiss_modals(pg, g)
                    if await g.call('!W.fading && !(typeof fadeCover==="function" && fadeCover()) && !W.busy && !W.cut && !W.dlg'):
                        break
                    await g.advance(6)
                    await asyncio.sleep(0.06)
                await g.call('(' + room_doors_check.PROPS + ')("inside")')
                st = await g.call(room_doors_check.STATE)
                if not st.get('interiorVisible'):
                    errors.append('interior DOM (#wimap) not visible')
                if st.get('outdoorVisible'):
                    errors.append('outdoor DOM (#wmap) still visible inside')

                # Real-tap walk inside
                wtap = await g.call(FIND_WALK_TAP)
                if wtap.get('error'):
                    errors.append('walk: ' + wtap['error'])
                else:
                    await pg.touchscreen.tap(wtap['sx'], wtap['sy'])
                    await g.advance(18)
                    pos = await g.call('[W.ryo.x, W.ryo.y]')
                    dist = ((pos[0] - wtap['from'][0])**2 + (pos[1] - wtap['from'][1])**2) ** 0.5
                    if dist < 5:
                        wst = await g.call('({fading:W.fading,busy:W.busy,dlg:W.dlg,cut:W.cut,forced:!!W.forced,on:W.on,path:W.path.length})')
                        errors.append(f"walk tap did not move player (moved {dist:.1f}px, state={wst})")

                # 5. Exit back outside via real touchscreen tap & check for DOM leaks
                ex_prep = await g.call(PREP_EXIT)
                await g.advance(4)
                extap = await g.call('(' + FIND_DOOR_TAP + ')(' + json.dumps({
                    'spotId': ex_prep.get('exitSpot') or 'exit',
                    'doorAt': ex_prep.get('exitAt'),
                    'thr': ex_prep.get('exitRect'),
                    'exitMode': True
                }) + ')')
                if extap:
                    await pg.touchscreen.tap(extap['x'], extap['y'])
                    exited = False
                    for _ in range(8):
                        await g.advance(6)
                        st2 = await g.call(room_doors_check.STATE)
                        if st2.get('room') != rid:
                            exited = True
                            break
                    if not exited:
                        errors.append(f"exit tap did not leave {rid}")
                    else:
                        after_res = await g.call('(' + room_doors_check.PROPS + ')("after")')
                        leaks = after_res.get('leaks', []) + after_res.get('errors', []) if isinstance(after_res, dict) else (after_res or [])
                        if leaks:
                            errors.extend(['leak: ' + str(x) for x in leaks[:4]])
                else:
                    errors.append(f"no exit tag/spot found in {rid}")

        except Exception as exc:
            errors.append(f"exception: {type(exc).__name__}: {str(exc).splitlines()[0][:200]}")

        status = 'FAIL' if errors else 'PASS'
        counts[status] += 1
        tag = ' (inner room)' if inner else ''
        results.append({
            'id': rid, 'chapter': ch, 'parent': edge['from'], 'door': edge['spotId'],
            'inner': inner, 'status': status, 'errors': errors, 'seconds': round(time.time() - t0, 2)
        })
        if errors:
            print(f"FAIL {rid} (ch{ch}, via {edge['from']}/{edge['spotId']}{tag}): {errors[0]}", flush=True)
            for e in errors[1:4]:
                print(f"  {rid}: {e}", flush=True)
        elif args.verbose:
            print(f"PASS {rid} (ch{ch}, via {edge['from']}/{edge['spotId']}{tag}) {time.time()-t0:.2f}s", flush=True)

    return results, counts
