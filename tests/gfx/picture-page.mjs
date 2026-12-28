// The page run of WP113 S8's checks: runtime/page-gfx-picture.mjs, or the
// edited copy of it named by argv, over a table laid out as
// std/gfx/picture.wasm32.ts lays it out, files served on 127.0.0.1 by this
// process, Node's own fetch, and a stand-in for the browser's decoder and for
// the images. It prints one JSON object of answers. A process of its own,
// because tests/gfx.js calls its checks without awaiting them. Every wait
// here is for an event the page file or the server must give, and one that
// never comes is named in `threw` after DEADLINE. What only a browser decides is in
// tests/gfx/picture-browser.mjs.
import http from "node:http"
import { gzipSync } from "node:zlib"

const { createGfxPictures } = await import(process.argv[2])

// Node's TextDecoder reads shared memory and a browser's refuses it.
const NodeDecoder = globalThis.TextDecoder
globalThis.TextDecoder = class extends NodeDecoder {
  decode(bytes, options) {
    if (bytes?.buffer instanceof SharedArrayBuffer) {
      throw new TypeError("a view of shared memory")
    }
    return super.decode(bytes, options)
  }
}

const ROW = 8
const LOADING = 1
const READY = 2
const FAILED = 3
const MIB = 1024 * 1024
const MOST = 32 * MIB

/** A file the stand-in decoder takes: `PIC`, its width and its height. */
const picture = (width, height) => Buffer.from([80, 73, 67, width, height])
const GOOD = picture(4, 3)
// The largest file taken: seven bytes over and over, so that a piece left out,
// moved or repeated shows, whatever sizes the pieces come in.
const WHOLE = Buffer.concat([GOOD, Buffer.alloc(MOST - GOOD.length, "0123456")])

/** Far longer than any load here takes, and shorter than the time this process is given. */
const DEADLINE = 45000

/** What `event` answers, or an error that names `what` once DEADLINE has gone by without it. */
const within = async (event, what) => {
  let timer = null
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`waited ${DEADLINE} ms for ${what}`)), DEADLINE)
  })
  try {
    return await Promise.race([event, late])
  } finally {
    clearTimeout(timer)
  }
}

// The answers a check holds back, by pathname, until it lets them go.
const held = new Map()

/** Answers the request held as `name`, once the server has seen it. */
const letGo = async (name) => {
  while (!held.has(name)) {
    await within(new Promise((resolve) => server.once("request", resolve)), `a request for ${name}`)
  }
  held.get(name)()
}
const FILES = {
  "/good": (res) => res.end(GOOD),
  "/narrow": (res) => res.end(picture(2, 3)),
  "/page.html": (res) => res.end("<!doctype html><title>no such picture</title>"),
  "/broken-server": (res) => res.writeHead(503).end(GOOD),
  "/most": (res) => res.end(WHOLE),
  "/more": (res) => res.end(Buffer.concat([GOOD, Buffer.alloc(MOST - GOOD.length + 1)])),
  // An honest Content-Length of a few KiB in front of 33 MiB.
  "/packed": (res) => {
    const packed = gzipSync(Buffer.concat([GOOD, Buffer.alloc(33 * MIB)]))
    res.writeHead(200, { "Content-Encoding": "gzip", "Content-Length": packed.length }).end(packed)
  },
  // Ends only at 64 MiB, so that a page file with no limit still answers.
  "/endless": (res) => {
    let sent = 0
    const more = () => {
      while (sent < 64) {
        sent++
        if (!res.write(Buffer.alloc(MIB))) {
          res.once("drain", more)
          return
        }
      }
      res.end()
    }
    more()
  },
  // Says 100 bytes, sends 5 and hangs up.
  "/cut": (res) => {
    res.writeHead(200, { "Content-Length": 100 })
    res.write(GOOD, () => res.destroy())
  },
  // A 204 has no body at all.
  "/nothing": (res) => res.writeHead(204).end(),
  "/hung-up": (res) => res.destroy(),
}
const server = http.createServer((req, res) => {
  const name = new URL(req.url, "http://x").pathname
  if (name.startsWith("/held")) {
    held.set(name, () => res.end(GOOD))
  } else if (FILES[name] === undefined) {
    // A picture all the same: only the status says that it is not the file.
    res.writeHead(404).end(GOOD)
  } else {
    FILES[name](res)
  }
})
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
const origin = `http://127.0.0.1:${server.address().port}`

