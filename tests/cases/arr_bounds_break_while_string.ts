// The `break` counterpart of #181 in a `while`, on a string. The check
// `s.charCodeAt(2)` passes in the condition proves three bytes, the body rebinds
// `s` to one and leaves by `break`, so the same read after the loop is not
// proven by the condition. Run by tests/run.js: exit 1 with "index out of
// range: 2 >= 1" on stderr.
export const main = (): number => {
  let s = "abc";
  while (s.charCodeAt(2) > 0) {
    s = "a";
    break;
  }
  console.log(`${s.charCodeAt(2)}`);
  return 0;
};
