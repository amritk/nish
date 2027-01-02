/**
 * What the documentation runs: the playground, the page demos and the guide programs.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import {
  HAS_CLANG,
  NATIVE_RUN_LIMIT,
  NISH,
  WASI_SYSROOT,
  buildDir,
  check,
  dealtHere,
  only,
  root,
  shown,
  skip,
  spawnNish,
  picks,
} from "./harness.js"
import { checkNames as liveChecks } from "../playground/check.mjs"
import { phoneChecks } from "../playground/phone-test.mjs"

export const breakWebSections = () => {
  // ---- break-web: the game behind the docs hero terminal ---------------------------
  // docs/site/site.js imports docs/site/break/shell.mjs on the hero terminal's
  // first key, and the shell imports break.mjs when asked for the game;
  // examples/break-web/build.mjs builds that directory and it is committed.
  // tests/break-web/check.mjs runs the terminal, the shell and the page side
  // under Node with a fake DOM, plays the built module against break_core_wasm's
  // frame hashes, runs --check and its negatives, and prints a line per check.
  if (dealtHere("breakWeb")) {
    const res = spawnSync(process.execPath, [path.join(root, "tests", "break-web", "check.mjs"), NISH], {
      cwd: root,
      encoding: "utf8",
    })
    // The count is pinned, as game-page's is: a check that goes missing is caught.
    const BREAK_WEB_CHECKS = 158
    const lines = res.stdout.split("\n")
    const results = lines.filter((line) => line.startsWith("ok ") || line.startsWith("not ok "))
    const counted = lines.find((line) => line.startsWith("checks: "))
    check(
      "break-web: the checks ran to the end",
      res.status === 0 && counted === `checks: ${results.length}` && results.length === BREAK_WEB_CHECKS,
      shown(res)
    )
    for (const line of results) {
      const ok = line.startsWith("ok ")
      const rest = ok ? line.slice(3) : line.slice(7)
      const tab = rest.indexOf("\t")
      check(`break-web: ${tab < 0 ? rest : rest.slice(0, tab)}`, ok, tab < 0 ? "" : rest.slice(tab + 1))
    }
  }
}

export const guideJsonLinesSections = () => {
  if (!picks("guideJsonLines")) {
    return
  }
  // --- json-lines follow-up S1: the guide's parallel decode prints what it says ---
  // The guide checker compiles docs/guide/using-nish/json-lines.md's fences but
  // never runs them, so the line the "Decoding the records in parallel" example
  // says it prints could drift from what it does. This runs the page's own fence,
  // read from the page rather than copied, and holds stdout to that line.
  const guideJsonLines = !only || "guide_json_lines".includes(only) || "guide-json-lines".includes(only)
  if (guideJsonLines) {
    const page = path.join(root, "docs", "guide", "using-nish", "json-lines.md")
    const want = "1000 records, 10 bad, 200 empty"
    const fence = [
      ...fs.readFileSync(page, "utf8").matchAll(/^<!-- nish:ok((?: --?[\w-]+)*) -->\n```ts\n([\s\S]*?)```/gm),
    ].find((m) => m[2].includes("parallelFrom"))
    const lastLog = [...(fence?.[2] ?? "").matchAll(/^\s*console\.log\(.*$/gm)].at(-1)?.[0]
    const said = lastLog?.match(/\); \/\/ (.*)$/)?.[1]
    const saysWant = check(
      `guide_json_lines: json-lines.md has a nish:ok fence calling parallelFrom whose last log says "${want}"`,
      said === want,
      fence === undefined ? "no such fence" : `its last log is ${JSON.stringify(lastLog)}`
    )
    if (saysWant && !HAS_CLANG) {
      skip("guide_json_lines: needs clang to link the guide's example")
    } else if (saysWant) {
      const dir = path.join(buildDir, "guide_json_lines")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const src = path.join(dir, "main.ts")
      const exe = path.join(dir, "app")
      fs.writeFileSync(src, fence[2])
      const flags = fence[1].trim().split(/\s+/).filter(Boolean)
      const built = spawnNish([src, ...flags, "-o", dir + path.sep, "--link", exe], {
        cwd: root,
        encoding: "utf8",
        timeout: 300000,
      })
      const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", ...NATIVE_RUN_LIMIT }) : built
      check(
        `guide_json_lines: the guide's parallel decode example builds and prints "${want}"`,
        built.status === 0 && ran.status === 0 && ran.stdout === `${want}\n`,
        shown(ran)
      )
    }
  }

  // --- WP69: the JSON Schema page's programs print what the page shows ---
  // As above, the guide checker only compiles them. Every program of the page is
  // built and run here but the one that fetches its schema over the network. What
  // the page shows is read from the page: a comment is a line of output, `// true: why`
  // being the output `true`, and so is the literal a `console.log("…")` prints. What a
  // failing program would log, `compiled.error` or a line just before `return 1`, is not.
  if (!only || "guide_json_schema".includes(only) || "guide-json-schema".includes(only)) {
    const rel = "docs/guide/using-nish/json-schema.md"
    const text = fs.readFileSync(path.join(root, rel), "utf8")
    const programs = [...text.matchAll(/^<!-- nish:ok((?: --?[\w-]+)*) -->\n```ts\n([\s\S]*?)```/gm)]
      .map((m) => ({
        flags: m[1].trim().split(/\s+/).filter(Boolean),
        source: m[2],
        line: text.slice(0, m.index).split("\n").length + 1,
      }))
      .filter((p) => !p.source.includes('"nish/json-schema-http"'))
    const shownBy = (source) =>
      source.split("\n").flatMap((line, i, lines) => {
        if (line.includes("console.log(compiled.error);") || lines[i + 1]?.trim() === "return 1;") {
          return []
        }
        const said =
          /(?:^\s*|; )\/\/ (.*)$/.exec(line)?.[1] ?? /^\s*console\.log\("([^"\\]*)"\);$/.exec(line)?.[1]
        return said === undefined ? [] : [said.replace(/^(true|false): .*$/, "$1")]
      })
    // A fence the pattern above no longer matches would otherwise go unrun.
    const PROGRAMS = 6
    check(
      `guide_json_schema: ${rel} has at least ${PROGRAMS} programs that need no network`,
      programs.length >= PROGRAMS,
      `${programs.length} found`
    )
    if (!HAS_CLANG) {
      skip("guide_json_schema: needs clang to link the guide's programs")
    } else {
      const dir = path.join(buildDir, "guide_json_schema")
      fs.rmSync(dir, { recursive: true, force: true })
      // The files the page's file loader names: a schema, and one it refers to.
      fs.mkdirSync(path.join(dir, "schemas"), { recursive: true })
      fs.writeFileSync(
        path.join(dir, "schemas", "order.yaml"),
        "type: object\nproperties:\n  address:\n    $ref: address.yaml\n"
      )
      fs.writeFileSync(path.join(dir, "schemas", "address.yaml"), "type: string\nminLength: 1\n")
      for (const { flags, source, line } of programs) {
        const src = path.join(dir, `line_${line}.ts`)
        const exe = path.join(dir, `line_${line}`)
        fs.writeFileSync(src, source)
        const built = spawnNish([src, ...flags, "-o", `${exe}.out${path.sep}`, "--link", exe], {
          cwd: root,
          encoding: "utf8",
          timeout: 300000,
        })
        const ran =
          built.status === 0 ? spawnSync(exe, [], { cwd: dir, encoding: "utf8", ...NATIVE_RUN_LIMIT }) : built
        const want = shownBy(source)
        check(
          `guide_json_schema: ${rel}:${line} builds and prints what the page shows`,
          built.status === 0 &&
            ran.status === 0 &&
            want.length > 0 &&
            ran.stdout === want.map((said) => `${said}\n`).join(""),
          `the page shows:\n${want.join("\n")}\n${shown(ran)}`
        )
      }
    }
  }

  // --- WP61 S3: the guide's error-code table is std/json-typed.ts's exports ---
  // docs/guide/using-nish/typed-json.md has one numbered table of every
  // JSON_DECODE_* code. A code added, removed or renumbered in the module
  // without its row, or a row for a code the module does not export, fails.
  // The `$ref` section's own table gives no numbers, so it has no row here.
  if (!only || "guide_typed_json".includes(only) || "guide-typed-json".includes(only)) {
    const page = path.join(root, "docs", "guide", "using-nish", "typed-json.md")
    // The declaration is matched whatever its type and value are, so one that is
    // not a plain number is reported rather than passed over.
    const exported = [
      ...fs
        .readFileSync(path.join(root, "std", "json-typed.ts"), "utf8")
        .matchAll(/^export const (JSON_DECODE_\w+)[^=\n]*=\s*([^\n]*?);?[ \t]*(?:\/\/.*)?$/gm),
    ].map((m) => `${m[1]} ${m[2]}`)
    const rows = [...fs.readFileSync(page, "utf8").matchAll(/^\| `(JSON_DECODE_\w+)` \| (-?\d+) \|/gm)].map(
      (m) => `${m[1]} ${m[2]}`
    )
    const missing = exported.filter((code) => !rows.includes(code))
    const extra = rows.filter((code, i) => !exported.includes(code) || rows.indexOf(code) !== i)
    check(
      "guide_typed_json: typed-json.md's table has each JSON_DECODE_* code nish/json-typed exports once, with its number",
      exported.length > 0 && missing.length === 0 && extra.length === 0,
      `no row: ${missing.join(", ") || "none"}; not an export, or twice: ${extra.join(", ") || "none"}`
    )
  }
}

export const playgroundLlvmSections = () => {
  if (!picks("playgroundLlvm")) {
    return
  }
  // WP98 S6: playground/llvm/build.sh builds the playground's own clang and
  // wasm-ld from one pinned LLVM release with only the WebAssembly target, and a
  // hand-run workflow uploads them. Nothing here builds LLVM: the checks read the
  // script and the workflow, and each guard is run against a mutant that drops it.
  if (!only || "playground-llvm".includes(only)) {
    const llvmScriptRel = "playground/llvm/build.sh"
    const llvmWorkflowRel = ".github/workflows/playground-llvm.yml"
    // A shell script's commands with each backslash continuation joined.
    const shellCommands = (text) => text.replace(/\\\n\s*/g, " ").split("\n")
    const llvmScriptProblems = (text) => {
      const problems = []
      const releases = new Set(text.match(/\bllvmorg-\d+\.\d+\.\d+\b/g) ?? [])
      if (releases.size !== 1) {
        problems.push(`names ${releases.size} LLVM release tags, not one: ${[...releases].join(", ")}`)
      }
      if (!/^LLVM_RELEASE=llvmorg-\d+\.\d+\.\d+$/m.test(text)) {
        problems.push("has no LLVM_RELEASE=llvmorg-X.Y.Z pin")
      }
      if (
        !/^LLVM_RELEASE_COMMIT=[0-9a-f]{40}$/m.test(text) ||
        !/^WASI_PATCH_COMMIT=[0-9a-f]{40}$/m.test(text)
      ) {
        problems.push("does not pin the release's commit and the WASI patch commit by full hash")
      }
      if (!/rev-parse HEAD\^\)\n\s*if \[ "\$parent" != "\$LLVM_RELEASE_COMMIT" \]/.test(text)) {
        problems.push("does not refuse a patch whose parent is not the release's commit")
      }
      if (!/^WASI_SDK_SHA256=[0-9a-f]{64}$/m.test(text) || !/sha256sum -c/.test(text)) {
        problems.push("does not check the wasi-sdk archive against a pinned sha256")
      }
      const cmakes = shellCommands(text).filter((line) => /^\s*cmake -G /.test(line))
      const cross = cmakes.filter((line) => line.includes("-DCMAKE_TOOLCHAIN_FILE="))
      if (cross.length !== 1) {
        problems.push(`has ${cross.length} cross-compiling cmake configures, not one`)
      }
      for (const line of cmakes) {
        const targets = [...line.matchAll(/-DLLVM_TARGETS_TO_BUILD=(\S+)/g)].map((m) => m[1])
        if (targets.length !== 1 || targets[0] !== "WebAssembly") {
          problems.push(`a cmake configure sets LLVM_TARGETS_TO_BUILD to ${targets.join(", ") || "nothing"}`)
        }
      }
      if (/LLVM_EXPERIMENTAL_TARGETS_TO_BUILD/.test(text)) {
        problems.push("adds an experimental target")
      }
      return problems
    }
    const llvmWorkflowProblems = (text) => {
      const problems = []
      const on = /^on:\n((?: {2}.*\n|\n)*)/m.exec(text)?.[1] ?? ""
      const triggers = [...on.matchAll(/^ {2}([\w-]+):/gm)].map((m) => m[1])
      if (triggers.join(",") !== "workflow_dispatch") {
        problems.push(`runs on ${triggers.join(", ") || "nothing"}, not only workflow_dispatch`)
      }
      if (!/^\s+run: bash playground\/llvm\/build\.sh /m.test(text)) {
        problems.push("does not run playground/llvm/build.sh")
      }
      const upload =
        /uses: actions\/upload-artifact@[0-9a-f]{40}[^\n]*\n((?:\s{8,}.*\n)*)/.exec(text)?.[1] ?? ""
      for (const file of ["clang.wasm", "wasm-ld.wasm", "sizes.json"]) {
        if (!upload.includes(`/out/${file}`)) {
          problems.push(`does not upload ${file}`)
        }
      }
      if (!/^permissions:\n {2}contents: read$/m.test(text)) {
        problems.push("does not limit its token to contents: read")
      }
      return problems
    }

    const llvmScript = fs.readFileSync(path.join(root, llvmScriptRel), "utf8")
    const llvmWorkflow = fs.readFileSync(path.join(root, llvmWorkflowRel), "utf8")
    const scriptProblems = llvmScriptProblems(llvmScript)
    check(
      `playground-llvm: ${llvmScriptRel} pins one LLVM release and builds only the WebAssembly target`,
      scriptProblems.length === 0,
      scriptProblems.join("\n")
    )
    const workflowProblems = llvmWorkflowProblems(llvmWorkflow)
    check(
      `playground-llvm: ${llvmWorkflowRel} runs only by hand and uploads the build`,
      workflowProblems.length === 0,
      workflowProblems.join("\n")
    )

    // Each guard against the mutant it is for: the check above fails on every one.
    const scriptMutants = [
      [
        "a second release tag",
        (t) => t.replace("LLVM_RELEASE=llvmorg-", "# was llvmorg-21.1.8\nLLVM_RELEASE=llvmorg-"),
      ],
      ["no release pin", (t) => t.replace(/^LLVM_RELEASE=.*$/m, 'LLVM_RELEASE="$1"')],
      ["a branch for the patch", (t) => t.replace(/^WASI_PATCH_COMMIT=.*$/m, "WASI_PATCH_COMMIT=main")],
      ["no parent check", (t) => t.replace('if [ "$parent" != "$LLVM_RELEASE_COMMIT" ]', "if false")],
      ["no wasi-sdk checksum", (t) => t.replace("sha256sum -c", "true")],
      [
        "a second target",
        (t) =>
          t.replace(
            /(-B "\$work\/wasm"[\s\S]*?)-DLLVM_TARGETS_TO_BUILD=WebAssembly/,
            "$1-DLLVM_TARGETS_TO_BUILD=WebAssembly;X86"
          ),
      ],
      [
        "no target restriction on the cross build",
        (t) => t.replace(/(-B "\$work\/wasm"[\s\S]*?)\s*-DLLVM_TARGETS_TO_BUILD=WebAssembly \\\n/, "$1\n"),
      ],
      [
        "all targets on tablegen",
        (t) => t.replace("-DLLVM_TARGETS_TO_BUILD=WebAssembly", "-DLLVM_TARGETS_TO_BUILD=all"),
      ],
      [
        "an experimental target",
        (t) =>
          t.replace(
            "-DLLVM_TARGETS_TO_BUILD=WebAssembly",
            "-DLLVM_EXPERIMENTAL_TARGETS_TO_BUILD=X \\\n  -DLLVM_TARGETS_TO_BUILD=WebAssembly"
          ),
      ],
    ]
    const workflowMutants = [
      ["a push trigger", (t) => t.replace("  workflow_dispatch:\n", "  workflow_dispatch:\n  push:\n")],
      [
        "a schedule",
        (t) =>
          t.replace("  workflow_dispatch:\n", "  schedule:\n    - cron: '0 3 * * 1'\n  workflow_dispatch:\n"),
      ],
      ["no build step", (t) => t.replace("run: bash playground/llvm/build.sh", "run: echo")],
      ["no wasm-ld upload", (t) => t.replace(/^.*\/out\/wasm-ld\.wasm\n/m, "")],
      ["a write token", (t) => t.replace("contents: read", "contents: write")],
    ]
    const survivors = [
      ...scriptMutants.filter(([, mutate]) => {
        const mutant = mutate(llvmScript)
        return mutant === llvmScript || llvmScriptProblems(mutant).length === 0
      }),
      ...workflowMutants.filter(([, mutate]) => {
        const mutant = mutate(llvmWorkflow)
        return mutant === llvmWorkflow || llvmWorkflowProblems(mutant).length === 0
      }),
    ].map(([name]) => name)
    check(
      `playground-llvm: the script and workflow checks fail on each of ${scriptMutants.length + workflowMutants.length} mutants`,
      survivors.length === 0,
      `survived (or did not apply): ${survivors.join(", ")}`
    )
  }
}

