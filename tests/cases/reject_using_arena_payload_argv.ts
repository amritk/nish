// `put` takes nothing but the `Result` and answers a number, but `process.argv` is
// one array for the whole program, so the payload outlives the block inside it.
const put = (r: Result<string, i32>): i32 => {
  const args = process.argv;
  if (r.isErr() || args.length === 0) {
    return 0;
  }
  args[0] = r.value;
  return 1;
};

export const main = (): i32 => {
  let n = 0;
  for (let i = 0; i < 3; i++) {
    using a = arena();
    n += put(readFileSync("package.json"));
  }
  console.log(process.argv[0]);
  return n;
};
