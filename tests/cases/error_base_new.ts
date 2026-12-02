// WP67: `new Error(message)` builds an `Error` named "Error" with no cause.
export const main = (): i32 => {
  const e = new Error("disk full");
  console.log(`${e.name}: ${e.message}`);
  console.log(e.cause === null ? "no cause" : "cause");
  return 0;
};
