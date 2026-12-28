// A store is a statement: in an expression statement and in a `for` header's
// initializer and incrementor, with or without parentheses around it.
export const main = (): void => {
  let n = 0
  let sum = 0;
  (n = 2);
  ((sum += n));
  (n++);
  --n
  n--
  ++n
  for ((n = 0); n < 3; (n++)) sum += n
  for (n = 9; n > 0; n -= 4) sum += n
  for (sum++; n < 0; ++n) sum -= 1
  console.log(`${n} ${sum}`)
}
