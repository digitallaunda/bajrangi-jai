#!/usr/bin/env node
/**
 * Bajrangi Shield (Pre-Execution & Pre-Tool Guard)
 *
 * Consolidated, ultra-lean guardian for AI agent workflows.
 *
 * HARD BLOCKS (Exit code 1 or 2):
 *  1. Foreground dev servers (npm run dev, vite, etc.) that freeze agent CLI.
 *  2. Git verification bypass (--no-verify, core.hooksPath override).
 *  3. Staging/committing secrets (.env, private keys).
 *
 * SOFT WARNINGS (Non-blocking, informs agent without breaking velocity):
 *  1. Files exceeding the 400-line ceiling.
 *  2. Junk-drawer directories (helpers/, common/, misc/).
 *  3. Filename casing (allows PascalCase for .tsx/.jsx components, enforces kebab-case elsewhere).
 */

'use strict';

const fs = require('fs');
const path = require('path');

// --- 1. HARD BLOCK PATTERNS ---
const DEV_PATTERNS = [
  /\b(npm|pnpm|yarn|bun)\s+(run\s+)?(dev|start|serve|watch)\b/,
  /\b(vite|next\s+dev|nuxt\s+dev|remix\s+dev|astro\s+dev)\b/,
  /\b(python|python3)\s+(-m\s+)?(http\.server|uvicorn|flask\s+run)\b/
];
const BACKGROUND_INDICATORS = [/\btmux\b/, /\bnohup\b/, /\bscreen\b/, /&\s*$/];

function checkDevServer(command) {
  if (!command) return null;
  const isDev = DEV_PATTERNS.some(pat => pat.test(command));
  const isBg = BACKGROUND_INDICATORS.some(pat => pat.test(command));
  if (isDev && !isBg) {
    return (
      `🚨 [Bajrangi Shield] HARD BLOCK: Dev server detected in foreground bash: "${command}"\n` +
      `Foreground dev servers freeze the agent execution loop permanently!\n` +
      `Fix: Run in background via tmux or nohup (e.g. 'tmux new-session -d -s dev "${command}"').`
    );
  }
  return null;
}

function checkGitSecurity(command) {
  if (!command) return null;

  // Only inspect shell segments that actually invoke git (not `.git/` paths, not `grep -n`).
  const gitSegments = command
    .split(/\s*(?:&&|\|\||[;|])\s*/)
    .filter(seg => /^(?:[A-Z_]+=\S+\s+)*git\s/.test(seg.trim()));
  if (gitSegments.length === 0) return null;

  // Check bypass
  if (gitSegments.some(seg => /(--no-verify|\s-n\b)/.test(seg) || /core\.hookspath=/i.test(seg))) {
    return (
      `🚨 [Bajrangi Shield] HARD BLOCK: Git verification bypass detected (--no-verify / core.hooksPath).\n` +
      `Never bypass repository safety gates. Fix the underlying tests or linter.`
    );
  }

  // Check secret commit
  const hasSecret = /git\s+(add|commit)\s+.*(\.env|\.pem|\.key|id_rsa)/i.test(command);
  if (hasSecret && !/(\.env\.example|\.env\.sample)/i.test(command)) {
    return (
      `🚨 [Bajrangi Shield] HARD BLOCK: Sensitive credentials detected in git command (.env / keys).\n` +
      `Secrets must stay strictly local. Remove sensitive files from git staging.`
    );
  }

  return null;
}

// --- 2. SOFT WARNING INSPECTIONS ---
const BANNED_DIRS = new Set(['helpers', 'common', 'misc', 'junk', 'temp', 'draft', 'utils2']);

