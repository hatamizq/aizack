'use strict';
// Per-user aizack files live outside the plugin so they survive updates and never get published.

const fs = require('fs');
const os = require('os');
const path = require('path');

const USER_DIR = process.env.AIZACK_HOME || path.join(os.homedir(), '.claude', 'aizack');

function readConfig() {
  try {
    return JSON.parse(fs.readFileSync(path.join(USER_DIR, 'config.json'), 'utf8'));
  } catch (_) {
    return {};
  }
}

function readUserFile(rel) {
  try {
    return fs.readFileSync(path.join(USER_DIR, rel), 'utf8');
  } catch (_) {
    return null;
  }
}

module.exports = { USER_DIR, readConfig, readUserFile };
