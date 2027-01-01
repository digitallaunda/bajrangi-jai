# Rule: The Bajrangi Directory Canon & Hygiene (सटीक स्थान)

> *"जब घर का हर सामान अपने स्थान पर होता है, तभी घर व्यवस्थित रहता है। कोड का कूड़ा-कचरा किसी भी कोने में मत फेंको।"*
> (*A home is orderly only when every item rests in its designated place. Never toss code debris into random corners.*)

---

## 1. The Directory Entropy Problem

In vibe-coding workflows, LLMs naturally cause **folder sprawl**:
1. Dumping arbitrary files in repo root (`temp.js`, `test.ts`, `data.json`).
2. Creating redundant "junk drawer" folders (`src/helpers/`, `src/common/`, `src/utils2/`, `src/misc/`).
3. Inconsistent casing (`UserAuth.ts` next to `user-profile.ts`).
4. Splitting tests into random unfindable directories instead of co-location.

Bajrangi enforces a **Canonical Directory Layout** and active sentinel checks.

---

## 2. Canonical Directory Hierarchy

Every project governed by Bajrangi must map its files into these standard architectural zones:

```text
<project-root>/
├── docs/                      # Formal specs, design documents, and plans
│   ├── specs/                 # Feature specifications (WHAT & WHY)
│   └── plans/                 # Architectural implementation plans
├── LOG_BOOK/                  # Chronological engineering audit trail
│   ├── INDEX.md               # Quick lookup index of all sessions
│   └── session_log.md         # Event-driven commit logs
├── Mother_doc.md              # Single source of truth (Architecture, DB, APIs)
├── .claude/                   # Agent memory vault
│   └── memory/                # Persistent topic cards
├── src/                       # Production application code
│   ├── api/ or routes/        # Transport layer (HTTP handlers, validation schemas)
│   ├── core/ or services/     # Pure domain & business logic (Zero I/O frameworks)
│   ├── db/                    # Drizzle/Prisma schemas, migrations, repositories
│   ├── integrations/          # External third-party SDKs (Payments, LLMs)
│   └── lib/                   # Shared pure utilities (ONLY if used across >= 2 domains)
└── tests/                     # Integration, contract, and dirty failure tests
    ├── integration/           # Multi-component flows
    └── dirty/                 # Malformed payloads, timeouts, duplicate webhooks
```

---

## 3. The 4 Golden Hygiene Rules

### Rule 1: Zero Junk-Drawer Directories
- ❌ **BANNED FOLDERS:** `misc/`, `temp/`, `scratch/`, `helpers/`, `common/`, `junk/`, `draft/`.
- If a function is domain-specific (e.g. `formatOrderTotal`), put it in `src/core/orders/total.ts`.
- Only put code in `src/lib/` if it is truly generic (e.g. `currency-formatter.ts`) and imported by at least 2 distinct domain modules.

### Rule 2: Strict File Naming (`kebab-case`)
- All source files, test files, and directories must follow strict **`kebab-case`**:
  - ✅ `order-scoring-service.ts`, `auth-middleware.ts`, `verify-otp.test.ts`
  - ❌ `OrderScoringService.ts`, `auth_middleware.ts`, `testOTP.js`
- Reason: Avoids cross-platform filesystem case-sensitivity bugs between macOS (case-insensitive) and Linux CI/Docker (case-sensitive).

### Rule 3: Single-Responsibility Co-location
- Small component tests can be co-located (`button.tsx` → `button.test.tsx`).
- Integration tests and dirty failure mode tests belong in `tests/`.

### Rule 4: No Root Stray Files
- Only root-level configuration files (`package.json`, `tsconfig.json`, `.gitignore`, `Mother_doc.md`, `README.md`) are permitted at repo root.
- Any scratch script must live in `scripts/` or `scratch/` (and added to `.gitignore`).
