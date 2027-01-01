#!/usr/bin/env node
/**
 * Bajrangi Chronicler (Post-Commit & Session Bookkeeper)
 *
 * Consolidated chronicler for AI agent workflows:
 * 1. Records every git commit as a SESSION_SEPARATOR block in LOG_BOOK/session_log.md.
 *    INDEX.md is NOT written here: the SessionStart logger rebuilds it from session_log.md.
 * 2. Skips commits that only touch LOG_BOOK/ (no recursion).
 * 3. Checks for documentation drift (alerts if schema/routes changed without Mother_doc.md update).
 *
 * Runs automatically as a Git post-commit hook or via CLI.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ARCHITECTURAL_PATTERNS = [
  /schema\.(prisma|ts|sql)$/i,
  /migrations?\//i,
  /(routes|controllers|api|endpoints)\//i,
  /\.env\.example$/i
];

function getLatestCommit(repoRoot) {
  try {
    const hash = execSync('git rev-parse --short HEAD', { cwd: repoRoot, encoding: 'utf8' }).trim();
    const message = execSync('git log -1 --pretty=%B', { cwd: repoRoot, encoding: 'utf8' }).trim();
    const author = execSync('git log -1 --pretty=%an', { cwd: repoRoot, encoding: 'utf8' }).trim();
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: repoRoot, encoding: 'utf8' }).trim();
    const date = execSync('git log -1 --pretty=%cI', { cwd: repoRoot, encoding: 'utf8' }).trim();
    const filesRaw = execSync('git diff-tree --root --no-commit-id --name-only -r HEAD', { cwd: repoRoot, encoding: 'utf8' }).trim();
    const files = filesRaw ? filesRaw.split('\n').filter(Boolean) : [];
    return { hash, message, author, branch, date, files };
  } catch {
    return null;
  }
}

function isLogBookOnly(files) {
  return files.every(f => /^LOG_BOOK\//.test(f));
}

function checkDocDrift(files) {
  const archChanges = files.filter(f => ARCHITECTURAL_PATTERNS.some(pat => pat.test(f)));
  const hasDocChange = files.some(f => /mother_doc\.md$/i.test(f) || /^docs\//i.test(f));

  if (archChanges.length > 0 && !hasDocChange) {
    return (
      `\n⚠️  [Bajrangi Chronicler] DOCUMENTATION DRIFT ALERT:\n` +
      `Architectural changes were committed without updating Mother_doc.md:\n` +
      archChanges.map(f => `  • ${f}`).join('\n') + '\n' +
      `Remember to update Mother_doc.md to keep the single source of truth current.\n`
    );
  }
  return null;
}

function recordLogEntry(repoRoot, commit) {
  const logDir = path.join(repoRoot, 'LOG_BOOK');
  fs.mkdirSync(logDir, { recursive: true });

  // Frontmatter block: one entry per commit, easy for any indexer script to parse.
  const title = commit.message.split('\n')[0];
  const entry =
    `<!-- SESSION_SEPARATOR -->\n---\n` +
    `session_id: ${commit.hash}\n` +
    `started: ${commit.date}\n` +
    `ended: ${commit.date}\n` +
    `cwd: ${repoRoot}\n` +
    `git_branch: ${commit.branch}\n` +
    `git_commits: ["${commit.hash}"]\n` +
    `tags: ["commit"]\n` +
    `tools_used: {}\n` +
    `user_turns: 0\n` +
    `significance: 2\n` +
    `---\n\n` +
    `# ${title}\n\n` +
    `## What we worked on\n\n${commit.message}\n\n` +
    `## Files modified\n\n` +
    commit.files.slice(0, 10).map(f => `- ${f}`).join('\n') +
    (commit.files.length > 10 ? `\n- ... and ${commit.files.length - 10} more files` : '') +
    `\n\n## Current status\n\n- author: ${commit.author}\n- branch: \`${commit.branch}\`\n\n`;

  fs.appendFileSync(path.join(logDir, 'session_log.md'), entry, 'utf8');
}

function main() {
  const repoRoot = process.cwd();
  const commit = getLatestCommit(repoRoot);
  if (!commit || isLogBookOnly(commit.files)) return;

  // 1. Record in LOG_BOOK
  try {
    recordLogEntry(repoRoot, commit);
    console.log(`[Bajrangi Chronicler] Commit ${commit.hash} logged to LOG_BOOK/session_log.md`);
  } catch (err) {
    console.warn(`[Bajrangi Chronicler] Log write failed: ${err.message}`);
  }

  // 2. Check doc drift
  const driftWarning = checkDocDrift(commit.files);
  if (driftWarning) {
    console.warn(driftWarning);
  }
}

if (require.main === module) {
  main();
}

module.exports = { getLatestCommit, checkDocDrift, isLogBookOnly, recordLogEntry };
