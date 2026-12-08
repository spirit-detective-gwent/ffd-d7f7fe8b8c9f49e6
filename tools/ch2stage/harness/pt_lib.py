"""Shim over tools/sun1int/pt_lib.py (the original ch1build/run/pt pt_lib is gone): same API plus close_menu (same helper as tools/ch2arr/lib2.py)."""
import os, sys
_HERE = os.path.dirname(os.path.abspath(__file__)); _REAL = os.path.join(_HERE, '..', '..', 'sun1int', 'pt_lib.py')
__file__ = _REAL
exec(compile(open(_REAL, encoding='utf-8').read(), _REAL, 'exec'), globals())
async def close_menu(pg):
    """harness shim (the original helper is gone): close an open pause menu / shop so dialog taps are not swallowed; True if one was closed"""
    r = await J(pg, "(function(){var o=!!(typeof W!=='undefined'&&W.paused)||!!document.querySelector('#wshop.on');if(!o)return 0;try{if(window.FFF_S2MENUS&&FFF_S2MENUS.close)FFF_S2MENUS.close()}catch(e){}try{phClose()}catch(e){}return 1})()")
    return bool(r)
