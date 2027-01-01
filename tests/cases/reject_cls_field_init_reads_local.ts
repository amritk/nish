// A constructor's local is declared in its body, after the initializers ran.
const make = (n: i32): i32[] => new Array<i32>(n);

class Grid {
  cells: i32[] = make(size);

  constructor() {
    const size = 4;
    this.cells[0] = size;
  }
}

export const main = (): i32 => new Grid().cells.length;
