// A generic body is checked in its own module, which finds the enums of the
// module that instantiates it, a sparse one, a dense one and a string one.
// `other.ts` has a private enum of the same name as one here.
import { placed } from "./ordinals";
import { otherGear } from "./other";

enum Gear {
  Low = 4,
  High = 8,
}

enum Light {
  Red,
  Amber,
  Green,
}

enum Role {
  Admin = "admin",
  Guest = "guest",
}

export const main = (): number => {
  console.log(placed(Gear.High));
  console.log(placed(Light.Green));
  console.log(placed(Role.Guest));
  console.log(otherGear());
  return 0;
};
