import asyncio, sys, os, socket, threading, http.server, functools, json, base64
D='/workspace/ryo-walk/wt/tools'
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=D); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
JS=open('/workspace/ryo-walk/sidefit.js').read()
async def main():
    from playwright.async_api import async_playwright
    job=sys.argv[1]; out=sys.argv[2]; frames=sys.argv[3] if len(sys.argv)>3 else ''
    srv, port = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('console', lambda m: print('C', m.text)); pg.on('pageerror', lambda e: print('ERR', e))
        await pg.goto(f'http://127.0.0.1:{port}/ryoaoi/bake.html'); await pg.wait_for_function('window.READY')
        old=base64.b64encode(open(f'/workspace/ryo-walk/old/ryo_{job}.webp','rb').read()).decode()
        TG=json.load(open('/workspace/ryo-walk/cmp/jog_targets.json')) if job=='jog' and not os.environ.get('NOTG') else {}
        await pg.evaluate('t=>{window.FIT_TARGETS=t;window.FIT_LAMBDA='+os.environ.get('LAM','0.5')+';window.FIT_NEW='+os.environ.get('NEW','0')+';window.LEAN_LO='+os.environ.get('LLO','0')+';window.LEAN_HI='+os.environ.get('LHI','0.9')+'}',TG)
        print('eval JS',flush=True); await pg.evaluate(JS); print('run',flush=True)
        res=await pg.evaluate('a=>FITRUN(a[0],a[1],a[2])',[job,'data:image/webp;base64,'+old,[int(x) for x in frames.split(',')] if frames else None])
        import re
        os.makedirs(out+'_png',exist_ok=True)
        for r in res:
            if 'png' in r: open(f'{out}_png/f{r["f"]:02d}.png','wb').write(base64.b64decode(r.pop('png').split(',')[1]))
        json.dump(res,open(out,'w'),indent=0)
        print('mean iou',sum(r['iou'] for r in res)/len(res), [round(r['iou'],2) for r in res])
        await b.close()
    srv.shutdown()
asyncio.run(main())
