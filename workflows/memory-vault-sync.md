# Workflow: Memory Vault & Topic Card Sync

> *"Galti ek baar ho toh seekh hai, do baar ho toh pramad. Smriti hi sabse bada kavach hai."*

## 1. Intent
Ensure lessons learned, incidents, owner rulings, and domain decisions are recorded permanently in human-readable Markdown cards, indexed via `MEMORY.md`. This prevents the AI agent from repeating past mistakes or asking previously resolved questions across sessions.

---

## 2. Directory Layout

Memory lives in either of these locations:
- Global/Project Claude Path: `.claude/projects/<slug>/memory/`
- Root Project Path: `docs/memory/` or `memory/`

```text
memory/
├── MEMORY.md                          # Master index of topic cards with status & ratings
├── llm-resilience-spec.md            # Specific incident analysis & architectural ruling
├── checkout-and-refund-rules.md   # Domain rules & verification findings
└── production-deployment.md          # Infrastructure history & live configuration
```

---

## 3. Topic Card Schema

Every topic card must begin with a frontmatter header and structured headings:

```markdown
# Topic Name: Context & Ruling

**Date:** YYYY-MM-DD · **Status:** Live-Verified / Deprecated / In-Progress · **Priority:** ⭐⭐⭐

## 1. The Problem / Incident
What occurred, what failed, or what decision needed resolution.

## 2. The Architectural Ruling
The definitive rule, code path, and invariants agreed upon.

## 3. What Was Deployed / Verified
Specific commit hashes, test results, or live verification data.

## 4. Next Actions & Open Flags
Any follow-ups left open.
```

---

## 4. Index Synchronization (`MEMORY.md`)

Each topic card is registered in `MEMORY.md` with a single-line summary:

```markdown
# Memory Index

- [Topic Title](topic-slug.md) — ⭐⭐ YYYY-MM-DD status summary, key invariants, and related commits.
```

---

## 5. Execution Trigger
- When an incident occurs (e.g., quota exhaustion, connection spike), document it immediately.
- When an owner ruling is made (e.g., *"every agent model must be opus"*), write a memory card.
- When starting a task, search `MEMORY.md` first to respect past rulings.
