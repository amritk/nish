#!/usr/bin/env node
// Splits `tests/run.js` into `tests/suite/<area>.js`, by the table below.
//
//   node scripts/split-suite.mjs                  write tests/run.js and tests/suite/
//   node scripts/split-suite.mjs --check          split tests/run.js as it was where this branch left
//                                                 origin/main, and fail unless the checkout holds that
//   node scripts/split-suite.mjs --adopt <commit> bring a branch opened before the split up to it, where
//                                                 <commit> is the split's commit on main
//
// The split is a script's output, and nothing in it is by hand: a change to
// `tests/run.js` that lands first is taken by running this again, and a branch
// that edited `tests/run.js` is moved by running it on the branch's own copy.
//
// Every top-level statement of `tests/run.js` that is not an import or a
// declaration is a block, and `AREAS` names each one. Neighbouring blocks of
// one area become one function of that area's file, which `tests/run.js` calls
// where the blocks stood, so the suite's order does not move. A declaration
// goes to the narrowest place that every user of it can see: into the function,
// else its area's file, else `tests/suite/harness.js`. A comment moves with
// the statement it precedes.
//
// It imports nothing by a relative path and finds `typescript` and Biome from
// the working directory, so a copy of it works on any checkout:
//
//   git show <commit>:scripts/split-suite.mjs > /tmp/split-suite.mjs
import { spawn, spawnSync } from "node:child_process"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

/** The areas that are not a file of sections: what every area shares, and what stays in `tests/run.js`. */
const HARNESS = "harness"
const RUN = "run"

/**
 * Every top-level block of `tests/run.js`, by the area it belongs to and the
 * name `blockName` gives it. Several blocks may share a name inside one area,
 * and no name is in two.
 */