const realFetch = globalThis.fetch
let asked = []
globalThis.fetch = (url, options) => {
  asked.push({ url, options })
  return realFetch(url, options)
}

let decodes = []
let decoded = null
// Set by a check that lets a decode go itself.
let holdDecode = null
globalThis.createImageBitmap = async (blob, options) => {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  decodes.push(options)
  decoded = bytes
  if (holdDecode !== null) {
    await holdDecode()
  }
  if (bytes[0] !== 80 || bytes[1] !== 73 || bytes[2] !== 67) {
    throw new Error("no picture")
  }
  const bitmap = { width: bytes[3], height: bytes[4], closed: 0, close: () => bitmap.closed++ }
  made.push(bitmap)
  return bitmap
}
let made = []

/**
 * A module with nothing asked for yet, its images 4 by 3, and its page half. A
 * `base` of null is a page that has no address.
 */
const world = ({ base = `${origin}/`, takes = 1, shared = false } = {}) => {
  asked = []
  decodes = []
  made = []
  holdDecode = null
  held.clear()
  const buffer = (bytes) => (shared ? new SharedArrayBuffer(bytes) : new ArrayBuffer(bytes))
  const rows = new Int32Array(buffer(64 * ROW * 4))
  const paths = new Uint8Array(buffer(16384))
  const uploads = []
  let used = 0
  let count = 0
  let wakes = 0
  let waiting = null
  const pictures = createGfxPictures({
    images: {
      fits: (image, width, height) => image === 0 && width === 4 && height === 3,
      picture: (image, layer, bitmap) => {
        uploads.push({ image, layer, closed: bitmap.closed })
        return takes
      },
    },
    storage: () => ({ GFX_PICTURES: rows, GFX_PICTURE_PATHS: paths }),
    base: base ?? undefined,
    wake: () => {
      wakes++
      waiting?.()
    },
  })
  return {
    pictures,
    rows,
    uploads,
    wakes: () => wakes,
    /** What gfxLoadPicture writes for `path`, text or bytes. */
    ask: (path, layer = 0) => {
      const bytes = typeof path === "string" ? new TextEncoder().encode(path) : path
      paths.set(bytes, used)
      rows.set([0, layer, LOADING, 0, 0, 0, used, used + bytes.length], count * ROW)
      used += bytes.length
      count++
    },
    /** Resolves once `n` loads in all have ended. */
    ended: async (n) => {
      while (wakes < n) {
        const wake = new Promise((resolve) => {
          waiting = resolve
        })
        await within(wake, `load ${wakes + 1} of ${n} to end`)
      }
    },
    state: (id) => rows[id * ROW + 2],
    reason: (id) => rows[id * ROW + 3],
    size: (id) => `${rows[id * ROW + 4]}x${rows[id * ROW + 5]}`,
  }
}

/** One load of `path` taken to its end, or as far as `take` when it asks for nothing. */
const one = async (path, options) => {
  const w = world(options)
  w.ask(path)
  w.pictures.take()
  if (asked.length > 0) {
    await w.ended(1)
  }
  w.pictures.step()
  return w
}
const failedWith = (w, reason) => w.state(0) === FAILED && w.reason(0) === reason && w.uploads.length === 0

const got = {}
const check = (name, ok) => {
  got[name] = ok
}

