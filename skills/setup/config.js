#!/usr/bin/env node
'use strict';
// aizack settings CLI. Usage:
//   node config.js show            all settings with current value, default, and meaning
//   node config.js get <key>
//   node config.js set <key> <value>
//   node config.js init            create config.json with defaults (keeps existing values)
// Aliases: notify, sessions, routing (= planRouting.enabled / minContextTokens).

const cfg = require('../../lib/config');

const ALIASES = { sessions: 'recall.sessions', recall: 'recall.sessions' };

function resolve(key, value) {
  if (key === 'routing') {
    // "routing on|off" toggles; "routing 120000" sets the threshold
    return /^\d+$/.test(String(value)) ? 'planRouting.minContextTokens' : 'planRouting.enabled';
  }
  return ALIASES[key] || key;
}

const [cmd, key, value] = process.argv.slice(2);
try {
  if (cmd === 'show' || !cmd) {
    console.log(`config: ${cfg.CONFIG_FILE}${cfg.exists() ? '' : ' (not created yet — defaults shown)'}`);
    for (const [k, spec] of Object.entries(cfg.SCHEMA)) {
      const v = cfg.get(k);
      console.log(`  ${k} = ${v}${v === spec.default ? '' : `  (default ${spec.default})`}  — ${spec.description}`);
    }
    const ws = cfg.readUserFile('work-style.md');
    console.log(`work style: ${ws ? `${cfg.USER_DIR}/work-style.md (${ws.split('\n').length} lines)` : 'not set'}`);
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
    throw new Error(`unknown command "${cmd}" (show | get | set | init)`);
  }
} catch (e) {
  console.error(`error: ${e.message}`);
  process.exit(1);
}
