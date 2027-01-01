'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { checkGitSecurity } = require('./bajrangi-shield');

test('grep -n on a .git path is not a bypass', () => {
  assert.equal(checkGitSecurity('grep -n chronicler .git/hooks/post-commit'), null);
});

test('sed -n with git in the same command is not a bypass', () => {
  assert.equal(checkGitSecurity('git log --oneline -5 | sed -n 1,3p'), null);
});

test('echo -n piped into git is not a bypass', () => {
  assert.equal(checkGitSecurity('echo -n "x" | git hash-object --stdin'), null);
});

test('git commit -n is a bypass', () => {
  assert.match(checkGitSecurity('git commit -n -m "x"'), /bypass/);
});

test('git commit --no-verify is a bypass', () => {
  assert.match(checkGitSecurity('git commit --no-verify -m "x"'), /bypass/);
});

test('git push --no-verify after && is a bypass', () => {
  assert.match(checkGitSecurity('pnpm test && git push --no-verify'), /bypass/);
});

test('core.hooksPath override is a bypass', () => {
  assert.match(checkGitSecurity('git -c core.hooksPath=/dev/null commit -m x'), /bypass/);
});

test('git add .env is still a secret block', () => {
  assert.match(checkGitSecurity('git add .env'), /credentials/);
});

test('git add .env.example is allowed', () => {
  assert.equal(checkGitSecurity('git add .env.example'), null);
});
