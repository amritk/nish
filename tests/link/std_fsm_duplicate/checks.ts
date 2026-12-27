// `fsmBuild` refuses two rules with one `from` and `event` as
// `DuplicateTransition`, even when they agree on where to go and what to do. The
// same event from another state is no duplicate, and nor is another event from
// the same state.
import { FsmBuildError, FsmRule, fsmBuild } from "nish/fsm";

enum Light { Red, Green }
enum Tick { Go, Stop }
enum Out { None, Beep }

export const fsmDuplicateChecks = (): i32 => {
  const rules: FsmRule<Light, Tick, Out>[] = [
    { from: Light.Red, event: Tick.Go, to: Light.Green, effect: Out.Beep },
    { from: Light.Green, event: Tick.Go, to: Light.Green, effect: Out.None },
    { from: Light.Green, event: Tick.Stop, to: Light.Red, effect: Out.Beep },
  ];
  if (!fsmBuild(rules, Light.Red, false).ok) {
    return 1;
  }
  rules.push({ from: Light.Red, event: Tick.Go, to: Light.Red, effect: Out.None });
  const differs = fsmBuild(rules, Light.Red, false);
  if (differs.ok || differs.error !== FsmBuildError.DuplicateTransition) {
    return 2;
  }
  const twice: FsmRule<Light, Tick, Out>[] = [
    { from: Light.Red, event: Tick.Go, to: Light.Green, effect: Out.Beep },
    { from: Light.Red, event: Tick.Go, to: Light.Green, effect: Out.Beep },
  ];
  const same = fsmBuild(twice, Light.Red, false);
  if (same.ok || same.error !== FsmBuildError.DuplicateTransition) {
    return 3;
  }
  console.log("DuplicateTransition");
  return 0;
};
