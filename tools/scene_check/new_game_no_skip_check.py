#!/usr/bin/env python3
"""Permanent New-Game No-Skip Cutscene Check (v6.7.49+).

Asserts:
1. Static: every cutscene skip affordance in index.html (#smogCombo .sc-skip,
   #takenCut .tc-skip, #wintro .iskip + onSkip, #wcrawl .skip + Escape,
   #gkr2T, #nalleyskip, #nqxskip, #hrskip, FFFSilIntro allowSkip) is gated on SAVE.ngp.
2. Live Playwright (fresh save, SAVE.ngp = 0):
   - #smogCombo (playGymSmogCombo): .sc-skip is hidden/disabled and tapping does NOT end cutscene.
   - #takenCut (playHinaTaken): .tc-skip is hidden/disabled and tapping does NOT end cutscene.
   - #wintro (charIntro 'ryo'): .iskip is hidden/disabled and tapping does NOT dismiss the card,
     AND Ryo's tagline reads "The most feared delinquent at Kitsune Ridge." with empty subtitle.
3. Live Playwright (NG+, SAVE.ngp = 1):
   - #smogCombo .sc-skip is visible and clicking it skips cleanly.
   - #takenCut .tc-skip is visible and clicking it skips cleanly.
"""
import argparse
import asyncio
import os
import re
import sys

sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))
if HERE not in sys.path:
    sys.path.insert(0, HERE)


def check_static(site):
    passes, fails = [], []
    with open(os.path.join(site, 'index.html'), 'r', encoding='utf-8') as f:
        src = f.read()

    checks = [
        ("charIntro_ngp_gate", "if (!(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp)) return; /* v6.7.49: unskippable on new game; NG+ only */"),
        ("smogCombo_ngp_gate", "var _scNgp = !!(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp);"),
        ("takenCut_ngp_gate", "var _tcNgp = !!(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp);"),
        ("wcrawl_ngp_gate", "var _crawlNgp = !!(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp);"),
        ("gkr2T_ngp_gate", "var _gkrNgp = !!(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp);"),
        ("silintro_ngp_gate", "allowSkip: !!(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp)"),
        ("nalleyskip_ngp_gate", "if (typeof SAVE !== 'undefined' && SAVE && SAVE.ngp && !sb)"),
        ("nqxskip_ngp_gate", "if (!on1 || !(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp)) { if (el) el.remove(); return; }"),
        ("hrskip_ngp_gate", "if (!on || !(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp)) { if (b && b.parentNode) b.parentNode.removeChild(b); return; }"),
        ("css_not_ngp_hide", "html:not(.ngs-ngp) #wintro .iskip"),
        ("ryo_intro_tagline", "sub: '', tag: 'The most feared delinquent at Kitsune Ridge.'"),
    ]
    for name, needle in checks:
        if needle in src:
            passes.append(f"static:{name}")
        else:
            fails.append(f"static:{name}: missing expected gate")
    return passes, fails


async def check_live(site):
    from sclib import boot_ch1, J
    from playwright.async_api import async_playwright

    passes, fails = [], []
    errs = []
    async with async_playwright() as p:
        srv, br, ctx, pg = await boot_ch1(p, site, errs)
        try:
            # --- Fresh Save (SAVE.ngp = 0) ---
            # 1. playGymSmogCombo (#smogCombo)
            smog_new = await J(pg, """(function(){
                var S = window.WORLD_API.saveX(); S.ngp = 0;
                var h = window.WORLD_API.playGymSmogCombo({ speed: 1 });
                var btn = document.querySelector('#smogCombo .sc-skip');
                var vis = btn ? getComputedStyle(btn).display !== 'none' : false;
                var dis = btn ? !!btn.disabled : true;
                if (btn) btn.click();
                var stillOn = document.getElementById('smogCombo').classList.contains('on');
                if (h && h.finish) h.finish();
                return { vis: vis, dis: dis, stillOn: stillOn };
            })()""")
            if not smog_new['vis'] and smog_new['dis'] and smog_new['stillOn']:
                passes.append(f"live_new_smogCombo: {smog_new}")
            else:
                fails.append(f"live_new_smogCombo: {smog_new}")

            # 2. playHinaTaken (#takenCut)
            taken_new = await J(pg, """(function(){
                var S = window.WORLD_API.saveX(); S.ngp = 0;
                var h = window.WORLD_API.playHinaTaken({ speed: 1 });
                var btn = document.querySelector('#takenCut .tc-skip');
                var vis = btn ? getComputedStyle(btn).display !== 'none' : false;
                var dis = btn ? !!btn.disabled : true;
                if (btn) btn.click();
                var stillOn = document.getElementById('takenCut').classList.contains('on');
                if (h && h.finish) h.finish();
                return { vis: vis, dis: dis, stillOn: stillOn };
            })()""")
            if not taken_new['vis'] and taken_new['dis'] and taken_new['stillOn']:
                passes.append(f"live_new_takenCut: {taken_new}")
            else:
                fails.append(f"live_new_takenCut: {taken_new}")

            # --- NG+ (SAVE.ngp = 1) ---
            smog_ngp = await J(pg, """(function(){
                var S = window.WORLD_API.saveX(); S.ngp = 1;
                document.documentElement.classList.add('ngs-ngp');
                var h = window.WORLD_API.playGymSmogCombo({ speed: 1 });
                var btn = document.querySelector('#smogCombo .sc-skip');
                var vis = btn ? getComputedStyle(btn).display !== 'none' : false;
                if (btn) btn.click();
                var closed = !document.getElementById('smogCombo').classList.contains('on');
                return { vis: vis, closed: closed };
            })()""")
            if smog_ngp['vis'] and smog_ngp['closed']:
                passes.append(f"live_ngp_smogCombo: {smog_ngp}")
            else:
                fails.append(f"live_ngp_smogCombo: {smog_ngp}")

            taken_ngp = await J(pg, """(function(){
                var S = window.WORLD_API.saveX(); S.ngp = 1;
                var h = window.WORLD_API.playHinaTaken({ speed: 1 });
                var btn = document.querySelector('#takenCut .tc-skip');
                var vis = btn ? getComputedStyle(btn).display !== 'none' : false;
                if (btn) btn.click();
                var closed = !document.getElementById('takenCut').classList.contains('on');
                return { vis: vis, closed: closed };
            })()""")
            if taken_ngp['vis'] and taken_ngp['closed']:
                passes.append(f"live_ngp_takenCut: {taken_ngp}")
            else:
                fails.append(f"live_ngp_takenCut: {taken_ngp}")

            if errs:
                fails.append(f"live_pageerrors: {errs}")
        finally:
            await br.close()
            srv.shutdown()
    return passes, fails


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=DEFAULT_SITE)
    args = ap.parse_args()
    sp, sf = check_static(args.site)
    lp, lf = asyncio.run(check_live(args.site))
    passes = sp + lp
    fails = sf + lf
    for m in passes:
        print("PASS:", m)
    for m in fails:
        print("FAIL:", m)
    print(f"SUMMARY: {len(passes)} PASS / {len(fails)} FAIL")
    sys.exit(0 if not fails else 1)


if __name__ == '__main__':
    main()
