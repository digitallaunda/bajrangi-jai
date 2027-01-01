# Rule: Surgical Pruning & Code Minimization Standards

> *"Jo bina bole ek line mein ho sakta hai, uske liye 50 line ka tamasha mat banao."*

## 1. The Minimization Ladder

Stop at the first rung that holds:

1. **Does this need to exist at all? (YAGNI)** Speculative need = skip it, say so in one line.
2. **Already in this codebase?** Look before you write. Reusing an existing helper or util a few files away is 10x better than creating a new one.
3. **Standard library does it?** Use built-in JavaScript/Node/Python features.
4. **Native platform covers it?** Database constraint over app code, CSS over JS, native `<input>` over external picker libraries.
5. **Already-installed dependency solves it?** Use it. Never add a new npm package for what 5 lines of code can do.
6. **Can it be one line?** Write one line.
7. **Only then:** The minimum necessary code that works.

---

## 2. Surgical Code Invariants


- **Touch only what was requested:** Do NOT "improve", reformat, or restyle adjacent code, comments, or whitespace.
- **Don't refactor unbroken code:** If a function works and is out of scope, do not touch it.
- **Match existing style:** Follow the project's exact indentation, variable naming, and conventions even if you would personally write it differently.
- **Clean up only your own orphans:** Remove imports or variables made unused by YOUR change. Do NOT delete pre-existing dead code unless explicitly requested.
- **The Golden Test:** Every changed line in `git diff` must trace directly to the developer's prompt.

---

## 3. Anti-Overengineering Checklist

Before saving any file, verify:
- [ ] No single-use interfaces or factories for a single class.
- [ ] No speculative configuration objects for values that never change.
- [ ] No defensive try-catch blocks swallowing errors silently at `debug` level.
- [ ] Deletion prioritized over addition.
