// A store read as a value is refused wherever its value goes, and the message
// names the rewrite for that place.
interface Item {
  n: i32
}

const next = (n: i32): i32 => n * 2
const read = (n: i32): string | null => (n > 3 ? null : "x")

export const f = (xs: i32[], s: string, item: Item): i32 => {
  let a = 1
  let b = 2
  let n = 3
  let line: string | null = null
  if ((a = next(n)) === 0) b += 1
  while ((line = read(n)) !== null) n += 1
  while ((item.n = next(n)) > 0) n -= 1
  a = b = 1
  a += b -= 1
  const id = n++
  a = s.charCodeAt(--n)
  xs[n++] = id
  while (n-- > 0) a += 1
  while (n-- >= 0) a += 1
  while (--n > 0) a += 1
  do a += 1
  while (n-- > 0)
  for (a = n = 0; a < 3; a = n += 1) b += 1
  for (; b++ < 3; ) a += 1
  const both: i32[] = [n, (n = 4)]
  a = xs[0] = both[1]
  return n += 1
}
