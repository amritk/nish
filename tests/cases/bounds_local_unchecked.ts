// A local function may be called `uncheckedGet` or `uncheckedSet`, and then it
// is an ordinary call. Both of these shorten the array they are given, so the
// length test above each call no longer holds after it and `t[1]` keeps its
// check. `wrong` reaches that check with an array that is one element short.
const afterGet = (t: i32[]): i32 => {
  const uncheckedGet = (xs: i32[], i: i32): i32 => {
    xs.pop();
    return i;
  };
  if (t.length < 2) {
    return 0;
  }
  const n = uncheckedGet(t, 0);
  return t[1] + n;
};

const afterSet = (t: i32[]): i32 => {
  const uncheckedSet = (xs: i32[], i: i32, v: i32): void => {
    xs.pop();
  };
  if (t.length < 2) {
    return 0;
  }
  uncheckedSet(t, 0, 7);
  return t[1];
};

export const test = (): i32 => afterGet([10, 20, 30]) + afterSet([1, 2, 3]);

export const wrong = (): i32 => afterGet([10, 20]);
