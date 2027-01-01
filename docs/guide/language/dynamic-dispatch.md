# Dynamic dispatch

A method call normally names one function, decided when the program is
compiled. Sometimes the class is only known at run time: a shape read from a
file, a backend picked by a flag. `Dyn<Shape>`, from `nish:dyn`, holds an
instance of any class that implements `Shape`, and a method call on it runs
the method of whichever class it holds. The normative rules are in the
reference's
[Dynamic dispatch](../../reference/language/declarations.md#dynamic-dispatch-dyni)
section.

## Choosing a class at run time

Declare the methods in an interface, write `implements` on each class, and
use `Dyn<Shape>` as the type of the variable, parameter or return:

<!-- nish:ok -->
```ts
import { Dyn } from "nish:dyn";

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

const make = (kind: string, size: f64): Dyn<Shape> => {
  if (kind === "square") {
    return new Square(size);
  }
  return new Strip(size);
};

const describe = (s: Dyn<Shape>): string => `area ${s.area()}`;

export const main = (): i32 => {
  let s = make("square", 3);
  console.log(describe(s));   // area 9
  s = make("strip", 5);
  console.log(describe(s));   // area 5
  return 0;
};
```

An instance converts by itself where a `Dyn<Shape>` is expected; there is
nothing to wrap or cast. `===` and `!==` between two of them ask whether they
hold the same object.

Declare the classes a `Dyn<Shape>` can hold in the same module as `Shape`: [a
class elsewhere](#interfaces-in-a-library) is refused, or may not link. The
functions that take or return a `Dyn<Shape>` can be in other modules only when
nothing outside the program can call them: in a native `--link` build that
declares no C function and writes no C header, TypeScript declarations or
Node-API module. In any other build, WebAssembly included, an exported function
that takes or returns a `Dyn` is refused (`NL2936`).

## `Dyn<Shape>` or `<T extends Shape>`

Both call an interface's methods. The difference is when the class is known:

| | `<T extends Shape>(s: T)` | `(s: Dyn<Shape>)` |
| --- | --- | --- |
| The class is chosen | when the program is compiled | when it runs |
| One variable can hold different classes | no | yes |
| `s.area()` compiles to | a direct call | a `switch` over classes, each arm a direct call |
| The function is compiled | once per class it is called with | once |

Prefer `<T extends Shape>` when each call has one class. Reach for `Dyn<Shape>`
when one variable must hold any of several.

The `switch` lists classes the program converts to `Dyn<Shape>`. Where the
compiler can follow which of them reach a call, it leaves the others out;
where it cannot, for example after an `await`, it lists them all. There is no
vtable and no field added to the object. A `switch` over more than eight
classes still compiles, with warning NL9031.

A `switch` you write by hand on a `kind` field is faster in one case we
measured: a hot loop that picks one of two classes for every call, following a
stored pattern that repeats. The `Dyn` version of that loop took about 12%
longer. If a loop like that matters to your program, time both.

## Where a `Dyn` can be

A `Dyn<Shape>` lives in a local, a parameter or a return. Storing one in a
field, an array, a `Map` or a `Result` is refused (`NL2935`):

<!-- nish:err NL2935 -->
```ts
import { Dyn } from "nish:dyn";

interface Shape {
  area(): i32;
}

class Square implements Shape {
  side: i32 = 2;
  area(): i32 {
    return 4;
  }
}

class Scene {
  first: Dyn<Shape>;
  constructor(first: Dyn<Shape>) {
    this.first = first;
  }
}

export const main = (): i32 => new Scene(new Square()).first.area();
```

To keep a list of mixed kinds, give each class a `kind` field and
`switch` on it, or use a [discriminated union](unions.md). A
`Dyn<Shape> | null` is refused too. So is passing one to C or to a generic
function's `T` parameter, and so is taking or returning one in a function the
host calls. An arrow stored as a value cannot read one (`NL2888`).

Only the interface's methods are reachable through a `Dyn<Shape>`. To read a
field, add a method that returns it.

## Interfaces in a library

A library can export an interface, the classes that implement it and the
functions over them. Your program can make those classes, pass them around as
a `Dyn<Shape>` and write its own functions over them. Do not add a class of your
own to the library's interface. One that is not generic is refused:

<!-- nish:ok -->
```ts shapes.ts
export interface Shape {
  area(): i32;
}

export class Square implements Shape {
  side: i32 = 2;
  area(): i32 {
    return 4;
  }
}

export const areaOf = <T extends Shape>(s: T): i32 => s.area();
```

<!-- nish:err NL2079 -->
```ts app.ts
import { areaOf, Shape, Square } from "./shapes.ts";

class Dot implements Shape {
  area(): i32 {
    return 1;
  }
}

export const main = (): i32 => areaOf(new Square()) + areaOf(new Dot());
```

Leaving `implements` out does not help: both `<T extends Shape>` and
`Dyn<Shape>` ask for a class that declares it. Nor does a generic class, such
as `Dot<T>`: the compiler accepts some of them, and some of those programs then
fail to link.

### Adding a class of your own

Declare your own interface, and wrap each library class you need in a class
that implements it:

<!-- nish:ok -->
```ts shapes.ts
export class Square {
  side: i32 = 2;
  area(): i32 {
    return 4;
  }
}
```

<!-- nish:ok -->
```ts app.ts
import { Dyn } from "nish:dyn";
import { Square } from "./shapes.ts";

interface Form {
  area(): i32;
}

class SquareForm implements Form {
  inner: Square;
  constructor(inner: Square) {
    this.inner = inner;
  }
  area(): i32 {
    return this.inner.area();
  }
}

class Dot implements Form {
  area(): i32 {
    return 1;
  }
}

const areaOf = (s: Dyn<Form>): i32 => s.area();

export const main = (): i32 => {
  console.log(`${areaOf(new SquareForm(new Square()))}`); // 4
  console.log(`${areaOf(new Dot())}`);                    // 1
  return 0;
};
```

### Writing a library

- If callers need to bring their own behaviour, export a function that takes a
  function, such as `(area: () => i32)`, instead of an interface with methods. A
  caller passes `() => dot.area()`, where `dot` is a `const` or a parameter: an
  arrow passed this way cannot read a `let` or `this`.
- If the library's own classes are the whole set, export functions that take
  `<T extends Shape>`. An exported function with a `Dyn<Shape>` in its
  signature ties every program that imports the module to the native `--link`
  build described [above](#choosing-a-class-at-run-time).

## Converting where the object is made

A plain `Shape` does not know which class it came from, so it cannot become a
`Dyn<Shape>`:

<!-- nish:err NL2934 -->
```ts
import { Dyn } from "nish:dyn";

interface Shape {
  area(): i32;
}

class Square implements Shape {
  side: i32 = 2;
  area(): i32 {
    return 4;
  }
}

const areaOf = (s: Dyn<Shape>): i32 => s.area();

export const main = (): i32 => {
  const plain: Shape = new Square();
  return areaOf(plain);
};
```

Write `const s: Dyn<Shape> = new Square()` instead, and pass that on.

## When one class keeps its argument

An object that nobody keeps can stay on the stack. If one class's method
stores the object it is given and another's only reads it, a call through a
`Dyn` that could reach either would have to allocate for both. The compiler
refuses the call and names the class that keeps the object:

<!-- nish:err NL2938 -->
```ts
import { Dyn } from "nish:dyn";

class Point {
  x: i32;
  constructor(x: i32) {
    this.x = x;
  }
}

interface Sink {
  put(p: Point): i32;
}

class Count implements Sink {
  put(p: Point): i32 {
    return p.x;
  }
}

class Last implements Sink {
  last: Point = new Point(0);
  put(p: Point): i32 {
    this.last = p;
    return 0;
  }
}

const send = (s: Dyn<Sink>): i32 => s.put(new Point(1));

export const main = (): i32 => send(new Count()) + send(new Last());
```

Call the class that keeps the object directly, or have its method copy the
fields it needs instead of the object.
