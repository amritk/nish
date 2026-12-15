// The Node half of tests/link/std_gzip_into: `judge` reads the program's
// `--emit` lines (`<name> <input hex> <member hex>`) and gunzips each member
// with Node's zlib and, when python3 is on the path, with Python's gzip module,
// against the input the line carries; it checks that a repeat exactly 32,768
// bytes back is matched (its member is shorter than the one at 32,769) and that
// every case the program is meant to print is there; it decodes the fixed
// Huffman symbols of `m258` and `a64k` to see a 258-byte match written in each.
// tests/run.js calls it.
import { spawnSync } from "node:child_process"
import zlib from "node:zlib"

/** The names the program prints: the fixed cases, then `prop0` to `prop299`. */
export const CASES = [
  "empty", "one", "three", "a64k", "noise64k", "m258", "m259", "d32768", "d32769", "feed",
  ...Array.from({ length: 300 }, (_, k) => `prop${k}`),
]

/**
 * Python's verdict on each `<input hex> <member hex>` line, in order, as
 * `{ absent: true }` when python3 is not on the path, else `{ verdicts }`, or
 * `{ failed }` when it ran and crashed, timed out or answered too few lines.
 */
const pythonVerdicts = (pairs) => {
  const script =
    "import gzip,sys\n" +
    "for line in sys.stdin:\n" +
    "  i,_,m=line.rstrip('\\n').partition(' ')\n" +
    "  try: print('ok' if gzip.decompress(bytes.fromhex(m))==bytes.fromhex(i) else 'differs')\n" +
    "  except Exception as e: print('error '+str(e).replace('\\n',' '))\n"
  const run = spawnSync("python3", ["-I", "-c", script], {
    input: pairs.map(([i, m]) => `${i} ${m}\n`).join(""),
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    timeout: 120_000,
  })
  if (run.error?.code === "ENOENT") {
    return { absent: true }
  }
  if (run.error !== undefined || run.status !== 0) {
    return { failed: `python3 ${run.error?.message ?? `exited ${run.status ?? run.signal}`}: ${String(run.stderr ?? "").slice(0, 300)}` }
  }
  const verdicts = run.stdout.split("\n").slice(0, pairs.length)
  if (verdicts.length < pairs.length || verdicts.at(-1) === "") {
    return { failed: `python3 answered ${verdicts.filter((v) => v !== "").length} of ${pairs.length} lines` }
  }
  return { verdicts }
}

const LENGTH_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258]
const LENGTH_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0]
const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13]

/** The longest match length in a member of fixed-Huffman blocks (a 10-byte header, no flags); throws on any other block. */
const longestMatch = (member) => {
  let pos = 80
  const bit = () => {
    const b = (member[pos >> 3] >> (pos & 7)) & 1
    pos += 1
    return b
  }
  const bits = (n) => {
    let v = 0
    for (let k = 0; k < n; k++) v |= bit() << k
    return v
  }
  const code = (n, c = 0) => {
    for (let k = 0; k < n; k++) c = (c << 1) | bit()
    return c
  }
  let longest = 0
  for (let last = 0; last === 0; ) {
    last = bit()
    if (bits(2) !== 1) throw new Error("a block is not fixed Huffman")
    for (;;) {
      let sym = code(7)
      if (sym <= 23) sym += 256
      else {
        sym = code(1, sym)
        if (sym >= 48 && sym <= 191) sym -= 48
        else if (sym >= 192 && sym <= 199) sym += 280 - 192
        else sym = code(1, sym) - 400 + 144
      }
      if (sym === 256) break
      if (sym > 256) {
        const length = LENGTH_BASE[sym - 257] + bits(LENGTH_EXTRA[sym - 257])
        bits(DIST_EXTRA[code(5)])
        longest = Math.max(longest, length)
      }
    }
  }
  return longest
}

/** The problems with one `--emit` run: empty when every member gunzips to its input under both. */
export const judge = (stdout) => {
  const problems = []
  const sizes = new Map()
  const members = new Map()
  const pairs = []
  for (const line of stdout.split("\n").filter((l) => l.length > 0)) {
    const [name, inputHex = "", memberHex = ""] = line.split(" ")
    sizes.set(name, memberHex.length >> 1)
    members.set(name, Buffer.from(memberHex, "hex"))
    pairs.push([inputHex, memberHex])
    try {
      if (!zlib.gunzipSync(Buffer.from(memberHex, "hex")).equals(Buffer.from(inputHex, "hex"))) {
        problems.push(`${name}: Node gunzips it to other bytes`)
      }
    } catch (e) {
      problems.push(`${name}: Node refuses it: ${e.message}`)
    }
  }
  const missing = CASES.filter((name) => !sizes.has(name))
  if (missing.length > 0) {
    problems.push(`missing: ${missing.slice(0, 8).join(", ")} (${missing.length})`)
  }
  if (!(sizes.get("d32768") + 200 < sizes.get("d32769"))) {
    problems.push(`a repeat 32,768 back is not matched: ${sizes.get("d32768")} bytes against ${sizes.get("d32769")}`)
  }
  for (const name of ["m258", "a64k"]) {
    if (members.has(name)) {
      try {
        const longest = longestMatch(members.get(name))
        if (longest !== 258) problems.push(`${name}: its longest match is ${longest} bytes, not 258`)
      } catch (e) {
        problems.push(`${name}: its symbols do not decode: ${e.message}`)
      }
    }
  }
  const python = pythonVerdicts(pairs)
  if (python.failed !== undefined) {
    problems.push(python.failed)
  }
  python.verdicts?.forEach((verdict, k) => {
    if (verdict !== "ok") problems.push(`line ${k + 1}: Python: ${verdict}`)
  })
  return { lines: pairs.length, pythonAbsent: python.absent === true, problems }
}
