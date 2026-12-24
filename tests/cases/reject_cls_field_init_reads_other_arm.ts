// What one arm of an `if` declares, the other does not see: the read in the
// `else` is of the constructor's `size`.
class Grid {
  cells: i32[] = [3].map((a): i32 => {
    if (a > 100) const size = 1; else return size;
    return 0;
  });

  constructor(size: i32) {
    this.cells.push(size);
  }
}

export const main = (): void => {
  console.log(new Grid(8).cells.length);
};
