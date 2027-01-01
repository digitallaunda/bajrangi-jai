#!/usr/bin/env node
/**
 * Bajrangi File-Size Sentinel
 *
 * Scans modified or staged files and warns if any source file exceeds
 * the 400-line ceiling rule to prevent monolithic God-files.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const MAX_LINES = 400;
const IGNORE_PATTERNS = [/node_modules/, /\/dist\//, /\/build\//, /\.lock$/, /\.json$/, /\.min\./];

function getChangedFiles() {
  try {
    const status = execSync('git status --porcelain', {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore']
    });
    return status
      .split('\n')
      .map(line => {
        const raw = line.trim().slice(3).trim();
        // Handle renamed files "old -> new"
        if (raw.includes(' -> ')) {
          return raw.split(' -> ')[1].trim();
        }
        return raw;
      })
      .filter(f => f && fs.existsSync(f) && fs.statSync(f).isFile());
  } catch (_) {
    return [];
  }
}

function scanFiles() {
  const files = getChangedFiles();
  let violations = [];

  for (const file of files) {
    if (IGNORE_PATTERNS.some(p => p.test(file))) continue;

    try {
      const content = fs.readFileSync(file, 'utf8');
      const lines = content.split('\n').length;

      if (lines > MAX_LINES) {
        violations.push({ file, lines });
      }
    } catch (_) {}
  }

  if (violations.length > 0) {
    console.warn('\n⚠️ [Bajrangi Kavach] WARNING: 400-Line Ceiling Exceeded!');
    for (const v of violations) {
      console.warn(`   • ${v.file} has ${v.lines} lines (Cap is ${MAX_LINES}).`);
    }
    console.warn('Nishchay: Do not let God-files grow. Refactor and extract sub-modules.\n');
  } else {
    console.log('✅ [Bajrangi Kavach] All modified files are under the 400-line ceiling.');
  }
}

scanFiles();
