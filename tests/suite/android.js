/**
 * Programs built for Android: the IR of the two triples, the builds that are
 * refused, the runtime's compact range where an app's Java heap already is,
 * and `tests/link/android_programs` run beside their native builds.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { withAllowPanics } from "../allow-panics.js"
import { defaultJobs, pool, run } from "../pool.js"
import {
  NISH,
  RUNTIME_C,
  buildDir,
  check,
  dealtHere,
  has,
  linkDir,
  root,
  runNative,
  shown,
  skip,
  spawnNish,
} from "./harness.js"

const ARM64 = "aarch64-linux-android"
const X64 = "x86_64-linux-android"

/** Where an NDK keeps its clang on a Linux machine. */
const ndkBin = (ndk) => path.join(ndk, "toolchains", "llvm", "prebuilt", "linux-x86_64", "bin")

/** The NDK `scripts/fetch-android.sh` installs, which is the release this section tests. */
const FETCHED_NDK = path.join(root, "build", "android", "ndk")

/** How long one compile, link or script may take before it is a failure rather than a hung shard. */
const LIMIT = 300_000

/** What a failed run says: how it was killed when it was, else its status and streams. */
const told = (r) => r.death ?? shown(r)

/** Tools this section lacks: a skip on a contributor's machine, and a failure in CI, which installs them all. */
const unmet = (text) => {
  if (process.env.GITHUB_ACTIONS === "true") {
    check(text, false, "CI installs these, and a skip there would read as a pass nobody ran")
  } else {
    skip(text)
  }
}

/** The units an Android build leaves out, as `scripts/build.sh` does: they call what Android has no answer to. */
const LEFT_OUT = ["runtime/runtime-sandbox.c", "runtime/runtime-shm.c"]

/**
 * The programs of `tests/link/android_programs`, and what each covers. They
 * sit one directory deeper than the walk of `tests/link` looks, because each
 * is built twice and its native run is the expected output.
 */
const PROGRAMS = {
  hashing: "Map and Set, with their hash seeded before main",
  floats: "floats printed, parsed and rounded",
  files: "files written, renamed, listed and missed",
  threads: "scoped threads, and compact objects read on them",
  sockets: "async sockets on loopback",
  sqlite: "a SQLite database written and opened again",
  panic: "a panic's text and exit status",
}

/** Builds every module under `dir`, and gives the IR of the main one. */
const irOf = (dir, source, flags) => {
  fs.mkdirSync(dir, { recursive: true })
  const file = path.join(dir, "main.ts")
  fs.writeFileSync(file, source)
  const r = spawnNish([file, "-o", `${dir}/ir/`, ...flags], {
    cwd: root,
    encoding: "utf8",
    timeout: LIMIT,
  })
  return { r, ll: r.status === 0 ? fs.readFileSync(path.join(dir, "ir", "main.ll"), "utf8") : "" }
}

/** The IR an Android build differs in, which needs no NDK to look at. */
const checkIr = (dir) => {
  const compact = `import { Compact } from "nish:compact"
class Cell implements Compact {
  next: Cell | null = null
}
export const chain = (): Cell => {
  const c = new Cell()
  c.next = new Cell()
  return c
}
export const main = (): i32 => (chain().next === null ? 1 : 0)
`
  for (const triple of [ARM64, X64]) {
    const { r, ll } = irOf(path.join(dir, `compact-${triple}`), compact, ["--target", triple])
    check(
      `android: a compact reference for ${triple} is an offset from the base the runtime chose`,
      ll.includes("@nish_ref_base = external global i8*") && ll.includes("load i8*, i8** @nish_ref_base"),
      shown(r) + ll.slice(0, 2000)
    )
  }
  const wide = `declare function level(): i8
export const main = (): i32 => toI32(level())
`
  for (const [triple, says] of [
    [ARM64, "declare i8 @level()"],
    [X64, "declare signext i8 @level()"],
  ]) {
    const { r, ll } = irOf(path.join(dir, `narrow-${triple}`), wide, ["--target", triple])
    check(
      `android: a small result from C on ${triple} is read as clang gives it`,
      ll.includes(says),
      shown(r) + ll
    )
  }
}

