/**
 * The corpus `nish/json-schema` is compared with ajv over, and ajv's answers:
 * the published OpenAPI and AsyncAPI meta-schemas, documents of both projects,
 * and cases that each change one place of a document.
 *
 *     node tests/json-schema-ajv/pack.js <modules>   # fetch, pack, ask ajv, write
 *     node tests/json-schema-ajv/pack.js --check     # verify the files; runs no ajv
 *
 * ajv is no dependency of this repository. `<modules>` is a directory outside
 * it whose `node_modules` holds the packages of MODULES at those versions
 * (README.md has the command). The `ajvAnswers` section of the suite runs `--check` alone:
 * `cases.txt` names the sha256 of every corpus file it was made from, so a
 * corpus file that changes fails until this script has run again.
 */
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

/** The packages that answer, each with the one version the committed answers are of. */
const MODULES = [
  ["ajv", "8.21.0"],
  ["ajv-draft-04", "1.0.0"],
  ["ajv-formats", "2.1.1"],
  ["yaml", "2.9.1"],
]

// Where ajv's options come from: packages/functions/src/schema/ajv.ts of this commit.
const SPECTRAL = "https://github.com/stoplightio/spectral at 16aae2b6f444"

const OPENAPI = {
  name: "openapi",
  url: "https://github.com/OAI/OpenAPI-Specification",
  commit: "69d8b7953c3259e243cf746388a0951b89649763",
}
const ASYNCAPI_SCHEMAS = {
  name: "asyncapi-schemas",
  url: "https://github.com/asyncapi/spec-json-schemas",
  commit: "e609fc2341007395d75df5756fc6fccf662c2087",
}
const ASYNCAPI_2_0 = {
  name: "asyncapi-2.0.0",
  url: "https://github.com/asyncapi/spec",
  commit: "b21cf1d854994a8488c6575ae0dda461b51eb1d4",
}
const ASYNCAPI_2_6 = {
  name: "asyncapi-2.6.0",
  url: "https://github.com/asyncapi/spec",
  commit: "1824379ba6252bfb52550337a86ca9b10a33b3aa",
}
const ASYNCAPI_3_0 = {
  name: "asyncapi-3.0.0",
  url: "https://github.com/asyncapi/spec",
  commit: "d78dcea70c9b094a3df72f9a4e811828cec778cc",
}

const ASYNCAPI_2 = ["2.0.0", "2.1.0", "2.2.0", "2.3.0", "2.4.0", "2.5.0", "2.6.0"]

// The notices the packed files carry, each split in two so that this script,
// which copies nothing, does not carry them itself (`third-party-licence` in tests/run.js).
const OPENAPI_NOTICE = [
  "Schemas and documents from the OpenAPI Specification (https://github.com/OAI/OpenAPI-Specification).",
  "Copyright The Linux Foundation. Used under the Apache License, Version 2.0; see tests/json-schema-ajv/LICENSE-openapi. Modified: see below.",
].join(" ")
const ASYNCAPI_NOTICE = [
  "Schemas and documents from AsyncAPI (https://github.com/asyncapi/spec-json-schemas, https://github.com/asyncapi/spec).",
  "Copyright 2016-2025 AsyncAPI Initiative, The Linux Foundation, 2017 API Changelog Ltd. and 2017-2019 Fran Méndez.",
  "Used under the Apache License, Version 2.0; see tests/json-schema-ajv/LICENSE-asyncapi. Modified: see below.",
].join(" ")

/**
 * The packed files. `from` lists what is read, in the file's order: a source
 * and a file of it, or a folder with the suffix of the files taken from it.
 */
const PACKS = [
  {
    out: "metaschemas-openapi.txt",
    notice: OPENAPI_NOTICE,
    schemas: true,
    from: [
      [OPENAPI, "schemas/v2.0/schema.json"],
      [OPENAPI, "schemas/v3.0/schema.yaml"],
      [OPENAPI, "schemas/v3.1/schema.yaml"],
      [OPENAPI, "schemas/v3.1/schema-base.yaml"],
      [OPENAPI, "schemas/v3.1/dialect/base.schema.yaml"],
      [OPENAPI, "schemas/v3.1/meta/base.schema.yaml"],
    ],
  },
  {
    out: "metaschemas-asyncapi.txt",
    notice: ASYNCAPI_NOTICE,
    schemas: true,
    from: [...ASYNCAPI_2, "3.0.0"].map((version) => [ASYNCAPI_SCHEMAS, `schemas/${version}.json`]),
  },
  {
    out: "documents-openapi.txt",
    notice: OPENAPI_NOTICE,
    schemas: false,
    from: [
      [OPENAPI, "examples/v2.0/json", ".json"],
      [OPENAPI, "examples/v3.0", ".json"],
      [OPENAPI, "examples/v3.1", ".json"],
      [OPENAPI, "tests/v3.1/pass", ".yaml"],
      [OPENAPI, "tests/v3.1/fail", ".yaml"],
    ],
  },
  {
    out: "documents-asyncapi.txt",
    notice: ASYNCAPI_NOTICE,
    schemas: false,
    from: [
      [ASYNCAPI_2_0, "examples/2.0.0", ".yml"],
      [ASYNCAPI_2_6, "examples", ".yml"],
      [ASYNCAPI_3_0, "examples", ".yml"],
    ],
  },
]

