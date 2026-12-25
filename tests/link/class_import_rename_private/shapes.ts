export class Point {
  x: i32 = 3
}

export class Line {
  length: f64 = 2.5
}

export interface Size {
  w: i32
}

export const width = (s: Size): i32 => s.w
