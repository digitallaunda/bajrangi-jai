#!/usr/bin/env node
/**
 * Bajrangi Dev Server Blocker Hook (Pre-Bash Execution)
 *
 * Prevents AI agents from running long-running dev servers in foreground bash,
 * which freezes the agent execution loop and hangs the session.
 *
 * Enforces background execution (tmux, nohup, or background task runners).
 */

'use strict';

const DEV_PATTERNS = [
  /\b(npm|pnpm|yarn|bun)\s+(run\s+)?(dev|start|serve|watch)\b/,
  /\b(vite|next\s+dev|nuxt\s+dev|remix\s+dev|astro\s+dev)\b/,
  /\b(python|python3)\s+(-m\s+)?(http\.server|uvicorn|flask\s+run)\b/
];

const BACKGROUND_INDICATORS = [
  /\btmux\b/,
  /\bnohup\b/,
  /\bscreen\b/,
  /&\s*$/
];

function inspectCommand(cmd) {
  if (!cmd || typeof cmd !== 'string') return { blocked: false };

  const isDevServer = DEV_PATTERNS.some(pat => pat.test(cmd));
  const isBackgrounded = BACKGROUND_INDICATORS.some(pat => pat.test(cmd));

  if (isDevServer && !isBackgrounded) {
    return {
      blocked: true,
      reason: `[Bajrangi Guard] BLOCKED: Dev server / watcher detected in foreground bash: "${cmd}"\n` +
              `Foreground dev servers will permanently freeze the agent CLI session!\n` +
              `Solution: Run via tmux, nohup, or background task (e.g. 'tmux new-session -d -s dev "${cmd}"').`
    };
  }

  return { blocked: false };
}

function main() {
  if (process.argv.length > 2) {
    const command = process.argv.slice(2).join(' ');
    const result = inspectCommand(command);
    if (result.blocked) {
      console.error(result.reason);
      process.exit(1);
    }
    process.exit(0);
  }

  if (process.stdin.isTTY) {
    process.exit(0);
  }

  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', chunk => { raw += chunk; });
  process.stdin.on('end', () => {
    try {
      if (!raw.trim()) {
        process.exit(0);
      }
      const data = JSON.parse(raw);
      const command = data.command || data.tool_input?.command || '';
      const result = inspectCommand(command);

      if (result.blocked) {
        console.error(result.reason);
        process.exit(1);
      }
      process.exit(0);
    } catch {
      process.exit(0);
    }
  });
}

if (require.main === module) {
  main();
}

module.exports = { inspectCommand };
