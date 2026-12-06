/**
 * `nish/term-io` — opening a terminal, drawing frames, reading events and
 * leaving it as it was: the one entry point that uses the other term modules
 * and does the I/O.
 *
 *     import { defaultTerminalOptions, runTerminal, TermInput, Frame } from "nish/term-io"
 *
 * - `runTerminal(options, state, update, render)` is the whole program loop:
 *   it opens the terminal, runs `update(state, input)` at
 *   `options.stepsPerSecond` fixed steps a second, calls `render(state, frame)`
 *   whenever the refresh controller (`nish/term-rate`) lets a frame go out,
 *   presents it and closes the terminal when `update` answers false or the
 *   user quits (Ctrl-C under the kitty keyboard protocol; a plain Ctrl-C is
 *   SIGINT, after which the runtime writes the restore string). It answers
 *   `Err` with one sentence when the terminal cannot be opened or stdin ends.
 * - `openTerminal(options)` answers a `Terminal`, for a program that runs its
 *   own loop with `readEvents`, `present`, `stats` and `close`.
 *
 * Opening refuses a pipe on stdin or stdout, enters raw mode and the alternate
 * screen, hides the cursor, probes the terminal (`nish/term-probe`, at most
 * `TERM_PROBE_TIMEOUT_MS`) and turns on what the options ask for and the
 * terminal has: the kitty keyboard protocol (`CSI > 11 u`: key releases and
 * Ctrl-C as a key), mouse reports (1000, 1002 or 1003, in SGR form 1006, with
 * pixel coordinates 1016 when the terminal has them), bracketed paste (2004)
 * and focus reports (1004).
 *
 * Before each change reaches the terminal, the runtime's restore string
 * (`setTerminalRestore`) is set to undo everything — cancel any half-written
 * escape (CAN), end synchronized output, delete the kitty image, pop the kitty
 * keyboard flags, turn mouse, paste and focus reports off, reset the style,
 * show the cursor and leave the alternate screen — so a panic or a signal
 * leaves the terminal as it was.
 *
 * `present()` draws the `Screen` and the `Framebuffer`, if the options gave
 * one, with the best backend the terminal has capped by the controller
 * (`min(caps.graphics, decision.backendCap)`), at the controller's resolution
 * divisor and palette, wrapped in synchronized output when the terminal has it,
 * as one write. It follows the frame with a DSR 5 query (`CSI 5 n`), whose
 * answer (`CSI 0 n`) acknowledges the frame to the controller and marks the
 * input before it as delivered to `KeyState`.
 *
 * No answer from the terminal reaches the program: one that arrives after the
 * probe gave up (a slow link) is taken, and a cell size among them is learned.
 * `close` reads the acknowledgements still in flight before it leaves raw mode,
 * so none is echoed onto the shell's line.
 *
 * A frame's cost to the controller is the program's `update` and `render`
 * since the last frame plus encoding it, not the write: a write that blocks
 * on a slow link is the link's time, which the acknowledgements measure.
 *
 * Steady state allocates nothing per frame that outlives it: the frame's
 * strings live in `Terminal.send`'s scope, the pixel encoders write into one
 * `PixelBytes`, and a read that holds only frame acknowledgements is counted
 * without being decoded.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */
import { isTerminal, readStdin, setRawMode, setTerminalRestore, terminalSize, waitStdin } from "nish:term"
import { monotonicNanos } from "nish:process"
import {
  EVENT_QUIT,
  EVENT_REPLY,
  EVENT_RESIZE,
  Canvas,
  FixedStep,
  KeyDecoder,
  KeyState,
  Screen,
  TermEvent,
  beginSync,
  endSync,
  enterAltScreen,
  hideCursor,
  leaveAltScreen,
  resetStyle,
  showCursor,
} from "nish/term"
import { TermCaps, TermEnv, TermProbe, probeQueries } from "nish/term-probe"
import { RATE_FIRST, RateController, RateOptions, TermStats, drawStatsOverlay } from "nish/term-rate"
import {
  GRAPHICS_ASCII,
  GRAPHICS_HALFBLOCK,
  GRAPHICS_KITTY,
  GRAPHICS_SIXEL,
  Framebuffer,
  PixelBytes,
  PixelRect,
  drawAscii,
  drawHalfBlocks,
  fitFramebuffer,
  kittyDelete,
  kittyFrame,
  scaleFramebuffer,
  sixelFrame,
} from "nish/term-pixels"

/** The kitty image id a `Terminal` draws its framebuffer as. */
const TERM_IO_IMAGE_ID: i32 = 1

/** How long the session decoder holds an unfinished escape sequence, in milliseconds. */
const TERM_IO_ESCAPE_MS: f64 = 40.0

/** How long after the last acknowledgement arrived `KeyState` stops measuring silence against it, in milliseconds. */
const TERM_IO_WATERMARK_MS: f64 = 1000.0

/** The frame acknowledgements a `Terminal` remembers the send times of. */
const TERM_IO_ACKS: i32 = 64

/** The least and most `close` waits for the acknowledgements still in flight, in milliseconds. */
const TERM_IO_DRAIN_MIN_MS: f64 = 50.0
const TERM_IO_DRAIN_MAX_MS: f64 = 500.0

/** The bytes one read takes. */
const TERM_IO_READ: i32 = 4096

/** The size assumed when the terminal will not say. */
const TERM_IO_COLS: i32 = 80
const TERM_IO_ROWS: i32 = 24