const loads = async () => {
  const w = world()
  w.ask("good", 5)
  w.pictures.take()
  await w.ended(1)
  check("a decoded picture changes nothing until step", w.state(0) === LOADING && w.uploads.length === 0)
  w.pictures.step()
  check(
    "step uploads it to the layer asked for and says it is ready",
    w.state(0) === READY && w.uploads.length === 1 && w.uploads[0].image === 0 && w.uploads[0].layer === 5
  )
  check("a picture is closed after its upload, once", w.uploads[0].closed === 0 && made[0].closed === 1)
  check("a ready picture's row has its size", w.size(0) === "4x3")
  const { colorSpaceConversion, premultiplyAlpha } = decodes[0]
  check(
    "the browser is told to leave colours and alpha as the file has them",
    colorSpaceConversion === "none" && premultiplyAlpha === "none"
  )
  check("a picture's own origin is the only one sent cookies", asked[0].options.credentials === "same-origin")
  check("a load that ended well is not aborted", asked[0].options.signal.aborted === false)
  w.pictures.step()
  check("a picture is uploaded once", w.uploads.length === 1)
  const threads = await one("good", { shared: true })
  check("a path in shared memory is read", threads.state(0) === READY)
}

const answers = async () => {
  const missing = await one("missing")
  check("a 404 fails with its status, picture or not", failedWith(missing, 404))
  check("the body of a refusal is given up", asked[0].options.signal.aborted === true)
  check("a 503 fails with its status", failedWith(await one("broken-server"), 503))
  check("a server that hangs up fails the load", failedWith(await one("hung-up"), 3))
  check("an answer with no body is no picture", failedWith(await one("nothing"), 5))
  check("a body shorter than its Content-Length fails the load", failedWith(await one("cut"), 3))
  check("a file the decoder refuses fails the load", failedWith(await one("page.html"), 5))
}

const sizes = async () => {
  const most = await one("most")
  check("a file of exactly 32 MiB is decoded", most.state(0) === READY)
  check("the decoder is given the whole file, in order", WHOLE.equals(decoded))
  check("a byte more fails as too large", failedWith(await one("more"), 4) && decodes.length === 0)
  const endless = await one("endless")
  check("a body that goes on fails as too large", failedWith(endless, 4))
  check("a body past the limit is given up", asked[0].options.signal.aborted === true)
  check("the bytes are counted unpacked, whatever Content-Length says", failedWith(await one("packed"), 4))
  const narrow = await one("narrow")
  check("a picture of another size fails and is not uploaded", failedWith(narrow, 6))
  check("a picture of another size is closed", made[0].closed === 1)
  check("the row of another size has the picture's", narrow.size(0) === "2x3")
  const refused = await one("good", { takes: 0 })
  check("an upload the images refuse fails the load", refused.state(0) === FAILED && refused.reason(0) === 7)
  check("a refused upload is closed", made[0].closed === 1)
}

const addresses = async () => {
  for (const [name, address] of [
    ["data:", "data:image/png;base64,UElDBAM="],
    ["blob:", `blob:${origin}/7b0f3a52-0000-4000-8000-000000000000`],
    ["file:", "file:///etc/passwd"],
    ["javascript:", "javascript:0"],
  ]) {
    const w = await one(address)
    check(`${name} is refused and nothing is asked for`, failedWith(w, 2) && asked.length === 0)
  }
  const named = await one(`http://user@127.0.0.1:${server.address().port}/good`)
  check("an address with a user name is refused", failedWith(named, 2) && asked.length === 0)
  const secret = await one(`http://:pass@127.0.0.1:${server.address().port}/good`)
  check("an address with a password is refused", failedWith(secret, 2) && asked.length === 0)
  const page = await one("good", { base: `http://user:pass@127.0.0.1:${server.address().port}/` })
  check("the page's own name and password are left out", page.state(0) === READY && asked[0].url === `${origin}/good`)
  const nowhere = world({ base: "about:blank" })
  nowhere.ask("good")
  nowhere.pictures.take()
  nowhere.pictures.step()
  check("a path with no address to be against is refused", failedWith(nowhere, 2))
  const alone = await one(`${origin}/good`, { base: null })
  check("a page with no address loads a whole http: address", alone.state(0) === READY)
  const other = await one(`${origin}/good`, { base: "http://localhost:1/" })
  check("a whole http: address is asked for as it is", other.state(0) === READY)
  const bad = await one(new Uint8Array([103, 0xff, 111]))
  check("a path that is not UTF-8 is refused", failedWith(bad, 1) && asked.length === 0)
  await one("\ufeffgood")
  check("a mark at the start of a path is part of it", asked[0].url === `${origin}/%EF%BB%BFgood`)
}

