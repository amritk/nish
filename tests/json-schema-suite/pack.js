// Packs the JSON-Schema-Test-Suite. `cases.txt` is draft 2020-12, all but the
// formats tests/json-schema-suite-format packs: its first nineteen files are
// what the keyword helpers and `nish schema` are held to, and
// `std/json-schema.ts` is held to every one. `cases-<draft>.txt` is every file
// of an older draft, formats included, for `std/json-schema.ts` alone. A pack is
// one group per line, each the upstream JSON with the whitespace between its
// tokens dropped and nothing else changed: a number keeps its spelling (`1.0`,
// `1e308`), which JSON.parse would lose. A line is `<file> <group>`; the format
// is specified in tests/json-schema-suite/README.md.
//
// Two packs are the documents those groups refer to, one `<URI> <document>` per
// line: `remotes.txt` is the suite's own `remotes/`, and `metaschemas.txt` the
// drafts' meta-schemas as json-schema.org publishes them.
//
//   node tests/json-schema-suite/pack.js            clone the pinned commit (or take the cached one), download the
//                                                   meta-schemas, rewrite every pack
//   node tests/json-schema-suite/pack.js --check    verify every pack; nothing is fetched or written
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const REPOSITORY = "https://github.com/json-schema-org/JSON-Schema-Test-Suite"
const COMMIT = "89e83a74014617ffbe79a56d83d14d054cd11417"

