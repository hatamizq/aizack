'use strict';
// Per-user aizack settings live in ~/.claude/aizack/ (outside the plugin), so they survive
// plugin updates and never get published. Change them with /aizack:setup.

const fs = require('fs');
const os = require('os');
const path = require('path');

const USER_DIR = path.join(os.homedir(), '.claude', 'aizack');
const CONFIG_FILE = path.join(USER_DIR, 'config.json');

// key → { type, default, description }
const SCHEMA = {
  'notify': { type: 'boolean', default: false, description: 'Desktop notification when Claude finishes a reply' },
  'recall.sessions': { type: 'integer', min: 0, max: 20, default: 5, description: 'Recent sessions shown in the SessionStart digest (0 = off)' },
  'planRouting.enabled': { type: 'boolean', default: true, description: 'Redirect execute-plan to plan-executor when the main context is large' },
  'planRouting.minContextTokens': { type: 'integer', min: 10000, max: 1000000, default: 150000, description: 'Context size (tokens) that triggers the redirect' },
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

module.exports = { USER_DIR, CONFIG_FILE, SCHEMA, exists, get, set, init, readUserFile };
