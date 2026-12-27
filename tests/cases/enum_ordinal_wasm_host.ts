// A page can hand a wasm module a number that is no member of a dense enum: as
// a host function's result, or written over an array the module exports. The
// ordinal compares it with the count, so the unchecked index stays in the table.
import { hNext, Mode } from "../host-import/host"

const WEIGHTS: readonly i32[] = [10, 20, 30]

export const fromHost = (m: Mode): i32 => WEIGHTS[enumOrdinal(hNext(m))];

export const cells: Mode[] = new Array<Mode>(3);

export const fromMemory = (i: i32): i32 => {
  if (i < 0 || i >= cells.length) {
    return -1;
  }
  return WEIGHTS[enumOrdinal(cells[i])];
};

// A member named in the call is no host's number, so it still folds.
export const named = (): i32 => enumOrdinal(Mode.Clip);
