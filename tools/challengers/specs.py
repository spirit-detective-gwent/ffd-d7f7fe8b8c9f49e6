"""v6568-challengers: the six handheld challengers' own looks (handmade palette repaint + hand-drawn overlays of existing cel sheets).
Ch1: Arai Sota, Ueda Rin, Fujii Kaito, Taniguchi Haru, Glitch Kono each get world/hc_<id>_{walk,idle,map,fig}.webp.
Sakai Yuto already owns his sheets (yuto_*); he is registered under the same lookup (see chal.js CHAL_LOOK) without a copy.
Rule keys (recolor.py): h/s/v ranges pick pixels, y/x = fraction of the figure box, to = the new colour (the sheet's shading kept)."""
def rule(y, to, x=None, v=(0.0, 1), s=(0, 1), h=None, gamma=1.0, ns=True, cc=False, grow=0, gv=None, gs=None, gh=None):
    r = dict(y=y, to=to, v=v, s=s, gamma=gamma)
    if cc: r['cc'] = 1
    if grow: r['grow'] = grow; r['gv'] = gv; r['gs'] = gs
    if gh: r['gh'] = gh
    if x: r['x'] = x
    if h: r['h'] = h
    if ns: r['ns'] = 1
    return r
SPECS = {
  # Arai Sota: black hair, grey blazer over an open white shirt, earphones round the neck (overlay)
  'sota': ('art_stu', [
     rule((0.0, 0.16), '#1b1b24', s=(0.12, 1), v=(0.1, 0.75)),
     rule((0.14, 0.5), '#7c808c', v=(0.13, 0.5), s=(0, 0.45)),
  ]),
  # Ueda Rin: chestnut ponytail, red tie (overlay), navy sailor, gold neckerchief
  'rin': ('hina', [
     rule((0.0, 0.4), '#7a4a2c', v=(0.1, 0.5), s=(0.05, 1), h=(190, 290)),
     rule((0.14, 0.26), '#d9a63a', h=(340, 20), s=(0.4, 1), v=(0.3, 1)),
  ]),
  # Fujii Kaito: curly brown hair, black school jacket; ink on his hands + a pencil behind the ear (overlay)
  'kaito': ('art_stu', []),
  # Taniguchi Haru: cafeteria-teal vest, dark hair, white bandana (overlay)
  'haru': ('cafe_stu', [
     rule((0.0, 0.14), '#17141c', v=(0.08, 0.7), s=(0.12, 1), h=(10, 50)),
     rule((0.26, 0.58), '#2e8c84', h=(30, 60), s=(0.18, 0.7), v=(0.55, 1)),
  ]),
  # Glitch Kono: black hood, black jacket with neon-green trim (overlay), visor (overlay)
  'glitch': ('informant', [
     rule((0.0, 0.1), '#15151c', v=(0.2, 1), s=(0, 0.5)),
     rule((0.16, 0.56), '#17181f', v=(0.1, 0.6), s=(0, 1)),
  ]),
  # Kurosawa 'Rewind' Jun (Ch2 semifinal cheater): bleached blond, VHS-violet bomber, a double-triangle rewind patch (overlay). Written under the
  # tourney branch's stable keys (world/tn_junY_*), see build.OUT.
  'jun': ('c2_suitK2', [
     rule((0.0, 0.16), '#e0c862', h=(330, 30), s=(0.3, 1), v=(0.12, 0.5), cc=True, grow=2, gv=(0.12, 0.8), gs=(0.15, 1), gh=(335, 16)),
     rule((0.15, 0.56), '#5a3a9c', h=(330, 30), s=(0.35, 1), v=(0.15, 1)),
     rule((0.15, 0.56), '#5a3a9c', h=(30, 60), s=(0.5, 1), v=(0.3, 1), ns=False, x=(0.2, 0.8)),
  ]),
}
