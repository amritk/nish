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
 * It prints the CPU model and the CPU it is pinned to, then CPU ms per hash:
 * median and spread, the fastest round, and each side over the module on
 * medians and as the median and spread of the rounds' own ratios. Above 1 the
 * module is faster.
 *
 * Usage: taskset -c 2 node bench/crypto/bcrypt/order.mjs [--compiler <nish>] [--hashes N] [--rounds N] [--cost N]
 * A missing C compiler, libxcrypt or network leaves its rows out with a note.
 * Build products go to build/bench/bcrypt/order/.
 */
import fs from "node:fs"
import path from "node:path"
import { cpuModel, pinnedTo } from "../../headline/gate.mjs"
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
const held = /ctSelect\(0xffffffff, ([lr] \^ st\[n(?: \+ 1)?\]), 0\)/g
const pinned = module.match(held)?.length ?? 0
if (pinned !== 4) {
  console.error(`std/crypto/bcrypt.ts pins ${pinned} half-rounds, not 4: \`plain\` would not be what it says`)
  process.exit(1)
}
fs.writeFileSync(path.join(dir, "bcrypt_copy.ts"), module)
fs.writeFileSync(path.join(dir, "bcrypt_plain.ts"), module.replace(held, "$1"))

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

console.log(`${cpuModel()}${pinnedTo()}`)
console.log(
  `CPU ms per cost-${cost} hash (${hashes} hashes a round, ${rounds} rounds: median and spread, then fastest)\n`
)
console.log("| Side | ms per hash | fastest | over the module, median | over the module, paired |")
console.log("| --- | ---: | ---: | ---: | ---: |")
const base = samples[0]
programs.forEach((p, i) => {
  const xs = samples[i]
  const paired = band(
    xs.map((x, k) => x / base[k]),
    3
  )
  console.log(
    `| ${p.name} | ${band(xs)} | ${fastest(xs).toFixed(1)} | ${(median(xs) / median(base)).toFixed(3)} | ${paired} |`
  )
})
console.log(`\nhash: ${[...outputs][0]}`)
for (const note of cSides.notes) {
  console.log(note)
}
