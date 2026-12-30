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
import { NISH, RUNTIME_C, buildDir, check, dealtHere, has, linkDir, root, shown, skip } from "./harness.js"

const ARM64 = "aarch64-linux-android"
const X64 = "x86_64-linux-android"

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
  const r = spawnSync(NISH, withAllowPanics(NISH, [file, "-o", `${dir}/ir/`, ...flags]), {
    cwd: root,
    encoding: "utf8",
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
      `--link --target ${ARM64} needs the Android NDK: set ANDROID_NDK_HOME to its directory, or fetch it with \`sh scripts/fetch-android.sh\`; ${noNdk} holds no toolchains/llvm/prebuilt/linux-x86_64/bin/clang`,
      { ANDROID_NDK_HOME: noNdk },
    ],
  ]) {
    const r = spawnSync(NISH, [probe, "-o", `${dir}/refused-ir/`, "--target", ARM64, ...flags], {
      cwd: root,
      encoding: "utf8",
      env: { ...env, ...over },
    })
    check(
      `android: ${what} is refused with exit 2 and its reason`,
      r.status === 2 && r.stderr.includes(says) && !fs.existsSync(exe),
      shown(r)
    )
  }
  // A run path comes from the program's package, and the refusal is made before
  // any tool of the NDK runs, so an NDK with an empty compiler shows it.
  const place = path.join(dir, "rpath")
  const bin = path.join(place, "ndk", "toolchains", "llvm", "prebuilt", "linux-x86_64", "bin")
  fs.mkdirSync(bin, { recursive: true })
  fs.writeFileSync(path.join(bin, "clang"), "", { mode: 0o755 })
  fs.writeFileSync(
    path.join(place, "package.json"),
    JSON.stringify({ name: "phone", nish: { link: { rpath: ["$ORIGIN/lib"] } } })
  )
  fs.copyFileSync(path.join(linkDir, "android_programs", "platform", "main.ts"), path.join(place, "main.ts"))
  const rpath = spawnSync(NISH, ["main.ts", "--link", exe, "--target", ARM64], {
    cwd: place,
    encoding: "utf8",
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
    ["examples/gfx/clear.ts", "-o", `${dir}/window-ir/`, "--link", exe, "--target", ARM64],
    { cwd: root, encoding: "utf8", env: { ...env, ANDROID_NDK_HOME: path.join(place, "ndk") } }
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
  const swapped = spawnSync("sh", ["scripts/fetch-android.sh", "--accept-licenses"], {
    cwd: forged,
    encoding: "utf8",
    env: { ...env, PATH: `${path.join(forged, "bin")}${path.delimiter}${process.env.PATH}` },
  })
  check(
    "android: a download whose sha256 is not its pin stops the fetch with nothing installed",
    swapped.status === 1 &&
      swapped.stderr.includes("not the pinned") &&
      fs.readdirSync(path.join(forged, "build")).length === 0,
    shown(swapped)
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
        ...["-std=c11", "-Wall", "-Wextra", "-Werror", "-Wno-unterminated-string-initialization", "-O2"],
        ...["-DNISH_ARENA_RANGE=1", ...threads, ...units, "tests/runtime/range-test.c", "-lm", "-o", exe],
      ],
      { cwd: root, encoding: "utf8" }
    )
    for (const mode of [[], ["misaligned"]]) {
      const r = cc.status === 0 ? await run("qemu-aarch64", [exe, ...mode], { encoding: "utf8" }) : cc
      check(
        `android: the compact range${threads.length > 0 ? ", with threads," : ""} is reserved with 0x70000000 taken${mode.length > 0 ? " and a misaligned base" : ""}`,
        r.status === 0 && r.stdout.includes("ok"),
        shown(r)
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
    { cwd: root, encoding: "utf8", env }
  )
  if (built.status !== 0) {
    return { exe, r: { ...built, status: `build ${built.status}` } }
  }
  const work = `${exe}.work`
  fs.mkdirSync(work)
  const argv = triple === ARM64 ? ["qemu-aarch64", exe, work] : [exe, work]
  return {
    exe,
    r: await run(argv[0], argv.slice(1), {
      cwd: work,
      encoding: "utf8",
      env: { ...env, XDG_CONFIG_HOME: work },
      timeout: 60_000,
    }),
  }
}

/** Each program, native and for a phone, compared by status and both streams. */
const checkPrograms = async (dir, env) => {
  await pool(Object.keys(PROGRAMS), defaultJobs(), async (program) => {
    const native = (await buildAndRun(dir, env, program)).r
    const phone = (await buildAndRun(dir, env, program, ARM64)).r
    check(
      `android: ${program} prints on ${ARM64} what it prints here (${PROGRAMS[program]})`,
      typeof native.status === "number" &&
        native.stdout !== "" &&
        phone.status === native.status &&
        phone.stdout === native.stdout &&
        phone.stderr === native.stderr,
      `native: ${shown(native)}\nandroid: ${shown(phone)}`
    )
  })
  // The link of each profile differs, and `platform` holds the answers that
  // have to differ from the desktop's. The emulator's binary is an
  // x86-64 one that makes Linux system calls, so an x86-64 host runs it.
  const says = [
    "android",
    "/home/ada|/home/ada/.local|/home/ada/.local/share|/home/ada/.local/share/nish|/home/ada/.local/share/nish/g",
    "/data/ada|/data/ada/nish|/data/ada/nish/g",
    "this build has no such backend",
    "true true",
    "",
  ].join("\n")
  const builds = [
    ...["debug", "speed", "size"].map((profile) => [ARM64, ["--profile", profile]]),
    ...(os.arch() === "x64" ? [[X64, []]] : []),
  ]
  await pool(builds, defaultJobs(), async ([triple, flags]) => {
    const { r } = await buildAndRun(dir, env, "platform", triple, flags)
    check(
      `android: the system's name, save folder and secret store are Android's on ${[triple, ...flags].join(" ")}`,
      r.status === 0 && r.stdout === says,
      shown(r)
    )
  })
}

/** The `android` section: what needs no NDK first, then what links and runs. */
export const androidSections = async () => {
  if (!dealtHere("android")) {
    return
  }
  const dir = path.join(buildDir, "android")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const env = { ...process.env, XDG_CACHE_HOME: path.join(dir, "cache") }
  checkIr(dir)
  if (process.platform !== "linux" || os.arch() !== "x64") {
    skip(`android: ${process.platform} ${os.arch()} is not a host an Android binary is linked on`)
    return
  }
  checkRefusals(dir, env)
  const ndk = process.env.ANDROID_NDK_HOME ?? path.join(root, "build", "android", "ndk")
  const clang = path.join(ndk, "toolchains", "llvm", "prebuilt", "linux-x86_64", "bin", "clang")
  const missing = [
    ...["clang", "llvm-as", "qemu-aarch64"].filter((tool) => !has(tool)),
    ...(fs.existsSync(clang) ? [] : ["the NDK"]),
  ]
  if (missing.length > 0) {
    skip(
      `android: needs ${missing.join(", ")} (apt install qemu-user; sh scripts/fetch-android.sh --accept-licenses, which accepts Google's licence)`
    )
    return
  }
  await checkRange(dir, clang)
  await checkPrograms(dir, env)
}
