# Security record: `nish/gfx/picture` — picture files loaded into images

The record of `nish/gfx/picture` (WP113 S8, #4130): the call that puts a picture
file into a layer of an image, and the page file that fetches and decodes it. It
says what a server and a file can do to a program that loads one, where each limit
is, and the check that fails without it. It was written with the code, in the pull
request that added the module, and cites functions rather than lines.

**Result.** Nothing is fixed here, because the limits below were written with the
code. Two things are open, one Low and one Medium, both on a page: a server that stops
sending holds one of the four places until the game stops (PIC-1), and a small
file can make the browser's decoder take the memory of a large picture (PIC-2).
What no check reaches is under [Untested](#untested).

## Scope

| File | Functions |
| --- | --- |
| `std/gfx/picture.ts` | `gfxLoadPicture`, `gfxPictureState`, `gfxPictureError`; `newPicture`, `layerTakesPicture`, `freePicture`, `loadedPicture`, `failPicture`, `sizeReason`, `textOf`, `loadField`, `setField` |
| `std/gfx/picture.wasm32.ts` | the same three exports and the helpers it shares with the file above, and the words for each reason the page gives as a number |
| `runtime/page-gfx-picture.mjs` | `resolve`, `fetched`, `loaded`, and `createGfxPictures` with its `take`, `step`, `destroy`, `pathOf`, `start`, `upload` and `fail` |

Out of scope: the PNG decoder of the desktop, which is `nish/png`'s
([png.md](png.md)); the image a picture goes into, and the test of its format,
layer and size in `runtime/page-gfx-image.mjs` ([gfx.md](gfx.md)); the browser's
own fetch, TLS, CORS, `connect-src` and picture decoders; `readBytesSync`
([runtime.md](runtime.md)); and the server.

## Threat model

The attacker is one of:

- **whoever answers the request**: the server, one it redirects to, or anyone on the
  path of an `http:` request. They choose the status, the headers, the bytes and
  how fast they come;
- **whoever wrote the file**, on a page and on the desktop;
- **whoever wrote part of the address**, in a program that builds one from a
  level's name or a player's text.

The program is trusted, and so is the page around it. On the desktop the path is
the program's own: it opens whatever file it names, as `readBytesSync` does.

A win is any of:

- a write outside the texture or outside the module's own storage;
- the page's cookies sent to another origin, or a password in an address used;
- a scheme other than `http:` and `https:` read as a picture;
- memory or connections taken without a limit;
- a game that stops drawing, or a load that ends after its game did and still
  touches the device.

What a picture shows is not a win. A server can always send another picture of the
right size, and a program cannot tell.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| PIC-1 | Low | `fetched` (`runtime/page-gfx-picture.mjs`) | A load has no time limit. A server that sends its headers and then nothing holds one of the four places until the game stops, and four such loads keep every later one waiting. The game draws on, and the layer holds what it held. | **Open.** A program that loads from a server it does not trust can count its own frames and go on without the picture, but it cannot give the place back. |
| PIC-2 | Medium | `loaded` (`runtime/page-gfx-picture.mjs`) | The page learns a picture's size from the browser, after the decode, so a small file that claims a large picture can cost the browser that picture's memory before `fits` refuses it. A complete PNG of 16,384 by 16,384 pixels, all 0, is 1,043,718 bytes. Chromium decodes it with the options the module passes, and its memory went from 376 MiB to 1,411 MiB in one run. At most four are decoded or held at once, so four such files can ask for about 4 GiB. A PNG with fewer pixels than its header says is refused ("gfx picture: in the browser: a PNG with fewer pixels than its header says is not a picture"), which bounds nothing: the pixels cost the sender little. | **Open.** Reading the size first needs a reader for every kind of file a browser decodes. The desktop reads it first, from the PNG's header. |

## Limits

On a page. Each check is named without its `gfx picture: page-gfx-picture.mjs: `,
and is in `tests/gfx/checks/picture.js` and the files it runs.

| Limit | Value | What it bounds | Check that fails without it |
| --- | --- | --- | --- |
| the scheme | `http:` and `https:` | what an address can make the page read | "data: is refused and nothing is asked for", and the same for `blob:`, `file:` and `javascript:` |
| an address with a name or password | refused; those of the page's own address are left out | a password in a request | "an address with a user name is refused", "an address with a password is refused", "the page's own name and password are left out" |
| the credentials mode | `same-origin` | cookies sent to another origin | "a picture's own origin is the only one sent cookies"; in Chromium, "another server is sent no cookie" |
| a path's bytes | UTF-8 | an address other than the one the program wrote | "a path that is not UTF-8 is refused" |
| `PICTURE_MAX_BYTES` | 32 MiB, counted as they arrive, after the browser has unpacked them | the memory of one file | "a file of exactly 32 MiB is decoded", "a byte more fails as too large", "a body that goes on fails as too large", "a body past the limit is given up", "the bytes are counted unpacked, whatever Content-Length says" |
| a status other than 200 to 299 | the load fails and the body is given up | a page of an error read as a picture | "a 404 fails with its status, picture or not", "the body of a refusal is given up" |
| `PICTURE_MAX_LOADS` | 4 fetched, decoded or held decoded at once | connections and memory | "four loads run and a fifth waits", "a decoded picture keeps its place until step" |
| the picture's size | the image's own | what is copied into the texture | "a picture of another size fails and is not uploaded" |
| the game's end | every load is aborted, and what ends later is dropped | work for a game that is gone | "a stop aborts every load that runs", "a picture decoded after the stop is closed", "a load that ends after the stop wakes nothing", "a stopped page asks for nothing more", "a stopped page uploads nothing" |

On the desktop. Each check is named without its `gfx picture: natively: `.

| Limit | Value | What it bounds | Check that fails without it |
| --- | --- | --- | --- |
| the picture's size | the image's own, compared before the decode | the memory a header can claim | "a wider picture fails, and the reason has both sizes", "a taller picture fails, and the reason has both sizes", "a header that claims 16384 by 16384 fails on its size" |
| `GFX_MAX_PICTURES` | 64 loads in one run, the failed ones counted | the table of loads | "64 loads are taken and the 65th is not" |
| `GFX_PICTURE_PATHS` | 16 KiB for every path together | the room for paths | "all the paths together take 16 KiB and not a byte more" |
| the image and the layer | an image there is, in RGBA, and a layer it has | what a picture is written into | "an R8 image takes no picture", "a layer the image has not takes no picture", "an image that is not there takes no picture" |

The last three are in the page's half of the module too, in the same words: "gfx
picture: X is the same in both files" compares each function and constant they
are made of, so a guard edited or lost in one file alone fails there.

A page holds, for each of the four, at most 32 MiB of file twice (the pieces, and
the `Blob` made of them) and the decoded picture. A decoded picture is closed when
it has been uploaded, refused or dropped, and is not left for the collector: "a
picture is closed after its upload, once", "a picture of another size is closed",
"a refused upload is closed" and "a picture that waits for step at the stop is
closed".

The desktop has no limit on the file: `gfxLoadPicture` reads all of it before it
looks at the header, and the program draws nothing until the call returns.

## Properties verified

- **A picture changes the texture between frames and at no other time.** `step`,
  which the page runs at the top of a frame, is where `upload` and `fail` are
  called for a file that was asked for. Pinned by: "a decoded picture changes
  nothing until step" and "a picture is uploaded once".
- **The frame loop runs while a server holds a file back.** Pinned by: "gfx
  picture: in the browser: the game draws 12 frames with half of its picture sent",
  with a server that sends the rest after them, and "the picture is ready once the
  rest is".
- **Another origin is read when it says the page may, and not otherwise.** This is
  the browser's CORS check, which also covers a redirect. Pinned in Chromium by:
  "another server that lets the page read it is", "another server that does not let
  the page read it is not", "a redirect to a server that lets the page read it is
  followed", "a redirect to one that does not is not" and "a redirect to a data:
  address is not".
- **A file that is no picture is a failed load.** Pinned by: "a file the decoder
  refuses fails the load", and in Chromium by "a page of HTML called a picture is
  not one", "an SVG is not a picture" and "a PNG cut in its header is not a
  picture". Which files are pictures is the browser's decision: another browser may
  take a kind that Chromium refuses.
- **On the desktop a file that is not there, is a directory, is empty, is not a PNG
  or is cut short is a failed load with a reason, and the program goes on.** Pinned
  by: "a missing file fails with the error's number", "a directory fails with the
  error's number", "an empty file fails", "an HTML file fails", "a file cut in its
  pixels fails" and "a header that claims more rows than the file has fails".
- **An id the program made up reads as a failed load.** Pinned by: "the id -1 is a
  failed load", "an id no load has is a failed load" and "an id past the table is a
  failed load".
- **Both targets draw the same colours from one PNG**, one with a `gAMA` chunk and a
  half-transparent pixel: the page asks for no colour conversion and no
  multiplied alpha. Pinned by `tests/gfx/grids/picture.txt`, drawn by both, and by
  "the browser is told to leave colours and alpha as the file has them".

Two things a program should know, decided and not defects:

- Capabilities do not govern what a page opens, as HF-1 in
  [host-fetch.md](host-fetch.md#findings) has it: a program built with `--deny net`
  can still load a picture from a server. The page's `connect-src` governs it.
- Two loads into one layer can end in either order on a page, and the later one to
  end is what the layer holds. A server that answers slowly chooses.

## Untested

- Chromium is the one browser the checks run. Safari and Firefox have their own
  decoders and their own limits on a picture's size.
- No check measures the memory of a decode that a small file asks for. PIC-2's figures
  are one run by hand.
- A picture with an orientation tag. Chromium turns a PNG by its `eXIf` tag before
  the page sees its size, whatever `createImageBitmap` is asked for, and
  `nish/png` ignores the tag. So one file can fit on one target and be refused on
  the other. No check holds that.

## Tests

`node tests/run.js gfx` runs `tests/gfx/checks/picture.js`: `picture-page.mjs` runs
the page file against a fake browser with each guard taken out in turn,
`picture-browser.mjs` runs Chromium against two servers it starts, and
`picture-native.ts` and `picture-refuse.ts` run the desktop's half, with its guards
taken out in turn. `node tests/run.js gfx_picture` runs `tests/link/gfx_picture/`,
which needs no device.
