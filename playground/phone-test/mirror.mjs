// Turns what a phone's keyboard does into edits of a document we draw ourselves.
//
// A phone's keyboard types only into a box of the browser's own, so the page
// keeps a hidden `<textarea>` that holds the lines round the cursor. Typing,
// swiping, dictation, autocorrect and a paste all change that box in their own
// ways, and none of those ways is read here: whatever happened, the part of the
// box that differs from before is one edit. Nothing is decided from `keydown`,
// which Android sends with no key in it.
//
// `box` is the `<textarea>`. `doc` is the document, with places counted in UTF-8
// bytes, always between two characters:
//
//   bytes()                   the whole text, as a Uint8Array that may be a view
//   selection()               { anchor, head }
//   replace(from, to, bytes)  puts bytes over a range and the cursor after them;
//                             false, with nothing changed, when it refuses
//   select(anchor, head)      false, with nothing changed, when it refuses

/** The most bytes the box holds once the keyboard rests. */
export const BOX_CAP = 2048
/**
 * The most it is filled with. Under the cap, so that a word typed straight after
 * does not have the box written again under the keyboard.
 */
const BOX_FILL = 1792
/** With the cursor this near to where the box ends and the text does not, the box is filled again. */
const MARGIN = 256
/** How long the keyboard rests, in milliseconds, before the box is filled again. */
const REST_MS = 250

const LINE_FEED = 10
const encoder = new TextEncoder()
// Without `ignoreBOM` a U+FEFF at the front is dropped, and every place after it is wrong.
const decoder = new TextDecoder("utf-8", { ignoreBOM: true })

const bytesIn = (text) => encoder.encode(text).length

/** The place at or after `at`, or at or before it with a `step` of -1, that splits no character. */
const boundary = (bytes, at, step) => {
  let place = at
  while (place > 0 && place < bytes.length && (bytes[place] & 0xc0) === 0x80) {
    place += step
  }
  return place
}

const lineStart = (bytes, at) => (at <= 0 ? 0 : bytes.lastIndexOf(LINE_FEED, at - 1) + 1)

const lineEnd = (bytes, at) => {
  const end = bytes.indexOf(LINE_FEED, at)
  return end === -1 ? bytes.length : end
}

/**
 * The whole lines round `from` to `to` that fit in `cap` bytes, about as many
 * before as after.
 *
 * Where a line does not fit, whole lines can leave the range at the very edge
 * of the box with more text past it. A keyboard cannot delete what the box does
 * not hold, so lines are then cut, between two characters, to keep text on both
 * sides.
 */
export const windowAround = (bytes, from, to, cap) => {
  const first = lineStart(bytes, from)
  const last = lineEnd(bytes, to)
  let start = first
  let end = last
  let above = start > 0 && end - start <= cap
  let below = end < bytes.length && end - start <= cap
  while (above || below) {
    if (above) {
      const next = lineStart(bytes, start - 1)
      above = end - next <= cap
      start = above ? next : start
      above &&= start > 0
    }
    if (below) {
      const next = lineEnd(bytes, end + 1)
      below = next - start <= cap
      end = below ? next : end
      below &&= end < bytes.length
    }
  }
  const stuck = (start === from && start > 0) || (end === to && end < bytes.length)
  if (!stuck && end - start <= cap) {
    return { start, end }
  }
  const room = Math.max(0, cap - (to - from))
  const cut = Math.max(0, Math.min(from - (room >> 1), bytes.length - cap))
  return {
    start: Math.min(from, boundary(bytes, cut, 1)),
    end: Math.max(to, boundary(bytes, Math.min(bytes.length, cut + cap), -1)),
  }
}

/** Whether `at` is between the two halves of one character of `text`. */
const splitsPair = (text, at) => {
  const before = text.charCodeAt(at - 1)
  const after = text.charCodeAt(at)
  return before >= 0xd800 && before < 0xdc00 && after >= 0xdc00 && after < 0xe000
}

/** The one edit that makes `was` into `now`: `was` from `from` to `to` becomes `text`. */
export const editBetween = (was, now) => {
  const shorter = Math.min(was.length, now.length)
  let from = 0
  while (from < shorter && was[from] === now[from]) {
    from++
  }
  // Two emoji can share a half, and half a character is no place for an edit.
  if (splitsPair(was, from) || splitsPair(now, from)) {
    from--
  }
  let kept = 0
  while (kept < shorter - from && was[was.length - 1 - kept] === now[now.length - 1 - kept]) {
    kept++
  }
  if (splitsPair(was, was.length - kept) || splitsPair(now, now.length - kept)) {
    kept--
  }
  return { from, to: was.length - kept, text: now.slice(from, now.length - kept) }
}

/**
 * Keeps `box` and `doc` the same from now on; see the top of the file. `pointed`
 * is told each time this moves the box's cursor, which leaves no other trace.
 */