export const playgroundSections = async () => {
  if (!picks("playground")) {
    return
  }
  // WP98 S2 (#2784): the playground's build in Node. `playground/pipeline.mjs`
  // takes a program from source to output with nish.wasm, YoWASP's clang and
  // wasm-ld, and web/wasi.mjs, and must print what `nish --profile wasi` builds
  // print under Node's WASI. Three parts:
  //
  // - its clang and wasm-ld flags are the driver's: read from scripts/build.sh's
  //   wasi link line, so a change there that the playground does not follow
  //   fails here by name;
  // - `playground/build.mjs` writes the assets a page downloads, and `--check`
  //   finds them equal to a fresh build;
  // - a fixed sample of the differential corpus and every playground example
  //   run through the pipeline, in one child bounded by its timeout, and each
  //   prints the stdout and exit status the reference build prints. An example
  //   that stops compiling fails here: its row has no output to match.
  //
  // The pipeline runs only where `npm ci --prefix playground` installed YoWASP
  // (CI's shard 1, which runs this section), with clang and a WASI sysroot to
  // build the runtime objects; anywhere else it is a counted skip.
  if (!only || "playground".includes(only)) {
    const name = "playground"
    const { COMPILE_FLAGS, LINK_FLAGS, PAGE_FLAGS } = await import(
      pathToFileURL(path.join(root, "playground", "pipeline.mjs")).href
    )

    // scripts/build.sh's non-debug wasi link, its continuations joined: the one
    // line that both compiles a program's IR and links it.
    const script = fs.readFileSync(path.join(root, "scripts", "build.sh"), "utf8").replace(/\\\n\s*/g, " ")
    const level = /^wasm_level=\(([^)]*)\)$/m.exec(script)
    const link = script
      .split("\n")
      .map((line) => line.trim())
      .find(
        (line) =>
          line.startsWith('"$CC" -Wno-override-module --target=wasm32-wasi') && line.includes("--strip-all")
      )
    check(
      `${name}: scripts/build.sh has its wasi link line and its wasm_level`,
      link !== undefined && level !== null,
      `link: ${link}\nwasm_level: ${level?.[0]}`
    )
    if (link !== undefined && level !== null) {
      const flags = link
        .split(/\s+/)
        .flatMap((word) => (word === '"${wasm_level[@]}"' ? level[1].split(/\s+/) : [word]))
        .filter((word) => word.startsWith("-") && !word.startsWith("--sysroot") && word !== "-o")
      const compile = flags.filter((word) => !word.startsWith("-Wl,"))
      const linked = flags.filter((word) => word.startsWith("-Wl,")).map((word) => word.slice("-Wl,".length))
      check(
        `${name}: pipeline.mjs's COMPILE_FLAGS are scripts/build.sh's wasi compile flags`,
        JSON.stringify(compile) === JSON.stringify(COMPILE_FLAGS),
        `build.sh: ${compile.join(" ")}\npipeline: ${COMPILE_FLAGS.join(" ")}`
      )
      check(
        `${name}: pipeline.mjs's LINK_FLAGS are scripts/build.sh's wasi -Wl, flags`,
        JSON.stringify(linked) === JSON.stringify(LINK_FLAGS),
        `build.sh: ${linked.join(" ")}\npipeline: ${LINK_FLAGS.join(" ")}`
      )
    }
    // The line's optional expansions add nothing to a default wasi build: a
    // default that grew one would be a flag the playground does not pass.
    for (const empty of ["tls", "wasm_simd", "wasm_lto"]) {
      check(
        `${name}: scripts/build.sh's ${empty} starts empty, as the playground's flags assume`,
        new RegExp(`^${empty}=\\(\\)$`, "m").test(script)
      )
    }

    const bundle = path.join(root, "playground", "node_modules", "@yowasp", "clang", "gen", "bundle.js")
    if (!HAS_CLANG || WASI_SYSROOT === undefined || !fs.existsSync(bundle)) {
      skip(
        `${name}: the pipeline needs clang, a WASI sysroot and YoWASP (npm ci --prefix playground); ` +
          `this host has clang ${HAS_CLANG}, sysroot ${WASI_SYSROOT ?? "none"}, YoWASP ${fs.existsSync(bundle)}`
      )
    } else {
      const dir = path.join(buildDir, "playground")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const dist = path.join(dir, "dist")
      const env = { ...process.env, WASI_SYSROOT }
      const builder = path.join(root, "playground", "build.mjs")
      const built = spawnSync("node", [builder, "--out", dist, "--nish", NISH], {
        cwd: root,
        encoding: "utf8",
        env,
        timeout: 900000,
      })
      check(`${name}: playground/build.mjs writes the assets`, built.status === 0, shown(built))
      const checked = spawnSync("node", [builder, "--check", "--out", dist, "--nish", NISH], {
        cwd: root,
        encoding: "utf8",
        env,
        timeout: 900000,
      })
      check(
        `${name}: playground/build.mjs --check finds them equal to a fresh build`,
        checked.status === 0,
        shown(checked)
      )

      // Every licence text the site owes, in it and whole. What is owed is read
      // from the packages, the sources and THIRD_PARTY_NOTICES.md, not from the
      // build: one text for each package npm installs for the page, by its
      // lockfile, and each that YoWASP's bundle says it holds; every text under
      // playground/licenses/, std/ and runtime/; nish's own; and, for each
      // shipped file "## Files" lists, the text its row names.
      const licenceProblems = (out) => {
        const playground = path.join(root, "playground")
        const served = fs.existsSync(path.join(out, "licenses"))
          ? fs
              .readdirSync(path.join(out, "licenses"), { recursive: true })
              .filter((file) => file.endsWith(".txt"))
          : []
        const textAt = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null)
        const problems = []
        const owe = (what, at, source) => {
          const want = textAt(source)
          if (want === null || want.trim() === "") {
            problems.push(`${what} is shipped, but there is no text at ${path.relative(root, source)}`)
          } else if (textAt(path.join(out, "licenses", at)) !== want) {
            problems.push(`licenses/${at} is not ${path.relative(root, source)}`)
          }
        }
        owe("nish", "nish.txt", path.join(root, "LICENSE"))
        const lock = JSON.parse(fs.readFileSync(path.join(playground, "package-lock.json"), "utf8"))
        const installed = Object.entries(lock.packages)
          .filter(([at, entry]) => at !== "" && entry.dev !== true)
          .map(([at]) => at.slice(at.lastIndexOf("node_modules/") + "node_modules/".length))
        const nested = [
          ...fs
            .readFileSync(bundle, "utf8")
            .matchAll(/^\/\/ (?:.*\/)?node_modules\/((?:@[^/\n]+\/)?[^/\n]+)\//gm),
        ].map((m) => m[1])
        if (nested.length === 0) {
          problems.push("YoWASP's bundle.js names none of the packages in it")
        }
        // Both sides name a package's text by its name, so two versions of one
        // would be served a single text.
        for (const repeated of new Set(installed.filter((entry, i) => installed.indexOf(entry) !== i))) {
          problems.push(`the lockfile installs ${repeated} twice, and only one of its texts is served`)
        }
        // A package's own text, or the copy here of one that carries none.
        for (const unique of new Set([...installed, ...nested])) {
          const own =
            unique === "@yowasp/clang" ? "llvm/LICENSE-yowasp-clang.txt" : `node_modules/${unique}/LICENSE`
          const at = `npm/${unique}.txt`
          owe(
            unique,
            at,
            path.join(playground, fs.existsSync(path.join(playground, own)) ? own : `licenses/${at}`)
          )
        }
        const ours = fs
          .readdirSync(path.join(playground, "licenses"), { recursive: true })
          .filter((file) => file.endsWith(".txt"))
        for (const file of ours) {
          owe(file, file, path.join(playground, "licenses", file))
        }
        for (const file of ["std", "runtime"].flatMap((folder) =>
          fs.readdirSync(path.join(root, folder), { recursive: true }).map((entry) => `${folder}/${entry}`)
        )) {
          if (path.basename(file).startsWith("LICENSE-")) {
            owe(file, `${file}.txt`, path.join(root, file))
          }
        }
        for (const file of fs.readdirSync(path.join(playground, "fonts"))) {
          if (file.startsWith("LICENSE-")) {
            owe(file, `fonts/${file}.txt`, path.join(playground, "fonts", file))
          }
        }
        // The table of what the playground ships says where each text is served,
        // so one dropped from playground/licenses/ is missed too.
        const notices = fs.readFileSync(path.join(root, "THIRD_PARTY_NOTICES.md"), "utf8")
        const table = (notices.split("\n## What the playground ships\n")[1] ?? "").split("\n## ")[0]
        const named = [...table.matchAll(/`((?:toolchain|npm|fonts)\/[^`<*]+\.txt)`/g)].map((m) => m[1])
        for (const file of named.filter((entry) => !served.includes(entry))) {
          problems.push(`THIRD_PARTY_NOTICES.md names licenses/${file}, which is not in the build`)
        }
        for (const file of served.filter(
          (entry) => entry.startsWith("toolchain/") && !named.includes(entry)
        )) {
          problems.push(`licenses/${file} is in no row of THIRD_PARTY_NOTICES.md`)
        }
        // A listed file ships as itself, or as the object built from it. Its
        // text is a file of licenses/, or the listed file, served whole.
        const listing = notices.split("\n## Files\n")[1] ?? ""
        const shipped = [...listing.matchAll(/^\| `([^`]+)` \|.*\| `([^`]+)` \|$/gm)].filter(
          ([, file]) =>
            fs.existsSync(path.join(out, file)) ||
            (file.startsWith("runtime/") &&
              file.endsWith(".c") &&
              fs.existsSync(path.join(out, file.replace(/\.c$/, ".o"))))
        )
        if (shipped.length === 0) {
          problems.push('no file under "## Files" in THIRD_PARTY_NOTICES.md is in the build')
        }
        for (const [, file, text] of shipped) {
          const want = textAt(path.join(root, text))
          if (
            want === null ||
            ![`licenses/${text}.txt`, text].some((at) => textAt(path.join(out, at)) === want)
          ) {
            problems.push(`${file} is shipped without ${text}`)
          }
        }
        const index = textAt(path.join(out, "licenses", "index.html")) ?? ""
        for (const file of served.filter((entry) => !index.includes(`href="./${entry}"`))) {
          problems.push(`licenses/index.html does not link ${file}`)
        }
        // The library ships every std/ module, and one listed as its own text
        // carries the licence in its header.
        const headed = [...listing.matchAll(/^\| `(std\/[^`]+\.ts)` \|.*\| `\1` \|$/gm)].map((m) => m[1])
        if (headed.length === 0) {
          problems.push('no std/ module under "## Files" is listed as its own text')
        }
        for (const file of headed) {
          if (!fs.existsSync(path.join(out, file)) || !index.includes(`href="../${file}"`)) {
            problems.push(`licenses/index.html does not link ${file}, or it is not in the build`)
          }
        }
        if (!(textAt(path.join(out, "index.html")) ?? "").includes('href="./licenses/"')) {
          problems.push("index.html does not link ./licenses/")
        }
        return problems
      }
      const owedProblems = licenceProblems(dist)
      check(
        `${name}: the built site holds the licence text of every package and copied file it ships, and links them`,
        owedProblems.length === 0,
        owedProblems.join("\n")
      )

      // The cache name must move with every file a Run downloads: a page that
      // kept its name across a std/ change would run the old library from a
      // returning visitor's cache. One file of each class the page downloads,
      // one byte each, in a copy of the build, put back before the next.
      const versionOf = (out) =>
        spawnSync("node", [builder, "--version", "--out", out], {
          cwd: root,
          encoding: "utf8",
          env,
          timeout: 60000,
        })
      const before = versionOf(dist)
      const edited = path.join(dir, "edited")
      fs.cpSync(dist, edited, { recursive: true })
      const firstIn = (sub) => {
        const folder = path.join(edited, sub)
        const file = fs.existsSync(folder)
          ? fs
              .readdirSync(folder)
              .sort()
              .find((entry) => fs.statSync(path.join(folder, entry)).isFile())
          : undefined
        return file === undefined ? path.join(folder, "missing") : path.join(folder, file)
      }
      const perturbed = [
        "nish.wasm",
        "manifest.json",
        "std/base64.ts",
        firstIn("runtime"),
        firstIn("lib"),
      ].map((file) => {
        const full = path.isAbsolute(file) ? file : path.join(edited, file)
        if (!fs.existsSync(full)) {
          return { file: path.relative(edited, full), result: null }
        }
        const original = fs.readFileSync(full)
        fs.appendFileSync(full, "\n")
        const result = versionOf(edited)
        fs.writeFileSync(full, original)
        return { file: path.relative(edited, full), result }
      })
      fs.rmSync(edited, { recursive: true, force: true })
      const bundled = fs.existsSync(path.join(dist, "build-worker.js"))
        ? fs.readFileSync(path.join(dist, "build-worker.js"), "utf8")
        : ""
      check(
        `${name}: changing one file of nish.wasm, the manifest, std/, runtime/ or lib/ changes PLAYGROUND_VERSION`,
        before.status === 0 &&
          /^[0-9a-f]{16}$/.test(before.stdout.trim()) &&
          bundled.includes(before.stdout.trim()) &&
          perturbed.every(
            ({ result }) =>
              result !== null && result.status === 0 && result.stdout.trim() !== before.stdout.trim()
          ),
        `${shown(before)}\n${perturbed.map(({ file, result }) => `${file}: ${result === null ? "missing" : shown(result)}`).join("\n")}`
      )

      // The sample: integers, i64, f64 under --number-mode, strings and
      // Unicode, arrays, argv, exit codes, a division by zero and a program of
      // several modules. Programs that read files are left out: a page has none.
      const corpus = path.join(root, "tests", "differential", "corpus")
      const sample = [
        "argv_words",
        "arr_sort_reverse",
        "bit_fnv1a",
        "exit_code",
        "f64_format",
        "f64_math",
        "i64_arith",
        "int_div_zero",
        "main_return_negative",
        "modules_basic",
        "str_methods",
        "str_unicode",
      ]
      const lines = (file) =>
        fs.existsSync(file)
          ? fs
              .readFileSync(file, "utf8")
              .split(/\s+/)
              .filter((word) => word !== "")
          : []
      const examples = path.join(root, "playground", "examples")
      const programs = [
        ...sample.map((program) => {
          const tree = path.join(corpus, program)
          const files = fs.existsSync(tree)
            ? Object.fromEntries(
                fs
                  .readdirSync(tree)
                  .filter((file) => file.endsWith(".ts"))
                  .map((file) => [file, fs.readFileSync(path.join(tree, file), "utf8")])
              )
            : { "main.ts": fs.readFileSync(`${tree}.ts`, "utf8") }
          return { name: program, files, args: lines(`${tree}.args`), argv: lines(`${tree}.argv`) }
        }),
        ...fs
          .readdirSync(examples)
          .filter((file) => file.endsWith(".ts"))
          .sort()
          .map((file) => ({
            name: `examples/${file}`,
            files: { "main.ts": fs.readFileSync(path.join(examples, file), "utf8") },
            args: [],
            argv: [],
          })),
      ]
      check(`${name}: playground/examples holds programs to run`, programs.length > sample.length)

      // One child runs every program through the pipeline and prints the
      // results as JSON; its timeout bounds the whole run.
      const runner = `
      import { readFileSync } from "node:fs"
      import { readFile } from "node:fs/promises"
      import { join } from "node:path"
      import { pathToFileURL } from "node:url"
      const [dist, pipeline, bundle] = process.argv.slice(1)
      const { createPipeline, PAGE_FLAGS } = await import(pathToFileURL(pipeline).href)
      const toolchain = await import(pathToFileURL(bundle).href)
      const asset = async (file) => {
        try {
          return new Uint8Array(await readFile(join(dist, file)))
        } catch {
          return null
        }
      }
      const compiler = new Uint8Array(await readFile(join(dist, "nish.wasm")))
      const run = await createPipeline({ compiler, toolchain, asset })
      const results = []
      for (const program of JSON.parse(readFileSync(0, "utf8"))) {
        const r = await run({ files: program.files, flags: [...PAGE_FLAGS, ...program.args], argv: program.argv })
        const errors = r.diagnostics.filter((d) => d.severity === "error")
        results.push({ name: program.name, stage: r.stage, status: r.status, stdout: r.stdout, stderr: r.stderr, errors })
      }
      process.stdout.write(JSON.stringify(results))
    `
      const ran = spawnSync(
        "node",
        ["--input-type=module", "-e", runner, dist, path.join(root, "playground", "pipeline.mjs"), bundle],
        { cwd: root, encoding: "utf8", input: JSON.stringify(programs), maxBuffer: 64 << 20, timeout: 900000 }
      )
      let results = []
      try {
        results = ran.status === 0 ? JSON.parse(ran.stdout) : []
      } catch {
        results = []
      }
      check(
        `${name}: the pipeline runs all ${programs.length} programs within its timeout`,
        results.length === programs.length,
        `signal ${ran.signal}\n${shown(ran)}`
      )

      for (const program of programs) {
        const got = results.find((result) => result.name === program.name)
        const own = path.join(dir, program.name.replace(/[/.]/g, "_"))
        fs.mkdirSync(own, { recursive: true })
        const single = program.name.startsWith("examples/")
          ? path.join(root, "playground", program.name)
          : path.join(corpus, `${program.name}.ts`)
        const entry = fs.existsSync(path.join(corpus, program.name))
          ? path.join(corpus, program.name, "main.ts")
          : single
        // Linked as `main`, so its argv[0] is the pipeline's: the entry's name.
        const reference = spawnNish(
          [entry, "--profile", "wasi", ...PAGE_FLAGS, ...program.args, "--link", path.join(own, "main")],
          { cwd: root, encoding: "utf8", env, maxBuffer: 64 << 20, timeout: 300000 }
        )
        const want =
          reference.status === 0
            ? spawnSync(
                "node",
                ["--no-warnings", path.join(root, "examples", "wasi-host.mjs"), "main", ...program.argv],
                {
                  cwd: own,
                  encoding: "utf8",
                  timeout: 60000,
                }
              )
            : null
        const detail =
          `reference: ${want === null ? `does not build\n${shown(reference)}` : shown(want)}\n` +
          `pipeline: ${got === undefined ? "no result" : JSON.stringify(got, null, 1)}`
        check(
          `${name}: ${program.name} runs through the pipeline`,
          got !== undefined && got.stage === "run" && want !== null,
          detail
        )
        check(
          `${name}: ${program.name} prints what nish --profile wasi's build prints, and exits alike`,
          got !== undefined && want !== null && got.stdout === want.stdout && got.status === want.status,
          detail
        )
      }
      // The WASI host's stdin contract: a reader that answers more bytes than
      // the read has room for fails that read (EINVAL), so stdin.ts sees its
      // input end and counts no line; a host that copied what fits would have
      // printed the first 256 bytes as a line.
      const contract = `
      import { readFile } from "node:fs/promises"
      import { join } from "node:path"
      import { pathToFileURL } from "node:url"
      const [dist, pipeline, bundle, source] = process.argv.slice(1)
      const { createBuilder, runModule, PAGE_FLAGS } = await import(pathToFileURL(pipeline).href)
      const toolchain = await import(pathToFileURL(bundle).href)
      const asset = async (file) => {
        try {
          return new Uint8Array(await readFile(join(dist, file)))
        } catch {
          return null
        }
      }
      const compiler = new Uint8Array(await readFile(join(dist, "nish.wasm")))
      const build = await createBuilder({ compiler, toolchain, asset })
      const built = await build({ files: { "main.ts": await readFile(source, "utf8") }, flags: PAGE_FLAGS })
      const feed = (answers) => () => answers.shift() ?? new Uint8Array(0)
      const kept = await runModule(built.wasm, { stdin: feed([new TextEncoder().encode("world\\n")]) })
      const over = await runModule(built.wasm, { stdin: feed([new Uint8Array(257).fill(120)]) })
      process.stdout.write(JSON.stringify({ kept, over }))
    `
      const contracted = spawnSync(
        "node",
        [
          "--input-type=module",
          "-e",
          contract,
          dist,
          path.join(root, "playground", "pipeline.mjs"),
          bundle,
          path.join(root, "playground", "examples", "stdin.ts"),
        ],
        { cwd: root, encoding: "utf8", maxBuffer: 64 << 20, timeout: 300000 }
      )
      let contractRuns = null
      try {
        contractRuns = contracted.status === 0 ? JSON.parse(contracted.stdout) : null
      } catch {
        contractRuns = null
      }
      check(
        `${name}: a stdin reader that answers more than the read's room fails the read, and one that keeps to it is read`,
        contractRuns !== null &&
          contractRuns.kept.stdout === "hello, world\n1 lines\n" &&
          contractRuns.over.stdout === "0 lines\n",
        `${shown(contracted)}`
      )

      // The page in headless Chromium, served by `build.mjs --serve` with the
      // COOP and COEP headers a host must send: a Run that prints, a refused
      // program's mark and terminal line, a line fed to a program that reads
      // stdin, Stop on a program that never ends, a share link that restores
      // its source and runs nothing, the layout at a laptop's and a phone's
      // size, a write longer than the page lets wait, and a program that prints
      // faster than the terminal reads. Every wait has a named deadline; a
      // missing browser fails here, it is not skipped (CI's shard 1 installs
      // Chromium for this section).
      const browserChecks = [
        "the server sends COOP and COEP, so the page is cross-origin isolated",
        "Run builds hello.ts and the terminal shows its output, the stage times and exit 0",
        "a type error marks the editor and prints a clickable main.ts:2 line",
        "clicking the main.ts:2 line moves the editor's cursor to line 2",
        "an async main lights the refusal note's NL2652 item with the compiler's message",
        "a line typed in the terminal reaches stdin.ts, and Ctrl-D ends its input",
        "Stop answers within a second for a program that never returns, and its worker closes",
        "hello.ts runs again after Stop",
        "a share link opened in a fresh page restores the source exactly",
        "a share link runs nothing: no worker starts and the terminal stays empty",
        "a malformed share link is refused in the status line and runs nothing",
        "at 1280x800 the toolbar, editor and terminal are in view and do not overlap",
        "at 390x844 the toolbar, editor and terminal are in view and do not overlap",
        "at 390x844 the terminal is below the editor",
        "a program that prints in an endless loop leaves the page answering, and Stop takes effect within a second",
        "a write longer than may wait to be shown reaches the terminal whole, an escape sequence across a cut included",
      ]
      const driver = String.raw`
      import { spawn } from "node:child_process"
      import { createRequire } from "node:module"
      const [builder, dist, pkg, list] = process.argv.slice(-4)
      const wanted = JSON.parse(list)
      const results = []
      const record = (name, ok, detail) => results.push({ name, ok: ok === true, detail: String(detail ?? "") })
      const report = () => process.stdout.write(JSON.stringify(results))
      // The whole drive has a deadline below the parent's spawnSync timeout,
      // so a hang still reports the checks it reached.
      const watchdog = setTimeout(() => {
        record("watchdog", false, "the browser checks did not finish within 840 s")
        report()
        // Chromium leaves with its pipe when this process exits.
        server?.kill()
        process.exit(1)
      }, 840000)
      const within = (what, ms, promise) => {
        let timer
        return Promise.race([
          promise,
          new Promise((_, fail) => {
            timer = setTimeout(() => fail(new Error(what + ": no answer within " + ms + " ms")), ms)
          }),
        ]).finally(() => clearTimeout(timer))
      }
      let server
      let browser
      try {
        const { chromium } = createRequire(pkg)("playwright")
        server = spawn("node", [builder, "--serve", "--port", "0", "--out", dist], { stdio: ["ignore", "pipe", "pipe"] })
        let said = ""
        server.stderr.on("data", (chunk) => { said += chunk })
        const url = await within("the server prints its URL", 30000, new Promise((found, fail) => {
          server.stdout.on("data", (chunk) => {
            said += chunk
            const match = /http:\/\/127\.0\.0\.1:\d+\//.exec(said)
            if (match) found(match[0])
          })
          server.on("exit", (code) => fail(new Error("the server exited " + code + ": " + said)))
        }))
        browser = await within("Chromium starts", 60000, chromium.launch())

        const open = async (context, hash = "") => {
          const page = await context.newPage()
          const requests = []
          const workers = []
          page.on("request", (request) => requests.push(request.url()))
          page.on("worker", (worker) => workers.push(worker.url()))
          await within("the page loads", 30000, page.goto(url + hash))
          await within("the page is ready", 30000, page.waitForSelector("body[data-ready=true]", { timeout: 30000 }))
          return { page, requests, workers }
        }
        const terminalText = (page) => page.evaluate(() => document.querySelector("#terminal .xterm-rows")?.innerText ?? "")
        const editorText = (page) =>
          page.evaluate(() => Array.from(document.querySelectorAll("#editor .cm-line"), (line) => line.textContent).join("\n"))
        const status = (page) => page.evaluate(() => document.getElementById("status").textContent)
        const waitFor = async (what, ms, page, test) => {
          const end = Date.now() + ms
          for (;;) {
            const seen = await terminalText(page)
            const line = await status(page)
            if (test(seen, line)) return seen
            if (Date.now() > end) {
              throw new Error(what + ": not within " + ms + " ms; the status reads " + JSON.stringify(line) + "; the terminal shows:\n" + seen)
            }
            await page.waitForTimeout(100)
          }
        }
        const setSource = async (page, source) => {
          await page.click("#editor .cm-content")
          await page.keyboard.press("ControlOrMeta+A")
          await page.keyboard.insertText(source)
          return editorText(page)
        }
        // xterm.js draws a write after the status line has changed, so an end
        // waits for its own line in the terminal too: a read before it can
        // miss the program's last output. The terminal has each status as it
        // stands, but for "refused: exit 1", which it has as
        // "compile failed: exit 1".
        const ended = (seen, line) =>
          /^(exit -?\d+|refused: .*|stopped|the build failed)$/.test(line) && seen.includes(line.replace(/^refused: /, " failed: "))
        const runAndWait = async (what, ms, page) => {
          await page.click("#run")
          return waitFor(what, ms, page, ended)
        }
        const attempt = async (names, body) => {
          try {
            await body()
          } catch (error) {
            for (const name of names) {
              if (!results.some((result) => result.name === name)) record(name, false, error.stack ?? error)
            }
          }
        }

        const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
        const { page } = await open(context)
        record(wanted[0], await page.evaluate(() => crossOriginIsolated), "crossOriginIsolated is false")

        await attempt([wanted[1]], async () => {
          const seen = await runAndWait("hello.ts's first Run, the toolchain's download included", 300000, page)
          record(
            wanted[1],
            seen.includes("hello, playground") && /compile \d+\.\ds · link \d+\.\ds/.test(seen) && /exit 0\s*$/.test(seen),
            seen
          )
        })

        await attempt([wanted[2], wanted[3]], async () => {
          const source = 'export const main = (): void => {\n  const x: number = "a"\n  console.log(x)\n}'
          const typed = await setSource(page, source)
          const seen = await runAndWait("the type error's build", 120000, page)
          const marks = await page.locator("#editor .cm-lintRange-error").count()
          record(wanted[2], typed === source && marks > 0 && /main\.ts:2:\d+ error NL\d{4,5}/.test(seen), "editor:\n" + typed + "\nmarks: " + marks + "\nterminal:\n" + seen)
          await page.click("#editor .cm-content")
          await page.keyboard.press("ControlOrMeta+End")
          const box = await page.evaluate(() => {
            const rows = document.querySelector("#terminal .xterm-rows")
            const walker = document.createTreeWalker(rows, NodeFilter.SHOW_TEXT)
            for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
              const at = node.textContent.indexOf("main.ts:2:")
              if (at >= 0) {
                const range = document.createRange()
                range.setStart(node, at)
                range.setEnd(node, at + "main.ts:2:".length)
                const rect = range.getBoundingClientRect()
                return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
              }
            }
            return null
          })
          if (box === null) throw new Error("no main.ts:2: text in the terminal")
          const before = await page.textContent("#editor .cm-activeLineGutter")
          await page.mouse.move(box.x, box.y)
          await page.waitForTimeout(300)
          await page.mouse.click(box.x, box.y)
          const end = Date.now() + 5000
          let line = before
          while (line !== "2" && Date.now() < end) {
            await page.waitForTimeout(100)
            line = await page.textContent("#editor .cm-activeLineGutter")
          }
          record(wanted[3], before !== "2" && line === "2", "the active line was " + before + ", then " + line)
        })

        await attempt([wanted[4]], async () => {
          await setSource(page, "export const main = async (): Promise<void> => {\n  console.log(1)\n}")
          await runAndWait("the async main's build", 120000, page)
          const item = page.locator("#refusals li[data-code=NL2652]")
          const hit = await item.evaluate((li) => li.classList.contains("hit"))
          const said = (await item.locator(".said").textContent().catch(() => "")) ?? ""
          record(wanted[4], hit && /main\.ts:1:\d+ \S/.test(said), "hit " + hit + ", said: " + said)
        })

        await attempt([wanted[5]], async () => {
          await page.selectOption("#examples", { label: "stdin.ts" })
          await page.click("#run")
          await waitFor("stdin.ts starts", 120000, page, (seen, line) => line === "running" || /^exit/.test(line))
          await page.click("#terminal")
          await page.keyboard.type("world")
          await page.keyboard.press("Enter")
          await page.keyboard.press("Control+D")
          const seen = await waitFor("stdin.ts answers and exits", 30000, page, ended)
          record(wanted[5], seen.includes("hello, world") && seen.includes("1 lines") && /exit 0\s*$/.test(seen), seen)
        })

        await attempt([wanted[6], wanted[7]], async () => {
          await setSource(page, "export const main = (): number => {\n  while (true) {}\n}")
          const started = page.waitForEvent("worker", { predicate: (worker) => /run-worker\.js/.test(worker.url()), timeout: 120000 })
          await page.click("#run")
          const runner = await within("the endless program's worker starts", 120000, started)
          const closed = new Promise((done) => runner.once("close", done))
          await waitFor("the endless program starts", 120000, page, (seen, line) => line === "running" || /^(exit|refused)/.test(line))
          await page.waitForTimeout(1000)
          const still = await status(page)
          // Timed in the page, from the click's dispatch to the status line's
          // change, so Playwright's click and this harness's 100 ms polling
          // are not counted against Stop.
          await page.evaluate(() => {
            const line = document.getElementById("status")
            const times = (window.stopTimes = {})
            document.getElementById("stop").addEventListener("click", () => (times.clicked = performance.now()), { capture: true, once: true })
            const watch = new MutationObserver(() => {
              if (line.textContent === "stopped") {
                times.shown = performance.now()
                watch.disconnect()
              }
            })
            watch.observe(line, { childList: true, characterData: true, subtree: true })
          })
          await page.click("#stop")
          await waitFor("Stop answers", 5000, page, (seen, line) => line === "stopped")
          const times = await page.evaluate(() => window.stopTimes)
          const took = typeof times.clicked === "number" && typeof times.shown === "number" ? Math.round(times.shown - times.clicked) : Infinity
          // The status line alone would pass with the worker left spinning:
          // Stop must end the worker itself. Chromium reports a terminated
          // busy worker closed about two seconds later; an unterminated one
          // never closes.
          const ended = await within("the run worker closes after Stop", 5000, closed).then(() => true, () => false)
          const idle = await page.evaluate(() => document.body.dataset.state)
          record(
            wanted[6],
            still === "running" && ended && took < 1000 && idle === "idle",
            "status before Stop: " + still + "; worker closed: " + ended + "; stopped in " + took + " ms; state " + idle
          )
          await page.selectOption("#examples", { label: "hello.ts" })
          const seen = await runAndWait("hello.ts after Stop", 120000, page)
          record(wanted[7], seen.includes("hello, playground") && /exit 0\s*$/.test(seen), seen)
        })

        await attempt([wanted[8], wanted[9]], async () => {
          const source = 'export const main = (): void => {\n  console.log("shared: é ✓ 🎈")\n}\n'
          const typed = await setSource(page, source)
          await page.click("#share")
          await within(
            "Share writes the link",
            5000,
            page.waitForFunction(() => location.hash.startsWith("#code=") && /link/.test(document.getElementById("status").textContent))
          )
          const hash = await page.evaluate(() => location.hash)
          const fresh = await browser.newContext({ viewport: { width: 1280, height: 800 } })
          const opened = await open(fresh, hash)
          await opened.page.waitForTimeout(1500)
          const restored = await editorText(opened.page)
          record(wanted[8], typed === source && restored === source && hash.startsWith("#code="), "hash " + hash.slice(0, 40) + "…\nrestored:\n" + restored)
          const ran = opened.requests.filter((request) => /worker\.js|nish\.wasm|yowasp\//.test(request))
          const shown = (await terminalText(opened.page)).trim()
          record(
            wanted[9],
            ran.length === 0 && opened.workers.length === 0 && shown === "" && /share link/.test(await status(opened.page)),
            "requests: " + ran.join(" ") + "\nworkers: " + opened.workers.join(" ") + "\nterminal: " + shown
          )
          const broken = await open(fresh, "#code=not!base64")
          await broken.page.waitForTimeout(500)
          const line = await status(broken.page)
          record(
            wanted[10],
            /showing hello\.ts/.test(line) && broken.workers.length === 0 && (await terminalText(broken.page)).trim() === "",
            "status: " + line + "\nworkers: " + broken.workers.join(" ")
          )
          await fresh.close()
        })

        for (const [width, height, names] of [
          [1280, 800, [wanted[11]]],
          [390, 844, [wanted[12], wanted[13]]],
        ]) {
          await attempt(names, async () => {
            const sized = await browser.newContext({ viewport: { width, height } })
            const { page: shown } = await open(sized)
            const boxes = {}
            for (const selector of [".toolbar", "#editor", "#terminal"]) {
              boxes[selector] = await shown.locator(selector).boundingBox()
            }
            const all = Object.values(boxes)
            const inView = all.every((b) => b !== null && b.width > 0 && b.height > 0 && b.x >= 0 && b.y >= 0 && b.x + b.width <= width + 0.5 && b.y + b.height <= height + 0.5)
            const apart = (a, b) => a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5 || a.y + a.height <= b.y + 0.5 || b.y + b.height <= a.y + 0.5
            const separate = inView && apart(all[0], all[1]) && apart(all[0], all[2]) && apart(all[1], all[2])
            const scrolls = await shown.evaluate(() => document.documentElement.scrollWidth > innerWidth)
            record(names[0], inView && separate && !scrolls, JSON.stringify(boxes) + " scrolls sideways: " + scrolls)
            if (names[1] !== undefined) {
              const below = inView && boxes["#terminal"].y >= boxes["#editor"].y + boxes["#editor"].height - 0.5
              record(names[1], below, JSON.stringify(boxes))
            }
            await sized.close()
          })
        }

        await attempt([wanted[15]], async () => {
          // Twice what may wait to be shown, so it ends only if the page wakes
          // the worker. Eight units repeat, so every cut at a multiple of 65536
          // falls at one place in them: after seven, and stderr's own five for
          // red, that is inside the colour sequence. Text the page put there
          // would end the sequence, and the rest of it would show.
          const lengthy = await browser.newContext({ viewport: { width: 1280, height: 800 } })
          const { page: long } = await open(lengthy)
          await setSource(
            long,
            'export const main = (): number => {\n  let text = "\\x1b[33mxyz"\n  for (let i = 0; i < 16; i++) {\n    text = text + text\n  }\n  console.error("startup" + text + "end")\n  return 0\n}'
          )
          const seen = await runAndWait("the long write", 60000, long)
          // The rows wrap wherever the terminal's width says.
          const flat = seen.replace(/\s/g, "")
          record(wanted[15], /^(xyz|yz|z)?(xyz){32,}endexit0$/.test(flat), seen)
          await lengthy.close()
        })

        // Last, on a page of its own: without the run worker's wait for the
        // terminal this page stops answering, and it must not take the checks
        // above with it.
        await attempt([wanted[14]], async () => {
          const flooded = await browser.newContext({ viewport: { width: 1280, height: 800 } })
          const { page: flood } = await open(flooded)
          await setSource(flood, 'export const main = (): number => {\n  while (true) {\n    console.log("x")\n  }\n}')
          await flood.click("#run")
          await waitFor("the endless print starts", 300000, flood, (seen, line) => line === "running" || /^(exit|refused)/.test(line))
          // The page answers a question only between its other work, so the
          // time it takes is the output queued ahead of it. A page the
          // program outruns falls further behind every second.
          let slowest = 0
          for (const end = Date.now() + 10000; Date.now() < end; ) {
            const asked = Date.now()
            await within("the page answers while the program prints", 5000, status(flood))
            slowest = Math.max(slowest, Date.now() - asked)
            await flood.waitForTimeout(250)
          }
          const still = await status(flood)
          // From the click's own timestamp, which is when the browser took it,
          // not when the page got round to it.
          await flood.evaluate(() => {
            const line = document.getElementById("status")
            const times = (window.stopTimes = {})
            document.getElementById("stop").addEventListener("click", (event) => (times.clicked = event.timeStamp), { capture: true, once: true })
            const watch = new MutationObserver(() => {
              if (line.textContent === "stopped") {
                times.shown = performance.now()
                watch.disconnect()
              }
            })
            watch.observe(line, { childList: true, characterData: true, subtree: true })
          })
          await within("the click on Stop", 5000, flood.click("#stop"))
          // Nothing the program printed may follow the line that says it stopped.
          const seen = await waitFor("Stop shows in the terminal", 5000, flood, (seen, line) => line === "stopped" && /x\s+stopped\s*$/.test(seen))
          const times = await flood.evaluate(() => window.stopTimes)
          const took = Math.round(times.shown - times.clicked)
          record(
            wanted[14],
            still === "running" && slowest < 1000 && took < 1000,
            "status before Stop: " + still + "; slowest answer " + slowest + " ms; stopped in " + took + " ms\n" + seen
          )
        })
      } catch (error) {
        record("the browser checks run", false, error.stack ?? error)
      } finally {
        await browser?.close().catch(() => {})
        server?.kill()
        clearTimeout(watchdog)
        report()
      }
    `
      // One check for each name in `names`, from the results a driver printed as
      // JSON. A name nobody asked for fails, and so does one answered twice:
      // the second answer would hide the first.
      const reportDriver = (prefix, run, names) => {
        let answers
        try {
          answers = JSON.parse(run.stdout)
        } catch {
          answers = []
        }
        for (const failed of answers.filter((result) => !names.includes(result.name))) {
          check(`${name}: ${prefix}${failed.name}`, false, failed.detail)
        }
        for (const wanted of names) {
          const [got, ...more] = answers.filter((result) => result.name === wanted)
          let detail = got?.detail
          if (got === undefined) {
            detail = `the driver gave no answer: signal ${run.signal}\n${shown(run)}`
          } else if (more.length > 0) {
            detail = `the driver answered ${more.length + 1} times`
          }
          check(`${name}: ${prefix}${wanted}`, got?.ok === true && more.length === 0, detail)
        }
      }
      const driven = spawnSync(
        "node",
        [
          "--input-type=module",
          "-e",
          driver,
          builder,
          dist,
          path.join(root, "playground", "package.json"),
          JSON.stringify(browserChecks),
        ],
        { cwd: root, encoding: "utf8", env, maxBuffer: 64 << 20, timeout: 900000 }
      )
      reportDriver("Chromium: ", driven, browserChecks)

      // The phone test page: what it draws, and what its touches and its hidden
      // text box do to the text (tests/playground/phone-test.mjs).
      const phone = spawnSync("node", [path.join(root, "tests/playground/phone-test.mjs"), builder, dist], {
        cwd: root,
        encoding: "utf8",
        env,
        maxBuffer: 64 << 20,
        timeout: 300000,
      })
      reportDriver("the phone test: ", phone, phoneChecks)

      // Errors without pressing Run: what the check worker answers and downloads,
      // and when the page asks it (tests/playground/check.mjs).
      const live = spawnSync("node", [path.join(root, "tests/playground/check.mjs"), builder, dist, bundle], {
        cwd: root,
        encoding: "utf8",
        env,
        maxBuffer: 64 << 20,
        timeout: 300000,
      })
      reportDriver("the live check: ", live, liveChecks)

      // The share link's caps, read in Node from the page's own module: a hash
      // past its length cap, a small link that inflates past the source cap,
      // and bytes that are not UTF-8 are each refused, and Share writes no link
      // its load would refuse. Each hash here would decode to text if its guard
      // were gone, so each check fails without the guard it names.
      const shareProbe = String.raw`
      const { decodeShare, encodeShare } = await import(process.argv.at(-1))
      const deflate = async (bytes) => {
        const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))
        const out = new Uint8Array(await new Response(stream).arrayBuffer())
        let binary = ""
        for (const byte of out) binary += String.fromCharCode(byte)
        return "#code=" + btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
      }
      // Text deflate cannot shrink: 200 KiB of letters drawn at random, under
      // the source cap, whose link is longer than the hash cap.
      const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-"
      let noisy = ""
      for (let i = 0; i < 200 * 1024; i++) noisy += letters[Math.floor(Math.random() * 64)]
      const source = ["export const main = (): number => {", '  console.log("é ✓")', "  return 0", "}", ""].join("\n")
      const answers = {
        roundTrip: await decodeShare(await encodeShare(source)),
        long: await decodeShare(await deflate(new TextEncoder().encode(noisy))),
        bomb: await decodeShare(await deflate(new TextEncoder().encode("a".repeat(1 << 20)))),
        notText: await decodeShare(await deflate(new Uint8Array([0x66, 0xff, 0x66]))),
        writesLong: await encodeShare(noisy),
        writesBig: await encodeShare("a".repeat(300 * 1024)),
        source,
      }
      process.stdout.write(JSON.stringify(answers))
    `
      const probed = spawnSync(
        "node",
        [
          "--input-type=module",
          "-e",
          shareProbe,
          pathToFileURL(path.join(root, "playground", "page", "share.mjs")).href,
        ],
        { cwd: root, encoding: "utf8", maxBuffer: 16 << 20, timeout: 60000 }
      )
      let share = null
      try {
        share = JSON.parse(probed.stdout)
      } catch {
        share = null
      }
      const shareDetail =
        share === null ? `signal ${probed.signal}\n${shown(probed)}` : JSON.stringify(share).slice(0, 400)
      check(
        `${name}: a share link carries a source with non-ASCII text back exactly`,
        share !== null && share.roundTrip?.source === share.source,
        shareDetail
      )
      check(
        `${name}: a share link longer than the hash cap is refused before it is inflated`,
        share !== null && /longer than/.test(share.long?.error ?? ""),
        shareDetail
      )
      check(
        `${name}: a small share link that inflates past 256 KiB is refused`,
        share !== null && /inflates past 256 KiB/.test(share.bomb?.error ?? ""),
        shareDetail
      )
      check(
        `${name}: a share link whose bytes are not UTF-8 is refused`,
        share !== null && /not UTF-8/.test(share.notText?.error ?? ""),
        shareDetail
      )
      check(
        `${name}: Share writes no link for a source past either cap`,
        share !== null && share.writesLong === null && share.writesBig === null,
        shareDetail
      )

      // The serve mode answers only files under its directory: an encoded
      // slash walks out of it once decoded, to a file beside it and to a
      // directory whose name only starts with its name. Both are written
      // here, so a 404 means the guard held, not that the file was missing.
      fs.writeFileSync(path.join(dir, "beside.txt"), "beside\n")
      fs.mkdirSync(path.join(dir, "dist-beside"), { recursive: true })
      fs.writeFileSync(path.join(dir, "dist-beside", "beside.txt"), "beside\n")
      const serveProbe = String.raw`
      const { spawn } = await import("node:child_process")
      const { get } = await import("node:http")
      const [builder, dist] = process.argv.slice(-2)
      const server = spawn("node", [builder, "--serve", "--port", "0", "--out", dist], { stdio: ["ignore", "pipe", "inherit"] })
      const deadline = (what, ms, promise) => {
        let timer
        return Promise.race([promise, new Promise((_, no) => {
          timer = setTimeout(() => no(new Error(what + " took over " + ms + " ms")), ms)
        })]).finally(() => clearTimeout(timer))
      }
      try {
        const origin = await deadline(
          "the server's address",
          30000,
          new Promise((ok) => server.stdout.on("data", (data) => {
            const found = /serving (http:\/\/[^/\s]+)\//.exec(String(data))
            if (found) ok(found[1])
          }))
        )
        const status = (target) =>
          deadline(target, 10000, new Promise((ok, no) => get(origin + target, (response) => {
            response.resume()
            ok(response.statusCode)
          }).on("error", no)))
        const answers = {
          page: await status("/index.html"),
          beside: await status("/..%2fbeside.txt"),
          prefix: await status("/..%2fdist-beside%2fbeside.txt"),
        }
        process.stdout.write(JSON.stringify(answers))
      } finally {
        server.kill()
      }
    `
      const served = spawnSync("node", ["--input-type=module", "-e", serveProbe, builder, dist], {
        cwd: root,
        encoding: "utf8",
        timeout: 60000,
      })
      let serveAnswers = null
      try {
        serveAnswers = JSON.parse(served.stdout)
      } catch {
        serveAnswers = null
      }
      check(
        `${name}: the serve mode answers a file under its directory and 404s a path that leaves it`,
        serveAnswers !== null &&
          serveAnswers.page === 200 &&
          serveAnswers.beside === 404 &&
          serveAnswers.prefix === 404,
        serveAnswers === null ? `signal ${served.signal}\n${shown(served)}` : JSON.stringify(serveAnswers)
      )

      // The deployed site: a Cloudflare Worker serves dist/ with dist/_headers,
      // joins what two matching rules give one header, answers a missing path
      // with 404.html (playground/wrangler.jsonc), and refuses a file over
      // 25 MiB. `/` and a path with no file are asked for as well as each file.
      const { headersFor, parseHeaders } = await import("../../examples/gfx/demos/headers.mjs")
      const headersFile = path.join(dist, "_headers")
      const headerRules = fs.existsSync(headersFile) ? parseHeaders(fs.readFileSync(headersFile, "utf8")) : []
      const shipped = fs
        .readdirSync(dist, { recursive: true })
        .map((file) => file.split(path.sep).join("/"))
        .filter((file) => fs.statSync(path.join(dist, file)).isFile())
      const sitePaths = ["/", "/no/such/path", ...shipped.map((file) => `/${file}`)]
      const notIsolated = sitePaths.filter((pathname) => {
        const headers = headersFor(headerRules, pathname)
        return (
          headers.get("cross-origin-opener-policy")?.join() !== "same-origin" ||
          headers.get("cross-origin-embedder-policy")?.join() !== "require-corp"
        )
      })
      check(
        `${name}: dist/_headers gives every path COOP same-origin and COEP require-corp`,
        shipped.length > 100 && notIsolated.length === 0,
        `${shipped.length} files, ${headerRules.length} rules\nwithout both: ${notIsolated.slice(0, 10).join(" ")}`
      )
      // No name in dist/ carries a hash, so a file a browser keeps without
      // asking could reach a page from another build.
      const badlyCached = sitePaths.filter(
        (pathname) => headersFor(headerRules, pathname).get("cache-control")?.join(" | ") !== "no-cache"
      )
      check(
        `${name}: dist/_headers gives every path one Cache-Control, which revalidates`,
        shipped.length > 100 && badlyCached.length === 0,
        `not exactly "no-cache": ${badlyCached.slice(0, 10).join(" ")}`
      )
      const tooLarge = shipped.filter((file) => fs.statSync(path.join(dist, file)).size > 25 * 1024 * 1024)
      check(
        `${name}: no file of dist/ is over the 25 MiB Cloudflare takes`,
        shipped.length > 100 && tooLarge.length === 0,
        `over: ${tooLarge.map((file) => `${file} (${fs.statSync(path.join(dist, file)).size})`).join(" ")}`
      )
      check(
        `${name}: dist/ has the 404.html a missing path is answered with`,
        shipped.includes("404.html"),
        `top level: ${shipped.filter((file) => !file.includes("/")).join(" ")}`
      )

      // --check is what says a dist/ is stale: one byte of one file, its length
      // kept, must be enough, and the answer must name the file.
      const stale = path.join(dir, "stale")
      fs.cpSync(dist, stale, { recursive: true })
      const stalePiece = path.join(stale, "std", "base64.ts")
      const staleBytes = fs.readFileSync(stalePiece)
      staleBytes[0] ^= 1
      fs.writeFileSync(stalePiece, staleBytes)
      const staleCheck = spawnSync("node", [builder, "--check", "--out", stale, "--nish", NISH], {
        cwd: root,
        encoding: "utf8",
        env,
        timeout: 900000,
      })
      fs.rmSync(stale, { recursive: true, force: true })
      check(
        `${name}: playground/build.mjs --check exits 1 on a dist/ with one byte changed, and names the file`,
        staleCheck.status === 1 && staleCheck.stderr.includes("std/base64.ts: differs from a fresh build"),
        shown(staleCheck)
      )

      // --serve answers as the deployed site does: with _headers' headers, on a
      // file and on a missing path.
      const headerProbe = String.raw`
      const { spawn } = await import("node:child_process")
      const [builder, dist] = process.argv.slice(-2)
      const server = spawn("node", [builder, "--serve", "--port", "0", "--out", dist], { stdio: ["ignore", "pipe", "inherit"] })
      try {
        const origin = await new Promise((ok, no) => {
          setTimeout(() => no(new Error("no address within 30 s")), 30000).unref()
          server.stdout.on("data", (data) => {
            const found = /serving (http:\/\/[^/\s]+)\//.exec(String(data))
            if (found) ok(found[1])
          })
        })
        const answers = {}
        for (const target of ["/index.html", "/no/such/path"]) {
          const response = await fetch(origin + target, { signal: AbortSignal.timeout(10000) })
          await response.arrayBuffer()
          answers[target] = Object.fromEntries(response.headers)
        }
        process.stdout.write(JSON.stringify(answers))
      } finally {
        server.kill()
      }
    `
      const headered = spawnSync("node", ["--input-type=module", "-e", headerProbe, builder, dist], {
        cwd: root,
        encoding: "utf8",
        timeout: 60000,
      })
      let headerAnswers
      try {
        headerAnswers = JSON.parse(headered.stdout)
      } catch {
        headerAnswers = null
      }
      const unserved = ["/index.html", "/no/such/path"].flatMap((target) =>
        [...headersFor(headerRules, target)]
          .filter(([header, values]) => headerAnswers?.[target]?.[header] !== values.join(", "))
          .map(([header]) => `${target} ${header}`)
      )
      check(
        `${name}: the serve mode sends the headers dist/_headers gives a path`,
        headerAnswers !== null && headerRules.length > 0 && unserved.length === 0,
        headerAnswers === null
          ? `signal ${headered.signal}\n${shown(headered)}`
          : `not sent: ${unserved.join(", ")}`
      )
    }
  }
}
