// A postfix step read as a value, where the step on the line after the
// statement would be wrong: what the statement runs reads the new value, the
// step does not always run, or a compound store reads the old one unspelled.

const next = (n: i32): i32 => n + 1

const test = (i: i32): i32 => {
  if (i++ < 3) console.log(i)
  if (i < 0) return 0
  else if (i++ < 5) console.log(i)
  switch (i++) {
    case 2:
      console.log(i)
      break
    default:
      break
  }
  return i++
}

const skipped = (ok: boolean, i: i32): i32 => {
  if (ok && i++ < 9) console.log(i)
  if (ok || i++ < 9) console.log(i)
  const a = ok ? i++ : 0
  const b = ok && next(i) + (i = 2) > 3
  const c = next(i) > 0 && (i = 2) > 1
  return b && c ? a : i
}

const compound = (i: i32, xs: i32[]): i32 => {
  let x = i
  x += x++
  x -= 1 + x--
  x += (x = 3) + 1
  while (xs[x] > x++) console.log(x)
  xs[0] = next(1) + x++
  return x
}

export const main = (): void => {
  console.log(test(1) + skipped(true, 1) + compound(1, [1, 2, 3, 9, 9, 9, 9, 9, 1, 1, 1, 1, 1, 1]))
}
