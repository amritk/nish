# Arrays and strings

An array holds values of one type and can grow; a string is immutable
bytes, usually UTF-8 text. Both have a short, fixed list of methods — far
fewer than in JavaScript — and both are bounds-checked. The normative rules are in the
reference's [Array literals](../../reference/language/expressions.md#array-literals),
[Element access](../../reference/language/expressions.md#element-access),
[Arrays and strings as receivers](../../reference/language/builtins.md#arrays-and-strings-as-receivers)
and [Template literals](../../reference/language/expressions.md#template-literals) sections.

## Arrays

`T[]` (or `Array<T>`) is an array of `T`. A literal's elements must all have
one type, and an empty literal `[]` needs a type to take from its context.
By default the compiler refuses a program that may panic, so the examples
here carry the guards it reads: `i < xs.length` before an index,
`xs.length > 0` before a `pop`,
`start >= 0 && start <= end && end <= xs.length` before a `slice` or a
`String.fromBytes`, and arithmetic that is bounded or done in a wider type.
Two build with
[`--allow-panics`](../using-nish/cli.md#asking-what-a-program-can-do) instead:
the one that shows an index panic, and the module storage one, since no guard
proves an index into module storage yet:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  const primes = [2, 3, 5, 7];          // i32[]
  primes[0] = 1;                        // in range: the literal has four elements
  primes.push(11);
  if (primes.length > 0) {
    const last = primes.pop();          // 11
    console.log(`${primes.length} ${last}`);                  // 4 11
  }
  console.log(`${primes.indexOf(5)} ${primes.indexOf(1)}`);   // 2 0
  console.log(`${primes.includes(5)} ${primes.includes(4)}`); // true false

  const names: string[] = [];           // [] needs the annotation
  names.push("ada");
  names.push("grace");
  console.log(names.join(", "));                              // ada, grace
  return 0;
};
```

Those — `length` (read-only), `push`, `pop`, `indexOf`, `includes` and `join`
(on a `string[]` only) — with `set` and `fill` on arrays of numbers, `sort`,
`map`, `filter`, `forEach`, `some`, `every`, `find`, `findIndex`, `reduce` and
`slice` (below), are every array method there is. There is no spread. Write the
loop, or a function that takes
[a function argument](functions.md#passing-a-function-to-a-function).

`indexOf` and `includes` compare as `===` does, and `includes` also finds a
`NaN`, as in JavaScript. `includes` takes no index to start from (NL2955). An
array of an `interface` that no class implements holds copies of its records, so
after `ps.push(p)` neither one finds `p`. An array of a `class`, or of an
interface a class implements, holds the object itself, so both do. A generic
interface is judged per instantiation: a class that implements `Box<i32>` leaves
a `Box<string>[]` holding copies.

`const` fixes the binding, not the contents: `primes.push(11)` and
`primes[0] = 1` above are fine on a `const`, and `primes = []` would not be.
Declare a parameter `readonly T[]` to promise the function writes nothing
into it.

### Sorting

`xs.sort(cmp)` sorts the array in place and answers it. The comparator says
how two elements compare: a negative number puts `a` first, a positive one
puts `b` first, and zero keeps them in the order they had — the sort is
stable, so the result is exactly the one Node gives.

<!-- nish:ok -->
```ts
class Score {
  name: string;
  points: i32;
  constructor(name: string, points: i32) {
    this.name = name;
    this.points = points;
  }
}

// Most points first.
const byPoints = (a: Score, b: Score): number =>
  a.points > b.points ? -1 : a.points < b.points ? 1 : 0;

export const main = (): i32 => {
  const xs: i32[] = [5, -2, 9, 0];
  xs.sort((a, b) => (a > b ? 1 : a < b ? -1 : 0));
  console.log(xs.map((x) => `${x}`).join(" "));     // -2 0 5 9

  const board: Score[] = [new Score("ada", 3), new Score("bo", 7), new Score("cy", 3)];
  board.sort(byPoints);
  console.log(board.map((s) => s.name).join(" "));  // bo ada cy
  return 0;
};
```

To sort strings, pass `collateCompare` from
[`nish/collate`](../using-nish/standard-library.md#nishcollate):
`names.sort(collateCompare)` puts them in the order people expect of words.

Three things are refused where JavaScript would do something surprising or
Nish cannot follow:

- `xs.sort()` with no comparator. JavaScript compares the elements as
  strings, so `[10, 9].sort()` is `[10, 9]`; Nish asks you to write
  the comparator, `xs.sort((a, b) => (a > b ? 1 : a < b ? -1 : 0))`.
- Sorting a `readonly T[]`, or `process.argv`.
- A comparator that reads a `let` of the function it is written in. It may
  read that function's `const` locals and parameters, as any arrow argument
  may ([Functions](functions.md)): `xs.sort((a, b) => (a > b ? dir : a < b ? -dir : 0))`
  with a `const dir`. Bind a `let` to a `const` before the call.

The comparator compares rather than subtracts. `(a, b) => a - b`, the usual
JavaScript one, is checked `i32` arithmetic that nothing bounds: on elements
more than `2^31 - 1` apart, such as `[2147483647, -1]`, it overflows, so the
compiler refuses it by default, and under `--allow-panics` it panics with
`attempt to subtract with overflow`. An array holding
`NaN`, or a comparator that is not a consistent order, sorts to some
permutation of its elements, which, as in JavaScript, need not be Node's.

Each comparator compiles to its own copy of the sort, with the comparator
called directly in the inner loop. A sort uses one temporary copy of the
array, given back before `sort` returns, so sorting in a loop does not grow
memory.

### `map`, `filter` and `slice`

`map`, `filter`, `forEach`, `some`, `every`, `find` and `findIndex` take a
callback, which gets the element, or the element and its index, as in
TypeScript. [`reduce`](#reduce) and [`find`](#find) have sections below.
`slice` copies a range into a new array.

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  const xs: i32[] = [3, 8, 1, 6];
  const middle = xs.slice(1, 3);                  // [8, 1]
  const doubled = xs.map((x) => toI64(x) * 2);    // [6, 16, 2, 12]: i64, where twice an i32 fits
  const big = xs.filter((x) => x > 2);            // [3, 8, 6]
  const labels = xs.map((x, i) => `${i}:${x}`);
  console.log(`${middle.length} ${doubled.length} ${big.length}`); // 2 4 3
  console.log(labels.join(" "));                            // 0:3 1:8 2:1 3:6
  console.log(`${xs.some((x) => x > 7)} ${xs.every((x) => x > 0)}`); // true true
  console.log(`${xs.findIndex((x) => x === 1)}`);           // 2
  return 0;
};
```

The callback follows the comparator's rule above: a top-level function, or an
arrow that reads only `const` locals and parameters. Each callback compiles to
its own loop that calls it directly. Two things differ from JavaScript:

**A callback takes at most the element and its index.** JavaScript passes the
array as well; read the array you called the method on instead.

**`slice` checks its range**, as string `slice` does:
`xs.slice(start, end)` needs `0 <= start <= end <= xs.length`. A guard that
says so, `if (start >= 0 && start <= end && end <= xs.length)`, proves it to
the compiler; a call nothing proves is refused by default, and under
`--allow-panics` a bad range stops the program. A negative
index does not count from the end, and an end past the length is not
clamped. `xs.slice()` copies the whole array, and `xs.slice(start)` copies
from `start` to the end. The range check is the caller's: `--emit-panics`
lists it at your call, so a call you proved shows no unproven
`std/array.ts` site, and one you did not shows its own.

`map`, `filter` and `slice` each build a new array, and `sort` reorders the
whole array in place, so the compiler warns where that work is thrown away or
done again on every pass of a loop. The warnings are advice, not refusals, and
`--no-warn-performance` silences them:

- **`xs.filter(f).length`** (NL9023) builds an array of the matches only to
  count them. Count them with an `i32` in a `for...of` loop instead.
- **`xs.map(f).filter(g)`** (NL9024) builds a whole array that `filter` walks
  once and drops. Do both steps in one `for...of` loop that pushes each
  result.
- **`const c = xs.slice()` inside a loop** (NL9026), when the pass changes
  neither `c` nor `xs`, copies all of `xs` every time. Read `xs` where it
  stands, or copy it once above the loop.
- **`xs.sort(cmp)` inside a loop** (NL9027), when the loop does not assign
  `xs`, sorts all of the same array again on every pass. Sort it once after
  the loop, or keep it in order as it grows by inserting each element where a
  binary search puts it.
- **`xs.includes(x)` inside a loop** (NL9033), when `xs` is a local or a
  parameter declared outside the loop and the loop only reads its elements by
  index or pushes to it, searches it from the start on every pass. Build a `Set` of the
  elements once before the loop and ask `has`; where the loop pushes, `add` to
  the set as well.

NL9033 looks only at the name `xs`: if the loop also changes the array through
another name or a function, keep the search. Not every such search is reported:
one of a module's `const`, of a field such as `this.items`, or of an array the
innermost loop also walks with `for...of` or passes to a function is not, though
it costs the same.

### `reduce`

`xs.reduce(f, init)` folds an array into one number or one `boolean`. It starts
from `init`, and each answer of the callback becomes the accumulator that the
next call gets:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  const prices: f64[] = [1.5, 2.25, 4];
  const total = prices.reduce((sum, p) => sum + p, 0);
  const weighted = prices.reduce((sum, p, i) => sum + p * toF64(i), 0);
  const allPaid = prices.reduce((ok, p) => ok && p > 0, true);
  console.log(`${total} ${weighted} ${allPaid}`);  // 7.75 10.25 true
  return 0;
};
```

- **The first value is required** (NL2950). Without one, JavaScript throws on an
  empty array. Here an empty array answers `init`.
- **The accumulator is a number or a `boolean`** (NL2945). To build a string, an
  array or an object, write a `for...of` loop.
- **The accumulator has the type of `init`.** A literal such as `0` takes the
  element type of an `f64[]`, an `i32[]` or an `i64[]`. Over any other array it
  is a plain `number`, so to sum an `f64` field of records, start from a typed
  constant: `const zero: f64 = 0`.
- **The callback takes at most three parameters**: the accumulator, the element
  and the index (NL2947).

The sum above is `f64`, which does not overflow. An `i32` sum can, and that
check is at the `+` in your callback, as it is in a loop.

There is no `reduceRight`, `findLast` or `findLastIndex` (NL2946). Write the
loop that counts down.

There is no `concat` (NL2956), `flat` or `flatMap` (NL2954) either, because each
builds a new array. Push the elements instead, onto a copy to keep `xs` as it is:
`const out = xs.slice(); for (const y of ys) { out.push(y); }`.

### `find`

`xs.find(f)` answers the first element the callback accepts, or `undefined`.
Read the answer as you read
[the answer of a map's `get`](maps-and-sets.md): bind it to a `const` and test
it, or give it a default with `??`.

<!-- nish:ok -->
```ts
interface Item {
  id: i32;
  stock: i32;
}

export const main = (): i32 => {
  const items: Item[] = [{ id: 1, stock: 0 }, { id: 2, stock: 5 }];
  const available = items.find((item) => item.stock > 0);
  if (available !== undefined) {
    available.stock = 4;
    console.log(`item ${available.id}`);  // item 2
  }

  const sizes: i32[] = [3, 8, 11];
  console.log(`${sizes.find((n) => n > 5) ?? 0}`);   // 8
  console.log(`${sizes.find((n) => n > 50) ?? 0}`);  // 0
  return 0;
};
```

An array of `interface` records holds the records themselves, so the answer
is a reference into the array: writing `available.stock` above writes the
array's record. Two rules follow.

- **Do not use the answer after the array changes.** After a `push` or a `pop`,
  or a store to that element, find it again. The compiler refuses a `push` or
  `pop` it can see while the answer is in use, as it does for
  `const p = items[0]`: through the array's own name, or through a second name
  this function gives it. [Bounds](#bounds) says which names it follows.
- **Write the callback in the call, and keep it to reading** (NL2949). It must be
  an arrow function written there, so `items.find((item) => isFree(item))` and
  not `items.find(isFree)`. It may read arrays and write a record's fields. It
  may not write an array of that record type, call a function value or a closure,
  or give a function that array or an object that may hold it. A parameter typed
  `readonly Item[]` is fine, unless `Item` has an `Item[]` in a field: such a
  record counts as an object that may hold the array, alone or in a list.

One case gets past the second rule: a function the callback calls that changes
the array through a module-level variable. The answer then reads the new record.
Where a callback needs more than this, use `findIndex`, which has no such rule.

An array whose elements may be `null` has no `find` (NL2948), since a `null` that
was found would look like nothing found. Nor has an array of functions, of
`Result`s or of vectors. Use `findIndex`, then index the array.

### Walking an array

`for (const x of xs)` visits each element in order; use an index loop when
you need the position:

<!-- nish:ok -->
```ts
const sum = (xs: f64[]): f64 => {
  let total: f64 = 0.0;
  for (const x of xs) {
    total = total + x;
  }
  return total;
};

// The position of the largest element, or -1 when there is none.
const largestAt = (xs: i32[]): i32 => {
  let best = -1;
  let max: i32 = 0;
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    if (best < 0 || x > max) {
      best = i;
      max = x;
    }
  }
  return best;
};

export const main = (): i32 => {
  console.log(`${sum([1.5, 2.5, 4.0])}`);       // 8
  console.log(`${largestAt([3, 9, 4])}`);       // 1
  return 0;
};
```

`xs.forEach(f)` walks the array as that `for...of` loop does, with `f` written
in as its body, except that it stops at the length the array had when the call
began, as Node does, so an element `f` pushes is not visited. It answers
nothing (`void`), and `f` follows the callback rule above, so it may call,
print and `push` onto an array it can see, but not assign a local of the
function around it. To add up, write the `for...of` loop of `sum` above: a
`forEach` callback that assigns a total is refused (NL2586), and the message
says to use `for...of`.

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  const xs: i32[] = [3, 8, 1];
  const seen: string[] = [];
  xs.forEach((x, i) => console.log(`${i}:${x}`));   // 0:3 1:8 2:1
  xs.forEach((x) => {
    seen.push(`#${x}`);
  });
  console.log(seen.join(" "));                       // #3 #8 #1
  return 0;
};
```

### Room ahead and growing

`new Array<T>(n)` gives `n` zero elements. Where the very next statement is a
counted loop that stores every slot before anything reads one, as below, the
compiler leaves the zeroing out: the loop's stores are the only writes. It
does so only for a number or boolean `T`, a loop from `0` by one up to `n`
(or `a.length`) whose body is one store `a[i] = e`, and an `e` that does not
read `a` and assigns nothing (no `=`, `++` or `--` inside it). Any other shape keeps the fill, so a read never sees memory the
program did not write.

`withCapacity(xs, n)` and `grow(xs, n)` from `nish/array` cover the other two
ways an array is sized ahead. `withCapacity` copies `xs` with room for `n`, so
pushing up to `n` never moves the storage, and fills nothing past the copy.
`grow` raises the length of `xs` to `n` in place: the old elements are copied
at most once and only the new slots are zeroed. Call it with the final length:
each call that needs room makes a block of exactly `n` slots, so growing by one
in a loop copies the whole array every time. Use `push` for that, which doubles
its room.

<!-- nish:ok -->
```ts
import { grow, withCapacity } from "nish/array"

