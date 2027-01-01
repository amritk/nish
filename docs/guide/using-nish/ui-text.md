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
| a field to type in, or a password | [`textInput`](#a-field-to-type-in) |
| the size of a text, or its lines, with no tree | [`TextLines`](#measure-a-text-without-a-tree) |
| the glyphs and outlines of a font | [`parseFont`](#read-a-font-without-a-tree) |
| the bitmaps of glyphs, for a painter of your own | [`GlyphAtlas`](#draw-the-glyphs-yourself) |

Every declaration is in the library reference, under
[`nish/ui/text`](../../reference/ui/text.md),
[`nish/ui/text-input`](../../reference/ui/text-input.md),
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

## A field to type in

`textInput` from [`nish/ui/text-input`](../../reference/ui/text-input.md) makes a field that
edits a `Text` of yours in place. What you read from the `Text` is what the field shows,
and anything bound to it follows each letter:

<!-- nish:ok -->
```ts field.ts
import { Rt, Text } from "nish/signals";
import { Input } from "nish/ui/events";
import { makeUi } from "nish/ui/node";
import { textInput, typeText } from "nish/ui/text-input";

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  ui.viewport(200, 100, 1);
  const name = new Text(rt, "Ada");
  const field = textInput(ui, name);
  field.node.width(120);
  ui.column().child(field.node);
  const input = new Input(ui);
  input.focus.focus(field.node);
  ui.dirty.frame();
  typeText(ui, " Lovelace");
  console.log(name.get().toStr());
  field.undo();
  console.log(name.get().toStr());
  field.select(0, 3);
  field.insert("Grace");
  console.log(`${name.get().toStr()}, the cursor at ${field.cursor.get()}`);
  rt.close();
  return 0;
};
```

```console
$ nish run field.ts
Ada Lovelace
Ada
Grace, the cursor at 5
```

`typeText` stands in for a keyboard in a test. In a window, a
[`UiApp`](ui.md#a-tree-in-a-window) gives the field with the focus what is typed, and you
write nothing for that.

| Call | What it does |
| --- | --- |
| `field.node` | the node to put in the tree and to style |
| `field.multiline()` | several lines: a long line goes on below, and Enter starts a new one |
| `field.password()` | shows a mark for each character |
| `field.cursor`, `field.anchor` | signals with the two ends of the selection |
| `field.select(anchor, cursor)` | selects, or moves the cursor when both are the same |
| `field.insert(text)` | puts text in place of the selection |
| `field.undo()`, `field.redo()` | takes the last change back, or makes it again |
| `field.undoBytes(bytes)` | how much memory undo may use: 65,536 bytes unless you say |
| `field.show(text)` | edits another `Text` from now on |

- **A position is a byte**, as in the rest of Nish. "é" is two of them. A position inside
  a character goes back to its start.
- **The cursor moves by code point.** A flag or a family emoji is several, so the cursor can
  stop inside one, and Backspace can take a part of it.
- **A field in a row needs a `width` or a `grow`.** It scrolls sideways when its text is
  longer, and one of several lines scrolls down when you give it a `height`.
- **Your own write wins.** After `text.set(…)` the field shows the new text, with the cursor
  brought back inside it, and has nothing to undo.
- **Without a [font](#give-a-tree-a-font)** the field is drawn in the small bitmap font, and
  shows one line even when it is `multiline`.

### The keys of a field

| Key | What it does |
| --- | --- |
| Left, Right, Home, End | move the cursor. With Shift they select |
| Up, Down, Page Up, Page Down | the same, in a `multiline` field |
| Ctrl or Alt with Left or Right | goes by words |
| Super with Left or Right | goes to the end of the line |
| Backspace, Delete | erase. With Ctrl or Alt, a word |
| Ctrl or Super with A, C, X, V | select all, copy, cut, paste |
| Ctrl or Super with Z, and Y or Shift+Z | undo, redo |

A drag with the mouse selects. A finger that taps puts the cursor there, and one that drags
scrolls the text of the field, or what the field is in when there is no more text that way.

The field passes on what it has no use for: Tab and Escape, and on one line also Enter, Up,
Down, Page Up and Page Down. Set `onKey` on `field.node` to get each key before the field
does, and call `pass()` for those you leave to it. This field sends its text on Enter:

<!-- nish:ok -->
```ts send.ts
import { Rt, Store, Text } from "nish/signals";
import { ACTION_PRESS, KEY_ENTER } from "nish/term";
import { Input } from "nish/ui/events";
import { makeUi, Ui } from "nish/ui/node";
import { TextInput, textInput, typeText } from "nish/ui/text-input";

class Chat {
  ui: Ui;
  field: TextInput;

  constructor(ui: Ui) {
    this.ui = ui;
    this.field = textInput(ui, new Text(ui.rt, ""));
  }
}

const CHATS = new Array<Store<Chat> | null>(1);

const updateChats = (_rt: Rt, n: i32): boolean => CHATS[0]?.update(n) ?? false;

const send = (chat: Chat): void => {
  const { event } = chat.ui;
  if (event.key !== KEY_ENTER) {
    event.pass();
    return;
  }
  const message = chat.field.value;
  console.log(`sent: ${message.get().toStr()}`);
  message.set("");
};

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  ui.viewport(200, 100, 1);
  const chats = new Store<Chat>(rt, rt.addStore(updateChats));
  CHATS[0] = chats;
  const chat = new Chat(ui);
  const { node } = chat.field;
  ui.column().child(node.width(120).onKey(chats.handler(chat, send)));
  const input = new Input(ui);
  input.focus.focus(node);
  ui.dirty.frame();
  typeText(ui, "hello");
  input.key(KEY_ENTER, 0, 0, ACTION_PRESS);
  console.log(`left: "${chat.field.value.get().toStr()}"`);
  rt.close();
  return 0;
};
```

```console
$ nish run send.ts
sent: hello
left: ""
```

Test which key it is, as `send` does. In a window, `onKey` also hears the key of each character
that is typed: `KEY_CHAR`, or `KEY_SPACE` for a space. In a browser it does not. The character
comes as text on both, so keeping its key does not keep it out of the field.

### Copy, paste and passwords

The field uses the clipboard of the system. `gfxSetClipboard` from
[`nish/gfx/text`](../../reference/gfx/text.md) puts a text of your own there, for a "Copy"
button.

- **A paste is at most 65,536 bytes.** A longer one is left out whole, and so is a longer copy
  or cut: the field then keeps its text.
- **What comes in is cleaned**, whether it is typed or pasted. Control characters other than
  the tab are dropped. A line feed stays in a `multiline` field and is a space in the others.
- **The clipboard may refuse.** A browser gives it to a page only while the person presses a
  key or a button, and can say no even then. The system of a native window can say no too.
  The clipboard then keeps what it had, and a cut has taken the text out all the same. Undo
  brings it back, if `undoBytes` has room for it.

`password()` hides the text from someone who looks at the screen, and keeps copy and cut
from putting it on the clipboard. It does no more than that: the `Text` holds the password
as it is, and so does what can be undone. In a browser each new character is in the text box
of the page as it is, until the next frame masks it, so a script on that page can read the
password. The page asks that nothing be corrected or filled in, but the browser decides.

### Japanese, Chinese and accents

An input method builds a character from several keys. The field shows what is being built
with a line under it, and the window that lists the choices opens next to the cursor.

- **In a window, your `Text` has the characters once they are chosen.** In a browser it can have
  them earlier. One `undo` takes back what was chosen, with the selection it replaced.
- **While something is being built, the keys belong to the input method.** Enter chooses, and
  neither Enter nor Escape reaches your `onKey`.
- **When the field loses the focus, what was built stays** in the text.

The font has to have the characters: see [what it cannot write](#what-it-cannot-write).

### A field in a list

A row of a [`virtualList`](ui.md#scrolling-and-long-lists) is given one item after another, so
its field needs a new `Text` each time. Make the field with an empty `Text`, since a row
has no item yet when it is built, and call `show` in an effect that reads `row.index`:

<!-- nish:ok -->
```ts notes.ts
import { Rt, signal, Store, Text } from "nish/signals";
import { Input } from "nish/ui/events";
import { makeUi, UiNode } from "nish/ui/node";
import { TextInput, textInput, typeText } from "nish/ui/text-input";
import { Row, virtualList } from "nish/ui/virtual-list";

const COUNT: i32 = 1000;
const NOTES = new Array<Text | null>(COUNT);

class Line {
  row: Row;
  field: TextInput;

  constructor(row: Row) {
    this.row = row;
    this.field = textInput(row.ui, new Text(row.ui.rt, ""));
  }
}

const LINES = new Array<Store<Line> | null>(1);

const updateLines = (_rt: Rt, n: i32): boolean => LINES[0]?.update(n) ?? false;

const showNote = (line: Line): void => {
  const i = line.row.index.get();
  if (i < 0 || i >= COUNT) {
    return;
  }
  const note = NOTES[i];
  if (note !== null) {
    line.field.show(note);
  }
};

const buildRow = (row: Row): UiNode => {
  const line = new Line(row);
  const lines = LINES[0];
  if (lines !== null) {
    lines.effect(line, showNote);
  }
  return row.ui.row().child(line.field.node.grow(1));
};

export const main = (): i32 => {
  const rt = new Rt();
  LINES[0] = new Store<Line>(rt, rt.addStore(updateLines));
  const first = new Text(rt, "milk");
  NOTES[0] = first;
  for (let i: i32 = 1; i < COUNT; i++) {
    NOTES[i] = new Text(rt, `note ${i}`);
  }
  const ui = makeUi(rt);
  const list = virtualList(ui, signal(rt, COUNT), 20, buildRow);
  list.view.width(200).height(100);
  ui.dirty.frame();
  const input = new Input(ui);
  input.press(190, 10);
  input.release(190, 10);
  typeText(ui, " and eggs");
  list.scrollToIndex(500);
  ui.dirty.frame();
  console.log(first.get().toStr());
  console.log(`typed after the scroll: ${typeText(ui, "!")}`);
  rt.close();
  return 0;
};
```

```console
$ nish run notes.ts
milk and eggs
typed after the scroll: false
```

A row that is given another item loses the focus. What was typed is in the `Text` of the
item it was typed for.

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