/**
 * What is validated against what: the URI of a meta-schema, the ajv class of
 * its dialect, and the prefix of the names of its documents. `version` is
 * written over each document's `asyncapi`, so that one set of documents asks
 * every 2.x schema.
 */
const SETS = [
  { schema: "http://swagger.io/v2/schema.json", ajv: "ajv-draft-04", documents: "openapi/examples/v2.0/" },
  {
    schema: "https://spec.openapis.org/oas/3.0/schema/2021-09-28",
    ajv: "ajv-draft-04",
    documents: "openapi/examples/v3.0/",
  },
  ...["schema", "schema-base"].flatMap((name) =>
    ["openapi/examples/v3.1/", "openapi/tests/v3.1/"].map((documents) => ({
      schema: `https://spec.openapis.org/oas/3.1/${name}/2022-10-07`,
      ajv: "ajv/dist/2020",
      documents,
    }))
  ),
  { schema: "http://asyncapi.com/definitions/2.0.0/asyncapi.json", ajv: "ajv", documents: "asyncapi-2.0.0/" },
  ...ASYNCAPI_2.map((version) => ({
    schema: `http://asyncapi.com/definitions/${version}/asyncapi.json`,
    ajv: "ajv",
    documents: "asyncapi-2.6.0/",
    version,
  })),
  { schema: "http://asyncapi.com/definitions/3.0.0/asyncapi.json", ajv: "ajv", documents: "asyncapi-3.0.0/" },
]

/** Where `{"$dynamicRef":"#meta"}` leads from the OpenAPI 3.1 schema, by the schema that is validated against: its outermost `$dynamicAnchor` "meta". */
const DYNAMIC_REF = '"$dynamicRef":"#meta"'
const DYNAMIC_TARGET = {
  "https://spec.openapis.org/oas/3.1/schema/2022-10-07": "#/$defs/schema",
  "https://spec.openapis.org/oas/3.1/schema-base/2022-10-07":
    "https://spec.openapis.org/oas/3.1/schema-base/2022-10-07#/$defs/schema",
}

/** The draft the AsyncAPI meta-schemas carry a copy of, which ajv has too. */
const DRAFT_07 = "http://json-schema.org/draft-07/schema"

const here = import.meta.dirname
const cacheDir = path.join(here, "..", "..", "build", "json-schema-ajv")

const sha256 = (data) => createHash("sha256").update(data).digest("hex")

/** `value` as JSON of ASCII alone, so that an offset into it counts bytes and characters alike. */
const toAscii = (value) =>
  JSON.stringify(value).replace(/[^ -~]/g, (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, "0")}`)

/** The folder of `source` at its commit, fetched once. */
const checkout = (source) => {
  const dir = path.join(cacheDir, source.name)
  if (!fs.existsSync(path.join(dir, ".git"))) {
    fs.mkdirSync(dir, { recursive: true })
    execFileSync("git", ["-C", dir, "init", "--quiet"])
  }
  const git = (...args) =>
    execFileSync("git", ["-C", dir, ...args], { stdio: ["ignore", "ignore", "inherit"] })
  git("fetch", "--quiet", "--depth", "1", source.url, source.commit)
  git("checkout", "--quiet", source.commit)
  return dir
}

/** The names of the files a row of `from` takes, in name order. The petstore split over several files is no whole document. */
const filesOf = (dir, file, suffix) => {
  if (suffix === undefined) {
    return [file]
  }
  const names = fs.readdirSync(path.join(dir, file), { recursive: true })
  const taken = names.filter((name) => name.endsWith(suffix) && !name.includes("petstore-separate"))
  return taken.sort().map((name) => `${file}/${name}`)
}

/** The record lines of `pack`: `<name> <JSON>`, a meta-schema's name being the URI it gives itself. */
const readRecords = (pack, yaml) =>
  pack.from.flatMap(([source, file, suffix]) => {
    const dir = checkout(source)
    return filesOf(dir, file, suffix).map((name) => {
      const text = fs.readFileSync(path.join(dir, name), "utf8")
      const value = name.endsWith(".json") ? JSON.parse(text) : yaml.parse(text)
      const id = pack.schemas ? (value.$id ?? value.id).replace(/#$/, "") : `${source.name}/${name}`
      return `${id} ${toAscii(value)}`
    })
  })

const packHeader = (pack) => {
  const sources = [...new Set(pack.from.map(([source]) => source))]
  return [
    `# ${pack.notice}`,
    ...sources.map((source) => `# Source ${source.url} at ${source.commit}.`),
    `# Packed by tests/json-schema-ajv/pack.js: one ${pack.schemas ? "meta-schema" : "document"} per line, \`<${pack.schemas ? "URI" : "name"}> <JSON>\`. The changes are the`,
    "# spelling alone: YAML is written as JSON, the whitespace between tokens is dropped and what is not ASCII is escaped.",
  ]
}

