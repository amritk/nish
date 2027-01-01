/**
 * The timing half of WP34 N6 (#316): a dudect-style test of every function a
 * constant-time fixture names.
 *
 * `tests/ct-asm.js` reads the machine code and refuses a branch or a
 * secret-indexed access; it cannot see what the processor does with the
 * instructions it passes, such as a multiply whose latency depends on its
 * operands. This measures that instead. Each `tests/cases/ct_asm_*.ts` is
 * compiled the way `tests/run.js` compiles it, linked with the runtime and
 * with a small C file written here that calls each function its `// ct-check:`
 * lines name, and `tests/ct-timing/dudect.c` times those calls on a fixed and
 * a random secret and runs Welch's t-test between the two. A new fixture joins
 * by existing.
 *
 * A fixture's `expect=` functions are written to leak, and most are left out:
 * a secret-indexed load into a table that sits in L1 need not show in time.
 * The `expect=branch` ones are kept, as the **control**. `naiveEqual` returns at
 * the first differing byte, so the fixed class runs its loop to the end and the
 * random one stops at once, and a harness that could not tell those two apart
 * could not tell anything apart: its quiet verdict on the rest would be worth
 * nothing. A control that does not differ is a failed run, not a pass.
 *
 * The secret inputs are the ones the `ct-check` line names: a `secret=`
 * parameter, and under `contents` every element of every array argument. Class
 * 0 sets them all to one nonzero word with half its bits set (`FIXED_HALF`),
 * class 1 to fresh random bits for every measurement; everything else is the
 * same in both, and zero unless `INPUTS` gives it a value. A secret that is a
 * digit, a flag or a mask is narrowed in both classes to the values its callers
 * pass, and a control that stops at a zero keeps zeros for its class 0
 * (`INPUTS` again).
 * Every array is `ELEMENTS` long unless `INPUTS` gives a function longer ones,
 * and every one is reset before each measurement, since some of the functions
 * write their arguments. A fixture
 * whose module only ever passes narrower values than its types hold has them
 * narrowed to that domain, in both classes (`DOMAINS`), and is timed with a
 * control of its own: a leak written in C on inputs narrowed the same way,
 * which must differ like any other.
 *
 *   node tests/ct-timing.js            the full run, SAMPLES measurements a function
 *   node tests/ct-timing.js --quick    a smoke run, QUICK_SAMPLES a function
 *   node tests/ct-timing.js --samples <n> [--seed <n>] [--nish <compiler>] [<fixture substring>]
 *   ... --function <name>              time that one function alone, with the controls
 *   ... --out-of-domain                time a `DOMAINS` fixture on its types' whole range
 *   ... --fixed-class <half|zero>      what class 0 holds: `FIXED_HALF` (the default) or zeros
 *   ... --null                         the A/A run: both classes prepared alike, so every
 *                                      |t| is noise, and the table is the false-positive rate
 *   ... --no-aa                        leave out the same-runner A/A pass (below)
 *   ... --no-dit                       leave out the pass with Arm's DIT on (below)
 *
 * A function is timed 102 ways at once (uncropped, 100 cropped percentiles and
 * a second-order test), and the largest |t| of 102 correlated tests on a
 * shared machine crosses 4.5 now and then with no leak behind it. So a
 * function above 4.5 is timed again, by itself in the same linked driver, on a
 * fresh seed derived from the run's, and is a finding only when it crosses on
 * both (docs/security/ct-verification.md, "The re-measure rule"). One that
 * crossed once and not again stays in the table, as "crossed once, did not
 * repeat". A control is never re-measured: it must differ on its first
 * measurement.
 *
 * A reading is only worth something next to the machine it was taken on, and
 * the CI runners land on whatever CPU is free. So the output opens with the
 * CPU's fingerprint, read from the kernel (`cpuFingerprint`), and every timing
 * run ends with one A/A pass in the same linked drivers, on its own seed: both
 * classes prepared alike, as `--null` does, so whatever crosses there is this
 * machine's false alarm, measured in the same job as the table it sits beside.
 * The A/A pass never changes the exit code. It qualifies a finding rather than
 * clearing one: a function the timing pass flagged that crosses in the A/A
 * pass too is named as such in the summary, and the run still exits 1. It
 * bounds false alarms on one machine and makes them neither zero nor
 * impossible elsewhere, and it cannot make a weak leak visible.
 *
 * On an aarch64 Linux machine with FEAT_DIT, the timing and A/A passes run with
 * PSTATE.DIT cleared and one more pass runs with it set, in the same drivers on
 * the same seed, so the two columns differ by the bit and the moment, and a
 * core whose timing depends on data only while DIT is off shows as one that
 * crosses in the first and not in the second. Each driver reads the bit back
 * when it exits (`DIT_C`), and a run whose bit is not the one asked for is
 * refused, so a column is never labelled with a state nobody checked. Like the
 * A/A pass it reports and never decides. Elsewhere the output says there is no
 * DIT to set.
 *
 * It prints a Markdown table and exits 1 when a function's largest |t| is above
 * 4.5 on both measurements, 2 when it could not run or a control did not
 * differ, and 0 otherwise (an A/A run exits 0 or 2). It
 * is not part of `npm test`: the numbers are about the machine it runs on, and
 * a shared runner is noisy, so `.github/workflows/ct-timing.yml` runs it weekly
 * and files what it finds as an issue rather than as a red pull request.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { withAllowPanics } from "./allow-panics.js"
import { ctSpecs } from "./ct-asm.js"

const root = path.resolve(import.meta.dirname, "..")
const casesDir = path.join(root, "tests", "cases")
const workDir = path.join(root, "build", "ct-timing")
const DUDECT_C = path.join(root, "tests", "ct-timing", "dudect.c")
// Every unit of the native runtime, read from the directory rather than listed,
// so a new one cannot be missed by a harness `npm test` never runs. The wasm
// unit is the one runtime/ file that is not part of a native link.
const RUNTIME_C = fs
  .readdirSync(path.join(root, "runtime"))
  .filter((f) => /^runtime(-[a-z]+)?\.c$/.test(f) && f !== "runtime-wasm.c")
  .map((f) => path.join(root, "runtime", f))

/**
 * A |t| above this is read as a difference between the classes: the
 * side-channel literature's 4.5, which the dudect paper follows. dudect's own
 * code fails at 10, so this is the stricter reading.
 */
