// The arrow answers an object older than the block, and the block stores a fresh
// array into it.
class Box {
  xs: i32[] = [];

  put(xs: i32[]): void {
    this.xs = xs;
  }
}

const each = (f: () => Box): void => {
  {
    using a = arena();
    const fresh: i32[] = [1];
    f().put(fresh);
  }
};

export const main = (): i32 => {
  const kept = new Box();
  each((): Box => {
    return kept;
  });
  console.log(`${kept.xs.length}`);
  return 0;
};
