export class C {
  x: i32
  constructor(x: i32) {
    this.x = x
  }
}

export const first = <T>(xs: readonly T[], none: T): T => {
  const hit = xs.find((x) => true)
  return hit ?? none
}
