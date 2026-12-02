// WP67: `Error`'s fields are `readonly` through the interface, so writing
// through an `Error` cannot change an implementer's `name`.
export const main = (): i32 => {
  const e = new Error("read failed");
  e.name = "Other";
  return 0;
};
