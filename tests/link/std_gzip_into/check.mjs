// The Node half of tests/link/std_gzip_into: `judge` reads the program's
// `--emit` lines (`<name> <input hex> <member hex>`) and gunzips each member
// with Node's zlib and, when python3 is on the path, with Python's gzip module,
// against the input the line carries; it checks that a repeat exactly 32,768
// bytes back is matched (its member is shorter than the one at 32,769) and that
// every case the program is meant to print is there. tests/run.js calls it.
import { spawnSync } from "node:child_process"
import zlib from "node:zlib"

/** The names the program prints: the fixed cases, then `prop0` to `prop299`. */
export const CASES = [
  "empty", "one", "three", "a64k", "noise64k", "m258", "m259", "d32768", "d32769", "feed",
  ...Array.from({ length: 300 }, (_, k) => `prop${k}`),
]

/** Python's verdict on each `<input hex> <member hex>` line, in order; null when python3 is not there. */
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
  if (run.error !== undefined || run.status !== 0) {
    return null
  }
  return run.stdout.split("\n").slice(0, pairs.length)
}

/** The problems with one `--emit` run: empty when every member gunzips to its input under both. */
export const judge = (stdout) => {
  const problems = []
  const sizes = new Map()
  const pairs = []
  for (const line of stdout.split("\n").filter((l) => l.length > 0)) {
    const [name, inputHex = "", memberHex = ""] = line.split(" ")
    sizes.set(name, memberHex.length >> 1)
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
  const python = pythonVerdicts(pairs)
  if (python !== null) {
    python.forEach((verdict, k) => {
      if (verdict !== "ok") problems.push(`line ${k + 1}: Python: ${verdict}`)
    })
  }
  return { lines: pairs.length, python: python !== null, problems }
}
