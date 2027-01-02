#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');

function loadAcorn() {
  const candidates = [
    path.join(__dirname, 'vendor', 'acorn.js'),
    'acorn',
    '/workspace/u2split_notes/js/node_modules/acorn',
  ];
  for (const c of candidates) {
    try { return require(c); } catch (_) {}
  }
  throw new Error('acorn not found');
}
const acorn = loadAcorn();

function buildLineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) starts.push(i + 1);
  }
  return starts;
}

function lineOf(lineStarts, off) {
  let lo = 0, hi = lineStarts.length - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (lineStarts[m] <= off) lo = m;
    else hi = m - 1;
  }
  return lo + 1;
}

function parseInlineScripts(text) {
  const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g;
  let m;
  const scripts = [];
  while ((m = re.exec(text))) {
    const attrs = m[1] || '';
    if (/\bsrc=/.test(attrs)) continue;
    const type = (attrs.match(/type=["']([^"']+)/) || [])[1] || '';
    if (type && !/javascript|module/.test(type)) continue;
    const start = m.index + m[0].indexOf('>') + 1;
    const comments = [];
    const ast = acorn.parse(m[2], { ecmaVersion: 'latest', onComment: comments });
    scripts.push({ start, end: start + m[2].length, code: m[2], ast, comments });
  }
  return scripts;
}

function key(n) {
  if (!n) return null;
  if (n.type === 'Identifier') return n.name;
  if (n.type === 'MemberExpression') {
    const o = key(n.object);
    if (!o) return null;
    if (!n.computed && n.property.type === 'Identifier') return o + '.' + n.property.name;
    if (n.computed && n.property.type === 'Literal') return o + '[' + JSON.stringify(n.property.value) + ']';
  }
  return null;
}

const isFn = n => n && (n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression');

function cmdSafeBoundaries(htmlPath) {
  const text = fs.readFileSync(htmlPath, 'utf8');
  const lineStarts = buildLineStarts(text);
  const safeLines = new Set([1, lineStarts.length + 1]);
  const scripts = parseInlineScripts(text);

  function addStmts(body, start, comments) {
    // Build a quick list of comments sorted by end offset
    const sortedComments = (comments || []).slice().sort((a, b) => a.end - b.end);
    for (const n of body) {
      const o = start + n.start;
      const ln = lineOf(lineStarts, o);
      const ls = lineStarts[ln - 1];
      if (/^[ \t]*$/.test(text.slice(ls, o))) {
        safeLines.add(ln);
        // Walk backwards over contiguous leading comments (and whitespace) before n.start
        let curOff = n.start;
        while (true) {
          let found = null;
          for (let ci = sortedComments.length - 1; ci >= 0; ci--) {
            const cm = sortedComments[ci];
            if (cm.end <= curOff) {
              // Check only whitespace between cm.end and curOff
              if (/^[\s]*$/.test(text.slice(start + cm.end, start + curOff))) {
                found = cm;
              }
              break;
            }
          }
          if (!found) break;
          const cln = lineOf(lineStarts, start + found.start);
          const cls = lineStarts[cln - 1];
          if (/^[ \t]*$/.test(text.slice(cls, start + found.start))) {
            safeLines.add(cln);
          }
          curOff = found.start;
        }
      }
    }
  }

  for (const s of scripts) {
    addStmts(s.ast.body, s.start, s.comments);
    for (const n of s.ast.body) {
      let ex = n.type === 'ExpressionStatement' ? n.expression : null;
      if (ex && ex.type === 'UnaryExpression') ex = ex.argument;
      if (ex && ex.type === 'CallExpression' && ex.callee.type === 'FunctionExpression' && ex.callee.body.type === 'BlockStatement') {
        addStmts(ex.callee.body.body, s.start, s.comments);
        // Also allow cutting at the closing line of the IIFE itself
        const closeLn = lineOf(lineStarts, s.start + n.end);
        safeLines.add(closeLn);
      }
    }
  }

  // Markup/tag boundaries
  for (let l = 1; l <= lineStarts.length; l++) {
    const o = lineStarts[l - 1];
    const s = text.slice(o, o + 24);
    if (/^<(?:style|\/style|script|\/script|body|\/body|head|\/head|!DOCTYPE|!--)/i.test(s)) {
      safeLines.add(l);
    }
  }
  // CSS style block line starts
  const sty = /<style(\s[^>]*)?>/g;
  let sm;
  while ((sm = sty.exec(text))) {
    const a = sm.index + sm[0].length;
    const b = text.indexOf('</style>', a);
    if (b < 0) continue;
    for (let o = a; o < b; o++) {
      if (text.charCodeAt(o) === 10) safeLines.add(lineOf(lineStarts, o + 1));
    }
  }

  const sorted = [...safeLines].sort((a, b) => a - b);
  process.stdout.write(JSON.stringify({ totalLines: lineStarts.length, safeLines: sorted }));
}

function cmdRewrapList(htmlPath) {
  const text = fs.readFileSync(htmlPath, 'utf8');
  const lineStarts = buildLineStarts(text);
  const scripts = parseInlineScripts(text);
  const saves = [];
  const reassigns = [];

  function visit(node, s, fnDepth) {
    if (!node || typeof node.type !== 'string') return;
    const d = (isFn(node) || node.type === 'FunctionDeclaration') ? fnDepth + 1 : fnDepth;
    if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && node.init) {
      const t = key(node.init);
      if (t) saves.push({ alias: node.id.name, target: t, line: lineOf(lineStarts, s + node.start), off: node.start + s });
    }
    if (node.type === 'AssignmentExpression' && node.operator === '=' && node.left.type === 'Identifier') {
      const t = key(node.right);
      if (t) saves.push({ alias: node.left.name, target: t, line: lineOf(lineStarts, s + node.start), off: node.start + s });
    }
    if (node.type === 'AssignmentExpression' && node.operator === '=') {
      const t = key(node.left);
      if (t) reassigns.push({ target: t, right: node.right, sOff: s, line: lineOf(lineStarts, s + node.start), off: node.start + s, fnDepth });
    }
    if (node.type === 'CallExpression' && key(node.callee) === 'Object.defineProperty' && node.arguments.length === 3) {
      const o = key(node.arguments[0]);
      const p = node.arguments[1];
      if (o && p.type === 'Literal') {
        reassigns.push({ target: o + '.' + p.value, right: node.arguments[2], sOff: s, line: lineOf(lineStarts, s + node.start), off: node.start + s, fnDepth, define: true });
      }
    }
    for (const k in node) {
      if (k === 'start' || k === 'end' || k === 'loc') continue;
      const v = node[k];
      if (Array.isArray(v)) {
        for (const c of v) visit(c, s, d);
      } else if (v && typeof v.type === 'string') {
        visit(v, s, d);
      }
    }
  }

  for (const s of scripts) visit(s.ast, s.start, 0);

  function refsAlias(fnNode, alias, sOff) {
    const txt = text.slice(sOff + fnNode.start, sOff + fnNode.end);
    return new RegExp('(^|[^\\w$.])' + alias.replace(/\$/g, '\\$') + '\\b').test(txt);
  }

  const sites = [];
  for (const r of reassigns) {
    const cands = saves.filter(sv => sv.target === r.target && sv.off !== r.off && Math.abs(sv.line - r.line) <= 40 && sv.line <= r.line + 2);
    if (!cands.length) continue;
    if (!(isFn(r.right) || r.define)) continue;
    const used = cands.filter(c => refsAlias(r.right, c.alias, r.sOff));
    if (!used.length) continue;
    sites.push({
      target: r.target,
      line: r.line,
      aliases: used.map(c => c.alias),
      define: !!r.define,
      fnDepth: r.fnDepth,
    });
  }
  sites.sort((a, b) => a.line - b.line || a.target.localeCompare(b.target));
  const targets = [...new Set(sites.map(s => s.target))].sort();
  process.stdout.write(JSON.stringify({ targets, sites }));
}

function cmdFnRanges(htmlPath) {
  const text = fs.readFileSync(htmlPath, 'utf8');
  const lineStarts = buildLineStarts(text);
  const scripts = parseInlineScripts(text);
  const defs = [];

  function visit(node, s) {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'FunctionDeclaration' && node.id && node.id.name) {
      defs.push({
        name: node.id.name,
        kind: 'function',
        startLine: lineOf(lineStarts, s + node.start),
        endLine: lineOf(lineStarts, s + node.end),
      });
    } else if (node.type === 'AssignmentExpression' && node.operator === '=') {
      const t = key(node.left);
      if (t && isFn(node.right)) {
        defs.push({
          name: t,
          kind: 'assign',
          startLine: lineOf(lineStarts, s + node.start),
          endLine: lineOf(lineStarts, s + node.end),
        });
      }
    } else if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && isFn(node.init)) {
      defs.push({
        name: node.id.name,
        kind: 'var_fn',
        startLine: lineOf(lineStarts, s + node.start),
        endLine: lineOf(lineStarts, s + node.end),
      });
    }
    for (const k in node) {
      if (k === 'start' || k === 'end' || k === 'loc') continue;
      const v = node[k];
      if (Array.isArray(v)) {
        for (const c of v) visit(c, s);
      } else if (v && typeof v.type === 'string') {
        visit(v, s);
      }
    }
  }
  for (const s of scripts) visit(s.ast, s.start);
  process.stdout.write(JSON.stringify({ defs }));
}

const [cmd, file] = process.argv.slice(2);
if (cmd === 'safe-boundaries') cmdSafeBoundaries(file);
else if (cmd === 'rewrap-list') cmdRewrapList(file);
else if (cmd === 'fn-ranges') cmdFnRanges(file);
else {
  console.error('Usage: ast_helper.js <safe-boundaries|rewrap-list|fn-ranges> <index.html>');
  process.exit(2);
}
