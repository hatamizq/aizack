'use strict';
// Per-user aizack settings live in ~/.claude/aizack/ (outside the plugin), so they survive
// plugin updates and never get published. Change them with /aizack:setup.

const fs = require('fs');
const os = require('os');
const path = require('path');

const USER_DIR = path.join(os.homedir(), '.claude', 'aizack');
const CONFIG_FILE = path.join(USER_DIR, 'config.json');

// key → { type, default, description }
const MODELS = ['haiku', 'sonnet', 'opus', 'fable', 'inherit'];
const SCHEMA = {
  'notify': { type: 'boolean', default: false, description: 'Desktop notification when Claude finishes a reply' },
  'recall.sessions': { type: 'integer', min: 0, max: 20, default: 5, description: 'Recent sessions shown in the SessionStart digest (0 = off)' },
  'planRouting.enabled': { type: 'boolean', default: true, description: 'Redirect execute-plan to plan-executor when the main context is large' },
  'planRouting.minContextTokens': { type: 'integer', min: 10000, max: 1000000, default: 150000, description: 'Context size (tokens) that triggers the redirect' },
  'router.enabled': { type: 'boolean', default: true, description: 'Route every subagent dispatch to the model for its role' },
  'router.allowOverride': { type: 'boolean', default: false, description: 'Let an explicit model on a dispatch win over the router' },
  'models.read': { type: 'enum', values: MODELS, default: 'sonnet', description: 'Exploring, searching, reading big files/logs, summarizing' },
  'models.execute': { type: 'enum', values: MODELS, default: 'sonnet', description: 'Implementing, fixing, running commands' },
  'models.reason': { type: 'enum', values: MODELS, default: 'opus', description: 'Brainstorming, design, planning, challenge, plan controller' },
  'models.review': { type: 'enum', values: MODELS, default: 'opus', description: 'Spec review, code review, slop-check, intent audit' },
  'models.escalation': { type: 'enum', values: MODELS, default: 'opus', description: 'Retrying an implementer that got stuck' },
  'readGuard.enabled': { type: 'boolean', default: true, description: 'Block whole-file reads of big files in the main session' },
  'readGuard.maxKB': { type: 'integer', min: 16, max: 10240, default: 256, description: 'Size above which a whole-file read is blocked' },
  'readGuard.maxLines': { type: 'integer', min: 50, max: 100000, default: 350, description: 'Line count above which a whole-file read is blocked' },
};

function getPath(obj, key) {
  return key.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), obj);
}

function setPath(obj, key, value) {
  const parts = key.split('.');
  let o = obj;
  for (const k of parts.slice(0, -1)) {
    if (!o[k] || typeof o[k] !== 'object') o[k] = {};
    o = o[k];
  }
  o[parts[parts.length - 1]] = value;
}

function exists() {
  return fs.existsSync(CONFIG_FILE);
}

function readRaw() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch (_) {
    return {};
  }
}

// Value for a key, falling back to the schema default when unset or invalid.
function get(key) {
  const spec = SCHEMA[key];
  const v = getPath(readRaw(), key);
  if (!spec) return v;
  try { return coerce(key, v); } catch (_) { return spec.default; }
}

function coerce(key, value) {
  const spec = SCHEMA[key];
  if (!spec) throw new Error(`unknown setting "${key}". Known: ${Object.keys(SCHEMA).join(', ')}`);
  if (value === undefined || value === null) return spec.default;
  if (spec.type === 'boolean') {
    if (typeof value === 'boolean') return value;
    const s = String(value).toLowerCase();
    if (['true', 'on', 'yes', '1'].includes(s)) return true;
    if (['false', 'off', 'no', '0'].includes(s)) return false;
    throw new Error(`"${key}" expects on/off`);
  }
  if (spec.type === 'integer') {
    const n = Number(value);
    if (!Number.isInteger(n) || n < spec.min || n > spec.max) throw new Error(`"${key}" expects an integer ${spec.min}–${spec.max}`);
    return n;
  }
  if (spec.type === 'enum') {
    const v = String(value).toLowerCase();
    if (!spec.values.includes(v)) throw new Error(`"${key}" expects one of: ${spec.values.join(', ')}`);
    return v;
  }
  return value;
}

function set(key, value) {
  const v = coerce(key, value);
  const cfg = readRaw();
  setPath(cfg, key, v);
  fs.mkdirSync(USER_DIR, { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2) + '\n');
  return v;
}

// Write every missing key with its default; keeps existing values.
function init() {
  const cfg = readRaw();
  for (const [key, spec] of Object.entries(SCHEMA)) {
    if (getPath(cfg, key) === undefined) setPath(cfg, key, spec.default);
  }
  fs.mkdirSync(path.join(USER_DIR, 'principles'), { recursive: true });
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2) + '\n');
  return cfg;
}

function readUserFile(rel) {
  try {
    return fs.readFileSync(path.join(USER_DIR, rel), 'utf8');
  } catch (_) {
    return null;
  }
}

module.exports = { USER_DIR, CONFIG_FILE, SCHEMA, MODELS, exists, get, set, init, readUserFile };
