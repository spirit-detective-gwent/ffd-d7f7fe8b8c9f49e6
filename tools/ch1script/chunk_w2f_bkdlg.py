# chunk W2F-BKDLG (platform hang, pre-existing in live v6.5.75): after the chase the station's last frame (#bkui, fixed, z-index 940) stays up as
# the backdrop while bkEnd's scene() plays, but #wdlg (z-index 40, no stacking-context ancestor) sat UNDER it: the dialog was invisible and every
# real tap on Next hit #bkui (script .click() still worked, which is why paths2.py passed). Fix: from bkEnd until bkClose the body carries
# 'bkdlg', which lifts the dialog (and the essence toast) above #bkui. CSS + two class toggles; no loop.
T = 'W2F-BKDLG'
rep(r"""#bkui.done .ring{display:none}';""",
    r"""#bkui.done .ring{display:none}' + 'body.bkdlg #wdlg{z-index:960}body.bkdlg #wtoast{z-index:961}'; /* W2F-BKDLG */""", tag=T + ':css')
rep(r"""function bkEnd(B, grade) { if (B.end) return; sotaChaseCut(grade);""",
    r"""function bkEnd(B, grade) { if (B.end) return; document.body.classList.add('bkdlg'); sotaChaseCut(grade);""", tag=T + ':on')
rep(r"""document.body.classList.remove('bktown'); if (B.el) B.el.remove(); W.bike = null;""",
    r"""document.body.classList.remove('bktown'); document.body.classList.remove('bkdlg'); if (B.el) B.el.remove(); W.bike = null;""", tag=T + ':off')
