import { runCosts } from "./cost";
import { runSuite } from "./suite";

export const main = (): i32 => {
  const failed: i32 = runSuite();
  return runCosts() ? failed : 1;
};