/** The builds the CLI refuses for Android, each with exit 2, its words and no file written. */
const checkRefusals = (dir, env) => {
  const exe = path.join(dir, "refused")
  const probe = path.join(linkDir, "android_programs", "platform", "main.ts")
  const noNdk = path.join(dir, "empty-ndk")
  fs.mkdirSync(noNdk, { recursive: true })
  for (const [what, flags, says, over] of [
    [
      "--sandbox",
      ["--sandbox", "--link", exe],
      `--sandbox confines a Linux process and is not supported on ${ARM64}, where Android confines each app itself, so build without --sandbox`,
    ],
    [
      "--lib",
      ["--lib", "static", "--link", exe, "--emit-header", `${exe}.h`],
      `--lib does not write a library for ${ARM64} yet`,
    ],
    [
      "a link with no NDK",
      ["--link", exe],
      `--link --target ${ARM64} needs the Android NDK: set ANDROID_NDK_HOME to its directory, or, in a checkout of nish, fetch it with \`sh scripts/fetch-android.sh --accept-licenses\`, which accepts Google's licence; ${noNdk} holds no toolchains/llvm/prebuilt/linux-x86_64/bin/clang`,
      { ANDROID_NDK_HOME: noNdk },
    ],
  ]) {
    const r = spawnSync(
      NISH,
      withAllowPanics(NISH, [probe, "-o", `${dir}/refused-ir/`, "--target", ARM64, ...flags]),
      {
        cwd: root,
        encoding: "utf8",
        env: { ...env, ...over },
        timeout: LIMIT,
      }
    )
    check(
      `android: ${what} is refused with exit 2 and its reason`,
      r.status === 2 && r.stderr.includes(says) && !fs.existsSync(exe),
      shown(r)
    )
  }
  // A compiler with no package beside it has no directory to have looked for the NDK in.
  const alone = path.join(dir, "alone")
  fs.mkdirSync(alone)
  fs.copyFileSync(NISH, path.join(alone, "nish"))
  fs.copyFileSync(probe, path.join(alone, "main.ts"))
  const { ANDROID_NDK_HOME: _, ...unset } = env
  const lone = spawnSync(
    path.join(alone, "nish"),
    withAllowPanics(NISH, ["main.ts", "--link", exe, "--target", ARM64]),
    { cwd: alone, encoding: "utf8", timeout: LIMIT, env: unset }
  )
  check(
    "android: a link with no NDK and no package says where the package was looked for",
    lone.status === 2 &&
      lone.stderr.includes("there is no package root to look for a fetched one in (looked in ") &&
      !lone.stderr.includes("build/android/ndk"),
    shown(lone)
  )
  // A run path comes from the program's package, and the refusal is made before
  // any tool of the NDK runs, so an NDK with an empty compiler shows it.
  const place = path.join(dir, "rpath")
  const bin = ndkBin(path.join(place, "ndk"))
  fs.mkdirSync(bin, { recursive: true })
  fs.writeFileSync(path.join(bin, "clang"), "", { mode: 0o755 })
  fs.writeFileSync(
    path.join(place, "package.json"),
    JSON.stringify({ name: "phone", nish: { link: { rpath: ["$ORIGIN/lib"] } } })
  )
  fs.copyFileSync(probe, path.join(place, "main.ts"))
  const rpath = spawnSync(NISH, withAllowPanics(NISH, ["main.ts", "--link", exe, "--target", ARM64]), {
    cwd: place,
    encoding: "utf8",
    timeout: LIMIT,
    env: { ...env, ANDROID_NDK_HOME: path.join(place, "ndk") },
  })
  check(
    "android: a package's run path is refused with exit 1 and its reason",
    rpath.status === 1 &&
      rpath.stderr.includes("`$ORIGIN/lib` is a run path, which a static Android binary does not have") &&
      !fs.existsSync(exe),
    shown(rpath)
  )
  const window = spawnSync(
    NISH,
    withAllowPanics(NISH, [
      "examples/gfx/clear.ts",
      "-o",
      `${dir}/window-ir/`,
      "--link",
      exe,
      "--target",
      ARM64,
    ]),
    {
      cwd: root,
      encoding: "utf8",
      env: { ...env, ANDROID_NDK_HOME: path.join(place, "ndk") },
      timeout: LIMIT,
    }
  )
  check(
    "android: a program with a window is refused, with nothing linked",
    window.status === 3 &&
      window.stderr.includes("a program with a window is not supported on Android") &&
      !fs.existsSync(exe),
    shown(window)
  )
  const licence = spawnSync("sh", ["scripts/fetch-android.sh", "--force"], {
    cwd: root,
    encoding: "utf8",
    env,
    timeout: LIMIT,
  })
  check(
    "android: the fetch stops before any download until Google's licence is accepted",
    licence.status === 1 &&
      licence.stderr.includes("https://developer.android.com/studio/terms") &&
      licence.stderr.includes("--accept-licenses"),
    shown(licence)
  )
  // The script works in the directory above its own, so a copy in an empty tree
  // installs nothing here, and a curl that answers one byte stands for a
  // download that was replaced.
  const forged = path.join(dir, "forged")
  fs.mkdirSync(path.join(forged, "scripts"), { recursive: true })
  fs.mkdirSync(path.join(forged, "bin"))
  fs.copyFileSync(path.join(root, "scripts/fetch-android.sh"), path.join(forged, "scripts/fetch-android.sh"))
  fs.writeFileSync(
    path.join(forged, "bin/curl"),
    '#!/bin/sh\nwhile [ $# -gt 1 ]; do [ "$1" = -o ] && printf x > "$2"; shift; done\n',
    { mode: 0o755 }
  )
  const fetchForged = () =>
    spawnSync("sh", ["scripts/fetch-android.sh", "--accept-licenses"], {
      cwd: forged,
      encoding: "utf8",
      timeout: LIMIT,
      env: { ...env, PATH: `${path.join(forged, "bin")}${path.delimiter}${process.env.PATH}` },
    })
  const swapped = fetchForged()
  check(
    "android: a download whose sha256 is not its pin stops the fetch with nothing installed",
    swapped.status === 1 &&
      swapped.stderr.includes("not the pinned") &&
      fs.readdirSync(path.join(forged, "build")).length === 0,
    shown(swapped)
  )
  // A curl that signals the script it runs under stands for a fetch stopped part way.
  for (const [signal, status] of [
    ["HUP", 129],
    ["INT", 130],
    ["TERM", 143],
  ]) {
    fs.writeFileSync(path.join(forged, "bin/curl"), `#!/bin/sh\nkill -${signal} "$PPID"\n`)
    const stopped = fetchForged()
    const left = fs.readdirSync(path.join(forged, "build"))
    check(
      `android: a fetch stopped by SIG${signal} leaves nothing under build/`,
      stopped.status === status && left.length === 0,
      `${shown(stopped)}\nleft: ${left.join(" ")}`
    )
  }
}

