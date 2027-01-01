# Rule: Doubt-Driven Testing & Verification

> *"Vishwas karo, par pehle aag mein tapakar parakh lo. Mocks ka bhram mat paalo."*

## 1. Anti-Mock Poisoning (The In-Vivo Principle)

**The Flaw:** Unit tests that mock every external dependency (e.g. Gemini returning perfect JSON `{ "action": "send" }`) prove only that your code works against your own assumptions—not against reality.

**The Invariant:**
- In addition to standard happy-path tests, every test suite must include at least **two dirty failure scenarios**:
  1. **Malformed Payload:** LLM returning unexpected markdown code fences ````json ... ````, truncated JSON strings, or unexpected unicode.
  2. **Latency / Timeout:** External network I/O taking 15 seconds or returning HTTP 429/503.
  3. **Duplicate Webhook Delivery:** At-least-once payment webhooks arriving twice within 50ms.

---

## 2. The 4-Phase Systematic Debugging (Superpowers)

When diagnosing any defect, execute through these 4 strict phases:

```
[ Phase 1: REPRODUCE ] ──► Write a failing test that reproduces the exact symptom.
            │
[ Phase 2: ISOLATE ]   ──► Narrow the blast radius (grep callers, trace stack).
            │
[ Phase 3: ROOT CAUSE] ──► Identify the underlying flaw, not the surface symptom.
            │
[ Phase 4: VERIFY ]    ──► Fix at the root, confirm test goes green, verify sibling callers.
```

**Never guess.** Guesswork creates patchwork fixes that leave sibling callers broken.

---

## 3. The Iron Law of Verification

```
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE.
Skip any step = lying, not verifying.
```

An agent must NEVER output "The task is complete" or "I have fixed the issue" based purely on code edits.

### The Gate Function:
1. **IDENTIFY:** What exact terminal command proves this claim?
2. **RUN:** Execute the fresh, complete command (e.g. `npm test`, `npx tsc --noEmit`).
3. **READ:** Check full output and verify exit code `0`.
4. **ONLY THEN:** State the claim with raw evidence.

### Forbidden Red Flags:
- Using words like *"should work now"*, *"probably fixed"*, *"seems correct"*.
- Expressing premature satisfaction (*"Great!"*, *"Done!"*, *"Fixed!"*) before terminal verification.
- Confusing linter success with compilation/runtime success (Linter clean ≠ Tests pass).
- Reporting agent success without checking `git diff`.

