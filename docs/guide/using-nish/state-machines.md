# State machines

A state machine is a list of rules: in this state, this event leads to that
state. `nish/fsm` checks the whole list when it is built, and then answers each
event with one table lookup. A connection, an upload, a checkout and a level of
a game are all easier to get right this way than with a few `boolean` fields
that must agree.

| You need | Go to |
| --- | --- |
| to decide between a machine and a `switch` | [When to use one](#when-to-use-one) |
| code to start from | [The template](#the-template) |
| a move that depends on a count or a setting | [Conditions are events](#conditions-are-events) |
| to know how a program reached a bad state | [Keep a trace](#keep-a-trace) |
| a picture of the rules | [Draw the machine](#draw-the-machine) |

Every declaration is in the [library reference](../../reference/fsm.md), and
the errors and limits are in
[The standard library](standard-library.md#nishfsm).

## When to use one

Use `nish/fsm` when:

- some events are wrong in some states, and a wrong one must be refused;
- several places in the program change the state, and the rules should be in
  one list;
- you want the rules checked, traced or drawn.

A [`switch`](../language/control-flow.md) over an enum is enough when there are
two or three states, or when each event does the same thing in every state. A
parser that looks at each byte of its input is also better as a `switch` in a
loop.

## The template

Copy this program and change the three enums, the rules and the bodies of the
last `switch`. It sends an upload and tries again after a failure.

<!-- nish:ok -->
```ts
import { FsmBuildError, FsmRule, Machine, fsmBuild } from "nish/fsm";

enum State {
  Idle,
  Sending,
  Waiting,
  Done,
  Failed,
}

enum Event {
  Start,
  Sent,
  Retry,
  GiveUp,
}

enum Effect {
  None,
  Send,
  SetTimer,
  Report,
}

type UploadMachine = Machine<State, Event, Effect>;

const uploadMachine = (): Result<UploadMachine, FsmBuildError> => {
  const rules: FsmRule<State, Event, Effect>[] = [
    { from: State.Idle, event: Event.Start, to: State.Sending, effect: Effect.Send },
    { from: State.Sending, event: Event.Sent, to: State.Done, effect: Effect.None },
    { from: State.Sending, event: Event.Retry, to: State.Waiting, effect: Effect.SetTimer },
    { from: State.Sending, event: Event.GiveUp, to: State.Failed, effect: Effect.Report },
    { from: State.Waiting, event: Event.Start, to: State.Sending, effect: Effect.Send },
  ];
  return fsmBuild(rules, State.Idle, false);
};

class Upload {
  private readonly machine: UploadMachine;
  private state: State;

  constructor(machine: UploadMachine) {
    this.machine = machine;
    this.state = machine.initial;
  }

  isDone(): boolean {
    return this.state === State.Done;
  }

  /** Takes `event`, or answers false and changes nothing when no rule allows it here. */
  handle(event: Event): boolean {
    const move = this.machine.step(this.state, event);
    if (!move.ok) {
      return false;
    }
    this.state = this.machine.next(move.value);
    this.run(this.machine.effect(move.value));
    return true;
  }

  private run(effect: Effect): void {
    switch (effect) { // no default: a new effect must get a case here
      case Effect.None:
        break;
      case Effect.Send:
        console.log("sending");
        break;
      case Effect.SetTimer:
        console.log("trying again in a second");
        break;
      case Effect.Report:
        console.log("the upload failed");
        break;
    }
  }
}

export const main = (): i32 => {
  const built = uploadMachine();
  if (!built.ok) {
    console.error("the upload rules are wrong");
    return 1;
  }
  const upload = new Upload(built.value);
  upload.handle(Event.Start);
  upload.handle(Event.Retry);
  if (!upload.handle(Event.Sent)) {
    console.log("nothing is being sent");
  }
  upload.handle(Event.Start);
  upload.handle(Event.Sent);
  return upload.isDone() ? 0 : 2;
};
```

```
sending
trying again in a second
nothing is being sent
sending
```

**Three enums.** One names the states, one the events and one the effects. An
effect is what the program must do because it moved. Give the effects a member
such as `None` for a move that needs no work.

**A function that builds the machine.** A module constant can hold neither the
list of rules nor the machine
([what it can hold](../../reference/language/declarations.md#module-storage)),
so a function makes both. Call it once, near the start of `main`, and pass the
machine to whatever needs it. `fsmBuild` answers a
[`Result`](../language/errors.md), because the rules can be wrong: two rules for
one state and event, or a state that nothing leads to. The `false` asks for that
last check, and `true` turns it off.

**The state is yours.** The machine holds only the rules, so each `Upload` keeps
its own `state` and all of them share one machine. `step` changes nothing. It
answers the move, or an error when no rule matches, and `next` and `effect` read
the move.

**The effect runs after the state changes.** An effect can therefore call
`handle` with the next event, and that event is judged in the new state.

**The last `switch` has no `default`.** Add a member to `Effect` and the program
does not compile until the `switch` has a `case` for it
([why](../language/control-flow.md#switch)). With a `default`, a new effect
would do nothing and nobody would be told.

## Conditions are events

A rule has no place for a condition such as "only if fewer than three attempts
were made". Decide it first, and send the event that says what you decided.
The template has two events for a failed upload, `Retry` and `GiveUp`, and the
code that sees the failure picks one:

<!-- nish:ok -->
```ts
enum Event {
  Start,
  Sent,
  Retry,
  GiveUp,
}

const MAX_ATTEMPTS: i32 = 3;

const afterFailure = (attempts: i32): Event =>
  attempts < MAX_ATTEMPTS ? Event.Retry : Event.GiveUp;

export const main = (): i32 => (afterFailure(3) === Event.GiveUp ? 0 : 1);
```

The count stays in your code, and the list of rules still shows both ways out of
`Sending`. To ask whether an event is allowed without moving, for example to
grey out a button, call `machine.can(state, event)`.

## Keep a trace

A refused event is usually the end of a longer story. An `FsmTrace` keeps the
last transitions, so the program can print how it got there. Record each move,
and dump the trace when `step` refuses one:

<!-- nish:ok -->
```ts
import { FsmRule, FsmTrace, Machine, fsmBuild, fsmTraceNew } from "nish/fsm";

enum Job {
  Queued,
  Running,
  Paused,
  Finished,
}

enum Ask {
  Run,
  Pause,
  Finish,
}

enum Work {
  None,
  Begin,
  Halt,
}

// In the order the members are declared.
const jobNames = (): string[] => ["Queued", "Running", "Paused", "Finished"];
const askNames = (): string[] => ["Run", "Pause", "Finish"];

class Worker {
  private readonly machine: Machine<Job, Ask, Work>;
  private readonly trace: FsmTrace<Job, Ask>;
  private state: Job;

  constructor(machine: Machine<Job, Ask, Work>, trace: FsmTrace<Job, Ask>) {
    this.machine = machine;
    this.trace = trace;
    this.state = machine.initial;
  }

  handle(event: Ask): boolean {
    const move = this.machine.step(this.state, event);
    if (!move.ok) {
      this.report(event);
      return false;
    }
    const to = this.machine.next(move.value);
    this.trace.record(this.state, event, to);
    this.state = to;
    return true;
  }

  private report(event: Ask): void {
    const asks = askNames();
    const i = enumOrdinal(event);
    const log = this.trace.dump(jobNames(), asks);
    if (log.ok && i < asks.length) {
      console.error(`${log.value}refused: ${asks[i]}`);
    }
  }
}

export const main = (): i32 => {
  const rules: FsmRule<Job, Ask, Work>[] = [
    { from: Job.Queued, event: Ask.Run, to: Job.Running, effect: Work.Begin },
    { from: Job.Running, event: Ask.Pause, to: Job.Paused, effect: Work.Halt },
    { from: Job.Paused, event: Ask.Run, to: Job.Running, effect: Work.Begin },
    { from: Job.Running, event: Ask.Finish, to: Job.Finished, effect: Work.None },
  ];
  const built = fsmBuild(rules, Job.Queued, false);
  if (!built.ok) {
    return 1;
  }
  const trace = fsmTraceNew(built.value, 16); // the last 16 transitions
  if (!trace.ok) {
    return 2;
  }
  const worker = new Worker(built.value, trace.value);
  const asked: Ask[] = [Ask.Run, Ask.Pause, Ask.Finish];
  for (const event of asked) {
    worker.handle(event);
  }
  return 0;
};
```

It prints the moves, oldest first, and then the event with no rule:

```log
Queued --Run--> Running
Running --Pause--> Paused
refused: Finish
```

The names of enum members are not in the compiled program, so `dump` takes them
as arrays, in the order the members are declared. The size of a trace is a power
of two from 2 to 1024. A trace belongs to one state: give each `Worker` its own.

## Draw the machine

`toMermaid` writes the rules as a [Mermaid](https://mermaid.js.org) diagram,
which GitHub draws in a Markdown file. `toDot` writes them for Graphviz. This
program draws the machine that every [PostgreSQL](postgres.md) connection in the
library follows:

<!-- nish:ok -->
```ts
import { pgLifecycle } from "nish/net/postgres";

export const main = (): i32 => {
  const built = pgLifecycle();
  if (!built.ok) {
    return 1;
  }
  const states: string[] = ["Auth", "ScramFirst", "ScramFinal", "Starting", "Ready", "Failed"];
  const events: string[] = [
    "AuthOk",
    "Sasl",
    "SaslContinue",
    "SaslFinal",
    "Idle",
    "StatementError",
    "Fail",
  ];
  const effects: string[] = [
    "Authenticated",
    "SendFirst",
    "SendProof",
    "VerifyServer",
    "ReportReady",
    "ReportError",
    "Close",
  ];
  const diagram = built.value.toMermaid(states, events, effects);
  if (!diagram.ok) {
    return 2; // a table is missing a name
  }
  console.log(diagram.value);
  return 0;
};
```

Its output is this diagram:

```mermaid
stateDiagram-v2
  state "Auth" as s0
  state "ScramFirst" as s1
  state "ScramFinal" as s2
  state "Starting" as s3
  state "Ready" as s4
  state "Failed" as s5
  [*] --> s0
  s0 --> s3 : AuthOk / Authenticated
  s0 --> s1 : Sasl / SendFirst
  s0 --> s5 : Fail / Close
  s1 --> s2 : SaslContinue / SendProof
  s1 --> s5 : Fail / Close
  s2 --> s3 : AuthOk / Authenticated
  s2 --> s2 : SaslFinal / VerifyServer
  s2 --> s5 : Fail / Close
  s3 --> s4 : Idle / ReportReady
  s3 --> s5 : Fail / Close
  s4 --> s4 : StatementError / ReportError
  s4 --> s5 : Fail / Close
```

An arrow is labelled with the event and then the effect. The text does not
depend on the order of your list, so you can commit the diagram and have a test
compare it with the program's output. An array with too few names is refused
with `FsmExportError.MissingName`.
