# Workflow: The Mother Document Standard

> *"Ek satya, ek nishchay. Business, tech, aur marketing ka ek hi dharohar."*

## 1. Intent
Maintain a single source-of-truth document at the root of every project (`Mother_doc.md`). If a team member, new developer, or AI agent reads only one document, they must read this one to understand 100% of the project's vision, architecture, and revenue mechanics.

---

## 2. Standard Structure of `Mother_doc.md`

Every `Mother_doc.md` must contain these 10 distinct sections:

1. **Title & North-Star Motto** — Single sentence describing the mission (e.g., *"Order In, Parcel Out"*).
2. **The 30-Second Elevator Pitch** — What does the platform do, for whom, and what is the business model?
3. **The Problem We Solve** — 4 core industry pain points mapped to real-world impact.
4. **The Offering (What We Sell)** — Tiers, billable units, deliverables, non-negotiables.
5. **How It Works (End-to-End Customer Journey)** — Stage-by-stage pipeline diagram and explanation.
6. **The Moats (What Makes Us Different)** — Core competitive advantages (e.g., evidence bundles, anti-ban).
7. **Business Model & Roles** — Tenant isolation, pricing, agency ownership vs client tenancy.
8. **Technology at a Glance** — Architecture elevator pitch, brain runtime, channel gateways, DB schema.
9. **Where We Are & What's Next** — Verified milestones vs open roadmaps.
10. **Glossary** — Shared domain terms between business and engineering.

---

## 3. Maintenance Invariants
- **Keep it synchronized:** When a core business rule, billing gate, or architecture pattern changes in code, update `Mother_doc.md` in the same commit.
- **Tone:** Direct, authoritative, written for cross-functional alignment. No engineering jargon in the business sections; no hand-waving in the tech sections.
