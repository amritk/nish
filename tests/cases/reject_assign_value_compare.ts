// `=` where `===` was meant: a boolean assignment that is the condition, or a
// part of its truth, is refused with the comparison first.
export const f = (q: boolean, n: i32): i32 => {
  let p = false
  let a = 0
  if (p = q) a += 1
  if (!(p = q)) a += 1
  if (n > 0 && (p = q)) a += 1
  if (n > 0) a += 1
  else if (p = q) a += 1
  while (p = q) a += 1
  do a += 1
  while (p = q)
  return a
}
