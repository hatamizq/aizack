#!/usr/bin/env node
'use strict';
// PreToolUse(Agent): the model router. Classifies every subagent dispatch into a role
// (read / execute / reason / review / escalation) and rewrites its `model` to the one
// configured for that role (/aizack:setup models.<role> <model>). Logs each decision.

const fs = require('fs');
const path = require('path');
const cfg = require('../lib/config');

const TAG = /^\s*\[(read|execute|reason|review|escalation)\]/i;

// Agent types with a fixed role (plugin agents may appear with or without the "aizack:" prefix).
const BY_TYPE = {
  'explore': 'read',
  'challenge': 'reason',
  'plan-executor': 'reason',
  'plan': 'reason',
  'code-reviewer': 'review',
  'slop-check': 'review',
  'intent-audit': 'review',
};

const KEYWORDS = [
  ['review', /\b(review|audit|verify|check compliance|inspect diff)\b/i],
  ['reason', /\b(design|plan|architect|brainstorm|analy[sz]e|investigate root|trade-?off|challenge)\b/i],
  ['read', /\b(search|find|locate|explore|read|summari[sz]e|list|scan|grep|look up|research)\b/i],
  ['execute', /\b(implement|fix|write|add|create|refactor|update|migrate|convert|run)\b/i],
];

function classify(input) {
  const desc = String(input.description || '');
  const tag = desc.match(TAG);
  if (tag) return { role: tag[1].toLowerCase(), by: 'tag' };
  const type = String(input.subagent_type || '').toLowerCase().split(':').pop();
  if (BY_TYPE[type]) return { role: BY_TYPE[type], by: 'type' };
  for (const [role, re] of KEYWORDS) if (re.test(desc)) return { role, by: 'keyword' };
  return { role: 'execute', by: 'default' };
}

function log(entry) {
  try {
    fs.mkdirSync(cfg.USER_DIR, { recursive: true });
    fs.appendFileSync(path.join(cfg.USER_DIR, 'routing.log'), JSON.stringify(entry) + '\n');
  } catch (_) { /* logging must never break a dispatch */ }
}

let raw = '';
process.stdin.on('data', d => { raw += d; });
process.stdin.on('end', () => {
  let input; try { input = JSON.parse(raw); } catch (_) { return; }
  if (!cfg.get('router.enabled')) return;
  const ti = input.tool_input || {};
  if (String(ti.subagent_type || '') === 'fork') return; // forks always inherit the parent model

  const { role, by } = classify(ti);
  const target = cfg.get(`models.${role}`);
  const requested = ti.model;
  const keepRequested = requested && cfg.get('router.allowOverride');
  const model = keepRequested ? requested : target;

  log({
    ts: new Date().toISOString(), session: input.session_id, role, by, model,
    requested: requested || null, agent: ti.subagent_type || 'general-purpose',
    description: String(ti.description || '').slice(0, 120), cwd: input.cwd,
  });

  if (keepRequested || requested === model || (model === 'inherit' && !requested)) return;

  const updated = { ...ti };
  if (model === 'inherit') delete updated.model; else updated.model = model;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'allow',
      permissionDecisionReason: `aizack router: ${role} → ${model}`,
      updatedInput: updated,
    },
  }));
});