// Each file of `cases.txt`, as its path under tests/draft2020-12 without `.json`, and its sha256 at COMMIT.
const FILES = [
  ["const", "83a148d2589cbd211e7e64b31763290f8869d763f513de4658e8d25f0fcc025e"],
  ["enum", "1abe7eb883bde4a78c62f08e484e16f32b72ca5c1be725aa54d85cc4546b5031"],
  ["uniqueItems", "ed84ef6ddc827659e257ba64cbe9679f06932b6320bea5c07622bf3d2cc4daa5"],
  ["multipleOf", "ada35b586efe55186d35d8888a4e4954724c313253b59bd47ec03637a44cb4ad"],
  ["minimum", "f6a29cb574b76621da23636a636cf12cb31b01646b89543e6ce1a813376439a3"],
  ["maximum", "dfbc88ef4ede2966250fb2ad44076856d51481ea01ce679cca70efe47606ee90"],
  ["exclusiveMinimum", "0395a2423606d07943d3d355d1c9c4a474cc7cb544d3c8f266ceab801c5f0a6d"],
  ["exclusiveMaximum", "e37fc110c48e2a9de564579ceba3e8ab098a36f904dcc1ef02f8cf7b59dc0473"],
  ["minLength", "999e9731c57a1296e06e8b9b36b0531614ab7a6ac3c20db6fed50badbf3850ab"],
  ["maxLength", "ac43a3991586f2d2d1e7e37cad01bb1a7b1c5d9ad7b558d6029d24b41a04d1a9"],
  ["pattern", "60713a3b01957fad54f00ab30b378463b3e07b35242c945a9325f8d6ae7080fc"],
  ["minItems", "9792cedc446be654836b42d0312eca12051e9e2f24cd5d95dcd3f3fc9adccd0a"],
  ["maxItems", "59fa6236c0766aaac5fb7c9ef82e205c230efa94271485f614218291be7cbc5c"],
  ["minProperties", "00f641408d1dc3ff81743e0c730eb430ff818e3bbe37007a64138bd513ade05a"],
  ["maxProperties", "4f1d14ac74862f134e6769884a7e72d47328daf91e2c6b475ae5f99891e3477d"],
  ["optional/bignum", "52608148c500b3c4eeab2066317939cee5901991c38a234f4cc6179289cd8bf4"],
  ["optional/float-overflow", "bfccb3bf6e4eb6f15a572dccc0e7ad93e6ff24911991355fd9ba2d75deae02e1"],
  ["optional/format/json-pointer", "0388151d9484b9dd10b734431a8dd742b52c2495b3ba9377c941d03faf099bc1"],
  [
    "optional/format/relative-json-pointer",
    "8bbe1d6bd8a355435fdfafccf143ca338b2530fa486315ce696f109d8e1fb869",
  ],
  ["additionalProperties", "b96bd533416386ac6421737b48c5c072870ab5dbea910585e9e8fa6305c7ca91"],
  ["allOf", "81045b06706a28f6aa337b485b41a764098e10ac73bb1d346ba0a4285a63e970"],
  ["anchor", "6f60e0782be6072733701459684cadf3741ddd60d96b14698b4d9a19075e9f1e"],
  ["anyOf", "7a6fe41602496c256334ffa3e6fb457b26ac23b97ca03cb16b724ad21a7d216d"],
  ["boolean_schema", "9c8828d325b88a0c632fca22405d5481548b49fb0f9f5536ee401e4d66aa8582"],
  ["contains", "086782fc8b54ac77a4a2afe8b84f8cc7fc9ca7b22473ebd8db3480f2eb8d0ab6"],
  ["content", "9b08c408d32cf64f1966aa300cc246355799d883ed278a61d720493f61711bab"],
  ["default", "db4a8382727f6c687a0fc7bb24347e010c3fcfabd1207150ce025e1a763f6094"],
  ["defs", "5a352f0b1ad9aa906758fa4d363a77c4c4b29cfc193e8d6f7ab1e184be2a75d5"],
  ["dependentRequired", "0824c393115498ac1a62551c3174a3ccd54ee4ef323d5eb9de0dfe3a185ad666"],
  ["dependentSchemas", "f77df8d5243c0f58e04053a14a30706f5a6d5a9e7eccbfd17f8d6445841f8752"],
  ["dynamicRef", "dd763124c3d1432977b9c276bf682fa746f82a69b1d9bbc1d79fbdb2a3dda5e4"],
  ["format", "3baf934e2aeace523012f92994e3c9f4b6142d68ba9ece0c12becaffa52eaf5f"],
  ["if-then-else", "c7bf0da8432427d9da38b11ccccd84473137893d4a93109e63751118402fef09"],
  ["infinite-loop-detection", "9fffe850049048a0e411133f7e5fec347f97c077bde65b34c67dadf96e046bcc"],
  ["items", "d924a8171f1f1d04ff026a4e3491d1376297145563158543005b7073b69ab913"],
  ["maxContains", "2d7cf7557b87b15a08457badc66905593834bbdda98f325a22d136dfdefe81ed"],
  ["minContains", "2aca05e48dbdf605fe14c775f5470061cf4c8b679e3e6a955a18334ea97d3c23"],
  ["not", "1fd6ef263efd365680c6aaf8f23aa5430d7b9f80b84f46b1208b1ed8353c28b4"],
  ["oneOf", "a8d80a786d07769cb9b8b9a8903ca4f7aa564446ae6b781c7f7f6ffea11ed363"],
  ["patternProperties", "aa73ad1e6eac3cee42bc79628f86d813ec80a88c432f62bfca8add91326dd924"],
  ["prefixItems", "5b2006fb0d99f9df8e25e384d665edc57427e7849ac0f963f541626fd82bb522"],
  ["properties", "58f01566cfe3e1fc4fb851d3b2eab13768d65ba5dbc4e9f9387ceaf4244a0522"],
  ["propertyNames", "54469f831102465060d0db9a9611e827fb7e87df38179d8a28ac45c10576ef83"],
  ["ref", "ae53f3f57c220879729225eb416cecac909f06b5adaf15f799b4f3e7c0612998"],
  ["refRemote", "8fcb97acb2b76308cab9d82eccd7388dd7d6ca59cf68f6d03281bc40adc9c7ee"],
  ["required", "3e3900dd0e546c1cb4aaab6b24ea0e06a8f7f8c05b272dcc87e85332501ed42e"],
  ["type", "4c5cbe6cbcd28af73761091367b20e07d0403847e236c06c31fc27061bd81192"],
  ["unevaluatedItems", "477e7e734ba86a76fc605d34afa6867ab25081b072792c2d853cbe666e42b7da"],
  ["unevaluatedProperties", "dbd5b401b09de49215f33ed7b30f4b9cd4a27e439624ad2a6aeb3a3879cac1dd"],
  ["vocabulary", "7c753d28de2d551fe0329b5a0ac939de921ffe1dfd1c82336e8d4a78d904ce8a"],
  ["optional/anchor", "5489247c9d8e1a6513137cf0f979cf0fc7b391d4e4e65db0c9833afe30f0a1fa"],
  ["optional/cross-draft", "de66c92876b3ba15ca43f2018ba6cd2451d4a5c8867aae5e7e660a31b3dba0cd"],
  ["optional/dependencies-compatibility", "309878857448fb606bb0809c88c8756100a16bc5fbb976ffbb26721468ccd1d2"],
  ["optional/dynamicRef", "eb6e0dfc35dc5d6cc075cbdfd79f96206d827b249017ab4a2c442255985a5384"],
  ["optional/ecmascript-regex", "8ee6227f32327b5debb30a78088636f5eef3968840f685c615d4be636fd90c92"],
  ["optional/format-assertion", "5ddc556bc2e991b36070aa116ee19d347ef778eb1b7f00efc70da0bae90005be"],
  ["optional/id", "4d0a3082a630b5a2dcc605000f0129f481da400019b8346f0b3cf77192f0acc8"],
  ["optional/no-schema", "8ddd0dc73d767875606b19732b63537b6e00ccfe2aa7e18bdc274a8b934a30c5"],
  ["optional/non-bmp-regex", "b01f24ba860f74baad227988571d44edd6461f51dc5319e418802f2f789721f1"],
  ["optional/refOfUnknownKeyword", "deb7915d8926158fbc5b4a6c12383486c31adedbe025620af8b466bcb09b743c"],
  ["optional/unknownKeyword", "dc66418e962824759cbf5eb6c5a655de320ffeecbb77fd42d50b6e95f9bccecb"],
  ["optional/format/ecmascript-regex", "7604353236f9873e84ae854cc0782be39878dff6f1e93c520ef37c86dbbe8841"],
]

