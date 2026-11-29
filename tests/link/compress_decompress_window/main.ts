// `deflateDecompress` answers `DEFLATE_ERR_WINDOW` for a window outside its
// array or a negative `limit`, and decodes a good window, so a program that
// calls it builds under the default no-panic rule (no `args` file, no
// `--allow-panics`). Each refused call breaks a different test in
// `Inflater.decompress`: a negative offset, an input past `src`'s end, an
// output start past `out`'s end, and a negative limit. `adler32Range`
// answers -1 for a window outside its array in the same build.
import { adler32Range } from "nish/compress/checksum"
import { DEFLATE_ERR_WINDOW, deflateDecompress } from "nish/compress/deflate"

// A final stored block holding "hi": BFINAL=1, BTYPE=00, LEN=2, NLEN=~2.
const src: u8[] = [1, 2, 0, 253, 255, 104, 105]
const out: u8[] = new Array<u8>(8)
const n: i32 = deflateDecompress(src, 0, 7, out, 0, 8)
console.log(`good: ${n} ${n === 2 && out[0] === 104 && out[1] === 105}`)
console.log(`negative off: ${deflateDecompress(src, -1, 7, out, 0, 8) === DEFLATE_ERR_WINDOW}`)
console.log(`past src: ${deflateDecompress(src, 1, 7, out, 0, 8) === DEFLATE_ERR_WINDOW}`)
console.log(`past out: ${deflateDecompress(src, 0, 7, out, 9, 8) === DEFLATE_ERR_WINDOW}`)
console.log(`negative limit: ${deflateDecompress(src, 0, 7, out, 0, -1) === DEFLATE_ERR_WINDOW}`)
console.log(`adler32Range good: ${adler32Range(src, 5, 7)}`)
console.log(`adler32Range negative off: ${adler32Range(src, -1, 7) === -1}`)
console.log(`adler32Range end before off: ${adler32Range(src, 5, 4) === -1}`)
console.log(`adler32Range past end: ${adler32Range(src, 0, 8) === -1}`)
