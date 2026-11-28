#!/workspace/pwenv/bin/python3
"""Review shots of Ch1 cafeteria / storehouse rooms after the refill, with the new roamers.
usage: shoot_rooms.py <worktree> [port] OUTDIR
"""
import asyncio, sys, os
OUTD = sys.argv.pop()
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lockeramb/lib.py')).read())
STUB = "(function(){ if(!W.__fo){ W.__fo=fight; } W.__fights=[]; fight=function(g,b,c){ W.__fights.push({g:g.slice(),c:c}); ev('test:fight'); }; return 1; })()"
from PIL import Image, ImageDraw, ImageFont

def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default()

def strip(frames, out, title):
    W, H = 390, 844; pad = 12; cap = 54; n = len(frames)
    im = Image.new('RGB', (pad + n * (W + pad), 60 + H + cap + pad), (24, 22, 30)); d = ImageDraw.Draw(im)
    d.text((pad, 16), title, fill=(240, 232, 210), font=font(26))
    for i, (path, label) in enumerate(frames):
        x = pad + i * (W + pad); im.paste(Image.open(path).convert('RGB'), (x, 60))
        y = 60 + H + 8
        for j, ln in enumerate(label.split('\n')[:2]): d.text((x + 4, y + j * 22), ln, fill=(230, 226, 214), font=font(17))
    im.save(out); print('strip', out, im.size)

async def free(pg):
    await ev(pg, CLR); await ev(pg, "W.dlg=false; W.busy=false; W.cool=0; W.libPend=null; W.pan=null; 1")

async def go(pg, base, k, at=None):
    fn = 'cafGo' if base == 'caf' else 'fldGo'
    await ev(pg, "W.fading=false; %s('%s'); 1" % (fn, k))
    await pg.wait_for_timeout(700); await skipall(pg, 4); await free(pg)
    if at:
        await ev(pg, "W.path=[]; W.ryo.v=0; W.ryo.x=%d; W.ryo.y=%d; place(W.ryo,0); 1" % (at[0], at[1]))

async def enter(pg, base):
    await ev(pg, ("cafEnter(); 1" if base == 'caf' else "fldEnter(); 1"))
    await pg.wait_for_timeout(1400); await skipall(pg, 8); await free(pg)

async def cam(pg, x, y):
    await ev(pg, "(function(){ var c=camAt(%d,%d); W.pan={scr:1, run:function(){ W.cam.x=c[0]; W.cam.y=c[1]; }}; })(); 1" % (x, y))

async def snap(pg, name):
    p = os.path.join(OUTD, 'raw', name + '.png'); await pg.screenshot(path=p); return p

async def main():
    os.makedirs(os.path.join(OUTD, 'raw'), exist_ok=True)
    h = serve(root, PORT)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p); await ev(pg, STUB)
        await ev(pg, """(function(){
          SAVE.mb=SAVE.mb||{}; SAVE.mb.mb_cafe=1; SAVE.mb.mb_field=1; save();
          dgMarkRefill('cafe'); dgMarkRefill('field');
          ['sq_riku','sq_yuto'].forEach(function(id){ var s=sqState(id); s.st=2; s.kills=0; s.item=0; });
          save(); return 1;
        })()""")
        await enter(pg, 'caf')
        await ev(pg, "var C=cafS(); Object.keys(CAFG).forEach(function(k){C.e[k]=1;}); save(); 1")
        caf = []
        for k, at, lab in [
            ('line', [540, 520], 'Lunch Line: 3 roamers\n(was 2)'),
            ('kitchen', [500, 420], 'Kitchen: 3 roamers\n(was 2)'),
            ('dining', [640, 500], 'Dining Hall: 2 roamers\n(after the clear; was empty)'),
            ('cooler', [560, 500], 'Walk-in Cooler: 2 roamers\n(after the clear; was empty)'),
            ('dock', [560, 520], 'Loading Dock: 2 roamers\n(after the clear; was empty)'),
            ('dish', [560, 500], 'Dish Room: 2 roamers\n(after the clear; was empty)'),
            ('bakery', [560, 560], 'Bakery: 2 roamers\n(after the clear; was empty)'),
        ]:
            await go(pg, 'caf', k, at); await pg.wait_for_timeout(700)
            n = await ev(pg, "(W.dgF||[]).length")
            caf.append((await snap(pg, 'caf_' + k), lab + f'\n({n} on screen)'))
            await ev(pg, "W.pan=null; 1")
        strip(caf[:4], os.path.join(OUTD, 'strip_cafe_front.png'), 'Cafeteria after the clear: Lunch Line, Kitchen, Dining, Cooler')
        strip(caf[3:], os.path.join(OUTD, 'strip_cafe_back.png'), 'Cafeteria after the clear: Cooler, Dock, Dish Room, Bakery')

        await enter(pg, 'fld')
        await ev(pg, "var S=fldS(); S.e.entry=1; S.e.surprise=1; Object.keys(FLDG).forEach(function(k){S.e[k]=1;}); save(); 1")
        fld = []
        for k, at, lab in [
            ('bay', [560, 500], 'Equipment Bay: 3 roamers\n(was 2; +1 after refill)'),
            ('lockers', [575, 600], 'Locker Corridor: 3 roamers\n(was 2)'),
            ('track', [640, 420], 'Outdoor Track: 2 roamers\n(after the clear; was empty)'),
            ('cage', [500, 500], 'Equipment Cage: 3 roamers\n(unchanged)'),
            ('showers', [700, 600], 'Showers: 3 roamers\n(unchanged)'),
            ('trainer', [500, 500], "Trainer's Room: 3 roamers\n(was 2)"),
            ('booth', [560, 450], 'Timing Booth: 2 roamers\n(after the clear; was empty)'),
        ]:
            await go(pg, 'fld', k, at); await pg.wait_for_timeout(700)
            n = await ev(pg, "(W.dgF||[]).length")
            fld.append((await snap(pg, 'fld_' + k), lab + f'\n({n} on screen)'))
        strip(fld[:4], os.path.join(OUTD, 'strip_field_front.png'), 'Storehouse after the clear: Bay, Lockers, Track, Cage')
        strip(fld[3:], os.path.join(OUTD, 'strip_field_back.png'), 'Storehouse after the clear: Cage, Showers, Trainer, Booth')
        await b.close()
        print('errs', errs)
    h.shutdown()

asyncio.run(main())
