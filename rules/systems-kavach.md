# Rule: Systems Kavach (Anti-Blindspot Architecture)

> *"Neenv kamzor ho toh mehal gir jata hai. System ko aise baandho ki tufaan bhi na hila sake."*

## 1. The 400-Line Ceiling (Anti-God-File Invariant)

**Rule:** No source file may exceed **400 lines of code**.

- **Detection:** Before adding code to an existing file, inspect line count (`wc -l <file>`).
- **If File >= 380 Lines:** STOP immediately. Do NOT append new functions or handlers.
- **Action Required:**
  1. Extract helper functions, domain types, or database queries into a sub-module (e.g. `src/runtime/retry-service.ts`, `src/runtime/lock-service.ts`).
  2. Keep the entry point clean, importing the separated components.
  3. Never create monolithic 4,000+ line God-files.

---

## 2. Database Connection Isolation (Anti-Starvation Invariant)

**Rule:** NEVER hold a database connection checkout from a pool across external network I/O or LLM API calls.

- **The Danger:** If an LLM call takes 3 to 10 seconds, holding `conn = await pool.connect()` locks that connection for the entire duration. A burst of 15 simultaneous events will starve the entire connection pool, causing 504 gateway timeouts and process crashes.
- **The Protocol:**
  1. **Short DB Transactions Only:** Check out a connection, read/write quickly, release immediately back to the pool.
  2. **Distributed Locks:** For cross-worker same-entity locks, use Redis Redlock or a dedicated, isolated lock mechanism with bounded TTL—NEVER hold an `appPool` client during `await decide()` or `await fetch()`.
  3. **Pool Budgeting:** Always calculate total connections: `(workers_instances + web_instances) * pool_max + queues`. Ensure this budget is comfortably under the Postgres `max_connections` ceiling.

---

## 3. Durable Queues (No In-Memory Ephemeral Job Chains)

**Rule:** State transitions and background jobs must be backed by a durable store, never pure in-memory `Map<string, Promise>` chains.

- **The Danger:** An in-memory queue vanishes when the worker restarts, deploys, or experiences an Out-Of-Memory (OOM) kill. The customer's message is dropped and never answered.
- **The Protocol:**
  1. Persist jobs to PostgreSQL (`pg-boss` or custom event table with `FOR UPDATE SKIP LOCKED`) or Redis (`BullMQ`).
  2. The worker picks up the job, executes, and marks completed.
  3. Crashes or restarts re-deliver uncompleted jobs.

---

## 4. Foreign-Key Integrity (No Silently Orphaned Tables)

**Rule:** When integrating external libraries (e.g. Better Auth, Clerk, NextAuth) with domain schemas:

- If ID types mismatch (`text` vs `uuid`), do NOT simply skip foreign keys with a comment.
- Either normalize the ID type in migration (e.g. store external ID as `text` across domain tables) or create an explicit mapping table with foreign keys enforced.
- Cascades and deletes must be deterministic.
