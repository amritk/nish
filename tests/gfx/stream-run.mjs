// Runs runtime/page-gfx-stream.mjs, or edited copies of it, over a fake
// AudioContext that lays each block it is started with onto one timeline, as
// a browser would mix it. `node tests/gfx/stream-run.mjs <page.mjs>...` prints
// one JSON line: for each page, each case's name with whether it held. A copy
// of runtime/page-gfx-audio.mjs is asked the cases of the output both share.
// tests/gfx/checks/stream.js spawns it.
import path from "node:path"
import { pathToFileURL } from "node:url"

const RATE = 48000
const MARGIN = 256

// A page's stream over a fake context: `kit.at(frame)` sets the context's
// clock, `kit.wall(ms)` the page's own, and `kit.push(n)` writes the next `n`
// frames as the module does, frame i holding i + 1 on the left and -(i + 1)
// on the right.
const kitOf = (createGfxStream) => {
  const s = {
    GFX_AUDIO: new Float64Array(9),
    GFX_STREAM: new Float64Array(7),
    GFX_STREAM_RING: new Float32Array(16384),
  }
  const stream = s.GFX_STREAM
  const master = { name: "master" }
  const kit = { s, stream, sources: [], buffers: 0, levels: [], refuse: false, stopThrows: false, torn: false, ms: 1000 }
  const context = {
    state: "running",
    currentTime: 0,
    createBuffer: (channels, length, rate) => {
      if (kit.refuse) {
        throw new Error("NotSupportedError")
      }
      kit.buffers++
      const sides = Array.from({ length: channels }, () => new Float32Array(length))
      const buffer = {
        length,
        rate,
        sides,
        getChannelData: (side) => {
          // A buffer opened to be filled must not still be playing.
          const now = Math.round(context.currentTime * RATE)
          kit.torn ||= kit.sources.some((source) => source.buffer === buffer && source.at + length > now)
          return sides[side]
        },
      }
      return buffer
    },
    createBufferSource: () => {
      const source = {
        buffer: null,
        to: null,
        at: -1,
        stopped: 0,
        connect: (to) => {
          source.to = to
        },
        start: (when = 0) => {
          source.at = Math.max(Math.round(when * RATE), Math.round(context.currentTime * RATE))
          source.data = [0, 1].map((side) => source.buffer.sides[side].slice())
          kit.sources.push(source)
        },
        stop: () => {
          source.stopped++
          if (kit.stopThrows) {
            throw new Error("InvalidStateError")
          }
        },
      }
      return source
    },
  }
  kit.context = context
  kit.at = (frame) => {
    context.currentTime = frame / RATE
  }
  kit.wall = (ms) => {
    kit.ms = ms
  }
  kit.push = (n) => {
    for (let i = 0; i < n; i++) {
      const at = 2 * (stream[0] % 8192)
      stream[0]++
      s.GFX_STREAM_RING[at] = stream[0]
      s.GFX_STREAM_RING[at + 1] = -stream[0]
    }
    stream[3] = 1
  }
  // What the context plays: the sum of every source's samples at each frame.
  kit.timeline = () => {
    const end = kit.sources.reduce((most, source) => Math.max(most, source.at + 1024), 0)
    const sides = [new Float64Array(end), new Float64Array(end)]
    for (const source of kit.sources) {
      sides.forEach((side, k) => {
        source.data[k].forEach((v, i) => {
          side[source.at + i] += v
        })
      })
    }
    return sides
  }
  kit.audio = createGfxStream({
    storage: () => kit.s,
    output: { context: () => kit.context, master: () => master, level: (audio) => kit.levels.push(audio) },
    now: () => kit.ms,
  })
  kit.master = master
  return kit
}

// Whether the timeline is silent but for frames first to last, one after
// another from `at`.
const plays = (kit, first, last, at) => {
  const [left, right] = kit.timeline()
  return left.every((v, i) => {
    const want = i >= at && i <= at + last - first ? first + i - at : 0
    // -0 and 0 are both silence.
    return v === want && right[i] + want === 0
  })
}

