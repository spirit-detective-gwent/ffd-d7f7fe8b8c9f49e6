# Locked #4: the fight-ending grey is tied to the enemy LANDING, not a timer. Grey only through the slow punch;
# at ground impact a small thud, the colour fades back over ~0.3 s and the slow-down ends at the same moment,
# so the KO line plays in full colour at normal speed.
rep(r"""AU.play('roundwin', { gain: 1 }); ev('fin:ko'); ev('sm:fin:hit'); timeTo(1, 500 * K); /* Erik t1029u: ease back 350 -> 500 ms */""",
    r"""AU.play('roundwin', { gain: 1 }); ev('fin:ko'); ev('sm:fin:hit'); timeTo(0.35, 160); /* ch1-script #4: still slow through the punch; full speed comes back at the landing (land below) */""", tag='V4')
rep(r"""    function showP(i) { if (i >= seq.length) return; var prev = poses[poses.length - 1], el = noCam(function () { return koPose(lose, key, seq[i], rr, flip); }); if (el) { unzEl(el); poses.push(el); if (prev) prev.classList.add('out'); } if (seq[i] === 'down') AU.play('kick', { gain: 0.55, rate: 0.7 }); }""",
    r"""    var landed = false; function land(why) { if (landed) return; landed = true; if (tok !== SM.tok && why !== 'tap') return; bwOff(300); timeTo(1, 300); if (why !== 'down') AU.play('kick', { gain: 0.45, rate: 0.75 }); ev('sm:land:' + why); } /* ch1-script #4: the ground impact: thud, colour back over 0.3 s, slow-down ends with it */
    function showP(i) { if (i >= seq.length) return; var prev = poses[poses.length - 1], el = noCam(function () { return koPose(lose, key, seq[i], rr, flip); }); if (el) { unzEl(el); poses.push(el); if (prev) prev.classList.add('out'); } if (seq[i] === 'down') AU.play('kick', { gain: 0.55, rate: 0.7 }); if (i === 0) land(seq[i] === 'down' ? 'down' : 'kneel'); }""", tag='V4')
rep(r"""    if (PRE) { try { if (an) an.cancel(); } catch (eA) {} an = null; ST.koAn = null; poses.push(PRE); PRE.classList.add('on'); body.style.opacity = '0'; ev('sm:down:adopt'); } /* v7: already down (the special's outro) */""",
    r"""    if (PRE) { try { if (an) an.cancel(); } catch (eA) {} an = null; ST.koAn = null; poses.push(PRE); PRE.classList.add('on'); body.style.opacity = '0'; ev('sm:down:adopt'); } /* v7: already down (the special's outro) */
    var LAND_MS = PRE ? 0 : Math.round(kb * 0.72); /* ch1-script #4: when the down / kneel pose lands */""", tag='V4')
rep(r"""    var ce = null; if (say) setTimeout(function () { if (tok !== SM.tok) return; ce = cap('smCapE', nm, say, '#ff6b6b', true); ce.type(function () {}); ev('sm:cap:enemy:' + kid); }, Math.round(kb * 0.6));""",
    r"""    if (PRE) land('pre');
    var ce = null; if (say) setTimeout(function () { if (tok !== SM.tok) return; ce = cap('smCapE', nm, say, '#ff6b6b', true); ce.type(function () {}); ev('sm:cap:enemy:' + kid); }, LAND_MS + 320); /* ch1-script #4: after the colour is back */""", tag='V4')
rep(r"""    await new Promise(function (res) { var d = false, t = setTimeout(fin, (big ? dur + 600 * K : Math.max(dur, 1900 * K)) + 40); function fin() { if (d) return; d = true; clearTimeout(t); untap();""",
    r"""    await new Promise(function (res) { var d = false, t = setTimeout(fin, (big ? dur + 600 * K : Math.max(dur, 1900 * K)) + 360); function fin() { if (d) return; d = true; clearTimeout(t); untap(); land('tap');""", tag='V4')
