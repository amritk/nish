// The demo harness's command line (WP89 S12, split out in S19): the flags
// `demoArgs` reads into harness.ts's options and the bench line
// `demoReport` prints. These are the harness's only reads of `Number` and
// writes to stdout, so harness.ts, which every demo and the gallery's page
// entries (examples/gfx/demos/web/) share, links for `--profile wasm-host`,
// where neither is bridged; a native demo's `main` imports this module too.
// The flags are listed in harness.ts's head.
import {
  demoBenchLine,
  demoReset,
  demoStyleIndex,
  NOT_GIVEN,
  OPT,
  OPT_BENCH,
  OPT_CYCLE,
  OPT_FRAMES,
  OPT_HEIGHT,
  OPT_HUD,
  OPT_OFFSCREEN,
  OPT_STYLE,
  OPT_TIME,
  OPT_VSYNC,
  OPT_WIDTH,
  OPT_WINDOWED,
  SIDE_MAX,
} from "./harness.ts"
import { styleStateAsk } from "./style-state.ts"

/**
 * The value `--size` and the other numbers read, or -1 when `text` is empty
 * (which `Number` reads as 0) or no number. An infinity is a number, past
 * every flag's range. A demo reads its own flags' numbers with it too.
 *
 * @param text the flag's value
 * @returns the number, or -1 for none
 */
export const numberOf = (text: string): f64 => {
  const n = Number(text)
  // biome-ignore lint/suspicious/noSelfCompare: NaN is the only value that is not itself; Nish has no Number.isNaN
  return text !== "" && n === n ? n : NOT_GIVEN
}

/** The most seconds `--bench` and `--time` take: a day, so `--time`'s steps stay a count a loop runs. */
const SECONDS_MAX: f64 = 86400.0

/** Whether `n` is a whole number from `low` to `high`. */
const whole = (n: f64, low: f64, high: f64): boolean => n >= low && n <= high && Math.floor(n) === n

/**
 * Reads the demo flags. A flag it does not know is skipped, so a demo may
 * add its own. `main` calls it with `argv`; a test with a list of its own.
 * A flag that takes a value refuses a missing one and one out of its range
 * (a flag, an empty string or NaN in its place is no number, and an infinity
 * is past every range): `--bench` and `--time` take 0 to 86400 seconds,
 * `--frames` a whole number from 0 (no limit) to 2147483647, `--size` two
 * whole sides of 1 to 16384 around an `x`.
 *
 * @param args the command line, `args[0]` the program
 * @returns "" when every flag read, else a line for stderr naming the flag
 *   and its value: the demo exits 2
 */
export const demoArgs = (args: string[]): string => {
  demoReset()
  const n: i32 = args.length
  // A flag that takes a value skips the argument after it.
  let skip: boolean = false
  for (let i: i32 = 1; i < n && i < args.length; i++) {
    if (skip) {
      skip = false
      continue
    }
    const flag = args[i]
    const value = i + 1 < args.length ? args[i + 1] : ""
    const takes: boolean =
      flag === "--bench" ||
      flag === "--time" ||
      flag === "--frames" ||
      flag === "--size" ||
      flag === "--style" ||
      flag === "--cycle"
    if (takes && i + 1 >= n) {
      return `${flag} needs a value`
    }
    if (flag === "--vsync") {
      OPT[OPT_VSYNC] = 1.0
    } else if (flag === "--windowed") {
      OPT[OPT_WINDOWED] = 1.0
    } else if (flag === "--offscreen") {
      OPT[OPT_OFFSCREEN] = 1.0
    } else if (flag === "--hud") {
      OPT[OPT_HUD] = 1.0
    } else if (flag === "--bench") {
      OPT[OPT_BENCH] = numberOf(value)
      if (OPT[OPT_BENCH] < 0.0 || OPT[OPT_BENCH] > SECONDS_MAX) {
        return `--bench takes seconds, 0 to 86400, not \`${value}\``
      }
      skip = true
    } else if (flag === "--time") {
      OPT[OPT_TIME] = numberOf(value)
      if (OPT[OPT_TIME] < 0.0 || OPT[OPT_TIME] > SECONDS_MAX) {
        return `--time takes seconds, 0 to 86400, not \`${value}\``
      }
      styleStateAsk(OPT[OPT_STYLE], OPT[OPT_TIME])
      skip = true
    } else if (flag === "--frames") {
      OPT[OPT_FRAMES] = numberOf(value)
      if (!whole(OPT[OPT_FRAMES], 0.0, 2147483647.0)) {
        return `--frames takes a whole number, 0 or more, not \`${value}\``
      }
      skip = true
    } else if (flag === "--size") {
      const x = value.indexOf("x")
      if (x > 0 && x < value.length) {
        OPT[OPT_WIDTH] = numberOf(value.substring(0, x))
        OPT[OPT_HEIGHT] = numberOf(value.substring(x + 1))
      }
      if (x <= 0 || !whole(OPT[OPT_WIDTH], 1.0, SIDE_MAX) || !whole(OPT[OPT_HEIGHT], 1.0, SIDE_MAX)) {
        return `--size takes WxH, each side a whole number from 1 to 16384, not \`${value}\``
      }
      skip = true
    } else if (flag === "--style") {
      const at: i32 = demoStyleIndex(value)
      if (at < 0) {
        return `--style takes one of none, neon, ink, pixel, riso, crt, not \`${value}\``
      }
      OPT[OPT_STYLE] = toF64(at)
      styleStateAsk(OPT[OPT_STYLE], OPT[OPT_TIME])
      skip = true
    } else if (flag === "--cycle") {
      OPT[OPT_CYCLE] = numberOf(value)
      if (!whole(OPT[OPT_CYCLE], 0.0, 2147483647.0)) {
        return `--cycle takes a whole number of draws, 0 or more, not \`${value}\``
      }
      skip = true
    }
  }
  return ""
}

/**
 * Prints the bench line under `--bench`, once `runApp` has returned: one
 * JSON object of the run's statistics on stdout.
 *
 * @param demo the demo's name
 */
export const demoReport = (demo: string): void => {
  const line: string = demoBenchLine(demo)
  if (line !== "") {
    console.log(line)
  }
}
