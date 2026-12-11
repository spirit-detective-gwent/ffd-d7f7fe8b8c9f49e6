#!/workspace/pwenv/bin/python3
# bake.py [outdir] [looks K1,K2,HU,MA,GO,SB] : paints every sheet with cast2.js in headless Chromium (bake.html, free port) and writes the files
# under the OLD sheet names (repainted in place, same layouts, so the game wiring is unchanged). Zoom detail bakes go to <outdir>/zhi/.
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
KEYS = ['walk', 'idle', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down']
# only the sheets each old set actually has (Kagero: no fig_hurt/fig_down; gray coats: walk/idle/map/fig)
B3 = ['walk', 'idle', 'map', 'fig']
MAPW = {'HI': 88, 'NA': 88, 'SA': 88, 'UE': 88, 'OD': 96, 'KN': 96, 'TO': 88, 'DG': 88, 'GK': 87, 'BK': 84, 'CL': 72, 'DR': 84, 'F1': 112, 'F2': 112, 'F3': 112, 'RE': 87, 'QSD': 99, 'QKJ': 99, 'QCY': 72, 'QHS': 99, 'QHR': 72, 'QMO': 72, 'QNA': 72, 'QDC': 99, 'QKM': 88, 'TEM': 73, 'TGA': 124, 'TJU': 99, 'TKY': 72, 'TMX': 112, 'TNE': 76, 'TRN': 87, 'TSH': 87, 'TTK': 99, 'CDS': 98, 'CGN': 112, 'CHY': 94, 'CKO': 84, 'CMY': 83, 'NGK': 96, 'AG1': 99, 'AG2': 72, 'AG3': 84, 'AI1': 112, 'AI2': 84, 'AK1': 72, 'AK2': 84, 'AR1': 105, 'AR2': 84, 'AU1': 85, 'AU2': 99, 'AW1': 99, 'AW2': 86, 'KMP': 88}  # batch 3/4: the old map widths
ONLY = {'HI': B3 + ['sit'], 'NA': B3 + ['sit'], 'SA': B3 + ['sit'], 'UE': B3 + ['sit'], 'TO': B3 + ['sit'], 'OD': B3, 'KN': B3, 'DG': B3, 'GK': B3, 'BK': B3, 'CL': B3, 'DR': B3, 'F1': B3, 'F2': B3, 'F3': B3, 'RE': B3, 'QSD': B3, 'QKJ': B3, 'QCY': B3, 'QHS': B3, 'QHR': B3, 'QMO': B3, 'QNA': B3, 'QDC': B3, 'QKM': B3, 'TEM': B3, 'TGA': B3, 'TJU': B3, 'TKY': B3, 'TMX': B3, 'TNE': B3, 'TRN': B3, 'TSH': B3, 'TTK': B3, 'CDS': B3, 'CGN': B3, 'CHY': B3, 'CKO': B3, 'CMY': B3, 'NGK': B3, 'AG1': ['map', 'fig'], 'AG2': ['map', 'fig'], 'AG3': ['map', 'fig'], 'AI1': ['map', 'fig'], 'AI2': ['map', 'fig'], 'AK1': ['map', 'fig'], 'AK2': ['map', 'fig'], 'AR1': ['map', 'fig'], 'AR2': ['map', 'fig'], 'AU1': ['map', 'fig'], 'AU2': ['map', 'fig'], 'AW1': ['map', 'fig'], 'AW2': ['map', 'fig'], 'KMP': ['idle', 'map', 'fig'], 'KG': ['walk', 'idle', 'run', 'hurt', 'kn', 'lie', 'map', 'fig'], 'GR': ['walk', 'idle', 'map', 'fig']}
PRE = {'K1': 'c2_bosoK1', 'K2': 'c2_bosoK2', 'HU': 'c2_hustlerY', 'MA': 'mb2_depotK', 'GO': 'mb2_sentoY', 'SB': 'n13sbK', 'KA': 'c2_doormanY', 'KG': 'c2_boss', 'GR': 'c2_gray', 'CA': 'ck_cashierK',
       'HI': 'gs_hirata', 'NA': 'gs_naka', 'SA': 'gs_saito', 'UE': 'gs_ueda', 'OD': 'nq_udonY', 'KN': 'nq_bandaiY', 'TO': 'nq_tomeY', 'DG': 'nq_dagashiY', 'GK': 'nq_gachaY',
       'BK': 'nq_booksY', 'CL': 'nq_clerkY', 'DR': 'nq_drugY', 'F1': 'npc_fence', 'F2': 'npc_fence2', 'F3': 'npc_fence3', 'RE': 'npc_stall',
       'QSD': 'nq_sada', 'QKJ': 'nq_kaji', 'QCY': 'nq_chiyo', 'QHS': 'nq_hase', 'QHR': 'nq_haru', 'QMO': 'nq_mori', 'QNA': 'nq_nao', 'QDC': 'nq_depclk', 'QKM': 'fc_kameY', 'TEM': 'tn_emiY', 'TGA': 'tn_ganY', 'TJU': 'tn_junY', 'TKY': 'tn_kyokoY', 'TMX': 'tn_maxY', 'TNE': 'tn_neneY', 'TRN': 'tn_renY', 'TSH': 'tn_shinY', 'TTK': 'tn_takeruY', 'CDS': 'hc2_dashY', 'CGN': 'hc2_genY', 'CHY': 'hc2_hayamiY', 'CKO': 'hc2_kojiY', 'CMY': 'hc2_mayuY', 'NGK': 'n13gkN', 'AG1': 'tn_a_gk1Y', 'AG2': 'tn_a_gk2Y', 'AG3': 'tn_a_gk3Y', 'AI1': 'tn_a_iz1Y', 'AI2': 'tn_a_iz2Y', 'AK1': 'tn_a_kr1Y', 'AK2': 'tn_a_kr2Y', 'AR1': 'tn_a_rm1Y', 'AR2': 'tn_a_rm2Y', 'AU1': 'tn_a_ud1Y', 'AU2': 'tn_a_ud2Y', 'AW1': 'tn_a_wg1Y', 'AW2': 'tn_a_wg2Y', 'KMP': 'fc_kamePY'}
ACT = {'K1': 'c2x_act_bosoK1', 'K2': 'c2x_act_bosoK2', 'HU': 'c2x_act_hustlerY'}
ZHI = {'KA': 'c2_doormanY', 'KG': 'c2_boss', 'K1': 'c2_bosoK1', 'K2': 'c2_bosoK2', 'HU': 'c2_hustlerY', 'MA': 'mb2_depotM', 'GO': 'mb2_sentoY'}
EXTRA = {'MA': [('fig', 'mb2_depotM_fig'), ('fig_hurt', 'mb2_depotM_fig_hurt')], 'KG': [('fig_hurt', 'bf_c2_boss_fig_hurt'), ('fig_down', 'bf_c2_boss_fig_down')]}  # Masa's battle reads depotM; Kagero's hurt/down read bf_c2_boss  # Masa's battle reads the depotM figure
def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, srv.server_address[1]
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'world')
    looks = sys.argv[2].split(',') if len(sys.argv) > 2 else list(PRE)
    os.makedirs(os.path.join(out, 'zhi'), exist_ok=True); srv, port = serve(); errs = []
    def w(name, d): open(os.path.join(out, name + '.webp'), 'wb').write(base64.b64decode(d.split(',')[1]))
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/bake.html'); await pg.wait_for_function('window.READY')
        for v in looks:
            await pg.evaluate('w=>{window.MAPW=w}', MAPW.get(v, 99))
            for k in ONLY.get(v, KEYS): w(f'{PRE[v]}_{k}', await pg.evaluate('a=>bake(a[0],a[1])', [v, k]))
            for k, nm in EXTRA.get(v, []): w(nm, await pg.evaluate('a=>bake(a[0],a[1])', [v, k]))
            if v in ACT: w(ACT[v], await pg.evaluate('a=>bake(a[0],a[1])', [v, 'act']))
            if v in ZHI:
                for z in ['hi', 'hurt_hi', 's1']: w(f'zhi/{ZHI[v]}_{z}', await pg.evaluate('a=>bakeZ(a[0],a[1])', [v, z]))
            if v == 'GO': w('mb2_sentoY_carry', await pg.evaluate('()=>bakeCarry()'))
            print('baked', v, flush=True)
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