/** What `openTerminal` and `runTerminal` turn on, and how the frame loop runs. */
export class TerminalOptions {
  /** Fixed `update` steps a second (60). */
  stepsPerSecond: i32
  /** The least frame rate the controller keeps before it cuts detail (10). */
  minFps: i32
  /** The most frames a second (60). */
  maxFps: i32
  /** A fixed frame rate, or 0 to let the controller choose (0). */
  fixedFps: i32
  /** Whether 120 frames a second may be chosen (false). */
  allow120: boolean
  /** `RATE_FIRST` or `DETAIL_FIRST`, from `nish/term-rate` (`RATE_FIRST`). */
  prefer: i32
  /** Mouse reports: 0 (off), 1000 (clicks), 1002 (drags) or 1003 (all motion) (0). */
  mouse: i32
  /** Bracketed paste, so a paste is one `EVENT_PASTE` (true). */
  paste: boolean
  /** Focus reports, `EVENT_FOCUS` (false). */
  focus: boolean
  /** The kitty keyboard protocol where the terminal has it: real releases, Ctrl-C as a key (true). */
  kittyKeyboard: boolean
  /** Whether Ctrl-C, when it arrives as a key, quits (true). */
  quitOnCtrlC: boolean
  /** How long after a held key's last repeat it counts as released, without the kitty protocol (100). */
  releaseGapMs: f64
  /** The framebuffer's width in pixels, or 0 for none (0). Either side 0 means no framebuffer. */
  framebufferWidth: i32
  /** The framebuffer's height in pixels, or 0 for none (0). */
  framebufferHeight: i32
  /** The corner (`CORNER_*` from `nish/term-rate`) to draw the stats overlay in, or -1 for none (-1). */
  overlay: i32
  /**
   * The backend to use, as `NISH_TERM_GRAPHICS` names one ("kitty", "sixel",
   * "halfblock" or "ascii"), or "" to take the best the terminal has (""). The
   * variable, when it is set, wins; the probe refuses a backend the terminal
   * did not answer for, as it does the variable's.
   */
  graphics: string

  /** The defaults each field's comment gives in brackets. */
  constructor() {
    this.stepsPerSecond = 60
    this.minFps = 10
    this.maxFps = 60
    this.fixedFps = 0
    this.allow120 = false
    this.prefer = RATE_FIRST
    this.mouse = 0
    this.paste = true
    this.focus = false
    this.kittyKeyboard = true
    this.quitOnCtrlC = true
    this.releaseGapMs = 100.0
    this.framebufferWidth = 0
    this.framebufferHeight = 0
    this.overlay = -1
    this.graphics = ""
  }
}

/**
 * The options a program starts from and changes what it needs in.
 *
 * @returns A fresh `TerminalOptions` holding the default each field's comment gives.
 */
export const defaultTerminalOptions = (): TerminalOptions => new TerminalOptions()

/** The monotonic clock in milliseconds. */
const termIoNowMs = (): f64 => toF64(monotonicNanos()) / 1000000.0

/** The environment variable `name`, or "" when it is unset. */
const termIoGetenv = (name: string): string => {
  const v: string | null = getenv(name)
  return v === null ? "" : v
}

/** The variables `nish/term-probe` reads, with `graphics` standing for `NISH_TERM_GRAPHICS` when it is unset. */
const termIoEnv = (graphics: string): TermEnv => {
  const env: TermEnv = new TermEnv()
  env.term = termIoGetenv("TERM")
  env.colorterm = termIoGetenv("COLORTERM")
  env.termProgram = termIoGetenv("TERM_PROGRAM")
  env.tmux = termIoGetenv("TMUX")
  env.sty = termIoGetenv("STY")
  env.sshConnection = termIoGetenv("SSH_CONNECTION")
  env.sshClient = termIoGetenv("SSH_CLIENT")
  env.sshTty = termIoGetenv("SSH_TTY")
  env.noColor = termIoGetenv("NO_COLOR")
  const forced: string = termIoGetenv("NISH_TERM_GRAPHICS")
  env.nishTermGraphics = forced === "" ? graphics : forced
  env.nishTermFps = termIoGetenv("NISH_TERM_FPS")
  return env
}

/** The `GRAPHICS_*` a `TermCaps.graphics` name stands for. */
const termIoGraphics = (name: string): i32 => {
  if (name === "kitty") {
    return GRAPHICS_KITTY
  }
  if (name === "sixel") {
    return GRAPHICS_SIXEL
  }
  return name === "halfblock" ? GRAPHICS_HALFBLOCK : GRAPHICS_ASCII
}

/** A probed cell size clamped to 1–256 pixels, or 0 when the probe did not learn it. */
const termIoCellPx = (px: i32): i32 => {
  if (px <= 0) {
    return 0
  }
  return px > 256 ? 256 : px
}

/** Whether `e` is the answer to DSR 5, `CSI 0 n`: a frame acknowledgement. */
const termIoIsAck = (e: TermEvent): boolean =>
  e.type === EVENT_REPLY && e.introducer === 91 && e.prefix === 0 && e.intermediate === 0 && e.reply === 110

/**
 * How many `CSI 0 n` make up `buf[0, n)` exactly, or -1 when it holds
 * anything else: the read a frame loop gets most often, counted without
 * decoding it.
 */
const termIoOnlyAcks = (buf: u8[], n: i32): i32 => {
  if (n <= 0 || n % 4 !== 0) {
    return -1
  }
  const len: i32 = toI32(buf.length)
  if (n > len) {
    return -1
  }
  for (let i: i32 = 0; i >= 0 && i < len - 3 && i < n; i = i + 4) {
    if (buf[i] !== 27 || buf[i + 1] !== 91 || buf[i + 2] !== 48 || buf[i + 3] !== 110) {
      return -1
    }
  }
  return (n / 4) | 0
}

/** Parameter `i` of a reply, or -1 when it has fewer. */
const termIoParam = (e: TermEvent, i: i32): i32 => (i < toI32(e.params.length) ? e.params[i] : -1)

/**
 * The slot of the acknowledgement ring after `at`: the next one, and 0 after the last.
 *
 * @param at A slot of the ring.
 * @returns The slot after it.
 */