export const main = (): i32 => {
  const xs = new Array<i32>(4)
  for (let i = 0; i < xs.length; i++) xs[i] = i  // no zero fill first
  grow(xs, 6)                                     // 0 1 2 3 0 0
  const none: i32[] = []
  const out = withCapacity(none, 3)
  if (xs.length === 6) {
    const last = xs[5]
    out.push(xs[3])
    console.log(`${xs.length} ${last} ${out.length}`)  // 6 0 1
  }
  return 0
}
```

### Bounds

Every `xs[i]` is checked. The compiler must prove the index is in range, as
in the `i < xs.length` loop above, and by default it refuses the program
where it cannot; `pop()` needs an `xs.length > 0` test the same way. The
length of a fresh array literal is known, which is why `primes[0] = 1` and
`xs.slice(1, 3)` above need no test; once a call such as `push` may have
changed the array, they would. Under
`--allow-panics` the check is built in instead: an index outside
`0 … xs.length - 1` — a negative one included — stops the program with
`index out of range` on stderr and exit status 1, where JavaScript would
answer `undefined`, and `pop()` on an empty array stops it the same way.

<!-- allow-panics: shows the panic an index out of range stops with -->
<!-- nish:ok --allow-panics -->
```ts
export const main = (): i32 => {
  const xs = [10, 20, 30];
  const i = 3;
  console.log(`${xs[i]}`);   // stops: index out of range: 3 >= 3
  return 0;
};
```

The proof follows a `while` loop and a call to a private method. A loop
whose condition is a chain of `&&` takes its number of passes from the
tightest of its tests, here `i < 64`, when `i` steps up by one at the end of
each pass and nothing else lowers it. A count raised by a fixed step each
pass is then at most the passes times that step, so `count + 1` needs no
check. `i < path.length` on its own would not do: an array's length can be
anything up to the largest `i32`, so that many passes could carry `count`
past it, and `count + 1` would keep its check. A `private` method, or a
function the module does not export, passes on what its returns leave: when
`holds` answers `true`, `at` is inside `this.bytes`, and the caller's
`this.bytes[at]` needs no test of its own. A public method or an exported
function passes nothing on, since another module may run a different body
behind it, so its caller keeps its own test
([Panic sites](../../reference/language/semantics-decisions/panic-sites.md)).

<!-- nish:ok -->
```ts
class Cursor {
  bytes: u8[];

