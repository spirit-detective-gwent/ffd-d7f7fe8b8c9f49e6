#!/usr/bin/env python3
"""Temporary pre-split classifier deciding whether Chapter 2 checks block.

After the chapter split, src/game/manifest.json marks the split as present and
tools/pagesite/scope_guard.py replaces this classifier.
"""
import argparse
import importlib.util
import json
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True

SHARED_FUNCTIONS = set("""
intDom intGrid intClear intSprite intFade doorHold sceneOwnsDoor intGo intExit
intAct useDoor doorNear entOf arrived interact tagTap tagTapInner tagUse tagsBuild
tagsLive tagDefs tagNear walkTo walkableAt cellOf free okAt los place camera
applyCamS layout resetTrail save load fresh enter c2S c2On c2Preset c2Go c2Enter
c2Out c2Regrid c2Ret c2Room c2Act c2ActC c2ActD c2DoorOf c2StepOut c2Pop c2Frame
c2Tags c2QSync dgS ngBuild update loop frame worldUpdate wUpdate move step
stickEnd pause sLock ckEnter ckLeave ckDoorStep clearRoam sprite chN
""".split())

SHARED_DATA = set("""
INT W SAVE GRID CELL GW GH MW MH WD TRANS C2R C2W ROOM map layer SPEED
""".split())

WORLD_NAME = re.compile(
    r'(int|room|world|door|collid|collision|walk|grid|save|load|interior|overworld|'
    r'camera|follower|player|ryo|aoi|sprite|tile|enter|exit|transition|migrat)', re.I)
WORLD_EXACT_PREFIX = re.compile(r'^(int[A-Z_]|c2(Go|Enter|Out|Regrid|Room|Door|Act|S$)|world|wd|map|door)', re.I)

STATE_WRITE = re.compile(
    r'(?:\b(?:SAVE|W\.ints|W\.inside|W\.room|W\.out|W\.inRet|W\.entRet|W\.paused|'
    r'W\.busy|W\.cut|W\.path|W\.forced|W\.on|TRANS|C2R|C2W|GRID|CELL|MW|MH|GW|GH)'
    r'(?:\.[\w$]+|\[[^\]]+\])*\s*(?:=(?!=)|\+=|-=|\+\+|--)'
    r'|\blocalStorage\s*\.|\b(?:INT|TRANS|C2R|C2W)\s*\.\s*\w+\s*=(?!=)'
    r'|\bW\.ints\s*\.\s*(?:push|splice)'
    r'|\b(?:intClear|intGo|intExit)\s*=(?!=))')

CH1 = re.compile(r'(?i)(?:^|[^a-z0-9])(?:ch0?1|chapter[ _-]?1|chapter[ _-]?one)|'
                 r'(?:ch1|Ch1|CH1)(?=[A-Z_]|$)|mizuno|shiraishi|saeki|'
                 r'^(?:ch1|c1)(?:[A-Z_]|$)|'
                 r'(?:dl_|cf_|sf_|lib_|art_|am_|gy_)')
CH2 = re.compile(r'(?i)(?:^|[^a-z0-9])(?:ch0?2|c2|chapter[ _-]?2|chapter[ _-]?two)|'
                 r'^(?:ch2|c2)[A-Z_0-9]|'
                 r'(?:^|[_-])(?:nq|j6|gw|ck|s2)(?:[_-]|$)|^c2_')

DECL = re.compile(
    r'^\s*(?:(?:async\s+)?function\s*\*?\s*([\w$]+)\s*\('
    r'|(?:var|let|const)\s+([\w$]+)\s*='
    r'|((?:[\w$]+\.)+[\w$]+|[\w$]+)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[\w$]+\s*=>))')
ROOM_ASSIGN = re.compile(r'^\s*INT(?:\.([\w$]+)|\[\s*[\'"]([^\'"]+)[\'"]\s*\])\s*=')
ROOM_KEY = re.compile(r"""^\s{1,3}['"]?([\w$]+)['"]?\s*:\s*\{""")
BEGIN = re.compile(r'([\w@-]+)_BEGIN\b')
END = re.compile(r'([\w@-]+)_END\b')

