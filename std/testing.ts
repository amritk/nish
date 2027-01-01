/**
 * `std/testing` — a test runner for Nish programs, written in Nish.
 *
 *     import { Suite } from "nish/testing";
 *
 *     export const main = (): i32 => {
 *       const t = new Suite("arrays");
 *       const a: i32[] = [1, 2, 3];
 *       if (!t.eqI32("length", toI32(a.length), 3)) {
 *         return t.done();          // a[2] below would panic, not fail
 *       }
 *       t.eqI32("last", a[2], 3);
 *       return t.done();            // 0 when nothing failed, 1 otherwise
 *     };
 *
 * **It is the other half of `tests/run.js`.** The repository's own suite is
 * `tests/run.js`, a Node program: it compiles the corpus, assembles it, links
 * it and diffs the result against a golden, so it has to be able to spawn a
 * compiler and read a directory. This module answers the other half of the
 * question — a *program* that checks its own behaviour and reports it — and it
 * answers it in the language, with no Node anywhere.
 *
 * **Five rules shape the API**, and each of them removes a shape that a
 * JavaScript test framework would have reached for first:
 *
 *   1. **An arrow reads no `let` of the function around it**
 *      ([LANGUAGE.md](../docs/LANGUAGE.md#closures)): it takes a copy of each
 *      `const` and parameter it names. A `test("name", () => { ... })` can be
 *      written, but its body could not see the state a test builds up in a
 *      `let`, and a `return` in it would leave that body and not the run (see
 *      3). So a suite is an object the test program drives with straight-line
 *      calls, and the test names are arguments.
 *   2. **There is no `try` / `catch`**, so an assertion cannot throw and be
 *      collected. Each one records its outcome and returns it, and `done`
 *      turns the tally into the process exit code.
 *   3. **Every assertion answers a `boolean`** for the reason that follows from
 *      2: an out-of-range index and an empty `pop` *panic*, which ends the
 *      process, so "check the length, then read the element" has to be a real
 *      branch — `if (!suite.eqI32("len", a.length, 3)) { return suite.done(); }`
 *      is how a test stops before the read that would abort the whole run.
 *   4. **An assertion names its type.** The language would allow one generic
 *      `eq`; there is one per type by choice, so that the call says which type
 *      it compares. A single `eq` taking strings, with every caller
 *      interpolating, would report `expected "3", got "4"` for two numbers and
 *      lose the type in the message.
 *   5. **There are no optional parameters**, and no assertion declares a
 *      default, so every call passes every argument, the name included.
 *
 * **The output is deliberately the shape `tests/run.js` prints** —
 * `PASS  <name>`, `FAIL  <name>` with an indented detail line,
 * `SKIP  <name> (<reason>)`, and a summary that ends
 * `N passed, M failed, K skipped` — so a Nish test program reads like the rest
 * of the suite and a skip is counted rather than merely mentioned. A green run
 * that skipped half its checks should look different from one that proved
 * everything.
 *
 * **The widths are spelled explicitly** (`i32`, `i64`, `f64`) rather than as
 * `number`, so the module means the same thing under `--number-mode f64` as it
 * does by default, exactly as `examples/arrays.ts` does — and every length this
 * module reads from a builtin is converted with `toI32`, because `.length`
 * answers `number` and spelling one's own widths is therefore necessary and not
 * sufficient (`docs/wp26-stdlib.md` §4). Without the conversion the two
 * comparisons against a length below would lower to `fcmp` on an `f64` in that
 * mode and to `icmp` on an `i32` here, which is the same module compiling to
 * two different programs.
 */

/**
 * How much of a haystack a failure detail quotes.
 *
 * The haystack in every real use of `contains` is a captured stream or a module
 * of generated text, and a detail line forty thousand bytes long is not a
 * diagnostic — it is the output the reader was already searching by hand.
 */
const TESTING_EXCERPT: i32 = 200

