// The lifecycle every connection of `nish/net/postgres` runs on, printed whole:
// a line for each state, and in it a column for each event, holding the state
// the event leads to and the effect it asks for, or `--` where the server may
// not send it. A duplicate rule or a state no event reaches prints the build's
// error instead of the table, and a rule added, dropped or moved changes a
// cell. A pool answers a lifecycle that does not build by offering no slot, so
// this is the check that says it builds.
import { PgEvent, PgState, pgLifecycle } from "nish/net/postgres"

export const main = (): i32 => {
  const built = pgLifecycle()
  if (!built.ok) {
    console.log(`build ${toI32(enumOrdinal(built.error))}`)
    return 1
  }
  const lifecycle = built.value
  const states: PgState[] = [
    PgState.Auth,
    PgState.ScramFirst,
    PgState.ScramFinal,
    PgState.Starting,
    PgState.Ready,
    PgState.Failed,
  ]
  const events: PgEvent[] = [
    PgEvent.AuthOk,
    PgEvent.Sasl,
    PgEvent.SaslContinue,
    PgEvent.SaslFinal,
    PgEvent.Idle,
    PgEvent.StatementError,
    PgEvent.Fail,
  ]
  console.log(
    `Ok: starts in ${toI32(enumOrdinal(lifecycle.initial))}, ${lifecycle.stateCount} states, ${lifecycle.eventCount} events`
  )
  for (const state of states) {
    const cells: string[] = []
    for (const event of events) {
      const moved = lifecycle.step(state, event)
      cells.push(
        moved.ok
          ? `${toI32(enumOrdinal(lifecycle.next(moved.value)))}${toI32(enumOrdinal(lifecycle.effect(moved.value)))}`
          : "--"
      )
    }
    console.log(`${toI32(enumOrdinal(state))}: ${cells.join(" ")}`)
  }
  return 0
}