const THRESHOLD = 4.5
/** Enough measurements a function for a |t| near the threshold to mean something. */
const SAMPLES = 1000000
const QUICK_SAMPLES = 4000
/** The fixture whose `expect=branch` functions are the control (see the header). */
const CONTROL_FIXTURE = "ct_asm_refused.ts"
/** Elements in every array argument of a function `INPUTS` gives no `elements`. */
const ELEMENTS = 256

/**
 * The word class 0 repeats through every secret: four bits set in each byte,
 * and no two bytes alike. An all-zero class differs from a random one in how
 * many bits its operands set as well as in their values, so a reading against
 * it cannot tell a time that follows the secret from one that follows the
 * power a wide multiply draws. This one has the average weight of a random
 * operand at every width. A `boolean` has no such value: its class 0 is `true`.
 */
const FIXED_HALF = "0x9c5a3369c5a6964bu"
/**
 * The class-0 word of `--fixed-class`. `zero` is kept because the two see
 * different leaks: a path taken only for an all-zero secret differs from
 * random against zeros and not against `half`.
 */
const FIXED_CLASSES = { half: FIXED_HALF, zero: "0" }

/**
 * The functions timed on other inputs than the rest, by fixture and function.
 *
 * `publics` gives public scalars by argument index, where every other one is
 * zero: a `rate` of zero makes the SHA-3 absorb a loop of no turns, and its
 * branching control one that can never differ.
 *
 * `fixed` is a control's own class-0 word, whatever `--fixed-class` says, for
 * a control whose leak is to stop at the first zero: against `FIXED_HALF`,
 * which has no zero byte, a loop that stops at a zero `u32` runs to its end in
 * both classes. Every other control is timed on the run's own fixed class, so
 * a run still shows that class can expose a branch.
 *
 * `secrets` narrows a secret scalar by argument index, in both classes and
 * under either fixed class, for a secret that picks a path and is not an
 * operand: a number is a mask of the bits its callers can set, and `"mask"`
 * makes it all ones or zero. Without it a digit of `0xc5a6964b` matches no
 * table entry and a flag of it is as set as almost any random word, so both
 * classes take one path and a leak in which path it is cannot show.
 *
 * `elements` is the length of the function's arrays where `ELEMENTS` is less
 * than it indexes, or than its length guard lets through.
 */
const INPUTS = {
  "ct_asm_aes.ts": { aesPackToZeroByte: { fixed: "0" } },
  "ct_asm_chacha20poly1305.ts": { ctChacha20XorIntoToZero: { fixed: "0" } },
  // SHA3-256's rate in bytes, FIPS 202 table 3.
  "ct_asm_mlkem_sha3.ts": {
    sha3XorBlock: { publics: { 3: 136 } },
    sha3XorBlockBranching: { publics: { 3: 136 } },
  },
  // A character code: its callers pass a byte, 0..255. 7 bits, so class 1 falls
  // in and out of the alphabet about equally; 128..255 is not timed.
  "ct_asm_k1_base64url.ts": { base64urlSextetOf: { secrets: { 0: 127 } } },
  // An index into the table's 8 entries.
  "ct_asm_mac.ts": { tableLookup: { secrets: { 1: 7 } } },
  "ct_asm_p256.ts": {
    // A carry, a borrow or a hit, each 0 or 1.
    p256FiatCmovznzU32: { secrets: { 0: 1 } },
    p256FiatCmovznzU64: { secrets: { 0: 1 } },
    p256TableMove: { secrets: { 3: 1 } },
    // A 4-bit window digit, and a table of 16 entries of 24 limbs.
    p256TableSelect: { secrets: { 4: 15 }, elements: 384 },
    p256WindowStep: { secrets: { 4: 15 }, elements: 384 },
    // All ones for the entry the digit names and zero for the rest, from `ctEq`.
    p256BaseMove: { secrets: { 4: "mask" } },
    // A comb digit's 5 index bits and its sign bit, and a table of 32 entries of 16 limbs.
    p256BaseSelect: { secrets: { 4: 63 }, elements: 512 },
    p256BaseStep: { elements: 512 },
  },
  // A mask, as `ctEq` makes it.
  "ct_asm_primitives.ts": {
    selectU32: { secrets: { 0: "mask" } },
    selectU64: { secrets: { 0: "mask" } },
  },
  // An exponent's nibble, and the 16 entries of 64 limbs its guard asks for.
  "ct_asm_rsa.ts": { rsaSignWindowStepAt: { secrets: { 3: 15 }, elements: 1024 } },
  // The inner plaintext's length, which the record's header shows. The control stops at the last
  // byte that is not zero, so its class 0 is a record that is all padding.
  "ct_asm_tls_record.ts": {
    innerEnd: { publics: { 1: 256 } },
    innerEndBranching: { fixed: "0" },
  },
}

/**
 * The inputs a fixture's functions are ever given, where that is narrower than
 * their types, keyed by fixture and then by every function it times. `limbs`
 * narrows each secret `i64[]` to signed limbs of magnitude below 2^limbs,
 * `words` narrows each secret `u64[]` to unsigned limbs below 2^words, and
 * `scalar` masks each secret scalar other than a `boolean`. Out of its domain a
 * function runs on values its module never makes, and a difference there says
 * nothing about the module: CT-13 in docs/security/ct-verification.md is the
 * reading that taught this.
 */
