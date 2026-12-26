# Text in your own font

A text of [`nish/ui/node`](ui.md) is drawn in a small bitmap font until you give it
one of your own. With a font it has the letters, the kerning and the line breaks of
that font, and layout measures it by them.

Nish comes with no font. Your program loads the `.ttf` file it ships with.

| You need | Reach for |
| --- | --- |
| a font for all the texts of a tree | [`ui.font`](#give-a-tree-a-font) |
| a font for one text | [`font`](#give-a-tree-a-font) on the node |
| a text that ends in "…" when it is too long | [`maxLines`](#where-a-line-ends) |
| the size of a text, or its lines, with no tree | [`TextLines`](#measure-a-text-without-a-tree) |
| the glyphs and outlines of a font | [`parseFont`](#read-a-font-without-a-tree) |
| the bitmaps of glyphs, for a painter of your own | [`GlyphAtlas`](#draw-the-glyphs-yourself) |

Every declaration is in the library reference, under
[`nish/ui/text`](../../reference/ui/text.md),
[`nish/ui/atlas`](../../reference/ui/atlas.md),
[`nish/font/ttf`](../../reference/font/ttf.md) and
[`nish/font/raster`](../../reference/font/raster.md).

## Give a tree a font

Read the file, parse it, and make one `Face` from the `Font`. `ui.font(face)` is the
font of each text made after it, so call it before you build the tree:

<!-- nish:ok -->
```ts label.ts
import { parseFont } from "nish/font/ttf";
import { Rt } from "nish/signals";
import { makeUi } from "nish/ui/node";
import { Face } from "nish/ui/text";

export const main = (): i32 => {
  const read = readBytesSync("Roboto-Regular.ttf");
  if (read.isErr()) {
    console.log("no such font");
    return 1;
  }
  const parsed = parseFont(read.value);
  if (parsed.isErr()) {
    console.log(parsed.error);
    return 1;
  }
  const rt = new Rt();
  const ui = makeUi(rt);
  ui.font(new Face(parsed.value));
  const title = ui.text("Settings").fontSize(24);
  const about = ui.text("Changes are kept when the window closes.").fontSize(14);
  ui.column().width(160).child(title).child(about);
  ui.dirty.frame();
  console.log(`the title is ${title.h()} high, the text ${about.h()}`);
  rt.close();
  return 0;
};
```

```console
$ nish run label.ts
the title is 28 high, the text 33
```

- **`node.font(face)` sets the font of one text**, for a heading in another font. A
  text that was made before `ui.font` keeps what it had.
- **Make one `Face` for each font** and share it. It keeps the glyphs it has drawn,
  up to 8 sizes of a mebibyte each, and a second `Face` draws them all again.
- **A `Paint` and a `CpuPainter`**, and so a `UiApp`, draw the text with its font.
  There is nothing more to set.

## Where a line ends

A text breaks where its box ends, after a space or after a hyphen within a word. A
word that is longer than the line breaks where the line does. A line feed always ends
a line.

`maxLines(n)` allows at most `n` lines. A text with more ends in "…" on the last of
them, or in three dots when the font has no "…". `maxLines(1)` keeps a title on one
line, and `maxLines(0)`, which is what a text starts with, sets no limit. A text in
the small bitmap font is always one line and is not cut.

A line is as high as the font asks for, which is often a little more than the font
size.

## What it cannot write

Text goes from left to right, with one glyph for each code point. So these do not
come out right:

- scripts written from right to left, such as Arabic and Hebrew, and scripts whose
  letters change with their neighbours, such as Devanagari
- an accent that is a code point of its own, which is not fitted to its letter; "é"
  as one code point is fine
- emoji
- ligatures: "fi" is two glyphs
- Chinese and Japanese, whose lines break only at spaces and hyphens here, or where
  the line is full

A character the font does not have shows the font's own sign for that, which is a box
in most fonts. No other font is tried.

## Measure a text without a tree

`TextLines` is what a text node uses. `read` takes a text, and `fit` breaks it for a
size, the room there is, and the most lines it may have, with 0 for no limit:

<!-- nish:ok -->
```ts measure.ts
import { parseFont } from "nish/font/ttf";
import { Face, TextLines } from "nish/ui/text";

export const main = (): i32 => {
  const read = readBytesSync("Roboto-Regular.ttf");
  if (read.isErr()) {
    return 1;
  }
  const parsed = parseFont(read.value);
  if (parsed.isErr()) {
    return 1;
  }
  const lines = new TextLines();
  lines.read(new Face(parsed.value), "The quick brown fox jumps over the lazy dog");
  lines.fit(16, 120, 0);
  console.log(`${lines.count()} lines, ${Math.round(lines.width)} by ${lines.height}`);
  lines.fit(16, 120, 2);
  console.log(`${lines.count()} lines, cut: ${lines.isCut}`);
  return 0;
};
```

```console
$ nish run measure.ts
3 lines, 117 by 56.25
2 lines, cut: true
```

Call `fit` again for another size or another width: the text is not read twice. One
`TextLines` can be used for one text after another.

## Read a font without a tree

`parseFont` takes the bytes of a `.ttf` file. A `Font` answers in font units, of
which `unitsPerEm` make the size of the text, so a width in pixels is
`units * size / unitsPerEm`. A file that is not a font it can read is an `Err` with
the reason, handled like
[any other `Result`](../../reference/language/result-and-error-handling.md):

<!-- nish:ok -->
```ts advance.ts
import { parseFont } from "nish/font/ttf";

export const main = (): i32 => {
  const read = readBytesSync("Roboto-Regular.ttf");
  if (read.isErr()) {
    console.log("no such font");
    return 1;
  }
  const parsed = parseFont(read.value);
  if (parsed.isErr()) {
    console.log(parsed.error);
    return 1;
  }
  const font = parsed.value;
  const a = font.glyphOf(65);
  const v = font.glyphOf(86);
  const units = toF64(font.advance(a)) + toF64(font.kern(a, v)) + toF64(font.advance(v));
  const size: f64 = 16;
  console.log(`AV is ${(units * size) / toF64(font.unitsPerEm)} pixels wide`);
  return 0;
};
```

```console
$ nish run advance.ts
AV is 19.9375 pixels wide
```

A font with TrueType outlines is read. One with CFF outlines, which is what most
`.otf` files have, is refused with a message that says so, and so is a file of more
than 64 mebibytes. The instructions in a font that fit its glyphs to the pixels are
not run, so small text can look softer than in a program that runs them.

## Draw the glyphs yourself

A painter that uses a GPU needs the glyphs as a texture. `face.atlas(size, frame)`
answers the `GlyphAtlas` of a size: one bitmap, `alpha`, with `ATLAS_SIDE` pixels a
side and a byte for each. `find` answers the place of a glyph, drawing it first if it
is new, and `x`, `y`, `width` and `height` say where in the bitmap it is:

```ts
const place = atlas.find(glyph, quarter);
if (place >= 0) {
  copy(atlas.x(place), atlas.y(place), atlas.width(place), atlas.height(place));
}
```

`frame` is a number for the frame you paint, such as a count: it has to differ from that
of the frame before. A glyph that this frame has
used stays where it is until the frame ends, and the others make room when the bitmap
is full. `find` answers -1 when there is no room for a glyph: `drawn` then has it. The
bitmap is divided into rows, so that can happen with rows free that are too low for the
glyph.
`face.atlas` answers `null` when this frame has used 8 other sizes.

`dirtyLeft`, `dirtyTop`, `dirtyRight` and `dirtyBottom` hold what was drawn since the
last `clean()`, which is all that has to be copied to the texture.
