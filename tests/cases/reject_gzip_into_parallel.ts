// `gzipInto` keeps its hash table and CRC table in module storage, so two
// threads calling it at once would race on them: a parallel body that calls
// it is refused as a write its caller can see.
import { parallelMap } from "nish/threads";
import { gzipInto } from "nish/compress/gzip";
export const main = (): i32 => {
  const ins: u8[][] = [[1, 2, 3], [4, 5, 6]];
  const outs = parallelMap(ins, (src: u8[]): i32 => {
    const dst: u8[] = new Array<u8>(64);
    return gzipInto(src, 0, src.length, dst, 0);
  });
  return outs[0];
};