const CASES = {
  joined: (kit) => {
    // Uneven pushes over twice the ring's length, 16 ms apart.
    const sizes = [1536, 700, 1, 1300, 128, 1024, 2100, 513]
    kit.at(4800)
    kit.audio.play()
    let clock = 4800
    for (let i = 0; i < 24; i++) {
      kit.push(sizes[i % sizes.length])
      kit.audio.play()
      clock += 768
      kit.at(clock)
      kit.audio.play()
      if (kit.stream[2] !== 4800 + MARGIN + kit.stream[0] - clock) {
        return false
      }
    }
    return !kit.torn && kit.stream[4] === 0 && kit.stream[1] === kit.stream[0] && plays(kit, 1, kit.stream[0], 4800 + MARGIN)
  },
  connected: (kit) => {
    kit.push(1536)
    kit.audio.play()
    return kit.sources.length === 2 && kit.sources.every((source) => source.to === kit.master)
  },
  pooled: (kit) => {
    for (let i = 0; i < 400; i++) {
      kit.at(i * 800)
      kit.push(i === 0 ? 1536 : 800)
      kit.audio.play()
    }
    return kit.sources.length > 400 && kit.buffers <= 6
  },
  dry: (kit) => {
    kit.push(1536)
    kit.audio.play()
    kit.at(MARGIN + 1535)
    kit.audio.play()
    const before = kit.stream[4] === 0 && kit.stream[2] === 1 && kit.stream[3] === 1
    kit.at(MARGIN + 1536)
    kit.audio.play()
    const one = kit.stream[4] === 1 && kit.stream[2] === 0 && kit.stream[3] === 0
    kit.at(90000)
    kit.audio.play()
    kit.audio.play()
    return before && one && kit.stream[4] === 1
  },
  restarts: (kit) => {
    kit.push(1000)
    kit.audio.play()
    kit.at(20000)
    kit.push(1000)
    kit.audio.play()
    const [left] = kit.timeline()
    return (
      kit.stream[4] === 1 &&
      kit.stream[3] === 1 &&
      kit.stream[2] === MARGIN + 1000 &&
      left[20000 + MARGIN - 1] === 0 &&
      left[20000 + MARGIN] === 1001 &&
      left[20000 + MARGIN + 999] === 2000
    )
  },
  closed: (kit) => {
    kit.push(3000)
    kit.audio.play()
    // gfxStreamClose, as the module writes it.
    kit.stream[1] = kit.stream[0]
    kit.stream[2] = 0
    kit.stream[3] = 0
    kit.stream[6]++
    kit.at(500)
    kit.audio.play()
    const stopped = kit.sources.length === 3 && kit.sources.every((source) => source.stopped === 1)
    kit.at(90000)
    kit.audio.play()
    const quiet = kit.stream[4] === 0
    kit.stream[6]++
    kit.push(100)
    kit.audio.play()
    // The first close let go of its sources, so the second stops none again.
    const once = kit.sources.slice(0, 3).every((source) => source.stopped === 1)
    return stopped && quiet && once && kit.sources.length === 4 && kit.sources[3].at === 90000 + MARGIN
  },
  // A close is acted on once: what is pushed after it plays on.
  kept: (kit) => {
    kit.push(100)
    kit.audio.play()
    kit.stream[6]++
    kit.push(3000)
    kit.audio.play()
    kit.at(500)
    kit.audio.play()
    return kit.sources.length === 4 && kit.sources[0].stopped === 1 && kit.sources.slice(1).every((source) => source.stopped === 0)
  },
  // The buffers a close cut are free at once.
  reused: (kit) => {
    kit.push(3000)
    kit.audio.play()
    const before = kit.buffers
    kit.stream[6]++
    kit.push(3000)
    kit.audio.play()
    return before === 3 && kit.sources.length === 6 && kit.buffers === 3
  },
  // A close and a push in one frame: the new blocks do not wait for the old.
  reopened: (kit) => {
    kit.push(3000)
    kit.audio.play()
    kit.stream[6]++
    kit.push(100)
    kit.audio.play()
    return kit.sources.length === 4 && kit.sources[3].at === MARGIN
  },
  unheard: (kit) => {
    kit.context.state = "suspended"
    kit.push(1536)
    kit.audio.play()
    const full = kit.stream[1] === 1536 && kit.stream[2] === MARGIN + 1536
    kit.wall(1010)
    kit.audio.play()
    const later = kit.stream[2] === MARGIN + 1536 - 480
    kit.wall(1100)
    kit.audio.play()
    return full && later && kit.stream[4] === 1 && kit.sources.length === 0 && kit.stream[2] === 0
  },
  contextless: (kit) => {
    kit.context = null
    kit.push(1536)
    kit.audio.play()
    return kit.stream[1] === 1536 && kit.stream[2] === MARGIN + 1536 && kit.sources.length === 0
  },
  // The first gesture: what was dropped still counts as time to come.
  started: (kit) => {
    kit.context.state = "suspended"
    kit.push(1536)
    kit.audio.play()
    kit.context.state = "running"
    kit.at(480)
    kit.push(128)
    kit.audio.play()
    return kit.stream[4] === 0 && kit.sources.length === 1 && kit.sources[0].at === 480 + MARGIN + 1536
  },
  // A context suspended with blocks still to play, and resumed 50 ms later.
  resumed: (kit) => {
    kit.push(3000)
    kit.audio.play()
    kit.context.state = "suspended"
    kit.audio.play()
    kit.wall(1050)
    kit.push(128)
    kit.audio.play()
    kit.context.state = "running"
    kit.push(128)
    kit.audio.play()
    return kit.sources.length === 4 && kit.sources[3].at === MARGIN + 3000
  },
  // The same, run dry while it was suspended.
  resumedDry: (kit) => {
    kit.push(3000)
    kit.audio.play()
    kit.context.state = "suspended"
    kit.audio.play()
    kit.wall(1500)
    kit.audio.play()
    kit.context.state = "running"
    kit.push(128)
    kit.audio.play()
    return kit.stream[4] === 1 && kit.sources.length === 4 && kit.sources[3].at === MARGIN + 3000
  },
  refused: (kit) => {
    kit.refuse = true
    kit.push(1536)
    kit.audio.play()
    kit.refuse = false
    kit.push(128)
    kit.audio.play()
    return kit.stream[2] === MARGIN + 1664 && kit.sources.length === 1 && kit.sources[0].at === MARGIN + 1536
  },
  ended: (kit) => {
    kit.push(1536)
    kit.audio.play()
    kit.stopThrows = true
    kit.audio.close()
    return kit.sources.length === 2 && kit.sources.every((source) => source.stopped === 1)
  },
  levelled: (kit) => {
    kit.audio.play()
    return kit.levels.length === 1 && kit.levels[0] === kit.s.GFX_AUDIO
  },
  unstored: (kit) => {
    const { GFX_STREAM: _, ...ringOnly } = kit.s
    const { GFX_STREAM_RING: __, ...streamOnly } = kit.s
    for (const s of [undefined, ringOnly, streamOnly]) {
      kit.s = s
      kit.audio.play()
    }
    return kit.levels.length === 0
  },
}

