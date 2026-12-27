// A table with too few names is `MissingName`. The exports want a name for
// every member of an enum, used by a rule or not. A dump wants one only for
// what the trace holds.
import { FsmExportError, FsmRule, FsmTrace, Machine, fsmBuild, fsmTraceNew } from "nish/fsm";

enum Light { Red, Green, Off }
enum Tick { Go, Stop, Cut }
enum Out { None, Beep, Buzz }

/** Whether both exports answer `MissingName` for these tables. */
const refused = (
  machine: Machine<Light, Tick, Out>,
  states: string[],
  events: string[],
  effects: string[]
): boolean => {
  const mermaid = machine.toMermaid(states, events, effects);
  const dot = machine.toDot(states, events, effects);
  return (
    !mermaid.ok &&
    mermaid.error === FsmExportError.MissingName &&
    !dot.ok &&
    dot.error === FsmExportError.MissingName
  );
};

/** Whether a dump answers `MissingName` for these tables. */
const dumpRefused = (trace: FsmTrace<Light, Tick>, states: string[], events: string[]): boolean => {
  const text = trace.dump(states, events);
  return !text.ok && text.error === FsmExportError.MissingName;
};

export const fsmNamesChecks = (): i32 => {
  const two: string[] = ["a", "b"];
  const three: string[] = ["a", "b", "c"];
  // No rule uses the last member of any of the three.
  const rules: FsmRule<Light, Tick, Out>[] = [
    { from: Light.Red, event: Tick.Go, to: Light.Green, effect: Out.Beep },
    { from: Light.Green, event: Tick.Stop, to: Light.Red, effect: Out.None },
  ];
  const built = fsmBuild(rules, Light.Red, true);
  if (!built.ok) {
    return 1;
  }
  const machine = built.value;
  if (!machine.toMermaid(three, three, three).ok || !machine.toDot(three, three, three).ok) {
    return 2;
  }
  if (!refused(machine, two, three, three)) {
    return 3;
  }
  if (!refused(machine, three, two, three)) {
    return 4;
  }
  if (!refused(machine, three, three, two)) {
    return 5;
  }

  const none: string[] = [];
  const made = fsmTraceNew(machine, 2);
  if (!made.ok) {
    return 6;
  }
  const trace = made.value;
  if (dumpRefused(trace, none, none)) {
    return 7;
  }
  trace.record(Light.Red, Tick.Go, Light.Green);
  if (!trace.dump(two, two).ok || !dumpRefused(trace, none, two) || !dumpRefused(trace, two, none)) {
    return 8;
  }
  trace.record(Light.Off, Tick.Go, Light.Red);
  if (!dumpRefused(trace, two, two)) {
    return 9;
  }
  trace.record(Light.Red, Tick.Go, Light.Off);
  trace.record(Light.Red, Tick.Go, Light.Off);
  if (!dumpRefused(trace, two, two)) {
    return 10;
  }
  trace.record(Light.Red, Tick.Cut, Light.Red);
  trace.record(Light.Red, Tick.Cut, Light.Red);
  if (!dumpRefused(trace, two, two) || !trace.dump(two, three).ok) {
    return 11;
  }
  console.log("ok");
  return 0;
};
