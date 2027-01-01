#!/usr/bin/env node
/**
 * Bajrangi Directory Sentinel Hook & Scanner
 *
 * Prevents folder sprawl and enforces directory hygiene:
 * 1. Blocks junk-drawer folders (misc/, helpers/, common/, temp/).
 * 2. Enforces kebab-case naming for all files in src/ and tests/.
 * 3. Prevents arbitrary non-config files in the repository root.
 *
 * Usage:
 *   - Standalone Audit: node directory-sentinel.js --audit [path]
 *   - Pre-Tool Hook: node directory-sentinel.js [filePath]
 */

'use strict';

const fs = require('fs');
const path = require('path');

const BANNED_DIR_NAMES = new Set([
  'misc', 'helpers', 'common', 'junk', 'temp', 'draft', 'scratch_files', 'util2', 'utils2'
]);

const ALLOWED_ROOT_FILES = new Set([
  'package.json', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lockb',
  'tsconfig.json', 'tsconfig.base.json', '.gitignore', '.env.example', '.env',
  'README.md', 'Mother_doc.md', 'MOTHER_DOC.md', 'LICENSE', 'Dockerfile', 'docker-compose.yml',
  'turbo.json', '.editorconfig', '.eslintignore', '.eslintrc.js', '.eslintrc.json', 'components.json',
  'tailwind.config.ts', 'tailwind.config.js', 'postcss.config.js', 'postcss.config.mjs',
  'vite.config.ts', 'vite.config.js', 'next.config.js', 'next.config.mjs', 'next.config.ts'
]);

function inspectPath(filePath, repoRoot = process.cwd()) {
  const relative = path.relative(repoRoot, filePath).replace(/\\/g, '/');
  const segments = relative.split('/');
  const basename = path.basename(relative);

  // 1. Root stray check
  if (segments.length === 1) {
    // It's in repo root
    if (!ALLOWED_ROOT_FILES.has(basename) && !basename.startsWith('.')) {
      // Allow markdown specs if explicitly named, but warn against random scripts or dumps
      if (/\.(ts|js|py|sh|json|csv|sql)$/i.test(basename)) {
        return {
          valid: false,
          issue: `Root Stray File: "${basename}" should not reside at project root. Move to src/, scripts/, or tests/.`
        };
      }
    }
  }

  // 2. Banned directory check
  for (const seg of segments.slice(0, -1)) {
    if (BANNED_DIR_NAMES.has(seg.toLowerCase())) {
      return {
        valid: false,
        issue: `Junk-Drawer Directory: Folder "${seg}" is banned under Bajrangi. Use a domain-specific folder (e.g. src/core/<domain>/ or src/lib/).`
      };
    }
  }

  // 3. Kebab-case naming check in src/ and tests/
  if ((segments[0] === 'src' || segments[0] === 'tests') && segments.length > 1) {
    const nameWithoutExt = basename.split('.')[0];
    // Check if filename uses CamelCase or PascalCase or snake_case
    const hasCamelOrPascal = /[A-Z]/.test(nameWithoutExt);
    const hasSnake = /_/.test(nameWithoutExt);

    if (hasCamelOrPascal || hasSnake) {
      return {
        valid: false,
        issue: `Naming Violation: "${basename}" must follow strict kebab-case (e.g. "${nameWithoutExt.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase().replace(/_/g, '-')}${path.extname(basename)}").`
      };
    }
  }

  return { valid: true };
}

function runAudit(targetDir) {
  const violations = [];
  const ignoreDirs = new Set(['node_modules', '.git', '.next', 'dist', 'build', '.cache']);

  function scan(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (ignoreDirs.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const seg = entry.name.toLowerCase();
        if (BANNED_DIR_NAMES.has(seg)) {
          violations.push({ path: path.relative(targetDir, full), issue: `Banned directory name "${entry.name}"` });
        }
        scan(full);
      } else {
        const result = inspectPath(full, targetDir);
        if (!result.valid) {
          violations.push({ path: path.relative(targetDir, full), issue: result.issue });
        }
      }
    }
  }

  scan(targetDir);
  return violations;
}

function main() {
  const isAudit = process.argv.includes('--audit');
  if (isAudit) {
    const targetDir = process.argv[3] || process.cwd();
    console.log(`[Bajrangi Directory Sentinel] Scanning ${targetDir} for hygiene violations...`);
    const violations = runAudit(targetDir);
    if (violations.length === 0) {
      console.log(`✅ Clean directory structure! Zero violations found.`);
      process.exit(0);
    } else {
      console.warn(`\n⚠️  Found ${violations.length} directory hygiene violation(s):`);
      for (const v of violations) {
        console.warn(`  • [${v.path}]: ${v.issue}`);
      }
      process.exit(1);
    }
  }

  // Single file check via argument or stdin
  if (process.argv.length > 2 && !process.argv[2].startsWith('--')) {
    const filePath = process.argv[2];
    const result = inspectPath(filePath);
    if (!result.valid) {
      console.error(`🚨 [Bajrangi Sentinel] ${result.issue}`);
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
      if (!raw.trim()) process.exit(0);
      const data = JSON.parse(raw);
      const filePath = data.tool_input?.file_path || data.filePath || '';
      if (filePath) {
        const result = inspectPath(filePath);
        if (!result.valid) {
          console.error(`🚨 [Bajrangi Sentinel] ${result.issue}`);
          process.exit(1);
        }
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

module.exports = { inspectPath, runAudit };
