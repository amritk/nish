// The global `Temporal` is bound only where nothing else is named `Temporal`:
// a parameter or a local of that name keeps its own members, a module that
// declares its own `Temporal` keeps it, and a module may name a class both
// through a plain import of `nish/temporal` and through the global.
import { PlainDate, plainDateOf } from "nish/temporal"
import { moduleLabel } from "./own"

class Parser {
  from(s: string): string {
    return `parsed ${s}`
  }
}

class Namespace {
  PlainDate: Parser
  constructor() {
    this.PlainDate = new Parser()
  }
}

const viaParam = (Temporal: Namespace): string => Temporal.PlainDate.from("param")

const viaLocal = (): string => {
  const Temporal = new Namespace()
  return Temporal.PlainDate.from("local")
}

const nextDay = (d: PlainDate): Result<Temporal.PlainDate, string> =>
  d.add(Temporal.Duration.from("P1D").orReturn())

const run = (): Result<void, string> => {
  console.log(viaParam(new Namespace()))
  console.log(viaLocal())
  console.log(moduleLabel())
  const plain = plainDateOf(2024, 2, 28).orReturn()
  const global = Temporal.PlainDate.from("2024-02-28").orReturn()
  console.log(nextDay(plain).orReturn().toString())
  console.log(plain.equals(global))
  return Ok()
}

export const main = (): void => {
  const done = run()
  if (!done.ok) {
    console.log(done.error)
  }
}
