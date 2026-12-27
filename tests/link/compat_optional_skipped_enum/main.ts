// WP28 C1, `optional-chaining`: an enum assignment among a skipped call's
// arguments may not have run, so `k` after the call would be `Kind.A | Kind.B`.
// The compatibility dialect refuses the assignment as the strict one does
// (NL2953), so a skipped call leaves every local as it was.

import { Cell, Kind } from "./cell";

// The receiver is a parameter, so neither dialect nor tsc knows it is missing.
const held = (z: Cell | null): void => {
  let k: Kind = Kind.A;
  z?.take((k = Kind.B));
  console.log(k === Kind.A ? "skipped" : "ran");
};

export const main = (): void => {
  held(new Cell());
  held(null);
};