/** A refused address ends like a load that failed: at `step()`, in a frame that draws it. */
const refusals = async () => {
  const w = world()
  w.ask("data:,")
  w.pictures.take()
  check("a refused address changes nothing until step", w.state(0) === LOADING)
  check("a refused address asks for the frame that shows it", w.wakes() === 1)
  w.pictures.step()
  check("step says that the address was refused", failedWith(w, 2))
  // Names of their own: a request given up here may reach the server late.
  const next = world()
  for (let i = 0; i < 4; i++) {
    next.ask(`held-next-${i}`)
  }
  next.ask("data:,")
  next.pictures.take()
  await letGo("/held-next-0")
  await next.ended(1)
  next.pictures.step()
  // The frame this step belongs to is the last that is sure to be drawn.
  check("an address refused when a place comes free fails in the same step", next.state(4) === FAILED)
  next.pictures.destroy()
}

const places = async () => {
  const w = world()
  for (let i = 0; i < 6; i++) {
    w.ask(`held-${i}`)
  }
  // Every row's answer waits for the server to have seen its request.
  w.pictures.take()
  w.pictures.take()
  w.pictures.step()
  check("four loads run and a fifth waits", asked.length === 4 && w.state(4) === LOADING)
  await letGo("/held-2")
  await w.ended(1)
  w.pictures.take()
  check("a decoded picture keeps its place until step", asked.length === 4)
  w.pictures.step()
  check(
    "step gives the place to the next in line, one for one",
    asked.length === 5 && asked[4].url === `${origin}/held-4` && w.state(2) === READY
  )
  w.pictures.destroy()
  check("a stop aborts every load that runs", asked.every(({ options }, i) => i === 2 || options.signal.aborted))
  const full = world()
  for (let i = 0; i < 64; i++) {
    full.ask("data:,")
  }
  full.pictures.take()
  full.pictures.step()
  check(
    "a refused address takes no place and a full table ends",
    Array.from({ length: 64 }, (_, i) => full.state(i)).every((s) => s === FAILED)
  )
}

/** Lets every promise that can settle now settle. */
const settled = () => new Promise((resolve) => setImmediate(resolve))

const stops = async () => {
  const w = world()
  let release = null
  let decoding = null
  const begun = new Promise((resolve) => {
    decoding = resolve
  })
  holdDecode = () =>
    new Promise((resolve) => {
      release = resolve
      decoding()
    })
  w.ask("good")
  w.pictures.take()
  await within(begun, "the decode to begin")
  w.pictures.destroy()
  release()
  await settled()
  check("a picture decoded after the stop is closed", made.length === 1 && made[0].closed === 1)
  check("a load that ends after the stop wakes nothing", w.wakes() === 0)
  w.ask("good")
  w.pictures.take()
  w.pictures.step()
  check("a stopped page asks for nothing more", asked.length === 1)
  const late = world()
  late.ask("good")
  late.pictures.take()
  await late.ended(1)
  late.pictures.destroy()
  check("a picture that waits for step at the stop is closed", made[0].closed === 1)
  late.pictures.step()
  check("a stopped page uploads nothing", late.uploads.length === 0)
}

try {
  await loads()
  await answers()
  await sizes()
  await addresses()
  await refusals()
  await places()
  await stops()
} catch (e) {
  got.threw = String(e?.stack ?? e)
}
console.log(JSON.stringify(got))
process.exit(0)