CH1_ROOMS = ('dl_', 'am_', 'gy_', 'cf_', 'sf_', 'lib_', 'art_', 'c1')
CH1_ROOM_IDS = {'hall', 'room', 'train', 'mainhall', 'cmus', 'ota', 'gym', 'field',
                'infirmary', 'nurse'}

DEV_PREFIXES = ('docs/', 'tools/', 'review/', 'preview/', 'shots/', '.github/', 'handoff/')
CHECKER_FILES = {
    'tools/scene_check/room_snapshot_check.py',
    'tools/scene_check/room_doors_check.py',
    'tools/pagesite/chapter2_policy.py',
}
AUDIO_EXT = {'.mp3', '.ogg', '.wav', '.m4a', '.aac', '.flac'}


def git(root, *args, check=True):
    env = os.environ.copy()
    env.pop('GIT_INDEX_FILE', None)
    env.update({'LC_ALL': 'C.UTF-8', 'GIT_PAGER': 'cat'})
    p = subprocess.run(['git', '--no-pager', '-c', 'core.quotepath=false'] + list(args),
                       cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, timeout=180)
    if check and p.returncode:
        raise RuntimeError('git %s failed: %s' % (' '.join(args[:4]), p.stderr.decode('utf-8', 'replace').strip()[:300]))
    return p.stdout.decode('utf-8', 'replace') if p.returncode == 0 else ''


def resolve(root, ref):
    return git(root, 'rev-parse', '--verify', '--quiet', ref + '^{commit}', check=False).strip()


def bases(root, base=None):
    if base:
        sha = resolve(root, base)
        if not sha:
            raise RuntimeError('cannot resolve comparison base ' + base)
        mb = git(root, 'merge-base', sha, 'HEAD').strip()
        return [(mb, base)]
    out = []
    for ref in ('origin/gh-pages', 'gh-pages'):
        msg = git(root, 'log', '-1', '--format=%s', ref, check=False).strip()
        m = re.search(r'\bsite: runtime files of main ([0-9a-f]{7,40})\b', msg)
        if m:
            sha = resolve(root, m.group(1))
            if sha:
                out.append((sha, 'last live release'))
            break
    for ref in ('origin/main', 'main'):
        sha = resolve(root, ref)
        if sha:
            mb = git(root, 'merge-base', sha, 'HEAD').strip()
            if mb and all(mb != x[0] for x in out):
                out.append((mb, ref + ' merge-base'))
            break
    if not out:
        raise RuntimeError('neither the last live release nor a main merge-base could be resolved')
    return out


def indent(s):
    return len(s) - len(s.lstrip(' \t'))


def self_contained(s):
    t = s.strip()
    if len(t) > 20000:
        return True
    depth = t.count('{') - t.count('}') + t.count('[') - t.count(']') + t.count('(') - t.count(')')
    return depth <= 0 and (t.endswith((';', '}', '}')) or t.endswith('})();') or t.endswith('}'))


