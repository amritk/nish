// The `break` counterpart of #181 in a `for`, on a string, with the `break`
// under an `if`. The check `s.charCodeAt(k)` passes in the condition proves
// `k < s.length`; the first pass sets `k = 100` and leaves, so the condition
// proves nothing about `k` after the loop. Run by tests/run.js: exit 1 with
// "index out of range: 100 >= 3" on stderr.
export const main = (): number => {
  const s = "abc";
  let k = 2;
  let n = 0;
  for (; s.charCodeAt(k) > 0 && n < 10; n = n + 1) {
    if (n === 0) {
      k = 100;
      break;
    }
  }
  console.log(`${s.charCodeAt(k)}`);
  return 0;
};