/**
 * The runtime cache's entry for Android, which holds what `runtimeEntryUnits`
 * of `src/driver/run-cache.ts` names: a unit it names that `scripts/build.sh`
 * does not write drops the entry, and every link compiles the runtime again.
 * The stand-in for the NDK's clang writes an empty file for each output, so
 * this needs no NDK.
 */
const checkCache = (dir, env) => {
  const place = path.join(dir, "cached")
  const ndk = path.join(place, "ndk")
  const calls = path.join(place, "calls")
  fs.mkdirSync(ndkBin(ndk), { recursive: true })
  fs.writeFileSync(
    path.join(ndkBin(ndk), "clang"),
    `#!/bin/sh
case "$1" in --version) echo "stand-in clang"; exit 0 ;; esac
echo "$*" >> "${calls}"
while [ $# -gt 1 ]; do [ "$1" = -o ] && : > "$2"; shift; done
`,
    { mode: 0o755 }
  )
  const cached = { ...env, ANDROID_NDK_HOME: ndk, XDG_CACHE_HOME: path.join(place, "cache") }
  const options = { cwd: root, encoding: "utf8", env: cached, timeout: LIMIT }
  const source = path.join(place, "main.ts")
  fs.writeFileSync(source, "export const main = (): i32 => 0\n")
  const link = (name) =>
    spawnNish(
      [source, "-o", path.join(place, `${name}.ir/`), "--link", path.join(place, name), "--target", ARM64],
      options
    )
  const runtimes = path.join(place, "cache", "nish", "runtime")
  /** The objects of each entry with a key, which only a kept entry has. */
  const kept = () =>
    (fs.existsSync(runtimes) ? fs.readdirSync(runtimes) : [])
      .map((entry) => path.join(runtimes, entry))
      .filter((entry) => fs.existsSync(path.join(entry, "key")))
      .map((entry) => objectsIn(entry))
  const objectsIn = (at) =>
    fs
      .readdirSync(at)
      .filter((file) => file.endsWith(".o"))
      .sort()
      .join(" ")
  const first = link("first")
  const entries = kept()
  const written = path.join(place, "written")
  const writes = spawnSync(
    "bash",
    [
      ...["scripts/build.sh", "runtime/runtime.c", "--profile", "debug"],
      ...["--target", ARM64, "--sysroot", ndk, "--runtime-objects", written],
    ],
    options
  )
  const wanted = writes.status === 0 ? objectsIn(written) : ""
  fs.rmSync(calls, { force: true })
  const second = link("second")
  const compiled = fs.existsSync(calls) ? fs.readFileSync(calls, "utf8") : ""
  check(
    `android: the ${ARM64} runtime cache entry is kept with every object build.sh writes for it, and a second link compiles none`,
    first.status === 0 &&
      entries.length === 1 &&
      entries[0] === wanted &&
      wanted.split(" ").includes("runtime-uring.o") &&
      second.status === 0 &&
      kept().length === 1 &&
      compiled !== "" &&
      !compiled.includes("runtime-net.c"),
    `${shown(first)}\n${shown(writes)}\n${shown(second)}\nbuild.sh writes: ${wanted}\nkept: ${entries.join("\n")}\nthe second link ran: ${compiled}`
  )
}

