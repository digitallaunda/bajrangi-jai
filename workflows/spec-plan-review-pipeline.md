# Workflow: The Spec → Plan → Review → Code → Review Pipeline

> *"Jab kaam bada ho, toh bina naksha banaye imarat mat khadi karo. Pehle taulo, fir bolo, fir racho."*

## 1. Intent
For non-trivial architectural changes, features, or schema migrations, do not write implementation code directly. Enforce the 5-stage rigorous engineering pipeline:
```
[ SPEC ] ──► [ PLAN ] ──► [ PLAN REVIEW ] ──► [ CODE (TDD) ] ──► [ ADVERSARIAL CODE REVIEW ]
```

---

## 2. The Triage Gate: "Kya Ye Spec-Layak Hai?"

Before writing any document or code, classify the request into Tier 1 or Tier 2:

| Criteria | Tier 1: Surgical Fast-Track | Tier 2: Spec-Layak (Mandatory Pipeline) |
| :--- | :--- | :--- |
| **Scope** | Bug fix with known cause, single-line tweak, CSS/copy fix, single endpoint filter. | New feature, database schema change, multi-file refactor, state machine change, billing logic. |
| **Risk** | Zero cross-module blast radius. | Potential to break other tenants, drop webhooks, or alter data integrity. |
| **Process** | **Surgical Direct:** Reproduce test → Surgical code → Verify → High-signal report. | **Full Pipeline:** Spec → Plan → Review → Code → Review. |

---

## 3. The 5 Pipeline Stages

### Stage 1: The SPEC (`docs/specs/YYYY-MM-DD-<slug>-design.md`)
Defines **WHAT** and **WHY**, never premature implementation details:
1. **Context & Problem:** What pain point or requirement is being solved.
2. **Non-Negotiables & Constraints:** Explicit boundaries (e.g. DPDP compliance, RLS, no connection starvation).
3. **Domain Models & State Transitions:** State machines, input/output contracts.
4. **Threat Boundary & Edge Cases:** Malformed inputs, latency, duplicate events.
5. **Architectural Decisions (ADR pointers):** Rationale for why option A was chosen over option B.

#### 🔍 Gate 1.5: The Ambiguity Clarification Scan
Before writing the plan, run an ambiguity scan across 5 dimensions:
- **Scope & Persona:** What is explicitly out of scope?
- **Data Model:** Are lifecycle states and uniqueness rules complete?
- **Interaction & Failure:** What happens on timeout, rate limit, or duplicate event?
- **Resource Constraints:** DB connection ceilings, payload size limits.
- **External Dependencies:** Behavior if third-party APIs fail.
If any dimension is ambiguous, resolve it with targeted questions *before* planning.

### Stage 2: The PLAN (`docs/plans/YYYY-MM-DD-<slug>.md`)
Breaks the Spec down into discrete, ordered, verifiable task briefs:
- **Format:** `[ID] [P?] [Story] Description`
  - `[P]` = Parallelizable (touches isolated files, zero dependencies).
  - `[Story]` = MVP User Story grouping (P1 MVP first, then P2, P3).
- Every task specifies its exact file paths and terminal verification command.

### Stage 3: The Plan Review (Adversarial)
- An adversarial review of the plan *before* any code is written.
- Check: Does this create circular dependencies? Does it touch a file >380 lines without refactoring first? Does it hold DB connections over I/O? Is any task missing a test?

### Stage 4: Code & TDD Execution
- Implement task by task (User Story by User Story).
- Enforce RED → GREEN TDD for each story with an independent test.
- Enforce the 400-line ceiling and surgical pruning rules.

#### 🎯 Gate 4.5: The Convergence Gate
Before moving to final review, compare the live codebase directly against the Acceptance Criteria in `spec.md`:
- Assess unmet or partially satisfied requirements.
- **Append-Only Rule:** If any requirement is unfulfilled, append a new `## Convergence Phase` to the task list and implement it.
- Never declare completion until the system is **100% Converged**.

### Stage 5: Whole-Branch Adversarial Review
- Final review against the completed `git diff`.
- Check for secrets, regressions, orphan imports, and systems resilience.
- Verify full test suite passes.
- Append to `LOG_BOOK/session_log.md` and update `LOG_BOOK/INDEX.md`.

