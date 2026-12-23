// Renders runtime/page-gfx-audio.mjs, or edited copies of it, with a real
// browser's WebAudio: headless Chromium plays each page's voices into an
// OfflineAudioContext, so no sound device is needed and the samples are the
// answer. `node tests/gfx/audio-page.mjs <page.mjs>...` prints one JSON line:
// `{ value }` with one record a page (see `hear`), `{ skip }` with no Chromium
// installed, or `{ error }`. tests/gfx/checks/audio.js spawns it.
import path from "node:path"
import { inChromium } from "./chromium.js"

// Runs in the browser, so it names nothing outside itself. For the page at
// `url`: the levels of a two-tone sound's 200 Hz and 6,000 Hz with no filter
// (`open`) and with a 500 Hz cutoff (`shut`), how many seconds a 0.5 s sound
// lasts at rate 1 and at rate 2 (`length`), the peak of 24 voices at full
// volume (`crowd`), that of one voice of 0.5 (`one`), and that of a voice from
// where a faint sound cut off at 200 Hz gives way to silence at full volume
// (`tail`).
const hear = async (url) => {
  const { createGfxAudio } = await import(url)
  const RATE = 48000
  const LENGTH = RATE / 2
  const tone = (hz, i) => Math.sin((2 * Math.PI * hz * i) / RATE)
  // Sound 0 is the two tones, sound 1 a square wave of 1, sound 2 one of 0.5,
  // sound 3 silence.
  const sounds = [
    (i) => 0.4 * tone(200, i) + 0.4 * tone(6000, i),
    (i) => (i % 480 < 240 ? 1 : -1),
    (i) => (i % 480 < 240 ? 0.5 : -0.5),
    () => 0,
  ]
  // The left channel of a second of `plays`, each [sound, rate, cutoff, volume],
  // a voice each from 0, and of `after` the same way from `SWAP` seconds.
  const SWAP = 0.1
  const render = async (plays, after = []) => {
    const s = {
      GFX_AUDIO: new Float64Array(9),
      GFX_VOICE_TABLE: new Float64Array(24 * 10),
      GFX_SOUND_TABLE: new Float64Array(64 * 3),
      GFX_SOUND_POOL: new Float32Array(sounds.length * LENGTH),
    }
    s.GFX_AUDIO[0] = sounds.length
    sounds.forEach((sample, id) => {
      s.GFX_SOUND_TABLE.set([id * LENGTH, LENGTH, RATE], id * 3)
      for (let i = 0; i < LENGTH; i++) {
        s.GFX_SOUND_POOL[id * LENGTH + i] = sample(i)
      }
    })
    const ask = (seq, asked) =>
      asked.forEach(([sound, rate, cutoff, volume = 1], voice) => {
        s.GFX_VOICE_TABLE.set([seq, sound, volume, 0, 0, 1, seq - 1, 0, rate, cutoff], voice * 10)
      })
    ask(1, plays)
    const offline = new OfflineAudioContext(2, RATE, RATE)
    // An offline context stays suspended until it renders, which the page
    // reads as a browser that has seen no gesture.
    Object.defineProperty(offline, "state", { value: "running" })
    const audio = createGfxAudio({
      storage: () => s,
      // biome-ignore lint/style/useNamingConvention: createGfxAudio's own option, a constructor
      Context: function Context() {
        return offline
      },
    })
    audio.unlock()
    audio.play()
    if (after.length > 0) {
      offline.suspend(SWAP).then(() => {
        ask(2, after)
        audio.play()
        return offline.resume()
      })
    }
    return (await offline.startRendering()).getChannelData(0)
  }
  const peak = (samples) => samples.reduce((most, v) => Math.max(most, Math.abs(v)), 0)
  // The amplitude of `hz` over 0.1 s to 0.4 s, whole periods of both tones.
  const level = (samples, hz) => {
    const [from, to] = [RATE / 10, (RATE * 4) / 10]
    let [re, im] = [0, 0]
    for (let i = from; i < to; i++) {
      re += samples[i] * Math.cos((2 * Math.PI * hz * i) / RATE)
      im += samples[i] * tone(hz, i)
    }
    return (2 * Math.hypot(re, im)) / (to - from)
  }
  const levels = (samples) => ({ low: level(samples, 200), high: level(samples, 6000) })
  const seconds = (samples) => (samples.findLastIndex((v) => Math.abs(v) > 0.01) + 1) / RATE
  const one = await render([[2, 1, 20000]])
  return {
    open: levels(await render([[0, 1, 20000]])),
    shut: levels(await render([[0, 1, 500]])),
    length: { plain: seconds(one), fast: seconds(await render([[2, 2, 20000]])) },
    crowd: peak(await render(new Array(24).fill([1, 1, 20000]))),
    one: peak(one),
    tail: peak((await render([[1, 1, 200, 0.01]], [[3, 1, 20000]])).slice(SWAP * RATE)),
  }
}

const pages = process.argv.slice(2).map((file) => path.resolve(file))
const answer = await inChromium({
  route: (pathname) => {
    if (pathname === "/") {
      return { html: "<!doctype html><title>nish/gfx/audio</title>" }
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
