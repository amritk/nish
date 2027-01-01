// WP99 S7: a conversion no argument of a Nish program matches, by name.
declare function printf(fmt: string, ...args: CVarArg[]): i32

const each = (i: i32, l: i64, f: f64, s: string): void => {
  printf("%n", l)
  printf("%ls", s)
  printf("%lc", i)
  printf("%Lf", f)
  printf("%lf", f)
  printf("%m")
  printf("%1$d", i)
  printf("%qd", l)
  printf("%hhhd", i)
  printf("%hs", s)
  printf("%lp", s)
  printf("%5*d", i, i)
  printf("%é", i)
  printf("%5€", i)
  printf("100%")
}

export const main = (): i32 => 0
