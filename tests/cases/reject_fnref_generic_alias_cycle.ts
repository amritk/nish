// WP93 S1: a generic alias whose function type names the alias itself is a
// cycle, refused where it is declared rather than followed forever.
type Loop<T> = (next: Loop<T>) => T

const stop = (next: Loop<i32>): i32 => 0

export const main = (): i32 => {
  const f: Loop<i32> = stop
  return f(f)
}
