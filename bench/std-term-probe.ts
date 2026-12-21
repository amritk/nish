// What `nish/term-probe` costs a terminal start: `n` probes as
// `runTerminal` (std/term-io.ts) makes one. Each writes `probeQueries` for
// its environment, feeds a terminal's whole answer through a 4096-byte read
// buffer as `feed(buf, n, nowMs)`, then takes `result` and `heldEvents`.
// The environments cycle through a plain xterm, tmux and a forced backend;
// the answers through a kitty-like, an xterm-like and a sixel terminal's.
// It prints a sum (mod 2^32) over the capabilities found.
import { TermCaps, TermEnv, TermProbe, probeQueries } from "nish/term-probe"
import { wrappingAdd } from "nish:unsafe"

/** `reply` copied into the front of `buf`, as a read fills it; the count read. */
const fill = (buf: u8[], reply: string): i32 => {
  let k: i32 = 0
  while (k < reply.length && k < buf.length) {
    buf[k] = toU8(reply.charCodeAt(k) & 255)
    k++
  }
  return k
}

export const main = (): i32 => {
  const n: i32 = 25000 // bench:n
  const replies: string[] = [
    "\x1bP>|kitty(0.36.4)\x1b\\\x1b[?2026;2$y\x1b[?1016;2$y\x1b[?0u\x1b_Gi=31;OK\x1b\\\x1b[6;20;10t\x1b[4;480;800t\x1bP1$r0;48:2::1:2:3m\x1b\\\x1b[?62;52;c",
    "\x1bP>|XTerm(390)\x1b\\\x1b[?2026;0$y\x1b[?1016;1$y\x1b[6;17;9t\x1b[4;408;720t\x1bP1$r48;2;1;2;3m\x1b\\\x1b[?63;1;2;6;9;15;16;22c",
    "\x1b[?1;0;256S\x1b[6;16;8t\x1b[4;384;640t\x1b[?62;4c",
  ]
  const envs: TermEnv[] = []
  for (let k: i32 = 0; k < 3; k++) {
    const env = new TermEnv()
    env.term = k === 0 ? "xterm-kitty" : "xterm-256color"
    env.colorterm = k === 0 ? "truecolor" : ""
    env.tmux = k === 1 ? "/tmp/tmux-1000/default,1,0" : ""
    env.nishTermGraphics = k === 2 ? "sixel" : ""
    envs.push(env)
  }
  const buf: u8[] = new Array<u8>(4096)
  buf.fill(0)
  let check: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    const e: i32 = i % 3
    if (e >= envs.length) {
      return 1
    }
    const env: TermEnv = envs[e]
    check = wrappingAdd(check, probeQueries(env).length)
    const probe: TermProbe = new TermProbe(env, 80, 24, toF64(i))
    const r: i32 = (i / 3) % 3
    if (r >= replies.length) {
      return 1
    }
    const count: i32 = fill(buf, replies[r])
    probe.feed(buf, count, toF64(i) + 3.0)
    if (!probe.done()) {
      probe.finish(toF64(i) + 300.0)
    }
    const caps: TermCaps = probe.result()
    check = wrappingAdd(
      wrappingAdd(wrappingAdd(check, caps.colors & 1023), caps.cellWidthPx),
      caps.cellHeightPx
    )
    check = wrappingAdd(wrappingAdd(check, caps.graphics.length), probe.heldEvents().length)
    if (caps.sync) {
      check = wrappingAdd(check, 7)
    }
  }
  console.log(`${check}`)
  return 0
}
