// Each element of a u8 or u16 table folds at the element's width, as it runs:
// a shift count masks to that width (`0x80 >> 9` is `0x80 >> 1`) and `~`
// stays in the element's range.
const BYTES: readonly u8[] = [0x80 >> 9, 0x80 >> 8, 1 << 9, ~0x0f, ~0, 0xff >>> 12, 0x0f ^ 0xff, 0x3c & 0x0f | 0x80]
const HALVES: readonly u16[] = [0x8000 >> 17, 1 << 20, ~0x00ff, ~0, 0xffff >>> 31]
const WORDS: readonly u32[] = [0x80000000 >> 33, 1 << 40, ~0, ~0xff]

const show = (label: string, xs: string[]): void => {
  console.log(`${label}: ${xs.join(" ")}`)
}

export const main = (): void => {
  const b: string[] = []
  for (const x of BYTES) {
    b.push(`${x}`)
  }
  show("u8", b)
  const h: string[] = []
  for (const x of HALVES) {
    h.push(`${x}`)
  }
  show("u16", h)
  const w: string[] = []
  for (const x of WORDS) {
    w.push(`${x}`)
  }
  show("u32", w)
  // The same operations at run time, on values the folder cannot see.
  let one: u8 = 0x80
  let nine: u8 = 9
  let low: u8 = 0x0f
  let half: u16 = 0x8000
  let seventeen: u16 = 17
  console.log(`run: ${one >> nine} ${~low} ${half >> seventeen}`)
}
