"""save_check shared harness: serve a temp copy of a build, open it at 390x844 (touch), eval hook, error capture.
Own HTTP server on an OS-picked port and its own Chromium only (never kills anything else). Python: /workspace/pwenv/bin/python3."""
import asyncio, json, os, sys, time, hashlib, http.server, socketserver, threading, functools, subprocess, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
WT = os.path.dirname(os.path.dirname(HERE))          # <worktree>/tools/save_check -> <worktree>
CORPUS = os.path.join(HERE, 'corpus')
def L(*a):
    print(time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a), flush=True)

class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
class _TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True
    def handle_error(self, request, client_address): pass   # a page reload cuts a download short: not an error

def serve(root):
    srv = _TS(('127.0.0.1', 0), functools.partial(_Q, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, srv.server_address[1]

def make_site(dest, src_dir, index_bytes):
    """temp site = symlinks to every entry of src_dir (read-only use) except index.html, which is a private copy (so a build that
    is being edited under us cannot change mid-run, and nothing is ever written into src_dir)."""
    if os.path.isdir(dest): shutil.rmtree(dest)
    os.makedirs(dest)
    for n in os.listdir(src_dir):
        if n in ('.git', 'index.html', 'node_modules'): continue
        os.symlink(os.path.join(src_dir, n), os.path.join(dest, n))
    with open(os.path.join(dest, 'index.html'), 'wb') as f: f.write(index_bytes)
    return dest

def git_show(repo, rev, path='index.html'):
    return subprocess.run(['git', '-C', repo, 'show', '%s:%s' % (rev, path)], check=True, capture_output=True).stdout

HOOK_ANCHORS = ['var W = { guards: [], paused: false', 'root.WORLD_API = {']
def hooked(html):
    """test-only eval hook, injected by the page route (never written to a build file)"""
    for a in HOOK_ANCHORS:
        if a in html: return html.replace(a, 'root.__ev=function(s){return eval(s)};' + a, 1)
    raise RuntimeError('eval-hook anchor not found in index.html')

LAUNCH = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio', '--autoplay-policy=no-user-gesture-required']
IGNORE_CONSOLE = ()   # substrings of console-error text that are environment noise (none yet)

class Run:
    """one browser context + page per fixture (fresh localStorage each time)"""
    def __init__(self, p, port, site):
        self.p, self.port, self.site = p, port, site; self.errs = []; self.warn = []; self.b = None
        self.html = hooked(open(os.path.join(site, 'index.html'), encoding='utf-8').read())
    async def open(self, init_script=None):
        self.b = await self.p.chromium.launch(args=LAUNCH)
        self.ctx = await self.b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        if init_script: await self.ctx.add_init_script(init_script)
        self.pg = await self.ctx.new_page()
        self.pg.on('console', lambda m: self._con(m))
        self.pg.on('pageerror', lambda e: self.errs.append('pageerror: ' + str(e)[:300]))
        self.pg.on('requestfailed', lambda r: None if 'ABORTED' in str(r.failure) else self.warn.append('requestfailed: ' + r.url[-80:]))
        html = self.html
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await self.pg.route('**/index.html', rt)
        return self.pg
    def _con(self, m):
        if m.type == 'error':
            t = m.text[:300]
            if 'Failed to load resource' in t:   # a 404 etc. is reported through requestfailed/response status
                self.warn.append('resource: ' + t[:200]); return
            if not any(s in t for s in IGNORE_CONSOLE): self.errs.append('console.error: ' + t)
    async def goto(self):
        await self.pg.goto('http://127.0.0.1:%d/index.html' % self.port, timeout=180000)
        await self.pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
        await self.pg.wait_for_timeout(1500)
    async def ev(self, code):
        r = await self.pg.evaluate("(c)=>{try{var r=window.__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)
        return r
    async def close(self):
        try:
            if self.b: await self.b.close()
        except Exception: pass

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>(/^(Skip|Next|Continue|OK|Close|Nice!?|Got it|Done)/.test((e.textContent||'').trim())||e.classList.contains('wnext'))&&e.offsetParent!==null&&e.id!=='btnStory');if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def skipall(pg, n=12):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(250); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(250)


def _dig(o, ks):
    for k in ks:
        if not isinstance(o, dict) or k not in o: return None
        o = o[k]
    return o
def _flags(d):
    """truthy scalar entries of a flag dict (nested objects are module state, not flags)"""
    return {k: v for k, v in d.items() if isinstance(v, (int, float, str, bool)) and v not in (0, '', False)} if isinstance(d, dict) else {}
def expect_of(o):
    """the key fields a later build must still show for this save, read from the stored save JSON (what the old build wrote)"""
    g = lambda *ks: _dig(o, ks)
    own = o.get('own') if isinstance(o.get('own'), dict) else {}
    bk = o.get('books') if isinstance(o.get('books'), dict) else {}
    books_ess = max(0, int(bk.get('common') or 0)) + 3 * max(0, int(bk.get('uncommon') or 0))   # booksToEss() converts these on load
    return {
      'scalars': {'chapter': o.get('chapter', 1), 'items': o.get('items'), 'ess': (o.get('ess') or 0) + books_ess, 'wins': o.get('wins', 0), 'losses': o.get('losses', 0),
                  'ch1': o.get('ch1', 0), 'gouki': o.get('gouki', 0), 'ch2': o.get('ch2', 0), 'ngp': o.get('ngp', 0), 'act': o.get('act', 'ryo'), 'seal': o.get('seal', 0),
                  'bond_px': g('bond', 'px'), 'bond_path': g('bond', 'path'), 'cards': len(o['cards']) if isinstance(o.get('cards'), list) else None, 'deck': len(o['deck']) if isinstance(o.get('deck'), list) else None,
                  'qa': o.get('qa') or None, 'c2_run_fac': g('dg', 'c2', 'e', 'run_fac'), 'int': (o.get('int') or {}).get('id') if isinstance(o.get('int'), dict) else None},
      'own': own if isinstance(o.get('own'), dict) else None, 'card_ids': sorted(c.get('id') for c in o['cards'] if isinstance(c, dict)) if isinstance(o.get('cards'), list) else None,
      'crew_down': sorted((o.get('crewDown') or {}).keys()),
      'flags': {'sc': _flags(o.get('sc')), 'c2_e': _flags(g('dg', 'c2', 'e')), 'c2_q': _flags(g('dg', 'c2', 'q')), 'gsk': _flags(o.get('gsk'))},
    }
def diff_expect(exp, got, allow=()):
    """human-readable differences (exp = fixture, got = the loaded/saved game). Flags may only GAIN entries; scalars/own/cards must match."""
    out = []
    for k, v in exp['scalars'].items():
        if k in allow: continue
        if v is None: continue                # the old save never had this field (the game may fill it in)
        if k == 'qa' and not v: continue      # a blank active quest is re-picked by the game on load (legitimate)
        if got['scalars'].get(k) != v: out.append('%s: %r -> %r' % (k, v, got['scalars'].get(k)))
    if 'own' not in allow and exp['own'] is not None and exp['own'] != got['own']:
        out.append('own (cards owned per id): %s' % {k: (exp['own'].get(k), (got['own'] or {}).get(k)) for k in set(exp['own']) | set(got['own'] or {}) if exp['own'].get(k) != got['own'].get(k)})
    if 'card_ids' not in allow and exp['card_ids'] is not None and exp['card_ids'] != got['card_ids']: out.append('card list changed: %d -> %d cards' % (len(exp['card_ids']), len(got['card_ids'] or [])))
    if 'crew_down' not in allow:
        lost = sorted(set(exp['crew_down']) - set(got['crew_down']))
        if lost: out.append('crewDown lost: %s' % lost)
    for grp, fl in exp['flags'].items():
        if 'flags.' + grp in allow: continue
        lost = {k: (v, got['flags'][grp].get(k)) for k, v in fl.items() if got['flags'][grp].get(k) != v}
        if lost: out.append('flags %s lost/changed: %s' % (grp, dict(list(lost.items())[:8])))
    return out
