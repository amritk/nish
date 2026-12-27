// The argument of `enumCount` runs before the array lands in its field. The
// assignment in it points `s` at the other shelf, so nothing is known about the
// length of the `s.table` read after it.
enum Level {
  Low = 10,
  High = 20,
}

class Shelf {
  table: i32[] = [];
  level: Level = Level.Low;
}

class Store {
  read(other: Shelf): i32 {
    let s: Shelf = new Shelf();
    s.table = new Array<i32>(enumCount((s = other).level));
    return s.table[1];
  }
}

export const main = (): i32 => new Store().read(new Shelf());
