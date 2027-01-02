// `step` takes a path and answers a number, but it puts the file's text into
// `process.argv`, which outlives the block it is called in.
const step = (path: string): i32 => {
  const args = process.argv;
  const r = readFileSync(path);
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
    n += step("package.json");
  }
  console.log(process.argv[0]);
  return n;
};
