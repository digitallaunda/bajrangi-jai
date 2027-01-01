# Rule: Frontend Taste & Anti-AI-Slop Design

> *"UI aisi ho jo dekhkar lage ki kisi insaan ne dimaag aur dil se banayi hai, generic AI template nahi."*

## 1. Intent & Quality Philosophy
Default AI frontend code suffers from "AI Slop": generic purple/indigo gradients, floating cards with excessive shadow, center-aligned text everywhere, and cookie-cutter Tailwind templates. This rule enforces human designer taste, structural rigor, and intentional aesthetic choices.

---

## 2. Banned Design Tropes (The AI Slop Hall of Shame)
- ❌ **No Cliché Color Gradients:** Stop defaulting to `from-purple-600 to-indigo-600` or `from-blue-500 to-cyan-400`.
- ❌ **No Excessive Backdrop Blurs:** Don't wrap every card in heavy `backdrop-blur-xl bg-white/10`.
- ❌ **No Center-Aligned Text Blocks:** Paragraphs and data lists must be left-aligned for natural reading flow.
- ❌ **No Meaningless Floating Icons:** Don't add decorative sparkle (`✨`) or floating neon circles without semantic purpose.

---

## 3. The Taste Standards

### A. Typography & Scale
- **High Hierarchy Contrast:** Large, confident headings paired with crisp, compact secondary text.
- **Tabular Data:** Use monospaced fonts (`font-mono`) with numeric alignment (`tabular-nums`) for currency, timestamps, metrics, and IDs.
- **Line Length:** Restrict text reading widths to 65–75 characters (`max-w-prose`) for high readability.

### B. Color Philosophy & Dominance (The 60-30-10 Rule)
- **60% Dominant Base:** Deep near-black (`#0a0a0a` / `#121212`) or crisp off-white (`#fafafa`).
- **30% Structural Secondary:** Muted borders, subtle container surfaces, neutral grays.
- **10% Intentional Accent:** One sharp, deliberate brand accent reserved strictly for key call-to-actions, status badges, and active states.

### C. Density & Spacing
- **Dense by Default:** High-signal dashboards require compact information density (tight padding, clear borders, fast scanning).
- **Subtle Borders over Heavy Drop Shadows:** Use 1px borders (`border border-neutral-800` or `border-neutral-200`) instead of heavy diffuse drop-shadows.
- **Fast Interactions:** Micro-interactions and hover states must complete within 150ms–200ms. No sluggish 500ms transitions.