const termIoAckNext = (at: i32): i32 => (at >= 0 && at < TERM_IO_ACKS - 1 ? at + 1 : 0)

/**
 * An open terminal: what it can do, the `Screen` and `Framebuffer` a program
 * draws into, and the state that reads its events and paces its frames.
 * Made by `openTerminal`.
 */
export class Terminal {
  /** The options it was opened with. */
  options: TerminalOptions
  /** What the probe found the terminal can do. */
  caps: TermCaps
  /** The cell grid the program draws into, the terminal's size. */
  screen: Screen
  /** Half-block pixels drawn on `screen`, two to a cell. */
  canvas: Canvas
  /** The pixels the program draws into, `options.framebufferWidth × framebufferHeight`. */
  framebuffer: Framebuffer
  /** The framebuffer shrunk by the controller's resolution divisor. */
  scaled: Framebuffer
  /** The buffer a kitty or sixel frame is encoded into before it is written. */
  pixels: PixelBytes
  /** Turns the bytes read from stdin into events. */
  decoder: KeyDecoder
  /** Which keys are down, and the releases made up from silence without the kitty protocol. */
  keys: KeyState
  /** Paces the frames and chooses their detail from how fast the terminal acknowledges them. */
  rate: RateController
  /** The events read during the probe, handed to the program first. */
  private held: TermEvent[]
  /** The send times of the frames not yet acknowledged, a ring of `TERM_IO_ACKS`. */
  private ackSent: f64[]
  private ackHead: i32
  /** The frames sent whose acknowledgement has not come back, up to the most the ring holds. */
  ackCount: i32
  private readBuf: u8[]
  /** Where the framebuffer is drawn, for `rectCols × rectRows` cells and `rectBackend`. */
  private rect: PixelRect
  /** When the last frame acknowledgement arrived, or -1. */
  private lastAckMs: f64
  /** The last acknowledged frame's own round trip, in milliseconds, which the controller's smoothed one trails. */
  private lastRttMs: f64
  /**
   * The program's work toward the next frame (its `update` and `render`), in nanoseconds, which `present` adds to the frame's cost.
   * @internal Used by `runTerminal`.
   */
  workNs: f64
  /** When the last frame's write began, on the monotonic clock. */
  private sendStartNs: i64
  /** The cells, backend and framebuffer size `rect` was fitted to. */
  private rectCols: i32
  private rectRows: i32
  private rectBackend: i32
  private rectWidth: i32
  private rectHeight: i32
  /** The best backend the terminal has, a `GRAPHICS_*`. */
  graphics: i32
  /** The backend the last frame used. */
  backend: i32
  /** A cell's width in pixels as the terminal reported it, at most 256; 0 when it did not say. */
  cellWidthPx: i32
  /** A cell's height in pixels as the terminal reported it, at most 256; 0 when it did not say. */
  cellHeightPx: i32
  /** The size `terminalSize` last answered. */
  private sizeCols: i32
  private sizeRows: i32
  /** The size last given to the `Screen`, before it clamped it, which `checkResize` compares. */
  private shownCols: i32
  private shownRows: i32
  /** The mouse mode turned on, or 0. */
  private mouseMode: i32
  private open: boolean
  private kittyKeyboardOn: boolean
  private pixelMouseOn: boolean
  private pasteOn: boolean
  private focusOn: boolean
  /** Whether a kitty image may be on the screen, so closing deletes it. */
  private kittyImage: boolean
  /** Whether the last frame sent pixels, so a framebuffer emptied since takes them off the screen. */
  private pixelsShown: boolean
  /** Whether `screen` was drawn in 256 colours last frame. */
  palette256: boolean

  /**
   * A terminal already in raw mode and probed, before anything is turned on;
   * `openTerminal` makes one and turns on what the options ask for.
   *
   * @param options The program's options.
   * @param caps What the probe found.
   * @param cols The terminal's columns.
   * @param rows The terminal's rows.
   * @param held The events that arrived during the probe, which `readEvents` hands over first.
   */
  constructor(options: TerminalOptions, caps: TermCaps, cols: i32, rows: i32, held: TermEvent[]) {
    this.options = options
    this.caps = caps
    this.palette256 = !caps.trueColor
    this.screen = new Screen(cols, rows, this.palette256)
    this.screen.sync = false
    this.canvas = new Canvas(this.screen)
    const fbW: i32 =
      options.framebufferWidth > 0 && options.framebufferHeight > 0 ? options.framebufferWidth : 0
    const fbH: i32 = fbW > 0 ? options.framebufferHeight : 0
    this.framebuffer = new Framebuffer()
    const sized: Result<void, string> = this.framebuffer.tryResize(fbW, fbH)
    if (sized.isErr()) {
      // Never from `openTerminal`, which refuses a size past 2^31 - 1 pixels;
      // a `Terminal` made directly with one keeps no framebuffer.
      this.framebuffer = new Framebuffer()
    }
    this.scaled = new Framebuffer()
    this.pixels = new PixelBytes(4096)
    this.decoder = new KeyDecoder(TERM_IO_ESCAPE_MS)
    this.keys = new KeyState()
    this.keys.quitOnCtrlC = options.quitOnCtrlC
    this.keys.releaseGapMs = options.releaseGapMs
    const rateOptions: RateOptions = new RateOptions()
    rateOptions.probeRttMs = caps.probeRttMs > 0.0 ? caps.probeRttMs : 0.0
    rateOptions.minFps = options.minFps
    rateOptions.maxFps = options.maxFps
    rateOptions.fixedFps = options.fixedFps
    rateOptions.prefer = options.prefer
    rateOptions.allow120 = options.allow120
    rateOptions.remoteHint = caps.remoteHint
    rateOptions.envFps = parseInt(termIoGetenv("NISH_TERM_FPS"))
    this.rate = new RateController(rateOptions)
    // The probe carries `NISH_TERM_FPS` without reading it; the controller applies it, so say so here.
    if (rateOptions.envFps > 0) {
      const forced: string = `NISH_TERM_FPS=${termIoGetenv("NISH_TERM_FPS")}: ${this.rate.fixedFps} frames a second`
      caps.overrides = caps.overrides === "" ? forced : `${caps.overrides}; ${forced}`
    }
    this.held = held
    this.ackSent = new Array<f64>(TERM_IO_ACKS)
    this.ackSent.fill(0.0)
    this.ackHead = 0
    this.ackCount = 0
    this.readBuf = new Array<u8>(TERM_IO_READ)
    this.readBuf.fill(0)
    this.rect = new PixelRect(0, 0, 0, 0, 0, 0, 0.0)
    this.rectCols = -1
    this.rectRows = -1
    this.rectBackend = -1
    this.rectWidth = -1
    this.rectHeight = -1
    this.pixelsShown = false
    this.graphics = termIoGraphics(caps.graphics)
    this.backend = this.graphics
    this.cellWidthPx = termIoCellPx(caps.cellWidthPx)
    this.cellHeightPx = termIoCellPx(caps.cellHeightPx)
    this.sizeCols = cols
    this.sizeRows = rows
    this.shownCols = cols
    this.shownRows = rows
    this.lastAckMs = -1.0
    this.lastRttMs = 0.0
    this.workNs = 0.0
    this.sendStartNs = 0
    this.mouseMode = 0
    this.open = true
    this.kittyKeyboardOn = false
    this.pixelMouseOn = false
    this.pasteOn = false
    this.focusOn = false
    this.kittyImage = false
  }

