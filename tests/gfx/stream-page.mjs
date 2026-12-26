// Renders runtime/page-gfx-stream.mjs, or edited copies of it, with a real
// browser's WebAudio: headless Chromium plays the page's blocks into an
// OfflineAudioContext, so the samples are the ones a speaker would get.
// `node tests/gfx/stream-page.mjs <page.mjs>...` prints one JSON line:
// `{ value }` with one record a page (see `hear`), `{ skip }` with no Chromium
// installed, or `{ error }`. tests/gfx/checks/stream.js spawns it.
import path from "node:path"
import { inChromium } from "./chromium.js"

// Runs in the browser, so it names nothing outside itself. A ramp of
// `frames` frames is pushed in uneven blocks as the render goes: the frame the
// page at `url` starts it on (`from`), how many frames follow one another from
// there on both sides (`joined`), and how many are heard in all (`heard`).
const hear = async (url) => {
  const { createGfxStream } = await import(url)
  const RATE = 48000
  const TURN = 768
  const sizes = [700, 1, 1300, 128, 1024, 1500]
  const s = { GFX_STREAM: new Float64Array(7), GFX_STREAM_RING: new Float32Array(16384) }
  const offline = new OfflineAudioContext(2, 2 * RATE, RATE)
  // An offline context is suspended until it renders, which the page reads as
  // a browser that has seen no gesture.
  Object.defineProperty(offline, "state", { value: "running" })
  const stream = createGfxStream({
    storage: () => s,
    output: { context: () => offline, master: () => offline.destination, level: () => undefined },
    now: () => 0,
  })
  // A power of two a step, so every sample is exact.
  const push = (count) => {
    for (let i = 0; i < count; i++) {
      const at = 2 * (s.GFX_STREAM[0] % 8192)
      s.GFX_STREAM[0]++
      s.GFX_STREAM_RING[at] = s.GFX_STREAM[0] / 131072
      s.GFX_STREAM_RING[at + 1] = -s.GFX_STREAM[0] / 131072
    }
    s.GFX_STREAM[3] = 1
    stream.play()
  }
  push(3000)
  for (let turn = 1; turn <= 90; turn++) {
    offline.suspend((turn * TURN) / RATE).then(() => {
      push(sizes[turn % sizes.length])
      return offline.resume()
    })
  }
  const buffer = await offline.startRendering()
  const [left, right] = [buffer.getChannelData(0), buffer.getChannelData(1)]
  const from = left.findIndex((v) => v !== 0)
  let joined = 0
  while (left[from + joined] === (joined + 1) / 131072 && right[from + joined] === -left[from + joined]) {
    joined++
  }
  return { frames: s.GFX_STREAM[0], from, joined, heard: left.filter((v) => v !== 0).length, dry: s.GFX_STREAM[4] }
}

const pages = process.argv.slice(2).map((file) => path.resolve(file))
const answer = await inChromium({
  route: (pathname) => {
    if (pathname === "/") {
      return { html: "<!doctype html><title>nish/gfx/stream</title>" }
    }
    const found = /^\/page-(\d+)\.mjs$/.exec(pathname)
    return found === null ? null : { file: pages[Number(found[1])] }
  },
  webgpu: false,
  expression: `(async () => {
    const hear = ${hear.toString()}
    const heard = []
    for (let i = 0; i < ${pages.length}; i++) {
      heard.push(await hear("/page-" + i + ".mjs"))
    }
    return heard
  })()`,
})
process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
