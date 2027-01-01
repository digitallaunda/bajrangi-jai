# Bajrangi Context Engineering & Long-Session Protocol

> *"स्मृति जब असीमित हो जाती है, तो मति भ्रमित हो जाती है। वही रखो जो कर्म के लिए आवश्यक हो।"*
> (*When memory overflows unchecked, clarity is lost. Retain only what is required for execution.*)

---

## 1. The 10–12 Day Session Reality

In long-running sessions spanning multiple days or weeks:
1. Context degradation occurs: LLMs lose track of early decisions and hallucinate non-existent files.
2. Token cliffs occur: Agent context windows fill up with stale terminal logs, raw stack traces, and discarded code drafts.
3. Uncommitted drift: Uncommitted edits get lost if an IDE crashes or restarts.

Bajrangi solves this using **5-Layer Context Tiering** and **Restartable Session Boundaries**.

---

## 2. The 5-Layer Context Hierarchy

Always structure context from most persistent to most transient:

```text
┌─────────────────────────────────────────────────────────┐
│ Layer 1: Rules & Mother Doc (Persistent source of truth) │
├─────────────────────────────────────────────────────────┤
│ Layer 2: Feature Spec & Plan (Active feature boundary)   │
├─────────────────────────────────────────────────────────┤
│ Layer 3: Focused Source Files (<2,000 lines active set) │
├─────────────────────────────────────────────────────────┤
│ Layer 4: Immediate Test / Error Output (Current run)    │
├─────────────────────────────────────────────────────────┤
│ Layer 5: Conversation History (Compacted regularly)     │
└─────────────────────────────────────────────────────────┘
```

### Layer Rules:
- **Layer 1 (Permanent)**: `Mother_doc.md`, `CLAUDE.md` / `PROJECT_CLAUDE.md`, and core rules. Always trusted.
- **Layer 2 (Milestone)**: `SPEC.md` / `PLAN.md` for the current milestone only. Load only the active section, never entire backlogs.
- **Layer 3 (Task)**: The specific files being inspected or modified. Never load more than 2,000 lines of code into context at once.
- **Layer 4 (Instant)**: Only the immediate failure message or failing test assertion. Never drag 500 lines of passing logs into the prompt.
- **Layer 5 (Ephemeral)**: Conversation turns. Compress regularly.

---

## 3. Context Budget Management (75% Rule)

**Start pruning at 75% context capacity, NOT 100%.**
Waiting until the context window is full causes abrupt model degradation.

### What to Prune Immediately:
1. **Past failed attempts & dead-end logs**: Compress 8 messages of debugging into 1 sentence:
   > *"Import error resolved: circular dependency in `db.ts` fixed by extracting types to `types/db.ts`."*
2. **Full file dumps**: Once a function is edited, don't re-read the entire 400-line file unless verifying broader impact.
3. **Conversational chit-chat**: Keep decisions, drop deliberation.

### What to Protect:
1. Core constraints & rules.
2. Current failing test or compiler error.
3. Active file diff and working tree state.

---

## 4. Restartable Session Boundaries (Checkpointing)

When ending a work session or before compacting context, execute a **Clean Checkpoint**:

1. **Working Tree**: Run `git status` to verify modified files.
2. **Git Commit**: Commit finished atomic units so `post-commit-logger.js` records progress in `LOG_BOOK/session_log.md`.
3. **Mother Doc Update**: Update `Mother_doc.md` with current feature status and open blockers.
4. **Memory Vault Sync**: Append any newly discovered project patterns into `.claude/memory/` or `MEMORY.md`.
5. **Next Session Cue**: Note the exact next command or task to resume tomorrow.
