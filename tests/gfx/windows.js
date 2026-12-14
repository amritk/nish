// WP89 S10's checks on Linux (docs/wp89-gfx.md): std/gpu and std/gfx programs
// cross-linked for x86_64-w64-windows-gnu against build/gfx/windows-x86_64/,
// which `sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu` fills.
// `node tests/run.js "gfx windows"` selects them; no unfiltered run does, so
// they stay out of the dealt `test` shards, and CI's `gfx windows cross-link`
// job runs them and hands the .exe files to `gfx (windows-latest, WARP)`,
// which runs them through tests/gfx/windows-readback.mjs. docs/security/gfx.md
// cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { PREFIX_FILES } from "../gfx.js"

const WINDOWS = "x86_64-w64-windows-gnu"
const FETCH = `scripts/fetch-gfx.sh --target ${WINDOWS}`

/** The programs the Windows job runs, by the name its .exe is written under. */
export const WINDOWS_PROGRAMS = [
  { name: "triangle", source: "examples/gfx/triangle.ts" },
  { name: "clear", source: "examples/gfx/clear.ts" },
  { name: "sprites-offscreen", source: "tests/gfx/sprites-offscreen.ts" },
]

// Every DLL a gfx .exe may import: each ships with Windows 10 and later, so the
// .exe runs with nothing beside it. d3d12 and dxgi are absent because
// wgpu-native loads them at run time; SDL3.dll and wgpu_native.dll are absent
// because both archives are linked in.
const SYSTEM_DLLS = new Set([
  "advapi32.dll",
  "api-ms-win-core-synch-l1-2-0.dll",
  "api-ms-win-core-winrt-error-l1-1-0.dll",
  "bcrypt.dll",
  "bcryptprimitives.dll",
  "combase.dll",
  "gdi32.dll",
  "imm32.dll",
  "kernel32.dll",
  "msvcrt.dll",
  "ntdll.dll",
  "ole32.dll",
  "oleaut32.dll",
  "opengl32.dll",
  "rpcrt4.dll",
  "setupapi.dll",
  "shell32.dll",
  "user32.dll",
  "userenv.dll",
  "version.dll",
  "winmm.dll",
  "ws2_32.dll",
])

/**
 * Whether `bytes` is a PE32+ image for x86-64: the MZ stub, the `PE\0\0`
 * signature at `e_lfanew`, machine 0x8664 and optional-header magic 0x20b.
 */
const isPe32PlusX64 = (bytes) => {
  if (bytes.length < 0x40 || bytes.toString("latin1", 0, 2) !== "MZ") {
    return false
  }
  const pe = bytes.readUInt32LE(0x3c)
  return (
    pe + 26 <= bytes.length &&
    bytes.toString("latin1", pe, pe + 4) === "PE\0\0" &&
    bytes.readUInt16LE(pe + 4) === 0x8664 &&
    bytes.readUInt16LE(pe + 24) === 0x20b
  )
}

