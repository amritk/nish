// `appendFileSync` takes a string or a builder, and nothing else: a number is
// not turned into text on the way.
export const main = (): i32 => {
  const w = appendFileSync("build/test/builder_file_reject_append", 42);
  return w.ok ? 0 : 1;
};
