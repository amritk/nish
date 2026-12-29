// `Machine.step` answers `NoTransition` for a state and event no rule names, for
// every such pair of a table with one rule, and `can` says so first.
import { FsmRule, FsmStepError, fsmBuild } from "nish/fsm";

enum Light { Red, Green, Off }
enum Tick { Go, Stop }
enum Out { None, Beep }

export const fsmNoTransitionChecks = (): i32 => {
  const rules: FsmRule<Light, Tick, Out>[] = [
    { from: Light.Green, event: Tick.Stop, to: Light.Red, effect: Out.Beep },
  ];
  const built = fsmBuild(rules, Light.Green, true);
  if (!built.ok) {
    return 1;
  }
  const light = built.value;
  const states: Light[] = [Light.Red, Light.Green, Light.Off];
  const events: Tick[] = [Tick.Go, Tick.Stop];
  let refused = "";
  for (const state of states) {
    for (const event of events) {
      const move = light.step(state, event);
      if (move.ok !== light.can(state, event)) {
        return 2;
      }
      if (!move.ok && move.error === FsmStepError.NoTransition) {
        refused = `${refused} ${enumOrdinal(state)}${enumOrdinal(event)}`;
      }
    }
  }
  console.log(`NoTransition${refused}`);
  return 0;
};
