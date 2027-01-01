#!/usr/bin/env node
/**
 * Bajrangi Post-Commit Event Logger
 *
 * Solves the "10-day session" problem: Instead of waiting for a session to close,
 * this hook listens for successful git commits (via Claude Code PostToolUse or native git hook)
 * and atomically records the milestone into LOG_BOOK/session_log.md and LOG_BOOK/INDEX.md.
 *
 * Triggers:
 *   1. Claude Code PostToolUse (when tool=Bash and command matches `git commit` with exitCode=0)
 *   2. Native git `.git/hooks/post-commit`
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function execGit(cmd, cwd) {
  try {
    return execSync(`git ${cmd}`, { cwd, encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] }).trim();
  } catch (_) {
    return null;
  }
}

function findProjectRoot() {
  let dir = process.cwd();
  while (dir !== path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, '.git'))) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  return process.cwd();
}

function recordCommit() {
  const root = findProjectRoot();
  const logBookDir = path.join(root, 'LOG_BOOK');
  const sessionLogPath = path.join(logBookDir, 'session_log.md');
  const indexPath = path.join(logBookDir, 'INDEX.md');

  // If LOG_BOOK does not exist in the project, do not pollute
  if (!fs.existsSync(logBookDir)) {
    return;
  }

  const shortHash = execGit('log -1 --format="%h"', root);
  const fullHash = execGit('log -1 --format="%H"', root);
  const commitMsg = execGit('log -1 --format="%s"', root);
  const commitDate = execGit('log -1 --format="%aI"', root) || new Date().toISOString();
  const branch = execGit('rev-parse --abbrev-ref HEAD', root) || 'main';
  const changedFilesRaw = execGit('diff-tree --no-commit-id --name-only -r HEAD', root);

  if (!shortHash || !commitMsg) return;

  const files = changedFilesRaw ? changedFilesRaw.split('\n').filter(Boolean) : [];

  // Don't log if the commit ONLY touched LOG_BOOK itself (prevents infinite recursive logging)
  const nonLogFiles = files.filter(f => !f.startsWith('LOG_BOOK/'));
  if (nonLogFiles.length === 0 && files.length > 0) {
    return;
  }

  // Derive tags from commit message convention
  const tags = ['code-change'];
  if (/^feat/i.test(commitMsg)) tags.push('feature');
  if (/^fix/i.test(commitMsg)) tags.push('bug-fix');
  if (/^refactor/i.test(commitMsg)) tags.push('refactor');
  if (/^test/i.test(commitMsg)) tags.push('testing');
  if (/^docs/i.test(commitMsg)) tags.push('documentation');

  const entry = `
<!-- COMMIT_MILESTONE -->
---
event: git_commit
hash: "${shortHash}"
full_hash: "${fullHash}"
timestamp: ${commitDate}
branch: ${branch}
tags: ${JSON.stringify(tags)}
files_count: ${files.length}
---

### 📦 Commit [${shortHash}]: ${commitMsg}

**Files Modified:**
${files.map(f => `- \`${f}\``).join('\n')}

`;

  // 1. Append to session_log.md
  try {
    fs.appendFileSync(sessionLogPath, entry, 'utf8');
  } catch (err) {
    console.warn('[Bajrangi Logger] Could not append to session_log.md:', err.message);
  }

  // 2. Update INDEX.md
  if (fs.existsSync(indexPath)) {
    try {
      const indexContent = fs.readFileSync(indexPath, 'utf8');
      const indexLine = `- ${commitDate} | ${shortHash} | [${tags.join(', ')}] | ${commitMsg}\n`;

      if (indexContent.includes('## Chronological (oldest → newest)')) {
        const updated = indexContent.replace(
          '## Chronological (oldest → newest)\n',
          `## Chronological (oldest → newest)\n${indexLine}`
        );
        fs.writeFileSync(indexPath, updated, 'utf8');
      }
    } catch (_) {}
  }

  console.log(`\n📌 [Bajrangi Event Logger] Milestone recorded: [${shortHash}] "${commitMsg}" → LOG_BOOK/`);
}

// Support being invoked from Claude Code PostToolUse (stdin) or native git hook
let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { raw += chunk; });
process.stdin.on('end', () => {
  if (raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      const cmd = parsed.command || parsed.tool_input?.command || '';
      // Only fire if the executed command was a git commit and succeeded
      if (!/\bgit\s+commit\b/.test(cmd) || parsed.exitCode !== 0) {
        process.exit(0);
      }
    } catch (_) {}
  }
  recordCommit();
});

// If run directly with no piped stdin
if (process.stdin.isTTY) {
  recordCommit();
}
