#!/usr/bin/env node
// Loopback UDP in rounds of 64 datagrams: one udpSendBatch and udpRecvBatch a
// round against one udpSendTo and udpRecvFrom a datagram (`udp.ts`). The
// figures in bench/README.md ("udpSendBatch and udpRecvBatch") come from it.
//
//   npm run build && node bench/udp-batch/run.mjs [--runs 5] [--count 640000] [--size 64] [--cpu 0]
//
// Each run starts both sides once, in an order that alternates from run to
// run, so a drift in the machine lands on both. A figure is the median over
// the runs and the spread beside it is the lowest and highest; the speedup is
// each run's batch rate over the same run's single rate. Calls per datagram are
// the builtin calls the program counted, retries included. Then, when strace
// is installed, one more run of each side under `strace -f -c` counts the
// system calls it made. With `--cpu` the timed runs are pinned there with
// taskset; the strace runs are not.
//
// A run that lost or cut datagrams is printed and still enters the medians,
// and receive calls per datagram divide by the datagrams sent: the figures
// hold only while no run lost one.
//
// Linux only (strace and taskset optional), run from the repository root.
import { execFileSync, spawnSync } from "node:child_process"
import { mkdirSync, readFileSync } from "node:fs"
import { cpus, release } from "node:os"
import { withAllowPanics } from "../../tests/allow-panics.js"

const args = process.argv.slice(2)
const opt = (name, fallback) => {
  const at = args.indexOf(name)
  return at >= 0 ? args[at + 1] : fallback
}
const runs = Number(opt("--runs", "5"))
const count = Number(opt("--count", "640000"))
const size = Number(opt("--size", "64"))
const cpu = opt("--cpu", null)
if (!(runs >= 3)) {
  console.log("--runs takes at least 3")
  process.exit(2)
}
const out = "build/udp-batch"
mkdirSync(out, { recursive: true })

const exe = `${out}/udp`
const run = (file, argv) => execFileSync(file, argv, { encoding: "utf8" })
run("build/nish", withAllowPanics("build/nish", ["bench/udp-batch/udp.ts", "--link", exe]))
const pinned = (argv) => (cpu === null ? [exe, argv] : ["taskset", ["-c", cpu, exe, ...argv]])

const median = (xs) => [...xs].sort((p, q) => p - q)[xs.length >> 1]
const field = (line, name) => {
  const m = line.match(new RegExp(`${name} (\\S+)`))
  if (m === null) {
    throw new Error(`no ${name} in: ${line}`)
  }
  return Number(m[1])
}

const sides = ["batch", "single"]
const samples = new Map(sides.map((s) => [s, []]))
for (let r = 0; r < runs; r++) {
  for (const side of r % 2 === 0 ? sides : [...sides].reverse()) {
    const line = run(...pinned([side, String(count), String(size)]))
    if (field(line, "got") !== field(line, "sent") || field(line, "bad") !== 0) {
      console.log(`${side} run ${r + 1} lost or cut datagrams: ${line.trim()}`)
    }
    samples.get(side).push(line)
  }
}

const f = (x, digits) =>
  x.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits })
const spread = (xs, digits) =>
  `${f(median(xs), digits)} (${f(Math.min(...xs), digits)} to ${f(Math.max(...xs), digits)})`
// A send rate counts the datagrams sent, a receive rate the datagrams read.
const rate = (line, ns) => (field(line, ns === "send_ns" ? "sent" : "got") * 1e9) / field(line, ns)
const perDgram = (lines, calls) => median(lines.map((l) => field(l, calls) / field(l, "sent")))

console.log(
  `${runs} runs of ${count} datagrams of ${size} bytes, ${cpus()[0].model}, ${cpus().length} cpus, Linux ${release()}${cpu === null ? "" : `, on cpu ${cpu}`}\n`
)
console.log(
  "| side | send (datagrams/s) | receive (datagrams/s) | send calls / datagram | receive calls / datagram |"
)
console.log("| --- | ---: | ---: | ---: | ---: |")
for (const side of sides) {
  const lines = samples.get(side)
  const cols = [
    spread(
      lines.map((l) => rate(l, "send_ns")),
      0
    ),
    spread(
      lines.map((l) => rate(l, "recv_ns")),
      0
    ),
    f(perDgram(lines, "send_calls"), 4),
    f(perDgram(lines, "recv_calls"), 4),
  ]
  console.log(`| ${side} | ${cols.join(" | ")} |`)
}
const ratio = (ns) => {
  const b = samples.get("batch")
  const s = samples.get("single")
  return spread(
    b.map((l, i) => rate(l, ns) / rate(s[i], ns)),
    2
  )
}
console.log(`\nbatch over single, per run: send ${ratio("send_ns")}x, receive ${ratio("recv_ns")}x`)

if (spawnSync("strace", ["-V"]).status !== 0) {
  console.log("\nstrace is not installed: no system-call counts")
  process.exit(0)
}
const traced = 64000
const trace = "sendto,sendmsg,sendmmsg,recvfrom,recvmsg,recvmmsg"
console.log(`\n| side | datagrams | ${trace.split(",").join(" | ")} | per datagram |`)
console.log(
  `| --- | ---: | ${trace
    .split(",")
    .map(() => "---:")
    .join(" | ")} | ---: |`
)
for (const side of sides) {
  const file = `${out}/strace-${side}.txt`
  const line = run("strace", [
    "-f",
    "-c",
    "-e",
    `trace=${trace}`,
    "-o",
    file,
    exe,
    side,
    String(traced),
    String(size),
  ])
  const calls = {}
  for (const row of readFileSync(file, "utf8").split("\n")) {
    const cells = row.trim().split(/\s+/)
    const name = cells[cells.length - 1]
    if (cells.length >= 5 && /^\d+$/.test(cells[3]) && name !== "total") {
      calls[name] = Number(cells[3])
    }
  }
  const counts = trace.split(",").map((n) => calls[n] ?? 0)
  const total = counts.reduce((p, q) => p + q, 0)
  console.log(
    `| ${side} | ${field(line, "sent")} | ${counts.join(" | ")} | ${f(total / field(line, "sent"), 4)} |`
  )
}
