/**
 * `std/array` — the array methods that take a callback, and `slice`, in Nish:
 * each a plain loop, compiled once per callback.
 *
 *     export const main = (): i32 => {
 *       const xs: i32[] = [3, 1, 2];
 *       const doubled = xs.map((x) => x * 2); // [6, 2, 4]
 *       const big = xs.filter((x) => x > 1); // [3, 2]
 *       return doubled[0] + big.length + xs.findIndex((x) => x === 2); // 6 + 2 + 2
 *     };
 *
 * **A program does not need to import this module.** A `.map(...)`,
 * `.filter(...)`, `.some(...)`, `.every(...)`, `.find(...)`, `.findIndex(...)`,
 * `.forEach(...)`, `.reduce(...)` or `.slice(...)` call on an array is what loads it (the checker's
 * `importArrayMethods`), and the checker routes the call to the template here
 * that matches it: `xs.map(f)` is `map(xs, f)` when `f` takes one parameter
 * and `mapIndexed(xs, f)` when it takes two. `f` is a compile-time function
 * parameter, so each callback is an instantiation of its own whose body calls
 * it directly — there is no function pointer, and importing a template here
 * by name and calling it gives the same code as the method. Under Node,
 * `--emit-ts` leaves `map`, `filter`, `some`, `every`, `find`,
 * `findIndex`, `forEach` and `reduce` as the
 * platform's own `Array.prototype` methods, writes `slice` as the runtime's
 * checked `sliceArray`, and copies an answer that holds records inline with
 * `copyRecords`, so nothing here runs there.
 *
 * **Same answers as Node.** Each walks the array from index 0 upward and
 * calls the callback once per element, in order, until the length it had when
 * the call began, as `Array.prototype` does; `some`, `every`, `find` and
 * `findIndex` stop at the first element that decides the answer. A callback that shrinks
 * the array ends the walk at the new length. JavaScript goes on: `find` and
 * `findIndex` call it with `undefined` there, the others skip those indices.
 */

/**
 * The elements of `xs`, each passed through `f`, in a new array of the same
 * length: what `xs.map(f)` compiles to when `f` takes one parameter.
 *
 * @param xs the array read; it is not changed.
 * @param f called once per element, in order.
 * @returns a new array whose element `i` is `f(xs[i])`.
 */
export const map = <T, U>(xs: readonly T[], f: (x: T) => U): U[] => {
  const out: U[] = []
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    out.push(f(xs[i]))
  }
  return out
}

/**
 * The elements of `xs`, each passed through `f` with its index: what
 * `xs.map(f)` compiles to when `f` takes two parameters.
 *
 * @param xs the array read; it is not changed.
 * @param f called once per element, in order, with the element and its index.
 * @returns a new array whose element `i` is `f(xs[i], i)`.
 */
export const mapIndexed = <T, U>(xs: readonly T[], f: (x: T, i: number) => U): U[] => {
  const out: U[] = []
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    out.push(f(xs[i], i))
  }
  return out
}

/**
 * The elements of `xs` for which `pred` answers `true`, in order, in a new
 * array: what `xs.filter(pred)` compiles to when `pred` takes one parameter.
 *
 * @param xs the array read; it is not changed.
 * @param pred called once per element, in order.
 * @returns a new array of the elements kept.
 */
export const filter = <T>(xs: readonly T[], pred: (x: T) => boolean): T[] => {
  const out: T[] = []
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    const x = xs[i]
    if (pred(x)) {
      out.push(x)
    }
  }
  return out
}

/**
 * The elements of `xs` for which `pred` answers `true`, given each element and
 * its index: what `xs.filter(pred)` compiles to when `pred` takes two
 * parameters.
 *
 * @param xs the array read; it is not changed.
 * @param pred called once per element, in order, with the element and its index.
 * @returns a new array of the elements kept.
 */
export const filterIndexed = <T>(xs: readonly T[], pred: (x: T, i: number) => boolean): T[] => {
  const out: T[] = []
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    const x = xs[i]
    if (pred(x, i)) {
      out.push(x)
    }
  }
  return out
}

