# Text in your own font

`nish/font/ttf` reads a TrueType font file and `nish/font/raster` draws its
glyphs. Nish comes with no font: a program loads its own file, and until it does,
text is drawn in the small bitmap font of `nish/raster`.

## Read a font without a tree

`parseFont` takes the bytes of a `.ttf` file. A `Font` answers in font units, of
which `unitsPerEm` make the size of the text, so a width in pixels is
`units * size / unitsPerEm`. A file that is not a font it can read is an `Err` with
the reason, handled like
[any other `Result`](../../reference/language/result-and-error-handling.md):

<!-- nish:ok -->
```ts
import { parseFont } from "nish/font/ttf"

export const main = (): i32 => {
  const read = readBytesSync("Roboto-Regular.ttf")
  if (read.isErr()) {
    console.log("no such font")
    return 1
  }
  const parsed = parseFont(read.value)
  if (parsed.isErr()) {
    console.log(parsed.error)
    return 1
  }
  const font = parsed.value
  const a = font.glyphOf(65)
  const v = font.glyphOf(86)
  const units = font.advance(a) + font.kern(a, v) + font.advance(v)
  const size: f64 = 16
  console.log(`AV is ${(toF64(units) * size) / toF64(font.unitsPerEm)} pixels wide`)
  return 0
}
```
