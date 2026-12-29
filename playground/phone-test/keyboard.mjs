// Where the text goes while a phone's keyboard is open. The keyboard covers the
// page and does not make it shorter; `visualViewport` is the part still in sight.

/** A viewport this much shorter than the page, in CSS pixels, has a keyboard under it. A browser's own bars take less. */
const KEYBOARD_MIN = 120

/**
 * How far down the text is moved, and how tall it is made: null for the height
 * the stylesheet gives it. With `focused` false nothing is moved, whatever
 * `viewport` says: iOS 26 can leave its `offsetTop` wrong after the keyboard closes.
 *
 * @param focused - whether the hidden box has the focus
 * @param pageHeight - `window.innerHeight`
 * @param viewport - `window.visualViewport`, or null
 */
export const stageFor = (focused, pageHeight, viewport) => {
  if (!focused || viewport === null) {
    return { top: 0, height: null }
  }
  const height = viewport.height * viewport.scale
  if (pageHeight - height < KEYBOARD_MIN) {
    return { top: 0, height: null }
  }
  return { top: Math.max(0, viewport.offsetTop), height }
}
