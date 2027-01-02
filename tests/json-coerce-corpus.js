#!/usr/bin/env node
/**
 * The strict-bodies differential for `jsonDecodeCoerce` (WP61, coerce
 * conversions): every body a strict `tests/link` JSON case accepts decodes
 * to the same value through a coerce twin of its class, with reason OK and
 * no repair.
 *
 *   node tests/json-coerce-corpus.js <nish> [case...]
 *   node tests/json-coerce-corpus.js <nish> --drop <site> json_zero_cost
 *   node tests/json-coerce-corpus.js <nish> --corrupt json_zero_cost
 *
 * Each case is compiled twice from a scratch copy. In the strict copy every
 * `jsonDecode(d, out)` call becomes a shim that runs the same strict decode
 * and, when it answers OK, prints the call's site, the body's bytes (from the
 * decoder's offset before the call to its offset after), the object encoded
 * before the call and the object encoded after it. In the coerce copy every
 * class gets `coerce: true` in its header and the same sites run
 * `jsonDecodeCoerce` on the same decoder instead, printing the same four
 * fields with the decoder's `reason` and `repairCount`. A strict line passes
 * when a coerce line has its site, body and starting value, and that line
 * holds the same decoded value, reason 0 and no repair. `parallelFrom`
 * becomes a serial loop in both copies, because a parallel body may not
 * print; the bodies and their order of decoding are the same.
 *
 * A few classes cannot be coerce twins as they stand, because the coerce
 * header refuses their shape (a union that is not `| null`, `unwrap` with
 * another option, a class `jsonDecodeUnion` reads). They stay strict, the
 * sites that decode them stay `jsonDecode` in the coerce copy, and the bodies
 * those sites accept are listed as kept, with the reason, never counted as
 * matched. A JSON case that decodes and is in no list below fails the run,
 * so a new strict case is either covered or named here.
 *
 * `--drop <site>` decodes one site under coerce without printing what it
 * decoded, and `--corrupt` makes every coerce line print the starting value as
 * the decoded one; `tests/run.js` runs both and expects the run to fail, so
 * a harness that stopped comparing would be caught.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")

/**
 * Per case: `keep` names each class left strict and why; `strictSites` names
 * each `file:line` left as `jsonDecode` in the coerce copy and why; `edits`
 * are `[file, from, to]` replacements that make the coerce copy a valid twin
 * (an initializer a coerce field needs, an option the coerce header refuses).
 * A case with no captures (one whose strict sites only refuse) still runs.
 */
const VARIANT = "a variant `jsonDecodeUnion` reads, which does not coerce in this version"
const HOLDS_UNION =
  "holds a union that is not `| null` (or one in an array or map), which a coerce class refuses"
