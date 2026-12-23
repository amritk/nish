import { runCosts } from "./cost";
import { runInside } from "./inside";
import { runSuite } from "./suite";

export const main = (): i32 => {
  const failed: i32 = runSuite() + runInside();
  return runCosts() ? failed : 1;
};
