// The 200 lines the phone test page opens with: code-like, with blank lines,
// indentation, accents, arrows, box drawing and a line too long for a phone.

import { GRID, GRID_LENGTH, TEXT, TEXT_MAX } from "./grid"

const LINES: i32 = 200

// The lines it repeats.
const sample = (): string[] => [
  "// Try the checklist under this text. Nothing you type leaves the phone.",
  "const names = [\"café\", \"naïve\", \"Zoë\"]",
  "",
  "const total = (prices: i32[]): i32 => {",
  "  let sum: i32 = 0",
  "  for (const price of prices) {",
  "    sum += price",
  "  }",
  "  return sum",
  "}",
  "",
  "// start → middle → end, and back ←",
  "// ┌──────┬──────┐",
  "// │ left │ right│",
  "// └──────┴──────┘",
  "const message = \"This line is too long for a phone, so it wraps onto the rows below it: nothing here scrolls sideways.\"",
  "",
  "export const main = (): number => {",
  "  console.log(`${names.length} names`)",
  "  return 0",
  "}",
  "",
]

const put = (b: i32): void => {
  const at = GRID[GRID_LENGTH]
  if (at >= 0 && at < TEXT_MAX) {
    TEXT[at] = toU8(b)
    GRID[GRID_LENGTH] = at + 1
  }
}

/** Fills the text with the sample; the caller lays it out. */
export const fillSample = (): void => {
  const lines = sample()
  GRID[GRID_LENGTH] = 0
  for (let i: i32 = 0; i < LINES; i++) {
    if (i > 0) {
      put(10)
    }
    const line = lines[i % toI32(lines.length)]
    for (let j: i32 = 0; j < toI32(line.length); j++) {
      put(toI32(line.charCodeAt(j)))
    }
  }
}
