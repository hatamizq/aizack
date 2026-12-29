#!/usr/bin/env node
'use strict';
// PreToolUse(Read|Bash), main session only: block whole-file reads of big files so their
// raw text never enters the expensive main context. The model router sends the suggested
// [read] subagent to the cheap read model. Same idea as Spotify's Portal file-size hooks.
// Settings: readGuard.enabled, readGuard.maxLines (default 350), readGuard.maxKB (default 256).

const fs = require('fs');
const path = require('path');
const cfg = require('../lib/config');

const SKIP_EXT = /\.(png|jpe?g|gif|webp|bmp|ico|svg|pdf|ipynb)$/i;
const FILTERS = /^\s*(head|tail|grep|rg|wc|sed\s+-n|awk|cut|sort|uniq|jq\s+-[rc]?e?\s*'?\.[a-zA-Z])/;

function measure(file) {
  try {
    const st = fs.statSync(file);
    if (!st.isFile()) return null;
    const kb = st.size / 1024;
    // Count lines without loading huge files fully into memory.
    let lines = 0;
    if (st.size < 64 * 1024 * 1024) {
      const buf = fs.readFileSync(file);
      for (let i = 0; i < buf.length; i++) if (buf[i] === 10) lines++;
    } else {
      lines = Infinity;
    }
    return { kb, lines };
  } catch (_) {
    return null;
  }
}

function tooBig(m) {
  return m && (m.lines > cfg.get('readGuard.maxLines') || m.kb > cfg.get('readGuard.maxKB'));
}

function logBlock(input, file, m) {
  try {
    fs.mkdirSync(cfg.USER_DIR, { recursive: true });
    fs.appendFileSync(path.join(cfg.USER_DIR, 'routing.log'), JSON.stringify({
      ts: new Date().toISOString(), event: 'read-guard', session: input.session_id,
      tool: input.tool_name, file, lines: m.lines, kb: Math.round(m.kb),
    }) + '\n');
  } catch (_) { /* never break on logging */ }
}

function deny(file, m, how) {
  const size = `${m.lines === Infinity ? '>1M' : m.lines} lines, ${Math.round(m.kb)} KB`;
  const reason = [
    `[aizack read-guard] ${path.basename(file)} is big (${size}). Don't load it whole into the main context.`,
    '',
    'Pick one:',
    `1. Need specific lines to edit? Grep for the symbol, then ${how} with a narrow range.`,
    `2. Need to understand or summarize it? Dispatch the Agent tool: subagent_type "Explore", description "[read] <what you need>",`,
    `   prompt: the absolute path(s) + precise questions + "Answer in structured bullets with file:line refs only. No prose."`,
    '   (The router runs it on the cheap read model; only the answer comes back.)',
    '',
    'Edits and reasoning stay here. Delegate reading, not judgment.',
  ].join('\n');
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason },
  }));
}

// Files a plain dump command would print in full: cat/less/more/bat <file…> not piped to a filter.
function bashDumpTargets(cmd, cwd) {
  const segs = cmd.split(/&&|\|\||;/);
  const out = [];
  for (const seg of segs) {
    const [first, ...pipes] = seg.split('|');
    const m = first.match(/^\s*(cat|less|more|bat|nl)\s+(.+)$/);
    if (!m) continue;
    if (pipes.length && pipes.every(p => FILTERS.test(p))) continue;
    for (const tok of m[2].trim().split(/\s+/)) {
      if (tok.startsWith('-') || /[<>*?$`]/.test(tok)) continue;
      const f = tok.replace(/^['"]|['"]$/g, '').replace(/^~(?=\/)/, process.env.HOME || '~');
      out.push(path.resolve(cwd || '.', f));
    }
  }
  return out;
}

let raw = '';
process.stdin.on('data', d => { raw += d; });
process.stdin.on('end', () => {
  let input; try { input = JSON.parse(raw); } catch (_) { return; }
  if (input.agent_id) return;            // subagents (incl. [read] workers) may read freely
  if (!cfg.get('readGuard.enabled')) return;
  const ti = input.tool_input || {};

  if (input.tool_name === 'Read') {
    const file = ti.file_path || '';
    if (!file || SKIP_EXT.test(file) || ti.offset != null || ti.limit != null) return;
    const m = measure(file);
    if (tooBig(m)) { logBlock(input, file, m); deny(file, m, 'Read with offset/limit'); }
    return;
  }

  if (input.tool_name === 'Bash') {
    for (const f of bashDumpTargets(String(ti.command || ''), input.cwd)) {
      if (SKIP_EXT.test(f)) continue;
      const m = measure(f);
      if (tooBig(m)) { logBlock(input, f, m); deny(f, m, 'use sed -n / head / tail'); return; }
    }
  }
});