const CASES = new Map([
  ["json_check_no_panic", {}],
  [
    "json_check_state",
    {
      // The header the marker reads is one line; this class spreads its own.
      edits: [["shapes.ts", "json = {\n    coerce: true,", "json = { coerce: true,"]],
    },
  ],
  [
    "json_check_threads",
    {
      skip: "it decodes on threads a C source starts, where the capture's lines would interleave; `json_check_state` decodes the same kinds of rows on one",
    },
  ],
  ["json_coerce", {}],
  [
    "json_coerce_differential",
    {
      skip: "its own S/C twins already decode every body it writes under both, the generated corpus this differential keeps",
    },
  ],
  ["json_constraint_number_no_panic", {}],
  ["json_constraints", {}],
  [
    "json_enum_string",
    {
      keep: new Map([
        ["Account", HOLDS_UNION],
        ["Circle", VARIANT],
        ["Square", VARIANT],
        ["Blob", VARIANT],
      ]),
      strictSites: new Map([["shapes.ts:67", "decodes Account"]]),
    },
  ],
  [
    "json_kind_union",
    {
      keep: new Map([
        ["Schema", HOLDS_UNION],
        ["TypeOne", "`unwrap` with `kind`, which a coerce header refuses"],
        ["TypeMany", "`unwrap` with `kind`, which a coerce header refuses"],
        ["ExtraAllow", "`unwrap` with `kind`, which a coerce header refuses"],
        ["ExtraShape", "`unwrap` with `kind`, which a coerce header refuses"],
      ]),
      strictSites: new Map([
        ["main.ts:86", "decodes Schema"],
        ["main.ts:133", "decodes Schema"],
      ]),
    },
  ],
  ["json_merge_patch", {}],
  [
    "json_optional_default",
    {
      // A body the strict class accepts has no unknown key under "error", and
      // coerce skips one as "ignore" does, so the twin drops the option.
      edits: [
        ["main.ts", 'unknown: "error", ', ""],
        ["main.ts", 'unknown: "ignore", ', ""],
      ],
    },
  ],
  ["json_presence", {}],
  ["json_ref", {}],
  [
    "json_rest",
    {
      keep: new Map([
        ["PathParam", VARIANT],
        ["QueryParam", VARIANT],
      ]),
    },
  ],
  [
    "json_table",
    {
      skip: "most of its classes hold a union or are also decoded with `jsonDecodeTable`, which refuses a coerce class, and its `coerce` twins of them are compared with `jsonDecodeCoerce` by the program itself",
    },
  ],
  [
    "json_tagged_union",
    {
      keep: new Map([
        ["Num", VARIANT],
        ["Neg", HOLDS_UNION],
        ["Add", HOLDS_UNION],
        ["Env", HOLDS_UNION],
        ["Scope", HOLDS_UNION],
        ["Left", VARIANT],
        ["Right", VARIANT],
        ["Open", VARIANT],
        ["Close", VARIANT],
      ]),
      strictSites: new Map([
        ["main.ts:91", "decodes Num"],
        ["main.ts:196", "decodes Env"],
        ["main.ts:213", "decodes Scope"],
        ["main.ts:218", "decodes Scope"],
      ]),
    },
  ],
  ["json_zero_cost", {}],
  ["par_json_decode", {}],
  ["par_json_lines", {}],
  [
    "std_json_typed",
    {
      // The constructors already set these; a coerce field states its default.
      edits: [
        [
          "models.ts",
          "  level: Level;\n  sign: Sign;",
          "  level: Level = Level.Low;\n  sign: Sign = Sign.Zero;",
        ],
        ["tag.ts", "  level: Level;", "  level: Level = Level.Low;"],
      ],
    },
  ],
])

const HELPERS = `const HEX: string = "0123456789abcdef";
const hexOf = (src: u8[], from: i32, to: i32): string => {
  let hex = "";
  for (let i = from; i < to; i++) {
    const b = toI32(src[i]);
    hex = hex + HEX.slice(b >> 4, (b >> 4) + 1) + HEX.slice(b & 15, (b & 15) + 1);
  }
  return hex;
};
const encOf = <T>(out: T): string => {
  const w = new JsonWriter(new Array<u8>(1024), 0);
  jsonEncode(w, out);
  return w.text();
};
export const __serialFrom = <T>(n: i32, f: (i: i32) => T): T[] => {
  const xs: T[] = [];
  for (let i = 0; i < n; i++) {
    xs.push(f(i));
  }
  return xs;
};
export const __capKeep = <T>(site: string, d: JsonDecoder, out: T): i32 => {
  const from = d.tok.tokEnd;
  const r = jsonDecode(d, out);
  if (r === 0) {
    console.log(\`@@KEEP\\t\${site}\\t\${hexOf(d.tok.src, from, d.tok.tokEnd)}\`);
  }
  return r;
};
`

const STRICT_SHIM = `import { JsonWriter } from "nish/json";
import { JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed";
${HELPERS}
export const __capDecode = <T>(site: string, d: JsonDecoder, out: T): i32 => {
  const from = d.tok.tokEnd;
  const pre = encOf(out);
  const r = jsonDecode(d, out);
  if (r === 0) {
    console.log(\`@@CAP\\t\${site}\\t\${hexOf(d.tok.src, from, d.tok.tokEnd)}\\t\${pre}\\t\${encOf(out)}\`);
  }
  return r;
};
`

