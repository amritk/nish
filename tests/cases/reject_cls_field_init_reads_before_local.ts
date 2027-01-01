// An arrow's own `const size` is its own only once declared: the read above it
// is of the outer `size`, which here is the constructor's parameter.
class Grid {
  cells: i32[] = [3].map((a): i32 => {
    if (a > 0) {
      const before = size;
      const size = 1;
      return before === size ? a : 0;
    }
    return 0;
  });

  constructor(size: i32) {
    this.cells[0] = size;
  }
}

export const main = (): i32 => new Grid(8).cells.length;
