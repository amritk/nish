---
name: WP104 — interface extends, one parent, as a prefix
priority: 340
overview: Nish refuses `interface B extends A` today and makes every interface list its fields again. Accept a single parent as the same prefix rule `implements` already is, so A's fields are B's first fields, a B widens to an A by the one pointer recast a class uses, and the IR of every program that does not write `extends` stays byte for byte the same. Multiple parents, class `extends` and intersections stay refused. Deferred by the owner on 2026-12-22, because a parent's arrays then allocate per element.
issue: 3148
labels: [deferred]
stages:
  - id: s1-extends
    title: WP104 S1 — a non-generic interface extends one interface
    goal: The extends clause on a non-generic interface compiles as a field prefix with transitive widening, and every form the prefix cannot hold is refused by name
    verification: The new tests/cases goldens (.ll, llvm-as, native round trip with .out) and every new reject case pass; every command under Verification passes, node tests/nish-cmp.js and its --no-sidecars run included; nish-cmp shows no IR change for a program that does not write extends, and each corpus program that flips gets a DECLARED entry
    labels: [deferred]
    issue: 3149
    todos:
      - id: s1-accept
        content: Replace the extends refusal in src/checker/statements.ts (the heritage at node.children[3]) with a resolution in src/checker/structs.ts that copies the parent's fields first into the child's field list, in order — see S1 Layout
        status: pending
      - id: s1-mark-early
        content: Mark every ancestor implemented in pass 1, beside markTemplateImplements and markBoundImplements in src/checker/checker.ts, because src/features/module-storage/storage.ts and inlineElementStruct in src/checker/program.ts read the flag before structs are collected — see S1 Widening
        status: pending
      - id: s1-order
        content: Collect a parent before its child whatever the declaration order, and refuse a cycle (B extends A, A extends B, and B extends B) with a new code — see S1 Layout
        status: pending
      - id: s1-widen
        content: Give an interface its ancestors in implementsNames and implementsInfos, give a class that implements B every ancestor of B too, and mark each ancestor implemented, so coercesTo and implementsDeclaration accept B to A and C to A unchanged — see S1 Widening
        status: pending
      - id: s1-refuse-parents
        content: Narrow NL2215 to two or more parents with a new message, and rewrite tests/wordings/nl2215_interface_extends.ts and tests/cases/reject_iface_extends to it — see S1 Refusals
        status: pending
      - id: s1-refuse-parent-kind
        content: Refuse a parent that is not a local, declared, non-generic interface (a class, enum, union alias, compact marker, dotted or imported name) under a new code with a tests/cases reject and a tests/link negative — see S1 Refusals
        status: pending
      - id: s1-refuse-redeclare
        content: Refuse a child field that redeclares a parent field under a new code with a tests/cases reject and a tests/link negative — see S1 Refusals
        status: pending
      - id: s1-refuse-variant
        content: Refuse an extends clause on a union variant, and an interface that extends a union variant, under the redeclare code or a new one, with a case each, until S3 — see S1 Refusals
        status: pending
      - id: s1-spread
        content: Extend rejectWideSpreads in src/driver/compilation.ts to interfaces that extend, so a spread of an A that may hold a wider B is NL3055 as for a class, with a reject case — see S1 Widening
        status: pending
      - id: s1-padding
        content: Hold an extending interface to the narrower padding rewrite in src/checker/structs.ts that a class implementing an interface gets, with the parent as the fixed prefix, and pin its warning text with a case — see S1 Layout
        status: pending
      - id: s1-audit
        content: Audit every reader of implementsNames, implementsInfos, implemented and compactImplementer listed in S1 Widening for an interface with a parent, with a case for each reader whose behaviour changes — see S1 Widening
        status: pending
      - id: s1-array-cost
        content: Measure what marking a parent implemented costs an A[] loop (inline records to one pointer per slot) with a bench row, and record it in the PR and docs/LANGUAGE.md — see S1 Array cost
        status: pending
      - id: s1-sinks
        content: Make --emit-ts and --emit-dts print extends A with only the child's own fields, the C header and --dump print the flat struct, each pinned by the check named in S1 Sinks — see S1 Sinks
        status: pending
      - id: s1-wp60
        content: If WP60 S1 (#1883) has landed when this stage starts, make a child inherit its parent's method signatures with a case; otherwise add the same todo to WP60 S1's plan — see Approach
        status: pending
      - id: s1-docs-language
        content: Rewrite the extends refusal in docs/LANGUAGE.md (Interfaces and object literals, the generic-interfaces note, the line near 19339, the only-widening sentence and line 151) as the new rule — see S1 Docs
        status: pending
      - id: s1-docs-guide
        content: Update docs/guide/language/classes-and-interfaces.md and docs/AI.md, and grep docs/wp*.md, docs/MASTER_PLAN.md and tests/** for the old wording and the old test names — see S1 Docs
        status: pending
      - id: s1-goldens
        content: Regenerate tests/self/goldens, the tests/differential goldens for the new positive cases, docs/reference and docs/IR_COOKBOOK.md with its new entry — see S1 Tests
        status: pending
      - id: s1-nish-cmp
        content: Run node tests/nish-cmp.js with and without --no-sidecars and add a file exit DECLARED entry for each corpus program that flips — see S1 Tests
        status: pending
  - id: s2-generic
    title: WP104 S2 — generic interfaces extend
    goal: A generic interface extends an instantiated parent (B<T> extends A<T>, B extends A<i32>) by the same prefix rule, resolved per instantiation the way a generic implements clause is
    verification: The generic extends cases (accept with golden .ll and round trip, and rejects) pass, reject_generic_interface_extends is retired or rewritten to the refusal that remains, and the S1 command list passes again
    labels: [deferred]
    issue: 3150
    todos:
      - id: s2-instantiate
        content: Resolve a generic parent with instantiateWritten while the child's type parameters are bound, as WP18 G5 does for implements in src/checker/structs.ts, and mark the parent template implemented — see S2 Generic parents
        status: pending
      - id: s2-constraint
        content: Make a type parameter constrained by A accept a B that extends A (T extends A in src/checker/generics.ts checkConstraints), with a case — see S2 Generic parents
        status: pending
      - id: s2-docs
        content: Update the generic-interfaces rule in docs/LANGUAGE.md, docs/guide/language/generics.md and the goldens — see S2 Generic parents
        status: pending
  - id: s3-variants
    title: WP104 S3 — union variants with a shared base
    goal: A discriminated-union variant may extend a base interface whose fields every variant shares, with the tag still the first field, in the form the decision below settles
    verification: The variant-with-base cases (accept with golden .ll and round trip, and rejects for a base without the tag first or a variant that breaks the tag rule) pass, and the S1 command list passes again
    labels: [deferred]
    issue: 3151
    todos:
      - id: s3-decide
        content: Write the decided rule for a tag that lives in the base, where a variant narrows the tag only, into docs/LANGUAGE.md — see S3 Variants
        status: pending
      - id: s3-variant-base
        content: Let a variant interface extend a base under that answer in src/checker/structs.ts and the union collector, keeping reject_union_implements_variant's rule that the base is not itself a variant — see S3 Variants
        status: pending
      - id: s3-docs
        content: Update docs/guide/language/unions.md, the LANGUAGE.md union section and the goldens — see S3 Variants
        status: pending
---

## Context

[`src/checker/statements.ts`](../../src/checker/statements.ts) refuses an interface's heritage clause: "Interface inheritance (`extends`) is not supported; list every field" (`tests/cases/reject_iface_extends`, `reject_generic_interface_extends`). Records are nominal. The only widening in the language is a class to an interface it `implements`, and that is a prefix rule (WP25): the interface's fields are the class's first fields, so the conversion is one pointer recast ([`checkImplements`](../../src/checker/structs.ts), [`coercesTo`](../../src/checker/structs.ts), `recordCoercion` in [`src/checker/expressions.ts`](../../src/checker/expressions.ts)).

Ported TypeScript leans on `interface B extends A` for shared fields. The OpenAPI generator that prompted this has many of them. Today each one has to be flattened by hand, and the B values can no longer pass where an A is wanted.

**Deferred by the owner on 2026-12-22.** Once anything extends `A`, every `A[]` in the program allocates once per element, where today it holds its records inline, and nothing at the `extends` clause says so (S1 Array cost). Until then the refusal stays and names the rewrite, which is to list every field. Pick this up when a port shows the hand-flattening costs more than that, or when a layout keeps the records inline. S3's question about the tag is settled already, in its section.

## Approach

`interface B extends A` means exactly what `class C implements A` already means for layout: A's fields, then B's own. Nothing new reaches the IR.

- **One parent, prefix only.** A prefix fixes every offset. With two parents, the second parent's fields cannot sit at offset 0 too, so widening to it would need an adjustment or a vtable. Multiple `extends` is refused.
- **Flat layout.** B is laid out as one flat struct of A's fields followed by B's. Flat structs with the same leading fields give those fields the same offsets (the C common initial sequence), so a chain C implements B extends A keeps every offset.
- **Widening reuses the implements bookkeeping.** An interface's ancestors go into its `implementsNames`/`implementsInfos`. A class implementing B gets B's ancestors as well. `coercesTo` never checks the source's kind, so B to A and C to A take the existing path, and `checkImplements` against A holds by construction.
- **A parent becomes a view.** Once something extends A, A is marked `implemented` (WP15 §2a). An `A[]` then holds one pointer per slot, as it does for an interface with class implementers, and its inline record layout is gone (`inlineElementStruct` in [`src/checker/program.ts`](../../src/checker/program.ts) returns null). This is the one cost. It falls only on programs that write `extends`; S1 measures it and `docs/LANGUAGE.md` states it (see S1 Array cost).
- **Local parents only.** Implementing an imported interface other than `Error` is refused today under NL2079, a pass-1 ordering limit (`prebindFailureType` in [`src/checker/checker.ts`](../../src/checker/checker.ts)). An imported parent hits the same limit, so S1 refuses it under the parent-kind code, `extends Error` included. Lifting that is the NL2079 work, not this plan's.
- **No overriding.** TypeScript lets a child redeclare a parent field with a narrower type. S1 refuses any redeclaration, because the prefix must keep the parent's types. S3 decides the one narrowing worth having, a union tag.
- **Class `extends` stays refused.** The guide's "Why there is no inheritance" still holds: interfaces have no methods to dispatch.
- **WP60 composes later.** [WP60 S1](wp60-dyn-dispatch.plan.md) (#1883) adds method signatures to interfaces. Whichever of the two lands second makes a child inherit its parent's signatures and pins that with a case. If WP60 S1 is merged when S1 here starts, that work moves into `s1-accept`.

## S1 Layout

- In the struct collector (`collectStructMembers`, [`src/checker/structs.ts`](../../src/checker/structs.ts)), resolve the parent before the child's own fields. Prepend copies of the parent's `FieldInfo`s with the same names, types, `readonly` and defaults. Then append the child's fields and lay the struct out as usual.
- The parent may be declared after the child, so resolve it on demand with a visiting mark. Seeing the mark again is a cycle, a new code: `` Interface `B` extends itself through `A` ``.
- Padding: an extending interface gets the rewrite that a class implementing an interface gets (the comment above `leastPaddingFirst`). The parent's fields stay first, and only the child's own fields are reordered in the warning's advice.

## S1 Widening

- Push `A` and A's ancestors, in order, into B's `implementsNames` and `implementsInfos`. For `class C implements B`, push B's ancestors after B. Carry `compactImplementer` up the chain.
- `implemented = true` on every ancestor is set in pass 1, beside `markTemplateImplements` and `markBoundImplements` in [`src/checker/checker.ts`](../../src/checker/checker.ts). [`src/features/module-storage/storage.ts`](../../src/features/module-storage/storage.ts) (near lines 259 and 397) and `inlineElementStruct` read the flag before the struct collector runs, so setting it there would be too late. A case with an `A[]` global and a B stored into it fails if the mark comes late.
- `coercesTo` and `implementsDeclaration` ([`src/checker/generics.ts`](../../src/checker/generics.ts)) then accept B to A and C to A. One accept case covers each conversion site the rule lists: initializer, return, argument, assignment, field store, ternary arm, and `A[]` element.
- Audit every reader of `implementsNames`, `implementsInfos`, `implemented` or `compactImplementer` for an interface that now has a parent. `grep -l` over `src/` finds them in [`src/analysis/attributes.ts`](../../src/analysis/attributes.ts), [`src/driver/compilation.ts`](../../src/driver/compilation.ts) (`rejectWideSpreads`, the compact pass), [`src/dump/dump.ts`](../../src/dump/dump.ts), [`src/emit-ts/records.ts`](../../src/emit-ts/records.ts) (near lines 72 and 81), [`src/features/failure/failure.ts`](../../src/features/failure/failure.ts), [`src/checker/generics.ts`](../../src/checker/generics.ts), [`src/analysis/inline-arrays.ts`](../../src/analysis/inline-arrays.ts), [`src/interop/header.ts`](../../src/interop/header.ts), [`src/features/module-storage/storage.ts`](../../src/features/module-storage/storage.ts), [`src/checker/program.ts`](../../src/checker/program.ts) (`inlineElementStruct`), [`src/features/region/rules.ts`](../../src/features/region/rules.ts) (near line 494), [`src/checker/structs.ts`](../../src/checker/structs.ts) and [`src/codegen/tbaa.ts`](../../src/codegen/tbaa.ts). The PR states, per file, whether an interface with a parent changes its answer, and names the case for each that does. Interfaces already carry no TBAA tag.
- `rejectWideSpreads` collects only `STRUCT_CLASS` implementers. It must also collect extending interfaces. Otherwise `{ ...a }` of an A that holds a B with an extra field copies less than Node does.
- Cross-module: a parent imported from another module is refused in S1 (see Approach). A `tests/link` negative pins the refusal. B itself may be exported and widened to A in an importing module when both are declared in one module, and a `tests/link` case pins that.

## S1 Array cost

Marking A `implemented` turns an `A[]` from inline records into one pointer per slot. Add a bench row that loops over an `A[]` of a parent interface, measured before (no `extends` in the program) and after (one interface extends A), and record both figures with their noise band in the PR body and in the `docs/LANGUAGE.md` rule.

### Decided — not at this cost, for now

Is the pointer-per-slot `A[]` acceptable for a program that writes `extends`?

- **(a) Accept it, measured.** It is the cost a class implementer already puts on its interface, it touches only programs that write `extends`, and the docs state it with the figure. The cost is one allocation per element, and it is real. With the seed (nish 0.73.0), `const xs: A[] = [{ x: 1 }, { x: 2 }]` emits no `nish_alloc_struct` call and indexes `%struct.A` in place. The same program plus `class C implements A` emits two `nish_alloc_struct(i64 4)` calls, one per element. So the guide states it next to the rule, and `docs/AI.md` says to write `extends` only where a B must pass as an A.
- **(b) Keep inline records for a parent with no class implementers.** Every element would then need to be exactly A-sized, so a B could not be stored in an `A[]`. That breaks the widening the stage exists for, so this reduces to refusing `A[]` of a parent.

**Decided by the owner on 2026-12-22: neither yet. The plan is deferred** (see Context).

## S1 Refusals

Each refusal gets a new code (the next free number in the checker band, via `node scripts/gen-diagnostic-codes.mjs`), a `tests/cases/reject_*`, and a `tests/link` negative with `expected.err`:

| Form | Example | Code |
| --- | --- | --- |
| two or more parents | `interface C extends A, B` | NL2215, narrowed: its message becomes about multiple parents, and [`tests/wordings/nl2215_interface_extends.ts`](../../tests/wordings/nl2215_interface_extends.ts) and `tests/cases/reject_iface_extends` are rewritten to that form |
| a parent that is not a local, declared interface | `extends SomeClass`, an enum, a union alias, `extends a.B`, a compact marker, an imported interface, `extends Error` | new |
| a child field that redeclares a parent field, whatever its type | `interface B extends A { x: i32 }` where A has `x` | new |
| a union variant that extends, or a parent that is a variant | `interface Circle extends Base` where `Circle` is in a union | new or the redeclare code; S3 lifts the first |
| a cycle | `interface A extends B {}` and `interface B extends A {}` | new |
| a generic child or parent (until S2) | keep `reject_generic_interface_extends` | existing |

The Phase-0 sweep in [`src/checker/statements.ts`](../../src/checker/statements.ts) (near line 1088) keeps skipping child 3, the heritage, so the sweep does not refuse the names inside it twice.

`declare interface` (NL2750's area) follows whatever `declare class` does for heritage. A refusal there keeps its current code.

## S1 Sinks

| Output | File | What it must print | Check |
| --- | --- | --- | --- |
| `--emit-ts` | [`src/emit-ts/records.ts`](../../src/emit-ts/records.ts) | `interface B extends A` with only the child's own fields, as written | the emit-ts differential on `iface_extends` (`tests/differential/`), which runs the emitted TS under Node |
| `--emit-dts` | [`src/interop/dts.ts`](../../src/interop/dts.ts) | the same | a new `tests/run.js` check that runs `tsc` on the emitted `.d.ts` of `iface_extends` |
| C header | [`src/interop/header.ts`](../../src/interop/header.ts) | B as a flat struct whose leading members match A's | a new `tests/run.js` check that compiles a C file reading A's fields through a `B *` |
| `--dump` | [`src/dump/dump.ts`](../../src/dump/dump.ts) | the parent as well as the implemented list | a `tests/run.js` check on the dump of `iface_extends` |

Typed JSON (`nish/json-typed`): an A that holds a B encodes A's fields, as it does for a class implementer today. If Node's encoding would differ, refuse the encode with the NL3055 logic and a case.

## S1 Docs

- [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md):
  - Rewrite the refusal sentence in "Interfaces and object literals" (near line 7175) as the rule, with its tests.
  - Update the generic-interfaces note (near 4012) to say only the generic form is refused until S2.
  - Update the line near 19339.
  - Amend "This is the only widening in the language" to name `extends`.
  - Amend "no structural subtyping (except `implements`)" at line 151.
- [`docs/guide/language/classes-and-interfaces.md`](../../docs/guide/language/classes-and-interfaces.md): add a section after `implements`, and amend "Why there is no inheritance" to say interface `extends` is the prefix rule.
- `docs/IR_COOKBOOK.md` entry via `docs/cookbook/regen.sh`. Add the rule to [`docs/AI.md`](../../docs/AI.md).

## S1 Tests

- New positive cases, each with `.ts`, golden `.ll` and `.out`, plus `llvm-as` and a native round trip:
  - `iface_extends` (B to A at every conversion site)
  - `iface_extends_chain` (C extends B extends A, one `A[]` holding both)
  - `iface_extends_implements` (a class implementing B used as A)
  - `iface_extends_order` (the parent declared after the child)
- Register them with `node tests/differential/goldens.js --update`.
- Mirror `cls_implements_prefix` and `reject_cls_implements_*`.
- Show the exact LLVM IR of each new snippet in the PR body.
- `tests/cases/reject_iface_extends` and `tests/wordings/nl2215_interface_extends.ts` are rewritten to the multiple-parents form. Grep for both names.
- nish-cmp: `node tests/nish-cmp.js` and `node tests/nish-cmp.js --no-sidecars`. A corpus program that was refused for `extends` and now compiles gets a `file: "exit"` `DECLARED` entry whose `changelog` words are in the PR's squash subject.

## S2 Generic parents

- `interface B<T> extends A<T>` and `interface B extends A<i32>` resolve the parent per instantiation with `instantiateWritten`, as `class Box<T> implements Container<T>` does (WP18 G5). The parent's template is marked implemented.
- A `T extends A` constraint accepts a B, because `implementsDeclaration` now sees the ancestor.
- Cases: `gen_iface_extends` (accept, with golden and round trip), plus a reject for a parent whose type argument count is wrong.

## S3 Variants

A variant's first field is a readonly enum-member tag. A shared base lets the variants share fields.

```ts
interface Base { readonly kind: Kind; name: string }
interface Circle extends Base { readonly kind: Kind.Circle; r: f64 }
```

TypeScript writes it this way, but S1 refuses the redeclared `kind`.

### Decided — how a variant names its tag

**Decided by the owner on 2026-12-21: narrow the tag only.** A discriminated-union variant that extends a base interface may redeclare exactly the base's first field, when the base types it as the enum and the variant as one member. The tag stays first and the layout is unchanged, so TypeScript-shaped code ports as written.

Rejected: a base with no tag, which reorders the layout so the base is no longer a prefix; and leaving variants unable to extend at all.

## Out of scope

- Class `extends`, `super` and method inheritance.
- Intersections (`A & B`) and multiple parents.
- Downcasts, `instanceof` and structural assignability.
- Inheriting WP60 method signatures, unless WP60 S1 has landed (see Approach and `s1-wp60`).
- A parent imported from another module, which waits on the NL2079 limit.

## Verification

Per stage, before pushing:

```bash
node tests/self/goldens.js --update
node tests/differential/goldens.js --update
node scripts/gen-reference.mjs
node tests/run.js iface_extends
node tests/run.js implements
node tests/run.js nl2215
node tests/run.js performance
WASI_SYSROOT=/usr node tests/run.js wasi
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node scripts/gen-diagnostic-codes.mjs --check
NISH=build/nish bash docs/cookbook/regen.sh --check
node scripts/gen-reference.mjs --check
node tests/nish-cmp.js
node tests/nish-cmp.js --no-sidecars
```

`tests/run.js` takes a substring of a case or check name. The full suite is CI's nine shards.