/** Runs the checks when `only` names them: a filter holding "gfx" that "gfx windows" holds. */
export const runGfxWindowsChecks = ({ only, has, check, skip, shown, nish, root, buildDir }) => {
  if (!only || !only.includes("gfx") || !"gfx windows".includes(only)) {
    return
  }
  const prefix = process.env.NISH_GFX_PREFIX || path.join(root, "build", "gfx", "windows-x86_64")
  const mingwLib = "/usr/x86_64-w64-mingw32/lib/libkernel32.a"
  const readobj = "llvm-readobj"
  const missing = [
    ...["clang", "ld.lld", readobj].filter((tool) => !has(tool)),
    ...(fs.existsSync(mingwLib) ? [] : [`mingw-w64 (${mingwLib}; apt install gcc-mingw-w64-x86-64)`]),
    ...(PREFIX_FILES.every((f) => fs.existsSync(path.join(prefix, f)))
      ? []
      : [`SDL3 and wgpu-native for Windows under ${prefix} (sh ${FETCH})`]),
  ]
  if (process.platform !== "linux") {
    skip(`gfx windows: ${process.platform} is not a host the Windows cross link is run on`)
    return
  }
  if (missing.length > 0) {
    skip(`gfx windows: needs ${missing.join(", ")}`)
    return
  }
  const dir = path.join(buildDir, "gfx-windows")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const env = { ...process.env }
  delete env.NISH_SYSROOT
  /** `nish <source> --link <dir>/<name>.exe --target x86_64-w64-windows-gnu`, with `extra` in the environment. */
  const link = (source, name, extra = {}) =>
    spawnSync(nish, [path.join(root, source), "--link", path.join(dir, `${name}.exe`), "--target", WINDOWS], {
      cwd: root,
      encoding: "utf8",
      env: { ...env, ...extra },
      timeout: 600_000,
    })
  /** The DLLs `exe` imports, lower-cased and sorted, or null where llvm-readobj fails. */
  const importsOf = (exe) => {
    const r = spawnSync(readobj, ["--coff-imports", exe], { encoding: "utf8", timeout: 60_000 })
    return r.status === 0
      ? [...new Set([...r.stdout.matchAll(/^\s*Name: (\S+\.dll)$/gim)].map((m) => m[1].toLowerCase()))].sort()
      : null
  }

  // A gfx link with no Windows prefix stops before it links and says how to get one.
  const noPrefix = link("examples/gfx/triangle.ts", "no-prefix", {
    NISH_GFX_PREFIX: path.join(dir, "no-such-prefix"),
  })
  check(
    `gfx windows: a gfx link for ${WINDOWS} with no prefix exits non-zero, names \`${FETCH}\` and writes no .exe`,
    noPrefix.status !== 0 &&
      noPrefix.stderr.includes(FETCH) &&
      !fs.existsSync(path.join(dir, "no-prefix.exe")),
    shown(noPrefix)
  )

  for (const { name, source } of WINDOWS_PROGRAMS) {
    const exe = path.join(dir, `${name}.exe`)
    const linked = link(source, name)
    const bytes = fs.existsSync(exe) ? fs.readFileSync(exe) : Buffer.alloc(0)
    // sprites-offscreen reaches std/gfx/framebuffer.ts, whose import of
    // nishPageGfxPresent gets the compiler's weak default, while the shim
    // defines it strongly: build.sh puts the shim first, or lld's COFF LTO
    // reports the pair as a duplicate symbol.
    check(
      `gfx windows: ${source} links for ${WINDOWS} into a PE32+ x86-64 executable`,
      linked.status === 0 && isPe32PlusX64(bytes),
      shown(linked)
    )
    const dlls = importsOf(exe)
    const foreign = (dlls ?? []).filter((d) => !SYSTEM_DLLS.has(d))
    check(
      `gfx windows: ${name}.exe imports only DLLs Windows ships (no SDL3.dll, no wgpu_native.dll)`,
      dlls !== null && dlls.includes("kernel32.dll") && foreign.length === 0,
      `imports: ${(dlls ?? []).join(" ")}\nnot shipped with Windows: ${foreign.join(" ")}`
    )
  }

  // A program that calls no nishgfx_ links as it did before S10: no SDL or
  // wgpu-native code, and none of the DLLs only they import. triangle.exe,
  // linked above, holds both names, so a match there shows the search works.
  const plain = path.join(dir, "plain.ts")
  fs.writeFileSync(plain, 'console.log("plain")\n')
  const plainLink = spawnSync(nish, [plain, "--link", path.join(dir, "plain.exe"), "--target", WINDOWS], {
    cwd: root,
    encoding: "utf8",
    env,
    timeout: 600_000,
  })
  const plainExe = path.join(dir, "plain.exe")
  const holdsGfx = (exe) => {
    const text = fs.existsSync(exe) ? fs.readFileSync(exe).toString("latin1") : ""
    return text.includes("SDL_") || text.includes("wgpu")
  }
  const plainDlls = importsOf(plainExe) ?? []
  check(
    `gfx windows: a program that calls no nishgfx_ links for ${WINDOWS} with no SDL or wgpu-native in it`,
    plainLink.status === 0 &&
      holdsGfx(path.join(dir, "triangle.exe")) &&
      !holdsGfx(plainExe) &&
      !plainDlls.some((d) => ["opengl32.dll", "userenv.dll", "winmm.dll", "imm32.dll"].includes(d)),
    `${shown(plainLink)}\nimports: ${plainDlls.join(" ")}`
  )
  fs.rmSync(plain, { force: true })
  fs.rmSync(path.join(dir, "no-such-prefix"), { recursive: true, force: true })
}
