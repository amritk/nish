// A store whose rewrite must keep an order: a postfix step in a loop's test or
// ahead of another read, a `do` that a `continue` would leave untested, a call
// that runs before the store, and a loop whose test reads the old value.

const next = (n: i32): i32 => n + 1
const add = (a: i32, b: i32): i32 => a + b

export const main = (): void => {
  let i = 0
  let n = 3
  while (i++ < 3) n = 1
  for (; i++ < 3; ) n = 1
  do {
    if (n > 1) continue
  } while (++i < 3)
  while (n !== (n = next(n))) i = 1
  n = add(i++, i)
  n = n + n++
  n = add(next(1), (i = 2))
  n = add((i = 2), next(1))
  if (next(1) > 0 && (i = 2) > 0) n = 1
  n -= n = 3
  console.log(n + i)
}
