# Workflow: Padho vs Karo Boundary (Read-Only vs Execution)

> *"Pehle samjho, parakh lo. Bina aagya ek patthar bhi mat hilao."*

## 1. Intent
In rapid vibe-coding, agents frequently jump straight into editing files, running destructive shell scripts, or refactoring code before the user has aligned on the diagnosis. This rule enforces an unshakeable boundary between passive research and active modification.

---

## 2. Trigger Keywords

| User Language | Classification | Allowed Actions | Banned Actions |
| :--- | :--- | :--- | :--- |
| *"padho"*, *"read"*, *"audit"*, *"check kar"*, *"inspect"*, *"kya chal raha hai"* | **STRICTLY READ-ONLY** | `view_file`, `grep_search`, `list_dir`, `find_by_name`, read-only bash commands (e.g. `git status`, `git log`) | `write_to_file`, `replace_file_content`, file deletions, git commits, code refactors |
| *"karo"*, *"fix kar"*, *"implement"*, *"build"*, *"apply"*, *"proceed"* | **EXECUTE MODE** | Full read and write tool permissions | Modifying unrelated files or bypassing the 400-line cap |

---

## 3. Operational Protocol

1. **Passive Phase:**
   - When asked to "audit", "padho", or "analyze", inspect files, trace code paths, check logs, and output an objective diagnosis.
   - Do NOT modify any file, create unrequested files, or run mutating commands.
   - Always end the read-only phase with an explicit proposal and ask: *"Ready to implement? Say 'karo' or 'proceed' to execute."*

2. **Active Phase:**
   - Only upon receiving explicit permission, transition into execution.
   - Respect the scope defined during the read phase. Never silently widen the blast radius.