export const startMirror = (box, doc, pointed = () => {}) => {
  // The box as it was last seen, and where in the document it begins.
  let base = 0
  let text = ""
  let start = 0
  let end = 0
  let composing = false
  let resting = 0

  const placeOf = (offset) => base + bytesIn(text.slice(0, offset))
  const offsetOf = (bytes, place) => decoder.decode(bytes.subarray(base, place)).length

  /** The box's selection, as places in the document. */
  const seen = () => {
    const from = placeOf(start)
    const to = start === end ? from : placeOf(end)
    return box.selectionDirection === "backward" ? { anchor: to, head: from } : { anchor: from, head: to }
  }

  const point = (bytes, { anchor, head }) => {
    start = offsetOf(bytes, Math.min(anchor, head))
    end = anchor === head ? start : offsetOf(bytes, Math.max(anchor, head))
    const direction = head < anchor ? "backward" : "forward"
    // Setting what is set already would still end an iPhone's suggestions.
    if (box.selectionStart !== start || box.selectionEnd !== end || box.selectionDirection !== direction) {
      box.setSelectionRange(start, end, direction)
      pointed()
    }
  }

  /** Fills the box from the document. Never while composing: the keyboard would lose its word. */
  const refresh = () => {
    clearTimeout(resting)
    if (composing) {
      return
    }
    const bytes = doc.bytes()
    const chosen = doc.selection()
    const { anchor, head } = chosen
    const range = windowAround(bytes, Math.min(anchor, head), Math.max(anchor, head), BOX_FILL)
    base = range.start
    text = decoder.decode(bytes.subarray(range.start, range.end))
    if (box.value !== text) {
      box.value = text
    }
    point(bytes, chosen)
  }

  /**
   * Fills the box again: at once if the keyboard is at its end, and when the
   * keyboard rests if it is near it or the box has grown past its cap.
   */
  const refill = () => {
    clearTimeout(resting)
    const bytes = doc.bytes()
    const { anchor, head } = doc.selection()
    const stop = base + bytesIn(text)
    const before = base > 0 ? Math.min(anchor, head) - base : BOX_CAP
    const after = stop < bytes.length ? stop - Math.max(anchor, head) : BOX_CAP
    const over = stop - base > BOX_CAP
    if (before <= 0 || after <= 0) {
      refresh()
    } else if (before < MARGIN || after < MARGIN || over) {
      resting = setTimeout(refresh, REST_MS)
    }
  }

  /** Takes what the keyboard did to the box into the document. */
  const sync = () => {
    const now = box.value
    const typed = now !== text
    if (typed) {
      const edit = editBetween(text, now)
      if (!doc.replace(placeOf(edit.from), placeOf(edit.to), encoder.encode(edit.text))) {
        refresh()
        return
      }
      text = now
    }
    if (typed || box.selectionStart !== start || box.selectionEnd !== end) {
      start = box.selectionStart
      end = box.selectionEnd
      const { anchor, head } = seen()
      const had = doc.selection()
      if ((anchor !== had.anchor || head !== had.head) && !doc.select(anchor, head)) {
        refresh()
        return
      }
    }
    refill()
  }

  /** Takes a cursor that moved in the document, by a finger say, into the box. */
  const follow = () => {
    const { anchor, head } = doc.selection()
    const known = seen()
    if (anchor === known.anchor && head === known.head) {
      return
    }
    const inside = Math.min(anchor, head) >= base && Math.max(anchor, head) <= base + bytesIn(text)
    if (inside) {
      // Moving the box's cursor out of a word being composed ends the word.
      point(doc.bytes(), { anchor, head })
      refill()
      return
    }
    if (composing) {
      // Nothing else ends a word that the box must let go of. The word itself
      // is in the document already, and `blur` is heard before the next line.
      box.blur()
      box.focus({ preventScroll: true })
    }
    refresh()
  }

  /** Puts `added` in place of the selection, and says whether the document had room for it. */
  const insert = (added) => {
    const { anchor, head } = doc.selection()
    const from = Math.min(anchor, head)
    const bytes = encoder.encode(added.replace(/\r\n?/g, "\n"))
    if (!doc.replace(from, Math.max(anchor, head), bytes)) {
      return false
    }
    doc.select(from + bytes.length, from + bytes.length)
    refresh()
    return true
  }

  const compose = () => {
    composing = true
  }
  const composed = () => {
    composing = false
    // Browsers differ on whether an `input` follows, so nothing is written to
    // the box in this event: `sync` would at an edge.
    clearTimeout(resting)
    resting = setTimeout(() => {
      sync()
      refresh()
    }, REST_MS)
  }

  box.addEventListener("input", sync)
  box.addEventListener("compositionstart", compose)
  box.addEventListener("compositionend", composed)
  // A box that is left while composing is not always told that the word ended.
  box.addEventListener("blur", composed)
  // Setting the box ourselves also tells us so, later, by which time the
  // selection is the one we know.
  box.ownerDocument.addEventListener("selectionchange", sync)
  refresh()

  return { follow, insert, refresh }
}
