// WP105 S2 (NL2956): `concat` would build a new array on every call.
export const main = (): i32 => {
  const xs: i32[] = [3, 1];
  const ys: i32[] = [2];
  return xs.concat(ys).length;
};