const renderPack = (pack, records) => `${[...packHeader(pack), ...records].join("\n")}\n`

/** The records of a packed file, as a map from name to JSON text. */
const parsePack = (text) =>
  new Map(
    text
      .split("\n")
      .filter((line) => line !== "" && !line.startsWith("#"))
      .map((line) => [line.slice(0, line.indexOf(" ")), line.slice(line.indexOf(" ") + 1)])
  )

/** The offset past the JSON value that starts at `from` in `text`, which has no whitespace between tokens. */
const skipValue = (text, from) => {
  let depth = 0
  for (let i = from; i < text.length; i++) {
    const c = text[i]
    if (c === '"') {
      i = skipString(text, i) - 1
    } else if (c === "[" || c === "{") {
      depth += 1
    } else if (c === "]" || c === "}") {
      if (depth === 0) {
        return i
      }
      depth -= 1
    } else if (c === "," && depth === 0) {
      return i
    }
  }
  return text.length
}

const skipString = (text, from) => {
  let i = from + 1
  while (text[i] !== '"') {
    i += text[i] === "\\" ? 2 : 1
  }
  return i + 1
}

/** What stands in for a value in a case, by the value's first character: one of another type. */
const REPLACEMENTS = { '"': ["1", '""'], "{": ["[]"], "[": ["{}"], t: ["null"], f: ["null"], n: ["1"] }

/**
 * The edits of one place each that make the cases of a document, in the order
 * of the places: a value of another type or an empty string, a member or an
 * item taken out, a member renamed, and an object with one member more. An
 * edit is `[offset, length, text]`: `text` goes in place of `length` characters.
 */
const editsOf = (text) => {
  const edits = []
  const visit = (from) => {
    const end = skipValue(text, from)
    for (const other of REPLACEMENTS[text[from]] ?? ['"1"']) {
      edits.push([from, end - from, other])
    }
    if (text[from] !== "{" && text[from] !== "[") {
      return end
    }
    const isObject = text[from] === "{"
    const isEmpty = end === from + 2
    if (isObject) {
      edits.push([from + 1, 0, isEmpty ? '"added":true' : '"added":true,'])
    }
    let at = from + 1
    while (!isEmpty && at < end) {
      const start = at
      if (isObject) {
        at = skipString(text, at)
        edits.push([at - 1, 0, "X"])
        at += 1
      }
      at = visit(at)
      const isLast = text[at] !== ","
      if (!isLast) {
        edits.push([start, at + 1 - start, ""])
      } else if (start > from + 1) {
        edits.push([start - 1, at + 1 - start, ""])
      } else {
        edits.push([start, at - start, ""])
      }
      at += 1
    }
    return end
  }
  visit(0)
  return edits
}

const applyEdit = (text, [offset, length, replacement]) =>
  text.slice(0, offset) + replacement + text.slice(offset + length)

/** The edit that makes a document say it is of `version`, or the one that changes nothing. */
const versionEdit = (text, version) => {
  const match = version === undefined ? null : /"asyncapi":"([^"]*)"/.exec(text)
  return match === null ? [0, 0, ""] : [match.index + '"asyncapi":"'.length, match[1].length, version]
}

/** `key` as one step of a JSON Pointer. */
const step = (key) => `/${key.replaceAll("~", "~0").replaceAll("/", "~1")}`

/** Writes in `places` where `value` and each object below it stands. */
const placeAll = (value, at, places) => {
  if (value === null || typeof value !== "object") {
    return
  }
  places.set(value, at)
  for (const [key, below] of Object.entries(value)) {
    placeAll(below, at + step(key), places)
  }
}

