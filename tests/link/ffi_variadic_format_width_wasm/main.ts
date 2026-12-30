// WP99 S7: wasm32 gives `long`, `size_t` and `ptrdiff_t` 32 bits, so a 64-bit
// argument of `%ld`, `%zu` or `%td` is refused there.
declare function printf(fmt: string, ...args: CVarArg[]): i32

const each = (i: i32, l: i64, u: u32, ul: u64): void => {
  printf("%ld %lu", i, u)
  printf("%zd %zu %td", l, ul, l)
  printf("%ld", l)
  printf("%lu", ul)
  printf("%zu", u)
  printf("%td", i)
}

export const main = (): i32 => 0