  /** The bytes that undo everything turned on: what `close` writes and the runtime writes on a panic or signal. */
  private restoreString(): string {
    let s: string = "\x18\x1b[?2026l"
    if (this.kittyImage) {
      s = s + kittyDelete(TERM_IO_IMAGE_ID)
    }
    if (this.kittyKeyboardOn) {
      s = s + "\x1b[<u"
    }
    if (this.mouseMode > 0) {
      s = s + (this.pixelMouseOn ? "\x1b[?1016l" : "") + `\x1b[?1006l\x1b[?${this.mouseMode}l`
    }
    if (this.pasteOn) {
      s = s + "\x1b[?2004l"
    }
    if (this.focusOn) {
      s = s + "\x1b[?1004l"
    }
    return s + resetStyle() + showCursor() + leaveAltScreen()
  }

  /** Set the runtime's restore string to `restoreString()`, then write `bytes`, which turn something on. */
  private turnOn(bytes: string): void {
    setTerminalRestore(this.restoreString())
    write(bytes)
  }

  /**
   * Turn on what the options ask for and the terminal has, the restore string kept ahead of each.
   * @internal Called by `openTerminal`.
   */
  enable(): void {
    const o: TerminalOptions = this.options
    if (o.kittyKeyboard && this.caps.kittyKeyboard) {
      this.kittyKeyboardOn = true
      this.keys.releasesAreSynthetic = false
      this.turnOn("\x1b[>11u")
    }
    if (o.mouse === 1000 || o.mouse === 1002 || o.mouse === 1003) {
      this.mouseMode = o.mouse
      this.pixelMouseOn = this.caps.pixelMouse && this.cellWidthPx > 0 && this.cellHeightPx > 0
      this.decoder.pixelMouse = this.pixelMouseOn
      this.decoder.cellWidthPx = this.cellWidthPx
      this.decoder.cellHeightPx = this.cellHeightPx
      this.turnOn(`\x1b[?${o.mouse}h\x1b[?1006h` + (this.pixelMouseOn ? "\x1b[?1016h" : ""))
    }
    if (o.paste) {
      this.pasteOn = true
      this.turnOn("\x1b[?2004h")
    }
    if (o.focus) {
      this.focusOn = true
      this.turnOn("\x1b[?1004h")
    }
    if (this.graphics === GRAPHICS_KITTY && this.framebuffer.pixelWidth() > 0) {
      // Before the first frame, so a panic mid-image deletes it.
      this.kittyImage = true
      setTerminalRestore(this.restoreString())
    }
  }

  /**
   * Undo everything `openTerminal` did and leave raw mode. The
   * acknowledgements still in flight are read first, for twice the round trip
   * (the controller's or the last frame's, whichever is longer; 50 to
   * 500 ms), so the terminal's answers are not echoed after the program. A
   * second call does nothing.
   */
  close(): void {
    if (!this.open) {
      return
    }
    this.open = false
    write(this.restoreString())
    this.drainAcks()
    setTerminalRestore("")
    setRawMode(false)
  }

  /**
   * Read and drop input until every frame sent is answered, stdin ends or the
   * round trip's bound passes. Before any answer the probe's round trip is
   * the one known.
   */
  private drainAcks(): void {
    // Each count is an i32, so their sum is taken in i64, where it fits.
    let owed: i64 = toI64(this.rate.unacked()) + toI64(this.rate.stale)
    let rtt: f64 = this.rate.rttMs > this.lastRttMs ? this.rate.rttMs : this.lastRttMs
    rtt = rtt > this.caps.probeRttMs ? rtt : this.caps.probeRttMs
    let bound: f64 = 2.0 * rtt
    bound = bound > TERM_IO_DRAIN_MIN_MS ? bound : TERM_IO_DRAIN_MIN_MS
    bound = bound < TERM_IO_DRAIN_MAX_MS ? bound : TERM_IO_DRAIN_MAX_MS
    const deadline: f64 = termIoNowMs() + bound
    let ended: boolean = false
    while (owed > 0 && !ended) {
      const left: i32 = toI32(Math.ceil(deadline - termIoNowMs()))
      if (left <= 0 || !waitStdin(left)) {
        return
      }
      const buf: u8[] = this.readBuf
      const n: i32 = readStdin(buf, 0, toI32(buf.length))
      if (n > 0) {
        const only: i32 = this.decoder.waiting() ? -1 : termIoOnlyAcks(buf, n)
        if (only > 0) {
          owed = owed - toI64(only)
        } else {
          for (const e of this.decoder.feedEvents(buf, n, termIoNowMs())) {
            if (termIoIsAck(e) && owed > 0) {
              owed = owed - 1
            }
          }
        }
      } else if (n !== -11) {
        ended = true
      }
    }
  }

