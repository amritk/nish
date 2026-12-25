// A module constant and an imported C variable cannot share a name either.
import { limit } from "./c";
const limit: i32 = 4;

export const main = (): i32 => {
  return limit;
};
