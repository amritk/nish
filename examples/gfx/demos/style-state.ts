// The style chain's state (WP89 S14), moved out of harness.ts so that
// chain.ts, which reads it, links without the harness's flags, timing and
// printing: a wasm32 page draws the chain with only this module. harness.ts
// writes what `--style` and `--time` asked for here, its demoStyle and
// demoTime answer with styleStateDrawn and styleStateTime, and chain.ts's
// chainSetup calls styleStateDeclare: an exported name is one function in
// the whole program.
// smoke: skip has no main; examples/gfx/demos/styles.ts runs it

/** The style chains `--style` names, from 0: none, neon, ink, pixel, riso, crt. */
export const DEMO_STYLES: i32 = 6

// [STYLE_AT] the chain drawn, an index below DEMO_STYLES; [STYLE_DECLARED]
// 1 once styleStateDeclare ran; [STYLE_DEFAULT] the one it starts on
// when `--style` is absent; [STYLE_ASKED] the one `--style` named and
// [STYLE_TIME] the seconds `--time` fixed, each -1 for none.
const STYLE = new Float64Array(5)
const STYLE_AT: i32 = 0
const STYLE_DECLARED: i32 = 1
const STYLE_DEFAULT: i32 = 2
const STYLE_ASKED: i32 = 3
const STYLE_TIME: i32 = 4

/**
 * Records what the command line asked for: harness.ts's demoArgs calls it,
 * and a page that has no command line calls it itself.
 *
 * @param style the chain `--style` named, an index below DEMO_STYLES, or -1
 * @param time the seconds `--time` fixed, or -1 when the clock runs
 */
export const styleStateAsk = (style: f64, time: f64): void => {
  STYLE[STYLE_ASKED] = style
  STYLE[STYLE_TIME] = time
}

/**
 * Sets the chain a demo starts on when `--style` is absent.
 *
 * @param at an index below DEMO_STYLES
 */
export const styleStateDefault = (at: i32): void => {
  STYLE[STYLE_DEFAULT] = toF64(at)
}

/**
 * Whether the demo declared a style chain.
 *
 * @returns true once styleStateDeclare ran
 */
export const styleStateDeclared = (): boolean => STYLE[STYLE_DECLARED] !== 0.0

/**
 * Declares that the demo draws a style chain: it starts at the style
 * `--style` named, else at the default.
 */
export const styleStateDeclare = (): void => {
  STYLE[STYLE_DECLARED] = 1.0
  STYLE[STYLE_AT] = STYLE[STYLE_ASKED] >= 0.0 ? STYLE[STYLE_ASKED] : STYLE[STYLE_DEFAULT]
}

/**
 * The style chain to draw this frame.
 *
 * @returns an index from 0 to `DEMO_STYLES` - 1, 0 (none) until `styleStateDeclare`
 */
export const styleStateDrawn = (): i32 => {
  const at: i32 = toI32(STYLE[STYLE_AT])
  return STYLE[STYLE_DECLARED] !== 0.0 && at >= 0 && at < DEMO_STYLES ? at : 0
}

/** Steps to the next style chain, after crt back to none. It allocates nothing. */
export const styleStateNext = (): void => {
  const next: f64 = toF64(styleStateDrawn()) + 1.0
  STYLE[STYLE_AT] = next >= toF64(DEMO_STYLES) ? 0.0 : next
}

/**
 * The simulation time `--time` fixed, in seconds.
 *
 * @returns the time, or -1 when the clock runs
 */
export const styleStateTime = (): f64 => STYLE[STYLE_TIME]
