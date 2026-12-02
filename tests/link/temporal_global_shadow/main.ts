// The global `Temporal` is bound only where nothing else is named `Temporal`:
// a parameter or a local of that name keeps its own members, a module that
// declares its own `Temporal` keeps it, and a module may name a class both
// through a plain import of `nish/temporal` and through the global.
import { PlainDate } from "nish/temporal"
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

const nextDay = (d: PlainDate): Temporal.PlainDate => d.add(Temporal.Duration.from("P1D"))

export const main = (): void => {
  console.log(viaParam(new Namespace()))
  console.log(viaLocal())
  console.log(moduleLabel())
  const plain = new PlainDate(2024, 2, 28)
  const global = Temporal.PlainDate.from("2024-02-28")
  console.log(nextDay(plain).toString())
  console.log(plain.equals(global))
}