  /**
   * What the controller measured, with the backend the last frame actually
   * used.
   *
   * @returns The controller's own stats object, updated in place on every tick, not a copy: a
   *   caller who keeps it past the next tick copies the fields it needs.
   */
  stats(): TermStats {
    const s: TermStats = this.rate.stats()
    s.backend = this.backend
    return s
  }

  /** Read `terminalSize` into `sizeCols` and `sizeRows`; its array dies here. */
  private readSize(): void {
    const size: i32[] = terminalSize()
    if (toI32(size.length) >= 2 && size[0] > 0 && size[1] > 0) {
      this.sizeCols = size[0]
      this.sizeRows = size[1]
    }
  }

  /**
   * Take a new terminal size, if there is one: the `Screen` takes it and the
   * framebuffer is fitted again. It compares the size the terminal answers, not
   * the `Screen`'s, which clamps a huge one, so a huge terminal is not resized
   * every frame.
   *
   * @returns True when the size changed since the last call.
   */
  checkResize(): boolean {
    this.readSize()
    if (this.sizeCols === this.shownCols && this.sizeRows === this.shownRows) {
      return false
    }
    this.shownCols = this.sizeCols
    this.shownRows = this.sizeRows
    this.screen.resize(this.sizeCols, this.sizeRows)
    this.canvas = new Canvas(this.screen)
    this.screen.invalidate()
    this.rectCols = -1
    return true
  }

  /** Forget the send times of the frames the controller gave up on, oldest first, so the ring holds only frames it still waits for. */
  private dropLost(): void {
    const unacked: i32 = this.rate.unacked()
    let head: i32 = this.ackHead
    let count: i32 = this.ackCount
    while (count > 0 && count > unacked) {
      head = termIoAckNext(head)
      count = count - 1
    }
    this.ackHead = head
    this.ackCount = count
  }

  /** Remember that a frame acknowledgement was asked for at `nowMs`. */
  private ackPush(nowMs: f64): void {
    let head: i32 = this.ackHead
    let count: i32 = this.ackCount
    if (count >= TERM_IO_ACKS) {
      head = termIoAckNext(head)
      count = TERM_IO_ACKS - 1
    }
    // The ring keeps `0 <= head < TERM_IO_ACKS` and now holds fewer than
    // `TERM_IO_ACKS`; the test states both where the slot is computed.
    const sent: f64[] = this.ackSent
    if (head >= 0 && count >= 0 && count < TERM_IO_ACKS) {
      // The slot `count` past `head`, wrapped once; the sum is taken in i64, where it is exact.
      const end: i64 = toI64(head) + toI64(count)
      const wide: i64 = end < toI64(TERM_IO_ACKS) ? end : end - toI64(TERM_IO_ACKS)
      const at: i32 = wide < toI64(0) || wide >= toI64(sent.length) ? -1 : toI32(wide)
      if (at >= 0 && at < toI32(sent.length)) {
        sent[at] = nowMs
      }
      count = count + 1
    }
    this.ackHead = head
    this.ackCount = count
  }

  /**
   * `count` acknowledgements arrived at `nowMs`: each answers the controller
   * and, unless it is the late answer of a frame the controller gave up on,
   * marks its frame's send time delivered.
   */
  private acked(count: i32, nowMs: f64): void {
    for (let k: i32 = 0; k < count; k++) {
      this.dropLost()
      const head: i32 = this.ackHead
      const pending: i32 = this.ackCount
      const sent: f64[] = this.ackSent
      if (this.rate.stale === 0 && pending > 0 && head >= 0 && head < toI32(sent.length)) {
        const sentAtMs: f64 = sent[head]
        this.keys.delivered(sentAtMs)
        this.lastRttMs = nowMs - sentAtMs
        this.ackHead = termIoAckNext(head)
        this.ackCount = pending - 1
      }
      this.rate.ackReceived(nowMs)
    }
    if (count > 0) {
      this.lastAckMs = nowMs
    }
  }

  /** A reply other than an acknowledgement, which came after the probe: learn the cell size from it if the probe did not. */
  private lateReply(e: TermEvent): void {
    if (
      this.cellWidthPx > 0 ||
      e.introducer !== 91 ||
      e.prefix !== 0 ||
      e.intermediate !== 0 ||
      e.reply !== 116
    ) {
      return
    }
    let w: i32 = 0
    let h: i32 = 0
    if (termIoParam(e, 0) === 6) {
      h = termIoParam(e, 1)
      w = termIoParam(e, 2)
    } else if (termIoParam(e, 0) === 4) {
      // Read into locals: the prover clears a divisor that is a local behind `d > 0`.
      const cols: i32 = this.sizeCols
      const rows: i32 = this.sizeRows
      if (cols > 0 && rows > 0) {
        h = (termIoParam(e, 1) / rows) | 0
        w = (termIoParam(e, 2) / cols) | 0
      }
    }
    if (termIoCellPx(w) > 0 && termIoCellPx(h) > 0) {
      this.cellWidthPx = termIoCellPx(w)
      this.cellHeightPx = termIoCellPx(h)
      this.caps.cellWidthPx = this.cellWidthPx
      this.caps.cellHeightPx = this.cellHeightPx
      this.decoder.cellWidthPx = this.cellWidthPx
      this.decoder.cellHeightPx = this.cellHeightPx
      this.rectCols = -1
      // Pixel mouse waited on the cell size; the mouse is on, so add it.
      if (this.mouseMode > 0 && this.caps.pixelMouse && !this.pixelMouseOn) {
        this.pixelMouseOn = true
        this.decoder.pixelMouse = true
        this.turnOn("\x1b[?1016h")
      }
    }
  }