const DOMAINS = {
  "ct_asm_x25519.ts": {
    // std/crypto/x25519.ts: `f25519Mul` and `f25519MulA24` are handed the sum or
    // difference of two reduced elements, signed and below 2^27 (`f25519Add`, `f25519Sub`).
    fieldMul: { limbs: 27 },
    fieldSquare: { limbs: 27 },
    fieldMulA24: { limbs: 27 },
    // The rest are handed reduced elements, below 2^26 in magnitude (`f25519Carry`,
    // limb 1's final carry included), and a swap bit of 0 or 1.
    fieldAdd: { limbs: 26 },
    fieldSub: { limbs: 26 },
    condSwap: { limbs: 26, scalar: 1 },
    ladderStepScratch: { limbs: 26, scalar: 1 },
    // The loops read whole (`loops`) are handed reduced elements too: the square
    // chains and the encoding take what a multiply leaves, and the ladder its own
    // state and a decoded u. The decoder only writes its array.
    fieldSquareTimes: { limbs: 26 },
    fieldPow250: { limbs: 26 },
    fieldInvert: { limbs: 26 },
    fieldDecodeInto: { limbs: 26 },
    fieldEncodeInto: { limbs: 26 },
    ladderLoopScratch: { limbs: 26 },
    ladderLoopToTopBit: { limbs: 26 },
    // The five-limb field, in unsigned limbs. `f25519Mul51`, `f25519Square51` and
    // `f25519MulSmall51` are handed the sum or biased difference of two reduced
    // elements, below 2^53 (`f25519Add51`, `f25519Sub51`).
    fieldMul51: { words: 53 },
    fieldSquare51: { words: 53 },
    fieldMulSmall51: { words: 53 },
    // The rest are handed what a multiply or the decoder leaves, below 2^51.
    fieldAdd51: { words: 51 },
    fieldSub51: { words: 51 },
    fieldSwap51: { words: 51, scalar: 1 },
    fieldDecode51: { words: 51 },
    fieldEncode51: { words: 51 },
    fieldLadderStep51Scratch: { words: 51, scalar: 1 },
    fieldSquareTimes51: { words: 51 },
    fieldInvert51Scratch: { words: 51 },
    fieldLadderLoop51Scratch: { words: 51 },
  },
}

/**
 * The `prepare` lines that fill an array's buffer for class `cls`, class 0
 * with the word `fixed`, and narrow it as `narrow` says: `{ limbs }` to signed
 * limbs below 2^limbs, `{ words }` to unsigned ones below 2^words, and nothing
 * for `undefined`. A fixture's function and a domain's control both build their
 * lines here, from one buffer name, so the narrowing a control is timed through
 * is the one the fixture gets.
 */
const fillArray = (buffer, bytes, cls, fixed, narrow) => [
  `  ct_fill(${buffer}, ${bytes}, ${cls}, ${fixed});`,
  ...(narrow?.limbs === undefined
    ? []
    : [`  ct_signed_limbs((int64_t *)${buffer}, ${ELEMENTS}, ${narrow.limbs});`]),
  ...(narrow?.words === undefined
    ? []
    : [
        `  for (int i = 0; i < ${ELEMENTS}; i++) ((uint64_t *)${buffer})[i] &= (UINT64_C(1) << ${narrow.words}) - 1;`,
      ]),
]

/**
 * `fillArray` for a scalar: fill `variable` for class `cls`, class 0 with
 * `fixed`, and, given `mask`, mask it, or for `"mask"` spread its low bit over
 * the whole word.
 */
const fillScalar = (variable, cls, fixed, mask) => [
  `  ct_fill(&${variable}, sizeof ${variable}, ${cls}, ${fixed});`,
  ...(mask === undefined
    ? []
    : [mask === "mask" ? `  ${variable} = 0 - (${variable} & 1);` : `  ${variable} &= ${mask};`]),
]

/**
 * The C that times a domain's own controls: for each limb or word width and each scalar
 * mask the domain uses, a buffer or scalar filled and narrowed by `fillArray`
 * or `fillScalar`, as the fixture's are, and handed to a leak in `dudect.c`.
 * A narrowing that erased the secret (`ct_signed_limbs`, or a bound or mask in
 * `DOMAINS`, gone to zero) leaves both classes equal, so the control does not
 * differ and the run fails. Both leaks tell zero from nonzero, so their class 0
 * is zero whatever `--fixed-class` says. They are not the fixture's control:
 * CT-12's `expect=branch` functions are still required.
 */
const domainControls = (domain, first) => {
  const lines = []
  const table = []
  const names = []
  const entries = Object.values(domain)
  const widths = ["limbs", "words"].flatMap((kind) =>
    [...new Set(entries.map((e) => e[kind]).filter((b) => b !== undefined))].map((bits) => ({ [kind]: bits }))
  )
  const masks = [...new Set(entries.map((e) => e.scalar).filter((m) => m !== undefined))]
  for (const [k, narrow] of widths.entries()) {
    const n = `k${first + k}`
    lines.push(
      `static _Alignas(16) unsigned char ${n}_d[${ELEMENTS * 8}];`,
      `static void ${n}_prepare(int c) {`,
      ...fillArray(`${n}_d`, ELEMENTS * 8, "c", "0", narrow),
      "}",
      `static void ${n}_call(void) { sink = (uint64_t)ct_first_nonzero((const int64_t *)${n}_d, ${ELEMENTS}); }`,
      ""
    )
    const [kind, bits] = Object.entries(narrow)[0]
    names.push(`domain control: ${kind} below 2^${bits}`)
    table.push(`  { "${names.at(-1)}", ${n}_prepare, ${n}_call },`)
  }
  for (const [k, mask] of masks.entries()) {
    const n = `k${first + widths.length + k}`
    lines.push(
      `static int64_t ${n}_s;`,
      `static void ${n}_prepare(int c) {`,
      ...fillScalar(`${n}_s`, "c", "0", mask),
      "}",
      `static void ${n}_call(void) { sink = ct_work_if(${n}_s); }`,
      ""
    )
    names.push(`domain control: scalar & ${mask}`)
    table.push(`  { "${names.at(-1)}", ${n}_prepare, ${n}_call },`)
  }
  return { lines, table, names }
}

/** The C type of each scalar a fixture may take, and each element's size in bytes. */
const C_TYPES = {
  i8: ["int8_t", 1],
  u8: ["uint8_t", 1],
  i16: ["int16_t", 2],
  u16: ["uint16_t", 2],
  i32: ["int32_t", 4],
  u32: ["uint32_t", 4],
  i64: ["int64_t", 8],
  u64: ["uint64_t", 8],
  boolean: ["bool", 1],
}

const fail = (message) => {
  console.error(`ct-timing: ${message}`)
  process.exit(2)
}

