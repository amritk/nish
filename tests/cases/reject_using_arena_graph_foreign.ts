// A C function may keep what it is handed, so a call of one costs the block its
// graph.
declare function abs(n: i32): i32;

class Box {
  xs: i32[] = [];

  put(xs: i32[]): void {
    this.xs = xs;
  }
}

export const main = (): i32 => {
  const n = 3;
  {
    using a = arena();
    const box = new Box();
    box.put([abs(n)]);
  }
  console.log(`${n}`);
  return 0;
};
