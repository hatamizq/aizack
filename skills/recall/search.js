#!/usr/bin/env node
'use strict';
// Search past Claude Code sessions. Usage:
//   node search.js "<regex>" [--project <substring>] [--days N] [--limit N] [--all-text]
// By default matches only human prompts; --all-text also matches assistant replies.

const path = require('path');
const t = require('../../lib/transcripts');

const args = process.argv.slice(2);
const flags = { '--project': '', '--days': '90', '--limit': '30' };
let query = '', allText = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] in flags) flags[args[i]] = args[++i];
  else if (args[i] === '--all-text') allText = true;
  else if (!query) query = args[i];
}
if (!query) {
  console.error('usage: search.js "<regex>" [--project substr] [--days N] [--limit N] [--all-text]');
  process.exit(1);
}
const re = new RegExp(query, 'i');
const project = flags['--project'];
const since = Date.now() - Number(flags['--days']) * 86400000;
const limit = Number(flags['--limit']);

const hits = [];
for (const dir of t.allProjectDirs()) {
  if (project && !path.basename(dir).toLowerCase().includes(project.toLowerCase())) continue;
  for (const f of t.listTranscripts(dir)) {
    if (f.mtime < since) break;
    const lines = t.readLines(f.path);
    let title = '', branch = '';
    for (const o of lines) {
      if (o.type === 'ai-title') title = o.aiTitle || title;
      if (o.gitBranch) branch = o.gitBranch;
    }
    for (const o of lines) {
      let who = null;
      if (t.isHumanPrompt(o)) who = 'user';
      else if (allText && o.type === 'assistant' && !o.isSidechain) who = 'claude';
      if (!who) continue;
      const text = t.stripPasted(t.textOf(o.message && o.message.content));
      const m = text.match(re);
      if (!m) continue;
      const at = Math.max(0, m.index - 120);
      hits.push({
        ts: o.timestamp || '', project: path.basename(dir), session: path.basename(f.path, '.jsonl'),
        title, branch, who, snippet: (at > 0 ? '…' : '') + t.clip(text.slice(at), 320),
      });
    }
  }
}
hits.sort((a, b) => (a.ts < b.ts ? 1 : -1));
for (const h of hits.slice(0, limit)) {
  console.log(`${h.ts.slice(0, 16)} · ${h.project} · ${h.branch || '-'} · ${h.title || '(untitled)'} · ${h.session}`);
  console.log(`  ${h.who}: ${h.snippet}`);
}
console.log(`\n${hits.length} match(es)${hits.length > limit ? `, showing ${limit}` : ''}.`);