// A child that hangs fails the run by name: a compile or a link, and one pass of a driver at any `--samples`.
const BUILD_TIMEOUT_MS = 5 * 60 * 1000
const DRIVER_TIMEOUT_MS = 60 * 60 * 1000
/** How a child that failed ended: its exit status, or why it has none. */
const ended = (child) =>
  child.status === null ? `did not finish (${child.error?.code ?? child.signal})` : `exited ${child.status}`

const args = process.argv.slice(2)
let samples = SAMPLES
// Never 0: dudect.c reads a seed of 0 as "keep the built-in one".
let seed = (Date.now() % 1000000007) + 1
let nish = null
let only = null
let onlyFunction = null
let outOfDomain = false
let nullRun = false
let fixedClass = "half"
let aaPass = true
let ditPass = true
/** The value after the option at `i`, refusing an option given last or followed by another. */
const optionValue = (i) => {
  const value = args[i + 1]
  if (value === undefined || value.startsWith("-")) {
    fail(`${args[i]} is missing its value (see the header of tests/ct-timing.js)`)
  }
  return value
}
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--quick") {
    samples = QUICK_SAMPLES
  } else if (args[i] === "--samples") {
    samples = Number(optionValue(i++))
  } else if (args[i] === "--seed") {
    seed = Number(optionValue(i++))
  } else if (args[i] === "--nish") {
    nish = path.resolve(optionValue(i++))
  } else if (args[i] === "--function") {
    onlyFunction = optionValue(i++)
  } else if (args[i] === "--out-of-domain") {
    outOfDomain = true
  } else if (args[i] === "--fixed-class") {
    fixedClass = optionValue(i++)
  } else if (args[i] === "--null") {
    nullRun = true
  } else if (args[i] === "--no-aa") {
    aaPass = false
  } else if (args[i] === "--no-dit") {
    ditPass = false
  } else if (args[i].startsWith("-")) {
    fail(`unknown option ${args[i]} (see the header of tests/ct-timing.js)`)
  } else {
    only = args[i]
  }
}
if (!Number.isInteger(samples) || samples < 1000) {
  fail("--samples needs a whole number of at least 1000")
}
if (!Number.isSafeInteger(seed) || seed < 1) {
  fail("--seed needs a whole number of at least 1, which is what makes a run repeatable")
}
if (!Object.hasOwn(FIXED_CLASSES, fixedClass)) {
  fail(`--fixed-class needs one of ${Object.keys(FIXED_CLASSES).join(", ")}, not ${fixedClass}`)
}
if (nish !== null && !fs.existsSync(nish)) {
  fail(`--nish ${nish}: no compiler there`)
}
if (nish === null) {
  // build/nish is what CI builds and `npm run build` leaves; build/nish-test is what `npm test` leaves.
  nish = ["nish", "nish-test"].map((n) => path.join(root, "build", n)).find((p) => fs.existsSync(p))
  if (nish === undefined) {
    fail("no compiler in build/: run `npm run build` (or `npm test`), or name one with --nish")
  }
}

/**
 * The Arm cores named by their MIDR_EL1 implementer and part, as each core's
 * Technical Reference Manual gives them ("MIDR_EL1, Main ID Register") and
 * Linux's arch/arm64/include/asm/cputype.h spells them. A part not here is
 * printed by its raw values only: a name guessed for it would be worse than none.
 */
const ARM_PARTS = {
  "0x41:0xd0c": "Arm Neoverse N1",
  "0x41:0xd40": "Arm Neoverse V1",
  "0x41:0xd49": "Arm Neoverse N2",
  "0x41:0xd4f": "Arm Neoverse V2",
}

/** A file's contents trimmed, or null when it is not there or cannot be read. */
const readKernel = (file) => {
  try {
    return fs.readFileSync(file, "utf8").trim()
  } catch {
    return null
  }
}

/**
 * One line that says which CPU the run was timed on, read from the kernel:
 * `/proc/cpuinfo`'s first processor, the identification register and the
 * frequency-boost switches in sysfs, and the kernel release. The CI runners
 * land on different CPUs from week to week, and a marketing string (all
 * `os.cpus()` gives on x86, and nothing at all on arm64) cannot tell an Ice
 * Lake from a Sapphire Rapids. A field the kernel does not give prints as
 * "unreadable", never as a default, so a missing value cannot pass for one.
 */
const cpuFingerprint = () => {
  const cpus = os.cpus()
  const cpuinfo = os.platform() === "linux" ? readKernel("/proc/cpuinfo") : null
  if (cpuinfo === null) {
    const where =
      os.platform() === "linux" ? "/proc/cpuinfo is unreadable" : `this is ${os.platform()}, not Linux`
    return `ct-timing: CPU from os.cpus() only (${where}): ${os.arch()}, "${cpus[0]?.model.trim() ?? "unreadable"}", ${cpus.length} logical CPUs, kernel ${os.release()}`
  }
  // The first processor's block: each "key : value" line up to the first blank one.
  const fields = new Map()
  for (const line of cpuinfo.split("\n\n")[0].split("\n")) {
    const colon = line.indexOf(":")
    if (colon > 0) {
      fields.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim())
    }
  }
  const field = (key) => fields.get(key) ?? "unreadable"
  const parts = []
  if (fields.has("vendor_id")) {
    parts.push(
      `${os.arch()} ${field("vendor_id")} family ${field("cpu family")} model ${field("model")} stepping ${field("stepping")} microcode ${field("microcode")} "${field("model name")}"`
    )
    const flags = fields.get("flags")
    parts.push(
      flags === undefined
        ? "hypervisor flag unreadable"
        : `hypervisor flag ${flags.split(/\s+/).includes("hypervisor") ? "set" : "not set"}`
    )
  } else {
    const implementer = field("CPU implementer")
    const part = field("CPU part")
    const name = ARM_PARTS[`${implementer}:${part}`]
    parts.push(
      `${os.arch()} implementer ${implementer} part ${part}${name === undefined ? "" : ` (${name})`} variant ${field("CPU variant")} revision ${field("CPU revision")}`
    )
    const midr = readKernel("/sys/devices/system/cpu/cpu0/regs/identification/midr_el1")
    parts.push(`MIDR_EL1 ${midr ?? "unreadable"}`)
    // aarch64's cpuinfo has no flag for it, and its absence is not "not set".
    parts.push("hypervisor flag unreadable")
  }
  parts.push(`cpufreq boost ${readKernel("/sys/devices/system/cpu/cpufreq/boost") ?? "unreadable"}`)
  parts.push(
    `intel_pstate no_turbo ${readKernel("/sys/devices/system/cpu/intel_pstate/no_turbo") ?? "unreadable"}`
  )
  parts.push(`kernel ${readKernel("/proc/sys/kernel/osrelease") ?? "unreadable"}`)
  parts.push(`${cpus.length} logical CPUs`)
  return `ct-timing: CPU (cpu0, from /proc/cpuinfo and sysfs): ${parts.join("; ")}`
}

