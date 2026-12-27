export class Metre {
  n: i32 = 1
}

export class Foot {
  label: string = "ft"
  n: i32 = 2
}

export const metres = (m: Metre): i32 => m.n
