// The playground page: the editor, the terminal, and the two workers behind
// Run. The build worker (`worker/build.mjs`) lives as long as the page and
// holds the compiler and LLVM; each Run starts a fresh run worker
// (`worker/run.mjs`), so Stop is `terminate()`.
//
// A share link only fills the editor. Nothing a link carries is compiled or
// run until the reader presses Run.

import { javascript } from "@codemirror/lang-javascript"
import { lintGutter, setDiagnostics } from "@codemirror/lint"
import { Prec } from "@codemirror/state"
import { oneDark } from "@codemirror/theme-one-dark"
import { keymap } from "@codemirror/view"
import { FitAddon } from "@xterm/addon-fit"
import { Terminal } from "@xterm/xterm"
import { basicSetup, EditorView } from "codemirror"
import { decodeShare, encodeShare } from "./share.mjs"

/* global PLAYGROUND_EXAMPLES */
/** `{ name, source }` for each file of `playground/examples/`, hello first. */
const EXAMPLES = PLAYGROUND_EXAMPLES

/** Bytes of one stdin hand-over; a longer line goes over in parts. */
const STDIN_BYTES = 64 * 1024

/** The diagnostic codes the refusal note lists, with the item each lights. */
const REFUSAL_CODES = new Set(["NL2652", "NL2404"])

/** The editor mark for each compiler severity; any other severity marks as info. */
const MARK_SEVERITY = { error: "error", warning: "warning" }

const byId = (id) => document.getElementById(id)
const runButton = byId("run")
const stopButton = byId("stop")
const statusLine = byId("status")
const progress = byId("progress")
const examples = byId("examples")
const allowPanics = byId("allow-panics")

const setStatus = (text, error = false) => {
  statusLine.textContent = text
  statusLine.classList.toggle("error", error)
}

// The editor.

const editor = new EditorView({
  parent: byId("editor"),
  extensions: [
    basicSetup,
    javascript({ typescript: true }),
    oneDark,
    lintGutter(),
    Prec.highest(
      keymap.of([
        {
          key: "Mod-Enter",
          run: () => {
            run()
            return true
          },
        },
      ])
    ),
  ],
})

const setSource = (source) => {
  editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: source } })
  editor.dispatch(setDiagnostics(editor.state, []))
}

/** The document offset of a 1-based line and column, clamped into the document. */
const offsetOf = (line, column) => {
  const doc = editor.state.doc
  const at = doc.line(Math.min(Math.max(line, 1), doc.lines))
  return Math.min(at.from + Math.max(column - 1, 0), at.to)
}

const jumpTo = (line, column) => {
  const at = offsetOf(line, column)
  editor.dispatch({ selection: { anchor: at }, scrollIntoView: true })
  editor.focus()
}

// The terminal.

const terminal = new Terminal({
  convertEol: true,
  cursorBlink: true,
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
  fontSize: 13,
  theme: { background: "#000000" },
})
const fit = new FitAddon()
terminal.loadAddon(fit)
terminal.open(byId("terminal"))
new ResizeObserver(() => fit.fit()).observe(byId("terminal"))
fit.fit()

const DIM = "\x1b[2m"
const RED = "\x1b[31m"
const YELLOW = "\x1b[33m"
const RESET = "\x1b[0m"

/** `main.ts:LINE:COL` in the terminal opens that place in the editor. */
terminal.registerLinkProvider({
  provideLinks: (row, callback) => {
    const text = terminal.buffer.active.getLine(row - 1)?.translateToString(true) ?? ""
    const links = []
    for (const match of text.matchAll(/main\.ts:(\d+):(\d+)/g)) {
      links.push({
        text: match[0],
        range: { start: { x: match.index + 1, y: row }, end: { x: match.index + match[0].length, y: row } },
        activate: () => jumpTo(Number(match[1]), Number(match[2])),
      })
    }
    callback(links)
  },
})

// stdin: the page keeps the line discipline (echo, backspace, Enter, Ctrl-D)
// and hands finished lines to the run worker through shared memory.

const encoder = new TextEncoder()
let typed = ""
/** Finished input not yet handed over: byte arrays, an empty one for Ctrl-D. */
let queued = []
/** The running program's shared buffers and whether it is waiting to read. */
let reading = null

const handOver = () => {
  if (reading === null || !reading.waiting || queued.length === 0) {
    return
  }
  const next = queued[0]
  const part = next.subarray(0, STDIN_BYTES)
  if (part.length === next.length) {
    queued.shift()
  } else {
    queued[0] = next.subarray(part.length)
  }
  reading.data.set(part)
  reading.waiting = false
  Atomics.store(reading.state, 1, part.length)
  Atomics.store(reading.state, 0, 1)
  Atomics.notify(reading.state, 0)
}

/** A CSI sequence, an SS3 key, or ESC and one character; built from its code so the pattern holds no raw control character. */
const ESCAPE_SEQUENCE = new RegExp(`${String.fromCharCode(0x1b)}(?:\\[[0-?]*[ -/]*[@-~]|O.|.)?`, "gs")

