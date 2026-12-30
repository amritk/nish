// WP99 S7: a format the compiler cannot read. A `%n` in a computed one would
// write memory, and nothing could hold its arguments to it.
declare function printf(fmt: string, ...args: CVarArg[]): i32

const FORMAT: string = "%d\n"

const each = (text: string): void => {
  printf(text)
  printf(FORMAT, 1)
  printf("%d" + "\n", 1)
  printf(`${text}\n`)
}

export const main = (): i32 => 0
