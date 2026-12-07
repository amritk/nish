// `readBytesSync` takes the path as a string; a number is not one.
export const main = (): i32 => {
  const r = readBytesSync(42);
  return r.ok ? 0 : 1;
};
