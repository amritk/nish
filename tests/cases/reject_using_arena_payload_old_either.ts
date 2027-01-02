// A lookup in an array older than the block answers an old payload, and a file
// read in the block does not. A choice of the two is old only when both are.
const find = (names: string[], i: i32): Result<string, i32> =>
  i >= 0 && i < names.length ? Ok(names[i]) : Err(1);
const pass = (r: Result<string, i32>): Result<string, i32> => r;

export const main = (): i32 => {
  const names = ["one", "two", "three"];
  let last = "";
  for (let i = 0; i < 3; i++) {
    using a = arena();
    const r = i > 0 ? find(names, i) : pass(readFileSync("package.json"));
    if (r.isOk()) {
      last = r.value;
    }
  }
  console.log(last);
  return 0;
};
