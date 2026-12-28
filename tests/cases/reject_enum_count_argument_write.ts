// An array of `enumCount` slots lands in a field of `s`, and then an
// assignment points `s` at the other shelf, so nothing is known about the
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
    s.table = new Array<i32>(enumCount(s.level));
    s = other;
    return s.table[1];
  }
}

export const main = (): i32 => new Store().read(new Shelf());
