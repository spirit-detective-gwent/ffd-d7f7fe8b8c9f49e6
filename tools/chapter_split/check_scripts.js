#!/usr/bin/env node
'use strict';
const fs = require('fs');
const cp = require('child_process');
const os = require('os');
const path = require('path');

const htmlPath = process.argv[2] || 'index.html';
const html = fs.readFileSync(htmlPath, 'utf8');
const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g;
let m, n = 0;
while ((m = re.exec(html))) {
  const attrs = m[1] || '';
  if (/\bsrc=/.test(attrs)) continue;
  const type = (attrs.match(/type=["']([^"']+)/) || [])[1] || '';
  if (type && !/javascript|module/.test(type)) continue;
  n++;
  const tmp = path.join(os.tmpdir(), 'fff_chk_' + process.pid + '_' + n + '.js');
  fs.writeFileSync(tmp, m[2]);
  const r = cp.spawnSync('node', ['--check', tmp], { encoding: 'utf8' });
  fs.unlinkSync(tmp);
  if (r.status !== 0) {
    console.error('Inline script #' + n + ' syntax check FAILED:\n' + r.stderr);
    process.exit(1);
  }
}
console.log('OK: node --check passed on all ' + n + ' inline JS scripts in ' + htmlPath);