/** The range unit test, started where a page of the Java heap already is. */
const checkRange = async (dir, clang) => {
  const units = RUNTIME_C.filter((unit) => !LEFT_OUT.includes(path.relative(root, path.resolve(root, unit))))
  await pool([[], ["-DNISH_THREADS"]], defaultJobs(), async (threads) => {
    const exe = path.join(dir, `range${threads.length}`)
    const cc = await run(
      clang,
      [
        `--target=${ARM64}29`,
        "-static",
        ...["-std=c11", "-Wall", "-Wextra", "-Werror", "-O2"],
        // After -Wextra, which turns the second one's warning on in a newer clang.
        // An NDK's clang older than that flag does not know it.
        ...["-Wno-unknown-warning-option", "-Wno-unterminated-string-initialization"],
        ...["-DNISH_ARENA_RANGE=1", ...threads, ...units, "tests/runtime/range-test.c", "-lm", "-o", exe],
      ],
      { cwd: root, encoding: "utf8", timeout: LIMIT }
    )
    for (const mode of [[], ["misaligned"]]) {
      const r =
        cc.status === 0
          ? await runNative("android range test", "qemu-aarch64", [exe, ...mode], { encoding: "utf8" })
          : cc
      check(
        `android: the compact range${threads.length > 0 ? ", with threads," : ""} is reserved with 0x70000000 taken${mode.length > 0 ? " and a misaligned base" : ""}`,
        r.status === 0 && r.stdout.includes("ok"),
        told(r)
      )
    }
  })
}

/** Builds one program and runs it in an empty directory of its own. */
const buildAndRun = async (dir, env, program, triple, flags = []) => {
  const name = `${program}-${triple ?? "native"}-${flags.join("")}`
  const source = path.join(linkDir, "android_programs", program)
  const args = fs.existsSync(path.join(source, "args"))
    ? fs.readFileSync(path.join(source, "args"), "utf8").trim().split(/\s+/)
    : []
  const exe = path.join(dir, name)
  const target = triple === undefined ? [] : ["--target", triple]
  const built = await run(
    NISH,
    [path.join(source, "main.ts"), "-o", `${exe}.ir/`, "--link", exe, ...args, ...target, ...flags],
    { cwd: root, encoding: "utf8", env, timeout: LIMIT }
  )
  if (built.status !== 0) {
    return { exe, r: { ...built, status: `build ${built.status}` } }
  }
  const work = `${exe}.work`
  fs.mkdirSync(work)
  const argv = triple === ARM64 ? ["qemu-aarch64", exe, work] : [exe, work]
  return {
    exe,
    r: await runNative(`android ${name}`, argv[0], argv.slice(1), {
      cwd: work,
      encoding: "utf8",
      env: { ...env, XDG_CONFIG_HOME: work },
    }),
  }
}

