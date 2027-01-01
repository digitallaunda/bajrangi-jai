# Bajrangi Technical Debt Ledger Protocol (उधार खाता)

> *"कर्ज़ और कोड का शॉर्टकट अगर डायरी में दर्ज न हो, तो वो कंपनी डुबो देता है।"*
> (*Debt and code shortcuts, if not logged in the ledger, sink the company.*)

---

## 1. The Principle of Conscious Deferral

Surgical engineering requires cutting unnecessary bloat today (YAGNI). But **deferral without tracking is negligence**. 
Whenever a shortcut is taken or advanced functionality is deliberately deferred, it must NEVER be left as a vague `// TODO: fix later`.

Every deliberate shortcut MUST carry a **Bajrangi Debt Marker**.

---

## 2. The Debt Marker Syntax

In any codebase managed under Bajrangi, annotate shortcuts using:

```typescript
// bajrangi-debt: <ceiling>, <upgrade-trigger>
```

Or in Python / Bash / SQL:
```python
# bajrangi-debt: <ceiling>, <upgrade-trigger>
```

### Components:
1. **`<ceiling>`**: The exact operational limit of this simplified implementation (e.g., `in-memory map (max 500 items)`, `single-process only`, `sync SQLite blocking`).
2. **`<upgrade-trigger>`**: The observable event or metric that demands upgrading to the full solution (e.g., `upgrade to Redis when worker count > 1`, `upgrade to BullMQ when jobs exceed 100/min`, `add advisory lock when multi-node deployment starts`).

### Examples:

```typescript
// Good Bajrangi Debt Marker:
// bajrangi-debt: In-memory set limited to 10k user IDs, switch to Redis SET when deployed across >1 container
const activeCalls = new Set<string>();

// Bad / Unacceptable:
// TODO: optimize later
// FIXME: temporary hack
```

---

## 3. The Debt Scanner Command

To audit debt in any Bajrangi-governed repository:

```bash
grep -rnE '(#|//) ?bajrangi-debt:' . --exclude-dir={node_modules,.git,dist,build,.next}
```

### Output Format:
```text
<file>:<line> | Ceiling: <limit> | Trigger: <revisit event>
```

Any marker lacking an explicit trigger is flagged as `[NO-TRIGGER: SILENT ROT RISK]`.

---

## 4. Lifecycle & Settlement

1. **Sprint Review**: Review all `bajrangi-debt` markers before major milestones.
2. **Settlement**: When an upgrade trigger is hit, create a formal `Spec → Plan → Review → Code → Review` cycle to upgrade the implementation.
3. **No Phantom Debt**: If a shortcut is no longer needed because the code was pruned, remove the marker.
