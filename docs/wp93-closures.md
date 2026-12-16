# WP93: Stored callbacks for signals — design note

**Status: S1 in progress.** Plan: `.claude/plans/wp93-closures.plan.md`
(issue [#2409](https://github.com/amritk/nish/issues/2409)). S1 writes this
note; S2 and S3 each add only their own `## S2 …` / `## S3 …` section, and
later stages record their figures here.

## 1. Why

std/ui (WP92, planned) is signals-based: a reactive node keeps a derivation or
handler and calls it later. Strict Nish today has two blockers to a good API:

- **No factory can store its function.** A parameter whose function type is
  written inline is a compile-time template (NL2334), and only one typed
  through a type alias is a reference that may be stored
  ([WP51 §6](wp51-function-references.md#6-what-leaned-on-no-function-values),
  the NL2334 row). An alias could not be generic (NL1054), so the stored type
  could not mention the factory's type parameters, and a
  `computed(ctx, fn)` that keeps `fn` could not be written.
- **No inline derivation.** A capturing arrow in value position is refused
  (NL2731), so `computed(() => count.get() * 2)` cannot be written.

## 2. The two forms

Both forms are WP51 references: an `i32` tag dispatched by a direct call of
a per-place dispatcher over the set of functions that can flow into that
place ([LANGUAGE.md → Function references](LANGUAGE.md#function-references)).
Neither allocates per closure, and neither loses an escape proof.

| | Context form (S1) | Inline closure (S4) |
| --- | --- | --- |
| Written as | `computed(rt, t, rowLabel)` | `computed(rt, () => t.done.get())` |
| Stored as | `i32` tag | `i32` tag + up to four 8-byte captured values |
| Allocation | none | none |
| Escape facts | joined over the set for declared arguments; S1 lifts the join for arguments already on the heap | captures go per arm; only declared arguments are joined |
| New lifetime rule | none | none: storing a closure is storing its captures |

**Why inline, not a region-allocated environment.** A signals runtime's node
arrays sit outside any scope's region, so an environment allocated in a region
and stored there is NL2609 (`src/region-rules.ts`), and a computed in a child
scope reading a parent's signal hits NL2609 or NL2610 whichever way the edge
points. Inline slots need no new lifetime rule.

**Strict, not WP28 compat.** Both forms are checked whole-program and erase to
plain TypeScript, where a stored function over `const` values behaves the
same. WP28's C2b ([wp28-compatibility-mode.md](wp28-compatibility-mode.md))
shrinks to what strict still refuses (S6).

## 3. S1 — generic function-type aliases

### 3.1 The rule

```ts
type Derive<C, T> = (ctx: C) => T;

class Computed<C, T> {
  fn: Derive<C, T> | null = null;
  ctx: C;
  constructor(ctx: C) { this.ctx = ctx; }
}

const computed = <C, T>(ctx: C, fn: Derive<C, T>): Computed<C, T> => {
  const c = new Computed<C, T>(ctx);
  c.fn = fn;
  return c;
};
```

- **A generic alias is admitted only when its body is a function type**
  (parentheses around it allowed). `type Derive<C, T> = (ctx: C) => T` is a
  family of reference types. Every other generic alias, an array, a union, a
  nullable, a `Result`, a class instantiation, keeps NL1054
  (`tests/cases/reject_type_alias_generic`): such an alias would only rename a
  type the program can already spell, and admitting it is not needed for a
  stored callback.
- **Each use is instantiated where it is written**, like a generic class's
  field type: `Derive<Todo, string>` is the reference type
  `(ctx: Todo) => string`, and two uses with the same arguments are the same
  type. Since an alias is never a type of its own, nothing is emitted for it;
  the program with every use written out emits the same IR.
- **The body is resolved in the module that wrote the alias**, with its type
  parameters bound to the use's arguments, as a non-generic alias's body
  already is.
- **A use names every type argument.** `Derive<Todo>` or a bare `Derive` is
  refused with the count the alias declares.
- **A parameter typed through it is a reference parameter**, which may be
  stored. That is WP51's existing rule for a parameter typed through a
  non-generic alias. A parameter whose function type is written inline stays a
  compile-time template, so an inline arrow passed to such a parameter keeps
  being inlined ([LANGUAGE.md → Function parameters](LANGUAGE.md#function-parameters)).

### 3.2 Inference

At `computed(t, rowLabel)` the call infers `C` from `t` and `T` from
`rowLabel`'s return type. A reference argument unifies its function type with
the parameter's alias instance, parameter by parameter and then the return,
the way a generic class argument unifies with `Computed<C, T>`. Where
inference cannot settle a type argument, the call is the existing
`` Cannot infer `T` `` refusal. The plan's explicit form,
`computed<Todo, string>(…)`, cannot be offered: Nish writes no type arguments
at a call site ([LANGUAGE.md → Generic functions](LANGUAGE.md#generic-functions),
`reject_generic_call_type_args`). In practice only a type parameter the
alias's function type never uses is left unbound
(`reject_fnref_generic_alias_infer`); a reference declared with an instance,
`const f: Derive<Todo, string> = rowLabel`, passes like the function itself.

### 3.3 The escape join for arguments already on the heap

NL2736 refuses a call through a reference when one member of its set keeps a
pointer argument and another does not, because the dispatcher carries only the
attributes its members share, so the argument would have to be allocated in
the arena at every call, also when the member actually reached would have left
it alone (`src/compilation.ts`, the escape-join loop).

- **When the argument is a field or an element read, the call decides no
  allocation**: the value already lives wherever its holder put it. A signals
  node passing its stored context, `this.fn(this.ctx)`, is exactly this case,
  so the refusal is skipped for it.
- **A fresh `new`, or a local escape analysis would keep on the stack, is
  still joined and still refused**: there the call decides where it lives.
- A `tests/run.js` check proves the skip changes no allocation: the call
  through the reference allocates the argument exactly as the direct call does
  (the same IR for the argument).

### 3.4 What S1 does not change

- **Representation.** A reference is still an `i32` tag. A set's tags are
  numbered per signature, and each instantiation of `Derive<C, T>` is the
  signature it names, so `Derive<Todo, string>` and `Derive<Todo, i32>` have
  separate dispatchers.
- **The host boundary.** A generic alias instance is a reference type, and
  NL2733 refuses it in a host-visible signature as it refuses any reference.

## 4. The measurement gate (S2)

WP51's own measurements set the details of S2's gate. Every figure below is
recomputed from [WP51 §3](wp51-function-references.md#3-the-measurements)'s
tables (best of seven, interleaved, `build/nish` at `350bad84`, Xeon
2.30 GHz, bands ±3% and ±6%).

| Stream (WP51 table) | `indirect / switch` | Source rows |
| --- | --- | --- |
| periodic mixed, `K` = 2, 4, 8 (§3.2 serial, §3.3 array) | 3.1x to 4.7x | serial 4.71x, 3.89x, 3.30x; array 4.09x, 3.67x, 3.10x |
| aperiodic, `K = 2` (§3.4) | 1.28x | 2,519 / 1,968 ms |
| aperiodic, `K = 4` (§3.4) | 1.21x | 3,504 / 2,889 ms |
| aperiodic, `K = 8` (§3.4) | 1.07x, at the ±6% band's edge: read neither way | 3,976 / 3,732 ms |

- `llc` lowers a `switch` to a jump table from five members (four cases and a
  `default`); only eight was measured (§3.5).
- The 4.6x at `K = 16` and 12.4x at `K = 32` (switch against **direct**) are
  in WP51's §1 summary only. No §3 table measures `K` above 8, for the switch
  or for the indirect call, so whether a table of function pointers beats the
  switch there is **unmeasured**.
- WP28 §7.4's 1.26x to 1.40x is one opaque callee against a direct call
  (serial 616 / 489 ms, array 760 / 543 ms), and names no commit.

So S2's gate is: at every `K` and stream measured, the chosen lowering costs no
more than an indirect call on the same stream, within that run's band; a set of
one stays within ±3% of a direct call; and §7.4's programs are re-run at the
same commit, so the comparison has a pinned baseline.

## 5. Figures checked

Every figure this note cites was recomputed from its source: the nine
`indirect / switch` ratios (six periodic, three aperiodic) and the six millisecond values of §4's table from
WP51 §3.2–§3.4, the 4.6x and 12.4x from WP51 §1, and the 1.26x and 1.40x
with their four millisecond values from WP28 §7.4: 23 figures.
