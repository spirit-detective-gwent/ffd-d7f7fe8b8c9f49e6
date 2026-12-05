#!/usr/bin/env python3
"""hud-switch (Erik t1317u): the overworld portrait (HP ring badge) IS the Ryo/Aoi switch.
- The #wSwap button (same element, same onclick -> swapTap -> switchChar, same lock rules / sit lock / busy tap + ev, same keyboard R / pad RT
  via press2('#wSwap')) leaves the top row and becomes a transparent round hit area over the 78px ring badge, with a small coloured
  two-arrow badge at the ring's top-left (clear of the LV hexagon, the yen chip and the place label).
- Its slot in the top row becomes #uiSwGap, an EMPTY 60px spacer: heal item + drink keep their exact x, map + menu stay in the right corner.
- Light press feedback: the ring badge scales to .93 while pressed (pointer events, no loop).
- Help text: the 'Switch + menu' tip and the controls table now say to tap the portrait.
Usage: apply.py index.html   (idempotent: re-running on an applied file is a no-op)"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
TAG = '/* HUDSW_BEGIN hud-switch */'
if TAG in s:
    print('already applied'); sys.exit(0)

def rep(old, new):
    global s
    assert s.count(old) == 1, ('anchor count', s.count(old), old[:90])
    s = s.replace(old, new)

# 1) sun3-ui layout(): the switch button's row slot -> the empty gap (one-line edit inside UI_BEGIN sun3-ui)
rep("    [bag, drink, sw, map, menu].forEach(function (el) { if (el && el.parentNode !== row) row.appendChild(el); });",
    "    [bag, drink, (root.__hudSwGap ? root.__hudSwGap() : sw) /* hud-switch: the empty slot, the button moves onto the portrait */, map, menu].forEach(function (el) { if (el && el.parentNode !== row) row.appendChild(el); });")

# 2) own block after UI_END: CSS + the gap / move helper + press feedback
BLOCK = TAG + r"""
/* hud-switch (Erik t1317u): tap the portrait to switch Ryo / Aoi. #wSwap keeps every handler (swapTap lock rules, sit lock, keyboard R,
   pad RT); it only moves out of #uiRow onto the 78px ring badge. Its row slot is #uiSwGap, an empty 60px spacer (nothing re-spaced). */
(function (root) {
  if (root.__hudSwGap) return;
  var CSS = ''
    + '#wSwap#wSwap{position:fixed!important;left:3px!important;top:calc(env(safe-area-inset-top,0px) + 4px)!important;right:auto!important;width:78px!important;height:78px!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;box-shadow:none!important;display:block!important;z-index:59;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'
    + '#wSwap#wSwap i{display:none!important}'
    + '#wSwap#wSwap:focus:not(.kfocus){outline:none!important}#wSwap#wSwap.kfocus{outline-offset:0}' /* no browser focus ring over the LV badge; keyboard / pad nav keeps its yellow ring */
    + '#wSwap#wSwap b{position:absolute;left:-2px;top:-2px;width:24px;height:24px;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 15px/1 system-ui!important;color:#fff;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:0 0 0 2px #000,inset 0 1px 0 rgba(255,255,255,.35);pointer-events:none;transition:transform .09s}'
    + '#wSwap#wSwap.to-ryo b{background:linear-gradient(180deg,#e0563a,#7a1a0e)}#wSwap#wSwap.to-aoi b{background:linear-gradient(180deg,#4a8fe8,#1d3f7a)}'
    + '#uiBadge{transition:transform .1s ease-out;transform-origin:39px 39px}#uiBadge.hsw-prs{transform:scale(.93)}#wSwap#wSwap.hsw-prs b{transform:scale(.88)}'
    + '#uiRow #uiSwGap{display:block;flex:0 0 60px;width:60px;height:46px;visibility:hidden;pointer-events:none!important}'
    + 'body:has(#wpause.on,#wcards.on) #wSwap{visibility:hidden!important;pointer-events:none!important}';
  function press(sw) {
    if (sw.__hsw) return; sw.__hsw = 1;
    var t = 0, on = function () { var b = document.getElementById('uiBadge'); clearTimeout(t); sw.classList.add('hsw-prs'); if (b) b.classList.add('hsw-prs'); };
    var off = function () { clearTimeout(t); t = setTimeout(function () { var b = document.getElementById('uiBadge'); sw.classList.remove('hsw-prs'); if (b) b.classList.remove('hsw-prs'); }, 110); };
    sw.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (k) { sw.addEventListener(k, off); });
    sw.addEventListener('click', function () { on(); off(); }); /* keyboard / pad press2() clicks get the same blink */
  }
  root.__hudSwGap = function () {
    if (!document.getElementById('uiHudSwCss')) { var st = document.createElement('style'); st.id = 'uiHudSwCss'; st.textContent = CSS; document.head.appendChild(st); }
    var g = document.getElementById('uiSwGap'); if (!g) { g = document.createElement('span'); g.id = 'uiSwGap'; g.setAttribute('aria-hidden', 'true'); }
    var sw = document.getElementById('wSwap'), host = document.getElementById('world') || document.body;
    if (sw) { if (sw.parentNode !== host) host.appendChild(sw); press(sw); }
    return g;
  };
})(typeof window !== 'undefined' ? window : this);
/* HUDSW_END */
"""
rep("})(typeof window !== 'undefined' ? window : this);\n/* UI_END */\n",
    "})(typeof window !== 'undefined' ? window : this);\n/* UI_END */\n" + BLOCK)

# 3) help text
rep("['Switch + menu', 'The <b>\\u21c4</b> button beside the menu swaps Ryo and Aoi in one tap.",
    "['Switch + menu', 'Tap your portrait (the one with the health ring and the <b>\\u21c4</b> badge) to swap Ryo and Aoi in one tap.")
rep("  ['Swap fighter', 'RT', 'R', 'The swap button'],",
    "  ['Swap fighter', 'RT', 'R', 'Tap your portrait (map) or the swap button (fight)'],")
open(p, 'w', encoding='utf-8').write(s)
print('applied')
