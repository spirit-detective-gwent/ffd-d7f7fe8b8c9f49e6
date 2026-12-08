"""PT_SPEED is applied in h.newpage (init script: window.__setSlow / __setSpeed / __ts.base). Kept so `import speed` works; F/WF mirror the old harness API."""
import os
F = float(os.environ.get("PT_SPEED", "1") or 1); WF = [F]
def install(*a, **k): pass
