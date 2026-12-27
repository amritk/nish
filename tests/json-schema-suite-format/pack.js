// Packs JSON-Schema-Test-Suite's draft 2020-12 `optional/format` cases into
// `cases.txt`, one case per line, so the std_json_format link test reads them
// with a line splitter instead of a JSON parser of its own. A line is
// `<key> <valid> <kind> <data> <description>`; the format is specified in
// tests/json-schema-suite-format/README.md.
//
//   node tests/json-schema-suite-format/pack.js            fetch the pinned files (or take the cached ones), rewrite cases.txt
//   node tests/json-schema-suite-format/pack.js --check    verify cases.txt; nothing is fetched or written
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

// The commit tests/json-schema-suite packs, so that one revision answers for the
// keyword cases and the format cases both.
//
// GitHub's archive hosts are not reachable from every build machine and the
// suite has no current npm release, so each file is fetched from its raw URL at
// the commit and pinned by its own sha256.
const COMMIT = "89e83a74014617ffbe79a56d83d14d054cd11417"
const BASE_URL = `https://raw.githubusercontent.com/json-schema-org/JSON-Schema-Test-Suite/${COMMIT}/tests/draft2020-12/optional/format/`
const FILES = {
  "date-time": "8373dc33291aa26f3539f4c9df298f2ec3ee9827f3b18f2e58417e894cdb08f6",
  date: "db4a534a3deb8c760eb589c70141573b710f7d7511d68212a636b4c2663c9da2",
  duration: "254422a74b8733228892f1b2c5f15bb23ead539345d9e47cf09d82661a702e4e",
  email: "2d0d8295bd24a445434d016aa8edde7650c0432a83c9106fcf3fbf232b45c79a",
  hostname: "7f9642bc5a9e063c552987bc4adff7387eedcb32e4fc3e500b4932faa38a7ac7",
  "idn-email": "800790e2d8122c05d2fbb5ebcd2d84c80979ceefb03c0f8dc7e307c35a975672",
  "idn-hostname": "75c21f48aaf6798e3fd73afba365c8964aa10c5f6c1251acab80280579bbc1a0",
  ipv4: "bb519c507d351de09bbb8284a8ab06da4e115b5c2115f2f2525d516be34169c5",
  ipv6: "39c66aa91e6d764f0a5e94a9b36c4e1a2db11f388c5ff32d5439bafe32072533",
  "iri-reference": "c9807eba7de6833ce3c3b21d434926cadba5d1b1ed51607df68d300ea3c54680",
  iri: "2936dfa842668eef76a0077d8cc10b17df692a662f83af9880ef7011f1fdc5f7",
  "json-pointer": "0388151d9484b9dd10b734431a8dd742b52c2495b3ba9377c941d03faf099bc1",
  regex: "9afae3c2fa67bc1fad234dad211cb4172bd7aa10a9b527536822907c2dfe38bd",
  "relative-json-pointer": "8bbe1d6bd8a355435fdfafccf143ca338b2530fa486315ce696f109d8e1fb869",
  time: "053320b46f1dd2ff52faecbf04e3222daf81ab0cf908336a474edb7024a2c091",
  unknown: "34278f85cf5648d5bb054fa83ee022dd6603e63eefc79bb118d9c72130acc67e",
  "uri-reference": "3a9913d43edd31650d3c4f8cc75b2b701bd6670c514cc759f4586245f72c59cb",
  "uri-template": "9aab180ff02f8648ad080d26d0ce2cced4e379eef2babd8fc2f289c7fb8e3641",
  uri: "661c433e8fd7a1abf794827e0c7c108daa2e0f39ee6b1bcae7f3377c7d2f8bed",
  uuid: "d62b676e83a346a6fe4ad1812a4e8da1e7b99a15c5cfb9e9faa3168c37b9365e",
}
const CASE_COUNT = 884

// The notice the packed file carries, split in two so that this script, which
// copies nothing, does not carry it itself (`third-party-licence` in tests/run.js).
const NOTICE = [
  "Test cases from JSON-Schema-Test-Suite (https://github.com/json-schema-org/JSON-Schema-Test-Suite).",
  "Copyright (c) 2012 Julian Berman. Used under the MIT licence; see tests/json-schema-suite-format/LICENSE-json-schema-test-suite.",
].join(" ")

const here = import.meta.dirname
const casesFile = path.join(here, "cases.txt")
const cacheDir = path.join(here, "..", "..", "build", "json-schema-suite-format")
const names = Object.keys(FILES).sort()

const sha256 = (data) => createHash("sha256").update(data).digest("hex")

/** The whole pin as one hash: each file's name and sha256, in name order. */
const pinSha = sha256(names.map((name) => `${name} ${FILES[name]}\n`).join(""))

/** A field's bytes in the packed spelling: every byte outside `!` to `~`, and every `%`, as `%XX`. */
const encode = (text) => {
  let out = ""
  for (const b of Buffer.from(text, "utf8")) {
    out +=
      b > 0x20 && b < 0x7f && b !== 0x25
        ? String.fromCharCode(b)
        : `%${b.toString(16).toUpperCase().padStart(2, "0")}`
  }
  return out
}

