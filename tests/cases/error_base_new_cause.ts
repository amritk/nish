// WP67: `new Error(message, { cause })` keeps the error it wraps as `cause`.
export const main = (): i32 => {
  const inner = new Error("socket closed");
  const outer = new Error("fetch failed", { cause: inner });
  const c = outer.cause;
  if (c === null) {
    return 1;
  }
  console.log(`${outer.message} <- ${c.message}`);
  return 0;
};
