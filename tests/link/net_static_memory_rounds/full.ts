// Item 3 of `net_static_memory_rounds`: the rounds of items 1 and 2 at sixty
// megabytes, held to a limit on everything the process has in memory. What an
// earlier case left would count against it, so each case is a run of this
// program that does nothing else, and the program reads what that run prints.
import { platform, spawnPipedWithin } from "nish:process"
import { Suite } from "nish/testing"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"
import { RoundClient } from "./client"
import { LONG_MS, RoundRig } from "./rig"

/** The size of every body here. */
export const FULL_SIZE: i32 = 60000000

/** How many bodies are taken, here and in items 1 and 2. */
export const ROUNDS: i32 = 7

/** The most the process may have in memory after the last body: 100 MiB, so one body fits and two do not. */
const FULL_LIMIT_KIB: i64 = 102400

/** The longest one case may take, in milliseconds; its run is killed after that. A case takes well under a second, and six of these fit in the two minutes the suite gives the program. */
const CASE_MS: i32 = 10000

/** The first argument that makes this program run one case. */
const CASE: string = "full"

/** Takes `ROUNDS` bodies of `path`, each on a request of its own, and pushes the KiB in memory after each to `rss`; how many arrived whole. */
export const takeRounds = (rig: RoundRig, port: i32, path: string, holders: RoundClient[], rss: i64[]): i32 => {
  let whole: i32 = 0
  for (let k: i32 = 0; k < ROUNDS; k++) {
    const reader = new RoundClient(rig, port, path)
    if (reader.readAll(toI64(rig.size))) {
      whole += 1
    }
    reader.close()
    holders.push(new RoundClient(rig, port, "/hold"))
    rss.push(rssKib())
  }
  return whole
}

/** Runs the case the arguments name and prints how many bodies arrived and the KiB in memory after the last: false when they name none. */
export const ranCase = (argv: readonly string[]): boolean => {
  if (argv.length !== 4 || argv[1] !== CASE) {
    return false
  }
  const rig = new RoundRig(LONG_MS, FULL_SIZE)
  // A body is about a thousand turns, and waiting a millisecond in each is nearly all a case would take.
  rig.waitMs = 0
  const rss: i64[] = []
  const whole: i32 = takeRounds(rig, rig.port(toI32(parseInt(argv[2]))), argv[3], [], rss)
  console.log(`${whole} ${rss[ROUNDS - 1]}`)
  return true
}

/** The path of this program, to run it again. */
export const selfPath = (): string =>
  platform === "linux" ? realpathSync("/proc/self/exe").unwrapOr(process.argv[0]) : process.argv[0]

/** Checks one case, of carrier `c`, in a process of its own. */
export const fullSize = (t: Suite, label: string, c: i32, path: string): void => {
  const out: u8[] = []
  const err: u8[] = []
  const status: i32 = spawnPipedWithin([selfPath(), CASE, `${c}`, path], [], out, err, CASE_MS)
  const said: string = String.fromBytes(out, 0, toI32(out.length))
  const space: i32 = said.indexOf(" ")
  const answered: boolean = status === 0 && space > 0
  const whole: i32 = answered ? toI32(parseInt(said.substring(0, space))) : -1
  const kib: i64 = answered ? toI64(parseInt(said.substring(space + 1, toI32(said.length)))) : -1
  t.eqI32(`${label}: every body arrives`, whole, ROUNDS)
  const fits: boolean = kib >= 0 && kib < FULL_LIMIT_KIB
  t.ok(`${label}: and the process stays under 100 MiB`, fits)
  if (!fits) {
    console.log(`      exit ${status}, ${kib} KiB in memory ${String.fromBytes(err, 0, toI32(err.length))}`)
  }
}
