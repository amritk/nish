/**
 * `nish/fsm` — a finite state machine over three enums, checked as a whole when
 * it is built and stepped by one table lookup.
 *
 *     import { FsmBuildError, FsmRule, Machine, fsmBuild } from "nish/fsm";
 *
 *     enum Door { Open, Closed, Locked }
 *     enum Act { Push, Pull, Turn }
 *     enum Sound { None, Creak, Click }
 *
 *     const doorBuild = (): Result<Machine<Door, Act, Sound>, FsmBuildError> => {
 *       const rules: FsmRule<Door, Act, Sound>[] = [
 *         { from: Door.Open, event: Act.Push, to: Door.Closed, effect: Sound.Creak },
 *         { from: Door.Closed, event: Act.Pull, to: Door.Open, effect: Sound.Creak },
 *         { from: Door.Closed, event: Act.Turn, to: Door.Locked, effect: Sound.Click },
 *         { from: Door.Locked, event: Act.Turn, to: Door.Closed, effect: Sound.Click },
 *       ];
 *       return fsmBuild(rules, Door.Open, false);
 *     };
 *
 *     export const main = (): i32 => {
 *       const built = doorBuild();
 *       if (!built.ok) {
 *         return 1;
 *       }
 *       const door = built.value;
 *       const moved = door.step(door.initial, Act.Push);
 *       if (!moved.ok) {
 *         return 2;                              // no rule for this event here
 *       }
 *       const now = door.next(moved.value);      // Door.Closed
 *       const sound = door.effect(moved.value);  // Sound.Creak
 *       return now === Door.Closed && sound === Sound.Creak ? 0 : 3;
 *     };
 *
 * **The machine holds no current state.** The caller keeps it and passes it to
 * `step`, so one machine serves every connection or entity that follows the
 * same rules. An effect is a value `step` hands back: the caller acts on it,
 * and the machine calls nothing.
 *
 * - `fsmBuild(rules, initial, allowUnreachable)` checks the rules and lays out
 *   the table, or answers an `FsmBuildError`.
 * - `step(state, event)` answers a *move*, one `u32` that holds the state to go
 *   to and the effect of going there, or `NoTransition`.
 * - `next(move)` and `effect(move)` read the two halves of a move.
 * - `can(state, event)` and `validEventsMask(state)` ask what is allowed
 *   without taking it.
 *
 * **Building allocates and stepping does not.** `step`, `next`, `effect`, `can`
 * and `validEventsMask` allocate nothing; the `std_fsm` section of
 * `tests/run.js` reads their emitted IR for any call that could.
 */

/**
 * The most cells a table may have. It bounds everything a cell packs: a state's
 * ordinal and an effect's number both stay below 65,535, so each fits its 16
 * bits and no cell can equal `FSM_NONE`.
 */
const FSM_MAX_CELLS: i64 = 65535

/** The cell of a state and event that no rule names. */
const FSM_NONE: u32 = 0xffffffff

/** One transition: in state `from`, `event` leads to `to` and asks for `effect`. */
export interface FsmRule<S, E, Eff> {
  /** The state the rule applies in. */
  from: S
  /** The event it answers. */
  event: E
  /** The state it leads to, which may be `from` itself. */
  to: S
  /** What the caller is to do about it. An enum with nothing to do needs a member that says so. */
  effect: Eff
}

/** Why `fsmBuild` refused a list of rules. */
export enum FsmBuildError {
  /** The list has no rules. */
  EmptyRules,
  /** The states times the events pass 65,535. */
  TooLarge,
  /** Two rules have the same `from` and `event`. */
  DuplicateTransition,
  /** No path of rules leads from `initial` to some member of the state enum. */
  UnreachableState,
}

/** Why `Machine.step` answered no move. */
export enum FsmStepError {
  /** No rule has this state and event. */
  NoTransition,
}

/**
 * A checked set of rules, laid out as one table. `fsmBuild` makes one. It does
 * not change after that, and it holds no current state.
 */