/**
 * Whether `pred` answers `true` for at least one element of `xs`, stopping at
 * the first that does: what `xs.some(pred)` compiles to when `pred` takes one
 * parameter. An empty array answers `false`.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order until it answers `true`.
 * @returns `true` when some element satisfies `pred`.
 */
export const some = <T>(xs: readonly T[], pred: (x: T) => boolean): boolean => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    if (pred(xs[i])) {
      return true
    }
  }
  return false
}

/**
 * Whether `pred` answers `true` for at least one element of `xs`, given each
 * element and its index: what `xs.some(pred)` compiles to when `pred` takes
 * two parameters.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order, with the element and its index, until it answers `true`.
 * @returns `true` when some element satisfies `pred`.
 */
export const someIndexed = <T>(xs: readonly T[], pred: (x: T, i: number) => boolean): boolean => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    if (pred(xs[i], i)) {
      return true
    }
  }
  return false
}

/**
 * Whether `pred` answers `true` for every element of `xs`, stopping at the
 * first that does not: what `xs.every(pred)` compiles to when `pred` takes one
 * parameter. An empty array answers `true`.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order until it answers `false`.
 * @returns `true` when no element fails `pred`.
 */
export const every = <T>(xs: readonly T[], pred: (x: T) => boolean): boolean => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    if (!pred(xs[i])) {
      return false
    }
  }
  return true
}

/**
 * Whether `pred` answers `true` for every element of `xs`, given each element
 * and its index: what `xs.every(pred)` compiles to when `pred` takes two
 * parameters.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order, with the element and its index, until it answers `false`.
 * @returns `true` when no element fails `pred`.
 */
export const everyIndexed = <T>(xs: readonly T[], pred: (x: T, i: number) => boolean): boolean => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    if (!pred(xs[i], i)) {
      return false
    }
  }
  return true
}

/**
 * The index of the first element of `xs` for which `pred` answers `true`:
 * what `xs.findIndex(pred)` compiles to when `pred` takes one parameter.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order until it answers `true`.
 * @returns the first such index, or `-1` when there is none.
 */
export const findIndex = <T>(xs: readonly T[], pred: (x: T) => boolean): number => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    if (pred(xs[i])) {
      return i
    }
  }
  return -1
}

/**
 * The index of the first element of `xs` for which `pred` answers `true`,
 * given each element and its index: what `xs.findIndex(pred)` compiles to when
 * `pred` takes two parameters.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order, with the element and its index, until it answers `true`.
 * @returns the first such index, or `-1` when there is none.
 */
export const findIndexIndexed = <T>(xs: readonly T[], pred: (x: T, i: number) => boolean): number => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    if (pred(xs[i], i)) {
      return i
    }
  }
  return -1
}

/**
 * Calls `f` with each element of `xs`, in order: what `xs.forEach(f)`
 * compiles to when `f` takes one parameter. The walk stops at the length the
 * array had when the call began, so an element the callback pushes is not
 * visited, and at the current length, so one it pops is not either, as
 * `Array.prototype.forEach` does.
 *
 * @param xs the array read; the callback may change it.
 * @param f called once per element, in order.
 */
export const forEach = <T>(xs: readonly T[], f: (x: T) => void): void => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    f(xs[i])
  }
}

/**
 * Calls `f` with each element of `xs` and its index, in order: what
 * `xs.forEach(f)` compiles to when `f` takes two parameters. The walk stops
 * where `forEach`'s does.
 *
 * @param xs the array read; the callback may change it.
 * @param f called once per element, in order, with the element and its index.
 */
export const forEachIndexed = <T>(xs: readonly T[], f: (x: T, i: number) => void): void => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    f(xs[i], i)
  }
}

/**
 * A copy of `xs[start..end)` in a new array: what `xs.slice(start, end)`
 * compiles to, with string `slice`'s rule. The range must satisfy
 * `0 <= start <= end <= xs.length`, and anything else panics with
 * `slice out of range: [start, end) of length n` and exits 1, where
 * JavaScript counts a negative end back from the length and clamps the rest.
 * A float bound is truncated toward zero and saturates (NaN to 0, an infinity
 * to the `i64` limit), natively and under Node alike.
 *
 * @param xs the array copied from; it is not changed.
 * @param start the first index copied.
 * @param end the index after the last copied.
 * @returns a new array of `end - start` elements.
 */
