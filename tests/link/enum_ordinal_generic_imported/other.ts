// A second private `Gear` with three values, 8 first: the
// instance over it is not the one `main.ts` makes over its own `Gear`.
import { placed } from "./ordinals";

enum Gear {
  High = 8,
  Low = 4,
  Reverse = 2,
}

export const otherGear = (): i32 => placed(Gear.Reverse);
