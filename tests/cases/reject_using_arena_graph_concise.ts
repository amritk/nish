// A body that is one expression is followed like any other: this one answers what
// it is given, and `kept` is older than the block.
class Box {
  xs: i32[] = [];

  put(xs: i32[]): void {
    this.xs = xs;
  }
}

const same = (box: Box): Box => box;

export const main = (): i32 => {
  let kept = new Box();
  {
    using a = arena();
    const box = new Box();
    box.put([1]);
    kept = same(box);
  }
  console.log(`${kept.xs.length}`);
  return 0;
};
