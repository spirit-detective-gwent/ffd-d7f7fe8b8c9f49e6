#!/workspace/pwenv/bin/python3
# sheets.py <old_dir> <new_dir> <out_dir> [batch 1|2|3|4]: before/after contact sheets per character (old on top, new below; overworld + battle/key poses)
import sys, os
from PIL import Image, ImageDraw
O, N, OUT = sys.argv[1:4]; BATCH = sys.argv[4] if len(sys.argv) > 4 else '1'; os.makedirs(OUT, exist_ok=True)
CH = [('c2_bosoK1', 'Masa Rider (c2_boso, look K1)', 'c2x_act_bosoK1', 'c2_bosoK1', 'c2_bosoK1'), ('c2_bosoK2', 'Dock Hand (c2_bosoD, look K2)', 'c2x_act_bosoK2', 'c2_bosoK2', 'c2_bosoK2'),
      ('c2_hustlerY', 'Hustler Runner (c2_hustler / n13hus)', 'c2x_act_hustlerY', 'c2_hustlerY', 'c2_hustlerY'), ('mb2_depotK', 'Foreman Masa (mb2_depot)', None, 'mb2_depotM', 'mb2_depotM'),
      ('mb2_sentoY', 'Goda (mb2_sento)', None, 'mb2_sentoY', 'mb2_sentoY'), ('n13sbK', 'Sabu (n13sb)', None, 'n13sbK', None)]
CH2 = [('c2_doormanY', 'Kaneda (c2_doorman)', None, 'c2_doormanY', 'c2_doormanY'), ('ck_cashierK', 'Cage Cashier (ck_cashier)', None, 'ck_cashierK', None),
       ('c2_boss', 'Kagero (c2_boss; hurt/down = bf_c2_boss)', None, 'c2_boss', 'c2_boss'), ('c2_gray', 'Gray coat (c2_gray)', None, 'c2_gray', None)]
CH3 = [(p, n, None, p, None) for p, n in [('gs_hirata', 'Hirata (bath-house regular)'), ('gs_naka', 'Naka (bath-house regular)'), ('gs_saito', 'Saito (bath-house regular)'), ('gs_ueda', 'Ueda (bath-house regular)'),
       ('nq_udonY', 'Oda (udon)'), ('nq_bandaiY', 'Kanda (bath-house bandai)'), ('nq_tomeY', 'Tome-baa'), ('nq_dagashiY', 'Fumi (dagashi)'), ('nq_gachaY', 'Gacha Kid'), ('nq_booksY', 'Hon (books)'),
       ('nq_clerkY', 'Clerk'), ('nq_drugY', 'Ono (pharmacy)'), ('npc_fence', 'Fence Hachi'), ('npc_fence2', 'Fence Moku'), ('npc_fence3', 'Fence Sora'), ('npc_stall', 'Rei (stall)')]]
CH4 = [(p, n, None, p, None) for p, n in [('nq_sada', 'Sada (quest)'), ('nq_kaji', 'Kaji (quest)'), ('nq_chiyo', 'Chiyo (quest)'), ('nq_hase', 'Hase (quest)'), ('nq_haru', 'Haru (quest)'), ('nq_mori', 'Mori (quest)'),
       ('nq_nao', 'Nao (quest)'), ('nq_depclk', 'Depot clerk'), ('fc_kameY', 'Kame (food cart)'), ('fc_kamePY', 'Kame (arrival look, fc_kameP)'), ('n13gkN', 'Mr. Gekko (n13gk)'),
       ('tn_emiY', 'Emi (tournament)'), ('tn_ganY', 'Gan (tournament)'), ('tn_junY', 'Jun (tournament)'), ('tn_kyokoY', 'Kyoko (tournament)'), ('tn_maxY', 'Max (tournament)'), ('tn_neneY', 'Nene (tournament)'),
       ('tn_renY', 'Ren (tournament)'), ('tn_shinY', 'Shin (tournament)'), ('tn_takeruY', 'Takeru (tournament)'), ('hc2_dashY', 'Dash (challenger)'), ('hc2_genY', 'Gen (challenger)'), ('hc2_hayamiY', 'Hayami (challenger)'),
       ('hc2_kojiY', 'Koji (challenger)'), ('hc2_mayuY', 'Mayu (challenger)')] + [('tn_a_%sY' % k, 'Tournament crowd %s' % k) for k in 'gk1 gk2 gk3 iz1 iz2 kr1 kr2 rm1 rm2 ud1 ud2 wg1 wg2'.split()]]
