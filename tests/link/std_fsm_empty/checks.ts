// `fsmBuild` refuses an empty list with `EmptyRules`, whether or not unreachable
// states are allowed: with no rule there is no table to lay out.
import { FsmBuildError, FsmRule, fsmBuild } from "nish/fsm";

enum Light { Red, Green }
enum Tick { Go, Stop }
enum Out { None, Beep }

export const fsmEmptyChecks = (): i32 => {
  const rules: FsmRule<Light, Tick, Out>[] = [];
  const strict = fsmBuild(rules, Light.Red, false);
  if (strict.ok || strict.error !== FsmBuildError.EmptyRules) {
    return 1;
  }
  const loose = fsmBuild(rules, Light.Red, true);
  if (loose.ok || loose.error !== FsmBuildError.EmptyRules) {
    return 2;
  }
  console.log("EmptyRules");
  return 0;
};