  /**
   * Take decoded `events`, read at `nowMs`: the program's go through
   * `KeyState` into `out`, then the acknowledgements count. Every reply is
   * the terminal's and is taken here, a late cell size learned.
   */
  private take(events: TermEvent[], nowMs: f64, out: TermEvent[]): void {
    let replied: boolean = false
    for (const e of events) {
      if (e.type === EVENT_REPLY) {
        replied = true
      }
    }
    let program: TermEvent[] = events
    let acks: i32 = 0
    if (replied) {
      program = []
      const n: i32 = toI32(events.length)
      for (let i: i32 = 0; i < n && i < toI32(events.length); i++) {
        const e: TermEvent = events[i]
        if (e.type !== EVENT_REPLY) {
          program.push(e)
        } else if (termIoIsAck(e) && acks < n) {
          // `acks` counts some of the `n` events, so it stays below `n`.
          acks = acks + 1
        } else {
          this.lateReply(e)
        }
      }
    }
    for (const e of this.keys.apply(program, nowMs)) {
      out.push(e)
    }
    this.acked(acks, nowMs)
  }

  /**
   * Wait for input and append what it means for the program: keys, mouse, paste
   * and focus events, the releases made up from silence, `EVENT_QUIT` for
   * Ctrl-C. Frame acknowledgements are taken here and never appended.
   *
   * @param waitMs The longest wait in milliseconds; a negative wait has no limit.
   * @param out Where the events go, after what it holds.
   * @returns False once stdin has ended.
   */
  readEvents(waitMs: i32, out: TermEvent[]): boolean {
    if (toI32(this.held.length) > 0) {
      const held: TermEvent[] = this.held
      this.held = []
      this.take(held, termIoNowMs(), out)
    }
    let ended: boolean = false
    let decoded: boolean = false
    if (waitStdin(waitMs)) {
      const n: i32 = readStdin(this.readBuf, 0, toI32(this.readBuf.length))
      const nowMs: f64 = termIoNowMs()
      const only: i32 = this.decoder.waiting() ? -1 : termIoOnlyAcks(this.readBuf, n)
      if (only > 0) {
        this.acked(only, nowMs)
      } else if (n > 0) {
        this.take(this.decoder.feedEvents(this.readBuf, n, nowMs), nowMs, out)
        decoded = true
      } else if (n !== -11) {
        ended = true
      }
    }
    const nowMs: f64 = termIoNowMs()
    if (this.decoder.waiting()) {
      const late: TermEvent[] = this.decoder.pollEvents(nowMs)
      if (toI32(late.length) > 0) {
        this.take(late, nowMs, out)
        decoded = true
      }
    }
    if (!decoded && toI32(this.keys.downKeys.length) > 0) {
      for (const e of this.keys.tick(nowMs)) {
        out.push(e)
      }
    }
    if (this.keys.watermarked && nowMs - this.lastAckMs > TERM_IO_WATERMARK_MS) {
      // Answers stopped (no frames lately): measure silence against the clock again.
      this.keys.watermarked = false
    }
    return !ended
  }

  /** Fit the framebuffer to the screen for `backend`, unless the sizes and backend are those of the last fit. */
  private fit(backend: i32): void {
    const fb: Framebuffer = this.framebuffer
    if (
      this.rectCols === this.screen.width &&
      this.rectRows === this.screen.height &&
      this.rectBackend === backend &&
      this.rectWidth === fb.pixelWidth() &&
      this.rectHeight === fb.pixelHeight()
    ) {
      return
    }
    this.rectCols = this.screen.width
    this.rectRows = this.screen.height
    this.rectBackend = backend
    this.rectWidth = fb.pixelWidth()
    this.rectHeight = fb.pixelHeight()
    this.rect = fitFramebuffer(
      fb.pixelWidth(),
      fb.pixelHeight(),
      this.screen.width,
      this.screen.height,
      this.cellWidthPx,
      this.cellHeightPx,
      backend
    )
  }

  /**
   * Write one frame as a single write: the screen's changes, then the pixels'
   * bytes when `withPixels`, wrapped in synchronized output when the terminal
   * has it, then the DSR 5 query that acknowledges it. Records when the write
   * began in `sendStartNs` and answers the bytes written. Its strings die
   * here, so a frame loop does not keep them.
   */
  private send(withPixels: boolean): i32 {
    const body: string = this.screen.flush()
    const image: string = withPixels ? this.pixels.text() : ""
    const frame: string = this.caps.sync
      ? `${beginSync()}${body}${image}${endSync()}\x1b[5n`
      : `${body}${image}\x1b[5n`
    this.sendStartNs = monotonicNanos()
    write(frame)
    return toI32(frame.length)
  }