/**
 * ajv's two validators of `set`, first failure and all errors, set up as
 * Spectral sets it up, and the place of every schema object they read.
 * `verbose` is the one option added: it puts in an error the schema that
 * raised it, and changes no answer.
 */
const validatorsOf = (set, schemas, load) => {
  const Ajv = load(set.ajv).default
  const addFormats = load("ajv-formats").default
  const places = new Map()
  const validators = [false, true].map((allErrors) => {
    const ajv = new Ajv({
      allErrors,
      meta: true,
      messages: true,
      strict: false,
      allowUnionTypes: true,
      logger: false,
      unicodeRegExp: false,
      verbose: true,
    })
    addFormats(ajv)
    for (const [uri, { schema: draft }] of Object.entries(ajv.schemas)) {
      placeAll(draft, `${uri}#`, places)
    }
    const schema = JSON.parse(schemas.get(set.schema))
    if (set.ajv === "ajv") {
      // Spectral takes these out as well: ajv has the drafts, and refuses a second schema of one URI.
      for (const uri of [DRAFT_07, "http://json-schema.org/draft-04/schema"]) {
        delete schema.definitions[uri]
      }
      placeAll(ajv.getSchema(DRAFT_07).schema, `#/definitions${step(DRAFT_07)}`, places)
    }
    placeAll(schema, "#", places)
    for (const [uri, text] of schemas) {
      if (
        uri.startsWith("https://spec.openapis.org/oas/3.1/") &&
        uri !== set.schema &&
        set.ajv === "ajv/dist/2020"
      ) {
        const added = JSON.parse(text)
        placeAll(added, `${uri}#`, places)
        ajv.addSchema(added)
      }
    }
    return ajv.compile(schema)
  })
  return { validators, places }
}

/**
 * The line of one error: its keyword, its instance path, where the keyword
 * stands in the schema's document, and ajv's `schemaPath` where that is spelled
 * otherwise. ajv starts the path again at `#` in each referenced schema that it
 * compiles to a function of its own, so what follows its `#` is a tail of the
 * place; a reference to a whole resource has no `#` and leaves its URI there.
 */
const errorLine = (error, places) => {
  const at = places.get(error.parentSchema)
  const place = `${at}/${error.keyword}`
  const hash = error.schemaPath.indexOf("#")
  const tail = hash === -1 ? `/${error.keyword}` : decodeURIComponent(error.schemaPath.slice(hash + 1))
  if (at === undefined || !place.endsWith(tail)) {
    throw new Error(`${error.schemaPath} is no tail of ${place}`)
  }
  return [
    error.keyword,
    error.instancePath,
    place,
    ...(place === error.schemaPath ? [] : [error.schemaPath]),
  ].join("\t")
}

/** What `asked` makes of `value`: the two verdicts, then a line for each error. */
const answerOf = ({ validators, places }, value) => {
  const [first, all] = validators.map((validate) => (validate(value) ? "valid" : "invalid"))
  const errors = all === "valid" ? [] : validators[1].errors
  return [`${first}\t${all}`, ...errors.map((error) => errorLine(error, places))]
}

/**
 * The record of one case: its line, a line for each error and, where ajv is
 * wrong, a `draft` line and its errors. Nothing for an edited document that has
 * no error new to `seen`, the places of the errors of the cases before it: what
 * is left is one case for each way to fail.
 */
const caseOf = (set, name, text, edit, isEdited, asked, seen) => {
  const value = JSON.parse(applyEdit(text, edit))
  const [published, ...rest] = asked.map((one) => answerOf(one, value))
  const right = rest[0] ?? published
  const fresh = right
    .slice(1)
    .map((line) => line.split("\t")[2])
    .filter((place) => !seen.has(place))
  if (isEdited && fresh.length === 0) {
    return []
  }
  for (const place of fresh) {
    seen.add(place)
  }
  const isWrong = right.join("\n") !== published.join("\n")
  const lines = [["case", set.schema, name, ...edit, published[0]].join("\t"), ...published.slice(1)]
  return isWrong ? [...lines, `draft\t${right[0]}`, ...right.slice(1)] : lines
}

/**
 * What ajv is asked for `set`, in order: the schemas as published and, where
 * they have a `$dynamicRef`, once more with the `$ref` it stands for. ajv takes
 * the first for a reference to the schema around it, which the draft's own
 * suite calls wrong (README.md, "Where ajv is wrong"), so the second is the answer.
 */
