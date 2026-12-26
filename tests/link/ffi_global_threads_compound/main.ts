// WP99 S8: `+=` reads and writes, so it is refused under `--threads` as `=` is.
declare let level: i32;

export const main = (): i32 => {
  level += 1;
  return 0;
};