/**
 * The C file that calls one fixture's functions: for each, static buffers and
 * headers for its arrays, a `prepare` that fills its secrets for a class, and
 * a `call` that makes the call and keeps the answer where the optimiser cannot
 * drop it. A secret's class 0 is the word `runFixed` and a public scalar is
 * zero, but for what `inputs`, the fixture's entry in `INPUTS`, says. With a
 * `domain`, each function's secrets are narrowed to its entry there, and the
 * domain's controls are added (`domainControls`). An `error` when a signature
 * has a type it cannot build, or a table does not fit the functions it names.
 */
const driverFor = (specs, domain, runFixed, inputs) => {
  const lines = ["#include <stdbool.h>", '#include "dudect.h"', "", "static volatile uint64_t sink;", ""]
  const table = []
  const untimed = Object.keys(domain ?? {}).find((fn) => !specs.some((spec) => spec.name === fn))
  if (untimed !== undefined) {
    return { error: `its domain names ${untimed}, which it does not time` }
  }
  for (const [n, spec] of specs.entries()) {
    const params = []
    const { fixed = runFixed, publics = {}, secrets = {}, elements = ELEMENTS } = inputs[spec.name] ?? {}
    for (const [kind, named] of Object.entries({ public: publics, secret: secrets })) {
      const misplaced = Object.keys(named).find(
        (i) =>
          C_TYPES[spec.types[i]] === undefined || spec.secretArgs.includes(Number(i)) !== (kind === "secret")
      )
      if (misplaced !== undefined) {
        return { error: `INPUTS names argument ${misplaced} of ${spec.name}, which is no ${kind} scalar` }
      }
    }
    const fills = []
    const decls = []
    const entry = domain?.[spec.name]
    if (domain !== undefined && entry === undefined) {
      return { error: `its domain has no entry for ${spec.name}` }
    }
    // Each narrowing an entry gives must meet a secret it narrows, or the entry says more than is timed.
    let usedLimbs = false
    let usedWords = false
    let usedScalar = false
    for (const [i, declared] of spec.types.entries()) {
      // `readonly` changes what the function may do with the array, not how it is passed.
      const type = declared.replace(/^readonly /, "")
      const secret = spec.secretArgs.includes(i)
      if (type.endsWith("[]")) {
        const element = C_TYPES[type.slice(0, -2)]
        if (element === undefined) {
          return { error: `cannot call ${spec.name}: an array of ${type.slice(0, -2)}` }
        }
        const bytes = elements * element[1]
        const buffer = `f${n}_d${i}`
        decls.push(`static _Alignas(16) unsigned char ${buffer}[${bytes}];`)
        decls.push(`static ct_array f${n}_a${i} = { ${elements}, ${elements}, ${buffer} };`)
        const filled = secret || spec.contents
        // Every byte is in a module's domain (a scalar, a u in X25519), so a `u8[]` is never narrowed.
        const narrowed = entry !== undefined && filled && type !== "u8[]"
        const kind = { "i64[]": "limbs", "u64[]": "words" }[type]
        if (narrowed && (kind === undefined || entry[kind] === undefined)) {
          return { error: `the domain of ${spec.name} gives no ${kind ?? "limbs"} for its secret ${type}` }
        }
        const [klass, word] = filled ? ["c", fixed] : ["0", "0"]
        fills.push(...fillArray(buffer, bytes, klass, word, narrowed ? { [kind]: entry[kind] } : undefined))
        usedLimbs ||= narrowed && kind === "limbs"
        usedWords ||= narrowed && kind === "words"
        params.push(["ct_array *", `&f${n}_a${i}`])
      } else {
        const scalar = C_TYPES[type]
        if (scalar === undefined) {
          return { error: `cannot call ${spec.name}: a parameter of type ${type}` }
        }
        const variable = `f${n}_s${i}`
        decls.push(`static ${scalar[0]} ${variable};`)
        // A boolean is narrowed by its own type, below; every other secret scalar by its entry.
        const narrowed = entry !== undefined && secret && scalar[0] !== "bool"
        if (narrowed && entry.scalar === undefined) {
          return { error: `the domain of ${spec.name} gives no mask for its secret ${type}` }
        }
        const [klass, word] = secret ? ["c", fixed] : ["0", String(publics[i] ?? 0)]
        fills.push(...fillScalar(variable, klass, word, secrets[i] ?? (narrowed ? entry.scalar : undefined)))
        usedScalar ||= narrowed
        if (scalar[0] === "bool") {
          fills.push(`  ${variable} = (*(unsigned char *)&${variable} & 1) != 0;`)
        }
        params.push([scalar[0], variable])
      }
    }
    if (
      entry !== undefined &&
      ((entry.limbs !== undefined && !usedLimbs) ||
        (entry.words !== undefined && !usedWords) ||
        (entry.scalar !== undefined && !usedScalar))
    ) {
      return { error: `the domain of ${spec.name} narrows a secret it does not take` }
    }
    // A pointer answer (an array, a string, `T | null`) is one register like any other.
    const returns = spec.returns === "void" ? "void" : (C_TYPES[spec.returns]?.[0] ?? "void *")
    const call = `${spec.name}(${params.map((p) => p[1]).join(", ")})`
    lines.push(`${returns} ${spec.name}(${params.map((p) => p[0]).join(", ") || "void"});`)
    lines.push(...decls)
    lines.push(`static void f${n}_prepare(int c) {`, ...fills, "}")
    lines.push(
      `static void f${n}_call(void) { ${returns === "void" ? `${call};` : `sink = (uint64_t)(uintptr_t)${call};`} }`,
      ""
    )
    table.push(`  { "${spec.name}", f${n}_prepare, f${n}_call },`)
  }
  const controls =
    domain === undefined ? { lines: [], table: [], names: [] } : domainControls(domain, specs.length)
  lines.push(...controls.lines)
  table.push(...controls.table)
  lines.push("const ct_function ct_functions[] = {", ...table, "};")
  lines.push(`const int ct_function_count = ${table.length};`, "")
  return { source: lines.join("\n"), controls: controls.names }
}