/**
 * Each program, native and for a phone, compared by status and both streams,
 * and `platform` in each profile and for the emulator, which holds the answers
 * that have to differ from the desktop's. The emulator's binary is an x86-64
 * one that makes Linux system calls, so it runs here directly.
 */
const checkPrograms = async (dir, env) => {
  // Every build is a job of its own, the slowest program's two first.
  const programs = Object.keys(PROGRAMS).sort((a, b) => (b === "sqlite") - (a === "sqlite"))
  const variants = [
    ...["debug", "speed", "size"].map((profile) => [ARM64, ["--profile", profile]]),
    [X64, []],
  ]
  const jobs = [
    ...programs.flatMap((program) => [[program], [program, ARM64]]),
    ...variants.map(([triple, flags]) => ["platform", triple, flags]),
  ]
  const ran = new Map()
  await pool(jobs, defaultJobs(), async (job) => {
    ran.set(job, (await buildAndRun(dir, env, ...job)).r)
  })
  const results = jobs.map((job) => ran.get(job))
  for (const [i, program] of programs.entries()) {
    const [native, phone] = results.slice(2 * i, 2 * i + 2)
    check(
      `android: ${program} prints on ${ARM64} what it prints here (${PROGRAMS[program]})`,
      typeof native.status === "number" &&
        native.stdout !== "" &&
        phone.status === native.status &&
        phone.stdout === native.stdout &&
        phone.stderr === native.stderr,
      `native: ${told(native)}\nandroid: ${told(phone)}`
    )
  }
  const says = [
    "android",
    "/home/ada|/home/ada/.local|/home/ada/.local/share|/home/ada/.local/share/nish|/home/ada/.local/share/nish/g",
    "/data/ada|/data/ada/nish|/data/ada/nish/g",
    "this build has no such backend",
    "true true",
    "true -38",
    "",
  ].join("\n")
  for (const [i, [triple, flags]] of variants.entries()) {
    const r = results[2 * programs.length + i]
    check(
      `android: the system's name, save folder, secret store and ring listener are Android's on ${[triple, ...flags].join(" ")}`,
      r.status === 0 && r.stdout === says,
      told(r)
    )
  }
}

/**
 * Which decode `tools/gdb/ref32.py` and `tools/lldb/ref32.py` pick for a
 * compact link: the rule is `zeroBasedLinks` in `src/codegen/target.ts`. Each
 * file is linked from C with no library, and the Android ones carry the note
 * the NDK's start files put in a binary, so this needs no NDK.
 */
