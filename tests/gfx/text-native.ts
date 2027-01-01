// The window half of nish/ui/text-input (WP92 S13), for tests/gfx/checks/text.js:
// two fields, the second a password, in a real window. No person types: each
// step puts the events SDL would have made in SDL's own queue, and some frames
// later prints what became of them. So what is read went through
// runtime/gfx/nish-gfx.c, std/gfx.ts and the field, and what is copied came
// back out of the system's clipboard.
import { App, runApp } from "nish/gfx"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { Rt, Store, Text } from "nish/signals"
import { KEY_CHAR } from "nish/term"
import { UiApp } from "nish/ui/app"
import { makeUi, Ui } from "nish/ui/node"
import { TextInput, textInput } from "nish/ui/text-input"

/** An SDL_Event of a key, a typed text or a composition: 128 bytes. */
declare class RawEvent {
  kind: u32
  reserved: u32
  timestamp: u64
  windowId: u32
  which: u32
  /** The text's address, or a key's scancode in the low half and its keycode in the high one. */
  what: u64
  /** Where the cursor is in a composition, or the modifiers held. */
  start: u32
  /** How much of it is selected, or 1 for a key that goes down. */
  length: u32
  rest1: u64
  rest2: u64
  rest3: u64
  rest4: u64
  rest5: u64
  rest6: u64
  rest7: u64
  rest8: u64
  rest9: u64
  rest10: u64
  rest11: u64
}
/** An SDL_Rect. */
declare class RawRect {
  x: i32
  y: i32
  width: i32
  height: i32
}
declare function SDL_PushEvent(event: RawEvent): boolean
/** A copy of `text` that C may keep, as its address. SDL never frees it, nor does this program. */
declare function SDL_strdup(text: string): u64
declare function SDL_strcmp(a: u64, b: string): i32
declare function SDL_SetClipboardText(text: string): boolean
declare function SDL_GetClipboardText(): u64
declare function SDL_GetWindowFromID(id: u32): u64
declare function SDL_TextInputActive(window: u64): boolean
declare function SDL_GetTextInputArea(window: u64, area: RawRect, cursor: RawRect): boolean

const SDL_EVENT_KEY_DOWN: u32 = 0x300
const SDL_EVENT_KEY_UP: u32 = 0x301
const SDL_EVENT_TEXT_EDITING: u32 = 0x302
const SDL_EVENT_TEXT_INPUT: u32 = 0x303
const SDL_EVENT_QUIT: u32 = 0x100
const CTRL: u32 = 0x40

/** Frames between a step and the next: the clipboard answers one frame after it is asked. */
const FRAMES: i32 = 4

const WIDE: i32 = 200
const HIGH: i32 = 40

/** [0] the frames drawn. */
const TURNS = new Int32Array(1)
/** [0] the id of the window. SDL counts more than windows with one counter, so it is not 1. */
const WINDOW = new Array<u32>(1)
const APPS = new Array<UiApp | null>(1)
const TEXTS = new Array<Text | null>(2)
const INPUTS = new Array<TextInput | null>(2)

const STORES = new Array<Store<Ui> | null>(1)
const updateStores = (_rt: Rt, n: i32): boolean => STORES[0]?.update(n) ?? false

/** Prints the key of a character, which a page would not say, and keeps it from the field. */
const hear = (ui: Ui): void => {
  const { event } = ui
  if (event.key === KEY_CHAR && event.modifiers === 0) {
    console.log(`key ${event.code}`)
    return
  }
  event.pass()
}

const push = (kind: u32, what: u64, start: u32, length: u32): void => {
  const event = new RawEvent()
  event.kind = kind
  event.windowId = WINDOW[0]
  event.what = what
  event.start = start
  event.length = length
  SDL_PushEvent(event)
}

const press = (scancode: u64, key: u64, modifiers: u32): void => {
  const what = scancode + key * 4294967296
  push(SDL_EVENT_KEY_DOWN, what, modifiers, 1)
  push(SDL_EVENT_KEY_UP, what, modifiers, 0)
}

const tab = (): void => press(43, 9, 0)
const selectAll = (): void => press(4, 97, CTRL)
const copy = (): void => press(6, 99, CTRL)
const paste = (): void => press(25, 118, CTRL)
const type = (text: string): void => push(SDL_EVENT_TEXT_INPUT, SDL_strdup(text), 0, 0)

/** A field as its text, then its anchor and its cursor in bytes. */
const shown = (i: i32): string => {
  const text: Text | null = TEXTS[i]
  const field: TextInput | null = INPUTS[i]
  if (text === null) {
    return ""
  }
  if (field === null) {
    return ""
  }
  return `[${text.ref.peek().toStr()}] ${field.anchor.peek()}-${field.cursor.peek()}`
}

/** Prints both fields, whether the window takes text, and where it was told the field is. */
const say = (step: string): void => {
  const window = SDL_GetWindowFromID(WINDOW[0])
  const area = new RawRect()
  // SDL writes one number to it, the cursor's place in the area, which is always 0 here.
  const cursor = new RawRect()
  SDL_GetTextInputArea(window, area, cursor)
  console.log(`${step} ${shown(0)} ${shown(1)} on ${SDL_TextInputActive(window)} at ${area.x},${area.y}`)
}