class Index:
    def __init__(self, text):
        self.lines = text.split('\n')
        self.context = [None] * len(self.lines)
        self.sections = [None] * len(self.lines)
        stack = []
        sections = []
        mode = 'html'
        self.modes = []
        for i, raw in enumerate(self.lines):
            if len(raw) > 30000:
                self.modes.append(mode)
                self.sections[i] = sections[-1] if sections else None
                self.context[i] = (stack[-1][0], stack[-1][2]) if stack else None
                continue
            t = raw.strip()
            if re.match(r'<script\b', t, re.I):
                mode = 'js'
                stack = []
            elif re.match(r'<style\b', t, re.I):
                mode = 'css'
                stack = []
            self.modes.append(mode)
            if t.startswith(('/*', '<!--')) or '/*' in t[:8]:
                b = BEGIN.search(t)
                e = END.search(t)
                if b:
                    sections.append(t[:180])
                elif e and sections:
                    sections.pop()
            self.sections[i] = sections[-1] if sections else None

            ind = indent(raw)
            while stack and t and ind < stack[-1][1] and not t.startswith('*'):
                stack.pop()

            room = ROOM_ASSIGN.match(raw)
            current = None
            if room:
                current = ('room', room.group(1) or room.group(2))
            elif stack and stack[0][0][1] == 'INT' and stack[0][0][0] == 'data':
                m = ROOM_KEY.match(raw)
                if m:
                    while len(stack) > 1:
                        stack.pop()
                    current = ('room', m.group(1))
            if current is None:
                m = DECL.match(raw)
                if m:
                    if m.group(1):
                        current = ('function', m.group(1))
                    elif m.group(3):
                        current = ('function', m.group(3).split('.')[-1])
                    else:
                        name = m.group(2)
                        rest = raw[m.end():].lstrip()
                        kind = 'function' if rest.startswith(('function', 'async', '(',)) and ('=>' in rest[:160] or rest.startswith(('function', 'async'))) else 'data'
                        current = (kind, name)

            if current:
                while stack and stack[-1][1] >= ind:
                    stack.pop()
                outer = next((x for x in reversed(stack) if x[0][0] in ('function', 'room')), None)
                if outer and current[0] == 'data':
                    # Local variables belong to the enclosing function or room.
                    self.context[i] = (outer[0], outer[2])
                    if not self_contained(raw):
                        stack.append((outer[0], ind, outer[2]))
                else:
                    self.context[i] = (current, i + 1)
                    if not self_contained(raw):
                        stack.append((current, ind, i + 1))
            else:
                self.context[i] = (stack[-1][0], stack[-1][2]) if stack else None
                if stack and ind == stack[-1][1] and t.startswith(('}', ']', ')', ');')):
                    stack.pop()

            if '</script>' in t and (t.startswith('</script>') or t.endswith('</script>')):
                mode = 'html'
                stack = []
            elif '</style>' in t:
                mode = 'html'
                stack = []


def chapter_of(text):
    if not text:
        return None
    c2 = bool(CH2.search(text))
    c1 = bool(CH1.search(text))
    if c1 and c2:
        return None
    if c2:
        return 'ch2'
    if c1:
        return 'ch1'
    return None


def room_chapter(name):
    if name.startswith(('c2_', 'c3_')):
        return 'ch2'
    if name in CH1_ROOM_IDS or name.startswith(CH1_ROOMS):
        return 'ch1'
    return None


def comment_only(t):
    if not t:
        return True
    if t.startswith('//'):
        return True
    if t.startswith('/*') and t.endswith('*/') and t.count('*/') == 1:
        return True
    if t.startswith('<!--') and t.endswith('-->'):
        return True
    return False


