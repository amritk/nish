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
`tests/playground/phone-test.mjs`, in `node tests/run.js playground`, and
`tests/playground/scroll-time.mjs` measures how long the frames of a scroll take.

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
- The browser scrolls the text, and no speed is worked out here any more: ours
  felt fake next to the phone's own. An element of the browser's that scrolls
  holds the canvas, which sticks to its top, and a spacer as tall as the text. The
  page tells the program where the browser has scrolled to, and tells the browser
  where the program has: for a key, a handle at an edge or a turned phone. A
  finger that goes up or down is the browser's, and every other one is ours.
  A flick past an end of the text leaves the page under it where it is.
- An open keyboard covers the end of the canvas and no longer changes its size.
  A canvas that takes a new size is empty until the next frame, and that was the
  flash when the box lost the focus and when it got it back.
- With so little in sight that a row and the room under it do not fit, the text
  stays where it is while a keyboard slides in. It moved up and down before.
- A box of the browser's own is under the checklist, for the same keyboard
  without this page's drawing. The text makes room while that box is used, and
  keeps clear of a tap on an answer right after.
- The report says how the longest held Backspace came, in the drawn text and in
  the browser's own box. Why Backspace did not speed up is not known yet: if both
  boxes show the same, it is the keyboard, and if not, it is this page. The
  longest wait is "not known" when no `keydown` came.
- The report says how evenly a scroll moved the text, each move timed from the
  one before. A text at rest for less than 150 ms counts as time too, and one at
  rest for longer does not. A frame counts as at most 50 ms of a rest, so a page
  that is stuck for one frame is in the times. The longest frame has a line of its
  own.
- Turning the phone keeps the line at the top. For one frame the page was wider
  and the canvas was not yet, and the text was laid out at a width between the two.
- The text is in another font, Cousine, because the licence of the first one is
  not one this repository takes. The letters are as wide as before. Heavy, dashed
  and rounded box lines, and most arrows, now show as an empty box.