  /**
   * Send a frame: the framebuffer, if any, drawn with the backend the
   * terminal and the controller allow, the stats overlay if the options ask
   * for it, and the screen's changes, as one write followed by the query that
   * acknowledges it. Its cost to the controller is `workNs` and the encoding,
   * and its send time is when the write began. A closed terminal is not
   * written to.
   */
  present(): void {
    if (!this.open) {
      return
    }
    const start: i64 = monotonicNanos()
    const d = this.rate.decision()
    const palette: boolean = !this.caps.trueColor || d.palette256
    if (palette !== this.palette256) {
      this.palette256 = palette
      this.screen.palette256 = palette
      this.screen.invalidate()
    }
    const backend: i32 = Math.min(this.graphics, d.backendCap)
    if (backend !== this.backend) {
      if (this.backend === GRAPHICS_KITTY && this.kittyImage) {
        write(kittyDelete(TERM_IO_IMAGE_ID))
      }
      this.screen.invalidate()
      this.backend = backend
    }
    let withPixels: boolean = false
    // A frame past what one buffer holds is not sent: the last one stays, and so does `pixelsShown`.
    let skipped: boolean = false
    const fb: Framebuffer = this.framebuffer
    if (fb.pixelWidth() > 0) {
      this.fit(backend)
      let src: Framebuffer = fb
      const divisor: i32 = d.resolutionDivisor
      if (divisor > 1) {
        scaleFramebuffer(fb, divisor, this.scaled)
        src = this.scaled
      }
      if (backend === GRAPHICS_KITTY) {
        this.pixels.reset()
        kittyFrame(src, this.rect, TERM_IO_IMAGE_ID, this.pixels)
        skipped = this.pixels.full
        withPixels = !skipped
      } else if (backend === GRAPHICS_SIXEL) {
        this.pixels.reset()
        sixelFrame(src, this.rect, true, this.pixels)
        skipped = this.pixels.full
        withPixels = !skipped
      } else if (backend === GRAPHICS_HALFBLOCK) {
        drawHalfBlocks(src, this.canvas, this.rect)
      } else {
        drawAscii(src, this.screen, this.rect, this.caps.colors)
      }
    } else if (this.pixelsShown) {
      // The framebuffer was emptied: take the last image off, which the screen's cells do not cover.
      if (backend === GRAPHICS_KITTY && this.kittyImage) {
        write(kittyDelete(TERM_IO_IMAGE_ID))
      }
      this.screen.invalidate()
    }
    if (!skipped) {
      this.pixelsShown = withPixels
    }
    if (this.options.overlay >= 0) {
      drawStatsOverlay(this.screen, this.stats(), this.options.overlay)
    }
    const bytes: i32 = this.send(withPixels)
    const sentAtMs: f64 = toF64(this.sendStartNs) / 1000000.0
    this.dropLost()
    // The two clock readings are taken apart in f64, where no difference overflows;
    // past 2^53 ns (about 104 days of uptime) each reading rounds, by a few ns.
    this.rate.frameSent(bytes, this.workNs + (toF64(this.sendStartNs) - toF64(start)), sentAtMs)
    this.workNs = 0.0
    this.ackPush(sentAtMs)
  }
}

/** Refuse, with one sentence naming the descriptor, unless stdin and stdout are both a terminal. */
const termIoRefusal = (): string => {
  if (!isTerminal(0)) {
    return "stdin is not a terminal (a pipe or CI?)"
  }
  return isTerminal(1) ? "" : "stdout is not a terminal (a pipe or a file?)"
}

/**
 * Open the terminal: refuse a pipe, enter raw mode and the alternate screen,
 * hide the cursor, probe what the terminal can do and turn on what `options`
 * asks for and it has. The restore string undoes all of it should the program
 * panic or be signalled before `close`.
 *
 * @param options What to turn on, and how to pace frames.
 * @returns The open terminal, or an `Err` saying why not: a framebuffer size past 2^31 - 1 pixels,
 *   stdin or stdout is not a terminal, or raw mode was refused.
 */
export const openTerminal = (options: TerminalOptions): Result<Terminal, string> => {
  const fbW: i32 = options.framebufferWidth
  const fbH: i32 = options.framebufferHeight
  if (fbW > 0 && fbH > 0 && toI64(fbW) * toI64(fbH) > toI64(2147483647)) {
    return Err(`a ${fbW} × ${fbH} framebuffer is more than 2^31 - 1 pixels`)
  }
  const refused: string = termIoRefusal()
  if (refused !== "") {
    return Err(refused)
  }
  // The runtime's answer is a negative errno from reading or setting the
  // terminal's attributes (stdin is a terminal by here, `termIoRefusal` saw
  // to that); the message keeps it, since it is all the runtime said.
  const raw: i32 = setRawMode(true)
  if (raw !== 0) {
    return Err(`the terminal refused raw mode (error ${raw})`)
  }
  const env: TermEnv = termIoEnv(options.graphics)
  const size: i32[] = terminalSize()
  let cols: i32 = TERM_IO_COLS
  let rows: i32 = TERM_IO_ROWS
  if (toI32(size.length) >= 2 && size[0] > 0 && size[1] > 0) {
    cols = size[0]
    rows = size[1]
  }
  setTerminalRestore(resetStyle() + showCursor() + leaveAltScreen())
  write(enterAltScreen() + hideCursor() + probeQueries(env))
  const probe: TermProbe = new TermProbe(env, cols, rows, termIoNowMs())
  const buf: u8[] = new Array<u8>(TERM_IO_READ)
  buf.fill(0)
  let finished: boolean = false
  while (!finished && !probe.done()) {
    const nowMs: f64 = termIoNowMs()
    if (probe.timedOut(nowMs)) {
      finished = true
      continue
    }
    const left: i32 = toI32(Math.ceil(probe.sentAtMs + probe.timeoutMs - nowMs))
    if (waitStdin(left > 0 ? left : 0)) {
      const n: i32 = readStdin(buf, 0, toI32(buf.length))
      if (n > 0) {
        probe.feed(buf, n, termIoNowMs())
      } else if (n !== -11) {
        probe.finish(termIoNowMs())
        finished = true
      }
    }
  }
  if (!finished) {
    probe.finish(termIoNowMs())
  }
  const term: Terminal = new Terminal(options, probe.result(), cols, rows, probe.heldEvents())
  term.enable()
  return Ok(term)
}

