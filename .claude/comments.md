# Great Comments for All Types

Use comments to explain **why**, not **what**. Most of the time, the code explains what is happening. Comments should clarify why a type or function exists, why you made specific decisions, or why a workaround is necessary.

Write friendly comments that sound human. Comments should be clear and helpful, not robotic or overly formal. Aim for a tone that is friendly and supportive, like you are helping a teammate understand the code later.

**Good:**

```typescript
/**
 * The bounds check reads `length` before the element so that an out-of-range
 * index panics instead of loading past the header. Without this, `uncheckedGet`
 * and a checked index would differ in more than the check.
 */
```

**Bad:**

```typescript
/**
 * Check bounds.
 */
```

## Comment Guidelines

- Avoid contractions in comments. Use "do not" instead of "don't", "it is" instead of "it's", etc. This makes comments easier to read, especially for non-native speakers.
- Comment on types when their purpose is not obvious. If a type models an external API, or has a non-obvious constraint, explain it.
- Explain relationships between types when they are not clear.

**Example:**

```typescript
/**
 * One function, method or constructor.
 *
 * Parameters are parallel arrays rather than a `Param[]`: a signature is read
 * far more often than it is built, and this is one allocation instead of one
 * per parameter. For a method or constructor `params[0]` is `this`.
 */
export class FunctionSig {
  /* ... */
}
```

- Document the intent of a generic type, a helper class or a table, including why it has the shape it has.

**Example:**

```typescript
/**
 * The fused calls of one body, by node id: each one's `FUSE_*` role, and the
 * id of the call whose probe it reads (its own, for a probe or an update).
 * Kept per instantiation, as every side table is, and as three short parallel
 * lists searched in order rather than a slot per node: a body has a handful
 * at most, and most have none, which costs nothing to ask.
 */
export class FusionTable {
  ids: i32[]
  roles: i32[]
  partners: i32[]
  /* ... */
}
```

- For complex function signatures, describe the behavior and usage.

**Example:**

```typescript
/**
 * Every name under `node` that an arrow passed to a data-parallel form reads
 * as a capture (`Local.captureOf`), in source order. The arrow is a function
 * of its own, so a walk over the function around it passes over its body; a
 * rule that tracks a local of that function reads these instead, at the
 * arrow, which is where the call runs the body (WP29).
 */
export const capturedReads = (program: CheckedProgram, node: Node, out: Node[]): void => {
  /* ... */
}
```

- If the type is temporary or will change later, leave a TODO comment. In this repo a TODO names the work package it belongs to (`TODO(WP8): ...`), because scope that belongs to another package is left for it rather than widened into.

- Use JSDoc style consistently for types and functions that are exported or public. This improves editor support (tooltips, autocompletion) and helps other developers understand your code faster.

**Example:**

```typescript
/**
 * One loop of a function, and whether each pass of its body is bracketed with
 * `nish_arena_mark` / `nish_arena_release` (`decideLoopScopes`, escape.ts).
 * When it is not, `why`, `at` and `name` say what refused it, which is what the
 * arena-loop diagnostic names.
 */
export class LoopScope {
  loop: Node
  /** The statement each pass runs: what the scope brackets. */
  body: Node
  /** The node whose line the reason names, or null. */
  at: Node | null
  /** The local or the callee the reason names, or `""`. */
  name: string
  /* ... */
}
```

## Comments this repo relies on

Some comments here are load-bearing rather than decorative. Keep them accurate
when you touch the code next to them:

- **The library's public surface is documented, and CI checks it.**
  A public declaration of `std/` or `runtime/nish.d.ts` lands with a doc
  comment, a `@param` per parameter and a `@returns` for a non-`void` return:
  `node scripts/gen-reference.mjs --check` fails on any gap
  `scripts/undocumented.txt` does not list, and that list only shrinks.
  A `never` return needs no `@returns` either. The check also fails on a line
  there that is no longer a gap, so document the declaration and delete its
  line, never add one. The declaration's reference page is made from these
  comments (`docs/README.md` → "The library reference").

- **Every LLVM attribute cites its proof.** `src/analysis/attributes.ts` writes
  the reason an attribute is sound beside the code that emits it. An attribute
  with no reason is removed, not kept on faith.
- **Module headers explain the phase.** `src/checker/validator.ts`, `src/checker/checker.ts`
  and `src/codegen/emit.ts` open with what the phase decides, what it may
  not look at, and which document holds the full rule list. A new phase or
  family module gets the same.
- **Runtime ABI comments live on both sides.** A layout described in
  `src/codegen/runtime.ts` is described the same way in `runtime/nish.h`;
  a change to one without the other is what `tests/run.js` exists to catch.
- **A citation of stage0's `src/` in the compiler's source is history, not a
  pointer.** Many module headers in `src/` name the TypeScript module they were ported from
  (stage0's `src/validator.ts`, "the stage0 twin"). That compiler was deleted in WP19
  R6, so the file named is not there to read; where a header says a rule is
  "not restated" because stage0's `src/` has it, the rule now lives only in the code
  beside the comment and in `docs/`. Re-state such a header in the present
  tense when you touch its module.
