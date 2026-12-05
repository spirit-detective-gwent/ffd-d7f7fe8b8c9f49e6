# chunk W2F-BKDLG (platform hang, pre-existing in live v6.5.75): after the chase the station's last frame (#bkui: a body child, fixed, z-index 940)
# stays up as the backdrop while bkEnd's scene() plays, but #wdlg lives inside #app (position:fixed = its own stacking context at z auto), so
# the dialog sat UNDER #bkui whatever its z-index: invisible, and every real tap on Next hit #bkui (script .click() still worked, which is why
# paths2.py passed). Fix: from bkEnd until bkClose the dialog (and the essence toast) move up to <body>, after #bkui, at z-index 960/961;
# bkClose puts them back where they were. Same viewport geometry (#app is full-screen fixed). DOM moves + CSS only; no loop.
T = 'W2F-BKDLG'
rep(r"""#bkui.done .ring{display:none}';""",
    r"""#bkui.done .ring{display:none}' + 'body.bkdlg>#wdlg{z-index:960}body.bkdlg>#wtoast{z-index:961}'; /* W2F-BKDLG */""", tag=T + ':css')
rep(r"""function bkEnd(B, grade) { if (B.end) return; sotaChaseCut(grade);""",
    r"""function bkDlgUp(B) { if (B.dlgHome) return; B.dlgHome = ['wdlg', 'wtoast'].map(function (id) { var e = document.getElementById(id); if (!e || !e.parentNode || e.parentNode === document.body) return null; var h = [e, e.parentNode, e.nextSibling]; document.body.appendChild(e); return h; }); document.body.classList.add('bkdlg'); }
function bkDlgDown(B) { document.body.classList.remove('bkdlg'); var H = B.dlgHome; B.dlgHome = null; (H || []).forEach(function (h) { if (!h) return; try { if (h[2] && h[2].parentNode === h[1]) h[1].insertBefore(h[0], h[2]); else h[1].appendChild(h[0]); } catch (e) {} }); }
function bkEnd(B, grade) { if (B.end) return; bkDlgUp(B); sotaChaseCut(grade);""", tag=T + ':on')
rep(r"""document.body.classList.remove('bktown'); if (B.el) B.el.remove(); W.bike = null;""",
    r"""document.body.classList.remove('bktown'); bkDlgDown(B); if (B.el) B.el.remove(); W.bike = null;""", tag=T + ':off')
