// R7 follows the task's argument into its elements: `arg[i]`.
import { AtomicI32Array, scope } from "nish/threads";
const bump = (hist: AtomicI32Array[]): i32 => hist[0].add(0, 1);
export const main = (): i32 => {
  const hist: AtomicI32Array[] = [new AtomicI32Array(4), new AtomicI32Array(4)];
  const done: i32[] = [0];
  {
    using s = scope();
    s.spawn(bump, hist, done, 0);
    hist[1].max(0, 9);
  }
  return hist[0].load(0);
};
