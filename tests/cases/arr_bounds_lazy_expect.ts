// #182 for `expect`: the message is evaluated on the `Err` path only
// (`emitExpect`), and that path exits. Here `r` is `Ok`, so the checked read in
// the message never runs and says nothing about `i`; a walk that took
// `i < s.length` from it would prove the `s.charCodeAt(50)` below on a
// three-byte string. Run by tests/run.js: exit 1 with
// "index out of range: 50 >= 3" on stderr.
const parse = (n: i32): Result<i32, string> => (n < 0 ? Err("negative") : Ok(n));

const read = (s: string, i: i32): i32 => {
  const v = parse(1).expect(`no value, ${s.charCodeAt(i)} bytes`);
  return v + s.charCodeAt(i);
};

export const main = (): number => {
  console.log(`${read("abc", 50)}`);
  return 0;
};
