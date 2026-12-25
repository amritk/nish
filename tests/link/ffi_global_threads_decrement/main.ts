// WP99 S8: a prefix `--` is a write, refused under `--threads`.
declare let level: i32;

export const main = (): i32 => {
  --level;
  return 0;
};
