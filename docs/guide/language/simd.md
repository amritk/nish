# Vectors (SIMD)

A vector holds sixteen bytes of numbers side by side: sixteen `u8`s, eight
`u16`s, four `i32`s or `u32`s or `f32`s, or two `f64`s. The processor can move
a whole vector in one instruction, so a loop that loads, stores and shuffles
vectors does in one step what would otherwise take four or sixteen. The six
types and their functions come from the built-in module `nish:simd`. The rules
are in the reference under [`nish:simd`](../../reference/language/builtins.md#nishsimd-sixteen-byte-vectors)
and [its lane operations](../../reference/language/builtins.md#nishsimd-lane-operations-and-masks).

## Making a vector

Import the type you need. Its name is also its constructor, which takes one
value per lane, lane 0 first. `splat…` puts one value in every lane:

<!-- nish:ok -->
```ts
import { i32x4, splatF64x2, extract } from "nish:simd";

export const main = (): i32 => {
  const v = i32x4(10, 20, 30, 40);
  const half = splatF64x2(0.5);
  console.log(extract(v, 2));
  console.log(extract(half, 1));
  return 0;
};
```

That prints `30` and `0.5`.

| Type | Lanes | Constructor | `splat…` | `load…` |
| --- | --- | --- | --- | --- |
| `u8x16` | sixteen `u8` | `u8x16(a0, …, a15)` | `splatU8x16(x)` | `loadU8x16(xs, i)` |
| `u16x8` | eight `u16` | `u16x8(a0, …, a7)` | `splatU16x8(x)` | `loadU16x8(xs, i)` |
| `i32x4` | four `i32` | `i32x4(a, b, c, d)` | `splatI32x4(x)` | `loadI32x4(xs, i)` |
| `u32x4` | four `u32` | `u32x4(a, b, c, d)` | `splatU32x4(x)` | `loadU32x4(xs, i)` |
| `f32x4` | four `f32` | `f32x4(a, b, c, d)` | `splatF32x4(x)` | `loadF32x4(xs, i)` |
| `f64x2` | two `f64` | `f64x2(a, b)` | `splatF64x2(x)` | `loadF64x2(xs, i)` |

## Loading and storing

`loadI32x4(xs, i)` reads `xs[i]` to `xs[i + 3]` into a vector, and
`store(v, xs, i)` writes a vector's lanes back to the same places. The array's
elements must be the lane type: an `i32x4` comes from an `i32[]`, a `u8x16`
from a `u8[]`.

The index is checked once for the whole vector. By default the compiler must
prove every lane in range, as below; under `--allow-panics` the check is built
in, and if any of its lanes would fall outside the array the program stops
with the `index out of range: … >= len` message an `xs[i]` gives. It names `i` when
`i` itself is out of range, and otherwise the last lane, `i + N - 1`, where
`N` is the lane count: `loadI32x4(xs, 2)` on a five-element array stops with
`index out of range: 5 >= 5`.

A loop guard that already keeps every lane in range removes the check, as it
does for `xs[i]`: under `while (i <= n - 4)`, with `n` the array's length and
`i` counting up from 0, `loadI32x4(xs, i)` compiles to the load alone. A
guard one lane short, `i <= n - 3`, proves nothing, so that load keeps its
check.

The same guard is what lets a module held to no panic, as every module of
your package is by default, use a vector access. A
load or store whose check the guard removes is a proven panic site, so a
module held to no panic may call a function that uses one. One that
keeps its check is refused, with advice that names the guard to add:
`if (i >= 0 && i <= xs.length - 16)` for a `u8x16` read of `xs`. The copy
below bounds its loop by both arrays' lengths, which proves every load and
store, and tests the length before it reads `dst[31]`:

<!-- nish:ok -->
```ts
import { loadU8x16, store } from "nish:simd";

export const main = (): i32 => {
  const src: u8[] = [];
  for (let i = 0; i < 32; i++) {
    src.push(toU8(i));
  }
  const dst: u8[] = [];
  for (let i = 0; i < 32; i++) {
    dst.push(0);
  }
  for (let i = 0; i <= src.length - 16 && i <= dst.length - 16; i += 16) {
    store(loadU8x16(src, i), dst, i);
  }
  if (dst.length > 31) {
    console.log(dst[31]);
  }
  return 0;
};
```

## Reading and replacing a lane

`extract(v, k)` reads lane `k`, and `replace(v, k, x)` gives a new vector that
is `v` with lane `k` set to `x`; `v` itself does not change. The lane number
has to be a number written in the code, from 0 to one less than the lane
count, so the compiler can check it:

<!-- nish:err NL2580 -->
```ts
import { i32x4, extract } from "nish:simd";

export const main = (): i32 => {
  const k = 1;
  console.log(extract(i32x4(1, 2, 3, 4), k));
  return 0;
};
```

## What a vector can do

A vector is a value, like a number. You can keep one in a variable, a class
field or an array, pass it to a function and return it. It has no operators:
`+`, `===`, `<` and the others are refused, and so is printing one directly —
use the functions below, and read the lanes with `extract`.

<!-- nish:err NL2231 -->
```ts
import { i32x4 } from "nish:simd";

export const main = (): i32 => {
  const a = i32x4(1, 2, 3, 4);
  const b = a + a;
  return 0;
};
```

A vector cannot be a `Map` key, cannot be `null`, and cannot appear in the
signature of a function that C or JavaScript calls: `--emit-header`,
`--emit-napi` and `--emit-dts` leave out a function whose parameter or result
holds a vector anywhere — a vector, an array of them, a `Result` with a vector
arm — and say why. In a C header, a class that holds a vector anywhere, even
through another class, is declared without its fields, and a function taking a
pointer to one keeps it as an opaque `struct Name *`.

The same program prints the same thing natively, under `--profile wasi` and
under Node, where each vector is a typed array that is never changed after it
is made.

## Working on every lane at once

Each operation is a function that works lane by lane: lane 0 of the answer
comes from lane 0 of each operand, and so on. Float vectors use `add`, `sub`,
`mul`, `div`, `neg`, `abs` and `sqrt`. Integer vectors use `addWrapping`,
`subWrapping` and `mulWrapping`, which wrap around when a lane overflows
instead of stopping the program, and the name says so. `min` and `max` take
any vector, and `and`, `or`, `xor` and `not` take integer vectors. `sum` adds
the lanes of a `u8x16`, `u16x8` or float vector; `sumWrapping` adds the lanes
of an `i32x4` or `u32x4`, wrapping.

<!-- nish:ok -->
```ts
import { f32x4, i32x4, splatF32x4, mul, add, addWrapping, sum, sumWrapping } from "nish:simd";

export const main = (): i32 => {
  const v = add(mul(f32x4(1, 2, 3, 4), splatF32x4(2)), splatF32x4(0.5));
  console.log(sum(v));
  console.log(sumWrapping(addWrapping(i32x4(1, 2, 3, 4), i32x4(10, 20, 30, 40))));
  return 0;
};
```

That prints `22` and `110`. Both operands of an operation are the same type:
an `i32x4` and a `u32x4` are refused together, and `asU32x4` and the other
`as…` functions read the same sixteen bytes as different lanes.

## Shifting and rotating

`shl(v, n)` shifts every lane left by `n` bits and `shr(v, n)` shifts it right;
`rotl` and `rotr` rotate, so the bits shifted out at one end come back in at
the other. They take a `u8x16`, `u16x8`, `i32x4` or `u32x4`. `shr` fills with
zeros on the unsigned types and with copies of the sign bit on `i32x4`. The
count is a number written in the code and smaller than the lane's width in
bits (8, 16 or 32), so each is a single instruction. Rotates are what
ChaCha20, SHA-256 and similar code are made of:

<!-- nish:ok -->
```ts
import { u32x4, addWrapping, xor, rotl, extract } from "nish:simd";

export const main = (): i32 => {
  // Four ChaCha20 states at once: lane k belongs to block k.
  const a = addWrapping(u32x4(1, 2, 3, 4), u32x4(0x10000, 0x20000, 0x30000, 0x40000));
  const d = rotl(xor(u32x4(0, 0, 0, 0), a), 16);
  console.log(extract(d, 0));
  return 0;
};
```

That prints `65537`. A count of 32 or more on a 32-bit lane, or a count held
in a variable, is refused:

<!-- nish:err NL2631 -->
```ts
import { u32x4, rotl, extract } from "nish:simd";

export const main = (): i32 => {
  console.log(extract(rotl(u32x4(1, 2, 3, 4), 32), 0));
  return 0;
};
```

## Comparing lanes

`eq`, `ne`, `lt`, `le`, `gt` and `ge` compare two vectors lane by lane and
answer a mask: `mask32x4` for four 32-bit lanes, `mask8x16` for sixteen bytes,
and so on. `any(m)` and `all(m)` ask whether some or every lane passed,
`bitmask(m)` gives an `i32` whose bit `k` is lane `k`, and `select(m, a, b)`
takes each lane from `a` where the mask is set and from `b` where it is not.

<!-- nish:ok -->
```ts
import { u8x16, splatU8x16, eq, any, bitmask } from "nish:simd";

export const main = (): i32 => {
  const block = u8x16(104, 105, 32, 116, 104, 101, 114, 101, 32, 33, 0, 0, 0, 0, 0, 0);
  const spaces = eq(block, splatU8x16(32));
  if (any(spaces)) {
    console.log(bitmask(spaces));
  }
  return 0;
};
```

That prints `260`: bits 2 and 8, where the spaces are. A mask is only ever a
variable, a parameter or what a function returns. It cannot be stored in a
field or an array; store its `bitmask`, or the vectors it selects, instead.

## When the compiler suggests SIMD

LLVM vectorises most loops over an array by itself: an integer sum, or a loop
that scales every element, comes out of `-O2` working on four or more lanes at
a time with no help. Two shapes it leaves one element at a time, and for those
the compiler prints a performance warning that names the `nish:simd` rewrite.
A warning never stops the build.

**A floating-point sum (NL9029).** A loop that adds an `f64[]` or `f32[]` into
an accumulator, `acc += xs[i]` or `acc = acc + xs[i]`, stays scalar because
LLVM keeps a floating-point sum in source order: adding the lanes
separately rounds differently. Add two `f64` or four `f32` lanes at once, then
`sum` them and add the elements left over:

<!-- nish:ok -->
```ts
import { add, loadF64x2, splatF64x2, sum } from "nish:simd";

export const total = (xs: f64[]): f64 => {
  let v = splatF64x2(0);
  let i = 0;
  for (; i <= xs.length - 2; i += 2) {
    v = add(v, loadF64x2(xs, i));
  }
  let acc = sum(v);
  for (; i < xs.length; i++) {
    acc += xs[i];
  }
  return acc;
};

export const main = (): i32 => {
  console.log(total([0.5, 1, 1.5, 2, 2.5]));
  return 0;
};
```

That prints `7.5`. The rewrite changes the order of the additions, so on
values that do not add exactly the last bits of the total can differ from the
scalar loop's: take the warning only where that is acceptable.

**A search that leaves early (NL9030).** A loop that compares each element of
a `u8[]`, `u16[]`, `i32[]` or `u32[]` with one value and returns or breaks at
the first match stays scalar because LLVM does not vectorise a loop with an
early exit. Compare a block of lanes at once with `eq` and `any`, and scan one
element at a time only the block that matched and the elements left over:

<!-- nish:ok -->
```ts
import { any, eq, loadU8x16, splatU8x16 } from "nish:simd";

export const find = (xs: u8[], c: u8): i32 => {
  const needle = splatU8x16(c);
  let i = 0;
  for (; i <= xs.length - 16; i += 16) {
    if (any(eq(loadU8x16(xs, i), needle))) {
      break;
    }
  }
  for (; i < xs.length; i++) {
    if (xs[i] === c) {
      return i;
    }
  }
  return -1;
};

export const main = (): i32 => {
  const xs: u8[] = [];
  for (let i = 0; i < 40; i++) {
    xs.push(toU8(i));
  }
  console.log(find(xs, 33));
  return 0;
};
```

That prints `33`. The warnings match only a loop over the whole array, from
`let i = 0` to `i < xs.length`, whose body is the sum or the `if` alone; a
`for...of` sum gets no warning. A `wasm32` build gets neither. Without
[`--cpu simd128`](../using-nish/cli.md), or `--threads` in a page's link, it has
no SIMD instructions, so a `nish:simd` vector runs one lane at a time and the
rewrite would gain nothing. With either, the vectors are real and the warnings
stay off.

## Writing loops that vectorise

Before you reach for `nish:simd`, three ways of writing a plain loop let LLVM
vectorise it by itself. Each figure below is how much faster the loop runs
than the form it replaces, at the fastest of
`bench/reduce-recipe.mjs`'s rounds, on x86-64 and on AArch64, with the bench
as merged in [#3332](https://github.com/amritk/nish/pull/3332). The IR that `-O2` makes of each form is pinned by a
`tests/run.js` check, so a compiler change that loses the vector body fails it.

**A floating-point sum: four accumulators.** Keep four running sums, each
adding every fourth element, and add them together after the loop:

<!-- nish:ok -->
```ts
export const total = (xs: f64[]): f64 => {
  const n = xs.length;
  let s0: f64 = 0;
  let s1: f64 = 0;
  let s2: f64 = 0;
  let s3: f64 = 0;
  let i = 0;
  for (; i < n - 3; i += 4) {
    s0 += xs[i];
    s1 += xs[i + 1];
    s2 += xs[i + 2];
    s3 += xs[i + 3];
  }
  let acc = s0 + s1 + (s2 + s3);
  for (; i < n; i++) {
    acc += xs[i];
  }
  return acc;
};

export const main = (): i32 => {
  console.log(total([0.5, 1, 1.5, 2, 2.5]));
  return 0;
};
```

That prints `7.5`. Each sum still adds its own elements in source order, so
LLVM may put the four in vector lanes without changing a result, and the loop
runs 3.9x faster than one accumulator on x86-64, as fast as the `loadF64x2`
rewrite above, and 1.6x on AArch64, where the rewrite is faster still (3.9x).
An `f32[]` sum gains 3.8x to 3.9x and 1.8x. The total can differ in its last
bits from a one-accumulator loop's, as the `nish:simd` rewrite's can. Write
the condition `i < n - 3`, not `i + 3 < n`: the addition is checked for
overflow on every pass, and that exit keeps the loop scalar.

**A loop that counts down: one guard before it.** A loop from `n - 1` down to
0 proves `xs[i]` but not `out[i]`, which keeps its bounds check, and LLVM
leaves a loop with that exit one element at a time. Return early when `out`
is shorter, and both indexes are proven:

<!-- nish:ok -->
```ts
export const doubled = (out: f64[], xs: f64[]): void => {
  const n = xs.length;
  if (out.length < n) {
    return;
  }
  for (let i = n - 1; i >= 0; i--) {
    out[i] = xs[i] * 2;
  }
};

export const main = (): i32 => {
  const out: f64[] = [0, 0, 0];
  doubled(out, [1, 2, 3]);
  console.log(out[0] + out[1] + out[2]);
  return 0;
};
```

That prints `12`, and the guarded loop runs 3.6x faster on x86-64 and 3.8x
on AArch64. The
[IR cookbook](https://github.com/amritk/nish/blob/main/docs/IR_COOKBOOK.md#a-reverse-loop-one-guard-before-it) shows
the IR with and without the guard.

**A loop that reads its neighbours: bound it with `i < n - 1`.** A loop that
reads `xs[i + 1]` stops one short of the end. Written `i + 1 < n`, it adds one
on every pass and checks that addition for overflow, an exit that keeps it
scalar; `n - 1` is computed once, before the loop:

<!-- nish:ok -->
```ts
export const smooth = (out: f64[], xs: f64[]): void => {
  const n = xs.length;
  if (out.length < n) {
    return;
  }
  for (let i = 1; i < n - 1; i++) {
    out[i] = xs[i - 1] + xs[i] + xs[i + 1];
  }
};

export const main = (): i32 => {
  const out: f64[] = [0, 0, 0, 0];
  smooth(out, [1, 2, 3, 4]);
  console.log(out[1] + out[2]);
  return 0;
};
```

That prints `15`, and the loop runs 2.3x faster on x86-64 and 3.4x on
AArch64 than the same loop bounded `i + 1 < n`.

A loop that counts up over several arrays, such as `out[i] = a[i] + b[i]`,
needs none of this. LLVM runs its vector body up to the shortest of the
arrays' lengths, after a run-time check that they do not overlap, and leaves
the bounds checks to the scalar loop that finishes it. A guard before that loop
measured 1.0x on both targets, and splitting it into chunks of 64 elements,
each with its own guard, made it slower, at 0.8x.
