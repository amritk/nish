// An assignment read as a value where the line above it is not a place to
// write one: a body with no braces, or a `for` header. The message says where
// the two lines go, and steps a field with `+= 1`, which `++` cannot.

class Counter {
  next: i32 = 0
}

const unbracedIf = (c: boolean, i: i32): i32 => {
  let n = i
  let x = 0
  if (c) x = n++
  else x = n--
  return x + n
}

const unbracedLoops = (xs: i32[]): i32 => {
  let n = 0
  let k = 0
  while (n < xs.length) k += n++
  do k += n--
  while (n > 0)
  for (let i = 0; i < 2; i++) k += n++
  for (const x of xs) k += n = x
  return k
}

const unbracedReturn = (c: boolean): i32 => {
  let i = 0
  if (c) return (i = 2)
  if (c) if ((i = 3) === 3) return i
  if (c) console.log(c && (i = 4) > 3)
  if (c) for (i = i++; i < 9; i++) console.log(i)
  return i
}

const sharedDeclaration = (n: i32): i32 => {
  let i = n
  const a = i, b = ++i
  for (let j = 0, k = i++; j < k; j++) i += j
  const [x, y] = [i++, 1]
  return a + b + x + y
}

const headers = (a: i32[]): i32 => {
  let i = 0
  let k = 0
  let n = 0
  for (i = k = 0; i < 3; i = k += 1) n += k
  for (let j = n++; j < 3; j++) k += j
  for (i = 0; i < 3; i += k++) {
    n += 1
  }
  return n
}

const fields = (c: Counter): i32 => {
  const id = c.next++
  const last = --c.next
  if (id > 1 && ++c.next > 3) return 0
  return id + last
}

const skippedLoops = (s: string): i32 => {
  let i = 0
  let c = 0
  while (i < s.length && (c = s.charCodeAt(i)) !== 32) {
    i += 1
  }
  for (; i < s.length && (c = s.charCodeAt(i)) !== 33; i++) {}
  for (; (c = i) < 4; i++) {}
  return c
}

export const main = (): void => {
  console.log(
    unbracedIf(true, 1) + unbracedLoops([1]) + unbracedReturn(true) + sharedDeclaration(1) + headers([1]) + fields(new Counter()) + skippedLoops("a b!"),
  )
}

