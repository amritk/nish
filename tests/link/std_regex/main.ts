import { runCosts } from "./cost";
import { runInside } from "./inside";
import { runSteps } from "./steps";
import { runSuite } from "./suite";

export const main = (): i32 => {
  return runSuite() + runInside() + runSteps() + runCosts();
};