const AREAS = {
  harness: {
    about:
      "What two or more areas share: the compiler under test, `check`, the arguments and the shard deal.",
    blocks: [
      "blockingStdio",
      "fs.mkdirSync(buildDir)",
      "fs.rmSync(suiteCache)",
      "process.env.XDG_CACHE_HOME",
      "delete process.env.NISH_SKIP_REPORT",
      "RETIRED.length > 0",
      "SHARDS < 1 || SHARD < 1 || SHARD > SHARDS",
      "seed.error !== undefined",
      "fs.rmSync",
      "(the seed's report is on stderr above)",
      "--link-results=",
    ],
  },
  run: {
    about: "",
    blocks: [
      "linkDealtAway.length > 0",
      "irDelegated > 0",
      "Object.entries(DEALT_SECTIONS)",
      "SHARD > 1",
      "summarise",
    ],
  },
  cases: {
    about:
      "The programs of tests/cases: the compile, the IR and the native run of each, and the checks on single cases.",
    blocks: [
      "file_",
      "pool(selectedCases)",
      "the compile, the IR or rejection check and the native run of ",
      "native run limit",
      "SHARD === 1",
      "--emit-panics: the IR oracle refuses each panic path in a clean function, and nothing else",
      "only === undefined",
      "panics",
      "map_seed",
      "osHost",
      "fnrefWasi",
      "fnref",
      "reject_const_refused_initializer",
      "reject_hygiene_held",
      "reject_ffi_handle_arrow_using",
      "reject_computed_skip",
      "unsafe_get_set",
      "arena_using_exit_paths",
      "range_export",
      "range_exit_export",
      "ctor_empty_init",
      "fnref_escape_join_heap",
      "reject_fnref_set_member_panics",
      "fb_s4_counted_panics",
      "fb_s2_fib_overflow",
      "fb_s2_fib_edges",
      "closure_no_alloc",
      "closure_escape",
      "gen_constraint_iface_method",
    ],
  },
  link: {
    about:
      "The programs of tests/link, and the checks of what a linked program and the general std modules do.",
    blocks: [
      "std_temporal_tzdata",
      "pool(linkSelected)",
      "linkReported < linkRuns.length",
      "LINK_RESULTS_FILE !== null && !UPDATE_LINK_GOLDENS",
      "crossLink",
      "sqliteLink",
      "jsonCoerceCorpus",
      "std_relative_import",
      "std_testing_node",
      "std_random_reversed",
      "class-private",
      "runFfiStringChecks",
      "runFfiStructChecks",
      "runFfiBufferChecks",
      "runFfiHandleChecks",
      "runFfiAbiChecks",
      "std_json_tokenizer",
      "std_url",
      "std_text_index_of_any",
      "std_yaml_lines_native",
      "std_text",
      "std_regex_node",
      "std_glob",
      "std_json_writer",
      "std_json_writer_plain",
      "json_f64_seam",
      "json_string_seam",
      "std_json_typed",
      "std_json_value",
      "str_from_bytes",
      "io_write_bytes",
      "std_compress_node",
      "std_gzip_into",
      "std_gzip_small",
      "std_temporal",
      "std_temporal_zoned",
      "std_temporal_options",
      "std_temporal_now",
      "std_temporal_tzif",
      "std_json_conformance",
      "yaml-json-options-node",
      "std_json_recover",
      "link/root_named_twice: `main.ts` and `types.ts` named as ",
      "pinsModuleId",
      "src",
      "main.ts",
      "opt",
      "wasm-ld",
      "linkSpecimens.size > 0",
      "c-import",
      "interop-lib",
      "proto",
      "schema",
      "byte-ring",
      "std_json_value_ranges",
      "credential-keychain",
    ],
  },
  cli: {
    about: "The nish command, its cache, and the terminal modules a command line program uses.",
    blocks: [
      "term",
      "termIo",
      "termWasi",
      "spawn_fds",
      "misuse",
      "io_nish_import",
      "cliChecks",
      "runCache",
      "build_id",
      "std_term",
      "std_cli",
    ],
  },
  release: {
    about: "Releasing and installing nish: the packages, their licences, and what a package may be granted.",
    blocks: ["releaseChecks", "sandboxGrants", "licences", "sandbox", "hardening", "capabilities"],
  },
  crypto: {
    about: "std/crypto: its vectors, its constant-time code and its benches.",
    blocks: [
      "cryptoBench",
      "p256Seams",
      "cryptoChecks",
      "crypto_x509_random_wasm",
      "crypto_pki",
      "crypto_pki_public_suffix_list",
      "ct_asm constant time assembly std/crypto modules",
      "crypto_dit",
      "crypto_dit toggle",
    ],
  },
  net: {
    about: "std/net: sockets, HTTP, TLS and the servers built on them.",
    blocks: [
      "netTcp",
      "net_tcp_connect",
      "net_set_option",
      "netUnix",
      "h1Between",
      "netMss",
      "fileWasi",
      "net_udp",
      "net_dual_stack",
      "net_loop",
      "netTlsTcp",
      "http2",
      "tlsRsa",
      "net_tls_record_size_limit",
      "tlsClient",
      "net_window_ bounds",
      "netWindowS4",
      "fileServer",
      "unboundedPass",
      "netStartup",
      "netLimits",
      "hostSocket",
      "netReadSplit",
      "net_multipart",
      "net_static",
      "net_url_encode",
      "net_serve_many_bursts",
      "net_sse_alloc",
      "net_relay_f64",
      "net_http_server_flush_count",
      "net_http2_tls_clock",
      "httparena",
      "net-server-capabilities",
    ],
  },
  wasm: {
    about: "The WebAssembly targets: the host module, the pages and WASI.",
    blocks: [
      "nishRunner",
      "wasiLinks",
      "wasmHost",
      "persist",
      "wasmPages",
      "wasm-host-exports",
      "host-datagram-e2e",
      "closure_signals wasi",
      "closure_signals_inline",
      "wp92-signals",
      "signals",
      "page-sizes",
    ],
  },
  runtime: {
    about: "The C runtime: arrays, threads, its size budgets and its symbols, and the sanitizer runs.",
    blocks: [
      "sanitizers",
      "runtimeCache",
      "threadWasi",
      "arrayChecks",
      "runtimeChecks",
      "cSymbols",
      "sizeBudgets",
      "par_dst_short",
      "thread_channel_string_many",
      "thread_task_release",
      "par_map_join_small",
      "par_map_release",
      "par_map_reclaim",
      "thread_scope_reclaim",
      "async_await_all_retain",
      "async_poller_fail",
      "par_map_idle",
      "rt4_nofollow",
      "fs_mode",
      "par_alloc",
      "histogram-atomic",
      "c_symbol_private_libm",
      "par_map_vector",
      "thread_mutex",
      "fs.existsSync(threadsLl)",
      "builder_runtime",
      "console_log_one_write",
    ],
  },
  simd: {
    about: "nish:simd and the code that uses its lanes.",
    blocks: ["simd", "nish:simd", "cpu-level", "json_tok_lanes"],
  },
  sqlite: {
    about: "The SQLite binding.",
    blocks: ["sqliteObjects", "sqliteWalFull"],
  },
  gfx: {
    about: "The graphics modules, their demos and the UI built on them.",
    blocks: [
      "gfxDemos",
      "gfx",
      "gfx_mat4_alloc",
      "ui: there are bindings and scenarios to run",
      "gfx-page-scope",
    ],
  },
  bench: {
    about: "The benches, and the checks of the harnesses and records behind them.",
    blocks: [
      "memAwfy",
      "recordJson",
      "bench",
      "pgo",
      "net_tls_resume_bench",
      "speed-flags",
      "tfb_lock_stress",
      "wp68_be_load",
      "realtime-bench",
    ],
  },
  selfhost: {
    about:
      "The compiler compiling itself, its performance ratchet, its diagnostics and its TypeScript output.",
    blocks: [
      "diagnostics",
      "performance",
      "stdPanics",
      "downstreamReport",
      "portability",
      "emitTs",
      "arena_removed",
      "fix",
      "selfHosting",
      "differential",
      "faultEval",
      "arrow-corpus",
      "gathered-guard",
    ],
  },
  ci: {
    about: "CI: which jobs a change runs, how the shards are dealt, and the workflow files.",
    blocks: [
      "ci-scope",
      "ci-receipt",
      "verify-memo",
      "split-suite",
      "link-results",
      "workflow-permissions",
      "ci.yml",
      "nish-cmp-main",
      "stdio",
      "!only",
      "speed-link",
    ],
  },
  docs: {
    about: "What the documentation runs: the playground, the page demos and the guide programs.",
    blocks: ["breakWeb", "guideJsonLines", "playground-llvm", "playground"],
  },
}

const RUN_JS = "tests/run.js"
const SUITE_DIR = "tests/suite"
const fileOf = (area) => (area === RUN ? RUN_JS : `${SUITE_DIR}/${area}.js`)