const askedOf = (set, schemas, load) => {
  const published = validatorsOf(set, schemas, load)
  const target = DYNAMIC_TARGET[set.schema]
  if (target === undefined) {
    return [published]
  }
  const spelled = [...schemas].map(([uri, text]) => [uri, text.replaceAll(DYNAMIC_REF, `"$ref":"${target}"`)])
  return [published, validatorsOf(set, new Map(spelled), load)]
}

/** Every case of `set`, over the documents of its prefix: each as it is, then its edits. */
const casesOf = (set, schemas, documents, load) => {
  const asked = askedOf(set, schemas, load)
  const taken = [...documents].filter(([name]) => name.startsWith(set.documents))
  const seen = new Set()
  const whole = taken.flatMap(([name, text]) =>
    caseOf(set, name, text, versionEdit(text, set.version), false, asked, seen)
  )
  // The other 2.x schemas have the edits of the version their documents are written in.
  const edited = taken.flatMap(([name, text]) =>
    set.version === undefined || text.includes(`"asyncapi":"${set.version}"`)
      ? editsOf(text).flatMap((edit) => caseOf(set, name, text, edit, true, asked, seen))
      : []
  )
  return [...whole, ...edited]
}

/** The lines above the cases: who answered, and the sha256 of every file that was read for it. */
const casesHeader = (shas) => [
  `# The answers of ${MODULES.map(([name, version]) => `${name} ${version}`).join(", ")}, set up as in ${SPECTRAL}.`,
  "# Written by tests/json-schema-ajv/pack.js, never by hand; README.md beside this file has the format.",
  ...PACKS.map((pack, i) => `# ${pack.out} ${shas[i]}`),
]

const read = (file) => fs.readFileSync(path.join(here, file), "utf8")

/** What is wrong with the committed files, one line each: a corpus file the answers are not of, or answers edited since. */
const problems = () => {
  const lines = read("cases.txt").split("\n")
  const body = lines.pop() === "" ? lines : []
  const shas = PACKS.map((pack) => sha256(read(pack.out)))
  const head = casesHeader(shas)
  const wrong = head.flatMap((line, i) => {
    if (body[i] === line) {
      return []
    }
    const pack = PACKS[i - (head.length - PACKS.length)]
    return [
      pack === undefined
        ? `cases.txt: header line ${i + 1} is wrong`
        : `${pack.out}: changed since ajv answered`,
    ]
  })
  const records = body.slice(head.length + 1)
  if (body[head.length] !== `# cases ${sha256(records.join("\n"))}`) {
    wrong.push("cases.txt: changed since it was written")
  }
  for (const pack of PACKS) {
    const header = packHeader(pack)
    if (header.some((line, i) => read(pack.out).split("\n")[i] !== line)) {
      wrong.push(`${pack.out}: its header is wrong`)
    }
  }
  return wrong
}

/** The function that loads a package from `modules`, each package held to its version in MODULES. */
const loaderOf = (modules) => {
  const load = createRequire(path.join(path.resolve(modules), "load.js"))
  for (const [name, version] of MODULES) {
    const manifest = path.join(path.resolve(modules), "node_modules", name, "package.json")
    const found = JSON.parse(fs.readFileSync(manifest, "utf8")).version
    if (found !== version) {
      throw new Error(`${name} is ${found}, not ${version}`)
    }
  }
  return load
}

const write = (modules) => {
  const load = loaderOf(modules)
  const texts = PACKS.map((pack) => renderPack(pack, readRecords(pack, load("yaml"))))
  const records = texts.map(parsePack)
  const merged = (isSchemas) =>
    new Map(records.filter((_, i) => PACKS[i].schemas === isSchemas).flatMap((map) => [...map]))
  const cases = SETS.flatMap((set) => casesOf(set, merged(true), merged(false), load))
  for (const [i, pack] of PACKS.entries()) {
    fs.writeFileSync(path.join(here, pack.out), texts[i])
  }
  const head = [...casesHeader(texts.map(sha256)), `# cases ${sha256(cases.join("\n"))}`]
  fs.writeFileSync(path.join(here, "cases.txt"), `${[...head, ...cases].join("\n")}\n`)
}

const main = (argv) => {
  if (argv.length !== 1) {
    process.stderr.write("usage: node tests/json-schema-ajv/pack.js <modules> | --check\n")
    return 2
  }
  if (argv[0] !== "--check") {
    write(argv[0])
    return 0
  }
  const wrong = problems()
  for (const line of wrong) {
    process.stderr.write(`tests/json-schema-ajv/${line}\n`)
  }
  return wrong.length === 0 ? 0 : 1
}

process.exitCode = main(process.argv.slice(2))
