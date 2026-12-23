// Not listed in `noPanic`, so its own `panic` compiles under `--allow-panics`.
export const positive = (n: i32): i32 => {
  if (n < 0) {
    panic("negative")
  }
  return n
}
