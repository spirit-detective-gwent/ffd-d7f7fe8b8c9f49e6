#!/workspace/pwenv/bin/python3
"""In-browser check of the redraw wiring: page errors, hook state, every replaced/new key decodes at the
expected size, and battle screenshots default vs yankii equipped."""
import asyncio, sys, json
sys.path.insert(0, '/workspace/pwenv/lib/python3.13/site-packages')
from playwright.async_api import async_playwright
PORT = open('/workspace/fff-testenv/work/redraw/port').read().strip()
KEYS = ['ryo_plain_fig','ryo_concept_fig','ryo_concept','fff_charge','fff_wind','fff_swing1','fff_hay','aoi_blade_fig','aoi_blade','ryo_stand','ryo_plain','ryo_ds','ryo_act','aoi_wind','aoi_lightblade','aoi_wind_combat','ryo_concept_fig_hurt','ryo_concept_fig_down','ryo_concept_fig_kneel','aoi_blade_fig_hurt','aoi_blade_fig_down','aoi_blade_fig_kneel']
START = """(w)=>{FFF_UI.startMatch(w,{foes:['tut1'],hp:0,boss:false,mini:null,drop:0,partner:w=='ryo'?'Aoi':'Ryo',esc:null,bench:null,pst:{combo:true,hp:46,spirit:40,sig2:null,disc:0,cmax:3}})}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox', '--mute-audio'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/cardsets/index.html'); await pg.wait_for_timeout(4000); await pg.mouse.click(195, 420)
        info = await pg.evaluate("""async (keys)=>{var I=window.ASSETS.img,out={};var ks=keys.concat(Object.keys(I).filter(k=>k.indexOf('cb_')===0));
          for (const k of ks){ if(!I[k]){out[k]='MISSING';continue;} const im=new Image(); im.src=I[k]; try{await im.decode(); out[k]=[im.naturalWidth,im.naturalHeight];}catch(e){out[k]='DECODE_FAIL';} }
          var C=window.CLIPS,cl={};['ryo_jab','ryo_haymaker','ryo_flamekick','ryo_headbutt','ryo_heal','ryo_barrage','ryo_summon','ryo_taunt','ryo_back','aoi_aura','aoi_read','aoi_rising','aoi_kata','aoi_counter','aoi_flurry','aoi_heal','aoi_back','aoi_slash'].forEach(function(k){cl[k]=C[k]?(C[k].sheet||'').slice(0,40):'MISSING'});
          return {keys:out, clips:cl, hooked:window._CBSETS_BATTLE, cbsets:typeof window.FFF_CBSETS, sameIMG:(typeof IMG!=='undefined'?IMG===I:'noIMG')}}""", KEYS)
        bad={k:v for k,v in info["keys"].items() if not isinstance(v,list)}; print("keys checked",len(info["keys"]),"bad",bad); print("clips",info["clips"]); print("hooked",info["hooked"],info["cbsets"]); print("SAVE", await pg.evaluate("typeof SAVE"))
        for tag in ('default', 'yankii'):
            if tag == 'yankii':
                await pg.evaluate("()=>{var S=WORLD_API.SAVE();S.gear=S.gear||{};var g=S.gear;g.eq=g.eq||{};g.of=g.of||{};g.of.yankii=1;g.eq.ryo=g.eq.ryo||{};g.eq.aoi=g.eq.aoi||{};g.eq.ryo.tm='yankii';g.eq.aoi.tm='yankii';}")
            for who in ('ryo', 'aoi'):
                await pg.evaluate(START, who); await pg.wait_for_timeout(6000)
                await pg.screenshot(path=f'/tmp/vr_{tag}_{who}.png')
        print('setOf', await pg.evaluate("[FFF_CBSETS.setOf('ryo'),FFF_CBSETS.setOf('aoi')]"))
        print('errs', errs[:5]); await b.close()
asyncio.run(main())
