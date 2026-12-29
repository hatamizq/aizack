#!/usr/bin/env node
'use strict';
// SessionStart: inject the user's work style, available local principles, and a digest of recent
// sessions in this project, so the user doesn't have to re-explain context every session.

const fs = require('fs');
const path = require('path');
const t = require('../lib/transcripts');
const cfg = require('../lib/config');

function main(input) {
  const out = ['# aizack session context'];
  if (!cfg.exists()) {
    out.push('', 'aizack is running on defaults. Once, briefly, suggest the user run `/aizack:setup` to see and adjust them.');
  }

  const style = cfg.readUserFile('work-style.md');
  if (style && style.trim()) {
    out.push('', '## Work style (~/.claude/aizack/work-style.md) — follow it', '', t.clip(style.trim(), 8000));
  } else {
    out.push('', 'No work style set. `/aizack:setup work-style` creates one.');
  }

  let principles = [];
  try { principles = fs.readdirSync(path.join(cfg.USER_DIR, 'principles')).filter(f => f.endsWith('.md')); } catch (_) { /* none */ }
  if (principles.length) {
    out.push('', `## Local principles (${path.join(cfg.USER_DIR, 'principles')}): ${principles.join(', ')}`,
      'The aizack principle skills merge these; local rules win on conflict.');
  }

  const n = cfg.get('recall.sessions');
  const dir = input.transcript_path ? path.dirname(input.transcript_path) : null;
  if (dir && n > 0) {
    const current = input.session_id || '';
    const sessions = [];
    for (const f of t.listTranscripts(dir)) {
      if (sessions.length >= n) break;
      if (current && path.basename(f.path, '.jsonl') === current) continue;
      const s = t.summarizeSession(f.path);
      if (s) sessions.push(s);
    }
    if (sessions.length) {
      out.push('', `## Recent sessions in this project (newest first, ${sessions.length})`);
      for (const s of sessions) {
        const asks = s.prompts.slice(0, 4).map(p => t.clip(p.text, 90)).join(' | ');
        const last = s.prompts.length > 4 ? ` … last: ${t.clip(s.prompts[s.prompts.length - 1].text, 120)}` : '';
        out.push(`- ${(s.end || '').slice(0, 10)} · ${s.branch || '-'} · ${s.title || '(untitled)'} · ${s.prompts.length} prompts`,
          `  asked: ${asks}${last}`,
          `  ended with: ${t.clip(s.lastAssistant, 220)}`);
      }
      out.push('', 'For older or cross-project history, use the `aizack:recall` skill instead of asking the user to repeat themselves.');
    }
  }

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: out.join('\n') },
  }));
}

let raw = '';
process.stdin.on('data', d => { raw += d; });
process.stdin.on('end', () => {
  let input = {};
  try { input = JSON.parse(raw || '{}'); } catch (_) { /* empty input */ }
  try { main(input); } catch (_) { process.stdout.write('{}'); }
});
