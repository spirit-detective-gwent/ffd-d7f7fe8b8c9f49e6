import sys; sys.path.insert(0, '/workspace/ch2-arrival-582/tools/ch2arr')
from lib2 import *
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 0)
        L('keys', json.dumps(await J(pg, "(function(){var K=Object.keys(IMG);return {bow:K.filter(function(k){return /bow/.test(k)}),sal:K.filter(function(k){return /sal|suit|office/.test(k)&&/_map$/.test(k)}).slice(0,30),kuro:K.filter(function(k){return /kurogane/.test(k)}),bouncer:K.filter(function(k){return /^bouncer|^c2_hustler/.test(k)}),ryo:K.filter(function(k){return /^ryo_/.test(k)}),aoi:K.filter(function(k){return /^aoi_/.test(k)}),g5:typeof G5ROW!=='undefined'?G5ROW:null,c2punk:typeof C2PUNK!=='undefined'?C2PUNK:null,cine2:typeof C2CINE2!=='undefined'?C2CINE2:null,c2k:typeof C2K!=='undefined'?[C2K[C2PUNK],C2K.bouncer]:null,G38:{OUT:G38.OUT,HOME:G38.HOME,ROPES:G38.ROPES,RING:G38.RING,ROUTE_IN:G38.ROUTE_IN,REF:G38.REF},door:(INT.c2_gym&&JSON.stringify(INT.c2_gym).slice(0,600))}})()")))
        L('errs', errs[:5]); await b.close()
asyncio.run(main())
