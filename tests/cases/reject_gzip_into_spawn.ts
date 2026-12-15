// A `scope()` task that calls `gzipInto` would race on its module tables with
// the scope's other tasks, and is refused like a `parallelMap` body.
import { scope } from "nish/threads";
import { gzipInto } from "nish/compress/gzip";
export const main = (): i32 => {
  const ins: u8[][] = [[1, 2, 3], [4, 5, 6]];
  const outs: i32[] = [0, 0];
  {
    using s = scope();
    s.spawn((src: u8[]): i32 => {
      const dst: u8[] = new Array<u8>(64);
      return gzipInto(src, 0, src.length, dst, 0);
    }, ins[0], outs, 0);
  }
  return outs[0];
};