/**
 * `text` when it is short enough to read, and its first `TESTING_EXCERPT` bytes
 * with the whole length named otherwise.
 *
 * The cut is at a byte, like every offset in this language, so a multi-byte
 * character at the boundary is split — which is acceptable here and would not be
 * anywhere else: this string is read by a person looking at a failure, not by a
 * program.
 *
 * The name is deliberately not `excerpt`. A `std/` module is compiled into the
 * program that imports it and the symbol namespace is flat, so a private helper
 * called `excerpt` would stop any program that declares its own `excerpt` from
 * compiling (`std/README.md`, "Name the private helpers as though they were
 * exported").
 */
const testingExcerpt = (text: string): string => {
  const length: i32 = toI32(text.length)
  if (length <= TESTING_EXCERPT) {
    return text
  }
  return `${text.substring(0, TESTING_EXCERPT)}... (${length} bytes)`
}

/**
 * The index of the first line at which `actual` and `expected` differ, the
 * shorter length when one is a prefix of the other, and `-1` when they are
 * equal.
 *
 * `std/text` exports `firstDifference`, which is this loop, and this module
 * deliberately does not import it: an import of a `std/` module is compiled into
 * the program, so reaching for it here would put `trim`, `contains` and
 * `replaceAll` into the namespace of every program that only wanted a `Suite`.
 * Ten lines is the cheaper half of that trade.
 */
const testingFirstDifferentLine = (actual: string[], expected: string[]): i32 => {
  const actualLength: i32 = toI32(actual.length)
  const expectedLength: i32 = toI32(expected.length)
  const shorter: i32 = actualLength < expectedLength ? actualLength : expectedLength
  let i: i32 = 0
  // Two bounds rather than `i < shorter`: they stop at the same index, and each
  // is what proves one of the two reads below in range, where the minimum of
  // the pair proves neither.
  while (i < actualLength && i < expectedLength) {
    if (actual[i] !== expected[i]) {
      return i
    }
    i += 1
  }
  return actualLength === expectedLength ? -1 : shorter
}

/** The largest `i32`, where a tally stops rather than wraps. */
const TESTING_I32_MAX: i32 = 2147483647

/** `n` plus one, or `n` when it is already the largest `i32`. */
const testingCount = (n: i32): i32 => (n < TESTING_I32_MAX ? n + 1 : n)

/**
 * One run of checks, and the tally it reports.
 *
 * A program may hold several — one per family of behaviour — and sum their exit
 * codes, because `done` answers a code rather than ending the process: a suite
 * that called `process.exit` itself would make the second suite unreachable.
 */
export class Suite {
  /** Names the summary line, so several suites in one program stay apart. */
  private name: string
  // These three have initializers because the constructor does not assign them,
  // and every field holds a value once it returns. `name` does not, and an
  // initializer there would only be a store the constructor overwrites. Each
  // stops at the largest `i32` (`testingCount`).
  private passed: i32 = 0
  private failed: i32 = 0
  private skipped: i32 = 0
  /**
   * The names of the checks that failed, recapped by `done`. The detail of
   * each was printed when it happened; this is the list a reader wants after
   * a hundred lines of output have scrolled the failures off the screen.
   */
  private failures: string[]

  /**
   * An empty suite: nothing passed, failed or skipped yet.
   *
   * @param name what the summary line `done` prints starts with, so several
   *   suites in one program stay apart.
   */
  constructor(name: string) {
    this.name = name
    this.failures = []
  }

  /**
   * Records a pass. Public because a program with a check of its own shape
   * still wants the tally.
   *
   * @param name the check's name, printed after `PASS`.
   * @returns `true`, so a check of its own shape can answer what this answers.
   */
  pass(name: string): boolean {
    this.passed = testingCount(this.passed)
    console.log(`PASS  ${name}`)
    return true
  }