export class Machine<S, E, Eff> {
  /** The state `fsmBuild` was told to start from. */
  readonly initial: S
  /** How many states there are: two names for one value are one state. */
  readonly stateCount: i32
  /** How many events there are, counted the same way. */
  readonly eventCount: i32
  // One cell for each state and event, a row to a state: the ordinal of the
  // state to go to in the low half and the effect's number in the high half.
  private readonly matrix: u32[]
  private readonly stateAt: S[]
  private readonly effectAt: Eff[]
  // A word of events to a state, each 0 for more than 64 events.
  private readonly masks: u64[]
  private readonly firstEffect: Eff

  /** @internal */
  constructor(
    initial: S,
    stateCount: i32,
    eventCount: i32,
    matrix: u32[],
    stateAt: S[],
    effectAt: Eff[],
    masks: u64[],
    firstEffect: Eff
  ) {
    this.initial = initial
    this.stateCount = stateCount
    this.eventCount = eventCount
    this.matrix = matrix
    this.stateAt = stateAt
    this.effectAt = effectAt
    this.masks = masks
    this.firstEffect = firstEffect
  }

  /**
   * Looks up what `event` does in `state`. It allocates nothing.
   *
   * @param state The state the caller is in.
   * @param event What happened.
   * @returns the move, for `next` and `effect` of this same machine, or
   *   `NoTransition` when no rule has this state and event.
   */
  step(state: S, event: E): Result<u32, FsmStepError> {
    const matrix = this.matrix
    // In `i64`, for enums whose table would be past `i32`. `fsmBuild` refuses
    // those, so in a machine that exists the cast loses nothing.
    const i = toU32(toI64(enumOrdinal(state)) * toI64(enumCount(event)) + toI64(enumOrdinal(event)))
    if (i >= toU32(matrix.length)) {
      return Err(FsmStepError.NoTransition)
    }
    const cell = matrix[i]
    if (cell === FSM_NONE) {
      return Err(FsmStepError.NoTransition)
    }
    return Ok(cell)
  }

  /**
   * The state a move leads to.
   *
   * @param move What `step` of this machine answered.
   * @returns the state to be in now. A number whose low 16 bits are no state's
   *   ordinal, which `step` never answers, gives `initial`.
   */
  next(move: u32): S {
    const stateAt = this.stateAt
    const i = move & 0xffff
    return i < toU32(stateAt.length) ? stateAt[i] : this.initial
  }

  /**
   * The effect a move asks for.
   *
   * @param move What `step` of this machine answered.
   * @returns the effect of the rule taken. A number whose high 16 bits number
   *   no effect, which `step` never answers, gives the first rule's effect.
   */
  effect(move: u32): Eff {
    const effectAt = this.effectAt
    const i = move >>> 16
    return i < toU32(effectAt.length) ? effectAt[i] : this.firstEffect
  }

  /**
   * Whether a rule has this state and event.
   *
   * @param state The state to ask about.
   * @param event The event to ask about.
   * @returns `true` when `step` would answer a move.
   */
  can(state: S, event: E): boolean {
    const matrix = this.matrix
    // In `i64` for the reason `step` gives.
    const i = toU32(toI64(enumOrdinal(state)) * toI64(enumCount(event)) + toI64(enumOrdinal(event)))
    return i < toU32(matrix.length) && matrix[i] !== FSM_NONE
  }

  /**
   * Every event that has a rule in `state`, as one word.
   *
   * @param state The state to ask about.
   * @returns a word whose bit `enumOrdinal(event)` is set for each event `can`
   *   allows. It is 0 for every state of a machine with more than 64 events,
   *   which one word cannot name: ask `can` there.
   */
  validEventsMask(state: S): u64 {
    const masks = this.masks
    const i = enumOrdinal(state)
    return i < toI32(masks.length) ? masks[i] : 0
  }
}

/**
 * Whether some state cannot be reached from the one at `start`, by a walk of
 * the table that visits each state once. `seen` has one `false` a state, and
 * comes back `true` at each one the walk reached. Every number is a `u32`, so
 * one test against a length is all an index needs.
 */