// runtime/page-gfx-audio.mjs's output, over a context class that takes a rate
// unless it is `fussy`: what `new Context` was given, and what it answered.
const outputOf = (createGfxAudioOutput, rate, fussy = false) => {
  const asked = []
  const joined = []
  class Context {
    constructor(options) {
      asked.push(options?.sampleRate)
      if (fussy && options?.sampleRate !== undefined) {
        throw new Error("NotSupportedError")
      }
      this.state = "running"
      this.destination = "destination"
    }
    resume() {
      return Promise.resolve()
    }
    close() {
      return Promise.resolve()
    }
    createGain() {
      return { gain: { value: 9 }, connect: (to) => joined.push(["gain", to?.curve === undefined ? to : "shaper"]) }
    }
    createWaveShaper() {
      return { curve: null, connect: (to) => joined.push(["shaper", to]) }
    }
  }
  // biome-ignore lint/style/useNamingConvention: createGfxAudioOutput's own option, a constructor
  return { asked, joined, output: createGfxAudioOutput({ Context, rate }) }
}

const OUTPUT_CASES = {
  rated: (make) => {
    const { asked, output } = outputOf(make, RATE)
    output.unlock()
    output.unlock()
    return asked.length === 1 && asked[0] === RATE && output.context() !== null
  },
  fallsBack: (make) => {
    const { asked, output } = outputOf(make, RATE, true)
    output.unlock()
    return asked.length === 2 && asked[1] === undefined && output.context() !== null
  },
  unrated: (make) => {
    const { asked, output } = outputOf(make, undefined, true)
    output.unlock()
    return asked.length === 1 && output.context() !== null
  },
  limited: (make) => {
    const { joined, output } = outputOf(make, RATE)
    output.unlock()
    output.level(new Float64Array(9))
    return joined.map((pair) => pair.join()).join(" ") === "shaper,destination gain,shaper" && output.master().gain.value === 0.25
  },
  // A game with a stream and no nish/gfx/audio state to read a volume from.
  full: (make) => {
    const { output } = outputOf(make, RATE)
    output.unlock()
    output.level(undefined)
    return output.master().gain.value === 0.25
  },
}

const answers = []
for (const file of process.argv.slice(2)) {
  const answer = {}
  try {
    const { createGfxStream, createGfxAudioOutput } = await import(pathToFileURL(path.resolve(file)).href)
    const [cases, subject] =
      createGfxStream === undefined
        ? [OUTPUT_CASES, () => createGfxAudioOutput]
        : [CASES, () => kitOf(createGfxStream)]
    for (const [name, holds] of Object.entries(cases)) {
      try {
        answer[name] = holds(subject())
      } catch (e) {
        answer[name] = String(e)
      }
    }
  } catch (e) {
    answer.threw = String(e)
  }
  answers.push(answer)
}
console.log(JSON.stringify(answers))