/** What one `update` step gets: the events since the last step and which keys are down. */
export class TermInput {
  /** The events since the last step, in the order they arrived. */
  events: TermEvent[]
  /** Which keys are down, for `isDown`. */
  keys: KeyState

  /**
   * An input with no events yet.
   *
   * @param keys The terminal's key state, which `isDown` reads.
   */
  constructor(keys: KeyState) {
    this.events = []
    this.keys = keys
  }

  /**
   * Whether a key is down.
   *
   * @param key The key's `KEY_` kind.
   * @param code The code point for `KEY_CHAR`; it tells `KEY_CONTROL` and `KEY_UNKNOWN` keys apart
   *   too, and is ignored for the other kinds.
   * @returns True from the key's press until its release, real or synthetic, or a loss of focus.
   */
  isDown(key: i32, code: i32): boolean {
    return this.keys.isDown(key, code)
  }
}

/** What `render` draws into: the cells, the pixels, how far into the next step the clock is, and the stats. */
export class Frame {
  /** The cell grid, the terminal's size. */
  screen: Screen
  /** The pixels, `options.framebufferWidth × framebufferHeight`; 0 by 0 when the options ask for none. */
  framebuffer: Framebuffer
  /** From 0 up to 1: how far past the last `update` step this frame is, to interpolate with. */
  alpha: f64
  /**
   * What the controller measured: its live stats object, which the next tick
   * updates in place, so copy a field to keep it past this frame.
   */
  stats: TermStats
  /** What the probe found the terminal can do. */
  caps: TermCaps

  /**
   * A frame drawing into `term`'s screen and framebuffer, at `alpha` 0.
   *
   * @param term The open terminal.
   */
  constructor(term: Terminal) {
    this.screen = term.screen
    this.framebuffer = term.framebuffer
    this.alpha = 0.0
    this.stats = term.stats()
    this.caps = term.caps
  }
}

/** Empty `events` keeping its storage. */
const termIoClear = (events: TermEvent[]): void => {
  while (toI32(events.length) > 0) {
    events.pop()
  }
}

/** Whether `events` holds `EVENT_QUIT`. */
const termIoQuits = (events: TermEvent[]): boolean => {
  for (const e of events) {
    if (e.type === EVENT_QUIT) {
      return true
    }
  }
  return false
}

/** The time `step` next steps, on the clock its `advance` was given. */
const termIoDue = (step: FixedStep): f64 => step.lastMs + step.stepMs - step.carry

/** How long the loop may wait at `nowMs`: until the next step or frame is due, and no longer than an unfinished escape may be held. */
const termIoWait = (term: Terminal, step: FixedStep, nowMs: f64): i32 => {
  let due: f64 = termIoDue(step)
  const pacer: FixedStep = term.rate.pacer
  if (pacer.started) {
    const frame: f64 = termIoDue(pacer)
    due = frame < due ? frame : due
  }
  let wait: f64 = due - nowMs
  if (term.decoder.waiting() && wait > TERM_IO_ESCAPE_MS) {
    wait = TERM_IO_ESCAPE_MS
  }
  if (!(wait > 0.0)) {
    return 0
  }
  return toI32(Math.ceil(wait))
}

/**
 * Open the terminal and run the program: `update` once per fixed step
 * (`options.stepsPerSecond`) and `render` whenever the controller allows a
 * frame, which is then presented. A resize is an `EVENT_RESIZE` (`x` the new
 * columns, `y` the rows) with the `Screen` already resized. The terminal is
 * closed however the loop ends.
 *
 * @param options What to turn on, and how to pace steps and frames.
 * @param state The program's state, handed to every call.
 * @param update Runs one step on the events since the last in `input.events`; answers false to stop.
 * @param render Draws `state` into `frame`.
 * @returns `Ok(0)` once `update` answers false or the user quits (`EVENT_QUIT`); an `Err` for a
 *   terminal that could not be opened, or stdin ending.
 */
export const runTerminal = <G>(
  options: TerminalOptions,
  state: G,
  update: (g: G, input: TermInput) => boolean,
  render: (g: G, frame: Frame) => void
): Result<i32, string> => {
  const opened: Result<Terminal, string> = openTerminal(options)
  if (!opened.isOk()) {
    return Err(opened.error)
  }
  const term: Terminal = opened.value
  const input: TermInput = new TermInput(term.keys)
  const frame: Frame = new Frame(term)
  const step: FixedStep = new FixedStep(options.stepsPerSecond, 5)
  step.advance(termIoNowMs())
  let ended: boolean = false
  let quit: boolean = false
  while (!quit && !ended) {
    ended = !term.readEvents(termIoWait(term, step, termIoNowMs()), input.events)
    if (termIoQuits(input.events)) {
      quit = true
      continue
    }
    const nowMs: f64 = termIoNowMs()
    term.rate.tick(nowMs)
    const draw: boolean = term.rate.mayDraw(nowMs)
    if (draw && term.checkResize()) {
      const e: TermEvent = new TermEvent(EVENT_RESIZE)
      e.x = term.screen.width
      e.y = term.screen.height
      input.events.push(e)
    }
    const steps: i32 = step.advance(nowMs)
    const work: i64 = monotonicNanos()
    for (let k: i32 = 0; k < steps && !quit; k++) {
      quit = !update(state, input)
      termIoClear(input.events)
    }
    if (draw && !quit) {
      frame.alpha = step.alpha()
      frame.stats = term.stats()
      frame.framebuffer = term.framebuffer
      render(state, frame)
    }
    term.workNs = term.workNs + (toF64(monotonicNanos()) - toF64(work))
    if (draw && !quit) {
      term.present()
    }
  }
  term.close()
  if (ended && !quit) {
    return Err("stdin ended")
  }
  return Ok(toI32(0))
}
