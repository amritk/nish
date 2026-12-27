// A private `PlainDate`, which has nothing to do with Temporal's.
class PlainDate {
  year: i32 = 2020
}

export const year = (): i32 => new PlainDate().year
