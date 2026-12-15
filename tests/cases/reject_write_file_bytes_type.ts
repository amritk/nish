// The bytes are a `u8[]`: a string is the text form, and a wider element
// type is not converted.
export const main = (): i32 => {
  const words: i32[] = [1, 2];
  const w = writeFileSync("build/test/a", words);
  return w.ok ? 0 : 1;
};
