// WP99 S7: Windows gives `long` 32 bits and `size_t` and `ptrdiff_t` 64, so `%ld`
// refuses the 64-bit argument there that `%zd` takes.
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
