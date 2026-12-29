#!/usr/bin/env node
'use strict';
// aizack settings CLI. Usage:
//   node config.js show              all settings with current value, default, and meaning
//   node config.js models            the model routing table
//   node config.js stats [days]      routing + read-guard summary from routing.log (default 7 days)
//   node config.js get <key>
//   node config.js set <key> <value>
//   node config.js init              create config.json with defaults (keeps existing values)
// Aliases: sessions, routing, router, readguard (see resolve()).

const fs = require('fs');
const path = require('path');
const cfg = require('../../lib/config');

function resolve(key, value) {
  const num = /^\d+$/.test(String(value));
  switch (key) {
    case 'sessions': case 'recall': return 'recall.sessions';
    case 'routing': return num ? 'planRouting.minContextTokens' : 'planRouting.enabled';
    case 'router': return 'router.enabled';
    case 'override': return 'router.allowOverride';
    case 'readguard': return num ? 'readGuard.maxLines' : 'readGuard.enabled';
    case 'readguard.kb': return 'readGuard.maxKB';
    default: return key;
  }
}

function fmt(k) {
  const spec = cfg.SCHEMA[k];
  const v = cfg.get(k);
  const shown = typeof v === 'boolean' ? (v ? 'on' : 'off') : v;
  const def = typeof spec.default === 'boolean' ? (spec.default ? 'on' : 'off') : spec.default;
  return `  ${k.padEnd(30)} ${String(shown).padEnd(8)}${v === spec.default ? '' : ` (default ${def})`}  — ${spec.description}`;
}

function stats(days) {
  const file = path.join(cfg.USER_DIR, 'routing.log');
  const since = Date.now() - days * 86400000;
  let rows = [];
  let guardRows = [];
  try {
    rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => Date.parse(r.ts) >= since);
  guardRows = rows.filter(r => r.event === 'read-guard');
  rows = rows.filter(r => !r.event);
  } catch (_) { /* no log yet */ }
  console.log(`last ${days} day(s): ${rows.length} routed dispatch(es)`);
  const by = {};
  for (const r of rows) {
    const k = `${r.role} → ${r.model}`;
    by[k] = (by[k] || 0) + 1;
  }
  for (const [k, n] of Object.entries(by).sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(24)} ${n}`);
  const rewritten = rows.filter(r => r.requested && r.requested !== r.model).length;
  const untagged = rows.filter(r => r.by !== 'tag' && r.by !== 'type').length;
  console.log(`  model rewritten by router: ${rewritten}; classified by keyword/default (untagged): ${untagged}`);
  const guard = guardRows.length;
  if (guard) console.log(`  big reads blocked by read-guard: ${guard}`);
}

const [cmd, key, value] = process.argv.slice(2);
try {
  if (cmd === 'show' || !cmd) {
    console.log(`config: ${cfg.CONFIG_FILE}${cfg.exists() ? '' : ' (not created yet — defaults shown)'}`);
    for (const k of Object.keys(cfg.SCHEMA)) console.log(fmt(k));
    const ws = cfg.readUserFile('work-style.md');
    console.log(`work style: ${ws ? `${cfg.USER_DIR}/work-style.md (${ws.split('\n').length} lines)` : 'not set'}`);
  } else if (cmd === 'models') {
    console.log(`model router: ${cfg.get('router.enabled') ? 'on' : 'off'}${cfg.get('router.allowOverride') ? ' (explicit models allowed)' : ''}`);
    for (const k of Object.keys(cfg.SCHEMA).filter(k => k.startsWith('models.'))) console.log(fmt(k));
  } else if (cmd === 'stats') {
    stats(Number(key) || 7);
  } else if (cmd === 'get') {
    console.log(cfg.get(resolve(key, value)));
  } else if (cmd === 'set') {
    if (key === undefined || value === undefined) throw new Error('usage: set <key> <value>');
    const k = resolve(key, value);
    console.log(`${k} = ${cfg.set(k, value)}`);
  } else if (cmd === 'init') {
    cfg.init();
    console.log(`initialized ${cfg.CONFIG_FILE}`);
  } else {
    throw new Error(`unknown command "${cmd}" (show | models | stats | get | set | init)`);
  }
} catch (e) {
  console.error(`error: ${e.message}`);
  process.exit(1);
}