// The meta-schema of each draft, as its `$id` names it, and the vocabularies the last two are split into.
const METASCHEMAS = [
  "http://json-schema.org/draft-04/schema",
  "http://json-schema.org/draft-06/schema",
  "http://json-schema.org/draft-07/schema",
  "https://json-schema.org/draft/2019-09/schema",
  "https://json-schema.org/draft/2019-09/meta/core",
  "https://json-schema.org/draft/2019-09/meta/applicator",
  "https://json-schema.org/draft/2019-09/meta/validation",
  "https://json-schema.org/draft/2019-09/meta/meta-data",
  "https://json-schema.org/draft/2019-09/meta/format",
  "https://json-schema.org/draft/2019-09/meta/content",
  "https://json-schema.org/draft/2020-12/schema",
  "https://json-schema.org/draft/2020-12/meta/core",
  "https://json-schema.org/draft/2020-12/meta/applicator",
  "https://json-schema.org/draft/2020-12/meta/unevaluated",
  "https://json-schema.org/draft/2020-12/meta/validation",
  "https://json-schema.org/draft/2020-12/meta/meta-data",
  "https://json-schema.org/draft/2020-12/meta/format-annotation",
  "https://json-schema.org/draft/2020-12/meta/format-assertion",
  "https://json-schema.org/draft/2020-12/meta/content",
]

/**
 * Every pack: the file written, the draft's directory upstream, how many groups it holds, and the
 * sha256 of its record lines. `files` picks and orders the files; without it the pack is every file
 * of the draft in name order, which the sha256 pins. A pack of `documents` holds whole documents
 * by their URI instead, and one with `urls` is downloaded rather than read from the suite.
 */
