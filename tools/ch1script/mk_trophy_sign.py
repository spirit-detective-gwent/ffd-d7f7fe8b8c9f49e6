#!/usr/bin/env python3
"""W2E-SIGN (Erik t1177u: Gouki's line is the only Ch1 gray-coat mention): repaint the Trophy Hall file mat label
'GRAY COAT FILE' -> 'PRIVATE · G.D.' in the baked room background (code-painted text, same mat colour/size).
Input: the baked IMG['wkitbg_gy_trophy'] from `git show 406af7a:index.html`. Output: tools/ch1script/assets/gy_trophy_gd.webp
(used by chunk_w2e_sign.py) and world/gy_trophy.webp (repo copy of the room)."""
import base64, io, re, subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
R = Path(__file__).resolve().parents[2]
s = subprocess.check_output(['git', 'show', '406af7a:index.html'], cwd=R).decode('utf8')
b = base64.b64decode(re.search(r"IMG\['wkitbg_gy_trophy'\] = 'data:image/webp;base64,([^']+)'", s).group(1))
im = Image.open(io.BytesIO(b)).convert('RGB')
px = im.load()
MAT = (139, 106, 71)
d = ImageDraw.Draw(im)
d.rectangle([240, 528, 360, 548], fill=MAT)          # old label box (text was x253-346, y534-542)
# keep the mat's faint grain: copy a clean strip of the same mat over the label area
strip = im.crop((190, 590, 410, 612)).resize((120, 21))
im.paste(strip, (240, 528))
ink = (76, 52, 20)   # sampled from the old label
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 12)
t = 'PRIVATE \u00b7 G.D.'
d.text((300, 538), t, font=f, fill=ink, anchor='mm')
out = R / 'tools/ch1script/assets/gy_trophy_gd.webp'
im.save(out, 'WEBP', quality=88, method=6)
im.save(R / 'world/gy_trophy.webp', 'WEBP', quality=88, method=6)
print('wrote', out, out.stat().st_size)
