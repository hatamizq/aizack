'use strict';
// Shared helpers for reading Claude Code session transcripts (~/.claude/projects/*/*.jsonl).

const fs = require('fs');
const os = require('os');
const path = require('path');

const PROJECTS_DIR = path.join(os.homedir(), '.claude', 'projects');
const NOISE = /^(<command-|<local-command|<system-reminder>|<task-notification>|Base directory for this skill|\[Request interrupted|Caveat: )/;

function readLines(file) {
  try {
    return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => {
      try { return JSON.parse(l); } catch (_) { return null; }
    }).filter(Boolean);
  } catch (_) {
    return [];
  }
}

function textOf(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.filter(b => b && b.type === 'text').map(b => b.text).join('\n');
}

// Messages the human actually typed (not tool results, hooks, skills, or subagent traffic).
function isHumanPrompt(o) {
  if (o.type !== 'user' || o.isSidechain || o.isMeta) return false;
  if (o.origin && o.origin.kind && o.origin.kind !== 'human') return false;
  const c = o.message && o.message.content;
  if (Array.isArray(c) && c.some(b => b && b.type === 'tool_result')) return false;
  const t = textOf(c).trim();
  return t.length > 0 && !NOISE.test(t);
}

function stripPasted(t) {
  return t.replace(/<pasted_content[^>]*>[\s\S]*?<\/pasted_content[^>]*>/g, '[pasted]').replace(/\s+/g, ' ').trim();
}

function summarizeSession(file) {
  const lines = readLines(file);
  if (!lines.length) return null;
  let title = '', branch = '', cwd = '', start = '', end = '';
  const prompts = [];
  let lastAssistant = '';
  for (const o of lines) {
    if (o.type === 'ai-title' && o.aiTitle) title = o.aiTitle;
    if (o.timestamp) { if (!start) start = o.timestamp; end = o.timestamp; }
    if (o.gitBranch) branch = o.gitBranch;
    if (o.cwd) cwd = o.cwd;
    if (isHumanPrompt(o)) prompts.push({ ts: o.timestamp, text: stripPasted(textOf(o.message.content)) });
    if (o.type === 'assistant' && !o.isSidechain) {
      const t = textOf(o.message && o.message.content).trim();
      if (t) lastAssistant = t;
    }
  }
  if (!prompts.length) return null;
  return {
    file, sessionId: path.basename(file, '.jsonl'), title, branch, cwd, start, end,
    prompts, lastAssistant: lastAssistant.replace(/\s+/g, ' ').trim(),
  };
}

function listTranscripts(dir) {
  try {
    return fs.readdirSync(dir).filter(f => f.endsWith('.jsonl')).map(f => {
      const p = path.join(dir, f);
      return { path: p, mtime: fs.statSync(p).mtimeMs };
    }).sort((a, b) => b.mtime - a.mtime);
  } catch (_) {
    return [];
  }
}

function allProjectDirs() {
  try {
    return fs.readdirSync(PROJECTS_DIR).map(d => path.join(PROJECTS_DIR, d)).filter(p => fs.statSync(p).isDirectory());
  } catch (_) {
    return [];
  }
}

function clip(s, n) {
  s = String(s || '');
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

module.exports = { PROJECTS_DIR, readLines, textOf, isHumanPrompt, stripPasted, summarizeSession, listTranscripts, allProjectDirs, clip };