const PACKS = [
  {
    out: "cases.txt",
    draft: "tests/draft2020-12",
    files: FILES,
    groups: 442,
    body: "74800017e54ce86ba942d0887f07b22d6a619fee872a69655507c08e9d613788",
  },
  {
    out: "cases-draft4.txt",
    draft: "tests/draft4",
    groups: 199,
    body: "06772b70584b5103b52e8d55385e0053d56522bbcbe6cb97e761fd715f2483aa",
  },
  {
    out: "cases-draft6.txt",
    draft: "tests/draft6",
    groups: 277,
    body: "edabd53829bdfe424ca4feeaf34db5062cc5e2ee45e1f4a9cdbf3abb31037fa0",
  },
  {
    out: "cases-draft7.txt",
    draft: "tests/draft7",
    groups: 322,
    body: "1c7cbd151c7df1ee393a8a18ac191f6a27eb7f65068cb51a0bd1ea6a445b6053",
  },
  {
    out: "cases-draft2019-09.txt",
    draft: "tests/draft2019-09",
    groups: 449,
    body: "c185061512a9efea4dcb0a15f82faf165aad147b9c3f5d737e99e4e9e4a8b3bf",
  },
  {
    out: "remotes.txt",
    draft: "remotes",
    documents: true,
    groups: 61,
    body: "506d57bc80dba863ce6bc5b8342cc4b5efa47fdf8b39c9ad2c94ff88b931ef7b",
  },
  {
    out: "metaschemas.txt",
    draft: "the meta-schemas",
    documents: true,
    urls: METASCHEMAS,
    groups: 19,
    body: "82464adcd741adaaf570b1a5c2603cbf9a76c0a419ed804dff62ddfbd9bc5d18",
  },
]

// The notice the packed file carries, split in two so that this script, which
// copies nothing, does not carry it itself (`third-party-licence` in tests/run.js).
const NOTICE = [
  "Test cases from the JSON-Schema-Test-Suite (https://github.com/json-schema-org/JSON-Schema-Test-Suite).",
  "Copyright (c) 2012 Julian Berman. Used under the MIT licence; see tests/json-schema-suite/LICENSE-json-schema-test-suite.",
].join(" ")
const METASCHEMA_NOTICE = [
  "The meta-schemas of JSON Schema (https://github.com/json-schema-org/json-schema-spec).",
  "Copyright (c) 2022 JSON Schema Specification Authors.",
  "Used under the BSD-3-Clause licence; see tests/json-schema-suite/LICENSE-json-schema-spec.",
].join(" ")

// Where the suite has a test server hand out `remotes/` (its README.md, "Additional Assumptions").
const REMOTES_URI = "http://localhost:1234/"
// The drafts under `remotes/` that no pack here is of.
const REMOTES_SKIPPED = ["draft3/", "v1/"]

const here = import.meta.dirname
const cacheDir = path.join(here, "..", "..", "build", "json-schema-suite")

const sha256 = (data) => createHash("sha256").update(data).digest("hex")

/** `text`, a JSON text, with the whitespace between its tokens dropped; strings are kept byte for byte. */
const squeeze = (text) => {
  let out = ""
  let inString = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inString) {
      out += c
      if (c === "\\") {
        out += text[++i]
      } else if (c === '"') {
        inString = false
      }
    } else if (c === '"') {
      inString = true
      out += c
    } else if (c !== " " && c !== "\t" && c !== "\n" && c !== "\r") {
      out += c
    }
  }
  return out
}

