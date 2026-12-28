// WP105 S2 (NL2954): `flat` and `flatMap` would build a new array on every call.
export const main = (): i32 => {
  const rows: i32[][] = [[3, 1], [2]];
  const all = rows.flat();
  return rows.flatMap((row) => row).length + all.length;
};
