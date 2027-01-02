// WP92 S14: the bounds of the C shim's UI pass (`nishgfx_ui_*` in runtime/gfx/nish-gfx.c),
// which nish/ui's GPU painter draws with. tests/gfx/ui-pass.c asks it for what it has to
// refuse, built with AddressSanitizer where the toolchain has it, and prints a line for
// each check. Each of MUTANTS takes one guard out of a copy of the shim, and the line it
// names must no longer say ok.
//
// docs/security/gfx.md cites these checks by name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"
import { systemLibs } from "./harness.js"

const AT_ONCE = 4
const SANITIZE = "-fsanitize=address"

// The line that has to change, the function the guard is in, and the guard. `to` is what
// stands in its place, or nothing.
const MUTANTS = [
  { line: "no-device", at: "nishgfx_ui_open(", from: "if (dev == NULL) return -1;" },
  {
    line: "side-device",
    at: "nishgfx_ui_texture(",
    from: "if (width > limits.maxTextureDimension2D || height > limits.maxTextureDimension2D) return -1;",
  },
  { line: "no-device", at: "nishgfx_ui_texture(", from: "dev == NULL || " },
  { line: "no-device", at: "nishgfx_ui_texture_write(", from: "dev == NULL || " },
  { line: "no-device", at: "nishgfx_ui_quads(", from: "dev == NULL || " },
  { line: "no-device", at: "nishgfx_ui_frame(", from: "dev == NULL || " },
  { line: "no-device", at: "nishgfx_ui_batches(", from: "dev == NULL || " },
  { line: "no-device", at: "nishgfx_ui_draw(", from: "dev == NULL || " },
  { line: "not-open", at: "nishgfx_ui_texture(", from: "dev->ui == NULL || " },
  { line: "not-open", at: "nishgfx_ui_texture_write(", from: "dev->ui == NULL || " },
  { line: "not-open", at: "nishgfx_ui_quads(", from: "dev->ui == NULL || " },
  { line: "not-open", at: "nishgfx_ui_frame(", from: "dev->ui == NULL || " },
  { line: "not-open", at: "nishgfx_ui_batches(", from: "dev->ui == NULL || " },
  { line: "not-open", at: "nishgfx_ui_draw(", from: "dev->ui == NULL || " },
  { line: "no-text", at: "nishgfx_ui_open(", from: "wgsl == NULL || " },
  { line: "text-empty", at: "nishgfx_ui_open(", from: "used == 0 || " },
  { line: "text-long", at: "nishgfx_ui_open(", from: " || used > len" },
  { line: "quads-none", at: "nishgfx_ui_open(", from: "quads == 0 || " },
  { line: "quads-most", at: "nishgfx_ui_open(", from: "quads > NISHGFX_UI_QUADS_MAX || " },
  { line: "frame-none", at: "nishgfx_ui_open(", from: "frame_bytes == 0 || " },
  { line: "frame-most", at: "nishgfx_ui_open(", from: " || frame_bytes > NISHGFX_UI_FRAME_MAX" },
  { line: "open-twice", at: "nishgfx_ui_open(", from: "if (dev->ui != NULL) return 0;" },
  { line: "quads-null", at: "nishgfx_ui_quads(", from: "data == NULL || " },
  { line: "quads-room", at: "nishgfx_ui_quads(", from: " || quads > dev->ui->quad_count" },
  { line: "quads-short", at: "nishgfx_ui_quads(", from: "if (bytes / sizeof *data > len) return -1;" },
  { line: "uniforms-null", at: "nishgfx_ui_frame(", from: "data == NULL || " },
  {
    line: "uniforms-room",
    at: "nishgfx_ui_frame(",
    from: "if (floats > dev->ui->frame_bytes / sizeof *data) return -1;",
  },
  { line: "uniforms-short", at: "nishgfx_ui_frame(", from: " || floats > len" },
  { line: "slot", at: "nishgfx_ui_texture(", from: " || slot >= NISHGFX_UI_TEXTURES" },
  { line: "slot-write", at: "nishgfx_ui_texture_write(", from: " || slot >= NISHGFX_UI_TEXTURES" },
  { line: "slot-empty", at: "nishgfx_ui_texture_write(", from: "if (t == NULL) return -1;" },
  { line: "side", at: "nishgfx_ui_texture(", from: "if (made == NULL) return -1;" },
  { line: "made-again", at: "nishgfx_ui_texture(", from: "dev->ui->bound = 0;" },
  { line: "no-view", at: "nishgfx_ui_draw(", from: " || view == NULL" },
  { line: "batches-null", at: "nishgfx_ui_batches(", from: "data == NULL || " },
  { line: "batches-short", at: "nishgfx_ui_batches(", from: " || count > len / 3" },
  { line: "batches-most", at: "nishgfx_ui_batches(", from: " || count > NISHGFX_UI_BATCHES" },
  { line: "batch-empty", at: "nishgfx_ui_draw(", from: "quads == 0 || " },
  { line: "batch-many", at: "nishgfx_ui_draw(", from: "quads > ui->quad_count || " },
  { line: "batch-past", at: "nishgfx_ui_draw(", from: " || first > ui->quad_count - quads" },
  {
    line: "batch-wraps",
    at: "nishgfx_ui_draw(",
    from: "first > ui->quad_count - quads",
    to: "first + quads > ui->quad_count",
  },
  { line: "batch-no-picture", at: "nishgfx_ui_draw(", from: "picture == 0 || " },
  { line: "batch-slot", at: "nishgfx_ui_draw(", from: " || picture >= NISHGFX_UI_TEXTURES" },
  {
    line: "batch-unmade",
    at: "nishgfx_ui_draw(",
    from: "if (!ui_bind(ui, picture)) continue;",
    to: "ui_bind(ui, picture);",
  },
  { line: "released", at: "void ui_release(", from: "ui_device = NULL;" },
]

