"""sun1-kboy before / after shots. Usage: shots_kboy.py LIVE_ROOT BRANCH_ROOT OUTDIR"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kb_h import *
from test_kboy import touch, release, wait_st, open_bet
from PIL import Image, ImageDraw, ImageFont
LIVE, NEW, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(OUT + '/raw', exist_ok=True)
async def run(p, root, tag):
    live = tag == 'before'; P = lambda n: '%s/raw/%s_%s.png' % (OUT, n, tag)
    b, ctx, pg = await open_game(p, root, mobile=True)
    # menu + mini screen
    await J(pg, "pause('home');1"); await pg.wait_for_timeout(400); await J(pg, "document.querySelector('[data-s=hh]').click();1"); await pg.wait_for_timeout(700)
    await pg.screenshot(path=P('09_menu'))
    lc = await pg.evaluate("(()=>{var r=document.querySelector('.hh-lcd').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    await pg.touchscreen.tap(*lc); await pg.wait_for_timeout(200); await pg.screenshot(path=P('09_menu_tap_screen'))
    await J(pg, "FFF_HH.cur()&&FFF_HH.cur().kill(true);1"); await pg.wait_for_timeout(500); await J(pg, HUSH)
    # boot frames
    await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(30); await pg.screenshot(path=P('05_boot_a_first'))
    await pg.wait_for_timeout(420 if live else 720); await pg.screenshot(path=P('05_boot_b_logo'))
    await wait_st(pg, 'play'); await pg.wait_for_timeout(1500); await pg.screenshot(path=P('01_play_switch'))
    # START / SELECT
    cdp = await touch(ctx, pg, 230, 806, hold=True); await pg.wait_for_timeout(120); await pg.screenshot(path=P('02_start')); await release(cdp); await pg.wait_for_timeout(200)
    if not live: await J(pg, "FFF_HH.cur().sys('start');1")
    await touch(ctx, pg, 160, 806); await pg.wait_for_timeout(250); await pg.screenshot(path=P('02_select'))
    if not live: await J(pg, "FFF_HH.cur().sys('select');1")
    await pg.wait_for_timeout(200)
    # press A
    if not live: await J(pg, "FFF_HH.cur().sys('start');1"); await pg.wait_for_timeout(120)
    cdp = await touch(ctx, pg, 334, 696, hold=True); await pg.wait_for_timeout(100); await pg.screenshot(path=P('06_press_a')); await release(cdp)  # A in pause = Resume
    # result + Again
    await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(900); await pg.screenshot(path=P('03_result'))
    await J(pg, "[...document.querySelectorAll('#j6hh .hhres button')].find(b=>/Again/.test(b.textContent)).click();1"); await pg.wait_for_timeout(350); await pg.screenshot(path=P('04_again_0.35s'))
    await wait_st(pg, 'play'); await pg.wait_for_timeout(600)
    # shut off / leave
    await J(pg, "document.querySelector('#j6hh .hhx').click();1"); await pg.wait_for_timeout(60); await pg.screenshot(path=P('01_off_a_0.06s'))
    await pg.wait_for_timeout(260); await pg.screenshot(path=P('01_off_b_0.3s'))
    for _ in range(40):
        if live or await J(pg, "!FFF_HH.cur()||FFF_HH.cur().power().lower"): break
        await pg.wait_for_timeout(25)
    await pg.wait_for_timeout(120); await pg.screenshot(path=P('01_off_c_0.55s'))
    await pg.wait_for_timeout(900); await J(pg, HUSH)
    # bet mid-fight
    if await open_bet(pg, 'rin', 1):
        await wait_st(pg, 'play'); await pg.wait_for_timeout(800); await pg.screenshot(path=P('01_bet_label'))
        if not live: await J(pg, "document.querySelector('#j6hh .hhx').click();1"); await pg.wait_for_timeout(250); await pg.screenshot(path=P('01_bet_confirm'))
        await J(pg, "FFF_HH.cur()&&FFF_HH.cur().kill(true);1"); await pg.wait_for_timeout(500)
    await b.close()
    b, ctx, pg = await open_game(p, root, mobile=False)
    await J(pg, "FFF_HH.practice();1"); await wait_st(pg, 'intro'); await pg.wait_for_timeout(700); await pg.screenshot(path=P('08_desktop_intro'))
    await wait_st(pg, 'play'); await pg.keyboard.press('Shift'); await pg.wait_for_timeout(250); await pg.screenshot(path=P('08_desktop_shift'))
    await b.close()
def pair(name, caption):
    a, c = '%s/raw/%s_before.png' % (OUT, name), '%s/raw/%s_after.png' % (OUT, name)
    ims = [Image.open(x).convert('RGB') if os.path.exists(x) else None for x in (a, c)]
    ims = [im.crop(((im.size[0] - 600) // 2, 0, (im.size[0] + 600) // 2, im.size[1])) if im and im.size[0] > im.size[1] else im for im in ims]  # desktop: the console
    base = next(i for i in ims if i); w, h = base.size; sc = 600 / h if h > 600 else 1; W2, H2 = int(w * sc), int(h * sc)
    out = Image.new('RGB', (W2 * 2 + 30, H2 + 70), (16, 20, 28)); d = ImageDraw.Draw(out)
    try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
    except Exception: f = f2 = None
    for i, (im, lab) in enumerate(zip(ims, ('BEFORE (live v6.5.68)', 'AFTER (sun1-kboy)'))):
        x = 10 + i * (W2 + 10); d.text((x, 8), lab, fill=(255, 216, 96), font=f)
        if im: out.paste(im.resize((W2, H2)), (x, 36))
        else: d.text((x, 60), '(no such screen)', fill=(200, 200, 200), font=f2)
    d.text((10, H2 + 44), caption, fill=(230, 230, 230), font=f2); out.save('%s/%s.png' % (OUT, name))
async def main():
    async with async_playwright() as p:
        await run(p, LIVE, 'before'); await run(p, NEW, 'after')
    for n, c in [('01_play_switch', '1 Leave (window corner) -> painted OFF/ON switch "Shut off" on the console top edge'),
                 ('01_off_a_0.06s', '1 Shut off 0.06 s: knob to OFF, LED dark, music cut (no sound)'), ('01_off_b_0.3s', '1 Shut off 0.3 s: LCD fading to unlit'), ('01_off_c_0.55s', '1 Shut off 0.55 s: the console lowers'),
                 ('01_bet_label', '1 bet match: was "Forfeit ¥1" one-tap; now the switch asks first'), ('01_bet_confirm', '1 bet mid-fight: confirm (Keep playing / Shut off · −¥1)'),
                 ('02_start', '2 START: was part of the walk stick; now PAUSED (Resume / Shut off)'), ('02_select', '2 SELECT: did nothing; now the controls'),
                 ('03_result', '3 result: orange Again / Done -> green palette, B Done / A Again (the physical buttons work)'), ('04_again_0.35s', '4 Again 0.35 s later: was a full reboot (logo + chime); now straight to VS'),
                 ('05_boot_a_first', '5 boot first frame: was instant bright green; now unlit, LED on with the switch'), ('05_boot_b_logo', '5 logo: "KitsuneBOY" overlap -> shell lettering, ping on landing'),
                 ('06_press_a', '6 A held: was a dark tint; now the cap sinks 2 px (no click sound)'), ('08_desktop_intro', '8 desktop VS screen: touch hints -> keyboard hints, Esc on the switch'),
                 ('08_desktop_shift', '8 desktop SELECT (Shift): the key list'), ('09_menu_tap_screen', '9 tapping the menu\'s mini screen: nothing -> the console turns on (VS CPU)')]:
        pair(n, c)
asyncio.run(main())