const coerceShim = (corrupt, drop) => `import { JsonWriter } from "nish/json";
import { JsonLimits } from "nish/json-tokenizer";
import { JsonCoerceDecoder, JsonDecoder, jsonDecode, jsonDecodeCoerce, jsonEncode } from "nish/json-typed";
${HELPERS}
export const __capDecode = <T>(site: string, d: JsonDecoder, out: T): i32 => {
  const from = d.tok.tokEnd;
  const pre = encOf(out);
  const c = new JsonCoerceDecoder([], 0, 0, new JsonLimits());
  c.d = d;
  jsonDecodeCoerce(c, out);
  const post = ${corrupt ? "pre" : "encOf(out)"};
  if (site !== ${JSON.stringify(drop ?? "")}) {
    console.log(\`@@COE\\t\${site}\\t\${hexOf(d.tok.src, from, d.tok.tokEnd)}\\t\${pre}\\t\${post}\\t\${c.reason}\\t\${c.repairCount}\`);
  }
  return d.failed;
};
`

const CLASS_LINE = /^(export )?class \w+[^{]*\{\s*$/
const HEADER = /static (readonly )?json\s*=\s*\{/

/** Adds `coerce: true` to every class of `text` but the kept ones. */
const markCoerce = (text, keep) => {
  const ls = text.split("\n")
  for (let i = ls.length - 1; i >= 0; i--) {
    if (!CLASS_LINE.test(ls[i])) {
      continue
    }
    const name = /class (\w+)/.exec(ls[i])[1]
    if (keep.has(name)) {
      continue
    }
    let j = i + 1
    let header = -1
    while (j < ls.length && !/^\}/.test(ls[j])) {
      if (HEADER.test(ls[j])) {
        header = j
      }
      j++
    }
    if (header < 0) {
      ls.splice(i + 1, 0, "  static readonly json = { coerce: true }")
    } else if (!/coerce\s*:/.test(ls[header])) {
      ls[header] = ls[header].replace(HEADER, (m) => `${m} coerce: true,`)
    }
  }
  return ls.join("\n")
}

/** `JSON_DECODE_RANGE`, the reason a coerce repair of an out-of-range number gives. */
const RANGE = "-21"

/**
 * The one documented difference (docs/wp61-json-typed-checks.md §5.3): a
 * number past f64's range is an infinity to strict, which encodes it as
 * `null`, and a `RANGE` repair to coerce, which keeps the field's default.
 * A coerce line passes as that case only when its reason is `RANGE`, its
 * repairs are no more than the body's infinite numbers, and its value is the
 * strict one with nothing changed but some `null`s.
 */
const infiniteOnly = (hex, post, g) => {
  if (g.reason !== RANGE || g.repairs === "0") {
    return false
  }
  const body = Buffer.from(hex, "hex").toString("utf8")
  const nums = body.match(/-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g) ?? []
  const infinite = nums.filter((n) => !Number.isFinite(Number(n))).length
  if (Number(g.repairs) > infinite) {
    return false
  }
  const parts = post.split("null").map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  return new RegExp(`^${parts.join("(?:null|-?[0-9][0-9.eE+-]*)")}$`).test(g.post)
}

/** Writes one copy of case `name` into `dir`; answers the number of sites. */
const writeCopy = (name, dir, mode, cfg, opts) => {
  const src = path.join(root, "tests", "link", name)
  for (const f of fs.readdirSync(src)) {
    if (fs.statSync(path.join(src, f)).isFile()) {
      fs.copyFileSync(path.join(src, f), path.join(dir, f))
    }
  }
  fs.writeFileSync(
    path.join(dir, "__capture.ts"),
    mode === "strict" ? STRICT_SHIM : coerceShim(opts.corrupt, opts.drop)
  )
  const strictSites = cfg.strictSites ?? new Map()
  let sites = 0
  for (const f of fs.readdirSync(dir).filter((entry) => entry.endsWith(".ts") && entry !== "__capture.ts")) {
    const file = path.join(dir, f)
    const lines = fs.readFileSync(file, "utf8").split("\n")
    let n = 0
    let out = lines.map((l, i) => {
      const site = `${f}:${i + 1}`
      const shim = mode === "coerce" && strictSites.has(site) ? "__capKeep" : "__capDecode"
      return l
        .replace(/\bjsonDecode\(/g, () => {
          n++
          sites++
          return `${shim}("${site}", `
        })
        .replace(/\bparallelFrom\(/g, () => {
          n++
          return "__serialFrom("
        })
    })
    if (mode === "coerce") {
      let text = out.join("\n")
      for (const [ef, from, to] of cfg.edits ?? []) {
        if (ef !== f) {
          continue
        }
        if (!text.includes(from)) {
          throw new Error(`${name}: edit ${JSON.stringify(from)} not found in ${f}`)
        }
        text = text.split(from).join(to)
      }
      out = markCoerce(text, cfg.keep ?? new Map()).split("\n")
    }
    if (n > 0) {
      const first = out.findIndex((l) => l.startsWith("import "))
      out.splice(
        Math.max(first, 0),
        0,
        `import { __capDecode, __capKeep, __serialFrom } from "./__capture.ts";`
      )
    }
    fs.writeFileSync(file, out.join("\n"))
  }
  return sites
}

const runCopy = (nish, name, dir) => {
  const argsFile = path.join(root, "tests", "link", name, "args")
  const args = fs.existsSync(argsFile)
    ? fs
        .readFileSync(argsFile, "utf8")
        .trim()
        .split(/\s+/)
        // The capture shim has panic sites, so a case that denies them is
        // compared without its flag; the link suite compiles it with it.
        .filter((a) => a && a !== "--allow-panics" && a !== "--deny-panics")
    : []
  const r = spawnSync(nish, ["run", "--allow-panics", ...args, path.join(dir, "main.ts")], {
    cwd: dir,
    encoding: "utf8",
    timeout: 600_000,
    maxBuffer: 1 << 29,
  })
  return r
}

/** The strict JSON cases under `tests/link` that decode, by name. */
const discover = () =>
  fs
    .readdirSync(path.join(root, "tests", "link"))
    .filter((n) => /^(json_|std_json|par_json)/.test(n))
    .filter((n) => fs.existsSync(path.join(root, "tests", "link", n, "expected.code")))
    .filter((n) =>
      fs
        .readdirSync(path.join(root, "tests", "link", n))
        .some(
          (f) =>
            f.endsWith(".ts") &&
            /\bjsonDecode\(/.test(fs.readFileSync(path.join(root, "tests", "link", n, f), "utf8"))
        )
    )
    .sort()

const main = () => {
  const argv = process.argv.slice(2)
  const nish = path.resolve(argv.shift() ?? "build/nish")
  const opts = { drop: null, corrupt: false }
  const names = []
  while (argv.length > 0) {
    const a = argv.shift()
    if (a === "--drop") {
      opts.drop = argv.shift()
    } else if (a === "--corrupt") {
      opts.corrupt = true
    } else {
      names.push(a)
    }
  }
  let failed = 0
  const found = discover()
  for (const n of found) {
    if (!CASES.has(n)) {
      console.log(`not ok ${n}: a strict JSON case this differential does not list`)
      failed++
    }
  }
  for (const n of [...CASES.keys()]) {
    if (!found.includes(n)) {
      console.log(`not ok ${n}: listed, but not a strict JSON case that decodes`)
      failed++
    }
  }
  const todo = names.length > 0 ? names : [...CASES.keys()]
  let matched = 0
  let keptTotal = 0
  let infiniteTotal = 0
  for (const name of todo) {
    const cfg = CASES.get(name)
    if (!cfg) {
      console.log(`not ok ${name}: not a listed case`)
      failed++
      continue
    }
    if (cfg.skip) {
      console.log(`ok ${name}: skipped, ${cfg.skip}`)
      continue
    }
    const base = fs.mkdtempSync(path.join(os.tmpdir(), `nish-coerce-${name}-`))
    try {
      const sd = path.join(base, "strict")
      const cd = path.join(base, "coerce")
      fs.mkdirSync(sd)
      fs.mkdirSync(cd)
      writeCopy(name, sd, "strict", cfg, opts)
      writeCopy(name, cd, "coerce", cfg, opts)
      const sr = runCopy(nish, name, sd)
      const cr = runCopy(nish, name, cd)
      const tagged = (r, tag) => new Set((r.stdout ?? "").split("\n").filter((l) => l.startsWith(tag)))
      const caps = tagged(sr, "@@CAP\t")
      const coes = tagged(cr, "@@COE\t")
      const keeps = tagged(cr, "@@KEEP\t")
      // A copy that did not build prints nothing to stdout; one that
      // panicked or failed a check after printing still says what it
      // decoded, so only a run with no output, or a timeout, is an error.
      const broke = (r) => r.error || (r.status !== 0 && (r.stdout ?? "").trim() === "")
      if (broke(sr) || broke(cr)) {
        const r = broke(sr) ? sr : cr
        console.log(
          `not ok ${name}: the ${r === sr ? "strict" : "coerce"} copy did not run (status ${r.status})`
        )
        console.log(
          (r.error?.message ?? r.stderr ?? "")
            .split("\n")
            .slice(0, 20)
            .map((l) => `#   ${l}`)
            .join("\n")
        )
        failed++
        continue
      }
      const byKey = new Map()
      for (const l of coes) {
        const [, site, hex, pre, post, reason, repairs] = l.split("\t")
        const k = `${site}\t${hex}\t${pre}`
        if (!byKey.has(k)) {
          byKey.set(k, [])
        }
        byKey.get(k).push({ post, reason, repairs })
      }
      const keptBodies = new Set([...keeps].map((l) => l.split("\t").slice(1, 3).join("\t")))
      const strictSites = cfg.strictSites ?? new Map()
      const bad = []
      let ok = 0
      let kept = 0
      let infinite = 0
      for (const l of caps) {
        const [, site, hex, pre, post] = l.split("\t")
        if (strictSites.has(site) && keptBodies.has(`${site}\t${hex}`)) {
          kept++
          continue
        }
        const got = byKey.get(`${site}\t${hex}\t${pre}`) ?? []
        if (got.length === 0) {
          bad.push(`${site}: no coerce decode of body ${hex.slice(0, 60)} from ${pre.slice(0, 60)}`)
          continue
        }
        const hit = got.find((g) => g.post === post && g.reason === "0" && g.repairs === "0")
        if (hit) {
          ok++
        } else if (got.some((g) => infiniteOnly(hex, post, g))) {
          infinite++
        } else {
          const g = got[0]
          bad.push(
            `${site}: body ${hex.slice(0, 60)} strict ${post.slice(0, 80)} coerce ${g.post.slice(0, 80)} reason ${g.reason} repairs ${g.repairs}`
          )
        }
      }
      matched += ok
      infiniteTotal += infinite
      keptTotal += kept
      if (bad.length > 0) {
        console.log(`not ok ${name}: ${bad.length} of ${caps.size} strict bodies differ under coerce`)
        for (const b of bad.slice(0, 10)) {
          console.log(`#   ${b}`)
        }
        failed++
      } else {
        const why = [...(cfg.keep ?? new Map()).keys()]
        console.log(
          `ok ${name}: ${ok} strict bodies decode identically under coerce${infinite > 0 ? `, ${infinite} with an infinite f64 defaulted` : ""}${kept > 0 ? `, ${kept} kept strict (${why.join(", ")})` : ""}`
        )
      }
    } finally {
      fs.rmSync(base, { recursive: true, force: true })
    }
  }
  console.log(
    `${failed === 0 ? "ok" : "not ok"}: ${matched} bodies matched, ${infiniteTotal} with an infinite f64 defaulted, ${keptTotal} kept strict, ${failed} failing`
  )
  process.exit(failed === 0 ? 0 : 1)
}

main()
