#!/usr/bin/env python3
"""v6566-handheld: build the HH block into index.html (idempotent). Run from the repo root.
 - HH block (tools/hh/hh.js + hh_banter.js + hh.css) after the FFF_WKIT line, inside the main scope
 - S2ARCFIGHT block from tools/s2/s2arc_fight.js
 - SAVE.hh in fresh(); Glitch's portrait in PT_PAINT / PT_HAS"""
import json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; H = R / 'tools/hh'
idx = R / 'index.html'; s = idx.read_text(encoding='utf8')
mod = (H / 'hh.js').read_text(encoding='utf8').replace('/*@@BANTER@@*/', (H / 'hh_banter.js').read_text(encoding='utf8').strip())
css = (H / 'hh.css').read_text(encoding='utf8')
mod = mod.replace("'/*@@CSS@@*/'", json.dumps(re.sub(r'\n+', '\n', css).strip()))
B, E = '/* HH_BEGIN v6566-handheld */\n', '\n/* HH_END */\n'
if B in s:
    i = s.index(B); j = s.index(E, i) + len(E); s = s[:i] + s[j:]
anchor = 'root.FFF_WKIT = { table: function () { return WKIT_TABLE; }'
i = s.index(anchor); i = s.index('\n', i) + 1
s = s[:i] + B + mod.rstrip('\n') + E + s[i:]
fb, fe = '/* S2ARCFIGHT_BEGIN v6564-arcade */\n', '\n/* S2ARCFIGHT_END */\n'
i = s.index(fb) + len(fb); j = s.index(fe, i)
s = s[:i] + (R / 'tools/s2/s2arc_fight.js').read_text(encoding='utf8').rstrip('\n') + s[j:]
if 'hh: null /* v6566-handheld' not in s:
    s = s.replace('gsk: null', 'gsk: null, hh: null /* v6566-handheld: the Kitsune BOY (tools/hh/hh.js) */', 1)
if "glitch:'glitch'" not in s:
    s = s.replace("var PT_PAINT = {ryo:'ryo',", "var PT_PAINT = {glitch:'glitch',ryo:'ryo',", 1)
    s = s.replace('PT_HAS = {aoi_angry:1,', 'PT_HAS = {glitch_neutral:1,aoi_angry:1,', 1)
# v6568-portraits: Fujii Kaito gets his own bust (not the Art Club Girl / artstu)
if "art_stu:'artstu'" in s:
    s = s.replace("art_stu:'artstu'", "art_stu:'kaito'", 1)
if "kaito:'kaito'" not in s:
    s = s.replace("var PT_PAINT = {glitch:'glitch',", "var PT_PAINT = {kaito:'kaito',glitch:'glitch',", 1)
if 'kaito_neutral:1' not in s:
    s = s.replace('PT_HAS = {glitch_neutral:1,', 'PT_HAS = {kaito_neutral:1,glitch_neutral:1,', 1)
if "kaito " not in s.split("PT_HAS[k + '_angry']")[0][-800:]:
    s = s.replace("'artstu attendant ", "'artstu kaito attendant ", 1)
# v6568-hhch2: the five Chapter Two customers' own painted busts (tools/hhch2/paint_busts.py), each under its own key
for k in ('hc2_mayu', 'hc2_gen', 'hc2_koji', 'hc2_dash', 'hc2_hayami'):
    if k + ":'" + k + "'" not in s:
        s = s.replace("var PT_PAINT = {kaito:'kaito',glitch:'glitch',", "var PT_PAINT = {kaito:'kaito',glitch:'glitch'," + k + ":'" + k + "',", 1)
        if k + ":'" + k + "'" not in s:
            s = s.replace("var PT_PAINT = {glitch:'glitch',", "var PT_PAINT = {glitch:'glitch'," + k + ":'" + k + "',", 1)
        s = s.replace('PT_HAS = {kaito_neutral:1,glitch_neutral:1,', 'PT_HAS = {kaito_neutral:1,glitch_neutral:1,' + k + '_neutral:1,', 1)
        if k + '_neutral:1' not in s:
            s = s.replace('PT_HAS = {glitch_neutral:1,', 'PT_HAS = {glitch_neutral:1,' + k + '_neutral:1,', 1)
    assert k + ":'" + k + "'" in s and k + '_neutral:1' in s
assert s.count(B) == 1 and "glitch:'glitch'" in s and 'hh: null /* v6566' in s and "art_stu:'kaito'" in s
idx.write_text(s, encoding='utf8'); print('injected', len(mod), 'bytes')

from pathlib import Path as _NqP
import sys as _NqSys
_NqSys.path.insert(0, str(_NqP(__file__).resolve().parents[1] / 'nq'))
import check_premark as _nqpm
_nqpm.check(idx)
print('ok: NQ second-guard pre-mark is absent')
import sys as _NdpSys, os as _NdpOs
_NdpSys.path.insert(0, _NdpOs.path.join(_NdpOs.path.dirname(_NdpOs.path.dirname(_NdpOs.path.abspath(__file__))), 'nodroppop'))
import check_nodroppop as _ndp
_ndp.check(idx)
print('ok: enemy drops show no centre +1 pill (v6568-nodroppop)')