export const slice = <T>(xs: readonly T[], start: number, end: number): T[] => {
  const from = toI64(start)
  const to = toI64(end)
  const len = toI64(xs.length)
  if (from < 0 || from > to || to > len) {
    panic(`slice out of range: [${from}, ${to}) of length ${len}`)
  }
  const out: T[] = []
  for (let i: i32 = toI32(from); i >= 0 && i < toI32(to) && i < toI32(xs.length); i++) {
    out.push(xs[i])
  }
  return out
}

/**
 * A copy of `xs[start..)`: what `xs.slice(start)` compiles to. `start` must
 * satisfy `0 <= start <= xs.length`, or the call panics as `slice` does.
 *
 * @param xs the array copied from; it is not changed.
 * @param start the first index copied.
 * @returns a new array of the elements from `start` on.
 */
export const sliceFrom = <T>(xs: readonly T[], start: number): T[] => slice(xs, start, xs.length)

/**
 * A copy of the whole of `xs`: what `xs.slice()` compiles to. It copies
 * directly rather than through `slice`, whose range check can panic and
 * which a whole copy never needs, so it cannot panic but out of memory.
 *
 * @param xs the array copied; it is not changed.
 * @returns a new array with the same elements.
 */
export const sliceAll = <T>(xs: readonly T[]): T[] => {
  const out: T[] = []
  // `n` is the bound the compiler copies the loop up to in one `memcpy`
  // where `T` is a number or a boolean (`src/codegen/arrays.ts`, `appendRangeOf`).
  const n = toI32(xs.length)
  for (let i: i32 = 0; i >= 0 && i < n && i < toI32(xs.length); i++) {
    out.push(xs[i])
  }
  return out
}

/**
 * A copy of `xs` with room for at least `_n` elements: pushing until the
 * length reaches `_n` never moves the storage. `withCapacity([] as i32[], n)`
 * is an empty array with room for `n`. Nothing past the copied elements is
 * filled, because no slot past the length can be read. The room is the
 * compiler's (`src/codegen/arrays.ts`, `isWithCapacityInstance`): under Node,
 * where a program cannot see capacity, this is `xs.slice()`.
 *
 * @param xs the elements copied; it is not changed.
 * @param _n the number of elements reserved; at or below `xs.length` this is a plain copy. The
 *   name is unused in the source because only the compiled storage reads it.
 * @returns a new array with the same elements.
 */
export const withCapacity = <T>(xs: readonly T[], _n: i32): T[] => {
  const out: T[] = []
  const len = toI32(xs.length)
  for (let i: i32 = 0; i >= 0 && i < len && i < toI32(xs.length); i++) {
    out.push(xs[i])
  }
  return out
}

/**
 * `xs` with its length raised to at least `n`: the old elements keep their
 * places and each new slot holds the zero value of `T`, so no slot reads
 * memory a program never wrote. The new slots are filled once and the old
 * ones copied at most once, where pushing one zero at a time would copy them
 * at every doubling. A `T` that `new Array<T>(n)` refuses is refused here
 * for the same reason: it has no zero to fill with.
 *
 * Call it once with the final length, not once per element: a block that is
 * too short is replaced by one of exactly `n` slots, so raising the length a
 * little at a time copies every element, and leaves the old block in the
 * arena, on every call. `push` doubles its room and does not.
 *
 * @param xs the array grown, in place.
 * @param n the length wanted; at or below `xs.length` nothing changes.
 * @returns `xs`.
 */
export const grow = <T>(xs: T[], n: i32): T[] => {
  const len = toI32(xs.length)
  if (n > len) {
    const k = n - len
    if (k > 0) {
      // Compiled, this `new Array` never allocates `fresh`: it is a heap
      // site (its length is not a literal), and `emitGrowInPlace` puts the
      // `k` zeroed slots on `xs` and leaves `fresh` empty. Under Node it runs.
      const fresh = new Array<T>(k)
      for (let j: i32 = 0; j >= 0 && j < k && j < toI32(fresh.length); j++) {
        xs.push(fresh[j])
      }
    }
  }
  return xs
}

