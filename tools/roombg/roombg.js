/* @@FFF_RBG_BEGIN roombg-fix: leftover room canvases.
 * Each Ch2 room painter (Minato-sō / Hase s2P2Room_*, Funayado s2P3Room_boat, Quay garage s2P4Room_gar,
 * depot s2P5Room_*, Chiyo Wagashi s2Room, j6 rooms j6Room_*) only cleans up while its own room is painting,
 * and all of them insert at #wimap's first child, so a canvas left from an earlier room sits ON TOP of the
 * next room's art (e.g. Funayado / ramen / hotel / karaoke showed the Minato-sō lobby after a Minato-sō visit,
 * and the lobby canvas also stayed over the town's top-left corner).
 * Fix: one sweep after every interior / town switch (wraps the outermost intGo). It removes every owned room
 * canvas whose room is not the room now shown (painters keep their canvases cached and re-insert them when
 * their room is entered again), and hides the town façade overlays while inside an interior.
 * Runs only on a room switch: no new loop. nqRoom / nqSento / ginkoArt already drop themselves on intGo. */
;(function () {
  try {
    if (window.FFF_RBG || typeof intGo !== 'function') return;
    var OWN = [
      [/^s2P2Room_([a-z0-9]+)$/i, 1], [/^s2P5Room_([a-z0-9]+)$/i, 1], [/^j6Room_([a-z0-9]+)$/i, 1],
      [/^s2P3Room_boat$/, 'boat'], [/^s2P4Room_gar$/, 'gar'], [/^s2Room$/, 'waga']
    ];
    var FAC = /^(s2[A-Za-z]*South|s2WagaDoor|lnDoor)$/;
    function owner(id) {
      for (var i = 0; i < OWN.length; i++) { var m = OWN[i][0].exec(id); if (m) return typeof OWN[i][1] === 'string' ? OWN[i][1] : m[1]; }
      return null;
    }
    function sweep() {
      var k = null, inside = !!(W && W.inside);
      try { k = typeof c2Room === 'function' ? c2Room() : null; } catch (e0) {}
      var interior = inside && k !== 'town', gone = 0, list = document.querySelectorAll('canvas[id]');
      for (var i = 0; i < list.length; i++) {
        var el = list[i], id = el.id, o = owner(id);
        if (o) { if (o !== k && el.parentNode) { el.parentNode.removeChild(el); gone++; } continue; }
        if (FAC.test(id)) {
          if (interior) { if (el.style.visibility !== 'hidden') { el.style.visibility = 'hidden'; el.setAttribute('data-rbg', '1'); } }
          else if (el.getAttribute('data-rbg')) { el.style.visibility = ''; el.removeAttribute('data-rbg'); }
        }
      }
      if (gone) { try { ev('world:rbg:drop:' + (k || '-') + ':' + gone); } catch (e1) {} }
      return gone;
    }
    var intGoRbg = intGo;
    intGo = function () { var r = intGoRbg.apply(this, arguments); try { sweep(); } catch (e2) {} return r; };
    window.FFF_RBG = { v: 1, sweep: sweep, owner: owner };
  } catch (eR) { try { ev('world:rbg:err:' + (eR && eR.message)); } catch (e3) {} }
})();
/* @@FFF_RBG_END */