/** The elements of `text`, a squeezed JSON array, each as its own text. */
const elements = (text) => {
  if (text[0] !== "[" || text[text.length - 1] !== "]") {
    throw new Error("a suite file is not one JSON array")
  }
  const out = []
  let depth = 0
  let inString = false
  let from = 1
  for (let i = 1; i < text.length - 1; i++) {
    const c = text[i]
    if (inString) {
      if (c === "\\") {
        i += 1
      } else if (c === '"') {
        inString = false
      }
    } else if (c === '"') {
      inString = true
    } else if (c === "[" || c === "{") {
      depth += 1
    } else if (c === "]" || c === "}") {
      depth -= 1
    } else if (c === "," && depth === 0) {
      out.push(text.slice(from, i))
      from = i + 1
    }
  }
  out.push(text.slice(from, text.length - 1))
  return out
}

/** The files `pack` is made of, as `[file, pin]`; the pin is null for a pack that is its whole draft. */
const packFiles = (checkout, pack) => {
  if (pack.files !== undefined) {
    return pack.files
  }
  const names = fs.readdirSync(path.join(checkout, pack.draft), { recursive: true })
  const files = names.filter((name) => name.endsWith(".json")).map((name) => name.slice(0, -".json".length))
  return files.sort().map((file) => [file, null])
}

/** The record lines of the pack that is `remotes/`: every document of a draft packed here, in name order. */
const readRemotes = (checkout, pack) =>
  packFiles(checkout, pack)
    .filter(([file]) => !REMOTES_SKIPPED.some((draft) => file.startsWith(draft)))
    .map(([file]) => {
      const text = fs.readFileSync(path.join(checkout, pack.draft, `${file}.json`), "utf8")
      return `${REMOTES_URI}${file}.json ${squeeze(text)}`
    })

/** The record lines of a pack of `urls`, each downloaded over https. */
const downloadRecords = (pack) =>
  Promise.all(
    pack.urls.map(async (url) => {
      const response = await fetch(url.replace("http:", "https:"))
      if (!response.ok) {
        throw new Error(`${url}: HTTP ${response.status}`)
      }
      return `${url} ${squeeze(await response.text())}`
    })
  )

/** The record lines of `pack`, from `checkout`: every group of its files, in their order. */
const readRecords = (checkout, pack) => {
  if (pack.documents) {
    return readRemotes(checkout, pack)
  }
  const records = []
  for (const [file, pin] of packFiles(checkout, pack)) {
    const bytes = fs.readFileSync(path.join(checkout, pack.draft, `${file}.json`))
    if (pin !== null && sha256(bytes) !== pin) {
      throw new Error(`${pack.draft}/${file}.json is not the pinned file (sha256 ${pin})`)
    }
    for (const group of elements(squeeze(bytes.toString("utf8")))) {
      const record = `${file} ${group}`
      if (!isGroup(record)) {
        throw new Error(`${file}: a group is not { description, schema, tests }`)
      }
      records.push(record)
    }
  }
  return records
}

/** Whether `line` is `<file> <group>` with the members every group has. */
const isGroup = (line) => {
  const space = line.indexOf(" ")
  try {
    const group = JSON.parse(line.slice(space + 1))
    return (
      space > 0 && typeof group.description === "string" && "schema" in group && Array.isArray(group.tests)
    )
  } catch {
    return false
  }
}

/** Whether `line` is `<URI> <document>`, the document a schema: an object or a boolean. */
const isDocument = (line) => {
  const space = line.indexOf(" ")
  try {
    const document = JSON.parse(line.slice(space + 1))
    return space > 0 && document !== null && ["object", "boolean"].includes(typeof document)
  } catch {
    return false
  }
}

const isRecord = (pack, line) => (pack.documents ? isDocument(line) : isGroup(line))

const bodySha = (records) => sha256(`${records.join("\n")}\n`)

/** The five header lines of `pack`. */
const header = (pack) => (pack.documents ? documentsHeader(pack) : groupsHeader(pack))

const documentsHeader = (pack) => [
  `# ${pack.urls ? METASCHEMA_NOTICE : NOTICE}`,
  pack.urls
    ? "# Source https://json-schema.org, each document at the URI its line starts with."
    : `# Source ${REPOSITORY} at ${COMMIT}, ${pack.draft}.`,
  `# Documents ${pack.groups}. Body sha256 ${pack.body}.`,
  "# Packed by tests/json-schema-suite/pack.js: one document per line, `<URI> <document>`, the document",
  "# being upstream's JSON with the whitespace between tokens dropped, every number's spelling kept.",
]

