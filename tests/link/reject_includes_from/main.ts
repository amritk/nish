// WP105 S2 (NL2955): `includes` takes no start index, on an array or a string.
export const main = (): i32 => {
  const xs: i32[] = [3, 1, 2];
  const late = xs.includes(3, 1);
  const s = "abc";
  return late || s.includes("a", 1) ? 1 : 0;
};
