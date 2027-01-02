# Fonts for the tests

| File | What it is |
| --- | --- |
| `roboto-subset.ttf` | Roboto Regular 2.137, cut to the 116 glyphs that printable ASCII, 11 accented Latin letters, two dashes, the right quote and the ellipsis need. Apache-2.0: see `LICENSE-roboto`. |
| `roboto-subset-base64.ts` | The bytes of `roboto-subset.ttf` as a base64 string, for a wasm32 test, which reads no file. Apache-2.0: see `LICENSE-roboto`. |

`tests/cases/font_made/make.ts` builds a small font table by table instead, so a test
can break one field of it.

`nish` ships no font. A program loads its own
([the text guide](../../docs/guide/using-nish/ui-text.md)).

## How the subset was made

The source is `Roboto-Regular` of the `roboto-fontface` npm package at 0.10.0.
Two steps of [fontTools](https://github.com/fonttools/fonttools) make the file:

1. `fontTools.subset` with the code points U+0020 to U+007E, Ä É Ö à ä ç è é ñ ö
   ü, U+2013, U+2014, U+2019 and U+2026. The options are `hinting=False`,
   `layout_features=["kern"]`, `notdef_outline=True`, name records 0 to 7, 13
   and 14, and the tables `GDEF`, `GSUB`, `LTSH`, `VDMX`, `hdmx`, `gasp` and
   `DSIG` dropped.
2. Name record 10, platform 1, set to the notice that `THIRD_PARTY_NOTICES.md`
   repeats. The Apache License asks a changed file to say that it was changed.
