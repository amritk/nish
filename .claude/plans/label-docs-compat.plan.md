---
name: Labels in LANGUAGE.md say they need the compat dialect
overview: Two LANGUAGE.md passages describe labels without saying that only a build with the compat feature `labels` accepts them.
stages:
  - id: s1-qualify-labels
    title: Qualify the two label passages in LANGUAGE.md
    goal: Both passages say that they apply only under `--compat` or `--compat=labels`.
    verification: node scripts/gen-reference.mjs --check && node docs/check-links.mjs && npm run lint
    status: pending
    todos:
      - id: s1-qualify
        content: Qualify both passages in docs/LANGUAGE.md and regenerate docs/reference/ with node scripts/gen-reference.mjs
        status: pending
---

# Labels in LANGUAGE.md say they need the compat dialect

Follow-up: #4386. Docs only, no code change.

## Decisions

- **Add the qualifier.** Decided by the owner on 2026-12-29, on #4386.
- **Approved:** by the owner on 2026-12-29, with the plan as written here.
- **Checked:** with the compiler built from `main` at 6556883d, `outer: while (true)` with a `break outer` compiles under `--compat` and `--compat=labels`, and is refused with no flag and under `--compat=nullish`.

**Run:** merges on its own · report as a file · deadline 8h

## s1-qualify-labels

**Owns:** `docs/LANGUAGE.md`, `docs/reference/language/types.md`, `docs/reference/language/statements.md`

The two passages, both in `docs/LANGUAGE.md`:

- "A loop that holds a labelled statement or a labelled `break` or `continue` anywhere in its body is one the pass gives up on".
- "### Termination, definite return, and unreachable code", from "a labelled block whose statements terminate" to "one that may finish".

Each says that labels exist only under `--compat` or `--compat=labels`, linking `#labels`. The rules themselves do not change. The two `docs/reference/` pages are generated: run `node scripts/gen-reference.mjs`, never edit them.

## Acceptance

1. Both passages in `docs/LANGUAGE.md` say that what they state about labels applies only under `--compat` or `--compat=labels`.
2. `node scripts/gen-reference.mjs --check` exits 0, and the generated `types.md` and `statements.md` carry the new wording.
3. The change touches only the three files stage 1 owns.
