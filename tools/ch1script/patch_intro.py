# Locked #1: title reveal, approved option #2. Aoi's blue-white blade slash cuts in a crisp steel 'THE BLADE', then Ryo's
# orange fire climbs up through 'AND THE FLAME' with a flicker that settles. No blurred / mirrored copy of the title.
# Patches silintro/intro.js from the base commit (406af7a) like apply.py does for index.html.
import subprocess, sys
base = subprocess.run(['git', 'show', '406af7a:silintro/intro.js'], capture_output=True, text=True, check=True).stdout
OLD = """      motes(c, t, 40, [0, 300, 390, 560], '255,150,60', { a: .5 * k, A, vy: -24, r: 1.3 }); glow(c, 195, 420, 220, '255,110,30', .18 * k, A);
      c.textAlign = 'center'; c.globalAlpha = A * k; c.shadowColor = 'rgba(255,120,30,.8)'; c.shadowBlur = 18; c.fillStyle = TITLE_GRAD(c); c.letterSpacing = '4px';
      let fs = 40; c.font = `bold ${fs}px Georgia, "Palatino Linotype", Palatino, serif`; const wmax = c.measureText('AND THE FLAME').width; if (wmax > 330) { fs = Math.floor(fs * 330 / wmax); c.font = `bold ${fs}px Georgia, "Palatino Linotype", Palatino, serif`; }
      c.fillText('THE BLADE', 197, 418); c.fillText('AND THE FLAME', 197, 418 + fs * 1.18); c.shadowBlur = 0;
"""
NEW = """      motes(c, t, 40, [0, 300, 390, 560], '255,150,60', { a: .5 * k, A, vy: -24, r: 1.3 }); glow(c, 195, 420, 220, '255,110,30', .18 * k, A);
      /* ch1-script #1 (option 2): the Blade is cut in by Aoi's slash, the Flame climbs up through the second line */
      c.textAlign = 'center'; c.letterSpacing = '4px';
      let fs = 40; c.font = `bold ${fs}px Georgia, "Palatino Linotype", Palatino, serif`; const wmax = c.measureText('AND THE FLAME').width; if (wmax > 330) { fs = Math.floor(fs * 330 / wmax); c.font = `bold ${fs}px Georgia, "Palatino Linotype", Palatino, serif`; }
      const y1 = 418, y2 = 418 + fs * 1.18, w1 = c.measureText('THE BLADE').width, w2 = c.measureText('AND THE FLAME').width, xa = 197 - w1 / 2 - 16, xb = 197 + w1 / 2 + 16;
      { const sl = seg(t, .35, .72), sx = lerp(xa, xb, easeOut(sl));
        if (sl > 0) { c.save(); c.beginPath(); c.rect(0, y1 - fs - 14, sx, fs + 30); c.clip(); const sg = c.createLinearGradient(0, y1 - fs * .82, 0, y1 + 4);
          sg.addColorStop(0, '#ffffff'); sg.addColorStop(.42, '#e2e9f3'); sg.addColorStop(.52, '#97a7bb'); sg.addColorStop(.62, '#dfe6ef'); sg.addColorStop(1, '#f6f9fd');
          c.globalAlpha = A; c.shadowColor = 'rgba(140,205,255,.6)'; c.shadowBlur = 3; c.fillStyle = sg; c.fillText('THE BLADE', 197, y1); c.shadowBlur = 0;
          const sh = seg(t, 1.0, 1.5); if (sh > 0 && sh < 1) { const hx = lerp(xa - 40, xb + 40, sh); c.globalCompositeOperation = 'source-atop'; const hg = c.createLinearGradient(hx - 26, 0, hx + 26, 0); hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(.5, 'rgba(255,255,255,.85)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hg; c.fillRect(hx - 26, y1 - fs - 10, 52, fs + 24); }
          c.restore(); }
        if (sl > 0 && t < 1.1) { const fa = sl < 1 ? 1 : Math.exp(-(t - .72) * 9), o = c.globalCompositeOperation; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = A * fa;
          const tg = c.createLinearGradient(xa, 0, sx, 0); tg.addColorStop(0, 'rgba(150,215,255,0)'); tg.addColorStop(1, 'rgba(225,245,255,.95)'); c.strokeStyle = tg; c.lineWidth = 2.2; c.beginPath(); c.moveTo(xa, y1 - fs * .30 + 5); c.lineTo(sx, y1 - fs * .30 - 5); c.stroke();
          c.strokeStyle = 'rgba(240,250,255,.95)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx - 12, y1 + 12); c.lineTo(sx + 12, y1 - fs - 8); c.stroke(); c.restore(); c.globalCompositeOperation = o;
          glow(c, sx, y1 - fs * .32, 34 * fa, '170,220,255', .8 * fa, A); } }
      { const fl = easeOut(seg(t, 1.05, 1.85)), top = y2 - fs - 10, H = fs + 26, edge = top + (1 - fl) * H, sett = Math.exp(-Math.max(0, t - 1.85) * 3.2), fk = t < 1.05 ? 0 : 1 - .38 * sett * Math.abs(Math.sin(t * 23 + Math.sin(t * 7.3) * 2));
        if (fl > 0) { c.save(); c.beginPath(); c.rect(0, edge, 390, top + H - edge + 2); c.clip(); c.globalAlpha = A * fk; c.shadowColor = 'rgba(255,120,30,.85)'; c.shadowBlur = 10 + 6 * sett; c.fillStyle = TITLE_GRAD(c); c.fillText('AND THE FLAME', 197, y2); c.shadowBlur = 0; c.restore();
          if (fl < 1 || sett > .05) for (let i = 0; i < 14; i++) { const ex = 197 - w2 / 2 + w2 * (i + .5) / 14, j = Math.sin(t * 19 + i * 1.7) * 3, ey = (fl < 1 ? edge : top + 6) + j - hash(i, 4) * 6; glow(c, ex, ey, 7 + hash(i, 5) * 7, '255,150,50', (fl < 1 ? .75 : .5 * sett) * (.6 + .4 * Math.sin(t * 13 + i)), A); } } }
"""
assert base.count(OLD) == 1, base.count(OLD)
s = base.replace(OLD, NEW)
OLD2 = "const k = ease(seg(t, .3, 1.8)), k2 = ease(seg(t, 1.2, 2.4));"
assert s.count(OLD2) == 1
s = s.replace(OLD2, "const k = ease(seg(t, .3, 1.8)), k2 = ease(seg(t, 2.1, 3.0));")
open('silintro/intro.js', 'w').write(s)
print('patched intro.js')
