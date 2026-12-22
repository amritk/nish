/**
 * The half-round order experiment: what does the single path (`bcryptHash`)
 * lose when its half-rounds are written plainly, `r ^ P ^ F(l)`, instead of
 * holding `r ^ P` behind `ctSelect`'s barrier? LLVM rewrites the plain form to
 * `(P ^ F) ^ r`, which leaves two XORs after the S-box sum on the chain from
 * one half-round to the next instead of one (docs/security/crypto-bcrypt.md,
 * "The half-round's critical path").
 *
 * Three copies of `std/crypto/bcrypt.ts` are built: the module itself, `copy`,
 * byte for byte the module, whose ratio to it is the noise band, and `plain`,
 * with the barrier taken out of all four half-rounds written in the source.
 * They run in interleaved rounds (common.mjs) beside libxcrypt's `crypt_r` and
 * OpenBSD's `bcrypt.c` built with `gcc -O2` and `clang -O2`, and all must print
 * the same hash.
 *
 * It prints the CPU and the CPUs it may run on, then CPU ms per hash: median
 * and spread, the fastest round, and each side over the module on fastest
 * rounds, on medians, and as the median and spread of the rounds' own ratios.
 * Above 1 the module is faster.
 *
 * Usage: taskset -c 2 node bench/crypto/bcrypt/order.mjs [--compiler <nish>] [--hashes N] [--rounds N] [--cost N]
 * A missing C compiler, libxcrypt or network leaves its rows out with a note.
 * Build products go to build/bench/bcrypt/order/.
 */
import fs from "node:fs"
import path from "node:path"
import {
  argValue,
  band,
  buildNish,
  buildSingleC,
  fastest,
  intArg,
  median,
  nishLoop,
  root,
  timeRounds,
} from "./common.mjs"

const compiler = argValue("--compiler", path.join(root, "build", "nish"))
const hashes = intArg("--hashes", 8, 1, 1e6)
const rounds = intArg("--rounds", 15, 5, 1e3)
const cost = intArg("--cost", 10, 4, 31)

const dir = path.join(root, "build", "bench", "bcrypt", "order")
fs.mkdirSync(dir, { recursive: true })

const module = fs.readFileSync(path.join(root, "std", "crypto", "bcrypt.ts"), "utf8")
let pinned = 0
const plain = module.replace(/ctSelect\(0xffffffff, ([lr] \^ st\[n(?: \+ 1)?\]), 0\)/g, (_, held) => {
  pinned++
  return held
})
if (pinned !== 4) {
  console.error(`std/crypto/bcrypt.ts pins ${pinned} half-rounds, not 4: \`plain\` would not be what it says`)
  process.exit(1)
}
fs.writeFileSync(path.join(dir, "bcrypt_copy.ts"), module)
fs.writeFileSync(path.join(dir, "bcrypt_plain.ts"), plain)

const programs = [
  ["Nish, the module", "module", "nish/crypto/bcrypt"],
  ["Nish, `copy`", "copy", "./bcrypt_copy"],
  ["Nish, `plain`", "plain", "./bcrypt_plain"],
].map(([name, exe, from]) => ({
  name,
  exe: buildNish(compiler, dir, exe, nishLoop(hashes, cost, from)),
}))
const cSides = buildSingleC(dir, hashes, cost)
programs.push(...cSides.programs)

const outputs = new Set()
const samples = timeRounds(
  programs.map((p) => ({ ...p, argv: [p.exe], scale: 1000 / hashes })),
  rounds,
  (_, stdout) => outputs.add(stdout.trim())
)
if (outputs.size !== 1) {
  console.error(`the programs disagree on the hash: ${[...outputs].join(", ")}`)
  process.exit(1)
}

const proc = (file, line) =>
  fs.existsSync(file) ? (fs.readFileSync(file, "utf8").match(line)?.[1] ?? "unknown") : "unknown"
console.log(
  `${proc("/proc/cpuinfo", /^model name\s*:\s*(.*)$/m)}, CPUs allowed: ${proc("/proc/self/status", /^Cpus_allowed_list:\s*(.*)$/m)}`
)
console.log(
  `CPU ms per cost-${cost} hash (${hashes} hashes a round, ${rounds} rounds: median and spread, then fastest)\n`
)
console.log(
  "| Side | ms per hash | fastest | over the module, fastest | over the module, median | over the module, paired |"
)
console.log("| --- | ---: | ---: | ---: | ---: | ---: |")
const base = samples[0]
programs.forEach((p, i) => {
  const xs = samples[i]
  const paired = band(
    xs.map((x, k) => x / base[k]),
    3
  )
  console.log(
    `| ${p.name} | ${band(xs)} | ${fastest(xs).toFixed(1)} | ${(fastest(xs) / fastest(base)).toFixed(3)} | ${(median(xs) / median(base)).toFixed(3)} | ${paired} |`
  )
})
console.log(`\nhash: ${[...outputs][0]}`)
for (const note of cSides.notes) {
  console.log(note)
}
