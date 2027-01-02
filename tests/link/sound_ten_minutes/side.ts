// What one side of the mix is judged by, a sample at a time: ten minutes are
// 29 million samples a side, too many to keep and look at afterwards.

/** The level under which a sample counts as silence. */
const SILENT: f64 = 0.0005

/** One side of the mix, left or right. What one side hides, the other shows. */
export class Side {
  /** The two samples heard last. */
  private last: f64 = 0.0
  private before: f64 = 0.0
  /** How many samples up to now were silent, without a break. */
  private quiet: f64 = 0.0
  /** The longest such run, in frames. */
  gap: f64 = 0.0
  /**
   * The largest second difference: how far a sample is from the line through
   * the two before it. A jump is a large one, and a loud low note is not.
   */
  click: f64 = 0.0
  /** How many samples were no number, or past full scale. */
  bad: f64 = 0.0

  /** Hear the next sample. */
  hear(x: f64): void {
    // Written so that what is not a number is bad as well.
    if (!(Math.abs(x) <= 1.0)) {
      this.bad += 1.0
    }
    this.quiet = Math.abs(x) < SILENT ? this.quiet + 1.0 : 0.0
    this.gap = Math.max(this.gap, this.quiet)
    this.click = Math.max(this.click, Math.abs(x - 2.0 * this.last + this.before))
    this.before = this.last
    this.last = x
  }
}
