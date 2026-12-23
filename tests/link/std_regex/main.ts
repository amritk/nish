import { runCosts } from "./cost";
import { runInside } from "./inside";
import { runSteps } from "./steps";
import { runSuite } from "./suite";

export const main = (): i32 => {
  const failed: i32 = runSuite() + runInside() + runSteps();
  return runCosts() ? failed : 1;
};
