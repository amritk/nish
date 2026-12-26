/** Reached by `main.ts` only as the result of a call through a reference. */
export class Point {
  x: i32
  y: i32

  constructor(x: i32, y: i32) {
    this.x = x
    this.y = y
  }
}

export type Place = (x: i32) => Point

const place = (x: i32): Point => new Point(x, 7)

export class Mover {
  place: Place

  constructor() {
    this.place = place
  }
}

export const mover = (): Mover => new Mover()
