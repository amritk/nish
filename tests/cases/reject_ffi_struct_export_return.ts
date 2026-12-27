// WP99 S15: A C header describes a layout an exported function gives; an N-API binding cannot.
declare class Point {
  x: i32
}

export const origin = (): Point => new Point()

export const main = (): number => {
  return 0
}