/** Every case of the files as `{ key, valid, kind, data, description }`, in name then file order. */
const readCases = (files) => {
  const cases = []
  for (const name of names) {
    const groups = JSON.parse(files[name].toString("utf8"))
    if (groups.some((group) => group.schema.format !== name)) {
      throw new Error(`${name}.json has a group that is not for the format ${name}`)
    }
    // A file may hold several groups; a case's position runs on across them.
    const tests = groups.flatMap((group) => group.tests)
    tests.forEach((t, i) => {
      const isString = typeof t.data === "string"
      cases.push({
        key: `${name}/${i}`,
        valid: t.valid === true,
        kind: isString ? "s" : "j",
        data: isString ? t.data : JSON.stringify(t.data),
        description: t.description,
      })
    })
  }
  return cases
}

const render = (cases) => {
  const body = cases.map(
    (c) => `${c.key} ${c.valid ? 1 : 0} ${c.kind} ${encode(c.data)} ${encode(c.description)}`
  )
  const bodySha = sha256(`${body.join("\n")}\n`)
  return (
    [
      `# ${NOTICE}`,
      `# Source tests/draft2020-12/optional/format at commit ${COMMIT} (${BASE_URL}), pin sha256 ${pinSha}.`,
      `# Cases ${cases.length}. Body sha256 ${bodySha}.`,
      "# Packed by tests/json-schema-suite-format/pack.js: one case per line, `<key> <valid> <kind> <data> <description>`,",
      "# with every byte outside 0x21 to 0x7e, and every `%`, written as %XX in data and description.",
      ...body,
    ].join("\n") + "\n"
  )
}

const cacheFile = (name) => path.join(cacheDir, `${name}.json`)

const fetchFiles = () => {
  const files = {}
  fs.mkdirSync(cacheDir, { recursive: true })
  for (const name of names) {
    if (fs.existsSync(cacheFile(name))) {
      const cached = fs.readFileSync(cacheFile(name))
      if (sha256(cached) === FILES[name]) {
        files[name] = cached
        continue
      }
    }
    const url = `${BASE_URL}${name}.json`
    const bytes = execFileSync("curl", ["-fsSL", url], { maxBuffer: 1 << 24 })
    if (sha256(bytes) !== FILES[name]) {
      throw new Error(`${url} is not the pinned file (sha256 ${FILES[name]})`)
    }
    fs.writeFileSync(cacheFile(name), bytes)
    files[name] = bytes
  }
  return files
}

/** The problems with cases.txt; empty when it is the file this script writes. */
const problems = () => {
  const text = fs.readFileSync(casesFile, "utf8")
  if (names.every((name) => fs.existsSync(cacheFile(name)))) {
    const files = {}
    for (const name of names) {
      files[name] = fs.readFileSync(cacheFile(name))
      if (sha256(files[name]) !== FILES[name]) {
        return [`the cached ${name}.json is not the pinned one`]
      }
    }
    return text === render(readCases(files)) ? [] : ["cases.txt is not what the cached files pack to"]
  }
  const out = []
  const lines = text.split("\n")
  if (lines.pop() !== "") {
    out.push("cases.txt does not end in a newline")
  }
  const head = lines.slice(0, 5)
  const body = lines.slice(5)
  if (head[0] !== `# ${NOTICE}`) {
    out.push("the notice line is wrong")
  }
  if (!head[1]?.includes(`commit ${COMMIT} (${BASE_URL}), pin sha256 ${pinSha}.`)) {
    out.push("the source pin is wrong")
  }
  const count = /^# Cases (\d+)\. Body sha256 ([0-9a-f]{64})\.$/.exec(head[2] ?? "")
  if (count === null || Number(count[1]) !== CASE_COUNT) {
    out.push(`the case count is not ${CASE_COUNT}`)
  }
  if (body.length !== CASE_COUNT) {
    out.push(`cases.txt holds ${body.length} cases, not ${CASE_COUNT}`)
  }
  if (count !== null && sha256(`${body.join("\n")}\n`) !== count[2]) {
    out.push("the body does not match its sha256")
  }
  const keys = new Set()
  for (const [i, line] of body.entries()) {
    const f = line.split(" ")
    const valid = (v) => /^(?:[!-$&-~]|%[0-9A-F]{2})*$/.test(v)
    if (
      f.length !== 5 ||
      !/^[a-z0-9-]+\/\d+$/.test(f[0]) ||
      !Object.hasOwn(FILES, f[0].split("/")[0]) ||
      !/^[01]$/.test(f[1]) ||
      !/^[sj]$/.test(f[2]) ||
      !valid(f[3]) ||
      !valid(f[4])
    ) {
      out.push(`case ${i + 1} is not a well-formed record`)
    } else if (keys.has(f[0])) {
      out.push(`case ${f[0]} is repeated`)
    }
    keys.add(f[0])
  }
  return out
}

const main = (argv) => {
  if (argv.length === 1 && argv[0] === "--check") {
    const found = problems()
    for (const problem of found) {
      process.stderr.write(`tests/json-schema-suite-format/cases.txt: ${problem}\n`)
    }
    return found.length === 0 ? 0 : 1
  }
  if (argv.length > 0) {
    process.stderr.write("usage: node tests/json-schema-suite-format/pack.js [--check]\n")
    return 2
  }
  const cases = readCases(fetchFiles())
  if (cases.length !== CASE_COUNT) {
    throw new Error(`the files hold ${cases.length} cases, not ${CASE_COUNT}`)
  }
  fs.writeFileSync(casesFile, render(cases))
  return 0
}

process.exitCode = main(process.argv.slice(2))
