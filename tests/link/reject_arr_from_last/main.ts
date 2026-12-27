// WP105 S1: `reduceRight`, `findLast` and `findLastIndex` walk from the last
// element. Each is refused by name, for the loop that counts down.
export const main = (): i32 => {
  const xs: i32[] = [3, 1, 2];
  const sum = xs.reduceRight((acc, x) => acc + x, 0);
  const at = xs.findLastIndex((x) => x === 1);
  const last = xs.findLast((x) => x > 1);
  return sum + at;
};