if BATCH == '2': CH = CH2
if BATCH == '3': CH = CH3
if BATCH == '4': CH = CH4
CW, CHH = 208, 272
def fit(im, w=CW, h=CHH, s=0.95):
    if im is None: return Image.new('RGBA', (w, h))
    k = min(w * s / im.width, h * s / im.height); im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k)))); c = Image.new('RGBA', (w, h)); c.alpha_composite(im, ((w - im.width) // 2, h - im.height - 4)); return c
def cells(D, p, act, fig, zhi):
    L = []
    def ld(f):
        for g in (f, 'bf_' + f):
            if os.path.exists(f'{D}/{g}.webp'): return Image.open(f'{D}/{g}.webp').convert('RGBA')
        return None
    def crop(im, box): return im.crop(box) if im is not None else Image.new('RGBA', (box[2] - box[0], box[3] - box[1]))
    w = ld(p + '_walk')
    for r, nm in enumerate(['walk F', 'walk L', 'walk R', 'walk B'] if w is not None else []):
        for c in (0, 3): L.append((nm + str(c), w.crop((c * CW, r * CHH, c * CW + CW, r * CHH + CHH))))
    SH = [('idle', 'idle'), ('run', 'run L'), ('hurt', 'hurt'), ('kn', 'kneel')] if BATCH not in '34' else [('idle', 'idle')] + ([('sit', 'sit F'), ('sit3', 'sit B')] if ld(p + '_sit') is not None else [])
    for sh, nm in SH:
        im = ld(p + '_' + sh.rstrip('3')); r = 3 if sh == 'sit3' else 1 if sh == 'run' else 0; c = 2 if sh == 'run' else 1; L.append((nm, crop(im, (c * CW, r * CHH, c * CW + CW, r * CHH + CHH))))
    L.append(('map', fit(ld(p + '_map'))))
    if ld(p + '_lie') is not None: L.append(('lie', fit(crop(ld(p + '_lie'), (0, 0, 336, 128)), s=0.98)))
    for sh in ['fig', 'fig_hurt', 'fig_down']:
        im = ld(fig + '_' + sh)
        if im is not None: L.append(('battle ' + (sh[4:] or 'stand'), fit(im)))
    if zhi and os.path.exists(f'{D}/zhi/{zhi}_hi.webp'): L.append(('zoom', fit(Image.open(f'{D}/zhi/{zhi}_hi.webp').convert('RGBA')))); L.append(('zoom hurt', fit(Image.open(f'{D}/zhi/{zhi}_hurt_hi.webp').convert('RGBA'))))
    if act:
        a = ld(act)
        for r, nm in enumerate(['act smoke', 'act shove L', 'act shove R', 'act lean', 'act spray']): L.append((nm, a.crop((CW, r * CHH, 2 * CW, r * CHH + CHH))))
    return L
for p, title, act, fig, zhi in CH:
    A, B = cells(O, p, act, fig, zhi), cells(N, p, act, fig, zhi); n = len(A); per = 12; rows = (n + per - 1) // per
    img = Image.new('RGBA', (per * CW, 40 + rows * (2 * CHH + 30)), (92, 92, 112, 255)); d = ImageDraw.Draw(img); d.text((10, 10), title + '   (each block: OLD top / NEW bottom)', fill=(255, 255, 210))
    for i in range(n):
        x = (i % per) * CW; y = 40 + (i // per) * (2 * CHH + 30)
        d.text((x + 6, y), A[i][0], fill=(230, 230, 240)); img.alpha_composite(A[i][1], (x, y + 14)); img.alpha_composite(B[i][1], (x, y + 14 + CHH))
        d.line((x, y + 14 + CHH, x + CW, y + 14 + CHH), fill=(140, 140, 160))
    img.convert('RGB').save(f'{OUT}/before_after_{p}.png'); print('wrote', f'{OUT}/before_after_{p}.png')
# lineup: front walk frame + battle figure of all six, old row / new row
img = Image.new('RGBA', (2 * min(len(CH), 8) * CW, ((len(CH) + 7) // 8) * (2 * CHH + 20) + 30), (92, 92, 112, 255)); d = ImageDraw.Draw(img); d.text((10, 8), 'Batch ' + BATCH + ' lineup: OLD (top) / NEW (bottom), overworld front + battle figure', fill=(255, 255, 210))
for i, (p, title, act, fig, zhi) in enumerate(CH):
    for j, D in enumerate((O, N)):
        X = (i % 8) * 2 * CW; Y = 30 + (i // 8) * (2 * CHH + 20) + j * CHH
        img.alpha_composite(Image.open(f'{D}/{p}_walk.webp').convert('RGBA').crop((0, 0, CW, CHH)) if os.path.exists(f'{D}/{p}_walk.webp') else fit(Image.open(f'{D}/{p}_map.webp').convert('RGBA')), (X, Y)); img.alpha_composite(fit(Image.open(f'{D}/{fig}_fig.webp').convert('RGBA')), (X + CW, Y))
img.convert('RGB').save(f'{OUT}/lineup_batch{BATCH}.png'); print('wrote lineup')
