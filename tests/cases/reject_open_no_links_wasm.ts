// The no-links open and the modified time of an open file exist on no wasm
// target: WASI has neither `openat2` nor a descriptor the host resolved that way.
export const main = (): number => {
  const fd = fileOpenNoLinks("x").unwrapOr(-1);
  const at = fileMtime(fd).unwrapOr(-1);
  return at > 0 ? 1 : 0;
};
