#!/usr/bin/env node
'use strict';
// PreToolUse(Skill): when the MAIN session (large context) tries to run aizack:execute-plan,
// deny and redirect to the plan-executor subagent so execution runs in a fresh context.
// Env: AIZACK_PLAN_EXECUTOR_OFF=1 disables; AIZACK_PLAN_EXECUTOR_MIN_CONTEXT=N sets the token threshold (default 150000).

const fs = require('fs');
const path = require('path');

function lastContextTokens(transcript) {
  try {
    const lines = fs.readFileSync(transcript, 'utf8').trim().split('\n').slice(-300).reverse();
    for (const l of lines) {
      let o; try { o = JSON.parse(l); } catch (_) { continue; }
      const u = o.type === 'assistant' && o.message && o.message.usage;
      if (u) return (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    }
  } catch (_) { /* no transcript */ }
  return 0;
}

function latestPlan(cwd) {
  const dir = path.join(cwd || '.', 'docs', 'aizack', 'plans');
  try {
    return fs.readdirSync(dir).filter(f => f.endsWith('.md'))
      .map(f => ({ p: path.join(dir, f), m: fs.statSync(path.join(dir, f)).mtimeMs }))
      .sort((a, b) => b.m - a.m)[0].p;
  } catch (_) {
    return '';
  }
}

let raw = '';
process.stdin.on('data', d => { raw += d; });
process.stdin.on('end', () => {
  if (process.env.AIZACK_PLAN_EXECUTOR_OFF === '1') return;
  let input; try { input = JSON.parse(raw); } catch (_) { return; }

  const skill = String((input.tool_input && input.tool_input.skill) || '');
  if (skill.split(':').pop() !== 'execute-plan') return;
  if (input.agent_id) return; // subagents (incl. plan-executor) run the skill normally

  const threshold = Number(process.env.AIZACK_PLAN_EXECUTOR_MIN_CONTEXT || 150000);
  const ctx = lastContextTokens(input.transcript_path);
  if (ctx < threshold) return;

  const plan = latestPlan(input.cwd);
  const reason = `Main context is ~${Math.round(ctx / 1000)}k tokens. Do not run ${skill} here. ` +
    'Dispatch the Agent tool with subagent_type "aizack:plan-executor" so the plan runs in a fresh context. ' +
    `In its prompt give: the absolute plan path${plan ? ` (most recent: ${plan})` : ''}, the repo path (${input.cwd}), ` +
    'the current branch, and any decisions made since the plan was written. Tell the user you are handing execution to plan-executor. ' +
    'When it returns NEEDS_USER, ask the user and resume it with SendMessage. When it returns DONE, report the summary and ask about push/PR per the work style.';

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason },
  }));
});