const checkDebuggers = (dir) => {
  const lacks = ["clang", "ld.lld"].filter((tool) => !has(tool))
  if (lacks.length > 0) {
    unmet(`android debuggers: needs ${lacks.join(", ")}`)
    return
  }
  const note = `__attribute__((section(".note.android.ident"), used, aligned(4)))
static const struct { int name, desc, type; char owner[8]; int api; } note = { 8, 4, 1, "Android", 29 };
`
  const abiTag = `__attribute__((section(".note.ABI-tag"), used, aligned(4)))
static const struct { int name, desc, type; char owner[4]; int abi[4]; } note = { 4, 16, 1, "GNU", { 0, 3, 2, 0 } };
`
  const debuggers = {
    gdb: (exe, zero) => [
      "gdb",
      ["-batch", "-nx", "-x", "tools/gdb/ref32.py"],
      ["-ex", `python gdb.execute("quit %d" % (0 if zero_based() is ${zero} else 1))`, "-ex", "quit 3", exe],
    ],
    lldb: (exe, zero) => [
      "lldb",
      ["--batch", "--no-lldbinit", "-o", "command script import tools/lldb/ref32.py"],
      [
        ...[
          "-o",
          `script os._exit(0 if ref32.zero_based(lldb.debugger.GetSelectedTarget()) is ${zero} else 1)`,
        ],
        ...["-o", "script import os; os._exit(3)", exe],
      ],
    ],
  }
  for (const [triple, head, zero] of [
    [ARM64, note, "False"],
    [X64, note, "False"],
    ["x86_64-linux-gnu", abiTag, "True"],
  ]) {
    const source = path.join(dir, `debugged-${triple}.c`)
    const exe = path.join(dir, `debugged-${triple}`)
    fs.writeFileSync(source, `${head}void _start(void) { for (;;) {} }\n`)
    const cc = spawnSync(
      "clang",
      [`--target=${triple}`, "-g", "-static", "-nostdlib", "-fuse-ld=lld", source, "-o", exe],
      { cwd: root, encoding: "utf8", timeout: 60000 }
    )
    check(`android: a file for ${triple} links for the debuggers to read`, cc.status === 0, shown(cc))
    for (const [name, command] of Object.entries(debuggers)) {
      if (!has(name)) {
        unmet(`android debuggers: ${name} is not installed`)
        continue
      }
      const [tool, load, ask] = command(exe, zero)
      const r = spawnSync(tool, [...load, ...ask], { cwd: root, encoding: "utf8", timeout: 60000 })
      check(
        `android: ${name} with tools/${name}/ref32.py reads a compact link of ${triple} as ${zero === "True" ? "zero-based" : "an offset from nish_ref_base"}`,
        r.status === 0,
        shown(r)
      )
    }
  }
}

/** The release of `ndk`, held to the one `scripts/fetch-android.sh` pins: `r30` is revision 30.0, `r30b` 30.1. */
const checkPin = (ndk) => {
  const script = fs.readFileSync(path.join(root, "scripts/fetch-android.sh"), "utf8")
  const [, major, letter] = /^ndk_version=r(\d+)([a-z]?)$/m.exec(script) ?? []
  const wanted = `${major}.${letter ? letter.charCodeAt(0) - 97 : 0}.`
  const file = path.join(ndk, "source.properties")
  const properties = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
  const revision = /^Pkg\.Revision\s*=\s*(\S+)/m.exec(properties)?.[1] ?? "none"
  check(
    "android: the NDK these checks link with is the release scripts/fetch-android.sh pins",
    revision.startsWith(wanted),
    `${ndk} is revision ${revision}, and the pin is ${wanted}x`
  )
}

/** What needs no NDK first, then what links and runs. */
const checkAndroid = async () => {
  const dir = path.join(buildDir, "android")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const { env } = process
  checkIr(dir)
  if (process.platform !== "linux" || os.arch() !== "x64") {
    skip(`android: ${process.platform} ${os.arch()} is not a host an Android binary is linked on`)
    return
  }
  checkRefusals(dir, env)
  checkCache(dir, env)
  checkDebuggers(dir)
  // The fetched NDK first, unlike the compiler: a CI runner names one of its
  // own in ANDROID_NDK_HOME, and testing that one says nothing of the pin.
  const fetched = fs.existsSync(path.join(ndkBin(FETCHED_NDK), "clang"))
  const ndk = fetched ? FETCHED_NDK : (env.ANDROID_NDK_HOME ?? FETCHED_NDK)
  const clang = path.join(ndkBin(ndk), "clang")
  const missing = [
    ...["clang", "llvm-as", "qemu-aarch64"].filter((tool) => !has(tool)),
    ...(fs.existsSync(clang) ? [] : ["the NDK"]),
  ]
  if (missing.length > 0) {
    unmet(
      `android: needs ${missing.join(", ")} (apt install qemu-user; sh scripts/fetch-android.sh --accept-licenses, which accepts Google's licence)`
    )
    return
  }
  checkPin(ndk)
  await checkRange(dir, clang)
  await checkPrograms(dir, { ...env, ANDROID_NDK_HOME: ndk })
}

/** The `android` section. */
export const androidSections = async () => {
  if (dealtHere("android")) {
    await checkAndroid()
  }
}
