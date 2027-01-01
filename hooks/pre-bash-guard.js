#!/usr/bin/env node
/**
 * Bajrangi Pre-Bash Guard Sentinel
 *
 * Prevents AI agents from bypassing git hooks (--no-verify, -c core.hooksPath=)
 * and warns against committing secrets (.env files, private keys).
 *
 * Exit codes:
 *   0 = allowed
 *   2 = blocked by guard
 */

'use strict';

const MAX_STDIN = 1024 * 1024;
let raw = '';

process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  if (raw.length < MAX_STDIN) {
    raw += chunk.substring(0, MAX_STDIN - raw.length);
  }
});

process.stdin.on('end', () => {
  let command = raw.trim();

  // If stdin was JSON wrapped (Claude Code hook format)
  if (command.startsWith('{') && command.endsWith('}')) {
    try {
      const parsed = JSON.parse(command);
      command = parsed.command || parsed.tool_input?.command || command;
    } catch (_) {}
  }

  // 1. Block --no-verify or bypass flags on git
  const isGit = /\bgit\b/.test(command);
  if (isGit) {
    const hasNoVerify = /(--no-verify|-n\b)/.test(command);
    const hasHookPathOverride = /core\.hookspath=/i.test(command);

    if (hasNoVerify || hasHookPathOverride) {
      console.error('\n🚨 [Bajrangi Kavach] BLOCKED: Git hook bypass detected (--no-verify / core.hooksPath).');
      console.error('Nishchay: Fix the failing tests or linter. Never bypass git verification.\n');
      process.exit(2);
    }

    // 2. Block committing secret files
    const hasSecretCommit = /git\s+(add|commit)\s+.*(\.env|\.pem|\.key|id_rsa)/i.test(command);
    if (hasSecretCommit && !/(\.env\.example|\.env\.sample)/i.test(command)) {
      console.error('\n🚨 [Bajrangi Kavach] BLOCKED: Sensitive file commit detected (.env / private keys).');
      console.error('Nishchay: Secrets must stay local. Remove from staging.\n');
      process.exit(2);
    }
  }

  process.exit(0);
});
