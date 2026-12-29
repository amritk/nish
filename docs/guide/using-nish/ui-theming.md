# Themes and design tokens

A `Theme` holds the colours, corners, spaces and font sizes that the
[controls](ui.md#controls) of a tree are drawn with. Every tree has one, and one `set`
gives every control a new look in the next frame.

You can write a theme in code, or make it from a file of design tokens in the W3C DTCG
format.

| You need | Reach for |
| --- | --- |
| dark mode | [`ui.theme().set(darkTheme())`](#change-the-theme) |
| your own colours, in code | [a `Theme` with other values](#change-the-theme) |
| a background or a text of your own that follows the theme | [a computed that reads it](#follow-the-theme-in-your-own-nodes) |
| a token file as a module of your program | [`nish run nish/ui/import-tokens`](#turn-a-token-file-into-a-module) |
| a token file that is read when the program runs | [`themeFromTokens`](#read-a-token-file-at-run-time) |
| to know which token sets what | [the paths of the theme](#the-tokens-of-a-theme) |
| a token of your own | [`themeToken`](#tokens-of-your-own) |

Every declaration is in the library reference, under
[`nish/ui/theme`](../../reference/ui/theme.md),
[`nish/ui/tokens`](../../reference/ui/tokens.md) and
[`nish/ui/import-tokens`](../../reference/ui/import-tokens.md).

## Change the theme

`ui.theme()` is a [signal](signals.md) that holds the theme of the tree. It starts as
`lightTheme()`. Set it to `darkTheme()`, or to a theme with values of your own:

<!-- nish:ok -->
```ts look.ts
import { Rt } from "nish/signals";
import { makeControls } from "nish/ui/controls";
import { makeUi } from "nish/ui/node";
import { darkTheme, lightTheme } from "nish/ui/theme";

export const main = (): i32 => {
  const rt = new Rt();
  const ui = makeUi(rt);
  const save = makeControls(ui).button("Save");
  ui.row().child(save);
  ui.dirty.frame();
  console.log(`light: ${save.fill === lightTheme().primary}, ${save.w()} wide`);

  ui.theme().set(darkTheme());
  console.log(`dark: ${save.fill === darkTheme().primary}`);

  const mine = lightTheme();
  mine.primary = 0x7c3aed;
  mine.fontSizeMd = 32;
  ui.theme().set(mine);
  ui.dirty.frame();
  console.log(`mine: ${save.fill === 0x7c3aed}, ${save.w()} wide`);
  rt.close();
  return 0;
};
```

```console
$ nish run look.ts
light: true, 72 wide
dark: true
mine: true, 120 wide
```

- **Set a new `Theme` each time.** A change to a field of the theme that is already set
  tells no control, though some may show it later.
- **Only what changed is done again.** A new colour or a new corner paints the nodes that
  have it. A new font size or a new space lays them out too.
- **A setter of your own wins over the theme.** `background` on a button lasts until the
  theme or the pointer changes that colour, and `bindBackground` replaces it for good.
- **The ring round the node that has the keys** is the theme's `focus` colour.

## Follow the theme in your own nodes

A node you make with `ui.row()` or `ui.text()` does not follow the theme. Bind it to a
computed that reads the signal:

<!-- nish:ok -->
```ts page.ts
import { Rt, Store } from "nish/signals";
import { makeUi, Ui } from "nish/ui/node";
import { darkTheme } from "nish/ui/theme";

class Page {
  ui: Ui;

  constructor(ui: Ui) {
    this.ui = ui;
  }
}

const STORE = new Array<Store<Page> | null>(1);
const update = (_rt: Rt, n: i32): boolean => STORE[0]?.update(n) ?? false;

const paper = (p: Page): i32 => p.ui.theme().get().surface;
const roomy = (p: Page): i32 => p.ui.theme().get().spacing(6);

export const main = (): i32 => {
  const rt = new Rt();
  const store = new Store<Page>(rt, rt.addStore(update));
  STORE[0] = store;
  const ui = makeUi(rt);
  const page = new Page(ui);
  const root = ui
    .column()
    .bindBackground(store.computedI32(page, paper))
    .bindPadding(store.computedI32(page, roomy));
  console.log(root.fill === 0xffffff);
  ui.theme().set(darkTheme());
  console.log(root.fill === darkTheme().surface);
  rt.close();
  return 0;
};
```

```console
$ nish run page.ts
true
true
```

`spacing(step)` reads the spacing scale, which has steps 0 to 8, and answers 0 for any
other step.

## Turn a token file into a module

Design tokens are the names a design team gives to its colours, sizes and fonts. The
[Design Tokens Community Group](https://www.designtokens.org/tr/2025.10/format/) (DTCG)
has a JSON format for them, and Nish reads version 2025.10 of it:

```json brand.tokens.json
{
  "blue": { "$type": "color", "$value": "#1d4ed8" },
  "color": {
    "$type": "color",
    "primary": { "$value": "{blue}" },
    "primary-hover": { "$value": "#1e40af" },
    "accent": { "$value": "#f59e0b" }
  },
  "radius": {
    "md": { "$type": "dimension", "$value": { "value": 10, "unit": "px" } }
  }
}
```

`nish/ui/import-tokens` is a program that comes with Nish. It writes a module from the
file:

```console
$ nish run nish/ui/import-tokens brand.tokens.json -o brand.ts --name Brand
```

Import the theme from `brand.ts` like any other module:

```ts
import { brandTheme } from "./brand";

ui.theme().set(brandTheme());
```

- **The program reads no JSON when it starts**, and the token file does not have to ship
  with it. Run the command again when the tokens change, and commit `brand.ts`.
- **`--name` names the function**: `--name Night` makes `nightTheme`. It takes letters and
  digits, and is `Brand` when you leave it out.
- **Without `-o` the module goes to standard output.**
- **A file with a mistake in it writes nothing.** The command says which token is wrong,
  and exits with 1. With `{bleu}` where `{blue}` should be:

```console
$ nish run nish/ui/import-tokens brand.tokens.json -o brand.ts
import-tokens: color.primary: refers to "bleu", which is not the path of a token
```

### Get the file out of your design tool

The file has to be JSON in the format of the
[Design Tokens Community Group](https://www.designtokens.org/), which a tool may call
"DTCG" or "W3C design tokens". **No export of Figma or of Tokens Studio was tried with
this reader**, so check the result of yours.

- **Import one set or one mode at a time**, for example `light.tokens.json` as `Light` and
  `dark.tokens.json` as `Dark`.
- **When a token is refused**, the error names it. Write its value in one of the forms
  below, in the tool or in the file, and import it again.
- **From Tokens Studio**, see [which of its names and forms are read](#names-and-forms-of-tokens-studio).
  Its older format, whose names have no `$`, is refused.

A file seldom uses [the names a theme has](#the-tokens-of-a-theme). Add a group that
points them at yours, as `color.primary` above points at `blue`.

## Read a token file at run time

`themeFromTokens` makes the same theme while your program runs, for a theme that a user
chooses or that you want to see change while you work on it:

<!-- nish:ok -->
```ts load.ts
import { readFileSync } from "nish:fs";
import { themeFromTokens } from "nish/ui/tokens";

export const main = (): i32 => {
  const file = readFileSync("brand.tokens.json");
  if (file.isErr()) {
    console.log("brand.tokens.json cannot be read");
    return 1;
  }
  const theme = themeFromTokens(file.value);
  if (theme.isErr()) {
    console.log(theme.error.message);
    return 1;
  }
  console.log(`primary is blue: ${theme.value.primary === 0x1d4ed8}`);
  console.log(`corners of ${theme.value.radiusMd}, text of ${theme.value.fontSizeMd}`);
  return 0;
};
```

```console
$ nish run load.ts
primary is blue: true
corners of 10, text of 16
```

What the file does not set is as `lightTheme()` has it, which is where the font size
above comes from. The file can come from anyone: a damaged one, or one made to do harm,
is an `Err` like
[any other `Result`](../../reference/language/result-and-error-handling.md).

## The tokens of a theme

A token's path is the names of its groups and its own name, joined by dots. These paths
set a field of the theme:

| Path | Type | The controls use it for |
| --- | --- | --- |
| `color.surface` | `color` | a box that is not checked, the knob of a toggle |
| `color.on-surface` | `color` | text |
| `color.primary` | `color` | a button, and a control that is on |
| `color.on-primary` | `color` | the label of a button, the tick |
| `color.border` | `color` | the edge of a checkbox, a toggle that is off, the rest of a slider |
| `color.focus` | `color` | the ring round the node that has the keys |
| `color.danger` | `color` | nothing yet |
| `radius.sm`, `radius.md`, `radius.lg` | `dimension` | a checkbox, a button, nothing yet |
| `space.0` to `space.8` | `dimension` | the padding of a button: 3 above and below, 5 at the sides |
| `font.size.sm`, `font.size.md`, `font.size.lg` | `dimension` | `md` is the size of text and labels |
| `font.family` | `fontFamily` | nothing yet |
| `font.weight.regular`, `.medium`, `.bold` | `fontWeight` | nothing yet |
| `font.line-height.tight`, `.normal` | `number` | nothing yet |
| `shadow.sm`, `shadow.md`, `shadow.lg` | `shadow` | nothing yet |
| `duration.fast`, `.normal`, `.slow` | `duration` | nothing yet |

`color.surface`, `color.primary`, `color.border` and `color.danger` each have a `-hover`
and a `-pressed` form. "Nothing yet" means that no control reads the field, so it is
there for nodes of your own. A token file has no font in it: load one with
[`ui.font`](ui-text.md).

- **Colours of the theme are opaque.** One with an `alpha` below 1 is an error for a field
  of the theme, and fine for a token of your own.
- **A `rem` is 16 pixels**, and a length of the theme is rounded to a whole pixel.
- **A colour is read in `srgb` and `hsl`.** In another colour space it needs a `hex`, and
  that is what is used.

### What is read of the format

Groups, a `$type` that a group gives its tokens, references (`"{blue}"`), JSON pointers
(`{ "$ref": "#/blue/$value" }`), `$root` and `$deprecated` are read. `$description` and
`$extensions` are skipped, and so is a token of a type that no theme uses, such as
`gradient` or `cubicBezier`.

A reference to a token that is not there, references that go round in a circle, a value
that does not fit its type, and `$extends` are errors.

### Names and forms of Tokens Studio

Tokens Studio has type names of its own. The ones below are read, by what its
documentation says they mean:

| In the file | Read as | Forms that are read |
| --- | --- | --- |
| `borderRadius`, `borderWidth`, `spacing`, `sizing`, `fontSizes`, `paragraphSpacing`, `paragraphIndent` | `dimension` | `"16px"`, `"1rem"`, `"16"`, `16` |
| `fontFamilies` | `fontFamily` | `"Inter"`, `["Inter", "Arial"]` |
| `fontWeights` | `fontWeight` | `"Semi Bold"`, `"600"`, `600` |
| `lineHeights` | `number` | `"150%"` |
| `opacity` | `number` | `"50%"`, `"0.5"`, `0.5` |
| `boxShadow` | `shadow` | one shadow, or a list of them |

A length with no unit is in pixels, and a `rem` is 16 pixels whatever base size is set in
the tool. A colour is `"#1d4ed8"` or `"#15d"`.

The forms of the standard and references are read in these types too. These forms are
errors, with what to write in their place:

- **A line height in pixels**, `"24px"` or `"24"`, and `"normal"`. A line height is a multiple
  of the font's size here: write a percentage. The `lineHeight` of a text style can also be
  a JSON number, `1.5`.
- **A colour of eight digits**, whose alpha is first in Tokens Studio and last in CSS, and
  `"rgba(…)"`. Write an object, as `{ "colorSpace": "srgb", "components": [0, 0, 0], "alpha": 0.25 }`.
- **Families in one text**, `"Inter, Arial"`. Write a list.
- **A sum** such as `"{space.1} * 2"`, several lengths such as `"8px 64px"`, a size in `em`,
  and `"AUTO"`, where a length belongs. Write one plain length. Where a family belongs, a sum
  is read as the name of a family.
- **A `number` in quotes**, `"4"`. Write `4`.

A text style needs all five of its parts: family, size, weight, letter spacing and line
height. A colour modifier is skipped without an error, because it is in `$extensions`: the
colour is the one before it was changed.

A file of several token sets puts each in a group with the set's name, and a reference such
as `"{blue}"` does not have that name in it, so it is an error.

## Tokens of your own

Every token of a type that is read is kept, whether or not a field of the theme has its path.
`themeToken` finds one, and answers `null` when there is none:

<!-- nish:ok -->
```ts accent.ts
import { readFileSync } from "nish:fs";
import { themeToken } from "nish/ui/theme";
import { themeFromTokens } from "nish/ui/tokens";

export const main = (): i32 => {
  const file = readFileSync("brand.tokens.json");
  if (file.isErr()) {
    return 1;
  }
  const theme = themeFromTokens(file.value);
  if (theme.isErr()) {
    return 1;
  }
  const accent = themeToken(theme.value, "color.accent");
  if (accent !== null) {
    console.log(accent.color === 0xf59e0b);
  }
  return 0;
};
```

```console
$ nish run accent.ts
true
```

The `type` of the token says which field holds its value: `color` and `alpha`, `number`,
`texts`, `shadows` or `typography`. A `typography` token sets no field of the theme, so
this is how you read one.
