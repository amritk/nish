// A generic body is checked in its own module, which finds the enums of the
// module that instantiates it, a sparse one, a dense one and a string one.
import { placed } from "./ordinals";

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
  return 0;
};
