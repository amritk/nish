# Classes and interfaces

A class is a record with a constructor and methods; an interface is a record
of fields that may also name the methods its classes have. Neither has a hidden header, a vtable or a parent: a class
is laid out exactly as the same struct would be in C. The normative rules are
in the reference's [Classes](../../reference/language/declarations.md#classes) and
[Interfaces and object literals](../../reference/language/declarations.md#interfaces-and-object-literals)
sections.

## Classes

<!-- nish:ok -->
```ts
class Counter {
  name: string;
  count: i32 = 0;

  constructor(name: string) {
    this.name = name;
  }

  bump(by: i32): boolean {
    const count = this.count;
    if (by < 0 || by > 1000 || count > 1000000) {
      return false;
    }
    this.count = count + by;
    return true;
  }

  describe(): string {
    return `${this.name}: ${this.count}`;
  }
}

export const main = (): i32 => {
  const c = new Counter("clicks");
  c.bump(2);
  c.bump(3);
  console.log(c.describe());   // clicks: 5
  return 0;
};
```

`bump` tests a local copy of the field, not `this.count` itself: the compiler
reads a test of a local, and that test is what proves the sum fits an `i32`.

**Every field has a type annotation.** A field initializer, like
`count: i32 = 0`, `items: i32[] = []`,
`seen: Map<string, i32> = new Map<string, i32>()` or `id: i32 = nextId()`, may
be any expression that reads neither `this` nor the constructor's parameters or
locals; one that does goes in the constructor. Initializers run before the
constructor body, in declaration order, and each object gets its own array, map
and child (the example below). A field holding a `Secret` takes only a literal,
and a `new` of a handle class or a C struct layout goes in the constructor.

An initializer that constructs its own class again is refused: it would never
end. If an exported class has no constructor, or is generic, and a literal
initializer constructs another class, export that class too: another module's
`new` of the exported class runs the initializer.

**Every field holds a value when the constructor returns.** The compiler
checks this, and refuses a read of `this.f` (or a method call on `this`)
before every field is assigned. A class with no constructor initialises
every field in its declaration.

**At most one constructor.** `constructor(public x: i32)` shorthand is not
supported: declare the field and assign it.

**Methods need a return type**, and `this` is valid only inside a method or
the constructor.

**`===` on two objects is identity**, never a comparison of their fields.

`public`, `private` and `protected` are accepted and ignored. `static`
members, getters and setters are not supported: use a module `const` or a
top-level function, and a plain method.

Two objects of a class with `[]` and `new` initializers share nothing:

<!-- nish:ok -->
```ts
class Leaf {
  value: i32;
  constructor(value: i32) {
    this.value = value;
  }
}

class Bag {
  items: i32[] = [];
  first: Leaf = new Leaf(7);
}

export const main = (): i32 => {
  const a = new Bag();
  const b = new Bag();
  a.items.push(1);
  a.first.value = 8;
  console.log(`${a.items.length} ${b.items.length}`);   // 1 0
  console.log(`${a.first.value} ${b.first.value}`);     // 8 7
  return 0;
};
```

## `readonly`

A `readonly` field is assigned in its own class's constructor and nowhere
else:

<!-- nish:err NL2181 -->
```ts
class Account {
  readonly id: i32;
  balance: i32 = 0;
  constructor(id: i32) {
    this.id = id;
  }
}

export const main = (): i32 => {
  const a = new Account(7);
  a.id = 8;
  return 0;
};
```

## Interfaces and object literals

An interface describes a record by its fields. You create one
with an object literal, which takes its type from where it is written (an
annotation, a parameter, a return type) and must set every field exactly
once, except one with a default:

<!-- nish:ok -->
```ts
interface Point {
  x: i32;
  y: i32;
}

const corner = (a: Point, b: Point): Point => ({ x: a.x, y: b.y });

export const main = (): i32 => {
  const p: Point = { x: 1, y: 2 };
  const q = corner(p, { x: 10, y: 20 });
  console.log(`${q.x} ${q.y}`);   // 1 20
  return 0;
};
```

A number or `[]` written in the literal takes its field's type, so
`{ volume: 1 }` fills an `f64` field and `{ marks: [] }` an array one. Nothing is converted: `2.5` for
an `i32` field is refused.

Behaviour that belongs to an interface is a top-level function that takes
it, as `corner` does here, or a [method signature](#method-signatures) its
classes define. An object literal has fields only: no methods and no computed
keys, so an interface that declares methods is made only by `new` of a
class. It may spread another record into itself, as the next
section shows.

### A field with a default

A class field marked `?` may be given a default with `=`. An object literal
can then leave that field out, and it holds the default; one it sets, by
name or through a spread, keeps the value it was given. This is how an
options record reads at the call: a caller writes only the options it
changes.

<!-- nish:ok -->
```ts
class Format {
  width?: i32 = 8;
  fill?: string = " ";
  text: string = "";
}

const pad = (f: Format): string => {
  let out = f.text;
  while (out.length < f.width) {
    out = f.fill + out;
  }
  return out;
};

export const main = (): i32 => {
  console.log(pad({ text: "42" }));
  console.log(pad({ text: "42", fill: "0" }));
  return 0;
};
```

The `?` does not make the field `undefined`: it always holds a value, the
default unless the literal set it, so `f.width` above is an `i32`. TypeScript
reads the same source differently: under `tsc --strict` the field is
`i32 | undefined`, and `out.length < f.width` is an error (TS18048). Code
that must also check under `tsc` writes the read `f.width!` (see
[Asserting a default field](#asserting-a-default-field) below). `nish --emit-ts` keeps the `?`
and writes every default a literal left out, so the program behaves the same
under Node. A field without `?` must still be named
in every literal, even with an initializer, since that initializer is what
`new` stores. The default is a literal: a number, a string, `true`, `false`
or `null`. Each literal that leaves the field out stores that same value, so
an array, a `new` or a call, which would be one shared object or would run
at every literal, is refused (NL2849):

<!-- nish:err NL2849 -->
```ts
class Batch {
  items?: i32[] = [];
}
```

`--emit-ts` fills the defaults into each literal that left them out, so the
program reads the same values under Node.

### Asserting a default field

Since the field always holds a value, Nish accepts TypeScript's non-null
assertion on its read: `f.width!` is the same `i32` as `f.width`, compiles
to the same code, and tells `tsc --strict` what Nish already knows, so the
source checks under both. `nish --emit-ts` keeps the `!`.

<!-- nish:ok -->
```ts
class Format {
  width?: i32 = 8;
  text: string = "";
}

const fits = (f: Format): boolean => f.text.length <= f.width!;

export const main = (): i32 => {
  console.log(`${fits({ text: "42" })}`);
  return 0;
};
```

The `!` is accepted only where Nish can prove the value is there: a read,
with `.`, of an optional field that has a default. Anywhere else it would
be a promise the compiler cannot check, so it is refused, and a nullable
value is narrowed with `=== null` instead:

<!-- nish:err NL2850 -->
```ts
class Node {
  value: i32 = 0;
}

const valueOf = (n: Node | null): i32 => n!.value;
```

### A record type always has a name

If you are coming from TypeScript, you may reach for an inline object type,
or a `type` alias of one. Nish has neither: every type you write is a name,
and the parser stops at the `{`:

<!-- nish:err NL0001 -->
```ts
const getX = (p: { x: i32 }): i32 => p.x;

export const main = (): i32 => {
  return getX({ x: 1 });
};
```

`type Point = { x: i32; y: i32 }` is refused with the same message,
`` expected a type name, found `{` ``, because a `type` alias only gives a
second name to a type that already exists. Declare the shape once as an
interface, as the first example in this section does with `Point`, and name
it wherever the type is written. Nish tells records apart by their
declaration rather than their fields, so two interfaces with the same fields
are still two different types.

A literal can also stand for a class without methods. A class
with methods is different: it is made only by `new`. Compiled, a literal
would get the class's methods, but under Node it is a plain object, and
calling a method on it throws. So the compiler refuses it with NL2556:

<!-- nish:err NL2556 -->
```ts
class Counter {
  n: i32;
  constructor(n: i32) {
    this.n = n;
  }
  get(): i32 {
    return this.n;
  }
}

export const main = (): i32 => {
  const c: Counter = { n: 5 };
  return c.get();
};
```

The message names the remedy — `` `Counter` has methods, so it is made only
by `new`: ... Write `new Counter(...)` `` — and the fix is
`const c = new Counter(5)`.

## Object spread

`{ ...base, x: 1 }` copies every field of `base` into the new literal, then
sets the fields written after it. It compiles to the same code as writing
each field out (`{ x: 1, y: base.y }`), so it costs nothing extra:

<!-- nish:ok -->
```ts
interface Style {
  color: string;
  width: i32;
  dashed: boolean;
}

export const main = (): i32 => {
  const base: Style = { color: "red", width: 2, dashed: false };
  const dashed: Style = { ...base, dashed: true };
  console.log(`${dashed.color} ${dashed.width} ${dashed.dashed}`);   // red 2 true
  return 0;
};
```

Entries run in the order they are written, each spread once, and a later
entry wins over an earlier one. Like any object literal, the literal needs a
type from where it is written, and must end up setting every field of it.

A spread is accepted only where it means the same thing natively and under
Node, so the compiler refuses:

- a literal with no declared type (`const o = { ...s }`) — annotate it;
- a source that may be `null` — narrow it with `if (s !== null)` first;
- a union source, whose fields depend on which variant it holds;
- a source with a field the target does not declare, which Node would keep
  on the object — this includes an interface value that may hold a class
  with more fields than the interface lists;
- a field whose type differs between the two, such as `i32` into `i64`;
- a field set by name *before* a spread that overwrites it — move it after.

<!-- nish:err NL2709 -->
```ts
interface Point {
  x: i32;
  y: i32;
}

export const main = (): i32 => {
  const p: Point = { x: 1, y: 2 };
  const q = { ...p, x: 3 };
  return q.x;
};
```

A class instance spreads its fields and none of its methods, as it does under
Node; the target must be a type with fields alone. The full rules are in
[LANGUAGE.md → Interfaces and object
literals](../../reference/language/declarations.md#interfaces-and-object-literals).

## `implements`

`class C implements I` says that `C`'s first fields are exactly `I`'s
fields, in the same order and with the same types; `C` may add more after
them. A `C` is then accepted anywhere an `I` is expected. This is the only
widening between class and interface types, and it goes one way: nothing
turns an `I` back into a `C`.

<!-- nish:ok -->
```ts
interface Shape {
  width: i32;
  height: i32;
}

class Rect implements Shape {
  width: i32;
  height: i32;
  constructor(width: i32, height: i32) {
    this.width = width;
    this.height = height;
  }
}

class Frame implements Shape {
  width: i32;
  height: i32;
  border: i32;
  constructor(width: i32, height: i32, border: i32) {
    this.width = width;
    this.height = height;
    this.border = border;
  }
}

const area = (s: Shape): i64 => toI64(s.width) * toI64(s.height);

export const main = (): i32 => {
  console.log(`${area(new Rect(3, 4))}`);        // 12
  console.log(`${area(new Frame(5, 5, 1))}`);    // 25
  return 0;
};
```

The order matters: a class whose fields match the interface's in some other
order, or that has them after a field of its own, is refused, because the
interface reads each field at a fixed offset.

Declare a class in the same module as the interface it implements. Where another
of your modules or a library declares the interface, a class that is not generic
is refused (`NL2079`, or `NL2137` for a generic interface). Do not rely on a
generic class there: some are accepted and then fail to link. `Error`, and `Compact` and
`Wide` from [`nish:compact`](compact-classes.md), are the compiler's own, and a
class in any module can implement them.
[Interfaces in a library](dynamic-dispatch.md#interfaces-in-a-library) shows
what to write instead.

## Method signatures

An interface may also list methods, as signatures with typed parameters, a
return type and no body. Each class that `implements` it must define every
one, taking and returning the same types. A generic function constrained by
the interface, `<T extends Shape>`, can then call them:

<!-- nish:ok -->
```ts
interface Shape {
  area(): f64;
}

class Square implements Shape {
  side: f64;
  constructor(side: f64) {
    this.side = side;
  }
  area(): f64 {
    return this.side * this.side;
  }
}

class Strip implements Shape {
  long: f64;
  constructor(long: f64) {
    this.long = long;
  }
  area(): f64 {
    return this.long;
  }
}

const twice = <T extends Shape>(s: T): f64 => s.area() * 2;

export const main = (): i32 => {
  console.log(`${twice(new Square(3))}`);   // 18
  console.log(`${twice(new Strip(5))}`);    // 10
  return 0;
};
```

Each call of `twice` is compiled for one class, so `s.area()` is a direct
call of that class's `area`: a signature adds no table, tag or field to the
record. That is also why the call needs the type parameter. On a plain
`Shape` there is no class to call, and the compiler says so:

<!-- nish:err NL2907 -->
```ts
interface Shape {
  area(): i32;
}

export const measure = (s: Shape): i32 => s.area();
```

When the class is only known at run time, write `Dyn<Shape>` instead of
`Shape`: see [Dynamic dispatch](dynamic-dispatch.md).

A signature is plain: no `get`/`set`, `static`, `readonly`, `?` or type
parameters of its own. `nish --emit-ts` prints it unchanged, since it is
already TypeScript.

## Why there is no inheritance

`class B extends A` and `super` are refused in every form. Without
inheritance, a method call on a class names exactly one function, so the
compiler calls it directly — or inlines it — and an object needs no vtable
or type tag. It also means no hidden behaviour: what a method does is
written in its own class.

What `extends` usually buys you has a direct replacement:

- **Shared fields** — declare them in an interface, repeat them as the first
  fields of each class, and write `implements`.
- **Shared behaviour** — a top-level function over the interface, like
  `area` above, or a method signature each class defines, called through
  `<T extends Shape>`.
- **One variable that may hold any of several classes** —
  [`Dyn<Shape>`](dynamic-dispatch.md), which picks the method at run time.
- **Shared code with a different type inside** — a generic class or function;
  see [Generics](generics.md).

<!-- nish:err NL2278 -->
```ts
class Animal {
  name: string = "";
}

class Dog extends Animal {
  barks: boolean = true;
}
```

There is no `instanceof` and no downcast either: a value's type is the one
it was declared with. Where a function needs to tell kinds of thing apart,
store the kind in a field — a numeric `enum` is the usual choice, and a
`readonly` field of an [enum member type](types.md#enum-member-types) fixes
it for every object of a class — and `switch` on it. A
[discriminated union](unions.md) of such classes holds any one of them and
reads that field to tell which.
