// WP99 S7: a call with more or fewer arguments than its format reads.
declare function printf(fmt: string, ...args: CVarArg[]): i32

export const main = (): i32 => {
  printf("%d and %d", 1)
  printf("%d", 1, 2)
  printf("%*d", 1)
  printf("100%%", 1)
  return printf("%s")
}