/** TypeScript from the checkout the script runs on, not from beside the script. */
const loadTypeScript = () => createRequire(path.join(process.cwd(), "package.json"))("typescript")

const parse = (ts, text) => {
  const name = "/run.js"
  const source = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS)
  if (source.parseDiagnostics.length > 0) {
    const [first] = source.parseDiagnostics
    const line = source.getLineAndCharacterOfPosition(first.start).line + 1
    throw new Error(`${RUN_JS}:${line}: ${ts.flattenDiagnosticMessageText(first.messageText, " ")}`)
  }
  const host = {
    getSourceFile: (file) => (file === name ? source : undefined),
    getDefaultLibFileName: () => "/lib.d.ts",
    writeFile: () => undefined,
    getCurrentDirectory: () => "/",
    getCanonicalFileName: (file) => file,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => "\n",
    fileExists: (file) => file === name,
    readFile: () => undefined,
  }
  const options = {
    allowJs: true,
    noLib: true,
    noResolve: true,
    types: [],
    target: ts.ScriptTarget.Latest,
    module: ts.ModuleKind.ESNext,
  }
  return { source, checker: ts.createProgram([name], options, host).getTypeChecker() }
}

/** The first node of `node`'s tree, itself included, for which `read` has an answer: that answer. */
const firstIn = (ts, node, read) => read(node) ?? ts.forEachChild(node, (child) => firstIn(ts, child, read))

/**
 * What the area table calls a block: the first string in an `if`'s condition,
 * a `for`'s subject or a bare block's first `check`, else the text of the
 * condition or subject; the function an expression calls, with its first
 * argument when that is a name; the left side of an assignment.
 */
const blockName = (ts, statement) => {
  const wordIn = (node) =>
    firstIn(ts, node, (n) => (ts.isStringLiteralLike(n) && /\w/.test(n.text) ? n.text : undefined))
  if (ts.isIfStatement(statement) || ts.isForOfStatement(statement) || ts.isWhileStatement(statement)) {
    return wordIn(statement.expression) ?? statement.expression.getText()
  }
  if (ts.isExpressionStatement(statement)) {
    const inner = ts.isAwaitExpression(statement.expression)
      ? statement.expression.expression
      : statement.expression
    if (ts.isCallExpression(inner)) {
      const [first] = inner.arguments
      return inner.expression.getText() + (first && ts.isIdentifier(first) ? `(${first.text})` : "")
    }
    return (ts.isBinaryExpression(inner) ? inner.left : inner).getText()
  }
  const checked = firstIn(ts, statement, (n) =>
    ts.isCallExpression(n) && n.expression.getText() === "check" ? n.arguments[0] : undefined
  )
  const headIn = (node) => firstIn(ts, node, (n) => (ts.isTemplateHead(n) ? n.text : undefined))
  return (
    (checked && (wordIn(checked) ?? headIn(checked))) ??
    wordIn(statement) ??
    headIn(statement) ??
    statement.getText()
  )
}

/** Add `name` to the set `sets` has under `key`. */
const addTo = (sets, key, name) => sets.set(key, (sets.get(key) ?? new Set()).add(name))

const isDeclaration = (ts, statement) =>
  ts.isVariableStatement(statement) || ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)

const kindOf = (ts, statement) => {
  if (ts.isImportDeclaration(statement)) {
    return "import"
  }
  return isDeclaration(ts, statement) ? "declaration" : "block"
}

/** Whether `node` is assigned to: `x = 1`, `x++`, `[x] = …`, `for (x of …)`. */
const isWritten = (ts, node) => {
  let at = node
  while (
    ts.isParenthesizedExpression(at.parent) ||
    ts.isArrayLiteralExpression(at.parent) ||
    ts.isObjectLiteralExpression(at.parent) ||
    ts.isShorthandPropertyAssignment(at.parent) ||
    ts.isSpreadElement(at.parent) ||
    ts.isSpreadAssignment(at.parent) ||
    (ts.isPropertyAssignment(at.parent) && at.parent.initializer === at)
  ) {
    at = at.parent
  }
  const { parent } = at
  if (ts.isPrefixUnaryExpression(parent) || ts.isPostfixUnaryExpression(parent)) {
    return (
      parent.operator === ts.SyntaxKind.PlusPlusToken || parent.operator === ts.SyntaxKind.MinusMinusToken
    )
  }
  if (ts.isForOfStatement(parent) || ts.isForInStatement(parent)) {
    return parent.initializer === at
  }
  return (
    ts.isBinaryExpression(parent) &&
    parent.left === at &&
    parent.operatorToken.kind >= ts.SyntaxKind.FirstAssignment &&
    parent.operatorToken.kind <= ts.SyntaxKind.LastAssignment
  )
}

/** Whether `node` reads `import.meta.dirname` or `import.meta.filename`. */
const readsOwnPath = (ts, node) =>
  firstIn(ts, node, (n) =>
    ts.isPropertyAccessExpression(n) &&
    ts.isMetaProperty(n.expression) &&
    /^(dir|file)name$/.test(n.name.text)
      ? true
      : undefined
  ) === true

/** Whether the statement awaits outside any function of its own, so a function around it must be `async`. */
const awaits = (ts, node) =>
  ts.isAwaitExpression(node) ||
  (ts.isForOfStatement(node) && node.awaitModifier !== undefined) ||
  (!ts.isFunctionLike(node) && ts.forEachChild(node, (child) => awaits(ts, child) || undefined) === true)