  constructor(bytes: u8[]) {
    this.bytes = bytes;
  }

  // Every `true` answer leaves `0 <= at < this.bytes.length`.
  private holds(at: i32): boolean {
    return at >= 0 && at < this.bytes.length;
  }

  byteAt(at: i32): i32 {
    if (this.holds(at)) {
      return toI32(this.bytes[at]);   // proven: `holds` answered true
    }
    return -1;
  }
}

// One more than the number of `/` in the first 64 bytes.
const segments = (path: u8[]): i32 => {
  let count: i32 = 0;
  let i: i32 = 0;
  while (i < path.length && i < 64) {
    if (toI32(path[i]) === 47) {
      count = count + 1;               // at most one step a pass
    }
    i += 1;
  }
  return count + 1;                    // proven: `count` is at most 64
};

export const main = (): i32 => {
  const path: u8[] = [47, 97, 47, 98];
  const cursor = new Cursor(path);
  console.log(`${cursor.byteAt(1)} ${cursor.byteAt(9)}`);   // 97 -1
  console.log(`${segments(path)}`);                         // 3
  return 0;
};
```

An array of arrays is written `i32[][]`. An array of an `interface` type
that no class implements stores the records themselves back to back, which
is why holding one of its elements across a `push` onto the same array is
refused.

A second name for the array counts too: after `const qs = ps`, an
element of `ps` cannot be held across `qs.push(...)`, and two parameters of
one element type are treated as the same array. The parameter of a callback
given to a method such as `forEach` is not, when the function shows which arrays
the method passes it.

`xs` and `ys` are one array after `const pick = c ? xs : ys`, and so are the
array fields of two objects pushed into one array. A literal, a `Map`, a `Set`
or a `Result` that holds the array gives it a second name too. A function or
constructor you call by its name does not, so what one returns or keeps is not
checked. Index the array again after the `push`, or copy the fields you need out
first.

An array of class instances, of an interface some class implements,
or of a `T | null` holds a pointer to each element instead
([Arrays of records are contiguous](../../reference/language/expressions.md#arrays-of-records-are-contiguous)).

### Lookup tables

A top-level `const` declared `readonly u8[]` (or `u16`, `u32`, `i32`, `i64`
or `f64`) and given an array literal of constants is a *constant table*. Its
elements are worked out when the program compiles and kept as read-only
data in the binary: nothing runs to build it, and nothing can write it
([Constant tables](../../reference/language/declarations.md#constant-tables)).

<!-- nish:ok -->
```ts
const LIMIT: i32 = 100;
const SCALE: readonly i32[] = [1, 10, LIMIT, LIMIT * 10];

