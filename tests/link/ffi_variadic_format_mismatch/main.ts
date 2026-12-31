// WP99 S7: a variable argument that its conversion does not read.
declare function printf(fmt: string, ...args: CVarArg[]): i32
declare function note(level: i32, format: CFormat<"printf">, ...args: CVarArg[]): i32
declare function getenv(name: string): CPtr | null

const each = (i: i32, u: u32, l: i64, ul: u64, f: f64, b: i8, s: string): void => {
  printf("%d", f)
  printf("%d", u)
  printf("%i", l)
  printf("%c", s)
  printf("%u", i)
  printf("%x", b)
  printf("%lld", i)
  printf("%jd", ul)
  printf("%llu", l)
  printf("%ld", ul)
  printf("%zu", l)
  printf("%f", i)
  printf("%s", i)
  printf("%s", getenv("HOME"))
  printf("%p", s)
  printf("%p", getenv("HOME"))
  printf("%*d", l, i)
  printf("%.*f", f, f)
  note(1, "%s %d", s, f)
  printf("%s", null)
  printf("%p", null)
}

export const main = (): i32 => 0
