// `FsmTrace.at` answers `FSM_NO_ENTRY` outside what the trace holds: one past
// the end, before the start, and at a place that is in the ring but not yet
// written. That answer reads as ordinals no enum of a machine has.
import {
  FSM_NO_ENTRY,
  FsmRule,
  fsmBuild,
  fsmTraceEvent,
  fsmTraceFrom,
  fsmTraceNew,
  fsmTraceTo,
} from "nish/fsm";

enum Light { Red, Green }
enum Tick { Go, Stop }
enum Out { None, Beep }

const lightRules = (): FsmRule<Light, Tick, Out>[] => [
  { from: Light.Red, event: Tick.Go, to: Light.Green, effect: Out.Beep },
  { from: Light.Green, event: Tick.Stop, to: Light.Red, effect: Out.None },
];

export const fsmTraceRangeChecks = (): i32 => {
  const built = fsmBuild(lightRules(), Light.Red, false);
  if (!built.ok) {
    return 1;
  }
  const made = fsmTraceNew(built.value, 2);
  if (!made.ok) {
    return 2;
  }
  const trace = made.value;
  if (trace.at(0) !== FSM_NO_ENTRY) {
    return 3;
  }
  // The entry of three zeros, which is not the same as none.
  trace.record(Light.Red, Tick.Go, Light.Red);
  if (trace.at(0) !== 0 || trace.at(1) !== FSM_NO_ENTRY) {
    return 4;
  }
  for (let i: i32 = 0; i < 4; i++) {
    trace.record(Light.Green, Tick.Stop, Light.Red);
    if (trace.at(1) === FSM_NO_ENTRY) {
      return 5;
    }
    const outside: i32[] = [2, 3, 2147483647, -1, -2147483648];
    for (const place of outside) {
      if (trace.at(place) !== FSM_NO_ENTRY) {
        return 6;
      }
    }
  }
  const none = FSM_NO_ENTRY;
  if (fsmTraceFrom(none) !== 65535 || fsmTraceEvent(none) !== 65535 || fsmTraceTo(none) !== 65535) {
    return 7;
  }
  console.log("ok");
  return 0;
};
