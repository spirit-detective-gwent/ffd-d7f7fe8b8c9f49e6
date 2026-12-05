#!/usr/bin/env python3
"""menu-restore (Erik t1232u): put the v6.5.71 Menu hub back (Player/Deck/Equipment/Bag + Journal/Bond/Codex/Saves/Settings + Handheld),
remove the v6.5.72 'uiSheetTop' tab bar (Hero/Deck/Bag/Journal/Codex + gear + X) that bypassed the hub and orphaned the Handheld button.
Keeps the v6.5.72 HUD (badge + top row). The HUD hides while the menu is open via CSS :has(#wpause.on) (self-clearing, no JS state).
Usage: apply.py index.html   (idempotent)"""
import sys, re
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if 'menu-restore (Erik t1232u)' in s:
    print('already applied'); sys.exit(0)
# 1) CSS: drop the sheet-bar rules, replace the ui-menu-on HUD hide with :has(#wpause.on)
a = s.index("    + '#uiSheetTop{flex:0 0 auto;display:flex;flex-direction:column;")
b = s.index("    + '#wcards.ui-on{padding-top:0}'\n") + len("    + '#wcards.ui-on{padding-top:0}'\n")
s = s[:a] + s[b:]
old_hide = "    + 'body.ui-menu-on #whud,body.ui-menu-on #uiBadge,body.ui-menu-on #uiRow,body.ui-menu-on #witems{visibility:hidden!important;pointer-events:none!important}'\n"
assert old_hide in s
new_hide = ("    /* menu-restore (Erik t1232u): the classic Menu hub is back; the v6.5.72 HUD (z 55-60) hides while the hub or any of its screens (#wpause: Player/Equipment/Bag/Journal/Bond/Codex/Saves/Map/Handheld, #wcards: Deck) is open, and returns by itself when it closes (CSS only, no state to leak) */\n"
            "    + 'body:has(#wpause.on,#wcards.on) :is(#whud,#uiBadge,#uiRow,#witems){visibility:hidden!important;pointer-events:none!important}'\n")
s = s.replace(old_hide, new_hide)
# 2) JS: remove the tab-bar machinery, keep the HUD hook + paint
a = s.index("  var TITLES = { player: 'Hero'")
b = s.index("  function hook() {", a)
s = s[:a] + s[b:]
a = s.index("    if (typeof pause === 'function' && !pause.__ui) {")
b = s.index("    try { paint(); } catch (e) { (root || window).__UI_ERR", a)
s = s[:a] + s[b:]
open(p, 'w', encoding='utf-8').write(s)
print('applied')