  /**
   * Records a failure, with `detail` on its own indented line when there is
   * one. An empty `detail` prints no second line, which is what a check whose
   * name already says everything wants.
   *
   * @param name the check's name, printed after `FAIL` and recapped by `done`.
   * @param detail what went wrong, printed on the next line; empty for none.
   * @returns `false`, so a check of its own shape can answer what this answers.
   */
  fail(name: string, detail: string): boolean {
    this.failed = testingCount(this.failed)
    this.failures.push(name)
    console.log(`FAIL  ${name}`)
    if (toI32(detail.length) > 0) {
      console.log(`      ${detail}`)
    }
    return false
  }

  /**
   * Records a check that did not run, and why. It answers `void` rather than a
   * `boolean` because there is no outcome to branch on: the caller has already
   * decided to skip, the way `tests/run.js` decides when `llvm-as` is missing.
   *
   * @param name the check's name, printed after `SKIP`.
   * @param reason why it did not run, printed in parentheses after the name.
   */
  skip(name: string, reason: string): void {
    this.skipped = testingCount(this.skipped)
    console.log(`SKIP  ${name} (${reason})`)
  }

  /**
   * Passes when `condition` is true.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param condition what the check asserts.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  ok(name: string, condition: boolean): boolean {
    if (condition) {
      return this.pass(name)
    }
    return this.fail(name, "expected true, got false")
  }

  /**
   * Passes when `actual` equals `expected`; a failure prints both.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param actual the value the program computed.
   * @param expected the value it should be.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  eqBool(name: string, actual: boolean, expected: boolean): boolean {
    if (actual === expected) {
      return this.pass(name)
    }
    return this.fail(name, `expected ${expected}, got ${actual}`)
  }

  /**
   * Passes when `actual` equals `expected`; a failure prints both.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param actual the value the program computed.
   * @param expected the value it should be.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  eqI32(name: string, actual: i32, expected: i32): boolean {
    if (actual === expected) {
      return this.pass(name)
    }
    return this.fail(name, `expected ${expected}, got ${actual}`)
  }

  /**
   * Passes when `actual` equals `expected`; a failure prints both.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param actual the value the program computed.
   * @param expected the value it should be.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  eqI64(name: string, actual: i64, expected: i64): boolean {
    if (actual === expected) {
      return this.pass(name)
    }
    return this.fail(name, `expected ${expected}, got ${actual}`)
  }

  /**
   * Exact `f64` equality, which is `fcmp oeq`: `NaN` is equal to nothing, so a
   * check of a computation that can produce one fails rather than passing by
   * accident. Use `nearF64` for anything that went through arithmetic.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param actual the value the program computed.
   * @param expected the value it should be.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  eqF64(name: string, actual: f64, expected: f64): boolean {
    if (actual === expected) {
      return this.pass(name)
    }
    return this.fail(name, `expected ${expected}, got ${actual}`)
  }

  /**
   * `f64` equality within `tolerance`, the absolute difference. The tolerance
   * is a parameter rather than a constant here because the right epsilon
   * belongs to the computation, not to the harness.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param actual the value the program computed.
   * @param expected the value it should be.
   * @param tolerance the largest difference that still passes, inclusive. A
   *   `NaN` on either side fails whatever it is, and so do two equal
   *   infinities, since their difference is `NaN`.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  nearF64(name: string, actual: f64, expected: f64, tolerance: f64): boolean {
    let delta: f64 = actual - expected
    if (delta < 0) {
      delta = -delta
    }
    if (delta <= tolerance) {
      return this.pass(name)
    }
    return this.fail(name, `expected ${expected} +/- ${tolerance}, got ${actual}`)
  }

  /**
   * String equality by content (`nish_str_eq`), which is what `===` on two
   * strings already means. The values are quoted in the message so that a
   * trailing space or an empty string is visible in the diff.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param actual the value the program computed.
   * @param expected the value it should be.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  eqStr(name: string, actual: string, expected: string): boolean {
    if (actual === expected) {
      return this.pass(name)
    }
    return this.fail(name, `expected "${expected}", got "${actual}"`)
  }

  /**
   * Whether `needle` occurs anywhere in `haystack`, which is the assertion a
   * check over captured output makes: the message a compiler prints is pinned by
   * the sentence it has to contain and not by the whole stream, because the rest
   * of that stream is a version line and a file path that change for reasons the
   * check is not about.
   *
   * The detail quotes the needle in full and the haystack only to
   * `TESTING_EXCERPT` bytes: the needle is what a reader compares, and the
   * haystack is what they have already got.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param haystack the text searched, such as captured output.
   * @param needle the text it must contain; an empty one is found in anything.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  contains(name: string, haystack: string, needle: string): boolean {
    if (toI32(haystack.indexOf(needle)) >= 0) {
      return this.pass(name)
    }
    return this.fail(name, `expected to contain "${needle}", got "${testingExcerpt(haystack)}"`)
  }

  /**
   * Whether every one of `needles` occurs in `haystack` — one check for an
   * expectation file that holds a fragment per line, which is the shape
   * `tests/cases/<name>.err` and `tests/link/<name>/expected.ir` both have.
   *
   * An empty needle is ignored, so the blank lines of such a file cost the caller
   * no filtering, and a list with nothing in it passes: an expectation that says
   * nothing is met by anything. The detail names the first fragment that is
   * missing and how many are, because a detail that quoted all of them would bury
   * the one a reader fixes first.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param haystack the text searched, such as captured output.
   * @param needles the fragments it must contain, in any order and each
   *   anywhere; empty ones are skipped.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  containsAll(name: string, haystack: string, needles: string[]): boolean {
    let looked: i32 = 0
    let missing: i32 = 0
    let first = ""
    for (const needle of needles) {
      if (toI32(needle.length) === 0) {
        continue
      }
      looked = testingCount(looked)
      if (toI32(haystack.indexOf(needle)) < 0) {
        missing = testingCount(missing)
        if (toI32(first.length) === 0) {
          first = needle
        }
      }
    }
    if (missing === 0) {
      return this.pass(name)
    }
    if (missing === 1) {
      return this.fail(name, `missing "${first}"`)
    }
    // `looked` and not `needles.length`, because the blank lines this ignored are
    // not fragments anybody expected to find.
    return this.fail(name, `missing ${missing} of ${looked}, first "${first}"`)
  }

  /**
   * Line-by-line equality of two texts already split into lines, reporting the
   * first line that differs.
   *
   * It is `eqStr`'s answer for the case `eqStr` reports badly: a golden of four
   * hundred lines against an emitted four hundred and one prints two walls of
   * text under `expected ... got ...`, and the reader's next move is to diff them
   * by hand. `<end of input>` is the side that ran out, which is what a missing
   * or an extra line at the end looks like from here, and the line number is the
   * one an editor takes.
   *
   * @param name the check's name, printed after `PASS` or `FAIL`.
   * @param actual the lines the program produced.
   * @param expected the lines it should have produced.
   * @returns whether the check passed, so the caller can stop before a read
   *   that depends on it.
   */
  eqLines(name: string, actual: string[], expected: string[]): boolean {
    const at: i32 = testingFirstDifferentLine(actual, expected)
    if (at < 0) {
      return this.pass(name)
    }
    const wanted = at < toI32(expected.length) ? `"${expected[at]}"` : "<end of input>"
    const saw = at < toI32(actual.length) ? `"${actual[at]}"` : "<end of input>"
    return this.fail(name, `line ${toF64(at) + 1}: expected ${wanted}, got ${saw}`)
  }

  /**
   * Prints the recap and the summary, and answers the exit code: 0 when
   * nothing failed, 1 otherwise. A skip is not a failure, so it does not move
   * the code — it moves the count on the summary line, which is the whole
   * reason the count is printed.
   *
   * @returns 0 when no check failed and 1 otherwise, for `main` to return.
   */
  done(): i32 {
    if (toI32(this.failures.length) > 0) {
      console.log(`failed: ${this.failures.join(", ")}`)
    }
    console.log(`${this.name}: ${this.passed} passed, ${this.failed} failed, ${this.skipped} skipped`)
    if (this.failed > 0) {
      return 1
    }
    return 0
  }
}
