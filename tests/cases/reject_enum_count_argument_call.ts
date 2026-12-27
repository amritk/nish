// `new Array<T>(enumCount(k))` has a known length, and `k` still runs. Here it
// replaces the `Shelf` the store has already picked, so the table lands on the
// old one and `this.shelf.table` is empty.
enum Level {
  Low = 10,
  High = 20,
}

class Shelf {
  table: i32[] = [];
}

class Store {
  shelf: Shelf = new Shelf();

  replace(): Level {
    this.shelf = new Shelf();
    return Level.Low;
  }

  read(): i32 {
    this.shelf.table = new Array<i32>(enumCount(this.replace()));
    return this.shelf.table[1];
  }
}

export const main = (): i32 => new Store().read();
