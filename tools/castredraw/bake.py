#!/workspace/pwenv/bin/python3
# bake.py outdir WHO [keys]: serves tools/ on a free port, paints one character's sheets with ../ryoaoi/ra.js + cast.js in headless Chromium (bake.html)
# and writes <outdir>/<name>.webp (names in OUT below: the same file names the old sheets used, so nothing old stays in world/).
import asyncio, sys, os, base64, socket, threading, http.server, functools
HERE = os.path.dirname(os.path.abspath(__file__))
LAY = {  # per character: job -> world file name (the old sheet names, same layouts)
  'BANDO': {'walk': 'bando_walk', 'cw': 'bando_cw', 'run': 'bando_run', 'hurt': 'bando_hurt', 'kn': 'bando_kn', 'map': 'bando_map', 'lie': 'bando_lie'},
  'MAI': {'cw': 'mai_cw', 'run': 'mai_run', 'hurt': 'mai_hurt', 'kn': 'mai_kn', 'lie': 'mai_lie'},
  'PAINT': {'walk': 'paint_walk', 'run': 'paint_run', 'hurt': 'paint_hurt', 'kn': 'paint_kn', 'lie': 'paint_lie', 'map256': 'paint_map'},
  'HINA': {'walk': 'hina_walk', 'run': 'hina_run', 'idle': 'hina_idle', 'map256': 'hina_map'},
  'MIO': {'walk': 'mio_walk', 'run': 'mio_run', 'idle': 'mio_idle', 'map256': 'mio_map'},
  'KAEDEF': {'walk': 'kaedef_walk', 'run': 'kaedef_run', 'idle': 'kaedef_idle', 'map256': 'kaedef_map'},
  'AYAF': {'walk': 'ayaf_walk', 'run': 'ayaf_run', 'idle': 'ayaf_idle', 'map256': 'ayaf_map'},
  'BULLY1': {'walk': 'bully1_walk', 'run': 'bully1_run', 'hurt': 'bully1_hurt', 'kn': 'bully1_kn', 'lie': 'bully1_lie', 'map128': 'bully1_map'},
  'BULLY2': {'walk': 'bully2_walk', 'run': 'bully2_run', 'hurt': 'bully2_hurt', 'kn': 'bully2_kn', 'lie': 'bully2_lie', 'map128': 'bully2_map'},
  'BULLY3': {'walk': 'bully3_walk', 'run': 'bully3_run', 'hurt': 'bully3_hurt', 'kn': 'bully3_kn', 'lie': 'bully3_lie', 'map128': 'bully3_map'},
  'BULLY4': {'walk': 'bully4_walk', 'run': 'bully4_run', 'hurt': 'bully4_hurt', 'kn': 'bully4_kn', 'lie': 'bully4_lie', 'map128': 'bully4_map'},
  'KENTA': {'walk': 'kenta_walk', 'run': 'kenta_run', 'idle': 'kenta_idle', 'map256': 'kenta_map'},
  'YUTO': {'walk': 'yuto_walk', 'run': 'yuto_run', 'idle': 'yuto_idle', 'map256': 'yuto_map'},
  'ART_STU': {'walk': 'art_stu_walk', 'run': 'art_stu_run', 'idle': 'art_stu_idle', 'map256': 'art_stu_map'},
  'CAFE_STU': {'walk': 'cafe_stu_walk', 'run': 'cafe_stu_run', 'idle': 'cafe_stu_idle', 'map256': 'cafe_stu_map'},
  'HALL_MON': {'walk': 'hall_mon_walk', 'run': 'hall_mon_run', 'hurt': 'hall_mon_hurt', 'kn': 'hall_mon_kn', 'lie': 'hall_mon_lie', 'map256': 'hall_mon_map'},
  'KURATA': {'cw': 'kurata_cw', 'run': 'kurata_run', 'hurt': 'kurata_hurt', 'kn': 'kurata_kn', 'lie': 'kurata_lie', 'map': 'kurata_map'},
  'DAICHI': {'walk': 'daichi_walk', 'idle': 'daichi_idle', 'map256': 'daichi_map'},
  'HC_HARU': {'walk': 'hc_haru_walk', 'idle': 'hc_haru_idle', 'map256': 'hc_haru_map'},
  'HC_KAITO': {'walk': 'hc_kaito_walk', 'idle': 'hc_kaito_idle', 'map256': 'hc_kaito_map'},
  'HC_RIN': {'walk': 'hc_rin_walk', 'idle': 'hc_rin_idle', 'map256': 'hc_rin_map'},
  'IORI': {'walk': 'iori_walk', 'idle': 'iori_idle', 'map256': 'iori_map'},
  'OWV_BOY': {'walk': 'owv_boy_walk', 'idle': 'owv_boy_idle', 'map256': 'owv_boy_map'},
  'OWV_GIRL': {'walk': 'owv_girl_walk', 'idle': 'owv_girl_idle', 'map256': 'owv_girl_map'},
  'RC_GEN': {'walk': 'rc_gen_walk', 'idle': 'rc_gen_idle', 'map256': 'rc_gen_map'},
  'RC_KOTA': {'walk': 'rc_kota_walk', 'idle': 'rc_kota_idle', 'map256': 'rc_kota_map'},
  'RC_REI': {'walk': 'rc_rei_walk', 'idle': 'rc_rei_idle', 'map256': 'rc_rei_map'},
  'RC_SHIN': {'walk': 'rc_shin_walk', 'idle': 'rc_shin_idle', 'map256': 'rc_shin_map'},
  'RC_TAICHI': {'walk': 'rc_taichi_walk', 'idle': 'rc_taichi_idle', 'map256': 'rc_taichi_map'},
  'RC_YUMA': {'walk': 'rc_yuma_walk', 'idle': 'rc_yuma_idle', 'map256': 'rc_yuma_map'},
  'RS_HOSHI': {'walk': 'rs_hoshi_walk', 'idle': 'rs_hoshi_idle', 'map256': 'rs_hoshi_map'},
  'RS_JUN': {'walk': 'rs_jun_walk', 'idle': 'rs_jun_idle', 'map256': 'rs_jun_map'},
  'RS_REN': {'walk': 'rs_ren_walk', 'idle': 'rs_ren_idle', 'map256': 'rs_ren_map'},
  'RS_SHO': {'walk': 'rs_sho_walk', 'idle': 'rs_sho_idle', 'map256': 'rs_sho_map'},
  'RS_TARO': {'walk': 'rs_taro_walk', 'idle': 'rs_taro_idle', 'map256': 'rs_taro_map'},
  'STU_MORI': {'walk': 'stu_mori_walk', 'hurt': 'stu_mori_hurt', 'kn': 'stu_mori_kn', 'map128': 'stu_mori_map'},
  'STU_TANAKA': {'walk': 'stu_tanaka_walk', 'hurt': 'stu_tanaka_hurt', 'kn': 'stu_tanaka_kn', 'map128': 'stu_tanaka_map'},
  'STU_KIMURA': {'walk': 'stu_kimura_walk', 'hurt': 'stu_kimura_hurt', 'kn': 'stu_kimura_kn', 'map128': 'stu_kimura_map'},
  'MIZUNO': {'cw': 'mizuno_cw', 'kn': 'mizuno_kn', 'walk4': 'mizuno_walk', 'mapn': 'mizuno_map'},
}
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(HERE)); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'world')
    who = sys.argv[2]; OUT = LAY[who]
    only = [k for k in sys.argv[3].split(',') if k] if len(sys.argv) > 3 else None
    SK = float(os.environ.get('SK', '1.2')); FK = float(os.environ.get('FK', '0.96'))
    srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.add_init_script(f'window.SK={SK};window.FK={FK};')
        await pg.goto(f'http://127.0.0.1:{port}/castredraw/bake.html?who={who}'); await pg.wait_for_function('window.READY')
        for k, name in OUT.items():
            if only and k not in only: continue
            d = await pg.evaluate('k=>bake(k)', k); open(os.path.join(out, name + '.webp'), 'wb').write(base64.b64decode(d.split(',')[1])); print('baked', k, '->', name)
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