def classify_html_line(index, number):
    if number < 1 or number > len(index.lines):
        return 'unknown', 'line %d is outside the indexed file' % number
    raw = index.lines[number - 1]
    t = raw.strip()
    if comment_only(t):
        return 'ignore', 'comment or blank line'
    ctx = index.context[number - 1]
    section = index.sections[number - 1]
    mode = index.modes[number - 1]
    kind, name = ctx[0] if ctx else ('', '')
    label = ('%s %s' % (kind, name)) if name else (section or mode)
    where = '%s:%d' % (label[:120], number)

    # A targeted change to one room's data belongs to that room.
    if kind == 'room':
        ch = room_chapter(name)
        if ch:
            return ch, where

    probe = t if len(t) < 20000 else t[:20000]
    if kind == 'function' and name in SHARED_FUNCTIONS:
        return 'shared', where + ' (shared function)'
    if kind == 'data' and name in SHARED_DATA:
        return 'shared', where + ' (shared data)'

    writes = list(STATE_WRITE.finditer(probe))
    if writes:
        shared_write = False
        for w in writes:
            text = w.group(0)
            m = re.match(r'INT\.([\w$]+)', text)
            if m and room_chapter(m.group(1)):
                continue
            shared_write = True
            break
        if shared_write:
            return 'shared', where + ' (shared save/world state)'

    if re.search(r'\b(?:INT|W|SAVE|TRANS|C2R|C2W)\b\s*=', probe):
        return 'shared', where + ' (shared state)'
    for shared in ('intGo', 'intExit', 'intClear', 'intGrid', 'okAt', 'walkableAt',
                   'c2Go', 'c2Enter', 'c2Out', 'walkTo', 'place', 'camera', 'save', 'load'):
        if re.search(r'(?<![\w$.])' + re.escape(shared) + r'\s*=(?!=)', probe):
            return 'shared', where + ' (overrides ' + shared + ')'

    if mode == 'css':
        selectors = t.split('{', 1)[0]
        if re.search(r'#(?:wmap|wimap|wisp|world|wv|wifade)\b|\.(?:wprop|wsp|wtile|c2prop)\b', selectors):
            # A selector limited to one chapter does not change the other chapter.
            if re.match(r'body\.c2(?:ch|quad)\b', selectors) and ',' not in selectors:
                return 'ch2', where + ' (Chapter 2 CSS)'
            return 'shared', where + ' (shared world CSS)'
        ch = chapter_of(selectors) or chapter_of(section or '')
        if ch:
            return ch, where
        if re.search(r'battle|card|menu|title|dialog|hud', selectors + ' ' + (section or ''), re.I):
            return 'ch1', where + ' (non-world UI)'
        return 'unknown', where + ' (unclassified CSS)'

    ch = chapter_of(name)
    if ch and not (kind == 'function' and re.search(r'(Go|Enter|Exit|Door|Grid|Colli|Walk|Save|Load)', name) and False):
        # Chapter 2 room loading and collision code is needed by Chapter 2.
        if ch == 'ch2' and WORLD_NAME.search(name):
            return 'shared', where + ' (Chapter 2 room/world code)'
        return ch, where

    if name and (WORLD_EXACT_PREFIX.search(name) or re.search(
            r'(?i)room|world|door|collis|collision|walkable|interior|overworld|'
            r'^save|^load|saveGame|loadGame|migrat', name)):
        return 'shared', where + ' (room/world/save code)'

    if re.search(r'\b(?:W\.(?:ryo|aoi)|GRID|C2R|C2W|TRANS|intClear)\b', probe) and re.search(
            r'\b(?:intGo|intExit|intClear|c2Go|c2Enter|c2Out)\s*\(', probe):
        return 'shared', where + ' (room transition)'

    sec = chapter_of(section or '')
    if sec:
        return sec, where + ' in ' + section[:100]

    combined = ' '.join([name, section or ''])
    if re.search(r'(?i)battle|card|voice|audio|music|sfx|menu|title|deck|dialog|dialogue|'
                 r'narrat|subtitle|codex|folio|achievement|victory|resultScreen', combined):
        return 'ch1', where + ' (battle, audio, or UI)'
    if name and re.match(r'(?i)(mai|kurata|bando|goki|gouki|sota|hina|kenta|mio|yuto|bully)', name):
        return 'unknown', where + ' (character may be used by more than one chapter)'
    return 'unknown', where + ' (unclassified change; treated as shared)'


def normalize_version(s):
    s = re.sub(r'\bv\d+\.\d+\.\d+(?:[-.][A-Za-z0-9]+)*', 'vVERSION', s)
    s = re.sub(r'\bv\d{3,5}\b', 'vVERSION', s)
    return s


def parse_hunks(diff):
    files = []
    cur = None
    hunk = None
    old = new = 0
    for line in diff.split('\n'):
        if line.startswith('diff --git '):
            cur = {'path': None, 'hunks': []}
            files.append(cur)
            hunk = None
            m = re.match(r'diff --git a/(.*) b/(.*)$', line)
            if m:
                cur['path'] = m.group(2)
            continue
        if cur is None:
            continue
        if hunk is None and line.startswith('+++ '):
            path = line[4:]
            if path.startswith('b/'):
                cur['path'] = path[2:]
            continue
        m = re.match(r'^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@', line)
        if m:
            old, new = int(m.group(1)), int(m.group(3))
            hunk = {'removed': [], 'added': []}
            cur['hunks'].append(hunk)
            continue
        if hunk is None:
            continue
        if line.startswith('-'):
            hunk['removed'].append((old, line[1:]))
            old += 1
        elif line.startswith('+'):
            hunk['added'].append((new, line[1:]))
            new += 1
        elif line.startswith(' '):
            old += 1
            new += 1
    return files


