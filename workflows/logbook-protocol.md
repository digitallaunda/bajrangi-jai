# Workflow: Automated LOG_BOOK Protocol

> *"Karm kiya hai toh pramaan bhi rakho. Har safar ka hisaab hona chahiye."*

## 1. Intent
Automate session logging to maintain an unbroken, auditable history of all development activities, tool calls, and decisions across every session.

---

## 2. Directory Structure

Any project managed by Bajrangi maintains this logging layout at the project root:

```text
LOG_BOOK/
├── INDEX.md        # Chronological and tag-based session catalog
└── session_log.md  # Detailed, append-only session journal
```

---

## 3. Session Log Entry Format (`LOG_BOOK/session_log.md`)

Each session concludes with an appended block following this exact schema:

```markdown
<!-- SESSION_SEPARATOR -->
---
session_id: <UUID>
started: <ISO-8601-Timestamp-with-Offset>
ended: <ISO-8601-Timestamp-with-Offset>
cwd: <Absolute-Workspace-Path>
git_branch: <Current-Branch>
git_commits: ["<Commit-Hash-1>", "<Commit-Hash-2>"]
tags: ["<tag-1>", "<tag-2>"]  # e.g., code-change, research, refactor, bug-fix
tools_used: {"Bash": 12, "Write": 3, "Edit": 5, "Read": 8}
user_turns: <Turn-Count>
significance: <1-to-5-Scale>   # 1=Trivial tweak, 3=Standard feature, 5=Major architectural shift
---

# <Concise Session Goal / Title>

## What we worked on
<1-2 sentence executive summary of the session's work>

## Files modified
- /path/to/file1.ts
- /path/to/file2.ts

## Key Decisions & Architectural Changes
- Decision 1: Context and rationale
- Decision 2: Context and rationale
```

---

## 4. Index Entry Format (`LOG_BOOK/INDEX.md`)

Whenever `session_log.md` receives a new session, prepend or append the entry to `INDEX.md`:

```markdown
## Chronological (oldest → newest)
- <Timestamp> | <Short-Session-ID> | [<tags>] | sig=<N> | <Goal/Title>

## By tag
### <tag-name> (<count> session(s))
- <Timestamp> | <Short-Session-ID> — <Goal/Title>
```

---

## 5. Commit-Anchored Real-Time Logging (The 10-Day Session Solution)

**The Problem:** Developers often keep a single AI chat session open for **10 to 12 days**. Waiting for a session to "end" creates massive documentation lag and risks losing unrecorded commit context if a session disconnects or crashes.

**The Solution:** Bajrangi hooks documentation directly to **Git Commit Events** via [`hooks/bajrangi-chronicler.js`](../hooks/bajrangi-chronicler.js) (wired in `.git/hooks/post-commit`):

```
[ Git Commit Executed & Succeeded ]
                 │
                 ▼
  [ Bajrangi Chronicler ]
                 │
  ├── 1. Extracts: short_hash, commit_msg, ISO timestamp, branch, changed_files
  ├── 2. Prevents recursion (skips commits that only touched LOG_BOOK/)
  ├── 3. Appends a SESSION_SEPARATOR block (tags: ["commit"], sig=2) to `LOG_BOOK/session_log.md`
  └── 4. Never writes `INDEX.md` — keep it updated per section 4, or rebuild it from session_log.md with your own script
```

### Result:
- Every `git commit` is immediately documented with exact files and hashes.
- Even if a session runs for 2 weeks, documentation is always 100% up to date.
- Can be triggered natively via `.git/hooks/post-commit` or Claude Code `PostToolUse: Bash`.
