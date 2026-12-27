// The step of std/fsm.ts under an instruction count: `n` rounds that each feed
// one machine 4096 generated events. The machine is a database connection's
// opening, six states by six events, and most of the events drawn are ones the
// state it is in has no rule for, so both answers of `step` are counted. An
// accepted move is taken apart with `next` and `effect`. A connection that is
// ready or has failed starts over, so the walk never settles. It prints a sum
// of the states reached, the effects asked for and the events refused.
import { FsmRule, fsmBuild } from "nish/fsm"

enum PgState {
  Auth,
  ScramFirst,
  ScramFinal,
  Starting,
  Ready,
  Failed,
}

enum PgEvent {
  AuthOk,
  AuthSasl,
  SaslContinue,
  SaslFinal,
  ReadyForQuery,
  Fatal,
}

enum PgEffect {
  None,
  SendSaslInitial,
  SendSaslResponse,
  Fail,
}

/** The events each round feeds. */
const EVENTS: i32 = 4096

export const main = (): i32 => {
  const n: i32 = 1200 // bench:n
  const rules: FsmRule<PgState, PgEvent, PgEffect>[] = [
    { from: PgState.Auth, event: PgEvent.AuthOk, to: PgState.Starting, effect: PgEffect.None },
    { from: PgState.Auth, event: PgEvent.AuthSasl, to: PgState.ScramFirst, effect: PgEffect.SendSaslInitial },
    {
      from: PgState.ScramFirst,
      event: PgEvent.SaslContinue,
      to: PgState.ScramFinal,
      effect: PgEffect.SendSaslResponse,
    },
    { from: PgState.ScramFinal, event: PgEvent.SaslFinal, to: PgState.Auth, effect: PgEffect.None },
    { from: PgState.Starting, event: PgEvent.ReadyForQuery, to: PgState.Ready, effect: PgEffect.None },
    { from: PgState.Auth, event: PgEvent.Fatal, to: PgState.Failed, effect: PgEffect.Fail },
    { from: PgState.ScramFirst, event: PgEvent.Fatal, to: PgState.Failed, effect: PgEffect.Fail },
    { from: PgState.ScramFinal, event: PgEvent.Fatal, to: PgState.Failed, effect: PgEffect.Fail },
    { from: PgState.Starting, event: PgEvent.Fatal, to: PgState.Failed, effect: PgEffect.Fail },
  ]
  const built = fsmBuild(rules, PgState.Auth, false)
  if (!built.ok) {
    return 1
  }
  const machine = built.value

  const all: PgEvent[] = [
    PgEvent.AuthOk,
    PgEvent.AuthSasl,
    PgEvent.SaslContinue,
    PgEvent.SaslFinal,
    PgEvent.ReadyForQuery,
    PgEvent.Fatal,
  ]
  const events: PgEvent[] = []
  let x: u32 = toU32(20261227)
  for (let i: i32 = 0; i < EVENTS; i++) {
    x = x * toU32(1103515245) + toU32(12345)
    events.push(all[(x >>> 24) % toU32(6)])
  }

  let sum: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    let state: PgState = machine.initial
    for (const event of events) {
      const move = machine.step(state, event)
      if (!move.ok) {
        sum += 1
        continue
      }
      state = machine.next(move.value)
      sum += toI64(enumOrdinal(state)) * 8 + toI64(enumOrdinal(machine.effect(move.value))) * 64
      if (state === PgState.Ready || state === PgState.Failed) {
        state = machine.initial
      }
    }
  }
  console.log(`${sum}`)
  return 0
}
