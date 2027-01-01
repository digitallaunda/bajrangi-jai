#!/usr/bin/env node
/**
 * Bajrangi Doc-Sync Sentinel Hook
 *
 * Prevents documentation rot in long-running projects.
 * Checks if architectural changes (database schema, migrations, API routes, or env vars)
 * occurred without a corresponding update to Mother_doc.md or docs/.
 *
 * Can be run via git pre-commit, post-commit, or standalone audit.
 */

'use strict';

const { execSync } = require('child_process');

const ARCHITECTURAL_PATTERNS = [
  /schema\.(prisma|ts|sql)$/i,
  /migrations?\//i,
  /(routes|controllers|api|endpoints)\//i,
  /\.env\.example$/i,
  /docker-compose/i
];

const DOC_PATTERNS = [
  /mother_doc\.md$/i,
  /^docs\//i,
  /^LOG_BOOK\//i
];

function getStagedOrRecentFiles(repoRoot) {
  try {
    // Check staged files first
    const staged = execSync('git diff --cached --name-only', { cwd: repoRoot, encoding: 'utf8' }).trim();
    if (staged) {
      return staged.split('\n').filter(Boolean);
    }
    // Fallback: check files in HEAD commit
    const head = execSync('git show --name-only --oneline -s HEAD', { cwd: repoRoot, encoding: 'utf8' }).trim();
    const lines = head.split('\n').slice(1); // skip commit summary line
    return lines.filter(Boolean);
  } catch {
    return [];
  }
}

function checkDocSync(files) {
  if (!files || files.length === 0) return { inSync: true };

  const archChanges = files.filter(f => ARCHITECTURAL_PATTERNS.some(pat => pat.test(f)));
  const docChanges = files.filter(f => DOC_PATTERNS.some(pat => pat.test(f)));

  if (archChanges.length > 0 && docChanges.length === 0) {
    return {
      inSync: false,
      archChanges,
      warning:
        `\n⚠️  [Bajrangi Doc Sentinel] DOCUMENTATION DRIFT DETECTED!\n` +
        `Architectural changes were detected, but neither Mother_doc.md nor docs/ was updated:\n` +
        archChanges.map(f => `  • ${f}`).join('\n') + '\n\n' +
        `Rule: Whenever database schemas, API routes, or environment contracts evolve,\n` +
        `Mother_doc.md must be updated in lockstep to keep the source of truth intact.\n`
    };
  }

  return { inSync: true };
}

function main() {
  const repoRoot = process.cwd();
  const files = getStagedOrRecentFiles(repoRoot);
  const result = checkDocSync(files);

  if (!result.inSync) {
    console.warn(result.warning);
    // Non-blocking warning by default so flow isn't stopped, but alerts loudly
    // Pass --strict flag if you want to block the commit
    if (process.argv.includes('--strict')) {
      process.exit(1);
    }
  }
  process.exit(0);
}

if (require.main === module) {
  main();
}

module.exports = { checkDocSync };
