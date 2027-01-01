// Checks the example end to end, inside the nish repository:
//
//   node check.mjs <the directory build.mjs wrote>
//
// It starts <dir>/server on a port of the server's choosing and runs two
// players against it. Each player is a child process running the built page's
// nish/page-game.mjs under Node, as tests/game-page/check.mjs does, with
// the fake canvas of tests/page-frame/fakes.mjs and Node's own fetch and
// WebSocket, so the bytes cross a real connection. Node imports no module over
// http:, so a player imports the page's modules from <dir>/page and fetches
// game.wasm from the server. A player moves its pointer, waits for the
// other's cursor, types a line, reports what it holds once the other's line
// has arrived, and plays on until the check closes its stdin, so its own line
// is never cut off on the way out.
// Prints one `ok <name>` or `not ok <name>\t<detail>` line per check, then
// `checks: <n>`; the `game-net-chat` section of tests/run.js turns each line
// into a check and compares the count, so a run cut short is caught.

import { spawn } from "node:child_process"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { installClock, World } from "../../tests/page-frame/fakes.mjs"

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
/** How long a player or a close may take before the check gives up on it. */
const PATIENCE_MS = 20000

/** What a fake does where the page's own does something no check reads. */
const nothing = () => undefined

// --- One player ---------------------------------------------------------------

/**
 * Plays as `seed` at the address `page`, with the modules of the built page
 * directory `built`: points at (`x`, `y`) in game pixels, types `word` once
 * another player's cursor shows, prints what the game holds once it has its
 * own line and another player's (or patience ran out) as one JSON line, and
 * plays on until its stdin closes.
 */
const play = async (page, built, seed, x, y, word) => {
  // What index.html imports, from the files the build shipped.
  const shipped = (file) => import(pathToFileURL(path.join(built, file)).href)
  const { startGame } = await shipped("nish/page-game.mjs")
  const { CHAT_KEYS } = await shipped("keys.mjs")
  const world = new World().install()
  const canvas = world.canvas
  // The layout, focus and attributes a page's canvas has: 640x360, so one game pixel is two.
  Object.assign(Object.getPrototypeOf(canvas), {
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 640, height: 360 }),
    focus: nothing,
    hasAttribute(name) {
      return name in this.attributes
    },
    setAttribute(name, value) {
      this.attributes[name] = String(value)
    },
    setPointerCapture: nothing,
  })
  const listens = { addEventListener: nothing, removeEventListener: nothing }
  Object.assign(globalThis, listens, {
    document: { ...listens, baseURI: page, visibilityState: "visible" },
    // What the socket resolves the game's "/ws" against.
    location: { href: page },
    devicePixelRatio: 1,
    matchMedia: (media) => ({ media, matches: true, ...listens }),
  })
  globalThis.ResizeObserver = class {
    observe = nothing
    disconnect = nothing
  }
  canvas.style ??= {}
  const clock = installClock()
  const game = await startGame(canvas, "game.wasm", {
    seed,
    keys: CHAT_KEYS,
    loader: await shipped("game.mjs"),
  })
  const state = () => game.module.views().storage
  const key = (k, code) => {
    for (const type of ["keydown", "keyup"]) {
      canvas.dispatch(type, { key: k, code, repeat: false, preventDefault: nothing })
    }
  }
  /** The other players this one sees: [id, x, y] each. */
  const peers = () => {
    const p = state().PEERS
    const seen = []
    for (let i = 0; i + 3 < p.length; i += 4) {
      if (p[i + 3] > 0) {
        seen.push([p[i], p[i + 1], p[i + 2]])
      }
    }
    return seen
  }
  /** The chat lines this player holds: [sender, text] each, sender 0 for its own. */
  const lines = () => {
    const s = state()
    const held = []
    for (let i = 0; i < s.ME[8]; i++) {
      const text = s.LINE_TEXT.subarray(i * 40, i * 40 + s.LINE_META[i * 2 + 1])
      held.push([s.LINE_META[i * 2], String.fromCharCode(...text)])
    }
    return held
  }

  canvas.dispatch("pointermove", { clientX: x * 2, clientY: y * 2, pointerType: "mouse" })
  let typed = false
  let now = 0
  // One display frame, and so one step, every few milliseconds of real time:
  // the page moves the socket's bytes between frames.
  const frame = async () => {
    now += 1000 / 60
    clock.tick(now)
    await sleep(2)
  }
  const has = (mine) => lines().some(([sender]) => (sender === 0) === mine)
  const deadline = Date.now() + PATIENCE_MS
  while (Date.now() < deadline && !(peers().length > 0 && has(true) && has(false))) {
    await frame()
    if (!typed && peers().length > 0) {
      typed = true
      for (const c of word) {
        key(c, `Key${c.toUpperCase()}`)
      }
      key("Enter", "Enter")
    }
  }
  process.stdout.write(`${JSON.stringify({ id: state().ME[0], peers: peers(), lines: lines() })}\n`)
  // The other player may still be waiting for this one's line.
  let open = true
  process.stdin.on("end", () => {
    open = false
  })
  process.stdin.resume()
  while (open) {
    await frame()
  }
  game.stop()
  process.exit(0)
}

if (process.argv[2] === "--play") {
  const [url, built, seed, x, y, word] = process.argv.slice(3)
  await play(url, built, Number(seed), Number(x), Number(y), word)
}

// --- The check ----------------------------------------------------------------

const dir = path.resolve(process.argv[2])
const results = []
const check = (name, ok, detail) => {
  results.push(ok ? `ok ${name}` : `not ok ${name}\t${detail === undefined ? "" : detail}`)
}