const hasUnreachable = (matrix: u32[], events: u32, start: u32, seen: boolean[]): boolean => {
  const queue: u32[] = [start]
  if (start < toU32(seen.length)) {
    seen[start] = true
  }
  for (let head: u32 = 0; head < toU32(queue.length); head++) {
    const row = queue[head] * events
    for (let e: u32 = 0; e < events; e++) {
      const i = row + e
      const cell = i < toU32(matrix.length) ? matrix[i] : FSM_NONE
      const to = cell & 0xffff
      if (cell !== FSM_NONE && to < toU32(seen.length) && !seen[to]) {
        seen[to] = true
        queue.push(to)
      }
    }
  }
  return queue.length < seen.length
}

/**
 * Checks a list of rules and builds the machine that follows them. It
 * allocates the machine and its tables, so build one once and keep it.
 *
 * @param rules The transitions, in any order. An event a state has no rule for
 *   is one that state refuses.
 * @param initial The state every walk starts from.
 * @param allowUnreachable `true` to accept a state that no path of rules leads
 *   to. Pass `false` unless the rules are still being written.
 * @returns the machine, or the first of these that holds: `EmptyRules`,
 *   `TooLarge`, `DuplicateTransition`, `UnreachableState`.
 */
export const fsmBuild = <S, E, Eff>(
  rules: readonly FsmRule<S, E, Eff>[],
  initial: S,
  allowUnreachable: boolean
): Result<Machine<S, E, Eff>, FsmBuildError> => {
  if (rules.length === 0) {
    return Err(FsmBuildError.EmptyRules)
  }
  const first = rules[0]
  const firstEffect = first.effect
  const states = enumCount(initial)
  const events = enumCount(first.event)
  const product = toI64(states) * toI64(events)
  if (product > FSM_MAX_CELLS) {
    return Err(FsmBuildError.TooLarge)
  }
  const cells = toI32(product)
  // Never true, but it is what proves the size below is no negative length.
  if (cells < 0) {
    return Err(FsmBuildError.TooLarge)
  }
  const matrix = new Array<u32>(cells)
  matrix.fill(FSM_NONE)
  const stateAt = new Array<S>(states)
  for (let i: i32 = 0; i < toI32(stateAt.length); i++) {
    stateAt[i] = initial
  }
  const effectAt: Eff[] = []
  const effectNumber = new Array<i32>(enumCount(firstEffect))
  effectNumber.fill(-1)
  const masks = new Array<u64>(states)
  for (const rule of rules) {
    const from = enumOrdinal(rule.from)
    const event = enumOrdinal(rule.event)
    const to = enumOrdinal(rule.to)
    const effect = enumOrdinal(rule.effect)
    const i = toU32(toI64(from) * toI64(events) + toI64(event))
    // No ordinal is past the array its own enum sized. The tests on a length
    // are here because the compiler does not carry that through the loop.
    if (
      i >= toU32(matrix.length) ||
      to >= toI32(stateAt.length) ||
      effect >= toI32(effectNumber.length) ||
      matrix[i] !== FSM_NONE
    ) {
      return Err(FsmBuildError.DuplicateTransition)
    }
    const known = effectNumber[effect]
    const number = known < 0 ? toI32(effectAt.length) : known
    effectNumber[effect] = number
    stateAt[to] = rule.to
    matrix[i] = toU32(to) | (toU32(number) << 16)
    if (events <= 64 && from < toI32(masks.length)) {
      masks[from] = masks[from] | (toU64(1) << toU64(event))
    }
    // Last, because a push is where the compiler forgets the lengths above.
    if (known < 0) {
      effectAt.push(rule.effect)
    }
  }
  if (!allowUnreachable) {
    const seen = new Array<boolean>(states)
    if (hasUnreachable(matrix, toU32(events), toU32(enumOrdinal(initial)), seen)) {
      return Err(FsmBuildError.UnreachableState)
    }
  }
  return Ok(new Machine<S, E, Eff>(initial, states, events, matrix, stateAt, effectAt, masks, firstEffect))
}
