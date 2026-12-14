// The keys the chat reads, for the page's `keys` option: a page hands a game
// only the keys that option names, and its default is the arrows, space, Enter
// and Escape. A one-character key is matched without case, so a line is typed
// in lower case.

/** Every printable ASCII character but the capitals, then the two keys that edit a line. */
export const CHAT_KEYS = [
  ...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).filter((c) => c < "A" || c > "Z"),
  "Enter",
  "Backspace",
]
