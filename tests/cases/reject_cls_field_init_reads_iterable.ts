// A `for...of` reads its iterable before its variable exists, so the second
// `size` is the constructor's parameter.
class Grid {
  cells: i32[] = [3].map((a): i32 => {
    for (const size of size) {
      return size;
    }
    return a;
  });

  constructor(size: i32[]) {
    this.cells[0] = size.length;
  }
}

export const main = (): i32 => new Grid([8]).cells.length;