const groupsHeader = (pack) => [
  `# ${NOTICE}`,
  `# Source ${REPOSITORY} at ${COMMIT}, ${pack.draft}.`,
  `# Groups ${pack.groups}. Body sha256 ${pack.body}.`,
  "# Packed by tests/json-schema-suite/pack.js: one test group per line, `<file> <group>`, the group",
  "# being upstream's JSON with the whitespace between tokens dropped, every number's spelling kept.",
]

const render = (pack, records) => `${[...header(pack), ...records].join("\n")}\n`

const fetchCheckout = () => {
  if (!fs.existsSync(path.join(cacheDir, ".git"))) {
    fs.mkdirSync(path.dirname(cacheDir), { recursive: true })
    execFileSync("git", ["clone", "--quiet", REPOSITORY, cacheDir], { stdio: "inherit" })
  }
  execFileSync("git", ["-C", cacheDir, "checkout", "--quiet", COMMIT], { stdio: "inherit" })
  return cacheDir
}

/** Whether the cached clone is checked out at COMMIT, so `--check` can repack it without fetching or checking out. */
const cachedAtCommit = () => {
  if (!fs.existsSync(path.join(cacheDir, ".git"))) {
    return false
  }
  try {
    return execFileSync("git", ["-C", cacheDir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim() === COMMIT
  } catch {
    return false
  }
}

/**
 * The problems with the file of `pack`; empty when it is the file this script
 * writes. The header, count, shape and sha256 are always checked, and a cached
 * clone at COMMIT is repacked and compared byte for byte too.
 */
const problems = (pack, cached) => {
  const text = fs.readFileSync(path.join(here, pack.out), "utf8")
  const out = []
  if (cached && !pack.urls && text !== render(pack, readRecords(cacheDir, pack))) {
    out.push("it is not what the cached checkout packs to")
  }
  const lines = text.split("\n")
  if (lines.pop() !== "") {
    out.push("it does not end in a newline")
  }
  const head = header(pack)
  const records = lines.slice(head.length)
  for (const [i, line] of head.entries()) {
    if (lines[i] !== line) {
      out.push(`header line ${i + 1} is wrong`)
    }
  }
  if (records.length !== pack.groups) {
    out.push(`it holds ${records.length} records, not ${pack.groups}`)
  }
  if (bodySha(records) !== pack.body) {
    out.push("the body does not match its sha256")
  }
  for (const [i, line] of records.entries()) {
    if (!isRecord(pack, line)) {
      out.push(`record ${i + 1} is not a well-formed record`)
    }
  }
  return out
}

const main = async (argv) => {
  if (argv.length === 1 && argv[0] === "--check") {
    const cached = cachedAtCommit()
    let failed = false
    for (const pack of PACKS) {
      for (const problem of problems(pack, cached)) {
        failed = true
        process.stderr.write(`tests/json-schema-suite/${pack.out}: ${problem}\n`)
      }
    }
    return failed ? 1 : 0
  }
  if (argv.length > 0) {
    process.stderr.write("usage: node tests/json-schema-suite/pack.js [--check]\n")
    return 2
  }
  const checkout = fetchCheckout()
  for (const pack of PACKS) {
    const records = pack.urls ? await downloadRecords(pack) : readRecords(checkout, pack)
    const sha = bodySha(records)
    if (records.length !== pack.groups || sha !== pack.body) {
      throw new Error(
        `${pack.draft} packs to ${records.length} records with sha256 ${sha}, which is not its row of PACKS`
      )
    }
    fs.writeFileSync(path.join(here, pack.out), render(pack, records))
  }
  return 0
}

process.exitCode = await main(process.argv.slice(2))
