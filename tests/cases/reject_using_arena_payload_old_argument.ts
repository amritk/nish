// `pass` allocates nothing and answers what it was handed, so its answer is as
// new as its argument: here, a file read in the block.
const pass = (r: Result<string, i32>): Result<string, i32> => r;

export const main = (): i32 => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    using a = arena();
    const r = pass(pass(readFileSync("package.json")));
    if (r.isOk()) {
      last = r.value;
    }
  }
  console.log(last);
  return 0;
};
