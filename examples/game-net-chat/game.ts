// A networked browser game over nish/host/game and nish/host/socket: every
// player's cursor and chat lines, shared through one WebSocket to the server
// in main.ts. The page that runs it is index.html, one startGame call from
// nish/page/game; build.mjs builds this module, the page and the server.
//
// A message is binary. Byte 0 is its kind, bytes 1 to 4 the sender's id,
// low byte first, and the rest depends on the kind:
//
//   MSG_CURSOR  x at 5 and 6, y at 7 and 8, each low byte first: 9 bytes
//   MSG_CHAT    1 to 40 bytes of ASCII text from 5: at most 45 bytes
//
// The server sends each message to every other player and reads none of it
// past its length, so the two ends of the protocol are both in this file.
import { GAME_FRAME, gameHeight, gameReadInput, gameSetSize, gameWidth } from "nish/host/game"
import {
  SOCKET_CLOSED,
  SOCKET_CONNECTING,
  SOCKET_IDLE,
  SOCKET_OPEN,
  SOCKET_SHORT,
  socketClose,
  socketCloseCode,
  socketConnect,
  socketReceive,
  socketSend,
  socketState,
} from "nish/host/socket"
import { StepInput } from "nish/input"
import { RASTER_SOLID, rasterDisc, rasterGradient, rasterRect, rasterText } from "nish/raster"
import {
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_BACKSPACE,
  KEY_CHAR,
  KEY_ENTER,
  KEY_SPACE,
  KeyState,
} from "nish/term"

const WIDTH: i32 = 320
const HEIGHT: i32 = 180

const MSG_CURSOR: u8 = 1
const MSG_CHAT: u8 = 2
/** A cursor message's length, and a chat message's length before its text. */
const CURSOR_BYTES: i32 = 9
const CHAT_HEAD: i32 = 5
/** The longest chat line, in bytes. */
const TEXT_MAX: i32 = 40
/** The longest message either kind makes, a chat line of `TEXT_MAX` bytes; the server closes a longer one. */
const MSG_MAX: i32 = 45

/** How many other players are drawn, one fewer than the server admits, and how many chat lines are kept. */
const PEER_MAX: i32 = 8
const LINE_MAX: i32 = 6
/** Steps (1/60 s each) a silent peer stays drawn: three seconds. */
const PEER_STEPS: i32 = 180
/** A moving cursor is sent every 3 steps, a still one once a second. */
const SEND_EVERY: i32 = 3
const BEAT_EVERY: i32 = 60
/** Steps to wait after a close before connecting again: two seconds. */
const RETRY_STEPS: i32 = 120

// The state lives in module storage, and each exported function lends it to
// the helpers below. A helper opens with a test of each array's length, which
// is what lets the checker prove its literal indexes in range; the storage
// is always this long, so those tests never return early.

// This player: id (0), cursor x and y (1, 2), the x and y last sent (3, 4),
// steps since a cursor was sent (5), the draft's length (6), whether the
// draft waits to be sent (7), how many chat lines are held (8), and steps
// since the connection closed (9).
const ME = new Int32Array(10)
// Each peer is four slots: id, x, y, and the steps it has left (0: free).
const PEERS = new Int32Array(PEER_MAX * 4)
// Each chat line's sender (0: this player) and length, oldest first.
const LINE_META = new Int32Array(LINE_MAX * 2)
const LINE_TEXT: u8[] = new Array<u8>(LINE_MAX * TEXT_MAX)
const DRAFT: u8[] = new Array<u8>(TEXT_MAX)
// One message, going out or coming in.
const MSG: u8[] = new Array<u8>(MSG_MAX)

/** Writes a message's first five bytes into `msg`: its kind, then `id`, low byte first. */
const putHead = (msg: u8[], kind: u8, id: i32): void => {
  if (msg.length < 5) {
    return
  }
  msg[0] = kind
  msg[1] = toU8(id & 255)
  msg[2] = toU8((id >> 8) & 255)
  msg[3] = toU8((id >> 16) & 255)
  msg[4] = toU8((id >> 24) & 255)
}

