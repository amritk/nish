// `adler32` and `crc32` answer -1 for a window outside their array and the
// checksum, widened to i64, for a good one, so a program that calls them
// builds under the default no-panic rule (no `args` file, no
// `--allow-panics`). Each refused call breaks a different test of the
// window: a negative offset, a negative length, and a window past the end.
import { adler32, crc32 } from "nish/compress/checksum"

// "123456789", whose check values are 0x091e01de and 0xcbf43926.
const check: u8[] = [49, 50, 51, 52, 53, 54, 55, 56, 57]
console.log(`adler32 good: ${adler32(check, 0, 9)}`)
console.log(`adler32 empty: ${adler32(check, 9, 0)}`)
console.log(`adler32 negative off: ${adler32(check, -1, 2)}`)
console.log(`adler32 negative len: ${adler32(check, 0, -1)}`)
console.log(`adler32 past end: ${adler32(check, 1, 9)}`)
console.log(`crc32 good: ${crc32(check, 0, 9)}`)
console.log(`crc32 empty: ${crc32(check, 9, 0)}`)
console.log(`crc32 negative off: ${crc32(check, -1, 2)}`)
console.log(`crc32 negative len: ${crc32(check, 0, -1)}`)
console.log(`crc32 past end: ${crc32(check, 1, 9)}`)
