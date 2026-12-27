// A local arrow named `enumCount` is a function like any other: its answer
// proves no index, though the builtin's would.
export const main = (): i32 => {
  const t: i32[] = [1, 2];
  const enumCount = (x: i32): i32 => (x > 0 ? 100000000 : 0);
  const n = enumCount(1);
  console.log(t[n]);
  return 0;
};
