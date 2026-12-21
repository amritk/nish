---
name: WP18 — generics by monomorphisation
overview: Generics landed; four items were put off on purpose, each with a trigger that would reopen it. They stay deferred until the trigger fires.
spec: docs/wp18-generics.md
priority: 80
labels: [deferred]
issue: 1975
stages:
  - id: g-return-inference
    title: WP18 G9 — infer a type parameter that appears only in the return type
    goal: A factory whose type parameter appears only in its return type infers it from the contextual type instead of being refused at the declaration.
    verification: node tests/run.js generics && npm run check && npm run lint
    status: pending
    labels: [deferred]
    issue: 1981
    todos:
      - id: g9-infer
        content: Infer a return-only type parameter from the contextual type in src/checker/generics.ts — see WP18 G9
        status: pending
  - id: g-explicit-type-args
    title: WP18 G10 — explicit type arguments at a call, f<i32>(x)
    goal: f<i32>(x) parses and instantiates, using a restartable lexer and a save/restore cursor in the parser.
    verification: node tests/run.js generics && npm run check && npm run lint
    status: pending
    labels: [deferred, needs-decision]
    issue: 1983
    todos:
      - id: g10-parser
        content: Add a save/restore cursor in src/syntax/parser.ts that tells f<i32>(x) from (f < i32) > (x) — see WP18 G10
        status: pending
  - id: g-differential
    title: WP18 G11 — a differential rewrite of generic bodies against Node
    goal: The differential rewriter emits one JavaScript function per instantiation, driven by the checker's typed output.
    verification: node tests/run.js differential && npm run lint
    status: pending
    labels: [deferred]
    issue: 1985
    todos:
      - id: g11-rewriter
        content: Drive the rewriter from stage1's per-instantiation types in tests/differential — see WP18 G11
        status: pending
  - id: g-imported-interface
    title: WP18 G12 — a class implementing an interface imported from another module
    goal: A class may implement an imported interface, with the resolved StructInfo recorded beside each implements name.
    verification: node tests/run.js link && node tests/run.js generics && npm run check && npm run lint
    status: pending
    labels: [deferred]
    issue: 1987
    todos:
      - id: g12-implements
        content: Lift the NL2079 refusal and record StructInfo in implementsDeclaration in src/checker/generics.ts — see WP18 G12
        status: pending
---

# WP18 — generics by monomorphisation

## Context
Generic functions, classes, interfaces, constraints, generic methods, whole-program instantiation and discriminated unions have landed. See [the design note](../../docs/wp18-generics.md). All four stages below are deferred on purpose; [§16](../../docs/wp18-generics.md#16-wp18-is-closed-what-stays-deferred) says what reopens each. Stage ids G9 to G12 are this plan's numbering.

## WP18 G9 — infer a type parameter that appears only in the return type
Today refused at the declaration ([§2a](../../docs/wp18-generics.md#2-the-surface-what-is-written), §14 question 1). Trigger: the first container library written against generics needs a factory in more than two places.

## WP18 G10 — explicit type arguments at a call, f<i32>(x)
Refused on a parser ground: one token of lookahead cannot tell `f<i32>(x)` from `(f < i32) > (x)`. Trigger: evidence that inference is too weak in practice, which pays for a restartable lexer and save/restore cursor.

The refusal is already a named rule, not a parse error. The checker recognises the shape (`src/checker/expressions.ts:1536`) and gives the rewrite. With the seed (nish 0.73.0), `function id<T>(x: T): T { return x; } const a: i32 = id<i32>(5);` exits 1 with "Type arguments are not written at a call site in Nish: `T` is inferred from the arguments, so write `id(...)`", and `id(5)` compiles. Building G10 would make `id<i32>(5)` and `id(5)` two spellings of one call. Every program that writes the long form also compiles with the short one, so the stage adds a spelling and no program. WP93 already relies on the rule: its design note says "Nish writes no type arguments at a call site" (`docs/wp93-closures.md:101`). The case G10's trigger is about, a type parameter no argument mentions, is G9's. Today it is refused at the declaration ("Cannot infer `T` for `make` … give `make` a parameter that mentions `T`", seed, exit 1).

### Decision — whether G10 stays open

1. **Close G10 (Recommended).** The call-site form stays refused for good, with the message above. A type parameter inference cannot reach is G9's question, answered from the context, not with a second spelling. The issue closes as not planned, and §16 item 2 of the note says so.
2. **Keep G10 deferred** on its trigger, as written: a restartable lexer and a save/restore cursor in `src/syntax/parser.ts`, and then two spellings of every generic call.

Default if skipped: option 1.

## WP18 G11 — a differential rewrite of generic bodies against Node
Each instantiation rewrites differently (`i32` wraps, `f64` does not), so one JS function per instantiation is needed, from stage1's typed output ([wp19 §6](../../docs/wp19-stage0-retirement.md)). Until then the fuzzer's seed-versus-HEAD comparison and golden round trips cover generics. Trigger: a stage1-typed rewriter.

## WP18 G12 — a class implementing an interface imported from another module
NL2079 (`Shape` is not a declared interface) is relied on by the constraint check and by the class-to-interface conversion (#173); both fail closed, so lifting it alone would reject an imported constraint. Trigger: a program that needs it.
