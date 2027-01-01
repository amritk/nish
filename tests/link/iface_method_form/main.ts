// The importer's own code is fine; the refusal is `shape.ts`'s.
import { Shape } from "./shape";

const sides = (s: Shape): i32 => 4;

export const main = (): void => {
  console.log("unreached");
};