/**
 * One value made from every element of `xs`: what `xs.reduce(f, init)`
 * compiles to when `f` takes the accumulator and the element. An `xs` with no
 * elements answers `init`.
 *
 * The accumulator is a number or a boolean, of the type `init` has, and any
 * other type is refused. The sum is not checked here: an overflow is whatever
 * the arithmetic inside `f` does, so a sum that may not fit an `i32`
 * folds from an `f64` or `i64` first value.
 *
 * @param xs the array read; it is not changed.
 * @param f called once per element, in order, with what the call before it answered.
 * @param init the accumulator of the first call.
 * @returns what the last call of `f` answered.
 */
export const reduce = <T, A>(xs: readonly T[], f: (acc: A, x: T) => A, init: A): A => {
  let acc = init
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    acc = f(acc, xs[i])
  }
  return acc
}

/**
 * `reduce` for a callback that takes the index too: what `xs.reduce(f, init)`
 * compiles to when `f` takes three parameters.
 *
 * @param xs the array read; it is not changed.
 * @param f called once per element, in order, with what the call before it answered, the element and its index.
 * @param init the accumulator of the first call.
 * @returns what the last call of `f` answered.
 */
export const reduceIndexed = <T, A>(xs: readonly T[], f: (acc: A, x: T, i: number) => A, init: A): A => {
  let acc = init
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    acc = f(acc, xs[i], i)
  }
  return acc
}

/**
 * The first element of `xs` for which `pred` answers `true`: what
 * `xs.find(pred)` compiles to when `pred` takes one parameter and an element
 * is held by reference (a string, an array, a class, a record). The element is
 * read once, before `pred` runs, and that same value is the answer, so what
 * `pred` stores in the array afterwards is not what comes back.
 *
 * The method answers `T | undefined`, as JavaScript's does. Called by name,
 * this answers `T | null`.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order until it answers `true`.
 * @returns the first such element, or `null` when there is none.
 */
export const find = <T>(xs: readonly T[], pred: (x: T) => boolean): T | null => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    const x = xs[i]
    if (pred(x)) {
      return x
    }
  }
  return null
}

/**
 * `find` for a callback that takes the index too: what `xs.find(pred)`
 * compiles to when `pred` takes two parameters and an element is held by
 * reference.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order, with the element and its index, until it answers `true`.
 * @returns the first such element, or `null` when there is none.
 */
export const findIndexed = <T>(xs: readonly T[], pred: (x: T, i: number) => boolean): T | null => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    const x = xs[i]
    if (pred(x, i)) {
      return x
    }
  }
  return null
}

/**
 * `find` for an array of numbers, booleans or enum members: what
 * `xs.find(pred)` compiles to when `pred` takes one parameter and an element
 * is a scalar, which has no `null` to answer with.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order until it answers `true`.
 * @returns `Ok` of the first such element, or `Err(false)` when there is none.
 */
export const findScalar = <T>(xs: readonly T[], pred: (x: T) => boolean): Result<T, boolean> => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    const x = xs[i]
    if (pred(x)) {
      return Ok(x)
    }
  }
  return Err(false)
}

/**
 * `findScalar` for a callback that takes the index too: what `xs.find(pred)`
 * compiles to when `pred` takes two parameters and an element is a scalar.
 *
 * @param xs the array read; it is not changed.
 * @param pred called in order, with the element and its index, until it answers `true`.
 * @returns `Ok` of the first such element, or `Err(false)` when there is none.
 */
export const findScalarIndexed = <T>(
  xs: readonly T[],
  pred: (x: T, i: number) => boolean
): Result<T, boolean> => {
  const n = xs.length
  for (let i: number = 0; i < n && i < xs.length; i++) {
    const x = xs[i]
    if (pred(x, i)) {
      return Ok(x)
    }
  }
  return Err(false)
}
