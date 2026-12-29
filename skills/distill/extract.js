#!/usr/bin/env node
'use strict';
// Extract the user's corrections / stated rules from transcripts since the last distill run.
// Usage: node extract.js [--days N] [--all] [--mark]
//   --days N  look back N days (default: since last run, else 30)
//   --all     print every human prompt, not only likely corrections
//   --mark    record now as the last run (call after proposals are applied or declined)

const fs = require('fs');
const path = require('path');
const t = require('../../lib/transcripts');
const { USER_DIR } = require('../../lib/config');

const STATE = path.join(USER_DIR, 'distill-state.json');
const args = process.argv.slice(2);

if (args.includes('--mark')) {
  fs.mkdirSync(USER_DIR, { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify({ lastRun: new Date().toISOString() }, null, 2));
  console.log(`marked last distill run in ${STATE}`);
  process.exit(0);
}

let since;
const di = args.indexOf('--days');
if (di >= 0) since = Date.now() - Number(args[di + 1]) * 86400000;
else {
  try { since = Date.parse(JSON.parse(fs.readFileSync(STATE, 'utf8')).lastRun); } catch (_) { since = Date.now() - 30 * 86400000; }
}
const all = args.includes('--all');

// English + Indonesian markers of pushback, rules, and preferences.
const CORRECTION = /\b(no|not|don'?t|dont|never|always|why|instead|should|must|wrong|too much|again|like usual|like before|remove|jangan|harus(nya)?|kenapa|knp|ganti|bukan|gausah|ga usah|gaperlu|ga perlu|aja|seharusnya)\b/i;

const out = [];
for (const dir of t.allProjectDirs()) {
  for (const f of t.listTranscripts(dir)) {
    if (f.mtime < since) break;
    for (const o of t.readLines(f.path)) {
      if (!t.isHumanPrompt(o)) continue;
      if (o.timestamp && Date.parse(o.timestamp) < since) continue;
      const text = t.stripPasted(t.textOf(o.message.content));
      if (text.length < 8) continue;
      if (!all && !CORRECTION.test(text)) continue;
      out.push({ ts: o.timestamp || '', project: path.basename(dir).replace(/^-Users-[^-]+-/, ''), text: t.clip(text, 400) });
    }
  }
}
out.sort((a, b) => (a.ts < b.ts ? -1 : 1));
for (const m of out) console.log(`${m.ts.slice(0, 10)} · ${m.project} · ${m.text}`);
console.log(`\n${out.length} message(s) since ${new Date(since).toISOString().slice(0, 10)}${all ? '' : ' (correction-like only; --all for everything)'}.`);
