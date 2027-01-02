// `r` starts as a lookup in an array older than the block, and is then given a
// file read in the block: what a `let` was declared with says nothing later.
const find = (names: string[], i: i32): Result<string, i32> =>
  i >= 0 && i < names.length ? Ok(names[i]) : Err(1);
const pass = (r: Result<string, i32>): Result<string, i32> => r;

export const main = (): i32 => {
  const names = ["one", "two", "three"];
  let last = "";
  for (let i = 0; i < 3; i++) {
    using a = arena();
    let r = find(names, i);
    if (r.isErr()) {
      console.log("no name");
    }
    r = pass(readFileSync("package.json"));
    if (r.isOk()) {
      last = r.value;
    }
  }
  console.log(last);
  return 0;
};