terminal.onData((data) => {
  if (reading === null) {
    return
  }
  // Keys xterm sends as escape sequences (arrows, Home, Delete, F-keys) are
  // not text: drop the whole sequence, not only its ESC.
  const text = data.replace(ESCAPE_SEQUENCE, "")
  for (const char of text) {
    if (char === "\r" || char === "\n") {
      terminal.write("\r\n")
      queued.push(encoder.encode(`${typed}\n`))
      typed = ""
    } else if (char === "\x7f") {
      if (typed.length > 0) {
        typed = Array.from(typed).slice(0, -1).join("")
        terminal.write("\b \b")
      }
    } else if (char === "\x04") {
      if (typed.length > 0) {
        queued.push(encoder.encode(typed))
        typed = ""
      }
      queued.push(new Uint8Array(0))
    } else if (char >= " ") {
      typed += char
      terminal.write(char)
    }
  }
  handOver()
})

// The build worker, made on the first Run and again after a Stop ends one.

let builder = null
let nextBuild = 0
/** The build in flight: its id and how to answer it. */
let pending = null

const buildWorker = () => {
  if (builder === null) {
    builder = new Worker(new URL("./build-worker.js", import.meta.url), { type: "module" })
    builder.onmessage = ({ data }) => {
      if (data.type === "progress") {
        showProgress(data.done, data.total)
        return
      }
      if (pending?.id === data.id) {
        const { resolve } = pending
        pending = null
        resolve(data)
      }
    }
    builder.onerror = (event) => {
      event.preventDefault()
      // A worker that failed to load or threw at the top is not reused.
      builder?.terminate()
      builder = null
      if (pending !== null) {
        const { resolve } = pending
        pending = null
        resolve({ type: "failed", message: event.message || "the build worker stopped" })
      }
    }
  }
  return builder
}

const showProgress = (done, total) => {
  progress.hidden = done >= total
  progress.querySelector("progress").value = total > 0 ? done / total : 0
  const mb = (bytes) => (bytes / 1e6).toFixed(0)
  progress.querySelector("span").textContent =
    `downloading the compiler and LLVM: ${mb(done)} of ${mb(total)} MB`
}

const build = (files, flags) =>
  new Promise((resolve) => {
    const id = ++nextBuild
    pending = { id, resolve }
    buildWorker().postMessage({ id, files, flags })
  })

// Run and Stop.

let runner = null
let stopped = false

const setRunning = (running) => {
  document.body.dataset.state = running ? "running" : "idle"
  runButton.disabled = running
  stopButton.disabled = !running
}

const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`

/** Light the refusal note's item for each listed code a diagnostic carries. */
const noteRefusals = (diagnostics) => {
  const note = byId("refusals")
  for (const item of note.querySelectorAll("li[data-code]")) {
    item.classList.remove("hit")
    item.querySelector(".said")?.remove()
  }
  for (const diagnostic of diagnostics) {
    if (!REFUSAL_CODES.has(diagnostic.code)) {
      continue
    }
    const item = note.querySelector(`li[data-code="${diagnostic.code}"]`)
    if (item !== null && !item.classList.contains("hit")) {
      item.classList.add("hit")
      const said = document.createElement("span")
      said.className = "said"
      said.textContent = `main.ts:${diagnostic.line}:${diagnostic.column} ${diagnostic.message}`
      item.append(said)
      note.open = true
    }
  }
}

const showDiagnostics = (diagnostics) => {
  const marks = []
  for (const diagnostic of diagnostics) {
    const ours = diagnostic.file === "main.ts" || diagnostic.file?.endsWith("/main.ts")
    const where = `${ours ? "main.ts" : diagnostic.file}:${diagnostic.line}:${diagnostic.column}`
    const colour = diagnostic.severity === "error" ? RED : YELLOW
    terminal.write(
      `${colour}${where} ${diagnostic.severity} ${diagnostic.code}${RESET} ${diagnostic.message}\r\n`
    )
    if (ours) {
      const from = offsetOf(diagnostic.line, diagnostic.column)
      const to = Math.max(
        offsetOf(diagnostic.endLine ?? diagnostic.line, diagnostic.endColumn ?? diagnostic.column),
        from
      )
      marks.push({
        from,
        to: to === from ? Math.min(from + 1, editor.state.doc.length) : to,
        severity: MARK_SEVERITY[diagnostic.severity] ?? "info",
        message: `${diagnostic.code}: ${diagnostic.message}`,
      })
    }
  }
  editor.dispatch(setDiagnostics(editor.state, marks))
  noteRefusals(diagnostics)
}

const run = async () => {
  if (runner !== null || pending !== null) {
    return
  }
  stopped = false
  setRunning(true)
  terminal.reset()
  terminal.write(`${DIM}$ nish run main.ts${RESET}\r\n`)
  setStatus("building…")
  const flags = allowPanics.checked ? ["--allow-panics"] : []
  const answer = await build({ "main.ts": editor.state.doc.toString() }, flags)
  if (stopped) {
    return
  }
  if (answer.type === "failed") {
    terminal.write(`${RED}the build failed: ${answer.message}${RESET}\r\n`)
    setStatus("the build failed", true)
    setRunning(false)
    return
  }
  const built = answer.built
  showDiagnostics(built.diagnostics)
  if (built.wasm === undefined) {
    if (built.diagnostics.length === 0 && built.stderr !== "") {
      terminal.write(`${RED}${built.stderr}${RESET}\r\n`)
    }
    terminal.write(`${DIM}${built.stage} failed: exit ${built.status}${RESET}\r\n`)
    setStatus(`refused: exit ${built.status}`, true)
    setRunning(false)
    return
  }
  terminal.write(
    `${DIM}compile ${seconds(built.times.compile)} · link ${seconds(built.times.link)}${RESET}\r\n`
  )
  setStatus("running")
  start(built.wasm)
}

const start = (wasm) => {
  // Without cross-origin isolation there is no shared memory: the program
  // still runs, and its first read fails in `Atomics.wait`.
  const Shared = crossOriginIsolated ? SharedArrayBuffer : ArrayBuffer
  const control = new Shared(12)
  const data = new Shared(STDIN_BYTES)
  typed = ""
  queued = []
  const state = new Int32Array(control)
  reading = { state, data: new Uint8Array(data), waiting: false }
  const worker = new Worker(new URL("./run-worker.js", import.meta.url), { type: "module" })
  runner = worker
  runner.onmessage = ({ data: message }) => {
    if (runner !== worker) {
      // Posted before Stop ended the worker: a later Run must not show it.
      return
    }
    if (message.type === "out") {
      // The program waits once too much output is still to be shown, so say
      // when the terminal has taken this much of it (`worker/run.mjs`).
      terminal.write(message.text, () => {
        Atomics.sub(state, 2, message.cost)
        Atomics.notify(state, 2)
      })
    } else if (message.type === "stdin") {
      reading.waiting = true
      handOver()
    } else if (message.type === "exit") {
      finish(`exit ${message.status}`, message.status !== 0)
    }
  }
  runner.onerror = (event) => {
    event.preventDefault()
    finish(`the program's worker failed: ${event.message}`, true)
  }
  runner.postMessage({ wasm, control, data }, [wasm.buffer])
}