def file_category(path):
    ext = os.path.splitext(path)[1].lower()
    if path in CHECKER_FILES or path.startswith('tools/building_check/'):
        return 'ch2', 'Chapter 2-related checker changed; run Chapter 2 checks as report-only'
    if path.startswith('tools/scene_check/room_baselines/'):
        name = os.path.basename(path)
        if name.startswith('c2_'):
            return 'ch2', 'Chapter 2 room baseline'
        if name in ('manifest.json', 'fixed_saves.json'):
            return 'ch2', 'room snapshot baseline manifest or fixed saves; run Chapter 2 checks as report-only'
        return 'ch1', 'Chapter 1 room baseline'
    if path.startswith(DEV_PREFIXES) or ('/' not in path and ext == '.md'):
        return 'ignore', 'development-only file'
    if path.startswith(('assets/ch1-', 'voice_pack/ch1/', 'voice_pack/ch1_')):
        return 'ch1', 'Chapter 1 asset'
    if path.startswith(('assets/ch2-', 'voice_pack/ch2/', 'chapters/ch2')):
        return 'ch2', 'Chapter 2 asset'
    if ext in AUDIO_EXT or path.startswith(('voice_pack/', 'music/', 'music_pack/')):
        return 'ch1', 'audio only'
    if path.startswith(('assets/battle-cards/', 'assets/collector-cards/', 'assets/img/')):
        # Generic image assets can be world props; be conservative.
        if path.startswith(('assets/battle-cards/', 'assets/collector-cards/')):
            return 'ch1', 'card asset'
        return 'unknown', 'image asset with unknown use; treated as shared'
    ch = chapter_of(path)
    if ch == 'ch2':
        return ('shared' if path.startswith('world/') else 'ch2'), 'Chapter 2 asset'
    if ch == 'ch1':
        return 'ch1', 'Chapter 1 asset'
    if path.startswith(('world/', 'ck/')):
        return 'unknown', 'world asset with unknown chapter use; treated as shared'
    return 'unknown', 'unclassified runtime file; treated as shared'


def classify_diff(root, base):
    names = [p for p in git(root, 'diff', '--no-renames', '--name-only', '-z', base, '--').split('\0') if p]
    untracked = [p for p in git(root, 'ls-files', '--others', '--exclude-standard', '-z').split('\0') if p]
    names = sorted(set(names + untracked))
    findings = []

    def add(category, path, detail):
        if category != 'ignore':
            findings.append({'category': category, 'path': path, 'detail': detail})

    for path in names:
        ext = os.path.splitext(path)[1].lower()
        source = path == 'index.html' or path.startswith('src/game/') or (
            '/' not in path and ext in ('.js', '.css')) or (
            path.startswith('chapters/') and ext in ('.js', '.css'))
        if not source:
            cat, detail = file_category(path)
            add(cat, path, detail)
            continue
        old_text = git(root, 'show', base + ':' + path, check=False)
        full = os.path.join(root, path)
        if os.path.isfile(full):
            with open(full, encoding='utf-8', errors='replace') as f:
                new_text = f.read()
        else:
            new_text = ''
        if path in untracked:
            for i, line in enumerate(new_text.split('\n'), 1):
                if not comment_only(line.strip()):
                    add('unknown', path, 'new runtime file; treated as shared')
                    break
            continue
        old_idx = new_idx = None
        diff = git(root, 'diff', '--no-ext-diff', '--no-renames', '-U0', base, '--', path)
        for f in parse_hunks(diff):
            for h in f['hunks']:
                removed, added = h['removed'], h['added']
                if len(removed) == len(added) and removed and all(
                        normalize_version(a[1]) == normalize_version(b[1]) for a, b in zip(removed, added)):
                    continue
                for side, items in (('old', removed), ('new', added)):
                    for number, _ in items:
                        if side == 'old':
                            if old_idx is None:
                                old_idx = Index(old_text)
                            idx = old_idx
                        else:
                            if new_idx is None:
                                new_idx = Index(new_text)
                            idx = new_idx
                        cat, detail = classify_html_line(idx, number)
                        add(cat, path, ('before ' if side == 'old' else '') + detail)
    return names, findings