/** Adds a chat line from `sender`: `n` bytes of `text` from `at`. The oldest line goes when all are held. */
const addLine = (
  me: Int32Array,
  meta: Int32Array,
  lines: u8[],
  sender: i32,
  text: readonly u8[],
  at: i32,
  n: i32
): void => {
  if (me.length < 10 || at < 0 || at > CHAT_HEAD || n < 1 || n > TEXT_MAX) {
    return
  }
  if (me[8] >= LINE_MAX) {
    for (let i: i32 = 2; i < toI32(meta.length); i++) {
      const to: i32 = i - 2
      if (to >= 0) {
        meta[to] = meta[i]
      }
    }
    for (let i: i32 = TEXT_MAX; i < toI32(lines.length); i++) {
      const to: i32 = i - TEXT_MAX
      if (to >= 0 && to < toI32(lines.length)) {
        lines[to] = lines[i]
      }
    }
    me[8] = LINE_MAX - 1
  }
  const row: i32 = me[8]
  if (row < 0 || row >= LINE_MAX) {
    return
  }
  const m: i32 = row * 2
  if (m + 1 < toI32(meta.length)) {
    meta[m] = sender
    meta[m + 1] = n
  }
  for (let i: i32 = 0; i < n; i++) {
    const from: i32 = at + i
    const to: i32 = row * TEXT_MAX + i
    if (from < toI32(text.length) && to < toI32(lines.length)) {
      // Only printable ASCII is drawn, whatever a peer sent.
      const c: u8 = text[from]
      lines[to] = c >= 32 && c <= 126 ? c : 63
    }
  }
  me[8] = row + 1
}

/** Records where peer `id` is, in its own slot or the first free one. */
const seePeer = (peers: Int32Array, id: i32, x: i32, y: i32): void => {
  let slot: i32 = -1
  for (let p: i32 = 0; p < PEER_MAX; p++) {
    const k: i32 = p * 4
    if (k + 3 < toI32(peers.length)) {
      if (peers[k + 3] > 0 && peers[k] === id) {
        slot = p
        break
      }
      if (peers[k + 3] === 0 && slot < 0) {
        slot = p
      }
    }
  }
  if (slot < 0 || slot >= PEER_MAX) {
    return
  }
  const k: i32 = slot * 4
  if (k + 3 < toI32(peers.length)) {
    peers[k] = id
    peers[k + 1] = x
    peers[k + 2] = y
    peers[k + 3] = PEER_STEPS
  }
}

/** Takes in one message of `n` bytes in `msg`; one this game does not know is dropped. */
const receive = (
  me: Int32Array,
  peers: Int32Array,
  meta: Int32Array,
  lines: u8[],
  msg: readonly u8[],
  n: i32
): void => {
  if (msg.length < CURSOR_BYTES || n < CHAT_HEAD) {
    return
  }
  const id: i32 = toI32(msg[1]) | (toI32(msg[2]) << 8) | (toI32(msg[3]) << 16) | (toI32(msg[4]) << 24)
  if (msg[0] === MSG_CURSOR && n === CURSOR_BYTES) {
    seePeer(peers, id, toI32(msg[5]) | (toI32(msg[6]) << 8), toI32(msg[7]) | (toI32(msg[8]) << 8))
  } else if (msg[0] === MSG_CHAT && n > CHAT_HEAD) {
    addLine(me, meta, lines, id, msg, CHAT_HEAD, n - CHAT_HEAD)
  }
}