const finish = (line, error) => {
  runner?.terminate()
  runner = null
  reading = null
  // Stop can end a program inside a coloured write.
  terminal.write(`${RESET}\r\n${DIM}${line}${RESET}\r\n`)
  setStatus(line, error)
  setRunning(false)
}

const stop = () => {
  if (runner !== null) {
    finish("stopped", true)
    return
  }
  if (pending !== null) {
    // A build cannot be interrupted inside the worker: end the worker, and the
    // next Run makes a fresh one (its download already cached).
    stopped = true
    builder.terminate()
    builder = null
    // Answer the waiting Run, which sees `stopped` and returns, so its
    // promise does not wait forever.
    const { resolve } = pending
    pending = null
    resolve({ type: "failed", message: "stopped" })
    progress.hidden = true
    terminal.write(`\r\n${DIM}stopped${RESET}\r\n`)
    setStatus("stopped", true)
    setRunning(false)
  }
}

runButton.addEventListener("click", () => run())
stopButton.addEventListener("click", stop)

// Examples and share links.

for (const [index, example] of EXAMPLES.entries()) {
  const option = document.createElement("option")
  option.value = String(index)
  option.textContent = example.name
  examples.append(option)
}
examples.addEventListener("change", () => {
  setSource(EXAMPLES[Number(examples.value)].source)
  history.replaceState(null, "", location.pathname + location.search)
})

byId("share").addEventListener("click", async () => {
  const hash = await encodeShare(editor.state.doc.toString())
  if (hash === null) {
    setStatus("this program is too large for a share link", true)
    return
  }
  history.replaceState(null, "", hash)
  try {
    await navigator.clipboard.writeText(location.href)
    setStatus("link copied")
  } catch {
    setStatus("the link is in the address bar")
  }
})

/** Fill the editor from the address's hash, or with the first example. */
const load = async () => {
  const shared = await decodeShare(location.hash)
  if (shared?.source !== undefined) {
    setSource(shared.source)
    examples.selectedIndex = -1
    setStatus("loaded from a share link: press Run to run it")
    return
  }
  setSource(EXAMPLES[0].source)
  examples.selectedIndex = 0
  if (shared?.error !== undefined) {
    setStatus(`${shared.error}; showing ${EXAMPLES[0].name}`, true)
  } else if (!crossOriginIsolated) {
    setStatus("this page is not cross-origin isolated: a program cannot read stdin", true)
  }
}

// A share link pasted over this page's own address, or Back to an earlier
// one, changes only the hash: load it as a fresh visit does, without running.
addEventListener("hashchange", () => load())

setRunning(false)
await load()
document.body.dataset.ready = "true"
