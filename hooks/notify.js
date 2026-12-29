#!/usr/bin/env node
'use strict';
// Stop: optional desktop notification. Enabled only when ~/.claude/aizack/config.json has "notify": true.

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { readConfig } = require('../lib/config');
const t = require('../lib/transcripts');

let raw = '';
process.stdin.on('data', d => { raw += d; });
process.stdin.on('end', () => {
  if (readConfig().notify !== true) return;
  let input = {}; try { input = JSON.parse(raw || '{}'); } catch (_) { /* empty */ }

  let msg = input.last_assistant_message || '';
  if (!msg && input.transcript_path) {
    try {
      const lines = fs.readFileSync(input.transcript_path, 'utf8').trim().split('\n').slice(-50).reverse();
      for (const l of lines) {
        let o; try { o = JSON.parse(l); } catch (_) { continue; }
        if (o.type === 'assistant' && !o.isSidechain) { msg = t.textOf(o.message && o.message.content); if (msg.trim()) break; }
      }
    } catch (_) { /* ignore */ }
  }
  const title = `Claude · ${path.basename(input.cwd || process.cwd())}`;
  const body = t.clip(String(msg).replace(/[`*#|]/g, '').replace(/\s+/g, ' ').trim() || 'Done', 140);

  if (process.platform === 'darwin') {
    const esc = s => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    spawnSync('osascript', ['-e', `display notification "${esc(body)}" with title "${esc(title)}"`], { timeout: 5000 });
  } else if (process.platform === 'linux') {
    spawnSync('notify-send', [title, body], { timeout: 5000 });
  }
});
