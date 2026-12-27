// WP99 S15: a WASI module gives its exports to a WebAssembly host, which reads no C header.
declare class Point {
  x: i32
}

export const readX = (p: Point): i32 => p.x

export const main = (): number => {
  return 0
}
