// Takes the gallery's screenshots, web/shots/<demo>.jpg, which the cards
// show (docs/wp89-gfx.md §20, §23):
//
//   node examples/gfx/demos/shoot.mjs [--from demos] [--wait <ms>] [<demo> ...]
//
// It serves a built gallery (--from, demos/ by default) with the headers its
// _headers names, opens it in headless Chromium on SwiftShader's WebGPU
// adapter (tests/gfx/chromium.js), starts each demo from its card, lets it
// run --wait milliseconds and MIN_FRAMES frames, and saves its last frame as
// a JPEG of SHOT's size, with the HUD hidden and the frame time held so
// dynamic resolution draws at full scale. Then
// rebuild the gallery: build.mjs copies the shots into it and records their
// hashes. A shot is a picture, not a check, so nothing compares it; retake
// one when its demo looks different.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { inChromium } from "../../../tests/gfx/chromium.js"
import { DEMOS, SHOT } from "./gallery-list.mjs"
import { servedHeaders } from "./headers.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, "..", "..", "..")
const fail = (message) => {
  process.stderr.write(`gfx-demos: ${message}\n`)
  process.exit(1)
}

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const at = args.indexOf(name)
  if (at === -1) {
    return fallback
  }
  const value = args[at + 1]
  if (value === undefined) {
    fail(`${name} needs a value`)
  }
  args.splice(at, 2)
  return value
}
const from = path.resolve(flag("--from", path.join(root, "demos")))
const wait = Number(flag("--wait", "8000"))
if (!Number.isFinite(wait) || wait < 0) {
  fail("--wait takes a number of milliseconds")
}
const unknown = args.filter((name) => !DEMOS.some((d) => d.name === name))
if (unknown.length > 0) {
  fail(`no demo named ${unknown.join(", ")}; the demos are ${DEMOS.map((d) => d.name).join(", ")}`)
}
/** Frames a demo draws before its shot, whatever --wait says, so a slow adapter's first frames are past. */
const MIN_FRAMES = 30
const picked = args.length === 0 ? DEMOS : DEMOS.filter((d) => args.includes(d.name))

/** The headers the deployed gallery sends, by path (headers.mjs reads _headers). */
const headers = servedHeaders(path.join(here, "web", "_headers"))

/**
 * The gallery's script with each demo's frame time held at FRAME_MS, so
 * dynamic resolution draws at full scale on SwiftShader, whose real frames
 * would drop it to a quarter (page-gfx.mjs's frameMs option).
 */
const FRAME_MS = 4
const gallery = (() => {
  const source = fs.readFileSync(path.join(from, "gallery.mjs"), "utf8")
  const anchor = "onError: (e) => {"
  if (source.split(anchor).length !== 2) {
    fail(`${path.join(from, "gallery.mjs")} no longer passes startGfx one "${anchor}": update shoot.mjs`)
  }
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "gfx-shoot-")), "gallery.mjs")
  fs.writeFileSync(file, source.replace(anchor, `frameMs: ${FRAME_MS}, ${anchor}`))
  return file
})()

/** The built gallery at /, its script held to FRAME_MS. */
const route = (pathname) => {
  if (pathname === "/gallery.mjs") {
    return { file: gallery, headers: headers(pathname) }
  }
  const rel = pathname === "/" ? "index.html" : pathname.slice(1)
  const file = path.resolve(from, rel)
  return file.startsWith(`${from}${path.sep}`) ? { file, headers: headers(pathname) } : null
}

