// WP99 S15: an export may give a `declare class` layout to another Nish module
// of a native build. The importer cannot name it or build one (NL2746,
// `tests/link/export_declare_layout`), but it holds, passes on, reads and
// writes the one it is given.
declare class Point {
  x: i32
  y: i32
}

export const make = (): Point => {
  const p = new Point()
  p.x = 7
  return p
}

export const sum = (p: Point): i32 => p.x + p.y
