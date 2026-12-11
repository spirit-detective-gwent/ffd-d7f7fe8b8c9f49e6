#!/workspace/pwenv/bin/python3
# bake.py [outdir] [looks K1,K2,HU,MA,GO,SB] : paints every sheet with cast2.js in headless Chromium (bake.html, free port) and writes the files
# under the OLD sheet names (repainted in place, same layouts, so the game wiring is unchanged). Zoom detail bakes go to <outdir>/zhi/.
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
KEYS = ['walk', 'idle', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down']
# only the sheets each old set actually has (Kagero: no fig_hurt/fig_down; gray coats: walk/idle/map/fig)
B3 = ['walk', 'idle', 'map', 'fig']
MAPW = {'HI': 88, 'NA': 88, 'SA': 88, 'UE': 88, 'OD': 96, 'KN': 96, 'TO': 88, 'DG': 88, 'GK': 87, 'BK': 84, 'CL': 72, 'DR': 84, 'F1': 112, 'F2': 112, 'F3': 112, 'RE': 87}  # batch 3: the old map widths
ONLY = {'HI': B3 + ['sit'], 'NA': B3 + ['sit'], 'SA': B3 + ['sit'], 'UE': B3 + ['sit'], 'TO': B3 + ['sit'], 'OD': B3, 'KN': B3, 'DG': B3, 'GK': B3, 'BK': B3, 'CL': B3, 'DR': B3, 'F1': B3, 'F2': B3, 'F3': B3, 'RE': B3, 'KG': ['walk', 'idle', 'run', 'hurt', 'kn', 'lie', 'map', 'fig'], 'GR': ['walk', 'idle', 'map', 'fig']}
PRE = {'K1': 'c2_bosoK1', 'K2': 'c2_bosoK2', 'HU': 'c2_hustlerY', 'MA': 'mb2_depotK', 'GO': 'mb2_sentoY', 'SB': 'n13sbK', 'KA': 'c2_doormanY', 'KG': 'c2_boss', 'GR': 'c2_gray', 'CA': 'ck_cashierK',
       'HI': 'gs_hirata', 'NA': 'gs_naka', 'SA': 'gs_saito', 'UE': 'gs_ueda', 'OD': 'nq_udonY', 'KN': 'nq_bandaiY', 'TO': 'nq_tomeY', 'DG': 'nq_dagashiY', 'GK': 'nq_gachaY',
       'BK': 'nq_booksY', 'CL': 'nq_clerkY', 'DR': 'nq_drugY', 'F1': 'npc_fence', 'F2': 'npc_fence2', 'F3': 'npc_fence3', 'RE': 'npc_stall'}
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
