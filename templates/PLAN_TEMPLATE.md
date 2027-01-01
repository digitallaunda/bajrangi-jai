# [Feature / Subsystem Name] — Implementation Plan

**Spec Reference:** `docs/specs/YYYY-MM-DD-<slug>-design.md` · **Status:** Draft / Ready / Executed

---

## Task Inventory
<!-- Format: [ID] [P?] [Story] Description -->
<!-- [P] = Parallelizable task (different files, zero dependencies) -->

### Phase 1: Foundational (Blocking Prerequisites)
- [ ] **T001** Setup schema and migrations in `packages/db/schema.ts` (Command: `pnpm db:check`)
- [ ] **T002** `[P]` Define domain models & contracts in `packages/core/types.ts` (Command: `vitest run types.test.ts`)

### Phase 2: User Story 1 (Priority: P1 — MVP)
*Goal: Core functionality with independent test.*
- [ ] **T003** `[P]` `[US1]` Write failing test for core flow in `tests/integration/us1.test.ts`
- [ ] **T004** `[US1]` Implement core business logic in `apps/workers/src/...` (Command: `vitest run us1.test.ts`)

### Phase 3: User Story 2 (Priority: P2 — Dirty Input & Edge Cases)
*Goal: System resilience against dirty payloads and timeouts.*
- [ ] **T005** `[P]` `[US2]` Write dirty payload & timeout test in `tests/integration/edge.test.ts`
- [ ] **T006** `[US2]` Implement defensive error handling & backoff in `apps/workers/src/...`

### Phase 4: Convergence (Convergence Gate)
<!-- Appended after initial implementation to close any gap between spec.md and code -->
- [ ] **T007** Audit codebase against all acceptance criteria in `spec.md` (Must reach 100% Converged)

---

## Adversarial Plan Review Checklist
- [ ] Are all tasks atomic with zero circular dependencies?
- [ ] Does any task touch a file > 380 lines without refactoring first?
- [ ] Is there any database pool checkout held across an external HTTP call?
- [ ] Does every task have an explicit terminal verification test?
- [ ] Are parallelizable tasks explicitly tagged with `[P]`?

