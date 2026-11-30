/* v6568-challengers (Erik t764u): every handheld (Shonen Showdown) challenger is a real character.
 * - own overworld sheets (world/hc_<id>_{walk,idle,map,fig}.webp, tools/challengers/build.py) registered like nqOwnLook looks, an own painted bust (Haru: portraits/taniguchi_*),
 *   (no own handheld fighter look any more: sun1-lotus, Erik t992u. A challenger fights as the selectable fighter; FFF_CHAL.look -> HH.look may only recolour.)
 * - the Codex "Challengers" tab (home tile + tab strip): portrait, name, place, backstory, deck style, cheat, record. Locked entries stay a silhouette until met.
 * - Ch2 bracket ids are the FFF_TN ids (tn_<id>); their art + progress live on v6568-tourney (SAVE.arcTok.tn). Jun's art files are written under the tourney's stable keys.
 * Loaded after the HH block (needs FFF_HH.CH). No timers, no rAF. */
(function () {
  try {
    var CHAL = /*@@DATA@@*/[], BY = {};
    CHAL.forEach(function (c) { BY[c.id] = c; });
    var BASE = { hc_sota: 'art_stu', hc_rin: 'hina', hc_kaito: 'art_stu', hc_haru: 'cafe_stu', hc_glitch: 'informant' };
    function HHs() { return SAVE && SAVE.hh ? SAVE.hh : null; }
    function TNs() { return SAVE && SAVE.arcTok && SAVE.arcTok.tn ? SAVE.arcTok.tn : null; }
    var BRACKET = ['shin', 'takeru', 'nene', 'gan', 'ren', 'kyoko', 'jun', 'max'];
    /* ---------- own art registration ---------- */
    CHAL.forEach(function (c) {
      try {
        if (c.ch === 1 && /^hc_/.test(c.sp)) { nqOwnLook(c.sp, c.sp, BASE[c.sp] || 'art_stu'); BW_IDS[c.sp] = 1; NM[c.sp] = c.n; }
        if (c.paint) { if (typeof PT_PAINT === 'object') { if (/^hc_/.test(c.sp)) PT_PAINT[c.sp] = c.paint; if (c.npc && !PT_PAINT[c.npc] || /^hc_/.test(c.npc)) PT_PAINT[c.npc] = c.paint; }
          if (typeof PT_HAS === 'object') { PT_HAS[c.paint + '_neutral'] = 1; if (c.paint === 'taniguchi' || c.paint === 'tn_jun') PT_HAS[c.paint + '_angry'] = 1; } }
      } catch (e) {}
    });
    try { PT_PAINT.cafe_stu = 'taniguchi'; } catch (e0) {} /* cafe_stu IS Taniguchi Haru (NM.cafe_stu): his own bust everywhere */
    try { /* Jun: art written under the tourney's stable keys (world/tn_junY_*, portraits/tn_jun_*); registered here too so the Codex works before the tourney merge */
      if (typeof IMG !== 'undefined' && !IMG.tn_jun_map) { nqOwnLook('tn_jun', 'tn_junY', 'npc_clerk'); BW_IDS.tn_jun = 1; NM.tn_jun = BY.jun.n; }
    } catch (e1) {}
    /* ---------- handheld wiring: own sprites, no shared seat art ---------- */
    try {
      var CH = root.FFF_HH && root.FFF_HH.CH;
      if (CH) {
        CH.kaito.npc = 'hc_kaito'; CH.haru.npc = 'hc_haru'; CH.glitch.npc = 'hc_glitch';
        delete CH.glitch.seat; delete CH.glitch.art; /* Glitch used Sota's seated sheet (boy_sit); he stands behind the stall wall in his own sprite now */
      }
    } catch (e2) {}
    /* ---------- progress ---------- */
    function met(id) {
      var c = BY[id]; if (!c) return false;
      if (c.ch === 1) { var h = HHs(); return !!(h && ((h.beat && h.beat[id]) || (h.met && h.met[id]) || (id === 'sota' && h.tip))); }
      var t = TNs(); if (!t) return false; var i = BRACKET.indexOf(id);
      return !!((t.beaten && t.beaten[id]) || (t.started && i >= 0 && i <= (t.step | 0)) || t.done);
    }
    function beaten(id) { var c = BY[id]; if (!c) return false; if (c.ch === 1) { var h = HHs(); return !!(h && h.beat && h.beat[id]); } var t = TNs(); return !!(t && t.beaten && t.beaten[id]); }
    function recTxt(id) {
      var c = BY[id], b = beaten(id), h = HHs(), q = c && c.ch === 1 && h && h.rec && h.rec[id];
      if (!b) return 'Not beaten yet' + (q && q.l ? ' \u00b7 ' + q.l + ' loss' + (q.l > 1 ? 'es' : '') : '');
      return 'Beaten \u2713' + (q ? ' \u00b7 record ' + (q.w | 0) + '\u2013' + (q.l | 0) : '');
    }
    function where(id) { var c = BY[id], k = root.FFF_HH && root.FFF_HH.CH && root.FFF_HH.CH[id]; if (!c || c.ch === 1) return (k && k.where) || ''; return 'Neon Game Center \u00b7 arcade tournament'; }
    function anyMet() { return CHAL.some(function (c) { return met(c.id); }); }
    function ptUrl(id) { var c = BY[id], k = root.FFF_HH && root.FFF_HH.CH && root.FFF_HH.CH[id]; try { return dlgPtUrl(k ? k.npc : c.npc) || ''; } catch (e) { return ''; } }
    function visible() { var ch2 = typeof v630Ch === 'function' ? v630Ch() >= 2 : false; return CHAL.filter(function (c) { return c.ch === 1 || ch2 || met(c.id); }); }
    function rows() {
      return visible().map(function (c) { var m = met(c.id); return { id: 'chal_' + c.id, g: c.ch === 1 ? 'Chapter 1 \u00b7 Handheld' : 'Chapter 2 \u00b7 Arcade tournament', ok: 1, lab: m ? c.n : '???', sub: m ? (beaten(c.id) ? c.sub + ' \u00b7 beaten' : c.sub) : 'Not met yet' };
    }); }
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function article(sel) {
      var id = String(sel && sel.id || '').replace(/^chal_/, ''), c = BY[id]; if (!c) return '<div class="cxart"><p>???</p></div>';
      var m = met(id), u = ptUrl(id);
      var pic = u ? '<i class="chpt' + (m ? '' : ' sil') + '" style="background-image:url(' + u + ')"></i>' : '<i class="chpt q">?</i>';
      if (!m) return '<div class="cxart chal">' + pic + '<h4>???</h4><p class="dim">Not met yet. Find them and ' + (c.ch === 1 ? 'talk to them.' : 'reach their match.') + '</p></div>';
      return '<div class="cxart chal">' + pic + '<h4>' + esc(c.n) + '</h4><p class="chs">' + esc(c.sub) + '</p><p>' + esc(c.bio) + '</p>' +
        '<p class="chl"><b>Where:</b> ' + esc(where(id)) + '</p><p class="chl"><b>Handheld deck:</b> ' + esc(c.deck) + '</p>' + (c.cheat ? '<p class="chl"><b>Cheat:</b> ' + esc(c.cheat) + '</p>' : '') +
        '<p class="chl"><b>Record:</b> ' + recTxt(id) + '</p></div>';
    }
    /* ---------- Codex hooks (the v6.30 codex: v630List / v630Article / v630Home / v630CxTabs / codexPane) ---------- */
    var oList = v630List; v630List = function (cat) { return cat === 'chal' ? rows() : oList.apply(this, arguments); };
    var oArt = v630Article; v630Article = function (cat, sel) { return (cat === 'chal' || (sel && /^chal_/.test(String(sel.id)))) ? article(sel) : oArt.apply(this, arguments); };
    var oHome = v630Home; v630Home = function () { var h = oHome.apply(this, arguments); if (!anyMet()) return h;
      var vis = visible(), n = vis.filter(function (c) { return met(c.id); }).length, t = '<button type="button" data-a="cxcat" data-s="chal"><b>Challengers</b><small>' + n + ' / ' + vis.length + '</small></button>';
      var k = h.indexOf('<button type="button" class="cxwide"'); return k < 0 ? h.replace(/<\/div>$/, t + '</div>') : h.slice(0, k) + t + h.slice(k); };
    var oTabs = v630CxTabs; v630CxTabs = function (on) { var h = oTabs.apply(this, arguments); if (!anyMet()) return h;
      var b = '<button type="button" role="tab" data-a="cxcat" data-s="chal"' + (on === 'chal' ? ' class="on" aria-selected="true"' : '') + '>Challengers</button>';
      return h ? h.replace('class="cxtabs"', 'class="cxtabs c6"').replace(/<\/div>$/, b + '</div>') : '<div class="cxtabs c6" role="tablist">' + b + '</div>'; };
    var oPane = codexPane; codexPane = function () {
      if (W.cxDrill && W.cxCat === 'chal') { var back = '<button type="button" class="cxback" data-a="cxhome">All sections</button>'; return back + v630CxTabs('chal') + v630Section('chal').replace(back, ''); }
      return oPane.apply(this, arguments); };
    try { var st = document.createElement('style'); st.id = 'chalcss';
      st.textContent = '#wpause .cxart.chal{text-align:left}#wpause .chpt{display:block;height:min(30vh,240px);background:50% 100%/contain no-repeat;margin:0 auto 8px}#wpause .chpt.sil{filter:brightness(0) opacity(.82)}' +
        '#wpause .chpt.q{display:flex;align-items:center;justify-content:center;height:140px;font:900 64px system-ui;color:#5c6a86;background:#1d2538;border-radius:14px}#wpause .chs{margin:0 0 6px;font:700 13px system-ui;color:#9fb4d4}#wpause .chl{margin:5px 0}' +
        '#wpause .cxtabs.c6 button{font-size:12px;min-height:44px;padding:8px 1px}';
      document.head.appendChild(st); } catch (e3) {}
    root.FFF_CHAL = { LIST: CHAL, BY: BY, BRACKET: BRACKET, met: met, beaten: beaten, rows: rows, article: article, record: recTxt, where: where, ptUrl: ptUrl,
      look: function (id) { return BY[id] && BY[id].look ? BY[id].look : null; },
      resolve: function (id) { var c = BY[id] || {}, k = root.FFF_HH && root.FFF_HH.CH && root.FFF_HH.CH[id], npc = k ? k.npc : c.npc; return { id: id, npc: npc, sprite: c.sp || '', stand: c.sp ? c.sp + '_map' : '', seat: (k && k.seat && k.seat[0]) || '', paint: (typeof PT_PAINT === 'object' && npc && PT_PAINT[npc]) || '', bust: (typeof ptPaintUrl === 'function' ? ptPaintUrl(npc, 'neutral') : '') }; } };
  } catch (eCH) { try { console.warn('CHAL init', eCH); ev('world:chal:err:' + (eCH && eCH.message)); } catch (e4) {} }
})();