/** Prints whether the system's clipboard has `text`. */
const sayClipboard = (text: string): void => {
  console.log(`clipboard ${text} ${SDL_strcmp(SDL_GetClipboardText(), text) === 0}`)
}

/** Prints how many bytes each field has. */
const sayBytes = (step: string): void => {
  const first: Text | null = TEXTS[0]
  const second: Text | null = TEXTS[1]
  if (first !== null && second !== null) {
    console.log(`${step} has ${first.ref.peek().toStr().length} and ${second.ref.peek().toStr().length} bytes`)
  }
}

const longText = (length: i32): string => {
  const bytes = new Array<u8>(length)
  bytes.fill(120)
  return String.fromBytes(bytes, 0, toI32(bytes.length))
}

/** One byte more than GFX_CLIPBOARD_BYTES. */
const TOO_LONG: i32 = 65537
/**
 * This many typed texts of 250 bytes leave GFX_TEXT_RING no room for the longest
 * paste. nish-gfx.c takes 64 events at a time, and 16,384 bytes of text in them.
 */
const CROWD: i32 = 132

const findWindow = (): void => {
  let id: u32 = 1
  while (id < 1000 && SDL_GetWindowFromID(id) === 0) {
    id++
  }
  WINDOW[0] = id
}

const play = (step: i32): void => {
  if (step === 1) {
    findWindow()
    say("opened")
    tab()
  } else if (step === 2) {
    say("focused")
    type("h\u00e9")
  } else if (step === 3) {
    say("typed")
    push(SDL_EVENT_TEXT_EDITING, SDL_strdup("\u306b\u307b"), 1, 0)
  } else if (step === 4) {
    // Held outside the text until the input method is done with it.
    say("composing")
    type("\u65e5\u672c")
  } else if (step === 5) {
    say("composed")
    selectAll()
    copy()
  } else if (step === 6) {
    sayClipboard("h\u00e9\u65e5\u672c")
    SDL_SetClipboardText("one\ntwo")
    paste()
  } else if (step === 7) {
    say("pasted")
    SDL_SetClipboardText(longText(TOO_LONG))
    paste()
  } else if (step === 8) {
    say("refused")
    SDL_SetClipboardText("kept")
    tab()
    type("pw")
    selectAll()
    copy()
  } else if (step === 9) {
    say("masked")
    sayClipboard("kept")
    const app = APPS[0]
    if (app !== null) {
      app.input.focus.blur()
    }
  } else if (step === 10) {
    say("left")
    type("lost")
  } else if (step === 11) {
    say("unheard")
    tab()
  } else if (step === 12) {
    say("back")
    push(SDL_EVENT_QUIT, 0, 0, 0)
  } else if (step === 13) {
    // The next window, with the field that had the focus in the last one.
    findWindow()
    say("reopened")
    press(30, 33, 0)
    type("!")
  } else if (step === 14) {
    say("typed again")
    SDL_SetClipboardText(longText(TOO_LONG - 1))
    paste()
  } else if (step === 15) {
    // The paste found the ring full, and the Tab was read before it was tried again.
    sayBytes("crowded")
    paste()
  } else if (step === 16) {
    sayBytes("delayed")
    push(SDL_EVENT_QUIT, 0, 0, 0)
  }
}

/**
 * Plays what has to come in the turn that answers the paste of step 14 or 15:
 * the frame that was just drawn took the key and asked for the clipboard.
 */
const crowd = (): void => {
  const first = TURNS[0] === 14 * FRAMES + 1
  if (first || TURNS[0] === 15 * FRAMES + 1) {
    for (let i: i32 = 0; i < CROWD; i++) {
      type(longText(250))
    }
  }
  if (first) {
    tab()
  }
}

const draw = (alpha: f64): void => {
  const app = APPS[0]
  if (app !== null) {
    app.draw()
  }
  const batch = new SpriteBatch(new Camera2D(64.0, 64.0))
  batch.clear(0.5, 0.5, 0.5)
  batch.end()
  TURNS[0] += 1
  if (TURNS[0] % FRAMES === 0) {
    play(TURNS[0] / FRAMES)
  }
  crowd()
}

/**
 * Opens the window and plays the steps, then once more for a second window.
 *
 * @returns runApp's status
 */
export const main = (): i32 => {
  const rt = new Rt()
  const ui = makeUi(rt)
  const page = ui.column()
  const store = new Store<Ui>(rt, rt.addStore(updateStores))
  STORES[0] = store
  for (let i: i32 = 0; i < 2; i++) {
    const text = new Text(rt, "")
    const field = textInput(ui, text)
    field.node.width(WIDE).height(HIGH)
    if (i === 1) {
      field.password()
    }
    page.child(field.node.onKey(store.handler(ui, hear)))
    TEXTS[i] = text
    INPUTS[i] = field
  }
  APPS[0] = new UiApp(ui)
  const app = new App(draw)
  app.width = 200
  app.height = 150
  app.title = "nish-gfx-text"
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  // Steps are played every FRAMES frames, so the next window starts on a whole step.
  TURNS[0] = 12 * FRAMES
  return runApp(app)
}
