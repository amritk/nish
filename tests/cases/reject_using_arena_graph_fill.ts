// `fill` is not a method the analysis follows, so the block loses its graph.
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
    box.put([n, n]);
    box.xs.fill(7);
  }
  console.log(`${n}`);
  return 0;
};
