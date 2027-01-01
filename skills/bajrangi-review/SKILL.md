---
name: bajrangi-review
description: >
  Read-only review that hunts ONLY over-engineering and bloat in a diff (default) or the whole
  repo (--repo). One line per finding: what to cut, what replaces it. Use when the user says
  "bajrangi review", "kya delete ho sakta hai", "bloat dhundho", "simplify review",
  "over-engineered hai kya", or invokes /bajrangi-review. Complements correctness review;
  this one never looks for bugs.
---

# Bajrangi Review (छँटाई)

> *"Jo kaat sakte ho, kaato. Diff ka sabse accha result hai chhota ho jaana."*

Padho-mode only. Lists cuts, applies nothing. Scope is complexity and bloat. Correctness bugs,
security holes, and performance go to `/code-review`, never here.

## Scope

- Default: `git diff` of the working tree, or `git diff <base>...HEAD` if a base is named.
- `--repo`: whole tree, findings ranked biggest cut first.

## Tags (one per finding)

| Tag | Meaning | Replacement |
| :--- | :--- | :--- |
| `delete:` | dead code, unused flexibility, speculative feature | nothing |
| `stdlib:` | hand-rolled thing Node / browser / Postgres already ships | name the built-in |
| `native:` | dependency or code doing what the platform already does | name the feature |
| `yagni:` | abstraction with one implementation, config nobody sets, layer with one caller | inline it |
| `shrink:` | same logic, fewer lines | show the shorter form |
| `split:` | source file over 400 lines (Kavach ceiling) | name the sub-module to extract |
| `debt:` | `bajrangi-debt:` marker with no upgrade trigger, or a bare `TODO`/`FIXME` shortcut | add ceiling + trigger, or settle it |

`split:` and `debt:` are Bajrangi-specific. The first five are the standard over-engineering vocabulary.

## Hunt list

Wrappers that only delegate, factories with one product, interfaces with one implementation,
files exporting one thing, dead flags and env vars nobody reads, retry around idempotent local
calls, try/catch that swallows at debug level, hand-rolled validators where a DB constraint or
zod schema exists, a new npm dep for what five lines do, files past 380 lines still growing.

## Output format

One line per finding, no prose around it:

```
<file>:L<start>-L<end>: <tag> <what to cut>. <replacement>.
```

Examples:

```
src/lib/team.ts:L410-L452: yagni: InviteStrategy interface with one implementation. Inline into sendInvite.
src/lib/dates.ts:L12-L38: stdlib: 27-line date formatter. Intl.DateTimeFormat already ships, use it.
src/runtime/order-runtime.ts:L1-L2150: split: 2150 lines, ceiling 400. Extract retry, lock, and notify services first.
src/workers/sync.ts:L88: debt: bajrangi-debt marker has ceiling but no trigger. Add "upgrade when workers > 1".
```

End with exactly one of:

```
net: -<N> lines, -<M> deps possible.
Lean already. Ship.
```

## Never flag

Trust-boundary validation, error handling that prevents data loss, security checks, data
masking, RLS filters, billing guards, the one runnable check behind non-trivial logic, or
anything the user explicitly asked for. Lazy means less code, not a flimsier system.

## Boundaries

- Read-only. Never edit, never commit. If the user wants cuts applied, they say **karo** and
  each cut goes through the normal Bajrangi TDD path.
- One-shot report per invocation.
- Exit with "normal mode" to return to standard review.