export const main = (): i32 => {
  let total: i32 = 0;
  for (const step of SCALE) {
    if (step < 0 || step > 1000000 || total > 1000000000) {
      return 1;   // bounds both sides of the `+=`, so it is proven to fit
    }
    total += step;
  }
  console.log(`${SCALE.length} ${total}`);   // 4 1111
  return 0;
};
```

- **Each element is a constant**: a number, a module constant that is imported or
  declared above the table, or arithmetic over them, and it must fit the element
  type; `256` in a `readonly u8[]` is refused. A table has at least one element.
- **It is spelled `readonly`.** Reading it — indexing, `length`, `slice`,
  `indexOf`, `includes`, `map`, a `for...of` — works as on any array; writing an element,
  `push`, `sort`, or handing it where a writable `u8[]` is expected is
  refused:

<!-- nish:err NL2792 -->
```ts
const XS: i32[] = [1, 2, 3];

export const main = (): i32 => {
  return XS[0];
};
```

- **A `u8` index into a 256-entry `readonly u8[]` needs no bounds check**: a
  `u8` cannot be out of range, so `TABLE[c]` is one load. That is the shape
  of a byte classifier — one table entry per possible byte — which answers
  in one read where a chain of `if`s compares the byte several times.

### Module storage

A top-level `const` holding a `new` array of a constant length is *module
storage*: a fixed block of memory, zero-filled when the program starts, that
keeps its values from one call to the next. It is the one piece of state a
module keeps, and no code runs to set it up.
([Module storage](../../reference/language/declarations.md#module-storage)).

<!-- nish:ok -->
```ts
const SCORES = new Int32Array(4);

