// The edges of `deflateBound`, `compressBound` and `fixedDeflateBound`: each
// answers its real bound for every `n` whose bound fits in i32, and -1 only
// past that, so a caller that adds framing to a trusted bound never meets a
// -1 it guarded against. Then `Deflater`'s pending `begin` refusal: the next
// writing call answers -1 once, and the call after it works again. Last, a stream that
// ends on the last byte of `out`, which is not an overrun, and one byte less
// room, which is. After those, a block whose code lengths are followed by those of
// the longer block before it, which must not run on into them.
import { compressBound, deflateBound, deflateCompress, deflateDecompress, Deflater, fixedDeflateBound } from "nish/compress/deflate"
import { gzipFixedBound } from "nish/compress/gzip"

console.log(`deflateBound: ${deflateBound(-1)} ${deflateBound(0)} ${deflateBound(2146664744)} ${deflateBound(2146664745)}`)
console.log(`compressBound: ${compressBound(-1)} ${compressBound(2146664726)} ${compressBound(2146664727)}`)
console.log(`fixedDeflateBound: ${fixedDeflateBound(-1)} ${fixedDeflateBound(0)} ${fixedDeflateBound(1908874339)} ${fixedDeflateBound(1908874340)}`)
// GzipWriter's own guards sit inside these: 65,536 + 2,145,000,000 and
// gzipFixedBound's 1,908,874,323 both answer a real bound.
console.log(`under GzipWriter: ${deflateBound(2145065536) > 0} ${gzipFixedBound(1908874323) > 0}`)

const d: Deflater = new Deflater(1)
const src: u8[] = [104, 105, 104, 105, 104, 105]
const out: u8[] = new Array<u8>(compressBound(6))
d.reset()
d.begin(-1)
console.log(`refused begin, flush: ${d.flushBits(out, 0, toI32(out.length))}`)
console.log(`then flush: ${d.flushBits(out, 0, toI32(out.length))}`)
d.reset()
d.begin(-1)
console.log(`refused begin, bad range: ${d.compressRange(src, 4, 2, 0, true, out, 0, toI32(out.length))}`)
d.begin(0)
const end: i32 = d.compressRange(src, 0, 6, 0, true, out, 0, toI32(out.length))
console.log(`then a range: ${end >= 0}`)

// Three inputs that take a fixed, a dynamic and a stored block. The state is
// a xorshift, so the last input has nothing to compress.
const few: u8[] = new Array<u8>(20)
const text: u8[] = new Array<u8>(3000)
const noise: u8[] = new Array<u8>(3000)
let state: u32 = 2463534242
for (let i: i32 = 0; i < 3000; i += 1) {
  state = state ^ (state << 13)
  state = state ^ (state >> 17)
  state = state ^ (state << 5)
  noise[i] = toU8(state >> 8)
  text[i] = toU8(toU32(97) + ((state >> 8) & (state >> 12) & 15))
  if (i < 20) {
    few[i] = 97
  }
}
const inputs: u8[][] = [few, text, noise]
for (const input of inputs) {
  const len: i32 = toI32(input.length)
  const room: u8[] = new Array<u8>(deflateBound(len))
  const size: i32 = deflateCompress(input, 0, len, room, 0, 6)
  const kind: i32 = (toI32(room[0]) >> 1) & 3
  const exact: i32 = deflateCompress(input, 0, len, new Array<u8>(size), 0, 6)
  const short: i32 = deflateCompress(input, 0, len, new Array<u8>(size - 1), 0, 6)
  console.log(`block type ${kind}: exact room ${exact === size}, a byte short ${short}`)
}

// The first block takes 16,384 tokens, nearly all of them matches in the
// zeros. Both blocks repeat the same letters, and only the first repeats 20 of
// them from 80 back as well, so it has one distance symbol more than the
// second, next to that one's last symbol and with its length.
const letters: u8[] = new Array<u8>(204)
for (let i: i32 = 0; i < 204; i += 1) {
  state = state ^ (state << 13)
  state = state ^ (state >> 17)
  state = state ^ (state << 5)
  letters[i] = toU8(toU32(65) + ((state >> 8) & 63))
}
const blocks: u8[] = new Array<u8>(0)
// Each pair is a range of the letters. The last two go in one order in the
// first block and in the other in the second.
const ranges: i32[] = [0, 28, 0, 20, 28, 68, 28, 48, 68, 124, 68, 88, 124, 204, 124, 144, 124, 204]
for (let block: i32 = 0; block < 2; block += 1) {
  for (let r: i32 = 0; r < 16; r += 2) {
    const at: i32 = r > 10 ? r + block * 2 : r
    for (let i: i32 = ranges[at]; i < ranges[at + 1]; i += 1) {
      blocks.push(letters[i])
    }
  }
  if (block === 0) {
    blocks.push(35)
    for (let i: i32 = 0; i < 4230300; i += 1) {
      blocks.push(0)
    }
  }
}
const total: i32 = toI32(blocks.length)
const packed: u8[] = new Array<u8>(deflateBound(total))
const back: u8[] = new Array<u8>(total)
for (let level: i32 = 1; level < 10; level += 1) {
  const size: i32 = deflateCompress(blocks, 0, total, packed, 0, level)
  const got: i32 = deflateDecompress(packed, 0, size, back, 0, total)
  let same: boolean = got === total
  for (let i: i32 = 0; i < total; i += 1) {
    if (blocks[i] !== back[i]) {
      same = false
    }
  }
  console.log(`level ${level}, a shorter code after a longer one: ${same}`)
}
