#!/usr/bin/env node
/**
 * Bajrangi Doc Clutter Guard Hook
 *
 * Prevents AI agents from creating ad-hoc, stray markdown/scratch files
 * in repository root directories (e.g. NOTES.md, TODO.md, SCRATCH.md, TEMP.md).
 *
 * Enforces structured storage:
 * - Session tracking belongs in LOG_BOOK/
 * - Architecture & single source of truth belongs in Mother_doc.md
 * - Specifications belong in docs/specs/
 * - Persistent memory belongs in .claude/memory/
 */

'use strict';

const path = require('path');

const ADHOC_NAMES = /^(NOTES|TODO|SCRATCH|TEMP|DRAFT|BRAINSTORM|SPIKE|DEBUG|WIP)\.(md|txt)$/i;
const ALLOWED_STRUCTURED_DIRS = /(^|\/)(LOG_BOOK|docs|\.claude|bajrangi|specs|tests|benchmarks|templates)\//i;

function inspectDocPath(filePath) {
  if (!filePath || typeof filePath !== 'string') return { blocked: false };

  const normalized = filePath.replace(/\\/g, '/');
  const basename = path.basename(normalized);

  // If inside an allowed structured directory, permit it
  if (ALLOWED_STRUCTURED_DIRS.test(normalized)) {
    return { blocked: false };
  }

  // If in root or arbitrary directory and matches ad-hoc pattern, warn/block
  if (ADHOC_NAMES.test(basename)) {
    return {
      blocked: true,
      reason: `[Bajrangi Guard] CLUTTER BLOCKED: Stray doc file "${basename}" detected outside structured directories!\n` +
              `Do not clutter repo root with temporary scratch files.\n` +
              `Direct your notes to:\n` +
              `- Session logs: LOG_BOOK/session_log.md\n` +
              `- Architecture decisions: Mother_doc.md\n` +
              `- Specifications: docs/specs/\n` +
              `- Contextual memory: .claude/memory/`
    };
  }

  return { blocked: false };
}

function main() {
  if (process.argv.length > 2) {
    const filePath = process.argv[2];
    const result = inspectDocPath(filePath);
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
      const filePath = data.tool_input?.file_path || data.filePath || '';
      const result = inspectDocPath(filePath);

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

module.exports = { inspectDocPath };