/** Reads this step's input: the cursor follows the pointer, and keys edit the draft. */
const readInput = (me: Int32Array, draft: u8[], nowMs: f64): void => {
  if (me.length < 10) {
    return
  }
  let x: i32 = me[1]
  let y: i32 = me[2]
  let n: i32 = me[6]
  let done: boolean = me[7] === 1
  const input = new StepInput(new KeyState())
  gameReadInput(input, nowMs)
  for (let i: i32 = 0; i < toI32(input.events.length); i++) {
    const e = input.events[i]
    if (e.type === EVENT_MOUSE) {
      x = Math.min(Math.max(e.px, 0), WIDTH - 1)
      y = Math.min(Math.max(e.py, 0), HEIGHT - 1)
    } else if (e.type === EVENT_KEY && e.action !== ACTION_RELEASE && !done) {
      // A finished draft takes no more keys until it has been sent.
      if (e.key === KEY_ENTER) {
        done = n > 0
      } else if (e.key === KEY_BACKSPACE) {
        n = n > 0 ? n - 1 : 0
      } else if (n >= 0 && n < toI32(draft.length)) {
        if (e.key === KEY_SPACE) {
          draft[n] = 32
          n = n + 1
        } else if (e.key === KEY_CHAR && e.code > 32 && e.code <= 126) {
          draft[n] = toU8(e.code)
          n = n + 1
        }
      }
    }
  }
  // The loop's calls may have changed what is known of `me`, so its length is tested again.
  if (me.length >= 10) {
    me[1] = x
    me[2] = y
    me[6] = n
    me[7] = done ? 1 : 0
  }
}

/** `v` plus one, stopping at `cap`. */
const upTo = (v: i32, cap: i32): i32 => (v < cap ? v + 1 : cap)

/** Sends what this player has to say: the cursor when it moved or a second passed, then a finished draft. */
const sendMine = (me: Int32Array, meta: Int32Array, lines: u8[], draft: readonly u8[]): void => {
  if (me.length < 10 || MSG.length < CURSOR_BYTES) {
    return
  }
  const since: i32 = upTo(me[5], BEAT_EVERY)
  me[5] = since
  const moved: boolean = me[1] !== me[3] || me[2] !== me[4]
  if ((moved && since >= SEND_EVERY) || since >= BEAT_EVERY) {
    putHead(MSG, MSG_CURSOR, me[0])
    MSG[5] = toU8(me[1] & 255)
    MSG[6] = toU8((me[1] >> 8) & 255)
    MSG[7] = toU8(me[2] & 255)
    MSG[8] = toU8((me[2] >> 8) & 255)
    // A refused message is not kept. The slots below stay as they were, so
    // the next step sends it again.
    if (socketSend(MSG, 0, CURSOR_BYTES)) {
      me[3] = me[1]
      me[4] = me[2]
      me[5] = 0
    }
  }
  const n: i32 = me[6]
  if (me[7] === 1 && n >= 1 && n <= TEXT_MAX) {
    putHead(MSG, MSG_CHAT, me[0])
    for (let i: i32 = 0; i < n; i++) {
      const to: i32 = CHAT_HEAD + i
      if (i < toI32(draft.length) && to < toI32(MSG.length)) {
        MSG[to] = draft[i]
      }
    }
    // The draft stays until the page has taken it, so a line typed while the
    // connection is down goes out when it is back.
    if (socketSend(MSG, 0, CHAT_HEAD + n)) {
      addLine(me, meta, lines, 0, draft, 0, n)
      me[6] = 0
      me[7] = 0
    }
  }
}

/** One step of the connection: connect, read every waiting message, send, and age the peers. */
const talk = (
  me: Int32Array,
  peers: Int32Array,
  meta: Int32Array,
  lines: u8[],
  draft: readonly u8[]
): void => {
  if (me.length < 10) {
    return
  }
  const state: i32 = socketState()
  if (state === SOCKET_IDLE) {
    socketConnect("/ws")
  } else if (state === SOCKET_CLOSED) {
    // The page acts between steps, so the state read on the next step is
    // SOCKET_CONNECTING at the earliest.
    const waited: i32 = upTo(me[9], RETRY_STEPS)
    me[9] = waited
    if (waited >= RETRY_STEPS) {
      me[9] = 0
      socketConnect("/ws")
    }
  }
  // Messages that arrived before a close can still be read after it.
  let n: i32 = socketReceive(MSG, 0)
  while (n >= 0) {
    receive(me, peers, meta, lines, MSG, n)
    n = socketReceive(MSG, 0)
  }
  if (n === SOCKET_SHORT) {
    // A message longer than any this game sends: not this game's server.
    // It stays in the queue, and the next connect drops it.
    socketClose(1000)
  }
  if (state === SOCKET_OPEN) {
    sendMine(me, meta, lines, draft)
  }
  for (let p: i32 = 0; p < PEER_MAX; p++) {
    const k: i32 = p * 4 + 3
    if (k < toI32(peers.length)) {
      const left: i32 = peers[k]
      peers[k] = left > 0 ? left - 1 : 0
    }
  }
}

