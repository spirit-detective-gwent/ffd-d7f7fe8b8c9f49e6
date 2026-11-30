#!/usr/bin/env python3
import base64, json, os, sys
from pathlib import Path

sys.path.insert(0, "/workspace/pwenv/lib/python3.13/site-packages")
from playwright.sync_api import sync_playwright

OUT = Path("/workspace/fff-testenv/out/v6568/review_hhsp")
PORT = int(os.environ.get("ROSTER_PORT", "8766"))
URL = f"http://127.0.0.1:{PORT}/review_hhsp/roster.html"
IDS = ["handheld_roster", "arcade_roster", "handheld_fight", "arcade_fight"]

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=["--allow-file-access-from-files", "--disable-lcd-text"],
        )
        page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        page.goto(URL, wait_until="load", timeout=30000)
        page.wait_for_function("() => window.FFF_S2ARC && window.FFF_S2ARC.GAMES && window.FFF_S2ARC.GAMES.fighter")
        info = page.evaluate("() => window.__ROSTER__()")
        print("RENDER", json.dumps(info, indent=2))
        for empty in [k for k, v in info.items() if v.get("empty")]:
            raise SystemExit(f"blank render: {empty} {info[empty]}")
        for name in IDS:
            data = page.evaluate("(id) => window.__EXPORT__(id)", name)
            raw = base64.b64decode(data.split(",", 1)[1])
            path = OUT / f"roster_new_{name}.png"
            path.write_bytes(raw)
            print(f"WROTE {path} {len(raw)} bytes")
        browser.close()

if __name__ == "__main__":
    main()