/**
 * The C file every driver is linked with, which puts PSTATE.DIT where `CT_DIT`
 * says before `main` and reads it back after it, onto stderr: `on`, `off`,
 * `absent` for an aarch64 Linux machine without FEAT_DIT, where touching the
 * register is an illegal instruction, and `unsupported` for any other target.
 * The register is spelled by its encoding, so no `-march` is needed to
 * assemble it.
 */
const DIT_C = `#include <stdio.h>
#include <stdlib.h>
#if defined(__aarch64__) && defined(__linux__)
#include <sys/auxv.h>
#ifndef HWCAP_DIT
#define HWCAP_DIT (1UL << 24)
#endif
#define DIT_BIT (1UL << 24)
static int has_dit(void) { return (getauxval(AT_HWCAP) & HWCAP_DIT) != 0; }
__attribute__((constructor)) static void ct_dit_set(void) {
  const char *asked = getenv("CT_DIT");
  unsigned long dit = asked != NULL && asked[0] == '1' ? DIT_BIT : 0;
  if (has_dit()) __asm__ volatile("msr S3_3_C4_C2_5, %0\\n\\tisb" : : "r"(dit) : "memory");
}
static const char *ct_dit_state(void) {
  unsigned long dit;
  if (!has_dit()) return "absent";
  __asm__ volatile("mrs %0, S3_3_C4_C2_5" : "=r"(dit) : : "memory");
  return (dit & DIT_BIT) != 0 ? "on" : "off";
}
#else
static const char *ct_dit_state(void) { return "unsupported"; }
#endif
__attribute__((destructor)) static void ct_dit_report(void) {
  fprintf(stderr, "ct-dit: %s\\n", ct_dit_state());
}
`

/** The `.args` of a case, as tests/run.js hands them to the compiler. */
const caseArgs = (name) => {
  const file = path.join(casesDir, `${name}.args`)
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim().split(/\s+/).filter(Boolean) : []
}

fs.rmSync(workDir, { recursive: true, force: true })
fs.mkdirSync(workDir, { recursive: true })
const ditC = path.join(workDir, "dit.c")
fs.writeFileSync(ditC, DIT_C)
const fixtures = fs
  .readdirSync(casesDir)
  // The control's fixture runs whatever the filter, so a filtered run is checked too.
  .filter((f) => /^ct_asm_\w+\.ts$/.test(f) && (only === null || f.includes(only) || f === CONTROL_FIXTURE))
  .sort()
// A domain is only read when its fixture runs, so one left behind by a rename would narrow nothing, silently.
const stale = Object.keys({ ...DOMAINS, ...INPUTS }).find((f) => !fs.existsSync(path.join(casesDir, f)))
if (stale !== undefined) {
  fail(`DOMAINS or INPUTS names ${stale}, and there is no tests/cases/${stale}`)
}
// The control alone is not a match: a misspelt filter would otherwise run only it.
if (only === null ? fixtures.length === 0 : !fixtures.some((f) => f.includes(only))) {
  fail(`no tests/cases/ct_asm_*.ts${only === null ? "" : ` matches ${only}`}`)
}

/**
 * The seed a function over the threshold is re-measured on: the run's seed
 * times an odd 64-bit constant, so another stream of `ct_random` that is never
 * zero, and one fixed by `--seed`, so a run repeats with its re-measures.
 */
const freshSeed = String((BigInt(seed) * 0x9e3779b97f4a7c15n) % (1n << 64n))
/**
 * The same-runner A/A pass's seed, by another odd constant so it shares a
 * stream with neither of the above, and the seed its crossings are re-measured
 * on, derived from it as `freshSeed` is from the run's.
 */
const aaSeed = (BigInt(seed) * 0xbf58476d1ce4e5b9n) % (1n << 64n)
const aaFreshSeed = String((aaSeed * 0x9e3779b97f4a7c15n) % (1n << 64n))

/** What the first run read back with DIT cleared: "off" where there is one to set, else why there is not. */
let ditState = null

/**
 * One run of a fixture's driver on `runSeed`, of `names` alone when it is
 * given: a reading per function, as `tests/ct-timing/dudect.c` prints them.
 * With `asNull`, both classes are prepared as class 1 (the A/A run); with
 * `dit`, PSTATE.DIT is set, and is cleared without it where there is one.
 */
const measure = (name, exe, runSeed, { names = [], asNull = nullRun, dit = false } = {}) => {
  const run = spawnSync(exe, [String(samples), String(runSeed), ...(asNull ? ["--null"] : []), ...names], {
    encoding: "utf8",
    maxBuffer: 1 << 24,
    timeout: DRIVER_TIMEOUT_MS,
    env: { ...process.env, CT_DIT: dit ? "1" : "0" },
  })
  if (run.status !== 0) {
    fail(`${name} ${ended(run)}:\n${run.stderr}`)
  }
  const state = /^ct-dit: (\w+)$/m.exec(run.stderr)?.[1]
  if (dit ? state !== "on" : !["off", "absent", "unsupported"].includes(state)) {
    fail(`${name} was run with DIT ${dit ? "on" : "off"}, and read it back as ${state}`)
  }
  ditState ??= state
  return run.stdout
    .trim()
    .split("\n")
    .map((line) => {
      const [fn, batch, max, test, used, raw] = line.split("\t")
      return { fn, batch, max: Number(max), test, used, raw }
    })
}