const server = spawn(path.join(dir, "server"), ["0", path.join(dir, "page")], {
  stdio: ["ignore", "pipe", "inherit"],
})
const exited = new Promise((resolve) => server.on("exit", (code, signal) => resolve(signal ?? code)))
/** The server's first line names where it listens. */
const url = await new Promise((resolve) => {
  let text = ""
  server.stdout.on("data", (chunk) => {
    text += chunk
    const found = /^game-net-chat: (http:\/\/127\.0\.0\.1:\d+\/)\n/.exec(text)
    if (found !== null) {
      resolve(found[1])
    }
  })
  exited.then(() => resolve(null))
})
check("the server prints where it listens", url !== null, "it exited first")

// Under Node, so a file the help screen imports and the build left out is a failure here.
const help = await import(pathToFileURL(path.join(dir, "page", "nish", "page-gfx-help.mjs")).href).catch(
  (error) => error
)
check(
  "the help screen loads from the files the build shipped",
  typeof help.showGfxHelp === "function",
  help.message
)

const children = []
if (url !== null) {
  try {
    const page = await fetch(url)
    check(
      "the server serves the page at /",
      page.status === 200 &&
        (page.headers.get("content-type") ?? "").startsWith("text/html") &&
        (await page.text()).includes("startGame"),
      `${page.status} ${page.headers.get("content-type")}`
    )
    const wasm = await fetch(new URL("game.wasm", url))
    await wasm.arrayBuffer()
    check(
      "the server serves game.wasm as application/wasm",
      wasm.headers.get("content-type") === "application/wasm",
      wasm.headers.get("content-type")
    )

    const glue = await fetch(new URL("game.mjs", url))
    await glue.arrayBuffer()
    check(
      "the server serves game.mjs as JavaScript",
      (glue.headers.get("content-type") ?? "").startsWith("text/javascript"),
      glue.headers.get("content-type")
    )

    // --- Two players ---
    let reported = 0
    const player = (seed, x, y, word) =>
      new Promise((resolve) => {
        const child = spawn(
          process.execPath,
          [fileURLToPath(import.meta.url), "--play", url, path.join(dir, "page"), seed, x, y, word].map(
            String
          ),
          {
            stdio: ["pipe", "pipe", "pipe"],
          }
        )
        children.push(child)
        let out = ""
        let err = ""
        let done = false
        /** Once every player has reported, or one has died, none has anything to wait for. */
        const report = () => {
          if (!done) {
            done = true
            reported += 1
          }
          if (reported === 2 || child.exitCode !== null) {
            for (const c of children) {
              c.stdin.end()
            }
          }
        }
        child.stdout.on("data", (chunk) => {
          out += chunk
          if (out.includes("\n")) {
            report()
          }
        })
        child.stderr.on("data", (chunk) => (err += chunk))
        child.on("exit", (code) => {
          report()
          try {
            resolve({ ...JSON.parse(out), shown: "" })
          } catch {
            resolve({ id: -1, peers: [], lines: [], shown: `exit ${code}: ${out}${err}` })
          }
        })
      })
    const [ann, bob] = await Promise.all([player(11, 40, 50, "hello"), player(22, 300, 170, "howdy")])
    const shown = JSON.stringify({ ann, bob })
    check("each player's id is its seed", ann.id === 11 && bob.id === 22, shown)
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
    check(
      "the first player sees the second's cursor where it points",
      same(ann.peers, [[22, 300, 170]]),
      shown
    )
    check("the second player sees the first's cursor where it points", same(bob.peers, [[11, 40, 50]]), shown)
    const holds = (who, sender, said) => who.lines.some((line) => same(line, [sender, said]))
    check(
      "the first player holds its own line and the second's",
      holds(ann, 0, "hello") && holds(ann, 22, "howdy"),
      shown
    )
    check(
      "the second player holds its own line and the first's",
      holds(bob, 0, "howdy") && holds(bob, 11, "hello"),
      shown
    )
    check("no line is relayed back to its sender", ann.lines.length === 2 && bob.lines.length === 2, shown)

    // --- What the server refuses ---
    /** Opens a connection to /ws, lets `use` send on it, and answers the code it is closed with. */
    const closedWith = (use) =>
      new Promise((resolve) => {
        const ws = new WebSocket(new URL("ws", url.replace("http:", "ws:")))
        const timer = setTimeout(() => resolve("still open"), PATIENCE_MS)
        ws.onopen = () => use(ws)
        ws.onclose = (e) => {
          clearTimeout(timer)
          resolve(e.code)
        }
      })
    const text = await closedWith((ws) => ws.send("hello"))
    check("a text message is closed 1003", text === 1003, text)
    const short = await closedWith((ws) => ws.send(new Uint8Array(4)))
    check("a message shorter than its head is closed 1008", short === 1008, short)
    const longest = await closedWith((ws) => {
      ws.send(new Uint8Array(45))
      ws.close(1000)
    })
    const long = await closedWith((ws) => ws.send(new Uint8Array(46)))
    check(
      "a message of 45 bytes is taken and a longer one is closed 1009",
      longest === 1000 && long === 1009,
      `${longest} ${long}`
    )
    const left = await closedWith((ws) => ws.close(1000))
    check("a player that leaves is closed 1000", left === 1000, left)

    server.kill("SIGTERM")
    const timer = setTimeout(() => server.kill("SIGKILL"), PATIENCE_MS)
    const status = await exited
    clearTimeout(timer)
    check("SIGTERM ends the server with exit 0", status === 0, status)
  } finally {
    // A check that threw leaves nothing listening or playing behind it.
    for (const child of children) {
      child.kill("SIGKILL")
    }
    if (server.exitCode === null && server.signalCode === null) {
      server.kill("SIGKILL")
    }
  }
}

process.stdout.write(`${results.join("\n")}\nchecks: ${results.length}\n`)
