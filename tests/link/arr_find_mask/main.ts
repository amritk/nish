import { any, eq, mask32x4, splatI32x4 } from "nish:simd";
import { wantedX } from "./wanted";

// WP105 S1: a `find` callback over inline records may hand a mask to a helper,
// because a mask leads to no record. A link case and not a `tests/cases` one:
// `--emit-ts` writes the import of `mask32x4`, which is only a type, and the
// runtime module has no export of that name.
interface P {
  x: i32;
}

const anyLane = (m: mask32x4): boolean => any(m);

export const main = (): i32 => {
  const ps: P[] = [{ x: 1 }, { x: 2 }];
  const wanted = splatI32x4(wantedX());
  const found = ps.find((p) => anyLane(eq(splatI32x4(p.x), wanted)));
  console.log(found === undefined ? "none" : `${found.x}`);
  return 0;
};
