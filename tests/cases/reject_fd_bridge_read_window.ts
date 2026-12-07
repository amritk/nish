// `fileReadAtResult` reads into the window `[off, off + len)` of `buf`, which
// must be proven inside it as `fileReadAt`'s is: a window past the end of an
// eight-byte buffer is refused, so the bridge reads only into the program's own
// array. A default build refuses it; the `.args` names `--deny-panics` only
// because the harness adds `--allow-panics` to a case that does not, and that
// build compiles the call with a runtime `nish_panic_slice` instead.
export const main = (): i32 => {
  const buf: u8[] = new Array<u8>(8);
  const r = fileReadAtResult(0, buf, 0, 100, toI64(0));
  console.log(r.ok ? "ok" : `err ${r.error}`);
  return 0;
};
