---
name: WP104 — interface extends, one parent, as a prefix
priority: 340
overview: Nish refuses `interface B extends A` today and makes every interface list its fields again. Accept a single parent as the same prefix rule `implements` already is, so A's fields are B's first fields, a B widens to an A by the one pointer recast a class uses, and the IR of every program that does not write `extends` stays byte for byte the same. Multiple parents, class `extends` and intersections stay refused.
stages:
  - id: s1-extends
    title: WP104 S1 — a non-generic interface extends one interface
    goal: The extends clause on a non-generic interface compiles as a field prefix with transitive widening, and every form the prefix cannot hold is refused by name
    verification: The new tests/cases goldens (.ll, llvm-as, native round trip with .out) and every new reject case pass; node tests/run.js for the sections the cases land in, node tests/run.js performance, WASI_SYSROOT=/usr node tests/run.js wasi, npm run check, npm run lint, npm run lint:dead, node docs/check-links.mjs, node scripts/gen-diagnostic-codes.mjs --check, NISH=build/nish bash docs/cookbook/regen.sh --check and node scripts/gen-reference.mjs --check pass; nish-cmp shows no corpus IR change, or each change has a DECLARED entry
    todos:
      - id: s1-accept
        content: Replace the extends refusal in src/statements.ts (the heritage at node.children[3]) with a resolution in src/structs.ts that copies the parent's fields first into the child's field list, in order — see S1 Layout
        status: pending
      - id: s1-order
        content: Collect a parent before its child whatever the declaration order, and refuse a cycle (B extends A, A extends B, and B extends B) with a new code — see S1 Layout
        status: pending
      - id: s1-widen
        content: Give an interface its ancestors in implementsNames and implementsInfos, give a class that implements B every ancestor of B too, and mark each ancestor implemented, so coercesTo and implementsDeclaration accept B to A and C to A unchanged — see S1 Widening
        status: pending
      - id: s1-refuse
        content: Refuse two or more parents, a parent that is not a declared interface (a class, enum, union alias, nish compact marker, dotted name) and a child field that redeclares a parent field, each with its own new code, a tests/cases reject and a tests/link negative with expected.err — see S1 Refusals
        status: pending
      - id: s1-spread
        content: Extend rejectWideSpreads in src/compilation.ts to interfaces that extend, so a spread of an A that may hold a wider B is NL3055 as for a class, with a reject case — see S1 Widening
        status: pending
      - id: s1-padding
        content: Hold an extending interface to the narrower padding rewrite in src/structs.ts that a class implementing an interface gets, with the parent as the fixed prefix, and pin its warning text with a case — see S1 Layout
        status: pending
      - id: s1-sinks
        content: Make every output that prints an interface carry the extends clause or its flat fields correctly (src/emit-ts-records.ts, src/interop-dts.ts, src/interop-header.ts, src/dump.ts), each with a check — see S1 Sinks
        status: pending
      - id: s1-cross-module
        content: Accept a parent imported from another module and pin it with a multi-module tests/link case that widens across the module edge — see S1 Widening
        status: pending
      - id: s1-docs
        content: Rewrite the extends refusal in docs/LANGUAGE.md (Interfaces and object literals, the generic-interfaces note and the line near 19339) as the new rule, add an IR cookbook entry, update docs/guide/language/classes-and-interfaces.md and docs/AI.md, and grep docs/wp*.md, docs/MASTER_PLAN.md and tests/** for the old wording — see S1 Docs
        status: pending
      - id: s1-goldens
        content: Regenerate tests/self/goldens, tests/differential goldens for the new positive cases, docs/reference and the cookbook, and add nish-cmp DECLARED exit entries for any corpus program that flips from refused to compiling — see S1 Tests
        status: pending
  - id: s2-generic
    title: WP104 S2 — generic interfaces extend
    goal: A generic interface extends an instantiated parent (B<T> extends A<T>, B extends A<i32>) by the same prefix rule, resolved per instantiation the way a generic implements clause is
    verification: The generic extends cases (accept with golden .ll and round trip, and rejects) pass, reject_generic_interface_extends is retired or rewritten to the refusal that remains, and the S1 command list passes again
    todos:
      - id: s2-instantiate
        content: Resolve a generic parent with instantiateWritten while the child's type parameters are bound, as WP18 G5 does for implements in src/structs.ts, and mark the parent template implemented — see S2 Generic parents
        status: pending
      - id: s2-constraint
        content: Make a type parameter constrained by A accept a B that extends A (T extends A in src/generics.ts checkConstraints), with a case — see S2 Generic parents
        status: pending
      - id: s2-docs
        content: Update the generic-interfaces rule in docs/LANGUAGE.md, docs/guide/language/generics.md and the goldens — see S2 Generic parents
        status: pending
  - id: s3-variants
    title: WP104 S3 — union variants with a shared base
    goal: A discriminated-union variant may extend a base interface whose fields every variant shares, with the tag still the first field, in the form the decision below settles
    verification: The variant-with-base cases (accept with golden .ll and round trip, and rejects for a base without the tag first or a variant that breaks the tag rule) pass, and the S1 command list passes again
    todos:
      - id: s3-decide
        content: Settle how a variant names its tag when the tag lives in the base (Decision needed in S3) and record the answer in docs/LANGUAGE.md — see S3 Variants
        status: pending
      - id: s3-variant-base
        content: Let a variant interface extend a base under that answer in src/structs.ts and the union collector, keeping reject_union_implements_variant's rule that the base is not itself a variant — see S3 Variants
        status: pending
      - id: s3-docs
        content: Update docs/guide/language/unions.md, the LANGUAGE.md union section and the goldens — see S3 Variants
        status: pending
---

## Context

[`src/statements.ts`](../../src/statements.ts) refuses an interface's heritage clause: "Interface inheritance (`extends`) is not supported; list every field" (`tests/cases/reject_iface_extends`, `reject_generic_interface_extends`). Records are nominal. The only widening in the language is a class to an interface it `implements`, and that is a prefix rule (WP25): the interface's fields are the class's first fields, so the conversion is one pointer recast ([`checkImplements`](../../src/structs.ts), [`coercesTo`](../../src/structs.ts), `recordCoercion` in [`src/expressions.ts`](../../src/expressions.ts)).

Ported TypeScript leans on `interface B extends A` for shared fields. The OpenAPI generator that prompted this has many of them. Today each one has to be flattened by hand, and the B values can no longer pass where an A is wanted.

## Approach

`interface B extends A` means exactly what `class C implements A` already means for layout: A's fields, then B's own. Nothing new reaches the IR.

- **One parent, prefix only.** A prefix fixes every offset. With two parents, the second parent's fields cannot sit at offset 0 too, so widening to it would need an adjustment or a vtable. Multiple `extends` is refused.
- **Flat layout.** B is laid out as one flat struct of A's fields followed by B's. Flat structs with the same leading fields give those fields the same offsets (the C common initial sequence), so a chain C implements B extends A keeps every offset.
- **Widening reuses the implements bookkeeping.** An interface's ancestors go into its `implementsNames`/`implementsInfos`. A class implementing B gets B's ancestors as well. `coercesTo` never checks the source's kind, so B to A and C to A take the existing path, and `checkImplements` against A holds by construction.
- **A parent becomes a view.** Once something extends A, A is marked `implemented` (WP15 §2a). An `A[]` then holds one pointer per slot, as it does for an interface with class implementers, and its inline record layout is gone. This is the one cost. It falls only on programs that write `extends`, and `docs/LANGUAGE.md` states it.
- **No overriding.** TypeScript lets a child redeclare a parent field with a narrower type. S1 refuses any redeclaration, because the prefix must keep the parent's types. S3 decides the one narrowing worth having, a union tag.
- **Class `extends` stays refused.** The guide's "Why there is no inheritance" still holds: interfaces have no methods to dispatch.
- **WP60 composes later.** [WP60 S1](wp60-dyn-dispatch.plan.md) (#1883) adds method signatures to interfaces. Whichever of the two lands second makes a child inherit its parent's signatures and pins that with a case. If WP60 S1 is merged when S1 here starts, that work moves into `s1-accept`.

## S1 Layout

- In the struct collector (`collectStructMembers`, [`src/structs.ts`](../../src/structs.ts)), resolve the parent before the child's own fields. Prepend copies of the parent's `FieldInfo`s with the same names, types, `readonly` and defaults. Then append the child's fields and lay the struct out as usual.
- The parent may be declared after the child, so resolve it on demand with a visiting mark. Seeing the mark again is a cycle, a new code: `` Interface `B` extends itself through `A` ``.
- Padding: an extending interface gets the rewrite that a class implementing an interface gets (the comment above `leastPaddingFirst`). The parent's fields stay first, and only the child's own fields are reordered in the warning's advice.

## S1 Widening

- Push `A` and A's ancestors, in order, into B's `implementsNames` and `implementsInfos`. For `class C implements B`, push B's ancestors after B. Set `implemented = true` on every ancestor, and carry `compactImplementer` up the chain.
- `coercesTo` and `implementsDeclaration` ([`src/generics.ts`](../../src/generics.ts)) then accept B to A and C to A. One accept case covers each conversion site the rule lists: initializer, return, argument, assignment, field store, ternary arm, and `A[]` element.
- Audit every reader of `implementsNames` or `implemented` for an interface that now has a non-empty list. The readers are [`src/compilation.ts`](../../src/compilation.ts) (`rejectWideSpreads`, the compact pass), [`src/inline-arrays.ts`](../../src/inline-arrays.ts), [`src/region-rules.ts`](../../src/region-rules.ts), [`src/tbaa.ts`](../../src/tbaa.ts), [`src/failure.ts`](../../src/failure.ts) and [`src/dump.ts`](../../src/dump.ts). Interfaces already carry no TBAA tag.
- `rejectWideSpreads` collects only `STRUCT_CLASS` implementers. It must also collect extending interfaces. Otherwise `{ ...a }` of an A that holds a B with an extra field copies less than Node does.
- Cross-module: the parent is resolved by the name the import binds and matched by record, as `Error` is in `implementsDeclaration`. A `tests/link` case puts A in one module and B plus the conversion in another.

## S1 Refusals

Each refusal gets a new code (the next free number in the checker band, via `node scripts/gen-diagnostic-codes.mjs`), a `tests/cases/reject_*`, and a `tests/link` negative with `expected.err`:

| Form | Example |
| --- | --- |
| two or more parents | `interface C extends A, B` |
| a parent that is not a declared interface | `extends SomeClass`, an enum, a union alias, `extends a.B`, a compact marker |
| a child field that redeclares a parent field, whatever its type | `interface B extends A { x: i32 }` where A has `x` |
| a cycle | `interface A extends B {}` and `interface B extends A {}` |
| a generic child or parent (until S2) | keep `reject_generic_interface_extends` |

`declare interface` (NL2750's area) follows whatever `declare class` does for heritage. A refusal there keeps its current code.

## S1 Sinks

| Output | File | What it must print |
| --- | --- | --- |
| `--emit-ts` | [`src/emit-ts-records.ts`](../../src/emit-ts-records.ts) | valid TS that `tsc` accepts, either `extends A` with only the child's fields, or the flat fields (the emit-ts differential decides) |
| `--emit-dts` | [`src/interop-dts.ts`](../../src/interop-dts.ts) | the same choice, checked by the d.ts check in `tests/run.js` |
| C header | [`src/interop-header.ts`](../../src/interop-header.ts) | B as a flat struct whose leading members match A's |
| `--dump` | [`src/dump.ts`](../../src/dump.ts) | the parent as well as the implemented list |

Typed JSON (`nish/json-typed`): an A that holds a B encodes A's fields, as it does for a class implementer today. If Node's encoding would differ, refuse the encode with the NL3055 logic and a case.

## S1 Docs

- [`docs/LANGUAGE.md`](../../docs/LANGUAGE.md):
  - Rewrite the refusal sentence in "Interfaces and object literals" (near line 7175) as the rule, with its tests.
  - Update the generic-interfaces note (near 4012) to say only the generic form is refused until S2.
  - Update the line near 19339.
  - Amend "This is the only widening in the language" to name `extends`.
  - Amend "no structural subtyping (except `implements`)" near line 150.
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
- `tests/cases/reject_iface_extends` is retired or rewritten to one of the refusals that remain. Grep for its name.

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

### Decision needed

How does a variant name its tag when the base holds it?

- **(a) Narrowing only for the tag (recommended).** A variant may redeclare exactly one parent field: the first one, if the parent declares it as the enum type and the child as a member of that enum. The tag stays the first field, so the layout is unchanged and TypeScript-shaped code ports as written.
- **(b) The base has no tag.** The base holds only the shared fields, and each variant declares its own tag first. That reorders the layout, so the base would no longer be a prefix. This option probably reduces to refusing it, and the port flattens these by hand.
- **(c) Defer.** Variants cannot extend at all, and S3 is cancelled.

Default if unanswered: (a).

## Out of scope

- Class `extends`, `super` and method inheritance.
- Intersections (`A & B`) and multiple parents.
- Downcasts, `instanceof` and structural assignability.
- Inheriting WP60 method signatures, unless WP60 S1 has landed (see Approach).

## Verification

Per stage, before pushing:

```bash
node tests/run.js <section of each new case>
node tests/run.js performance
WASI_SYSROOT=/usr node tests/run.js wasi
npm run check
npm run lint
npm run lint:dead
node docs/check-links.mjs
node scripts/gen-diagnostic-codes.mjs --check
NISH=build/nish bash docs/cookbook/regen.sh --check
node scripts/gen-reference.mjs --check
node tests/self/goldens.js --update
```

Run nish-cmp too, with `--no-sidecars` for any wasm32 program. The full suite is CI's nine shards.
