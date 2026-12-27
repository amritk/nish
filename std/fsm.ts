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
 * - `toMermaid` and `toDot` write the rules out as a diagram.
 * - `fsmTraceNew(machine, capacity)` makes an `FsmTrace`, which keeps the last
 *   `capacity` transitions the caller records, for a log.
 *
 * **Building allocates and stepping does not.** `step`, `next`, `effect`, `can`
 * and `validEventsMask` allocate nothing. An `FsmTrace` allocates when it is
 * made and in `dump`; its `record`, `length` and `at` allocate nothing. The
 * `std_fsm` section of `tests/run.js` reads the emitted IR of all eight for any
 * call that could.
 *
 * **The enums' names are not in the program**, so whatever writes text takes a
 * table of them: a `string[]` whose entry `k` names the member whose
 * `enumOrdinal` is `k`.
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
 * What `FsmTrace.at` answers where there is no entry. It is no entry itself:
 * the top 16 bits of an entry are always 0.
 */
export const FSM_NO_ENTRY: u64 = 0xffffffffffffffff

/** Why an export or a dump answered no text. */
export enum FsmExportError {
  /** A table of names has no entry for a member that the text needs. */
  MissingName,
}

/** Why `fsmTraceNew` made no trace. */
export enum FsmTraceError {
  /** The capacity is not a power of two from 2 to 1024. */
  BadCapacity,
}

/**
 * How a byte of a name is written in a DOT label or in Mermaid text, or the
 * empty string where it stands for itself. DOT gives a meaning to four
 * characters and takes no NUL, which becomes the replacement character that
 * Mermaid draws for it. Mermaid gives a meaning to many and has added more, so
 * only the ASCII known to be plain goes through and the rest of ASCII is an
 * entity: `-` and `_` are not plain, as its labels are Markdown. A byte above
 * 127 stands for itself in both.
 */
const escapeCode = (c: i32, dot: boolean): string => {
  if (dot) {
    if (c === 34) {
      return '\\"'
    }
    if (c === 92) {
      return "\\\\"
    }
    if (c === 38) {
      return "&amp;"
    }
    if (c === 0) {
      return "&#65533;"
    }
    return c === 10 ? "\\n" : ""
  }
  const letter = (c >= 65 && c <= 90) || (c >= 97 && c <= 122)
  // 46 to 57 are `.`, `/` and the digits.
  return letter || (c >= 46 && c <= 57) || c === 32 || c > 127 ? "" : `#${c};`
}

/**
 * How many bytes of `direction`, in any case, end at `c`, where `matched` of
 * them ended just before it. A miss starts over, as only the first is a `d`.
 */
const directionStep = (matched: i32, c: i32): i32 => {
  const word = "direction"
  // The bit makes an ASCII letter lower case, and 100 is `d`.
  const lower = c | 32
  if (matched >= 0 && matched < toI32(word.length) && lower === toI32(word.charCodeAt(matched))) {
    return matched + 1
  }
  return lower === 100 ? 1 : 0
}

