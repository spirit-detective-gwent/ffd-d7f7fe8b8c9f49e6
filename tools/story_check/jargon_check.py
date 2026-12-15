#!/usr/bin/env python3
r"""Plain-language check (docs/STORY_BIBLE.md, 'Plain language', Erik Dec 14, 2026 t2466u).
All dialogue and player-facing UI text uses clear, everyday words. No obscure or fancy terms (chit, vig, ledger-speak ...).
Genji is exempt by default; any other exempt character needs Erik's word and goes in EXEMPT_SPEAKERS below with the date.
The check reads every prose-looking string literal in index.html (and optional extra files), decodes \uXXXX, and fails on a wordlist hit
unless the literal sits in a Genji line (the string follows ['genji', or the same line is a Genji-only line). Code identifiers, ids and
event names are not prose (no spaces / too short) and are skipped.
Usage: python3 tools/story_check/jargon_check.py [--site DIR] [--json OUT] [--list]   (exit 1 on any FAIL)"""
import os, re, sys, json, argparse
HERE = os.path.dirname(os.path.abspath(__file__))
EXEMPT_SPEAKERS = {'genji'}            # + any character Erik grants, with the date, e.g. 'xyz'  # Erik 2026-12-xx
# obscure / fancy / insider words (stem regexes, case-insensitive, whole-word). Add to this list when Erik flags a word.
WORDS = {
  'chit': r'chits?', 'vig': r'vig(?:orish)?', 'tithe': r'tithes?', 'fealty': r'fealty', 'penance': r'penance',
  'recompense': r'recompense', 'pecuniary': r'pecuniary', 'umbrage': r'umbrage', 'ostensibly': r'ostensibly', 'heretofore': r'heretofore',
  'quid pro quo': r'quid pro quo', 'emblem': r'emblems?', 'sundry': r'sundry', 'obfuscate': r'obfuscat\w*', 'clandestine': r'clandestine',
  'amalgam': r'amalgam\w*', 'ostensible': r'ostensible', 'nefarious': r'nefarious', 'vanquish': r'vanquish\w*', 'perfidy': r'perfidy',
  'machinations': r'machinations?', 'dossier': r'dossiers?', 'expedient': r'expedient', 'remuneration': r'remuneration',
}
# WATCH words are warned about, not failed: story-object names already all over the shipped script (e.g. Tetsu's ledger). Erik decides whether to rename them.
WATCH = {'ledger': r'ledgers?'}
WARN = []
PROSE = re.compile(r"'((?:[^'\\\n]|\\.){6,})'|\"((?:[^\"\\\n]|\\.){6,})\"")
def decode(s):
    s = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), s)
    return s.replace("\\'", "'").replace('\\"', '"').replace('\\n', ' ')
def scan(path):
    out = []
    for n, line in enumerate(open(path, encoding='utf-8', errors='replace'), 1):
        if len(line) > 300000: continue   # embedded data (base64 / json blobs), not prose
        for m in PROSE.finditer(line):
            raw = m.group(1) if m.group(1) is not None else m.group(2); t = decode(raw)
            if ' ' not in t.strip() and not re.search(r'[A-Z]{3,}', t): continue
            if re.search(r'[{};=]|function|=>|\.\w+\(', t): continue          # code, not prose
            pre = line[max(0, m.start() - 40):m.start()].lower()
            sp = re.search(r"\[\s*['\"]([a-z0-9_]+)['\"]\s*,\s*$", line[max(0, m.start() - 40):m.start()])
            if sp and sp.group(1).lower() in EXEMPT_SPEAKERS: continue
            for w, rx in WORDS.items():
                flags = re.I
                if re.search(r'(?<![A-Za-z0-9_])(?:%s)(?![A-Za-z0-9_])' % rx, re.sub(r'<[^>]+>', ' ', t), flags):
                    out.append({'file': os.path.basename(path), 'line': n, 'word': w, 'text': t[:150]})
            for w, rx in WATCH.items():
                if re.search(r'(?<![A-Za-z0-9_])(?:%s)(?![A-Za-z0-9_])' % rx, re.sub(r'<[^>]+>', ' ', t), re.I): WARN.append({'file': os.path.basename(path), 'line': n, 'word': w, 'text': t[:150]})
    return out
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--json'); ap.add_argument('--extra', nargs='*', default=[])
    a = ap.parse_args(); hits = scan(os.path.join(a.site, 'index.html'))
    for x in a.extra: hits += scan(x)
    for h in hits: print('FAIL jargon %s:%d  [%s]  %s' % (h['file'], h['line'], h['word'], h['text']))
    print('WATCH (warn only): %d lines use %s' % (len(WARN), ', '.join(sorted(WATCH))))
    print('VERDICT %s  %d hits  (words: %d; exempt speakers: %s)' % ('FAIL' if hits else 'PASS', len(hits), len(WORDS), ','.join(sorted(EXEMPT_SPEAKERS))))
    if a.json: json.dump(hits, open(a.json, 'w'), indent=1, ensure_ascii=False)
    sys.exit(1 if hits else 0)
if __name__ == '__main__': main()
