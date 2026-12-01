// WP67: a string cause becomes a `new Error` link whose message is its text.
export const main = (): i32 => {
  const why: string = "permission denied";
  const e = new Error("open failed", { cause: why });
  const c = e.cause;
  if (c === null) {
    return 1;
  }
  console.log(`${e.message} <- ${c.name}: ${c.message}`);
  return 0;
};
