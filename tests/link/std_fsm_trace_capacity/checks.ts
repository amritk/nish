// `fsmTraceNew` answers `BadCapacity` for a capacity that is no power of two
// from 2 to 1024, and takes the two at the ends of that range.
import { FsmRule, FsmTraceError, fsmBuild, fsmTraceNew } from "nish/fsm";

enum Light { Red, Green }
enum Tick { Go, Stop }
enum Out { None, Beep }

const lightRules = (): FsmRule<Light, Tick, Out>[] => [
  { from: Light.Red, event: Tick.Go, to: Light.Green, effect: Out.Beep },
  { from: Light.Green, event: Tick.Stop, to: Light.Red, effect: Out.None },
];

export const fsmTraceCapacityChecks = (): i32 => {
  const built = fsmBuild(lightRules(), Light.Red, false);
  if (!built.ok) {
    return 1;
  }
  const refused: i32[] = [3, 0, 1, -1, -4, 6, 1000, 1025, 2048, -2147483648];
  for (const capacity of refused) {
    const made = fsmTraceNew(built.value, capacity);
    if (made.ok || made.error !== FsmTraceError.BadCapacity) {
      return 2;
    }
  }
  const taken: i32[] = [2, 4, 1024];
  for (const capacity of taken) {
    const made = fsmTraceNew(built.value, capacity);
    if (!made.ok) {
      return 3;
    }
    const trace = made.value;
    for (let i: i32 = 0; i < capacity; i++) {
      trace.record(Light.Red, Tick.Go, Light.Green);
    }
    trace.record(Light.Green, Tick.Stop, Light.Red);
    if (trace.length() !== capacity) {
      return 4;
    }
  }
  console.log("ok");
  return 0;
};
