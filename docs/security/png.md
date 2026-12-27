# Security record: `nish/png` — decoding a PNG picture

The record of `nish/png` (WP92 S10, #2432): the reader of a PNG file, from its
signature to its pixels. It says what a picture may cost, where each cap is set,
and the test that fails without it. It was written with the code, in the pull
request that added the module, and cites functions rather than lines.

**Result.** The fuzzing done while the module was written, and a review by a reader
who had not seen it before, found no defect in the code. A file that breaks a rule the
decoder checks is refused with an error that names the rule. Nothing is open. What no
test reaches is under [Untested](#untested).

## Scope

| File | Functions |
| --- | --- |
| `std/png.ts` | `readPngSize`, `decodePng`, and the class `Reader` they share: `readHeader`, `checkChunk`, `readChunks`, `readChunk`, `readPalette`, `readAlpha`, `inflatedSize`, `joinData`, `inflate`, `drawAll`, `drawValues`, `drawSamples`; `unfilter` and `paeth` |

Out of scope: decompression and the CRC-32 and Adler-32 sums, which are
`nish/compress`'s ([compress.md](compress.md)), `readBytesSync`
([runtime.md](runtime.md)), and whatever a program does with the pixels.

## Threat model

The attacker writes the picture file: a program opens one it downloaded, or one
its user was sent. The caller chooses `maxPixels`, and the attacker does not. A
win is any of:

- a read or a write outside an array, or a panic;
- memory taken for a size the header claims, before the caller's budget is checked;
- time or memory that the budget and the size of the file do not bound;
- a decode that does not end.

A picture that looks different here and in another program is not a win. Colour
space chunks (`gAMA`, `iCCP`, `sRGB`) are skipped, so two files can hold the same
numbers and be meant to look different. A program that must know what a person
saw does not learn it from the pixels alone.

## Findings

None.

## Limits

| Limit | Value | What it bounds | Test that fails without it |
| --- | --- | --- | --- |
| `maxPixels` | the caller's | width times height, checked in 64 bits before the chunks are read | `png_limits`, "budget 1072", "over budget with no data" and "the largest, over budget" |
| `PNG_MAX_SIDE` | 16,384 | each side of a picture | `png_refused`, "width-16385" and "height-16385" |
| the most image data | 2,147,483,647 bytes | the inflated data, counted in 64 bits | `png_refused`, "data-over-31-bits"; `png_limits`, "the largest, in budget" |
| `MOST_GROWTH` | 1,032 times | the inflated size a header may claim for the compressed data the file holds, checked before room is made for it | `png_refused`, "data-too-little" and "idat-empty" |
| the output limit of the inflate | the size the header gives | what a compressed bomb writes | `png_refused`, "data-one-byte-long" and "data-more-after-it" |

A decode holds up to three arrays beside the caller's file: a copy of the compressed
data, at most the size of the file, when more than one `IDAT` holds it; the inflated
data, at most 8 bytes a pixel (16 bits a sample, with alpha) and one byte for each row
of each pass; and the pixels, 4 bytes each. A program that runs out of memory ends, so
`maxPixels` has to fit the memory there is as well as the pictures. Each chunk is read
once, and each row of the picture is unfiltered once and drawn once.

## Properties verified

**The module has no panic site.** A module of the package compiles with every
check proved unless its row in `tests/std-panics.json` says otherwise, and this
one has no row. Pinned by: `node tests/run.js std-panics`.

**No chunk reaches past the end of the file.** `checkChunk` compares the length a
chunk gives with the bytes that are left before anything in it is read, and
`readU8` answers -1 outside the file. Pinned by: `tests/cases/png_refused`,
"chunk-length-past-the-end", "chunk-length-one-past-the-end" and
"chunk-length-over-31-bits", and its "cut" lines, which end two files at every
length.

**Every checksum is checked.** The CRC-32 of each chunk up to `IEND`, skipped
ones too, and the Adler-32 of the image data. Pinned by: `tests/cases/png_refused`,
the "crc-" names and "data-checksum".

**An index past the palette is refused**, not drawn as black. Pinned by:
`tests/cases/png_refused`, "index-1-bit", "index-2-bits", "index-4-bits" and
"index-8-bits".

**The pixels are those of the picture.** 538 files are made with `node:zlib` by
`tests/suite/png-images.js`, which knows the pixels it wrote: each colour type,
depth and interlacing, each filter, and sizes that leave passes empty. Pinned by:
`tests/cases/png_decode`.

## Untested

Every clause of every `&&` and `||` in `std/png.ts` was dropped, one at a time, and
every other condition of an `if` or a `?:` was made always true and then always
false, and each `<`, `<=`, `>` and `>=` was moved by one. The `png_` programs ran again
after each change, in the i32 number mode. A guard whose change altered nothing those
programs print is untested: no test here shows what it is for, or that it is needed.
They were read one by one. Most are ranges that the compiler's prover cannot see, asked
again before an index. For the rest, a later test or the arithmetic gives the same
answer.

| Function | Guards that no test needs |
| --- | --- |
| `moved` | all three clauses |
| `readU8` | `at >= 0` |
| `readU16`, `readU32` | `high < 0` and `low < 0` |
| `valuesOf`, `lastValueOf`, `narrow`, `passSide`, `rowBytes`, `byteOf`, `bitsPerPixel` | the range test |
| `unfilter` | the range tests before the loop and in it |
| `checkChunk` | `at < 0` and `length < 0` |
| `inflatedSize` | the range of `size` |
| `joinData` | `dataBytes < 0`, either clause of the outer loop, and the range test in the inner one |
| `table` | `v < 256` and `most > 0` |
| `decode` | `size > I32_MOST` and `room < 0`, each of which covers for the other, and `end < 0` |
| `drawAll` | `room < 1`, `this.depth <= 8`, `pass >= 0` and `filter < 0` |
| `drawValues` | the range of `depth`, `x < PNG_MAX_SIDE`, `at >= lineEnd` and the range of `to` |
| `drawSamples` | `hasClear`, beside a colour that is already none, and the range of `to` |

Some comparisons outside those guards can also move by one unseen. For all but one the two
sides give the same answer where they meet, such as a tie of Paeth's predictor. The
exception is `MOST_GROWTH` in `decode`: that the image data may inflate to exactly as many
times its size as DEFLATE can reach, and no more, is tested on both sides but not at the
byte.

## Tests

- `node tests/run.js png_`: `png_decode` compares 538 pictures with the pixels they
  were made from, `png_refused` holds one spoiled file for each refusal, and
  `png_limits` the caller's budget.
- The fuzz target `png` (`tests/fuzz/targets/png.ts`): an input is a whole file, read as
  it is and again with its checksums repaired, or the rows of a picture that the target
  puts in a file of its own, which must decode.