/** `name` as a label in a DOT file, or in Mermaid text. */
const escapeName = (name: string, dot: boolean): string => {
  if (name.length === 0) {
    // Mermaid refuses a state with an empty label.
    return dot ? "" : "#32;"
  }
  const parts: string[] = []
  let kept: i32 = 0
  let matched: i32 = 0
  for (let i: i32 = 0; i < toI32(name.length); i++) {
    const c = toI32(name.charCodeAt(i))
    matched = directionStep(matched, c)
    // Mermaid drops a line that has `direction LR` in it, or another heading,
    // so the last letter of that word is an entity.
    const escaped = !dot && matched === 9 ? `#${c};` : escapeCode(c, dot)
    // `kept` is always in range: the test is what proves it to the compiler.
    if (escaped.length > 0 && kept >= 0 && kept <= toI32(name.length)) {
      parts.push(name.substring(kept, i))
      parts.push(escaped)
      kept = i + 1
    }
  }
  parts.push(name.substring(kept, toI32(name.length)))
  return parts.join("")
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

  /**
   * The rules as a Mermaid `stateDiagram-v2`. The states come first, in the
   * order of their enum, then an arrow from `[*]` to `initial`, then an arrow
   * for each rule, ordered by state and then by event and labelled
   * `event / effect`. The text is the same whatever order the rules were
   * listed in. An ASCII character of a name that Mermaid could read as syntax
   * is written as an entity, `_` and `-` among them. The rest of the name is
   * written as it is, and how it is drawn is up to Mermaid.
   *
   * @param stateNames The name of each state, by `enumOrdinal`.
   * @param eventNames The name of each event, the same way.
   * @param effectNames The name of each effect, the same way.
   * @returns the diagram, each line ended by a newline, or `MissingName` when a
   *   table has fewer names than its enum has distinct values.
   */
  toMermaid(
    stateNames: readonly string[],
    eventNames: readonly string[],
    effectNames: readonly string[]
  ): Result<string, FsmExportError> {
    return this.diagram(stateNames, eventNames, effectNames, false)
  }

  /**
   * The rules as a Graphviz `digraph`, in the order `toMermaid` gives them. The
   * initial state is the one that the arrow from a point leads to. A quote, a
   * backslash, an `&`, a newline and a NUL in a name are escaped. The rest of
   * the name is written as it is, and how it is drawn is up to Graphviz.
   *
   * @param stateNames The name of each state, by `enumOrdinal`.
   * @param eventNames The name of each event, the same way.
   * @param effectNames The name of each effect, the same way.
   * @returns the graph, each line ended by a newline, or `MissingName` when a
   *   table has fewer names than its enum has distinct values.
   */
  toDot(
    stateNames: readonly string[],
    eventNames: readonly string[],
    effectNames: readonly string[]
  ): Result<string, FsmExportError> {
    return this.diagram(stateNames, eventNames, effectNames, true)
  }

  // Both formats, which differ only in how a line is spelled. A state is `s`
  // and its ordinal, with its name as a label: a name may be a word the format
  // keeps for itself, such as `end`, and two states may share one.
  private diagram(
    stateNames: readonly string[],
    eventNames: readonly string[],
    effectNames: readonly string[],
    dot: boolean
  ): Result<string, FsmExportError> {
    const { stateCount, eventCount, matrix } = this
    if (
      toI32(stateNames.length) < stateCount ||
      toI32(eventNames.length) < eventCount ||
      toI32(effectNames.length) < enumCount(this.firstEffect)
    ) {
      return Err(FsmExportError.MissingName)
    }
    // The names are all there now. The tests on a table's length below are what
    // the compiler needs to see at the reads.
    const lines: string[] = [dot ? "digraph {\n  start [shape=point];\n" : "stateDiagram-v2\n"]
    for (let s: i32 = 0; s < stateCount && s < toI32(stateNames.length); s++) {
      const name = escapeName(stateNames[s], dot)
      lines.push(dot ? `  s${s} [label="${name}"];\n` : `  state "${name}" as s${s}\n`)
    }
    const start = enumOrdinal(this.initial)
    lines.push(dot ? `  start -> s${start};\n` : `  [*] --> s${start}\n`)
    for (let from: u32 = 0; from < toU32(stateCount); from++) {
      for (let event: u32 = 0; event < toU32(eventCount); event++) {
        const i = from * toU32(eventCount) + event
        const cell = i < toU32(matrix.length) ? matrix[i] : FSM_NONE
        const effect = toU32(enumOrdinal(this.effect(cell)))
        if (cell !== FSM_NONE && event < toU32(eventNames.length) && effect < toU32(effectNames.length)) {
          const eventName = eventNames[event]
          const effectName = effectNames[effect]
          const to = cell & 0xffff
          const label = `${escapeName(eventName, dot)} / ${escapeName(effectName, dot)}`
          lines.push(
            dot ? `  s${from} -> s${to} [label="${label}"];\n` : `  s${from} --> s${to} : ${label}\n`
          )
        }
      }
    }
    if (dot) {
      lines.push("}\n")
    }
    return Ok(lines.join(""))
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

/**
 * The state an entry of an `FsmTrace` left.
 *
 * @param entry What `at` answered.
 * @returns the state's `enumOrdinal`. `FSM_NO_ENTRY` gives 65,535, which is no
 *   state's.
 */
export const fsmTraceFrom = (entry: u64): i32 => toI32(entry & 0xffff)

/**
 * The event an entry of an `FsmTrace` was for.
 *
 * @param entry What `at` answered.
 * @returns the event's `enumOrdinal`, or 65,535 for `FSM_NO_ENTRY`.
 */
export const fsmTraceEvent = (entry: u64): i32 => toI32((entry >>> 16) & 0xffff)

/**
 * The state an entry of an `FsmTrace` led to.
 *
 * @param entry What `at` answered.
 * @returns the state's `enumOrdinal`, or 65,535 for `FSM_NO_ENTRY`.
 */
export const fsmTraceTo = (entry: u64): i32 => toI32((entry >>> 32) & 0xffff)

/**
 * The last transitions the caller recorded, as many as its capacity. `S` and
 * `E` are the enums of the machine it was made for. `fsmTraceNew` makes one.
 */
export class FsmTrace<S, E> {
  // A ring whose length is a power of two: an entry is the ordinals of `from`,
  // `event` and `to`, 16 bits each from the low end.
  private readonly entries: u64[]
  // Where the next entry goes, modulo the capacity. It counts up to twice the
  // capacity and falls back by one capacity, so it also tells a full ring from
  // one that is filling, however many transitions are recorded.
  private head: u32

  /** @internal */
  constructor(entries: u64[]) {
    this.entries = entries
    this.head = 0
  }

  /**
   * Adds a transition, in place of the oldest one when the trace is full. It
   * allocates nothing.
   *
   * @param from The state the machine was in.
   * @param event What happened.
   * @param to The state it went to.
   */
  record(from: S, event: E, to: S): void {
    const entries = this.entries
    const capacity = toU32(entries.length)
    const i = this.head & (capacity - 1)
    if (i < toU32(entries.length)) {
      entries[i] =
        toU64(enumOrdinal(from)) | (toU64(enumOrdinal(event)) << 16) | (toU64(enumOrdinal(to)) << 32)
    }
    const next = this.head + 1
    this.head = next === capacity * 2 ? capacity : next
  }

  /**
   * How many transitions the trace holds.
   *
   * @returns the number recorded, up to the capacity.
   */
  length(): i32 {
    const capacity = toU32(this.entries.length)
    return toI32(this.head < capacity ? this.head : capacity)
  }

  /**
   * One transition, for `fsmTraceFrom`, `fsmTraceEvent` and `fsmTraceTo` to
   * read. It allocates nothing.
   *
   * @param i Its place, where 0 is the oldest the trace still holds.
   * @returns the entry, or `FSM_NO_ENTRY` when `i` is negative or not below
   *   `length()`.
   */
  at(i: i32): u64 {
    const entries = this.entries
    const length = this.length()
    if (i < 0 || i >= length) {
      return FSM_NO_ENTRY
    }
    const slot = (this.head - toU32(length) + toU32(i)) & (toU32(entries.length) - 1)
    return slot < toU32(entries.length) ? entries[slot] : FSM_NO_ENTRY
  }

  /**
   * The transitions as text for a log, oldest first, one `from --event--> to`
   * to a line. Names are written as they are.
   *
   * @param stateNames The name of each state, by `enumOrdinal`.
   * @param eventNames The name of each event, the same way.
   * @returns the lines, each ended by a newline and none for an empty trace, or
   *   `MissingName` when a table has no name for something the trace holds.
   */
  dump(stateNames: readonly string[], eventNames: readonly string[]): Result<string, FsmExportError> {
    const lines: string[] = []
    for (let i: i32 = 0; i < this.length(); i++) {
      const entry = this.at(i)
      const from = toU32(fsmTraceFrom(entry))
      const event = toU32(fsmTraceEvent(entry))
      const to = toU32(fsmTraceTo(entry))
      if (
        from >= toU32(stateNames.length) ||
        to >= toU32(stateNames.length) ||
        event >= toU32(eventNames.length)
      ) {
        return Err(FsmExportError.MissingName)
      }
      lines.push(`${stateNames[from]} --${eventNames[event]}--> ${stateNames[to]}\n`)
    }
    return Ok(lines.join(""))
  }
}

/**
 * Makes an empty trace. This allocates all the room the trace will use.
 *
 * @param _machine The machine whose transitions it is for. The trace takes its
 *   state and event types from it, and keeps no hold of it.
 * @param capacity How many transitions to keep: a power of two from 2 to 1024.
 * @returns the trace, or `BadCapacity` for any other capacity.
 */
export const fsmTraceNew = <S, E, Eff>(
  _machine: Machine<S, E, Eff>,
  capacity: i32
): Result<FsmTrace<S, E>, FsmTraceError> => {
  if (capacity < 2 || capacity > 1024 || (capacity & (capacity - 1)) !== 0) {
    return Err(FsmTraceError.BadCapacity)
  }
  return Ok(new FsmTrace<S, E>(new Array<u64>(capacity)))
}
