// A method with 31 parameters is not followed, so the store into `this` is refused.
class Grid {
  cells: i32[] = [];

  put(
    p0: i32, p1: i32, p2: i32, p3: i32, p4: i32, p5: i32,
    p6: i32, p7: i32, p8: i32, p9: i32, p10: i32, p11: i32,
    p12: i32, p13: i32, p14: i32, p15: i32, p16: i32, p17: i32,
    p18: i32, p19: i32, p20: i32, p21: i32, p22: i32, p23: i32,
    p24: i32, p25: i32, p26: i32, p27: i32, p28: i32, p29: i32,
    p30: i32
  ): void {
    this.cells = [p0, p30];
  }
}

export const main = (): i32 => {
  let total = 0;
  {
    using a = arena();
    const grid = new Grid();
    grid.put(
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
      15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
      30
    );
    for (const cell of grid.cells) {
      total = total + cell;
    }
  }
  console.log(`${total}`);
  return 0;
};