/** The shim with one guard taken out, or null when the guard is not in its function. */
const mutate = (source, { at, from, to = "" }) => {
  const head = [...source.matchAll(/^[^\n]*\([^;{]*\{$/gm)].find(({ 0: text }) => text.includes(at))
  const start = head === undefined ? -1 : source.indexOf(from, head.index)
  const end = head === undefined ? -1 : source.indexOf("\n}\n", head.index)
  return start >= 0 && start < end ? source.slice(0, start) + to + source.slice(start + from.length) : null
}

/** Whether clang links a program with the sanitizer's runtime. */
const canSanitize = (dir) => {
  const file = path.join(dir, "probe.c")
  fs.writeFileSync(file, "int main(void) { return 0; }\n")
  return (
    spawnSync("clang", [SANITIZE, file, "-o", path.join(dir, "probe")], { timeout: 120_000 }).status === 0
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, skip, shown, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip("gfx: the bounds of the shim's UI pass (no SDL3 and wgpu-native; scripts/fetch-gfx.sh)")
    return
  }
  const dir = path.join(buildDir, "ui-shim")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const gfxDir = path.join(root, "runtime", "gfx")
  const shim = path.join(gfxDir, "nish-gfx.c")
  const isSanitized = canSanitize(dir)
  const flags = ["-O0", ...(isSanitized ? [SANITIZE] : []), "-I", gfxDir, "-I", path.join(prefix, "include")]
  const links = ["-L", path.join(prefix, "lib"), "-lSDL3", "-lwgpu_native", ...systemLibs()]
  const env = {
    ...process.env,
    ASAN_OPTIONS: "detect_leaks=0",
    LD_LIBRARY_PATH: path.join(prefix, "lib"),
    DYLD_LIBRARY_PATH: path.join(prefix, "lib"),
  }
  if (!isSanitized) {
    skip("gfx: AddressSanitizer over the shim's UI pass (clang has no runtime for it)")
  }

  const test = path.join(dir, "ui-pass.o")
  const built = spawnSync("clang", [...flags, "-c", path.join(root, "tests/gfx/ui-pass.c"), "-o", test], {
    encoding: "utf8",
    timeout: 120_000,
  })
  const exe = path.join(dir, "ui-pass")
  const linked = spawnSync("clang", [...flags, test, shim, ...links, "-o", exe], {
    encoding: "utf8",
    timeout: 120_000,
  })
  check(
    "gfx: tests/gfx/ui-pass.c builds against the shim",
    built.status === 0 && linked.status === 0,
    shown(built) + shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const ran = spawnSync(exe, [], { encoding: "utf8", timeout: 120_000, env })
  if (ran.status === 77) {
    skip("gfx: the bounds of the shim's UI pass (no GPU adapter answered)")
    return
  }
  const lines = ran.stdout.trim().split("\n")
  check("gfx: the shim's UI pass refuses what is out of its bounds", ran.status === 0, shown(ran))
  for (const line of lines) {
    check(`gfx: the shim's UI pass: ${line.split(" ")[0]}`, line.endsWith(" ok"), line)
  }

  const source = fs.readFileSync(shim, "utf8")
  const files = MUTANTS.map((mutant, i) => {
    const text = mutate(source, mutant)
    const file = path.join(dir, `mutant-${i}`)
    if (text !== null) {
      fs.writeFileSync(`${file}.c`, text)
    }
    return text === null ? null : file
  })
  // Without the sanitizer a mutant that reads past its buffer may still print ok.
  if (!isSanitized) {
    return
  }
  const script =
    'out="$0"; shift; clang "$@" > "$out.log" 2>&1 || exit 0; timeout 60 "$out" > "$out.txt" 2>> "$out.log"; echo done > "$out.built"'
  const quote = (word) => `"${word}"`
  spawnSync("xargs", ["-P", String(AT_ONCE), "-L", "1", "sh", "-c", script], {
    env,
    input: files
      .filter((file) => file !== null)
      .map((file) => [file, "-", ...flags, test, `${file}.c`, ...links, "-o", file].map(quote).join(" "))
      .join("\n"),
    encoding: "utf8",
    timeout: 600_000,
  })
  for (const [i, { line, at, from }] of MUTANTS.entries()) {
    const file = files[i]
    const isBuilt = file !== null && fs.existsSync(`${file}.built`)
    const said = isBuilt ? fs.readFileSync(`${file}.txt`, "utf8").split("\n") : []
    check(
      `gfx: the shim's UI pass without "${from}" in ${at.replace("(", "").replace("void ", "")} fails ${line}`,
      lines.includes(`${line} ok`) && isBuilt && !said.includes(`${line} ok`),
      isBuilt ? "the line still says ok" : "the mutant was not built"
    )
  }
  fs.rmSync(dir, { recursive: true, force: true })
}
