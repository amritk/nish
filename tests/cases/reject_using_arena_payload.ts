// The payload of a `Result` made inside a `using arena()` block is the
// block's memory too, whether or not the block stored it there itself.
export const main = (): i32 => {
  let last = "";
  for (let i = 0; i < 3; i++) {
    using a = arena();
    const r = readFileSync("package.json");
    if (r.isOk()) {
      last = r.value;
    }
  }
  console.log(last);
  return 0;
};
