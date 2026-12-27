// The trace and the two exports of `nish/fsm`, with their text pinned in
// `expected.out`: a trace of 4 given ten transitions keeps the last four, and
// the machine of a database connection's opening prints as Mermaid and as DOT.
// The rules are listed out of order and an effect is numbered by its first use,
// so text in enum order comes from the ordinals and not from the list.
import {
  FSM_NO_ENTRY,
  FsmRule,
  FsmTrace,
  fsmBuild,
  fsmTraceEvent,
  fsmTraceFrom,
  fsmTraceNew,
  fsmTraceTo,
} from "nish/fsm";

enum PgState { Auth, ScramFirst, ScramFinal, Starting, Ready, Failed }
enum PgEvent { AuthOk, AuthSasl, SaslContinue, SaslFinal, ReadyForQuery, Fatal }
enum PgEffect { None, SendSaslInitial, SendSaslResponse, Fail }

// `Also` is another name for `A`, so the four states take four names.
enum Odd { A = 1, Also = 1, B = 2, C = 3, D = 4 }
enum Poke { Go, Turn }
enum Then { Nothing, Something }

const stateNames = (): string[] => ["Auth", "ScramFirst", "ScramFinal", "Starting", "Ready", "Failed"];
const eventNames = (): string[] => ["AuthOk", "AuthSasl", "SaslContinue", "SaslFinal", "ReadyForQuery", "Fatal"];
const effectNames = (): string[] => ["None", "SendSaslInitial", "SendSaslResponse", "Fail"];

const show = (trace: FsmTrace<PgState, PgEvent>): void => {
  const text = trace.dump(stateNames(), eventNames());
  console.log(text.ok ? `${trace.length()}:\n${text.value}` : "no name");
};

/** Names that hold what each format reads as syntax. Two are the same and one is empty. */
const oddNames = (): i32 => {
  const rules: FsmRule<Odd, Poke, Then>[] = [
    { from: Odd.B, event: Poke.Go, to: Odd.C, effect: Then.Nothing },
    { from: Odd.C, event: Poke.Turn, to: Odd.Also, effect: Then.Something },
  ];
  const built = fsmBuild(rules, Odd.B, true);
  if (!built.ok) {
    return 20;
  }
  const states: string[] = ["end", "end", "", "a\"b\\c&d\n_"];
  const events: string[] = ["say \"a:b;\" & \\n\n#1", "in direction, change Direction LR, ddirection LR"];
  const effects: string[] = ["é_0-9./<b>%%{}", "@AZ[`az{\0", "one more than the enum has"];
  const mermaid = built.value.toMermaid(states, events, effects);
  const dot = built.value.toDot(states, events, effects);
  if (!mermaid.ok || !dot.ok) {
    return 21;
  }
  console.log(mermaid.value);
  console.log(dot.value);
  return 0;
};

export const fsmDiagChecks = (): i32 => {
  const rules: FsmRule<PgState, PgEvent, PgEffect>[] = [
    { from: PgState.Starting, event: PgEvent.Fatal, to: PgState.Failed, effect: PgEffect.Fail },
    { from: PgState.Auth, event: PgEvent.Fatal, to: PgState.Failed, effect: PgEffect.Fail },
    { from: PgState.ScramFirst, event: PgEvent.Fatal, to: PgState.Failed, effect: PgEffect.Fail },
    { from: PgState.ScramFinal, event: PgEvent.Fatal, to: PgState.Failed, effect: PgEffect.Fail },
    { from: PgState.Auth, event: PgEvent.AuthSasl, to: PgState.ScramFirst, effect: PgEffect.SendSaslInitial },
    { from: PgState.Auth, event: PgEvent.AuthOk, to: PgState.Starting, effect: PgEffect.None },
    { from: PgState.ScramFirst, event: PgEvent.SaslContinue, to: PgState.ScramFinal, effect: PgEffect.SendSaslResponse },
    { from: PgState.ScramFinal, event: PgEvent.SaslFinal, to: PgState.Auth, effect: PgEffect.None },
    { from: PgState.Starting, event: PgEvent.ReadyForQuery, to: PgState.Ready, effect: PgEffect.None },
  ];
  const built = fsmBuild(rules, PgState.Auth, false);
  if (!built.ok) {
    return 1;
  }
  const machine = built.value;
  const made = fsmTraceNew(machine, 4);
  if (!made.ok) {
    return 2;
  }
  const trace = made.value;
  show(trace);

  // Ten events the machine accepts, which starts over once it is ready or has
  // failed.
  const events: PgEvent[] = [
    PgEvent.AuthSasl,
    PgEvent.SaslContinue,
    PgEvent.SaslFinal,
    PgEvent.AuthOk,
    PgEvent.ReadyForQuery,
    PgEvent.AuthSasl,
    PgEvent.Fatal,
    PgEvent.AuthSasl,
    PgEvent.SaslContinue,
    PgEvent.Fatal,
  ];
  let state = machine.initial;
  for (let i: i32 = 0; i < toI32(events.length); i++) {
    const event = events[i];
    const move = machine.step(state, event);
    if (!move.ok) {
      return 3;
    }
    const to = machine.next(move.value);
    trace.record(state, event, to);
    if (trace.length() !== (i < 3 ? i + 1 : 4)) {
      return 4;
    }
    const newest = trace.at(i < 3 ? i : 3);
    if (
      newest === FSM_NO_ENTRY ||
      fsmTraceFrom(newest) !== enumOrdinal(state) ||
      fsmTraceEvent(newest) !== enumOrdinal(event) ||
      fsmTraceTo(newest) !== enumOrdinal(to)
    ) {
      return 5;
    }
    if (i === 2) {
      show(trace);
    }
    state = to === PgState.Ready || to === PgState.Failed ? machine.initial : to;
  }
  show(trace);

  const mermaid = machine.toMermaid(stateNames(), eventNames(), effectNames());
  const dot = machine.toDot(stateNames(), eventNames(), effectNames());
  if (!mermaid.ok || !dot.ok) {
    return 6;
  }
  console.log(mermaid.value);
  console.log(dot.value);
  return oddNames();
};
