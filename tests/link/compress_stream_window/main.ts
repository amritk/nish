// `Deflater.compress`, `FixedDeflater.compress` and `Inflater.inflate` answer
// `DEFLATE_ERR_WINDOW` for a window outside its array, with nothing written,
// where they panicked, and work on a good window, so a program that calls
// them builds under the default no-panic rule (no `args` file, no
// `--allow-panics`). Each refused call breaks a different test of its guard.
import { DEFLATE_ERR_WINDOW, Deflater, FixedDeflater, INFLATE_DONE, Inflater } from "nish/compress/deflate"

const src: u8[] = [104, 105, 104, 105, 104, 105, 104, 105]
const out: u8[] = new Array<u8>(64)
const d = new Deflater(6)
const n: i32 = d.compress(src, 0, 8, out, 0)
console.log(`Deflater good: ${n > 0}`)
// What the good call wrote, so each refused call can show it wrote nothing.
const before: u8[] = out.slice(0)
const same = (a: u8[], b: u8[]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let k = 0; k < a.length && k < b.length; k++) {
    if (a[k] !== b[k]) {
      return false
    }
  }
  return true
}
console.log(`Deflater negative off: ${d.compress(src, -1, 8, out, 0) === DEFLATE_ERR_WINDOW}`)
console.log(`Deflater negative len: ${d.compress(src, 0, -1, out, 0) === DEFLATE_ERR_WINDOW}`)
console.log(`Deflater past src: ${d.compress(src, 1, 8, out, 0) === DEFLATE_ERR_WINDOW}`)
console.log(`Deflater negative at: ${d.compress(src, 0, 8, out, -1) === DEFLATE_ERR_WINDOW}`)
console.log(`Deflater past out: ${d.compress(src, 0, 8, out, 65) === DEFLATE_ERR_WINDOW}`)
console.log(`Deflater nothing written: ${same(out, before)}`)

const f = new FixedDeflater()
const fixed: u8[] = new Array<u8>(64)
console.log(`FixedDeflater good: ${f.compress(src, 0, 8, fixed, 0, 64) > 0}`)
const fixedBefore: u8[] = fixed.slice(0)
console.log(`FixedDeflater negative off: ${f.compress(src, -1, 8, fixed, 0, 64) === DEFLATE_ERR_WINDOW}`)
console.log(`FixedDeflater past src: ${f.compress(src, 1, 8, fixed, 0, 64) === DEFLATE_ERR_WINDOW}`)
console.log(`FixedDeflater negative at: ${f.compress(src, 0, 8, fixed, -1, 64) === DEFLATE_ERR_WINDOW}`)
console.log(`FixedDeflater room past out: ${f.compress(src, 0, 8, fixed, 1, 64) === DEFLATE_ERR_WINDOW}`)
console.log(`FixedDeflater negative room: ${f.compress(src, 0, 8, fixed, 0, -1) === DEFLATE_ERR_WINDOW}`)
console.log(`FixedDeflater nothing written: ${same(fixed, fixedBefore)}`)

// A final stored block holding "hi": BFINAL=1, BTYPE=00, LEN=2, NLEN=~2.
const stored: u8[] = [1, 2, 0, 253, 255, 104, 105]
const back: u8[] = new Array<u8>(8)
const i = new Inflater()
console.log(`Inflater past src: ${i.inflate(stored, 0, 8, false, back, 0, 8, 0) === DEFLATE_ERR_WINDOW}`)
console.log(`Inflater input end before start: ${i.inflate(stored, 3, 2, false, back, 0, 8, 0) === DEFLATE_ERR_WINDOW}`)
console.log(`Inflater past out: ${i.inflate(stored, 0, 7, false, back, 0, 9, 0) === DEFLATE_ERR_WINDOW}`)
console.log(`Inflater history after op: ${i.inflate(stored, 0, 7, false, back, 0, 8, 1) === DEFLATE_ERR_WINDOW}`)
console.log(`Inflater nothing written: ${same(back, new Array<u8>(8))}`)
console.log(`Inflater nothing read: ${i.inPos === 0 && i.outPos === 0}`)
const g = new Inflater()
const r: i32 = g.inflate(stored, 0, 7, false, back, 0, 8, 0)
console.log(`Inflater good: ${r === INFLATE_DONE && g.outPos === 2 && back[0] === 104 && back[1] === 105}`)
