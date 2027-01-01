// A `new Array<T>(n)` whose next statement is a counted loop storing every
// slot drops its zero fill (WP65 S2, src/analysis/fill-dead.ts): each function
// here allocates with no `llvm.memset`. The loop runs `i` from 0 by one while
// `i < n` or `i < a.length`, its body one store `a[i] = e`, and `e` names
// neither `a` nor assigns. tests/cases/arr_nofill_kept is the other side.

const squares = (n: i32): i32[] => {
  const a = new Array<i32>(n)
  for (let i: i32 = 0; i < n; i++) a[i] = i * i
  return a
}

const halves = (n: i32): f64[] => {
  const a = new Array<f64>(n)
  for (let i: i32 = 0; i < a.length; ++i) {
    a[i] = 0.5 * toF64(i)
  }
  return a
}

const odd = (k: i32): i32 => k % 2

const parity = (m: i32): boolean[] => {
  const n: i32 = m + 1
  const a = new Array<boolean>(n)
  for (let i: i32 = 0; i < n; i += 1) a[i] = odd(i) === 1
  return a
}

// A `let` binding drops it too: the loop is the next statement and its one
// store assigns nothing else, so nothing can rebind `a` before every slot is set.
const fives = (n: i32): i32[] => {
  let a = new Array<i32>(n)
  for (let i: i32 = 0; i < n; i++) a[i] = 5
  return a
}

export const main = (): void => {
  const s = squares(5)
  console.log(`${s.length} ${s[0]} ${s[4]}`)
  const h = halves(4)
  console.log(`${h.length} ${h[0]} ${h[3]}`)
  const p = parity(3)
  console.log(`${p.length} ${p[0]} ${p[3]}`)
  const f = fives(2)
  console.log(`${f.length} ${f[0]} ${f[1]}`)
}
