// Each declaring call of `Cli` whose mistake used to be a `misuse` panic now
// keeps it: a handle-returning call answers `NO_HANDLE`, the first mistake
// is what `declarationError` reads, and `parse` answers PARSE_ERROR with exit
// code 2. One fresh `Cli` per call, so each line names that call's own
// mistake; a guard removed makes its line print another answer.
import { Style } from "nish/cli"
import { Cli, NO_HANDLE, PARSE_ERROR, ROOT } from "nish/cli-args"

/** What `report` is handed for a call that answers no handle. */
const VOID: i32 = -2

const fresh = (): Cli => new Cli("api", "1.4.0", "Talk to the Example API")

const report = (what: string, cli: Cli, handle: i32): void => {
  const r = cli.parse(["api"], 1)
  const parsed: string = r.kind === PARSE_ERROR ? `parse error ${r.exitCode}` : "parsed"
  const h: string = handle === NO_HANDLE ? "no handle" : handle === VOID ? "void" : "a handle"
  console.log(`${what}: ${h}, ${parsed}, ${cli.declarationError()}`)
}

export const main = (): i32 => {
  const g = fresh()
  report("group", g, g.group(42, "users", "Manage users"))

  const c = fresh()
  c.command(ROOT, "list", 1, "List")
  report("command", c, c.command(ROOT, "show", 1, "Show"))

  const a = fresh()
  a.alias(42, "ls")
  report("alias", a, VOID)

  const gf = fresh()
  gf.globalFlag("--verbose", "say more")
  report("globalFlag", gf, gf.globalFlag("--verbose", "the same flag again"))

  const f = fresh()
  report("flag", f, f.flag(42, "--limit <n>", "at most n"))

  const rp = fresh()
  rp.repeatable(42)
  report("repeatable", rp, VOID)

  const ar = fresh()
  const list = ar.command(ROOT, "list", 1, "List")
  ar.argument(list, "[name]", "an optional name")
  report("argument", ar, ar.argument(list, "<id>", "a required id after it"))

  const e = fresh()
  e.epilog(42, "see the manual")
  report("epilog", e, VOID)

  const first = fresh()
  first.flag(42, "--a", "a")
  first.flag(43, "--b", "b")
  report("first kept", first, VOID)

  const h = fresh()
  const page: string = h.helpText(42, new Style(false, false))
  console.log(`helpText of a foreign handle: ${page.length === 0 ? "empty" : "a page"}, ${h.declarationError().length === 0 ? "no mistake" : "a mistake"}`)
  return 0
}