// The sum of scores from 0 to 1000000, or -1 on one outside that range.
const sum = (xs: Int32Array): i32 => {
  let total: i32 = 0;
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    if (x < 0 || x > 1000000 || total > 1000000000) {
      return -1;
    }
    total += x;
  }
  return total;
};

export const main = (): i32 => {
  SCORES[0] = 30;
  SCORES[3] = 4;
  console.log(`${sum(SCORES)} ${SCORES[1]}`);   // 34 0
  return 0;
};
```

- **Its length is known when the program compiles**: a number, or a `const`
  the compiler can work out, from 1 to 16,777,216, and the storage holds at
  most 256 MiB. `new Array<T>(n)` and
  `new Int32Array(n)`, `Float32Array`, `Float64Array` and `BigInt64Array` all
  make one.
- **Its elements are numbers, booleans, enums, handles, or records** of
  those. A string, an array, a nullable element or a class is refused, and
  so is an enum with no member equal to zero, since every element starts at
  zero.
- **It never grows and never moves.** No method may be called on it (`push`,
  `pop` and `sort` included), nor may its `length` be assigned; keep a count
  beside it for the slots in use:

<!-- nish:err NL2688 -->
```ts
const xs = new Int32Array(4);

export const main = (): i32 => {
  xs.push(1);
  return 0;
};
```

- **Its indexes are checked like a local array's.** Its length never
  changes, so `SCORES[3]` above needs no guard, and neither does `SCORES[i]`
  in a loop that stops below `SCORES.length` or below the constant the
  storage was made with. An index the compiler cannot bound that way needs
  the same guard as any array's.
- **It is a place, not a value.** You index it and read its `length`; you do
  not store, return or alias the array itself. The one way to hand it to
  another function is a parameter spelled with a typed-array name, such as
  `xs: Int32Array` above, which has no `push` either. An element of a
  storage of records is a place too: `bodies[i].x = 1` writes a field and
  `bodies[i] = bodies[j]` copies a whole element, but binding `bodies[i]` to
  a name or passing it to a function is refused; pass the index instead.

In a wasm module built for a page, module storage is the memory the page
reads and writes directly
([In a browser](../using-nish/interop.md#sharing-memory-with-the-page)).

## Strings

A `string` is immutable bytes, usually UTF-8 text, and Nish does not check that
they are valid UTF-8. `+` joins two strings, `===` compares them by
content, and these are its methods, all of them:

| Member | Answers |
| --- | --- |
| `s.length` | the length in **bytes** |
| `s.charCodeAt(i)` | the byte at `i`, bounds-checked |
| `s.substring(start, end?)` | the bytes from `start` up to `end`, clamped into range as in JavaScript |
| `s.slice(start, end?)` | the same, but checked instead of clamped: refused by default, and under `--allow-panics` an out-of-range or reversed pair stops the program |
| `s.indexOf(sub, from?)` | the first byte offset of `sub` at or after `from` (default `0`), or `-1` |
| `s.includes(sub)` | whether `sub` is in it, a `boolean`; to search from an offset write `s.indexOf(sub, from) >= 0` |
| `s.startsWith(sub)`, `s.endsWith(sub)` | a `boolean` |
| `s.toUpperCase()`, `s.toLowerCase()` | `s` with its letters' case changed by Unicode's rules, so `"ß"` becomes `"SS"`; see [`nish/case`](../using-nish/standard-library.md#nishcase) |
| `String.fromCharCode(c)` | the one-byte string of `c` |
| `String.fromBytes(bytes, start, end)` | the bytes of a `u8[]` from `start` up to `end` as one string, checked as `slice` is |

`split`, `trim`, `replace` and the rest do not exist;
build them from these, or look in the
[standard library](../using-nish/standard-library.md).

**Lengths and offsets count bytes, not characters.** An ASCII character is
one byte, but `é` is two and most emoji are four:

<!-- nish:ok-body -->
```ts
const word = "café";
console.log(`${word.length}`);              // 5
console.log(word.substring(0, 3));          // caf
console.log(`${word.indexOf("fé")}`);       // 2
console.log(`${word.startsWith("ca")}`);    // true
console.log(`${word.includes("é")}`);       // true
if (word.length > 3) {
  console.log(`${word.charCodeAt(3)}`);     // 195, the first of é's two bytes
}
```

Since every offset is a byte offset, `substring` can cut a multi-byte
character in half; that is the cost of indexing a string in constant time.

Bytes become text the other way with `String.fromBytes`: the range of a
`u8[]`, from `start` up to `end`, as one string in one allocation. It is the
way to turn what a file or a socket handed you into a string, where a
`String.fromCharCode` per byte joined together allocates once per byte:

<!-- nish:ok-body -->
```ts
const bytes: u8[] = [99, 97, 102, 195, 169];
console.log(String.fromBytes(bytes, 0, 3));              // caf
console.log(String.fromBytes(bytes, 0, bytes.length));   // café
```

The range is checked as `slice`'s is, `0 <= start <= end <= bytes.length`. A
guard on it proves it, and so does a start the end is known not to pass: a
copy, `const start = i`, before a loop that only counts `i` up. Without one
the call is refused by default:

<!-- nish:ok -->
```ts
const word = (buf: u8[], start: i32, end: i32): string => {
  if (start >= 0 && start <= end && end <= buf.length) {
    return String.fromBytes(buf, start, end);
  }
  return "";
};

export const main = (): i32 => {
  const line: u8[] = [104, 105, 32, 116, 104, 101, 114, 101];
  console.log(word(line, 3, 8));   // there
  return 0;
};
```

The bytes are copied as they are, so `é`'s two bytes are `é` again. Under
Node each byte is one character instead, as with `String.fromCharCode`, so the
two answers agree only where the bytes are ASCII.

### Template literals

A template literal is how a number becomes text: each `${…}` hole may be a
`string`, a number of any type or a `boolean`. `"n = " + n` is
refused (no implicit conversion), and so are `String(n)` and
`n.toString()`:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  const name = "nish";
  const version = 0;
  const ok = true;
  console.log(`${name} ${version}.${version + 18} ${ok}`);   // nish 0.18 true
  return 0;
};
```

<!-- nish:err-body NL2231 -->
```ts
const n = 3;
console.log("n = " + n);
```

`console.log` takes exactly one argument, so join what you want to print
into one template.