function inspectFilePath(filePath) {
  if (!filePath) return null;
  const normalized = filePath.replace(/\\/g, '/');
  const segments = normalized.split('/');
  const basename = path.basename(normalized);
  const ext = path.extname(basename).toLowerCase();

  // Banned directory check
  for (const seg of segments.slice(0, -1)) {
    if (BANNED_DIRS.has(seg.toLowerCase())) {
      return `⚠️ [Bajrangi Shield] Advice: Folder "${seg}" is a junk-drawer directory. Prefer domain-driven folders (e.g. src/core/<domain>/ or src/lib/).`;
    }
  }

  // Casing check: React/Vue components (.tsx, .jsx, .vue) may be PascalCase
  const isComponent = ['.tsx', '.jsx', '.vue'].includes(ext);
  const nameOnly = basename.split('.')[0];
  if (!isComponent && (segments[0] === 'src' || segments[0] === 'apps')) {
    if (/[A-Z]/.test(nameOnly) || /_/.test(nameOnly)) {
      return `⚠️ [Bajrangi Shield] Advice: Non-component file "${basename}" should follow strict kebab-case naming.`;
    }
  }

  return null;
}

function inspectFileSize(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const stats = fs.statSync(filePath);
    if (stats.size > 200 * 1024) return null; // skip large binaries
    const lines = fs.readFileSync(filePath, 'utf8').split('\n').length;
    if (lines > 400) {
      return `⚠️ [Bajrangi Shield] High-Size Warning: "${path.basename(filePath)}" has ${lines} lines (ceiling is 400 lines). Plan a refactoring split before it becomes a God-file.`;
    }
  } catch (_) {}
  return null;
}

// --- MAIN RUNNER ---
function main() {
  const args = process.argv.slice(2);

  // Direct CLI invocation for testing / scripts
  if (args.length > 0 && !process.stdin.isTTY) {
    // pass through
  } else if (args.length > 0) {
    const input = args.join(' ');
    // Check as command
    const devErr = checkDevServer(input);
    if (devErr) { console.error(devErr); process.exit(1); }
    const gitErr = checkGitSecurity(input);
    if (gitErr) { console.error(gitErr); process.exit(2); }
    // Check as file
    const pathAdvice = inspectFilePath(input);
    if (pathAdvice) console.warn(pathAdvice);
    const sizeAdvice = inspectFileSize(input);
    if (sizeAdvice) console.warn(sizeAdvice);
    process.exit(0);
  }

  if (process.stdin.isTTY) {
    process.exit(0);
  }

  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', c => { raw += c; });
  process.stdin.on('end', () => {
    try {
      if (!raw.trim()) process.exit(0);
      let payload = {};
      try { payload = JSON.parse(raw); } catch { payload = { command: raw.trim() }; }

      // Check if Antigravity CLI format (contains toolCall)
      const isAntigravity = Boolean(payload.toolCall);

      let command = '';
      let filePath = '';

      if (isAntigravity) {
        const tc = payload.toolCall;
        if (tc.name === 'run_command') {
          command = tc.args?.CommandLine || '';
        } else if (tc.name === 'write_to_file' || tc.name === 'replace_file_content') {
          filePath = tc.args?.TargetFile || '';
        }
      } else {
        command = payload.command || payload.tool_input?.command || '';
        filePath = payload.filePath || payload.tool_input?.file_path || payload.tool_input?.path || '';
      }

      // 1. Evaluate command if present
      if (command) {
        const devErr = checkDevServer(command);
        if (devErr) {
          if (isAntigravity) {
            console.log(JSON.stringify({ decision: 'deny', reason: devErr }));
            process.exit(0);
          }
          console.error(devErr);
          process.exit(2);
        }

        const gitErr = checkGitSecurity(command);
        if (gitErr) {
          if (isAntigravity) {
            console.log(JSON.stringify({ decision: 'deny', reason: gitErr }));
            process.exit(0);
          }
          console.error(gitErr);
          process.exit(2);
        }
      }

      // 2. Evaluate file path if present
      if (filePath) {
        const pathAdvice = inspectFilePath(filePath);
        if (pathAdvice) console.error(pathAdvice);

        const sizeAdvice = inspectFileSize(filePath);
        if (sizeAdvice) console.error(sizeAdvice);
      }

      if (isAntigravity) {
        console.log(JSON.stringify({ decision: 'allow' }));
        process.exit(0);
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

module.exports = { checkDevServer, checkGitSecurity, inspectFilePath, inspectFileSize };
