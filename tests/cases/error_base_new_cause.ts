// WP67: `new Error(message, { cause })` keeps the error it wraps as `cause`.
export const main = (): i32 => {
  const inner = new Error("socket closed");
  const outer = new Error("fetch failed", { cause: inner });
  // lib types an `Error`'s `cause` as `unknown`, so the link is read by
  // identity here; S3's `errorChain` reads its text.
  console.log(`${outer.message} <- ${inner.message}`);
  const c = outer.cause;
  if (c === null) {
    return 1;
  }
  return c === inner ? 0 : 2;
};
