// #182: `r.unwrapOr(d)` evaluates `d` on the `Err` path only
// (`emitUnwrapOr`). Here `r` is `Ok`, so the checked read in `d` never runs and
// says nothing about `i`; a walk that took `i < s.length` from it would prove
// the `s.charCodeAt(50)` below on a three-byte string, which reads past it. Run
// by tests/run.js: exit 1 with "index out of range: 50 >= 3" on stderr.
const parse = (n: i32): Result<i32, string> => (n < 0 ? Err("negative") : Ok(n));

const read = (s: string, i: i32): i32 => {
  const v = parse(1).unwrapOr(s.charCodeAt(i));
  return v + s.charCodeAt(i);
};

export const main = (): number => {
  console.log(`${read("abc", 50)}`);
  return 0;
};
