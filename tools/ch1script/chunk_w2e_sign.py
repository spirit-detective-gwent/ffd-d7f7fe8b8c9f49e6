# chunk W2E-SIGN (Erik t1177u: Gouki's line is the only Ch1 gray-coat mention): the Trophy Hall file mat in the baked room
# background read 'GRAY COAT FILE'. tools/ch1script/mk_trophy_sign.py repaints it 'PRIVATE · G.D.' -> assets/gy_trophy_gd.webp.
import base64 as _b64, re as _re
T = 'W2E-SIGN'
_m = _re.search(r"IMG\['wkitbg_gy_trophy'\] = 'data:image/webp;base64,([^']+)'", s)
_new = _b64.b64encode(open(here / 'assets' / 'gy_trophy_gd.webp', 'rb').read()).decode('ascii')
rep("IMG['wkitbg_gy_trophy'] = 'data:image/webp;base64," + _m.group(1) + "'", "IMG['wkitbg_gy_trophy'] = 'data:image/webp;base64," + _new + "'", tag=T)