def result(mode, summary, reasons=None, comparisons=None):
    return {
        'mode': mode,
        'blocking': mode == 'BLOCK',
        'skip': mode == 'SKIP',
        'summary': summary,
        'reasons': list(reasons or []),
        'comparisons': list(comparisons or []),
    }


def post_split(root, base=None):
    path = os.path.join(root, 'tools', 'pagesite', 'scope_guard.py')
    if not os.path.isfile(path):
        return result('BLOCK', 'chapter split is present but the scope guard is missing; treating as shared')
    spec = importlib.util.spec_from_file_location('fff_scope_guard', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    decision = module.classify(root, base=base)
    scopes = set(decision['scopes'])
    why = decision.get('summary') or 'scope guard: ' + ', '.join(sorted(scopes))
    if scopes - {'core', 'ch1', 'ch2', 'ch3', 'ch4'}:
        return result('BLOCK', 'scope guard returned an unknown scope; ' + why)
    if scopes & {'core', 'ch2'}:
        return result('BLOCK', 'scope guard: ' + why, decision.get('reasons', []))
    return result('SKIP', 'scope guard: ' + why, decision.get('reasons', []))


def classify(root, base=None):
    try:
        if os.path.isfile(os.path.join(root, 'src', 'game', 'manifest.json')):
            return post_split(root, base)
        comparisons = bases(root, base)
        findings = []
        desc = []
        for sha, label in comparisons:
            desc.append('%s %s' % (label, sha[:12]))
            _, found = classify_diff(root, sha)
            findings.extend(found)
        against = ' compared with ' + ' and '.join(desc)
        seen = set()
        unique = []
        for f in findings:
            key = (f['category'], f['path'], f['detail'])
            if key not in seen:
                seen.add(key)
                unique.append(f)
        shared = [f for f in unique if f['category'] in ('shared', 'unknown')]
        def fmt(items):
            return ['%s: %s [%s]' % (f['path'], f['detail'], f['category']) for f in items[:12]]
        if shared:
            direct = [f for f in shared if f['category'] == 'shared']
            ordered = direct + [f for f in shared if f['category'] == 'unknown']
            first = ordered[0]
            what = 'touches shared room/world code or state' if direct else 'contains a change that could not be classified; erring toward blocking'
            return result('BLOCK', '%s (%s: %s)%s' % (what, first['path'], first['detail'], against),
                          fmt(ordered), desc)
        cats = {f['category'] for f in unique}
        if 'ch2' in cats:
            return result('REPORT', 'changes Chapter 2 content but no shared room/world code' + against,
                          fmt(unique), desc)
        if unique:
            return result('SKIP', 'only Chapter 1 or non-world changes; no shared room/world code' + against,
                          fmt(unique), desc)
        return result('SKIP', 'no runtime game changes' + against, [], desc)
    except Exception as exc:
        return result('BLOCK', 'could not classify the change (%s: %s); treating as shared' %
                      (type(exc).__name__, exc))


def emit(decision):
    labels = {
        'BLOCK': 'Chapter 2 building and room-snapshot checks RUN and BLOCK',
        'REPORT': 'Chapter 2 checks RUN; Chapter 2 failures are REPORT-ONLY',
        'SKIP': 'Chapter 2 building and room-snapshot checks SKIPPED',
    }
    print('CHAPTER 2 POLICY: %s — %s' % (labels.get(decision['mode'], decision['mode']), decision['summary']), flush=True)
    for reason in decision.get('reasons', []):
        print('    - ' + reason[:350], flush=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root', default='.')
    ap.add_argument('--base', help='Explicit comparison base')
    ap.add_argument('--json', action='store_true')
    args = ap.parse_args()
    d = classify(os.path.abspath(args.root)) if not args.base else classify(os.path.abspath(args.root), args.base)
    if args.json:
        print(json.dumps(d, ensure_ascii=False, indent=2))
    else:
        emit(d)
    return 0


if __name__ == '__main__':
    sys.exit(main())
