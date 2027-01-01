// `values()` of an older `Set` hands out its older objects.
class Box {
  xs: i32[] = [];

  put(xs: i32[]): void {
    this.xs = xs;
  }
}

export const main = (): i32 => {
  const boxes = new Set<Box>();
  boxes.add(new Box());
  {
    using a = arena();
    const fresh: i32[] = [1, 7];
    for (const box of boxes.values()) {
      box.put(fresh);
    }
  }
  console.log(`${boxes.size}`);
  return 0;
};
