// The checklist, and the report the owner pastes back. The report holds the
// answers, the browser, the screen, how many events of each kind came and the
// times `timing.mjs` took, and nothing that was typed: no function here is given
// any text.

/** What the owner does, and when it passes. */
export const CHECKS = [
  ["Typing", "Type const total = count + 1 with the normal keyboard.", "Every character is there, once, in order."],
  [
    "Swipe and suggestions",
    "Swipe-type three words, then take a suggestion above the keyboard.",
    "The words land where the cursor was.",
  ],
  ["Dictation", "Dictate a short sentence.", "It appears once."],
  ["Backspace", "Hold Backspace over two lines.", "It keeps deleting, and speeds up as it does elsewhere."],
  ["Space bar", "Hold the space bar and slide.", "Our cursor follows."],
  [
    "Paste",
    "Copy a few lines in another app. Paste them with the phone's own menu, or with the button below if none shows.",
    "They arrive whole.",
  ],
  [
    "Touch",
    "Tap, drag to scroll, long-press, and drag a handle.",
    "Each does the one thing it should, at once.",
  ],
  [
    "Keyboard and turning",
    "Open and close the keyboard, and turn the phone.",
    "The cursor is never under the keyboard, and nothing stays shifted.",
  ],
  ["Emoji and accents", "Type an emoji and an accented letter, then delete them.", "Each goes in one press."],
].map(([name, does, passes]) => ({ name, does, passes }))

export const ANSWERS = ["pass", "poor", "fail"]

// The first that matches: every browser on a phone also names the ones it
// wants to be taken for.
const BROWSERS = [
  ["Chrome for iOS", /CriOS\/([\d.]+)/],
  ["Firefox for iOS", /FxiOS\/([\d.]+)/],
  ["Edge", /Edg(?:A|iOS)?\/([\d.]+)/],
  ["Samsung Internet", /SamsungBrowser\/([\d.]+)/],
  ["Firefox", /Firefox\/([\d.]+)/],
  ["Chrome", /Chrome\/([\d.]+)/],
  ["Safari", /Version\/([\d.]+).*Safari\//],
]

/** A browser's name and version, from its user agent string. */
export const browserIn = (userAgent) => {
  for (const [name, pattern] of BROWSERS) {
    const version = pattern.exec(userAgent)?.[1]
    if (version !== undefined) {
      return `${name} ${version}`
    }
  }
  return "unknown browser"
}

const systemIn = (userAgent) =>
  /iPhone OS [\d_]+|iPad|Android [\d.]+|Mac OS X|Windows|Linux/.exec(userAgent)?.[0] ?? "unknown system"

/** Counts events by kind, an `input` by its `inputType` too. */
export const startTally = () => {
  const counts = new Map()
  return {
    add: (event) => {
      const kind = event.type === "input" ? `input ${event.inputType || "untyped"}` : event.type
      counts.set(kind, (counts.get(kind) ?? 0) + 1)
    },
    lines: () => [...counts].sort(([a], [b]) => (a < b ? -1 : 1)).map(([kind, count]) => `  ${kind}: ${count}`),
  }
}

/**
 * The report's text.
 *
 * @param answers - one of `ANSWERS`, or null, for each of `CHECKS`
 * @param about - `{ commit, userAgent, screen, tally, times }`, with `screen` as `{ width, height, ratio }`, `tally` the lines of a tally and `times` a list of `[heading, lines]`
 */
export const reportOf = (answers, { commit, userAgent, screen, tally, times }) =>
  [
    "nish phone test",
    `Commit: ${commit}`,
    `Browser: ${browserIn(userAgent)}, ${systemIn(userAgent)}`,
    `Screen: ${screen.width}x${screen.height} at ${screen.ratio}x`,
    "",
    ...CHECKS.map(({ name }, i) => `${i + 1}. ${name}: ${answers[i] ?? "not answered"}`),
    "",
    "Events:",
    ...(tally.length > 0 ? tally : ["  none"]),
    ...times.flatMap(([heading, lines]) => ["", `${heading}:`, ...lines]),
    "",
  ].join("\n")
