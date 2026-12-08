#!/workspace/pwenv/bin/python3
"""pt_ch12.py <tree> <shots>: the Ch1 + Ch2 play-through (takeover-quest harness wave2_tk.py with console.error capture, same as
/workspace/nm-arc-int/test/pt_console_tk.py), with ONE fix to the harness's Neon Game Center step.

Why: since the Jin medallion beat (JB block, P6.takeSeal -> takeMedal), taking the seal is asynchronous: takeMedal sets seal_game at once,
then plays a talk, then the c2_jin_after bond question (bondAsk), and only its callback runs P6.finishQuest() (stage 'won' -> 'done').
The harness set root.FFF_BOND='fierce' and cleared it in the SAME eval, and its g.adv() stopped as soon as seal_game was set, so the
bond question was never answered and the stage stayed 'won' (fails on live 15bc4e1 too; not a game bug: a player answers the question).
Fix: keep the bond pick set until the stage reaches 'done', advancing the talk + question, then clear it."""
import sys, os
HD = '/workspace/takeover-quest/harness'
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools'); import h
_np = h.newpage
async def newpage(p, port, root, errs, *a, **k):
    r = await _np(p, port, root, errs, *a, **k)
    pg = r[2] if isinstance(r, tuple) and len(r) >= 3 else r
    pg.on('console', lambda m: errs.append('console.error: ' + m.text) if m.type == 'error' else None)
    return r
h.newpage = newpage
src = open(os.path.join(HD, 'wave2_tk.py')).read()
OLD = '''        await g.ev("root.FFF_BOND='fierce'; FFF_S2P6.takeSeal(); root.FFF_BOND=null; 1")
        await g.adv(40, stop="!!(c2S().e.seal_game)");'''
NEW = '''        await g.ev("root.FFF_BOND='fierce'; FFF_S2P6.takeSeal(); 1")
        await g.adv(80, stop="FFF_S2P6.stg()==='done'"); await g.ev("root.FFF_BOND=null; 1");'''
if src.count(OLD) != 1: sys.exit('pt_ch12: harness anchor not found (wave2_tk.py changed)')
sys.argv = [os.path.join(HD, 'wave2_tk.py')] + sys.argv[1:]
exec(compile(src.replace(OLD, NEW), sys.argv[0], 'exec'), {'__name__': '__main__', '__file__': sys.argv[0]})
