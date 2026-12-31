// WP99 S7: wasm32 gives `long`, `size_t` and `ptrdiff_t` 32 bits, so a 64-bit
// argument of `%ld`, `%zu` or `%td` is refused there.
declare function printf(fmt: string, ...args: CVarArg[]): i32

const each = (i: i32, l: i64, u: u32, ul: u64): void => {
  // A literal that fits 32 bits takes them, and one that does not is refused.
  printf("%ld %lu %ld %ld", 5, 6, -7, i > 0 ? 8 : (9))
  printf("%ld %ld", 2147483648, i > 0 ? 1 : 5000000000)
  printf("%lu %ld", 4294967296, -(-2147483648))
  printf("%ld %lu", i, u)
  printf("%zd %zu %td", l, ul, l)
  printf("%ld", l)
  printf("%lu", ul)
  printf("%zu", u)
  printf("%td", i)
}

export const main = (): i32 => 0