// Read before anything is timed, so it describes the machine as the run found it.
const fingerprint = cpuFingerprint()
const rows = []
/** Each fixture's linked driver, kept for the A/A pass so it runs in the layout the table was read in. */
const drivers = []
for (const file of fixtures) {
  const name = file.slice(0, -".ts".length)
  const all = ctSpecs(fs.readFileSync(path.join(casesDir, file), "utf8"))
  const broken = all.filter((spec) => spec.problems.length > 0)
  if (broken.length > 0) {
    fail(`${name}: ${broken.map((spec) => `${spec.name}: ${spec.problems.join("; ")}`).join("\n")}`)
  }
  // With --function, the named function and the control's `expect=branch` ones; else all but the other seeds.
  const specs = all.filter(
    (spec) =>
      (spec.expect === null || spec.expect === "branch") &&
      (onlyFunction === null ||
        spec.name === onlyFunction ||
        (file === CONTROL_FIXTURE && spec.expect === "branch"))
  )
  if (specs.length === 0) {
    continue
  }
  const ll = path.join(workDir, `${name}.ll`)
  const built = spawnSync(
    nish,
    withAllowPanics(nish, [path.join(casesDir, file), ...caseArgs(name), "-o", ll]),
    {
      cwd: root,
      encoding: "utf8",
      timeout: BUILD_TIMEOUT_MS,
    }
  )
  if (built.status !== 0) {
    fail(`${name} does not compile (nish ${ended(built)}):\n${built.stderr}`)
  }
  // The driver brings the `main`, so a fixture's own becomes an ordinary function.
  fs.writeFileSync(
    ll,
    fs.readFileSync(ll, "utf8").replace(/^(define [^@\n]*)@main\(/m, "$1@ct_fixture_main(")
  )
  // A domain narrows the functions timed here; --function leaves it fewer of them, --out-of-domain none.
  const domain =
    outOfDomain || DOMAINS[file] === undefined
      ? undefined
      : Object.fromEntries(
          Object.entries(DOMAINS[file]).filter(([fn]) => specs.some((spec) => spec.name === fn))
        )
  const inputs = INPUTS[file] ?? {}
  // Read against every function of the fixture, since --function times fewer.
  const unknown = Object.keys(inputs).find((fn) => {
    const spec = all.find((candidate) => candidate.name === fn)
    return spec === undefined || (inputs[fn].fixed !== undefined && spec.expect !== "branch")
  })
  if (unknown !== undefined) {
    fail(`${name}: INPUTS names ${unknown}, which it does not time that way`)
  }
  const driver = driverFor(specs, domain, FIXED_CLASSES[fixedClass], inputs)
  if (driver.error !== undefined) {
    fail(`${name}: ${driver.error}`)
  }
  const driverC = path.join(workDir, `${name}.c`)
  fs.writeFileSync(driverC, driver.source)
  const exe = path.join(workDir, name)
  const cc = spawnSync(
    "clang",
    [
      "-O2",
      "-Wno-override-module",
      `-I${path.dirname(DUDECT_C)}`,
      ll,
      driverC,
      ditC,
      DUDECT_C,
      ...RUNTIME_C,
      "-lm",
      "-o",
      exe,
    ],
    { cwd: root, encoding: "utf8", timeout: BUILD_TIMEOUT_MS }
  )
  if (cc.status !== 0) {
    fail(`${name} does not link (clang ${ended(cc)}):\n${cc.stderr}`)
  }
  const controls = new Set(specs.filter((spec) => spec.expect !== null).map((spec) => spec.name))
  const domainControlNames = new Set(driver.controls)
  for (const reading of measure(name, exe, seed)) {
    // A domain's controls must differ like the others, but only an `expect=branch` function is the run's control.
    const domainControl = domainControlNames.has(reading.fn)
    // Under --null no class differs, so a control is read like any other function.
    const control = !nullRun && (controls.has(reading.fn) || domainControl)
    // A function over the threshold is timed again, by itself in the same driver, on a fresh seed, and is
    // a finding only if it crosses again. A control is never re-measured: it must differ the first time.
    const again =
      !control && reading.max > THRESHOLD
        ? measure(name, exe, freshSeed, { names: [reading.fn] })[0].max
        : null
    rows.push({ fixture: name, ...reading, again, control, domainControl })
  }
  drivers.push({ name, exe })
  // A control that printed no row was never timed, and would otherwise pass unseen.
  const silent = driver.controls.filter((fn) => !rows.some((r) => r.fixture === name && r.fn === fn))
  if (silent.length > 0) {
    fail(`${name}: ${silent.join(", ")} printed no reading`)
  }
}

if (onlyFunction !== null && !rows.some((r) => r.fn === onlyFunction)) {
  fail(`--function ${onlyFunction}: no ct_asm_* fixture${only === null ? "" : ` matching ${only}`} times it`)
}

const readingKey = (fixture, fn) => `${fixture}\t${fn}`
const controlKeys = new Set(rows.filter((r) => r.control).map((r) => readingKey(r.fixture, r.fn)))

/**
 * Every driver run once more, after the timing pass and in the same linked
 * binaries, with the re-measure rule applied as it is there: a reading for
 * each function, keyed by `readingKey`. A control's is never re-measured, unless
 * both classes are alike, when it is no control.
 */
const secondPass = (runSeed, againSeed, options) => {
  const readings = new Map()
  for (const { name, exe } of drivers) {
    for (const { fn, max } of measure(name, exe, runSeed, options)) {
      const key = readingKey(name, fn)
      const control = !options.asNull && controlKeys.has(key)
      const again =
        !control && max > THRESHOLD ? measure(name, exe, againSeed, { ...options, names: [fn] })[0].max : null
      readings.set(key, { fixture: name, fn, max, again, control })
    }
  }
  return readings
}
/** The same-runner A/A pass; empty under `--null`, which is an A/A run already, and `--no-aa`. */
const aa = aaPass && !nullRun ? secondPass(aaSeed, aaFreshSeed, { asNull: true }) : new Map()
/**
 * The pass with DIT on, on the timing pass's own seeds, so its random secrets
 * are the ones that pass read with DIT off; empty where there is no DIT to
 * set, under `--null`, and under `--no-dit`.
 */
const ditOn =
  ditPass && !nullRun && ditState === "off" ? secondPass(seed, freshSeed, { dit: true }) : new Map()

console.log(fingerprint)
console.log(
  `ct-timing: ${samples} measurements a function, class 0 is ${fixedClass} (${FIXED_CLASSES[fixedClass]}), seed ${seed}, re-measured on seed ${freshSeed}; threshold |t| > ${THRESHOLD}${nullRun ? "; the A/A run (--null): both classes are class 1" : ""}${aa.size > 0 ? `; same-runner A/A pass on seed ${aaSeed}, re-measured on seed ${aaFreshSeed}` : ""}`
)
const DIT_NOTES = {
  off: `off for ${ditOn.size > 0 ? "every column but the last, and on for that one" : "every reading"}, each read back`,
  absent: "none to set (no HWCAP_DIT), so every reading is this core without it",
  unsupported: "none to set on this platform (PSTATE.DIT is set on aarch64 Linux only)",
}
console.log(`ct-timing: PSTATE.DIT: ${DIT_NOTES[ditState]}`)
console.log("")
/** The passes that ran beside the timing pass, each a column of the table. */
const extra = [
  { title: "A/A", readings: aa },
  { title: "DIT on", readings: ditOn },
].filter((pass) => pass.readings.size > 0)
console.log(
  `| fixture | function | batch | max \\|t\\| | from test | per class | uncropped t | re-measured \\|t\\| | verdict |${extra.map((pass) => ` ${pass.title} \\|t\\| |`).join("")}`
)
console.log(`| --- | --- | ---: | ---: | --- | ---: | ---: | ---: | --- |${" ---: |".repeat(extra.length)}`)
/** A second pass's reading as its table cell: the |t|, and the re-measure's when it crossed. */
const passCell = (readings, r) => {
  const reading = readings.get(readingKey(r.fixture, r.fn))
  if (reading === undefined) {
    return ""
  }
  return reading.again === null
    ? reading.max.toFixed(2)
    : `**${reading.max.toFixed(2)}**, again ${reading.again.toFixed(2)}`
}
for (const r of rows) {
  let verdict = "ok"
  if (r.control) {
    verdict = r.max > THRESHOLD ? "control: differs, as it must" : "**control did not differ**"
  } else if (r.again !== null) {
    verdict = r.again > THRESHOLD ? "**differs**, and again on a fresh seed" : "crossed once, did not repeat"
  }
  console.log(
    `| ${r.fixture} | ${r.fn} | ${r.batch} | ${r.max.toFixed(2)} | ${r.test} | ${r.used} | ${r.raw} | ${r.again === null ? "" : r.again.toFixed(2)} | ${verdict} |${extra.map((pass) => ` ${passCell(pass.readings, r)} |`).join("")}`
  )
}
const checked = rows.filter((r) => !r.control)
const once = checked.filter((r) => r.again !== null)
const over = once.filter((r) => r.again > THRESHOLD)
const quiet = rows.filter((r) => r.control && r.max <= THRESHOLD)
const crossedOnce =
  once.length === over.length
    ? ""
    : `; crossed once and not again: ${once
        .filter((r) => r.again <= THRESHOLD)
        .map((r) => r.fn)
        .join(", ")}`
console.log("")
if (nullRun) {
  // The A/A run measures the tests' false positives, so it has no control to require and no finding to fail on.
  console.log(
    `ct-timing: the A/A run: ${once.length} of ${checked.length} functions above |t| = ${THRESHOLD}, ${over.length} of them again on a fresh seed`
  )
  process.exit(0)
}
const crossed = (readings) => readings.filter((r) => r.max > THRESHOLD)
/** How many of a second pass's functions crossed, which, and how many crossed again. */
const crossings = (readings) => {
  const first = crossed(readings)
  const names = first.length === 0 ? "" : ` (${first.map((r) => r.fn).join(", ")})`
  const twice = first.filter((r) => r.again > THRESHOLD)
  return `${first.length} of ${readings.length} functions above |t| = ${THRESHOLD}${names}, ${twice.length} of them again on a fresh seed`
}
// Printed before the controls are judged, so a run that fails on them still says what its null read.
const aaOver = crossed([...aa.values()])
if (aa.size > 0) {
  console.log(`ct-timing: the same-runner A/A pass: ${crossings([...aa.values()])}`)
}
if (ditOn.size > 0) {
  const readings = [...ditOn.values()]
  // The on readings are worth something only if a leak still shows with DIT on.
  const blind = readings.filter((r) => r.control && r.max <= THRESHOLD).map((r) => r.fn)
  console.log(
    `ct-timing: with DIT on: ${crossings(readings.filter((r) => !r.control))}; ${blind.length === 0 ? "the control differed" : `the control ${blind.join(", ")} did not differ, so this pass shows nothing`}`
  )
}
if (!rows.some((r) => r.control && !r.domainControl)) {
  fail("no `expect=branch` function was timed, so nothing shows this run could see a leak")
}
if (quiet.length > 0) {
  fail(
    `the control ${quiet.map((r) => r.fn).join(", ")} did not differ (|t| <= ${THRESHOLD}): a run that cannot see a leak written to be seen proves nothing about the others`
  )
}
// A function the timing pass flagged that this machine's null also crossed: said, and never read as a pass.
const alsoNull = once.filter((r) => aaOver.some((n) => n.fixture === r.fixture && n.fn === r.fn))
const alsoNullNote =
  alsoNull.length === 0
    ? ""
    : `; the same-runner A/A pass crossed on ${alsoNull.map((r) => r.fn).join(", ")} too, so this machine's noise reaches the same function: re-run before reading it as a leak`
console.log(
  over.length === 0
    ? `ct-timing: ${checked.length} functions, none above |t| = ${THRESHOLD} twice${crossedOnce}; the control differed${alsoNullNote}`
    : `ct-timing: ${over.length} of ${checked.length} functions above |t| = ${THRESHOLD} on two seeds: ${over.map((r) => r.fn).join(", ")}${crossedOnce}${alsoNullNote}`
)
// The A/A and DIT passes report and never decide: the exit code is the timing pass's alone.
process.exit(over.length === 0 ? 0 : 1)
