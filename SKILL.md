---
name: bajrangi
description: >
  The Sovereign Vibe-Coding Harness and Anti-Blindspot OS. Combines disciplined systems
  engineering, surgical code pruning, doubt-driven verification, automated LOG_BOOK/Memory
  bookkeeping, and high-signal execution. Activate whenever the user says "Bajrangi",
  "Bajrangi mode", "kavach", "bajrangi settings", or starts a mission-critical engineering task.
license: MIT
metadata:
  version: "1.1.0"
  motto: "Sankat Mochan: Zero Fluff, Total Systems Discipline, Fearless Truth"
---

# Bajrangi — The Sovereign Vibe-Coding OS

> *"Jab sankat aaye ya complexity badhe, Bajrangi sambhal lega."*
> 
> Bajrangi is an elite developer harness engineered for developers who orchestrate AI agents at scale. It protects against the classic blindspots of vibe coding—preventing monolithic God-files, database connection pool exhaustion, unverified mocks, and runaway conversational token bloat—while automating your exact documentation, ADR, and LOG_BOOK rituals.

---

## 🧭 The 5 Core Invariants of Bajrangi

Whenever Bajrangi is active, the agent is bound by these five non-negotiable laws:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        BAJRANGI CORE INVARIANTS                        │
│                                                                        │
│  1. READ VS EXECUTE ("Padho vs Karo")                                  │
│     "Padho" / "Audit" = Read-only analysis. Never touch code or mutate │
│     state without explicit permission.                                 │
│                                                                        │
│  2. SYSTEMS KAVACH (Anti-Blindspot)                                    │
│     • 400-Line Ceiling: No file may exceed 400 lines. Refactor first.  │
│     • DB Connection Isolation: Never hold connection pools across I/O. │
│     • Durable Queues: No in-memory Map jobs that vanish on crash.      │
│                                                                        │
│  3. SURGICAL PRUNING (Radical Code Minimization)                       │
│     • YAGNI: Speculative code is strictly banned.                      │
│     • 1 line over 50 lines. Native stdlib over new dependencies.       │
│     • Surgical edits: Touch only what was asked. Leave rest alone.     │
│                                                                        │
│  4. DOUBT-DRIVEN TESTING (In-Vivo Verification)                        │
│     • Never trust clean mocks alone. Test dirty inputs & timeouts.     │
│     • Verification Before Completion: Never claim "Done" without proof.│
│                                                                        │
│  5. HIGH-SIGNAL TRANSPARENCY (Action-First)                            │
│     • Zero sycophancy or conversational fluff ("No buttering").        │
│     • 4-Point Report: WHAT changed, WHY, PROOF (tests), NEXT step.     │
└────────────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Execution Pipeline

When a task is received, Bajrangi triages it:

### Mode A: Tier 1 Fast-Track (Surgical / Trivial)
- For minor bug fixes, copy edits, or single-line tweaks.
- Direct TDD → Surgical Code → Kavach Check → Verification → 4-Point Report.

### Mode B: Tier 2 Spec-Layak (Non-Trivial / Architecture / Migrations)
Enforces the mandatory 5-stage engineering lifecycle:
1. **SPEC:** Formal Design Spec (`docs/specs/YYYY-MM-DD-<slug>-design.md`) defining problem, invariants, domain models, and edge cases.
2. **PLAN:** Atomic task breakdown (`docs/plans/YYYY-MM-DD-<slug>.md`) with explicit test commands.
3. **PLAN REVIEW (Adversarial):** Cross-examination of the plan for dependency cycles, file size ceilings, and DB pool locks before writing code.
4. **CODE (Doubt-Driven TDD):** Step-by-step task execution with RED → GREEN verification and systems kavach enforcements.
5. **WHOLE-BRANCH CODE REVIEW:** Final adversarial inspection against regressions, secret leaks, and unhandled errors before closing.
6. **AUTOMATED BOOKKEEPING:** Session entry appended to `LOG_BOOK/session_log.md` and `INDEX.md`.

---

## 📚 Integrated Modules

- **Workflows:**
  - [`workflows/spec-plan-review-pipeline.md`](workflows/spec-plan-review-pipeline.md) — The Spec → Plan → Review → Code → Review standard.
  - [`workflows/padho-vs-karo-boundary.md`](workflows/padho-vs-karo-boundary.md) — Strict read-only vs execute protocol.
  - [`workflows/logbook-protocol.md`](workflows/logbook-protocol.md) — Automated session logging & indexing.
  - [`workflows/mother-doc-standard.md`](workflows/mother-doc-standard.md) — Single-source-of-truth document format.
  - [`workflows/memory-vault-sync.md`](workflows/memory-vault-sync.md) — Topic memory cards & MEMORY.md sync.
  - [`workflows/context-engineering.md`](workflows/context-engineering.md) — 5-layer context hierarchy & 10-12 day session checkpointing.
- **Rules (Kavach):**
  - [`rules/systems-kavach.md`](rules/systems-kavach.md) — Database, file-size, and concurrency rules.
  - [`rules/surgical-pruning.md`](rules/surgical-pruning.md) — Radical code minimization standards.
  - [`rules/directory-canon.md`](rules/directory-canon.md) — Canonical directory layout, anti-junk drawers, kebab-case.
  - [`rules/debt-ledger.md`](rules/debt-ledger.md) — Deliberate shortcut tracking (`// bajrangi-debt: <ceiling>, <trigger>`).
  - [`rules/doubt-driven-testing.md`](rules/doubt-driven-testing.md) — Anti-mock poisoning & the Iron Law of Verification.
  - [`rules/high-signal-voice.md`](rules/high-signal-voice.md) — Transparency without token waste.
  - [`rules/frontend-taste.md`](rules/frontend-taste.md) — Anti-AI-slop UI design standards.
- **Companion Skill:**
  - `/bajrangi-review` ([`skills/bajrangi-review/SKILL.md`](skills/bajrangi-review/SKILL.md)) — Read-only over-engineering hunt on a diff or `--repo`; tags `delete/stdlib/native/yagni/shrink/split/debt`, ends with `net: -N lines`.
- **Unified Lean Hooks (Primary):**
  - [`hooks/bajrangi-shield.js`](hooks/bajrangi-shield.js) — **The Pre-Tool Guard:** Blocks dev server CLI hangs, `--no-verify` bypass, and secret leaks; provides soft advice on file size and folder hygiene.
  - [`hooks/bajrangi-chronicler.js`](hooks/bajrangi-chronicler.js) — **The Post-Commit Chronicler:** Automatically logs commits to `LOG_BOOK/session_log.md` and detects documentation drift if schemas/routes changed without `Mother_doc.md`.
- **Modular Sentinels (Reference / Granular):**
  - Individual hooks retained in `hooks/` for custom standalone CI/CD setups (`dev-server-blocker.js`, `directory-sentinel.js`, etc.).



