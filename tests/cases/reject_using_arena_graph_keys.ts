// `keys()` hands out an older `Map`'s own key objects.
class Box {
  xs: i32[] = [];

  put(xs: i32[]): void {
    this.xs = xs;
  }
}

export const main = (): i32 => {
  const counts = new Map<Box, i32>();
  counts.set(new Box(), 1);
  {
    using a = arena();
    const fresh: i32[] = [1, 7];
    for (const box of counts.keys()) {
      box.put(fresh);
    }
  }
  console.log(`${counts.size}`);
  return 0;
};