// The page's canvas gets a context that presents into a texture, as
// tests/gfx-demos/check.mjs gives it: in a container SwiftShader loses the
// device as soon as a real canvas context is configured. The last frame is
// read back, scaled to fit SHOT and encoded in the page.
const expression = (name) => `(async () => {
  const frame = { texture: null, device: null, format: null, presents: 0 };
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind) {
    if (kind !== "webgpu") return real.call(this, kind);
    const canvas = this;
    return {
      configure({ device, format }) {
        frame.texture = device.createTexture({
          size: [canvas.width, canvas.height],
          format,
          usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
        });
        frame.device = device;
        frame.format = format;
      },
      unconfigure() {},
      getCurrentTexture() { frame.presents += 1; return frame.texture; },
    };
  };
  const wait = async (done, ms) => {
    const until = performance.now() + ms;
    while (!done() && performance.now() < until) await new Promise((r) => setTimeout(r, 20));
    return done();
  };
  const card = document.querySelector('.card[data-demo="${name}"]');
  await wait(() => !card.disabled && document.body.dataset.state === "idle", 5000);
  card.click();
  // F1 hides the HUD (examples/gfx/demos/hud.ts) once the demo reads input.
  await wait(() => frame.presents >= 3 || document.body.dataset.state === "error", 120000);
  const canvas = document.querySelector("#stage canvas");
  for (const type of ["keydown", "keyup"]) {
    canvas?.dispatchEvent(new KeyboardEvent(type, { key: "F1", code: "F1", bubbles: true }));
  }
  const begun = performance.now();
  await wait(() => (frame.presents >= ${MIN_FRAMES} && performance.now() - begun >= ${wait}) || document.body.dataset.state === "error", ${wait} + 120000);
  const state = document.body.dataset.state;
  const notice = document.getElementById("notice").textContent;
  if (state !== "running" || frame.texture === null) return { state, notice };
  const { texture, device, format } = frame;
  const row = Math.ceil((texture.width * 4) / 256) * 256;
  const buffer = device.createBuffer({ size: row * texture.height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  const encoder = device.createCommandEncoder();
  encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: row }, [texture.width, texture.height]);
  device.queue.submit([encoder.finish()]);
  await buffer.mapAsync(GPUMapMode.READ);
  const bytes = new Uint8Array(buffer.getMappedRange());
  const image = new ImageData(texture.width, texture.height);
  const swap = format === "bgra8unorm";
  for (let y = 0; y < texture.height; y++) {
    for (let x = 0; x < texture.width; x++) {
      const at = y * row + x * 4;
      const to = (y * texture.width + x) * 4;
      image.data[to] = swap ? bytes[at + 2] : bytes[at];
      image.data[to + 1] = bytes[at + 1];
      image.data[to + 2] = swap ? bytes[at] : bytes[at + 2];
      image.data[to + 3] = 255;
    }
  }
  buffer.unmap();
  const full = document.createElement("canvas");
  full.width = texture.width;
  full.height = texture.height;
  full.getContext("2d").putImageData(image, 0, 0);
  const shot = document.createElement("canvas");
  shot.width = ${SHOT.width};
  shot.height = ${SHOT.height};
  const g = shot.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.fillStyle = "#07080c";
  g.fillRect(0, 0, shot.width, shot.height);
  const scale = Math.min(shot.width / full.width, shot.height / full.height);
  const w = full.width * scale;
  const h = full.height * scale;
  g.drawImage(full, (shot.width - w) / 2, (shot.height - h) / 2, w, h);
  return { state, notice, presents: frame.presents, size: [texture.width, texture.height], jpeg: shot.toDataURL("image/jpeg", 0.82) };
})()`

const shots = path.join(here, "web", "shots")
fs.mkdirSync(shots, { recursive: true })
for (const { name } of picked) {
  const r = await inChromium({
    route,
    expression: expression(name),
    at: "/?workers=2",
    timeoutMs: wait + 180000,
  })
  if (r.skip) {
    fail(r.skip)
  }
  if (r.error || r.value?.state !== "running") {
    fail(`${name} did not run: ${r.error ?? `the page's state is ${r.value?.state}: ${r.value?.notice}`}`)
  }
  const file = path.join(shots, `${name}.jpg`)
  fs.writeFileSync(file, Buffer.from(r.value.jpeg.slice(r.value.jpeg.indexOf(",") + 1), "base64"))
  process.stdout.write(
    `gfx-demos: ${path.relative(root, file)}: ${fs.statSync(file).size} bytes, frame ${r.value.presents} at ${r.value.size.join("x")}\n`
  )
}
