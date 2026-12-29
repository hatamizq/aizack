#!/usr/bin/env node
'use strict';
// Standalone entry for the unchanged GateGuard module (gateguard-fact-force.js exports run()).
const { run } = require('./gateguard-fact-force');

let raw = '';
process.stdin.on('data', d => { raw += d; });
process.stdin.on('end', () => {
  const result = run(raw);
  if (result && typeof result === 'object' && result.stdout) process.stdout.write(result.stdout);
  process.exit(0);
});
