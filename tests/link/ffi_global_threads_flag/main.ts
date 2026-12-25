// WP99 S8: `--threads` alone is a program with threads, and `++` is a write.
declare let level: i32;

export const main = (): i32 => {
  level++;
  return level;
};