/**
 * The statements of `tests/run.js`, each with the text it takes with it (the
 * comments before it, and one after it on its line), the top-level statements
 * it uses, and those whose variables it assigns.
 */
const readItems = (ts, text) => {
  const { source, checker } = parse(ts, text)
  const place = (node) => `${RUN_JS}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`
  let from = 0
  const items = source.statements.map((node) => {
    const end = ts.getTrailingCommentRanges(text, node.end)?.at(-1)?.end ?? node.end
    const kind = kindOf(ts, node)
    const item = { node, kind, from, end, place: place(node), uses: new Map(), writes: new Set() }
    from = end
    return item
  })
  if (text.slice(from).trim() !== "") {
    throw new Error(`${RUN_JS} ends in a comment that no statement follows, so no file can take it`)
  }

  /** Every top-level name's symbol, to the statement that declares it. */
  const owners = new Map()
  const names = new Set()
  const declare = (item, name) => {
    if (ts.isIdentifier(name)) {
      owners.set(checker.getSymbolAtLocation(name), item)
      names.add(name.text)
      return
    }
    for (const element of name.elements.filter(ts.isBindingElement)) {
      declare(item, element.name)
    }
  }
  for (const item of items) {
    const { node, kind } = item
    if (kind === "import") {
      const { name, namedBindings } = node.importClause ?? {}
      const bound = namedBindings === undefined ? [] : (namedBindings.elements ?? [namedBindings])
      for (const binding of [...(name ? [{ name }] : []), ...bound]) {
        declare(item, binding.name)
      }
    } else if (ts.isVariableStatement(node)) {
      for (const { name } of node.declarationList.declarations) {
        declare(item, name)
      }
    } else if (kind === "declaration") {
      declare(item, node.name)
    }
  }

  for (const item of items.filter(({ kind }) => kind !== "import")) {
    const visit = (node) => {
      if (ts.isIdentifier(node) && names.has(node.text)) {
        const symbol = ts.isShorthandPropertyAssignment(node.parent)
          ? checker.getShorthandAssignmentValueSymbol(node.parent)
          : checker.getSymbolAtLocation(node)
        const owner = owners.get(symbol)
        if (owner !== undefined && owner !== item) {
          addTo(item.uses, owner, node.text)
          if (isWritten(ts, node)) {
            item.writes.add(owner)
          }
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(item.node)
  }
  return { items, names }
}

/**
 * Gives each block its area by the table, or throws with every block and name
 * that has none. A name of the harness or of `tests/run.js` is one block, the
 * first: a second `fs.rmSync(…)` is a section's own, and in the harness it
 * would run before every section.
 */
const nameAreas = (ts, items, areas, isAdopting) => {
  const areaOf = new Map()
  const problems = []
  const notes = []
  for (const [area, { blocks }] of Object.entries(areas)) {
    for (const name of blocks) {
      if (areaOf.has(name)) {
        problems.push(`the table names ${JSON.stringify(name)} under ${areaOf.get(name)} and under ${area}`)
      }
      areaOf.set(name, area)
    }
  }
  const met = new Set()
  let before = HARNESS
  for (const item of items.filter(({ kind }) => kind === "block")) {
    const name = blockName(ts, item.node)
    const area = areaOf.get(name)
    const isSecond = met.has(name) && (area === HARNESS || area === RUN)
    item.name = name
    met.add(name)
    item.area = isSecond ? undefined : area
    if (item.area === undefined) {
      const which = isSecond ? "a second block" : "the block"
      const unnamed = `${item.place}: the table names no area for ${which} ${JSON.stringify(name)}`
      if (isAdopting) {
        item.area = before
        notes.push(`${unnamed}; it goes to ${before}, where the block before it is`)
      } else {
        problems.push(unnamed)
      }
    }
    // What stays in tests/run.js is the deal and the summary, which a new block is never part of.
    if (item.area !== RUN) {
      before = item.area
    }
  }
  for (const [name, area] of areaOf) {
    if (!met.has(name)) {
      const stale = `the table names ${JSON.stringify(name)} under ${area}, and ${RUN_JS} has no such block`
      ;(isAdopting ? notes : problems).push(stale)
    }
  }
  if (problems.length > 0) {
    throw new Error(problems.join("\n"))
  }
  return notes
}

/** Every statement that uses each statement. */
const usersOf = (items) => {
  const users = new Map(items.map((item) => [item, []]))
  for (const item of items) {
    for (const used of item.uses.keys()) {
      users.get(used).push(item)
    }
  }
  return users
}

/**
 * Gives each declaration its area: the one area whose statements use it, else
 * the harness. An imported binding cannot be assigned, so a function that
 * assigns a harness variable is in the harness too, and a block that does is
 * an error.
 */
const placeDeclarations = (items, users) => {
  const declarations = items.filter(({ kind }) => kind === "declaration")
  let before = HARNESS
  for (const item of items) {
    if (item.kind === "block" && item.area !== RUN) {
      before = item.area
    }
    item.fallback = before
  }
  let changed = true
  const set = (item, area) => {
    if (item.area !== area) {
      item.area = area
      changed = true
    }
  }
  const followUsers = () => {
    changed = true
    while (changed) {
      changed = false
      for (const item of declarations.filter(({ area }) => area !== HARNESS)) {
        const areas = new Set(users.get(item).flatMap(({ area }) => area ?? []))
        const writesHarness = [...item.writes].some(({ area }) => area === HARNESS)
        if (areas.size > 1 || writesHarness) {
          set(item, HARNESS)
        } else if (areas.size === 1) {
          set(item, [...areas][0])
        }
      }
    }
  }
  followUsers()
  // What nothing that runs uses goes where it stands, one at a time: each takes
  // what it alone uses with it, and what an area has too goes to the harness.
  for (;;) {
    const next = declarations.find(({ area }) => area === undefined)
    if (next === undefined) {
      break
    }
    next.area = next.fallback
    followUsers()
  }
  for (const item of items.filter(({ kind }) => kind === "block")) {
    for (const written of item.writes) {
      if (written.area !== item.area) {
        throw new Error(
          `${item.place}: the block ${JSON.stringify(item.name)} is in ${item.area} and assigns ${[...item.uses.get(written)].join(", ")}, which is in ${written.area}: assign it in a function declared beside it`
        )
      }
    }
  }
}

const camel = (name) => {
  const words = name.match(/[A-Za-z0-9]+/g) ?? ["block"]
  const joined = words
    .slice(0, 4)
    .map((word) => (/^[A-Z0-9]+$/.test(word) ? word.toLowerCase() : word))
    .map((word, at) => (at === 0 ? word[0].toLowerCase() : word[0].toUpperCase()) + word.slice(1))
    .join("")
  return /^\d/.test(joined) ? `n${joined}` : joined
}

/** The runs of neighbouring blocks in one area, each a function named after its first block. */
const groupBlocks = (ts, items, users, names) => {
  const groups = []
  let open
  for (const item of items.filter(({ kind, area }) => kind === "block" && area !== HARNESS)) {
    if (item.area === RUN) {
      open = undefined
      continue
    }
    if (open?.area !== item.area) {
      open = { area: item.area, blocks: [] }
      groups.push(open)
    }
    item.group = open
    open.blocks.push(item)
  }
  const taken = new Set(names)
  for (const group of groups) {
    const base = camel(group.blocks[0].name)
    let name = `${base}Sections`
    for (let n = 2; taken.has(name); n++) {
      name = `${base}${n}Sections`
    }
    taken.add(name)
    group.name = name
  }
  // A declaration one group alone uses goes into it; one that two use, or
  // that a declaration outside every group does, stays at the file's top.
  const inFile = items.filter(({ kind, area }) => kind === "declaration" && area !== HARNESS && area !== RUN)
  let changed = true
  while (changed) {
    changed = false
    for (const item of inFile.filter(({ group }) => group === undefined)) {
      const holders = new Set(users.get(item).map(({ group }) => group))
      const [only] = holders
      if (holders.size === 1 && only !== undefined) {
        item.group = only
        changed = true
      }
    }
  }
  for (const group of groups) {
    group.items = items.filter((item) => item.group === group)
    group.isAsync = group.items.some(({ node }) => awaits(ts, node))
  }
  return groups
}

/**
 * The text of `item` for a file one directory below `tests/`: every path that
 * starts from the file it is written in starts one directory higher.
 * `import.meta.filename` was `tests/run.js`, and says so still. Such a path
 * that is not a plain string starting `./` or `../` is an error.
 */
const movedText = (ts, text, item) => {
  const edits = []
  const unmovable = (what) => {
    throw new Error(`${item.place}: this statement uses ${what} in a way the script cannot move`)
  }
  const relative = (literal) => {
    if (literal && ts.isStringLiteralLike(literal) && isRelative(literal.text)) {
      const at = literal.getStart() + 1
      edits.push([at, literal.end - 1, deeper(literal.text)])
      return true
    }
    return false
  }
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression
      if (
        callee.kind === ts.SyntaxKind.ImportKeyword ||
        /^(require(\.resolve)?|import\.meta\.resolve)$/.test(callee.getText())
      ) {
        const [specifier] = node.arguments
        // The text a specifier begins with, when any of it is written here.
        const head = firstIn(ts, specifier, (n) =>
          ts.isStringLiteralLike(n) || ts.isTemplateHead(n) ? n.text : undefined
        )
        if (!relative(specifier) && !ts.isCallExpression(specifier) && head?.startsWith(".")) {
          unmovable("a relative specifier")
        }
      }
    } else if (ts.isPropertyAccessExpression(node) && ts.isMetaProperty(node.expression)) {
      const { parent } = node
      const isFirst = ts.isCallExpression(parent) && parent.arguments[0] === node
      if (node.name.text === "dirname") {
        if (isFirst && /^path\.(join|resolve)$/.test(parent.expression.getText())) {
          edits.push([node.end, node.end, ', ".."'])
        } else {
          edits.push([node.getStart(), node.end, "path.dirname(import.meta.dirname)"])
        }
      } else if (node.name.text === "filename") {
        edits.push([node.getStart(), node.end, 'path.join(import.meta.dirname, "..", "run.js")'])
      } else if (node.name.text === "url") {
        if (ts.isNewExpression(parent) && parent.expression.getText() === "URL") {
          if (!relative(parent.arguments[0])) {
            unmovable("import.meta.url")
          }
        } else if (!(isFirst && parent.expression.getText() === "createRequire")) {
          unmovable("import.meta.url")
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(item.node)
  let out = ""
  let at = item.from
  for (const [start, end, by] of edits.sort((a, b) => a[0] - b[0])) {
    out += text.slice(at, start) + by
    at = end
  }
  return out + text.slice(at, item.end)
}

const isRelative = (specifier) => /^\.\.?\//.test(specifier)
const deeper = (specifier) => `../${specifier.replace(/^\.\//, "")}`

/** The import `node` with only the names of `wanted`, or nothing when it has none of them. */
const importText = (ts, node, wanted, moved) => {
  const { name, namedBindings } = node.importClause ?? {}
  const parts = []
  if (name && wanted.has(name.text)) {
    parts.push(name.text)
  }
  if (namedBindings && ts.isNamespaceImport(namedBindings) && wanted.has(namedBindings.name.text)) {
    parts.push(namedBindings.getText())
  }
  const elements = (namedBindings?.elements ?? []).filter((element) => wanted.has(element.name.text))
  if (elements.length > 0) {
    parts.push(`{ ${elements.map((element) => element.getText()).join(", ")} }`)
  }
  const from = node.moduleSpecifier.text
  return `import ${parts.join(", ")} from ${JSON.stringify(moved && isRelative(from) ? deeper(from) : from)}`
}

const comment = (about) => `/**\n * ${about}\n */\n`

/**
 * The files `text`, a `tests/run.js`, splits into by `areas`: `files`, a map
 * from each path to its text, and `notes`, what `isAdopting` let through. `format`
 * gets each file's path and text and gives the text to write. Throws on a
 * block with no area and on a name of the table with no block, which `isAdopting`
 * turns into notes: a branch may add a block or lack one main added.
 */
export const split = async ({ text, areas = AREAS, isAdopting = false, format = (_, source) => source }) => {
  const ts = loadTypeScript()
  const { items, names: declared } = readItems(ts, text)
  const inSuite = items.find(
    ({ kind, node }) => kind === "import" && node.moduleSpecifier.text.startsWith("./suite/")
  )
  if (inSuite !== undefined) {
    throw new Error(`${inSuite.place}: ${RUN_JS} is split already`)
  }
  const bare = items.find(({ kind, node }) => kind === "import" && node.importClause === undefined)
  if (bare !== undefined) {
    throw new Error(`${bare.place}: this import binds no name, so nothing says which file needs it`)
  }
  const notes = nameAreas(ts, items, areas, isAdopting)
  const users = usersOf(items)
  placeDeclarations(items, users)
  const groups = groupBlocks(ts, items, users, declared)

  /** The names of `owner` that a statement outside `area` uses. */
  const usedOutside = (owner) => users.get(owner).some(({ area }) => area !== owner.area)
  const written = (item, moved) => {
    const body = moved ? movedText(ts, text, item) : text.slice(item.from, item.end)
    if (item.kind !== "declaration" || item.area === RUN || !usedOutside(item)) {
      return body
    }
    // The first token follows the comments, whose length no edit changes.
    const at = item.node.getStart() - item.from
    return `${body.slice(0, at)}export ${body.slice(at)}`
  }

  const first = items.find(({ kind }) => kind !== "import")
  const lastImport = items.findLast(({ kind }) => kind === "import")
  if (first === undefined || (lastImport && items.indexOf(lastImport) > items.indexOf(first))) {
    throw new Error(`${RUN_JS}: every import must stand before the first other statement`)
  }

  const files = new Map()
  const fileFor = (area, top, parts, called = []) => {
    const members = items.filter((item) => item.kind !== "import" && item.area === area)
    const wanted = new Map()
    for (const member of members) {
      for (const [owner, names] of member.uses) {
        for (const name of names) {
          addTo(wanted, owner, name)
        }
      }
    }
    // `movedText` spells the suite's own path with `path`, which the statement may not have used.
    const pathImport = items.find(({ node }) => node.importClause?.name?.text === "path")
    if (area !== RUN && pathImport && members.some(({ node }) => readsOwnPath(ts, node))) {
      addTo(wanted, pathImport, "path")
    }
    const lines = []
    for (const item of items.filter(({ kind }) => kind === "import")) {
      if (wanted.has(item)) {
        lines.push(importText(ts, item.node, wanted.get(item), area !== RUN))
      }
    }
    const shared = [...wanted].filter(([owner]) => owner.kind !== "import" && owner.area !== area)
    const from = area === RUN ? "./suite/" : "./"
    if (shared.length > 0) {
      const names = shared.flatMap(([, used]) => [...used]).sort()
      lines.push(`import { ${names.join(", ")} } from "${from}${HARNESS}.js"`)
    }
    for (const [other, names] of called) {
      lines.push(`import { ${names.join(", ")} } from "${from}${other}.js"`)
    }
    files.set(fileOf(area), `${top}${lines.join("\n")}\n${parts.join("")}\n`)
  }

  const body = (item, moved) => {
    const own = written(item, moved)
    return own.startsWith("\n") ? own : `\n${own}`
  }
  const plain = (area) =>
    items
      .filter((item) => item.kind !== "import" && item.area === area && item.group === undefined)
      .map((item) => body(item, area !== RUN))
  const groupText = (group) => {
    const inner = group.items.map((item) => body(item, true)).join("")
    return `\n\nexport const ${group.name} = ${group.isAsync ? "async " : ""}() => {${inner}\n}`
  }

  fileFor(HARNESS, comment(areas[HARNESS].about), plain(HARNESS))
  for (const [area, { about }] of Object.entries(areas)) {
    const own = groups.filter((group) => group.area === area)
    if (own.length > 0) {
      fileFor(area, comment(about), [...plain(area), ...own.map(groupText)])
    }
  }

  // tests/run.js itself: what stays, with each group's call where its first block stood.
  const kept = items.flatMap((item) => {
    if (item.kind === "import") {
      return []
    }
    if (item.area === RUN) {
      return [body(item, false)]
    }
    return item.group?.blocks[0] === item
      ? [`\n${item.group.isAsync ? "await " : ""}${item.group.name}()`]
      : []
  })
  const calls = Object.keys(areas)
    .map((area) => [area, groups.filter((group) => group.area === area).map(({ name }) => name)])
    .filter(([, names]) => names.length > 0)
  const header = text.slice(0, items[0].node.getStart())
  fileFor(RUN, header, kept, calls)

  const formatted = await Promise.all(
    [...files].map(async ([name, source]) => [name, await format(name, source)])
  )
  return { files: new Map(formatted), notes }
}

/**
 * Rules whose fix Biome calls unsafe and only spells the same code out: a block
 * around a one-line branch, `.length > 0` for `.length`. Biome never read
 * `tests/run.js`, which is over its size limit, so the moved code still has them.
 */
const SPELLED_OUT = ["style/useBlockStatements", "style/useExplicitLengthCheck"]

/**
 * A formatter that runs the Biome of the checkout at `root` over one file's
 * text: the fixes of `SPELLED_OUT` first, then every safe fix and the format.
 */
const biomeAt = (root) => {
  const biome = path.join(root, "node_modules", ".bin", "biome")
  const pass = (args, name, source) =>
    new Promise((resolve, reject) => {
      const child = spawn(biome, [...args, "--write", `--stdin-file-path=${name}`], { cwd: root })
      const out = []
      const err = []
      child.stdout.on("data", (chunk) => out.push(chunk))
      child.stderr.on("data", (chunk) => err.push(chunk))
      child.on("error", reject)
      child.on("close", () => {
        const text = Buffer.concat(out).toString("utf8")
        // Biome exits 1 for a finding it cannot fix and still prints the file.
        if (text === "") {
          reject(new Error(`biome printed nothing for ${name}: ${Buffer.concat(err)}`))
        } else {
          resolve(text)
        }
      })
      child.stdin.end(source)
    })
  const spelledOut = ["lint", "--unsafe", ...SPELLED_OUT.map((rule) => `--only=${rule}`)]
  return async (name, source) => await pass(["check"], name, await pass(spelledOut, name, source))
}

/** `git` in `root`: its output, or a throw with what it wrote to stderr. */
const gitIn =
  (root) =>
  (...args) => {
    const ran = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 })
    if (ran.status !== 0) {
      throw new Error(`git ${args.join(" ")} failed: ${ran.stderr || ran.stdout || ran.error}`)
    }
    return ran.stdout
  }

/** The files the checkout at `root` holds of those the script writes. */
const suiteFilesIn = (root) => {
  const dir = path.join(root, SUITE_DIR)
  const parts = fs.existsSync(dir) ? fs.readdirSync(dir).map((name) => `${SUITE_DIR}/${name}`) : []
  return [RUN_JS, ...parts]
}

/** Writes `files` below `root`, and removes any other file of `tests/suite/`. */
const writeSuite = (root, files) => {
  for (const name of suiteFilesIn(root).filter((file) => !files.has(file))) {
    fs.rmSync(path.join(root, name))
  }
  fs.mkdirSync(path.join(root, SUITE_DIR), { recursive: true })
  for (const [name, text] of files) {
    fs.writeFileSync(path.join(root, name), text)
  }
}

/** The files where the checkout at `root` differs from the split of `tests/run.js` at `commit`. */
export const differences = async ({ root, commit, areas = AREAS, format = biomeAt(root) }) => {
  const text = gitIn(root)("show", `${commit}:${RUN_JS}`)
  const { files } = await split({ text, areas, format })
  const names = new Set([...files.keys(), ...suiteFilesIn(root)])
  return [...names].filter((name) => {
    const file = path.join(root, name)
    return !fs.existsSync(file) || fs.readFileSync(file, "utf8") !== files.get(name)
  })
}

/** The files where the suite `commit` holds differs, in text or in mode, from the split of `tests/run.js` at `before`. */
const notTheSplit = async ({ git, commit, before, areas, format }) => {
  const { files } = await split({ text: git("show", `${before}:${RUN_JS}`), areas, format })
  const modesAt = (at) =>
    new Map(
      git("ls-tree", "-r", "-z", at, "--", RUN_JS, `${SUITE_DIR}/`)
        .split("\0")
        .filter((entry) => entry !== "")
        .map((entry) => [entry.slice(entry.indexOf("\t") + 1), entry.slice(0, entry.indexOf(" "))])
    )
  const held = modesAt(commit)
  // The split writes over tests/run.js, which keeps its mode, and makes the rest.
  const modes = new Map([...files.keys()].map((name) => [name, "100644"])).set(
    RUN_JS,
    modesAt(before).get(RUN_JS)
  )
  return [...new Set([...files.keys(), ...held.keys()])].filter(
    (name) => held.get(name) !== modes.get(name) || git("show", `${commit}:${name}`) !== files.get(name)
  )
}

/**
 * Brings the branch checked out at `root` past `splitCommit`: merges the
 * commit before it, splits the branch's own `tests/run.js`, commits that, and
 * records `splitCommit` as merged without taking anything from it. That is
 * right only while the split commit holds the script's output and nothing
 * else, so one that changes another file, or whose suite is not the split of
 * its parent's `tests/run.js`, is refused. Biome's settings are the merged
 * ones by the time the two are compared. A failure after a merge without
 * conflict puts the branch back where it was. Gives the notes of the split.
 */
export const adopt = async ({ root, splitCommit, areas = AREAS, format = biomeAt(root) }) => {
  const git = gitIn(root)
  const dirty = git("status", "--porcelain")
  if (dirty !== "") {
    throw new Error(`the working tree is not clean, so nothing was changed:\n${dirty.trimEnd()}`)
  }
  // A merge whose resolution is what HEAD has leaves the tree clean, and the commit below would end it.
  if (fs.existsSync(path.resolve(root, git("rev-parse", "--git-path", "MERGE_HEAD").trim()))) {
    throw new Error("a merge is not finished here, so nothing was changed: commit it, or abort it")
  }
  const start = git("rev-parse", "HEAD").trim()
  const commit = git("rev-parse", "--verify", `${splitCommit}^{commit}`).trim()
  const before = git("rev-parse", "--verify", `${commit}^1`).trim()
  const others = git("diff", "--name-only", before, commit)
    .split("\n")
    .filter((name) => name !== "" && name !== RUN_JS && !name.startsWith(`${SUITE_DIR}/`))
  if (others.length > 0) {
    throw new Error(
      `${splitCommit} is not a split alone, and adopting it would drop its changes to ${others.join(", ")}`
    )
  }
  const isMerged = (of) =>
    spawnSync("git", ["merge-base", "--is-ancestor", of, "HEAD"], { cwd: root }).status === 0
  if (isMerged(commit)) {
    throw new Error(`this branch has ${splitCommit} already`)
  }
  if (!isMerged(before)) {
    const merged = spawnSync("git", ["merge", "--no-edit", before], { cwd: root, encoding: "utf8" })
    if (merged.status !== 0) {
      throw new Error(
        `merging ${before}, the commit before the split, stopped:\n${merged.stdout}${merged.stderr}` +
          "Resolve it, commit the merge, and run this again."
      )
    }
  }
  try {
    const differing = await notTheSplit({ git, commit, before, areas, format }).catch(({ message }) => [
      `every file (its parent does not split: ${message})`,
    ])
    if (differing.length > 0) {
      const settings = git("diff", "--name-only", before, "HEAD", "--", "biome.json", "biome-plugins").trim()
      const ownSettings =
        settings === ""
          ? ""
          : `\nThis branch changes ${settings.split("\n").join(", ")}, which may be the whole difference: the split is compared under this branch's settings.`
      throw new Error(
        `${splitCommit} is not what this copy of the script makes of ${RUN_JS} at its parent, and adopting it would drop what it has of its own in ${differing.join(", ")}${ownSettings}`
      )
    }
    const text = fs.readFileSync(path.join(root, RUN_JS), "utf8")
    const { files, notes } = await split({ text, areas, isAdopting: true, format })
    writeSuite(root, files)
    git("add", "--all", "--", RUN_JS, SUITE_DIR)
    git("commit", "--quiet", "-m", "test: split tests/run.js by area")
    git("merge", "--quiet", "-s", "ours", "--no-edit", commit)
    return notes
  } catch (error) {
    // The tree was clean, so all there is to lose is what this function wrote.
    git("reset", "--quiet", "--hard", start)
    throw new Error(`${error.message}\nThe branch is back at ${start}.`)
  }
}

const main = async ([mode, commit, ...rest]) => {
  const root = process.cwd()
  if (mode === "--adopt" && commit !== undefined && rest.length === 0) {
    const notes = await adopt({ root, splitCommit: commit })
    console.log([...notes, `${RUN_JS} is split, and ${commit} is merged`].join("\n"))
    return
  }
  if (mode === "--check" && commit === undefined) {
    const base = gitIn(root)("merge-base", "HEAD", "origin/main").trim()
    const differing = await differences({ root, commit: base })
    if (differing.length > 0) {
      throw new Error(`not what the split of ${RUN_JS} at ${base} gives: ${differing.join(", ")}`)
    }
    console.log(`the checkout is the split of ${RUN_JS} at ${base}`)
    return
  }
  if (mode !== undefined) {
    throw new Error("usage: node scripts/split-suite.mjs [--check | --adopt <commit>]")
  }
  const text = fs.readFileSync(path.join(root, RUN_JS), "utf8")
  const { files } = await split({ text, format: biomeAt(root) })
  writeSuite(root, files)
  for (const [name, source] of files) {
    console.log(`${name}: ${source.split("\n").length - 1} lines`)
  }
}

if (process.argv[1] !== undefined && fs.realpathSync(process.argv[1]) === import.meta.filename) {
  try {
    await main(process.argv.slice(2))
  } catch (error) {
    console.error(`split-suite: ${error.message}`)
    process.exitCode = 1
  }
}
