// WP34 N3: one call fills at most 65,536 bytes, the Web API's limit, and more
// answers `Err(22)` (`EINVAL`) without writing a byte, natively and under
// runtime/nish.mjs alike (where Node's own method would throw a
// `QuotaExceededError`). Built with `--deny-panics`: the call is no panic site,
// so a strict module may call it and hand the failure on as its own error. The
// other `Err`, a source that fails, is the `os_` block of tests/run.js, which
// runs this program with `getrandom` answering EPERM.
const draw = (bytes: u8[]): string => {
  const r = crypto.getRandomValues(bytes);
  if (r.ok) {
    return `filled ${r.value.length}`;
  }
  return `err ${r.error}`;
};

export const main = (): i32 => {
  console.log(draw(new Array<u8>(0)));
  console.log(draw(new Array<u8>(65536)));
  console.log(draw(new Array<u8>(65537)));
  return 0;
};
