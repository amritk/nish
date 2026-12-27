// WP99 S15: A `Result` holding a layout is as undescribable in a `.d.ts` as the layout itself.
declare class Point {
  x: i32
}

export const get = (): Result<Point, string> => Ok(new Point())

export const main = (): number => {
  return 0
}
