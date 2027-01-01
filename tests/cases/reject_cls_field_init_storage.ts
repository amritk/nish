// Module storage is zero-filled and runs no code, so it holds no class, and
// no initializer of one ever runs there.
const one = (): i32 => 1;

class Cell {
  n: i32 = one();
}

const cells = new Array<Cell>(4);

export const main = (): i32 => 0;
