# The phone test

`https://playground.nishlang.com/phone-test/` shows 200 lines that the page draws
itself, with a cursor, a selection and touch of its own, and a checklist under
them. It answers one question before an editor is built this way: do typing,
selecting and scrolling feel right on a real iPhone and a real Android phone?
Nothing links to the page, and search engines are asked not to list it.

| File | What it is |
| --- | --- |
| `main.ts` | the program that draws the text and decides what a finger means |
| `grid.ts` | the text's bytes, where its rows begin, and the one function that edits it |
| `sample.ts` | the 200 lines |
| `mirror.mjs` | the hidden `<textarea>` that takes the phone keyboard's edits |
| `keyboard.mjs` | where the text goes while the keyboard is open |
| `report.mjs` | the checklist and the report |
| `timing.mjs` | the report's times: the longest held Backspace, and the frames of a scroll |
| `page.mjs`, `index.html`, `style.css` | the page that joins them |

`playground/build.mjs` builds it into `dist/phone-test/`. The font is
[`playground/fonts/mono-subset.ttf`](../fonts/README.md). The checks are
`tests/playground/phone-test.mjs`, in `node tests/run.js playground`.

The page prints the commit it was built from, and so does its report.

## Changes

A push to `main` deploys the site only when it touches `playground/` or the root
`package.json`. A fix for this page that is made in `std/` or `runtime/` adds a
line here, and that deploys it.

- The first version.
- A scroll moves the picture that is there and paints only what came in at the
  edge, and each frame moves the text by the time that frame took. Every letter
  was painted again on each frame, and the text moved by whole steps of 1/120 of
  a second: none on one frame, two on the next.
- A finger that lands on coasting text stops it, and now also scrolls it when it
  goes on to drag. That whole drag did nothing before, so of two quick flicks the
  second was lost.
- An open keyboard covers the end of the canvas and no longer changes its size.
  A canvas that takes a new size is empty until the next frame, and that was the
  flash when the box lost the focus and when it got it back.
- The report says how the longest held Backspace came, in the drawn text and in
  a box of the browser's own under the checklist, and how long the frames of a
  scroll took. Why Backspace did not speed up is not known yet: if both boxes
  show the same, it is the keyboard, and if not, it is this page.