/** Start: `seed` is this player's id, which the page picks anew on each load. */
export const init = (seed: i32): void => {
  gameSetSize(WIDTH, HEIGHT)
  if (ME.length >= 3) {
    ME[0] = seed === 0 ? 1 : seed
    ME[1] = WIDTH / 2
    ME[2] = HEIGHT / 2
  }
}

/** Advance one fixed step of 1/60 s; `nowMs` is the page's step clock. */
export const step = (nowMs: f64): void => {
  readInput(ME, DRAFT, nowMs)
  talk(ME, PEERS, LINE_META, LINE_TEXT, DRAFT)
}

/** The colours a player's id picks its cursor and its chat lines from. */
const PALETTE: readonly i32[] = [0xff7a59, 0x4fc3f7, 0xa5d66f, 0xffd54f, 0xce93d8, 0x80cbc4]

/** The colour of player `id`; this player (0 in a chat line) is white. */
const colourOf = (id: i32): i32 => {
  if (id === 0) {
    return 0xffffff
  }
  const i: i32 = (id & 0x7fffffff) % 6
  return i >= 0 && i < toI32(PALETTE.length) ? PALETTE[i] : 0xffffff
}

/** `n` bytes of `bytes` from `at` as a string. */
const textOf = (bytes: readonly u8[], at: i32, n: i32): string => {
  if (at < 0 || at > LINE_MAX * TEXT_MAX || n < 0 || n > TEXT_MAX) {
    return ""
  }
  const end: i32 = at + n
  if (at >= 0 && at <= end && end <= toI32(bytes.length)) {
    return String.fromBytes(bytes, at, end)
  }
  return ""
}

/** The words for the connection's state. */
const status = (): string => {
  const state: i32 = socketState()
  if (state === SOCKET_OPEN) {
    return "online"
  }
  if (state === SOCKET_CLOSED) {
    return `closed ${socketCloseCode()}, retrying`
  }
  return state === SOCKET_CONNECTING || state === SOCKET_IDLE ? "connecting" : "closing"
}

/** Draw the frame into GAME_FRAME. Nothing here moves between steps, so `alpha` is not used. */
export const draw = (alpha: f64, frameMs: f64): void => {
  const w: i32 = gameWidth()
  const h: i32 = gameHeight()
  rasterGradient(GAME_FRAME, w, h, 0x101826, 0x1c2a3f)
  rasterText(GAME_FRAME, w, h, 4, 4, 1, status(), 0x8fa3bf)
  if (ME.length < 10) {
    return
  }
  const held: i32 = ME[8]
  for (let row: i32 = 0; row < LINE_MAX && row < held; row++) {
    const m: i32 = row * 2
    if (m + 1 < toI32(LINE_META.length)) {
      const line: string = textOf(LINE_TEXT, row * TEXT_MAX, LINE_META[m + 1])
      rasterText(GAME_FRAME, w, h, 4, 96 + row * 10, 1, line, colourOf(LINE_META[m]))
    }
  }
  rasterRect(GAME_FRAME, w, h, 0, HEIGHT - 14, w, h, 0x0b111b, RASTER_SOLID)
  rasterText(GAME_FRAME, w, h, 4, HEIGHT - 11, 1, `> ${textOf(DRAFT, 0, ME[6])}_`, 0xffffff)
  for (let p: i32 = 0; p < PEER_MAX; p++) {
    const k: i32 = p * 4
    if (k + 3 < toI32(PEERS.length) && PEERS[k + 3] > 0) {
      rasterDisc(GAME_FRAME, w, h, toF64(PEERS[k + 1]), toF64(PEERS[k + 2]), 3.0, colourOf(PEERS[k]), 1.0)
    }
  }
  rasterDisc(GAME_FRAME, w, h, toF64(ME[1]), toF64(ME[2]), 3.0, 0xffffff, 1.0)
}
