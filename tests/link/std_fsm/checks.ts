// `nish/fsm`: one machine walked through a script of events, each move printed
// as the state it leads to and the effect it asks for. The rules give two
// states the same effect, list the effects out of their enum's order, and lead
// one state to itself, so a table that mixed up an ordinal with an effect's
// number would print another line. `args` denies every capability: the module is
// pure, and the build is the proof.
import { FsmBuildError, FsmRule, Machine, fsmBuild } from "nish/fsm";

enum Job { Queued = "queued", Running = "running", Paused = "paused", Done = "done" }
enum Ask { Start = 10, Pause = 20, Resume = 30, Tick = 40, Finish = 50 }
enum Act { None = "none", Log = "log", Spawn = "spawn", Reap = "reap" }

const jobMachine = (
  initial: Job,
  allowUnreachable: boolean,
): Result<Machine<Job, Ask, Act>, FsmBuildError> => {
  const rules: FsmRule<Job, Ask, Act>[] = [
    { from: Job.Queued, event: Ask.Start, to: Job.Running, effect: Act.Spawn },
    { from: Job.Running, event: Ask.Tick, to: Job.Running, effect: Act.None },
    { from: Job.Running, event: Ask.Pause, to: Job.Paused, effect: Act.Log },
    { from: Job.Paused, event: Ask.Resume, to: Job.Running, effect: Act.Log },
    { from: Job.Running, event: Ask.Finish, to: Job.Done, effect: Act.Reap },
  ];
  return fsmBuild(rules, initial, allowUnreachable);
};

/** The bits of `mask`, lowest first, one digit for each of the five events. */
const bits = (mask: u64): string => {
  const digits: string[] = [];
  for (let i: i32 = 0; i < 5; i++) {
    digits.push(`${(mask >>> toU64(i)) & 1}`);
  }
  return digits.join("");
};

export const fsmWalkChecks = (): i32 => {
  const built = jobMachine(Job.Queued, false);
  if (!built.ok) {
    console.log(`build ${toI32(enumOrdinal(built.error))}`);
    return 1;
  }
  const job = built.value;
  console.log(`${String(job.initial)} ${job.stateCount} ${job.eventCount}`);

  let state = job.initial;
  const script: Ask[] = [
    Ask.Start, Ask.Tick, Ask.Pause, Ask.Tick, Ask.Resume, Ask.Finish, Ask.Start,
  ];
  for (const event of script) {
    const move = job.step(state, event);
    if (move.ok !== job.can(state, event)) {
      return 2; // `can` and `step` disagree
    }
    if (!move.ok) {
      console.log(`${String(state)} refuses ${enumOrdinal(event)}`);
      continue;
    }
    state = job.next(move.value);
    console.log(`${String(state)} ${String(job.effect(move.value))}`);
  }

  const states: Job[] = [Job.Queued, Job.Running, Job.Paused, Job.Done];
  for (const s of states) {
    console.log(`${String(s)} ${bits(job.validEventsMask(s))}`);
  }

  // A word `step` never gave: the initial state, and the first rule's effect.
  const stray: u32 = 0xffffffff;
  console.log(`stray ${String(job.next(stray))} ${String(job.effect(stray))}`);

  // The same rules from a state that is neither the enum's first nor the first
  // rule's `from`: nothing leads back to `Queued`, so only the build that allows
  // that answers a machine, and it starts where it was told to.
  const refused = jobMachine(Job.Paused, false);
  console.log(refused.ok ? "built" : `build ${toI32(enumOrdinal(refused.error))}`);
  const resumed = jobMachine(Job.Paused, true);
  if (!resumed.ok) {
    return 3;
  }
  const paused = resumed.value;
  console.log(`${String(paused.initial)} stray ${String(paused.next(stray))}`);
  return 0;
};
