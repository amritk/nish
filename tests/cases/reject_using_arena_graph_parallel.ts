// A parallel body runs in the workers' own memory, which the block's graph does not
// cover, so one beside a graph costs the block its graph.
import { parallelMap } from "nish/threads";

class Box {
  xs: i32[] = [];

  put(xs: i32[]): void {
    this.xs = xs;
  }
}

export const main = (): i32 => {
  const input: i32[] = [1, 2, 3];
  {
    using a = arena();
    const box = new Box();
    box.put([1]);
    const doubled = parallelMap(input, (x) => x % 100);
    console.log(`${doubled.length + box.xs.length % 2}`);
  }
  console.log(`${input.length}`);
  return 0;
};
