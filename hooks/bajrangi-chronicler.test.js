'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { isLogBookOnly, recordLogEntry } = require('./bajrangi-chronicler');

const commit = {
  hash: 'abc1234',
  message: 'feat: add thing\n\nbody line',
  author: 'Tester',
  branch: 'main',
  date: '2026-09-23T21:00:00+05:30',
  files: ['src/lib/team.ts', 'LOG_BOOK/session_log.md'],
};

test('commit touching only LOG_BOOK is skipped (no recursion)', () => {
  assert.equal(isLogBookOnly(['LOG_BOOK/session_log.md', 'LOG_BOOK/INDEX.md']), true);
});

test('commit touching source is not skipped', () => {
  assert.equal(isLogBookOnly(['LOG_BOOK/session_log.md', 'src/lib/team.ts']), false);
});

test('entry is a SESSION_SEPARATOR block the indexer can parse', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'chron-'));
  recordLogEntry(root, commit);
  const log = fs.readFileSync(path.join(root, 'LOG_BOOK', 'session_log.md'), 'utf8');
  assert.match(log, /^<!-- SESSION_SEPARATOR -->\n---\n/m);
  assert.match(log, /^session_id: abc1234$/m);
  assert.match(log, /^started: 2026-09-23T21:00:00\+05:30$/m);
  assert.match(log, /^git_branch: main$/m);
  assert.match(log, /^git_commits: \["abc1234"\]$/m);
  assert.match(log, /^tags: \["commit"\]$/m);
  assert.match(log, /^significance: 2$/m);
  assert.match(log, /^# feat: add thing$/m);
  assert.match(log, /src\/lib\/team\.ts/);
});

test('chronicler never writes INDEX.md (session logger owns it)', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'chron-'));
  recordLogEntry(root, commit);
  assert.equal(fs.existsSync(path.join(root, 'LOG_BOOK', 'INDEX.md')), false);
});
