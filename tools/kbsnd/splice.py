#!/usr/bin/env python3
"""sun1-kbsnd: splice tools/s2/s2arc.js into the S2ARC block (block == file), then the HH block via tools/kboy/splice_hh.py."""
import subprocess, sys
from pathlib import Path
R = Path(__file__).resolve().parents[2]; idx = R / 'index.html'; s = idx.read_text(encoding='utf8')
B, E = '/* S2ARC_BEGIN v6564-jin */\n', '\n/* S2ARC_END */\n'
i = s.index(B) + len(B); j = s.index(E, i)
s = s[:i] + (R / 'tools/s2/s2arc.js').read_text(encoding='utf8').rstrip('\n') + s[j:]
idx.write_text(s, encoding='utf8'); print('s2arc spliced')
subprocess.run([sys.executable, str(R / 'tools/kboy/splice_hh.py')], check=True)
