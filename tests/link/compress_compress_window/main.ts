// `deflateCompress` answers `DEFLATE_ERR_LEVEL` for a level outside 0 to 9
// and `DEFLATE_ERR_WINDOW` for a window outside its array, before it builds a
// compressor, and compresses a good window, so a program that calls it
// builds under the default no-panic rule (no `args` file, no
// `--allow-panics`). Each refused call breaks a different test: a level
// below 0, a level above 9, a negative offset, a negative length, an input
// past `src`'s end, a negative output start and an output start past
// `out`'s end.
import { DEFLATE_ERR_LEVEL, DEFLATE_ERR_WINDOW, deflateCompress, deflateDecompress } from "nish/compress/deflate"

const src: u8[] = [104, 105, 104, 105, 104, 105, 104, 105]
const out: u8[] = new Array<u8>(64)
const n: i32 = deflateCompress(src, 0, 8, out, 0, 6)
const back: u8[] = new Array<u8>(8)
const m: i32 = n > 0 ? deflateDecompress(out, 0, n, back, 0, 8) : -1
console.log(`good: ${n > 0} ${m === 8 && back[0] === 104 && back[7] === 105}`)
console.log(`level -1: ${deflateCompress(src, 0, 8, out, 0, -1) === DEFLATE_ERR_LEVEL}`)
console.log(`level 10: ${deflateCompress(src, 0, 8, out, 0, 10) === DEFLATE_ERR_LEVEL}`)
console.log(`negative off: ${deflateCompress(src, -1, 8, out, 0, 6) === DEFLATE_ERR_WINDOW}`)
console.log(`negative len: ${deflateCompress(src, 0, -1, out, 0, 6) === DEFLATE_ERR_WINDOW}`)
console.log(`past src: ${deflateCompress(src, 1, 8, out, 0, 6) === DEFLATE_ERR_WINDOW}`)
console.log(`negative at: ${deflateCompress(src, 0, 8, out, -1, 6) === DEFLATE_ERR_WINDOW}`)
console.log(`past out: ${deflateCompress(src, 0, 8, out, 65, 6) === DEFLATE_ERR_WINDOW}`)
