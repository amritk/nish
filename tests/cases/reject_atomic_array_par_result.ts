// A parallel body hands back a number, a `boolean` or an enum, never an atomic array.
import { AtomicI32Array, parallelMap } from "nish/threads";
export const main = (): i32 => {
  const pool: AtomicI32Array[] = [new AtomicI32Array(4), new AtomicI32Array(4)];
  const xs: i32[] = [0, 1];
  const ys = parallelMap(xs, (x: i32): AtomicI32Array => pool[x]);
  return ys[0].load(0);
};
