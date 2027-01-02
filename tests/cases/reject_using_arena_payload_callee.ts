// A function that is passed a `Result` and hands its payload back returns the
// memory of the block that made the `Result`, though it allocates nothing.
const payload = (r: Result<string, i32>): string => (r.isErr() ? "" : r.value);

export const main = (): i32 => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    using a = arena();
    last = payload(readFileSync("package.json"));
  }
  console.log(last);
  return 0;
};
