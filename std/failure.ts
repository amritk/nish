/**
 * `std/failure` — the `Error` base and the `Failure` error class (WP67).
 *
 *     enum UserCode { NotFound = "USER_NOT_FOUND" }
 *
 *     const find = (id: string): Result<string, Failure<UserCode>> => {
 *       if (id.length === 0) {
 *         return Err(Failure.public(UserCode.NotFound, "User does not exist"));
 *       }
 *       return Ok(id);
 *     };
 *
 * **A program does not import this module.** Naming `Error`, `Failure`,
 * `FailureCode`, `FailureField` or `PublicFailure`, or calling
 * `new Error(...)`, `Failure.internal(...)`, `Failure.public(...)`,
 * `Failure.from(...)`, `e.wrap(...)`, `e.wrapPublic(...)`, `r.context(...)`,
 * `e.withContext(...)`, `e.withTime()`, `e.hasCode(...)`, `findCause(e)`,
 * `errorChain(e)`, `errorText(e)`, `e.toLogJson()`, `e.toPublic()` or
 * `e.toPublicJson()`, is what loads it (the
 * checker's `importFailure`). The checker routes each of those calls to a
 * template here and passes the call site as the last argument, so a
 * `Failure`'s `location` is a constant string and costs a pointer. A module
 * that names none of them loads nothing.
 *
 * **The `Error` prefix.** `Error` is an interface whose three fields, `name`,
 * `message` and `cause`, are the first fields of every class that implements
 * it, so a `Failure` or a library's own error class widens to `Error` with no
 * copy and a walk of the chain reads only the prefix. Under `--emit-ts`
 * `Error` is the platform's and `new Error` is the native constructor; the
 * rest of this module is emitted as `nish/failure` and runs as written.
 *
 * Its public surface is documented where a program sees it, in
 * `runtime/nish.d.ts`, so the reference has no page for this module.
 *
 * @module
 * @internal
 */

/**
 * The prefix every error class starts with. Each field is `readonly` through
 * this view: an implementer may keep its own `message` writable, and writing
 * through an `Error` cannot change a `Failure`'s.
 */
export interface Error {
  readonly name: string
  readonly message: string
  readonly cause: Error | null
}

/** The code a bare `Failure` carries: `Failure` is `Failure<FailureCode>`. */
export enum FailureCode {
  Internal = "INTERNAL",
}

/** One key and value a `Failure` carries beside its message. */
export class FailureField {
  readonly key: string
  readonly value: string

  constructor(key: string, value: string) {
    this.key = key
    this.value = value
  }
}

/**
 * An error with a code from `C`, a string enum or `string`, a message, the
 * error it wraps and the call site that built it. Every field is `readonly`:
 * a change is a new head.
 *
 * `code`, the one field whose size depends on `C`, comes last, so every other
 * field sits at the same offset in every `Failure<C>`: a walk that holds a
 * link as an `Error` reads a `Failure`'s code as text (`e.hasCode`), asks
 * which `C` it was built with (`findCause`) and renders its visibility,
 * location, context and time (`e.toLogJson()`) without knowing `C`. The two
 * flags sit just before it, so an `i32` code fills the slot they leave and a
 * `Failure` of an enum is 72 bytes.
 */
export class Failure<C> implements Error {
  readonly name: string = "Failure"
  readonly message: string
  readonly cause: Error | null
  readonly codeText: string
  readonly codeType: string
  readonly location: string
  readonly context: readonly FailureField[]
  readonly time: f64
  readonly public: boolean
  readonly timed: boolean
  readonly code: C

  constructor(
    code: C,
    message: string,
    cause: Error | null,
    shown: boolean,
    location: string,
    context: readonly FailureField[],
    timed: boolean,
    time: f64
  ) {
    this.message = message
    this.cause = cause
    this.codeText = failureCodeText(code)
    this.codeType = failureCodeType(code)
    this.location = location
    this.context = context
    this.time = time
    this.public = shown
    this.timed = timed
    this.code = code
  }
}

/**
 * The text of a code: the member's string for an enum `C`, the code itself
 * for `string`. The compiler lowers each instantiation (`src/features/failure/seams.ts`);
 * this body is what `--emit-ts` replaces with `String(code)`.
 *
 * @param _code - the code
 * @returns its text
 */
const failureCodeText = <C>(_code: C): string => ""

/**
 * The name of a code's type, one constant per `C` whose address the compiler
 * compares (`src/features/failure/seams.ts`), so `findCause` can tell a `Failure<A>`
 * from a `Failure<B>` holding the same text.
 *
 * @param _code - the code, which only picks `C`
 * @returns the constant that names `C`
 */
const failureCodeType = <C>(_code: C): string => ""

/**
 * `link` as a `Failure`, when its class tag is `Failure`'s, else `null`. Every
 * field but `code`, which comes last, may be read through the answer.
 *
 * @param _link - a link of a cause chain
 * @returns the link as a `Failure<string>`, or `null`
 */
const failureLink = (_link: Error): Failure<string> | null => null

/**
 * What a client is shown of a failure (`e.toPublic()`): the code and message
 * of a head made public, or `INTERNAL` and a fixed message. It never holds
 * context, a location or a cause.
 */
export class PublicFailure {
  readonly code: string
  readonly message: string

  constructor(code: string, message: string) {
    this.code = code
    this.message = message
  }
}

/**
 * `link` as a `C`, when its class tag is `C`'s, and, for a `Failure<X>`,
 * when its `codeType` is `X`'s; else `null`.
 *
 * @param _link - a link of a cause chain
 * @param witness - always `null`; its type picks `C`
 * @returns the link as a `C`, or `null`
 */
const failureCast = <C>(_link: Error, witness: C | null): C | null => witness

/** The most links a walk of a cause chain reads (docs/wp67-error-causes.md D4). */
const CHAIN_LIMIT: number = 64

/**
 * Whether `link` is already in `seen`, by identity: a chain whose
 * implementer keeps a writable `cause` can loop.
 *
 * @param seen - the links already read
 * @param link - the next link
 * @returns whether the walk has been here before
 */
const visited = (seen: readonly Error[], link: Error): boolean => {
  for (const at of seen) {
    if (at === link) {
      return true
    }
  }
  return false
}

/** What `new Error(message)` builds: an `Error` named `"Error"`. */
class PlainError implements Error {
  readonly name: string = "Error"
  readonly message: string
  readonly cause: Error | null

  constructor(message: string, cause: Error | null) {
    this.message = message
    this.cause = cause
  }
}

/**
 * `new Error(message)` and `new Error(message, { cause })`.
 *
 * @param message - the error's message
 * @param cause - the error it wraps, or `null`
 * @returns a new `Error` named `"Error"`
 */
export const newError = (message: string, cause: Error | null): Error => new PlainError(message, cause)

/**
 * The `Error` link a string or enum error becomes when it is a cause: a
 * `new Error` whose message is its text, `String(cause)`.
 *
 * @param text - the string error, or an enum error's text
 * @returns a new `Error` named `"Error"` with that text as its message
 */
const textError = (text: string): Error => new PlainError(text, null)

/**
 * `new Error(message, { cause })` with a string cause, which becomes a
 * `new Error` link with its text as the message. The checker hands the cause
 * as it is written, so a generic body's call has one shape at every `E`.
 *
 * @param message - the error's message
 * @param cause - the string error it wraps
 * @returns a new `Error` named `"Error"` whose cause is a link with the cause's text
 */
export const newErrorText = <E>(message: string, cause: E): Error =>
  new PlainError(message, textError(`${cause}`))

/**
 * `newErrorText` for an enum cause, whose link's message is the member's
 * text.
 *
 * @param message - the error's message
 * @param cause - the enum error it wraps
 * @returns a new `Error` named `"Error"` whose cause is a link with the member's text
 */
export const newErrorEnum = <E>(message: string, cause: E): Error =>
  new PlainError(message, textError(String(cause)))

/**
 * `Failure.internal(code, message)` and `Failure.public(code, message)`.
 *
 * @param code - the failure's code
 * @param message - the failure's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns a new `Failure` with no cause
 */
export const failureNew = <C>(code: C, message: string, shown: boolean, location: string): Failure<C> =>
  new Failure<C>(code, message, null, shown, location, [], false, 0)

/**
 * `Failure.from(e, code, message)`, `e.wrap(code, message)`,
 * `e.wrapPublic(code, message)` and the `Err` arm of `r.context(...)`, once
 * the cause is an `Error`.
 *
 * @param cause - the error the new head wraps
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns a new `Failure` whose cause is `cause`
 */
export const failureWrap = <C>(
  cause: Error,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Failure<C> => new Failure<C>(code, message, cause, shown, location, [], false, 0)

/**
 * `failureWrap` for a string cause, which becomes a `new Error` link with its
 * text as the message.
 *
 * @param cause - the string error the new head wraps
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns a new `Failure` whose cause is a `new Error` with the cause's text
 */
export const failureWrapText = <E, C>(
  cause: E,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Failure<C> => new Failure<C>(code, message, textError(`${cause}`), shown, location, [], false, 0)

/**
 * `failureWrap` for an enum cause, whose link's message is the member's text.
 *
 * @param cause - the enum error the new head wraps
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns a new `Failure` whose cause is a `new Error` with the member's text
 */
export const failureWrapEnum = <E, C>(
  cause: E,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Failure<C> => new Failure<C>(code, message, textError(String(cause)), shown, location, [], false, 0)

/**
 * `r.context(code, message)` on a `Result` whose error is an `Error`: the
 * same value on `Ok`, and on `Err` a new head whose cause is the error.
 *
 * @param r - the result
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns `r`'s value, or a `Failure` wrapping its error
 */
export const resultContext = <T, E, C>(
  r: Result<T, E>,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Result<T, Failure<C>> => {
  if (r.ok) {
    // @ts-expect-error On its Ok arm `r` is the answer: Nish hands it through unbuilt, so an Ok allocates nothing (#2702).
    return r
  }
  // @ts-expect-error The checker routes here only an `E` that is `Error` or implements it; Nish checks each instantiation.
  return Err(new Failure<C>(code, message, r.error, shown, location, [], false, 0))
}

/**
 * `resultContext` on a `Result` whose error is a `string`, which becomes a
 * `new Error` link with its text as the message.
 *
 * @param r - the result
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns `r`'s value, or a `Failure` wrapping its error's text
 */
export const resultContextText = <T, C>(
  r: Result<T, string>,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Result<T, Failure<C>> => {
  if (r.ok) {
    // @ts-expect-error On its Ok arm `r` is the answer: Nish hands it through unbuilt, so an Ok allocates nothing (#2702).
    return r
  }
  return Err(new Failure<C>(code, message, textError(r.error), shown, location, [], false, 0))
}

/**
 * `resultContext` on a `Result` whose error is an enum, which becomes a
 * `new Error` link with the member's text as the message.
 *
 * @param r - the result
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns `r`'s value, or a `Failure` wrapping its error's text
 */
export const resultContextEnum = <T, E, C>(
  r: Result<T, E>,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Result<T, Failure<C>> => {
  if (r.ok) {
    // @ts-expect-error On its Ok arm `r` is the answer: Nish builds the one boxed Ok its new error type needs, since a packed `r` cannot be retyped (#2702).
    return r
  }
  return Err(new Failure<C>(code, message, textError(String(r.error)), shown, location, [], false, 0))
}

/**
 * `resultContext` on a `Result<void, E>`, which has no value to hand through.
 *
 * @param r - the result
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns `Ok()`, or a `Failure` wrapping its error
 */
export const resultContextVoid = <E, C>(
  r: Result<void, E>,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Result<void, Failure<C>> => {
  if (r.ok) {
    // @ts-expect-error On its Ok arm `r` is the answer: Nish hands it through unbuilt, so an Ok allocates nothing (#2702).
    return r
  }
  // @ts-expect-error The checker routes here only an `E` that is `Error` or implements it; Nish checks each instantiation.
  return Err(new Failure<C>(code, message, r.error, shown, location, [], false, 0))
}

/**
 * `resultContextText` on a `Result<void, string>`.
 *
 * @param r - the result
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns `Ok()`, or a `Failure` wrapping its error's text
 */
export const resultContextTextVoid = <C>(
  r: Result<void, string>,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Result<void, Failure<C>> => {
  if (r.ok) {
    // @ts-expect-error On its Ok arm `r` is the answer: Nish hands it through unbuilt, so an Ok allocates nothing (#2702).
    return r
  }
  return Err(new Failure<C>(code, message, textError(r.error), shown, location, [], false, 0))
}

/**
 * `resultContextEnum` on a `Result<void, E>` whose error is an enum.
 *
 * @param r - the result
 * @param code - the new head's code
 * @param message - the new head's message
 * @param shown - whether the message may be shown to a caller outside the program
 * @param location - the call site, `file:line:col`
 * @returns `Ok()`, or a `Failure` wrapping its error's text
 */
export const resultContextEnumVoid = <E, C>(
  r: Result<void, E>,
  code: C,
  message: string,
  shown: boolean,
  location: string
): Result<void, Failure<C>> => {
  if (r.ok) {
    // @ts-expect-error On its Ok arm `r` is the answer: Nish builds the one boxed Ok its new error type needs, since a packed `r` cannot be retyped (#2702).
    return r
  }
  return Err(new Failure<C>(code, message, textError(String(r.error)), shown, location, [], false, 0))
}

/**
 * `e.withContext(key, value)`: a copy of `e` whose context is `e`'s with the
 * pair appended. A key already there is kept beside the new pair, and
 * `location` stays where `e` was built.
 *
 * @param e - the failure
 * @param key - the field's key
 * @param value - the field's value
 * @returns a new `Failure` with the same code, message and cause
 */
export const failureWithContext = <C>(e: Failure<C>, key: string, value: string): Failure<C> => {
  const context: FailureField[] = []
  for (const field of e.context) {
    context.push(field)
  }
  context.push(new FailureField(key, value))
  return new Failure<C>(e.code, e.message, e.cause, e.public, e.location, context, e.timed, e.time)
}

/**
 * `e.withTime()`: a copy of `e` stamped with the wall clock, `Date.now()`.
 *
 * @param e - the failure
 * @returns a new `Failure` whose `timed` is `true`
 */
export const failureWithTime = <C>(e: Failure<C>): Failure<C> =>
  new Failure<C>(e.code, e.message, e.cause, e.public, e.location, e.context, true, Date.now())

/**
 * `e.hasCode(code)` on an `Error`: whether the head or a link of its cause
 * chain is a `Failure` whose code's text is `code`. The walk stops at a link
 * it has read before and after `CHAIN_LIMIT` links.
 *
 * @param head - the error
 * @param code - the code's text
 * @returns whether a `Failure` in the chain carries it
 */
export const failureHasCode = (head: Error, code: string): boolean => {
  const seen: Error[] = []
  let link: Error | null = head
  while (link !== null && seen.length < CHAIN_LIMIT) {
    if (visited(seen, link)) {
      return false
    }
    const failure = failureLink(link)
    if (failure !== null && failure.codeText === code) {
      return true
    }
    seen.push(link)
    link = link.cause
  }
  return false
}

/**
 * `e.hasCode(code)` on a string or enum error, which has no chain and no
 * `Failure`: always `false`.
 *
 * @param _head - the error
 * @param _code - the code's text
 * @returns `false`
 */
export const failureHasCodeText = <E>(_head: E, _code: string): boolean => false

/**
 * `const c: C | null = findCause(e)` on an `Error`: the first link of the
 * chain, the head included, whose class is `C`, or `null`. The walk stops as
 * `failureHasCode`'s does.
 *
 * @param head - the error
 * @param none - always `null`; its type, the call's declared type, picks `C`
 * @returns the first link that is a `C`, or `null`
 */
export const failureFindCause = <C>(head: Error, none: C | null): C | null => {
  const seen: Error[] = []
  let link: Error | null = head
  while (link !== null && seen.length < CHAIN_LIMIT) {
    if (visited(seen, link)) {
      return none
    }
    const found = failureCast(link, none)
    if (found !== null) {
      return found
    }
    seen.push(link)
    link = link.cause
  }
  return none
}

/**
 * `findCause` on a string or enum error, which has no link to find: `null`.
 *
 * @param _head - the error
 * @param none - always `null`, as for `failureFindCause`
 * @returns `null`
 */
export const failureFindCauseText = <C, E>(_head: E, none: C | null): C | null => none

// ---- Rendering (WP67 S3) --------------------------------------------------------------
//
// `errorChain(e)` and `errorText(e)` render any error's chain for a person,
// `e.toLogJson()` writes a whole `Failure` for a log, and `e.toPublic()` and
// `e.toPublicJson()` keep for a client only what the head allows. Each walk
// is `failureHasCode`'s: it stops at a link it has read before and after
// `CHAIN_LIMIT` links, and then says so.

/** The line a walk that stopped early ends with (docs/wp67-error-causes.md D4). */
const TRUNCATED: string = "(cause chain truncated)"

/** The code `toPublic` gives for a head that is not public (D11). */
const INTERNAL_CODE: string = "INTERNAL"

/** The message `toPublic` gives for a head that is not public (D11). */
const INTERNAL_MESSAGE: string = "An unexpected error occurred"

/** Unix milliseconds of 9999-12-31T23:59:59.999Z, the last time with a four-digit year. */
const LAST_TIME: f64 = 253402300799999

/**
 * The character code of the lowercase hex digit of the low four bits of
 * `nibble`.
 *
 * @param nibble - a number whose low four bits are the digit
 * @returns the code of `0` to `9` or `a` to `f`
 */
const hexDigit = (nibble: i32): i32 => {
  const digit = nibble & 15
  return digit < 10 ? 48 + digit : 87 + digit
}

/**
 * `text` with each C0 control byte and DEL written as `\xHH`, so a message
 * cannot start a line of its own or move a terminal's cursor. Every other
 * byte, a backslash and the bytes of UTF-8 included, is kept as it is.
 *
 * @param text - a code, name, message or location
 * @returns the text with its control bytes escaped
 */
const escapeControls = (text: string): string => {
  const n: i32 = toI32(text.length)
  const parts: string[] = []
  // The first byte of the plain run not yet copied into `parts`.
  let run: i32 = 0
  for (let i: i32 = 0; i < n; i += 1) {
    const code: i32 = toI32(text.charCodeAt(i))
    if (code >= 32 && code !== 127) {
      continue
    }
    if (run >= 0 && run < i) {
      parts.push(text.substring(run, i))
    }
    const high: string = String.fromCharCode(hexDigit(code >> 4))
    const low: string = String.fromCharCode(hexDigit(code))
    parts.push(`\\x${high}${low}`)
    run = i + 1
  }
  if (run === 0) {
    return text
  }
  if (run >= 0 && run < n) {
    parts.push(text.substring(run, n))
  }
  return parts.join("")
}

/**
 * The letter after the backslash of a JSON short escape of byte `code`, or 0
 * where it has none: `std/json.ts`'s `jsonShortEscape`.
 *
 * @param code - a byte that needs escaping
 * @returns the escape's letter, or 0
 */
const jsonLetter = (code: i32): i32 => {
  if (code === 34 || code === 92) {
    return code
  }
  if (code === 10) {
    return 110
  }
  if (code === 9) {
    return 116
  }
  if (code === 13) {
    return 114
  }
  if (code === 8) {
    return 98
  }
  if (code === 12) {
    return 102
  }
  return 0
}

/**
 * `text` as a JSON string, quotes included, escaped as `std/json.ts`'s
 * `jsonStringifyString` escapes it: `"`, `\` and every byte below a space.
 * `tests/run.js` holds the two to the same answer.
 *
 * @param text - any text
 * @returns the JSON string literal
 */
const jsonQuote = (text: string): string => {
  const n: i32 = toI32(text.length)
  const parts: string[] = ['"']
  let run: i32 = 0
  for (let i: i32 = 0; i < n; i += 1) {
    const code: i32 = toI32(text.charCodeAt(i))
    if (code >= 32 && code !== 34 && code !== 92) {
      continue
    }
    if (run >= 0 && run < i) {
      parts.push(text.substring(run, i))
    }
    const letter: i32 = jsonLetter(code)
    if (letter !== 0) {
      parts.push(`\\${String.fromCharCode(letter)}`)
    } else {
      const high: string = String.fromCharCode(hexDigit(code >> 4))
      const low: string = String.fromCharCode(hexDigit(code))
      parts.push(`\\u00${high}${low}`)
    }
    run = i + 1
  }
  if (run === 0) {
    return `"${text}"`
  }
  if (run >= 0 && run < n) {
    parts.push(text.substring(run, n))
  }
  parts.push('"')
  return parts.join("")
}

/**
 * `value`, a whole number from 0 to 9999, in decimal with zeros in front to
 * `width` digits.
 *
 * @param value - the number
 * @param width - the fewest digits to write
 * @returns its digits
 */
const padded = (value: f64, width: i32): string => {
  let lead: f64 = 100
  if (width >= 4) {
    lead = 10000
  } else if (width === 3) {
    lead = 1000
  }
  const text = `${toI32(value + lead)}`
  return text.substring(1, text.length)
}

/**
 * Unix milliseconds `time` as an ISO 8601 UTC time,
 * `YYYY-MM-DDTHH:MM:SS.mmmZ`. A time before 1970, or NaN, is written as
 * 1970-01-01T00:00:00.000Z and one after the year 9999 as its last
 * millisecond, so the year always has four digits.
 *
 * The date follows Howard Hinnant's `civil_from_days` ("chrono-Compatible
 * Low-Level Date Algorithms"), which its author donated to the public domain,
 * as `httpDateWrite` in `std/net/http-fields.ts` does: days are counted from
 * 0000-03-01, so a leap day is the last day of its year. Each step is `f64`
 * arithmetic on whole numbers below 2^53, so none rounds or overflows, and
 * `--emit-ts` writes the same text.
 *
 * @param time - Unix milliseconds
 * @returns the time's ISO 8601 text
 */
const isoTime = (time: f64): string => {
  // `time >= 0` is false for NaN too, which is written as 0.
  let t: f64 = 0
  if (time >= 0) {
    t = Math.floor(time <= LAST_TIME ? time : LAST_TIME)
  }
  const days: f64 = Math.floor(t / 86400000)
  const inDay: f64 = t - days * 86400000
  // From 0000-03-01 to 1970-01-01 is 719,468 days.
  const z: f64 = days + 719468
  const era: f64 = Math.floor(z / 146097)
  const dayOfEra: f64 = z - era * 146097
  const yearOfEra: f64 = Math.floor(
    (dayOfEra - Math.floor(dayOfEra / 1460) + Math.floor(dayOfEra / 36524) - Math.floor(dayOfEra / 146096)) /
      365
  )
  const dayOfYear: f64 =
    dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100))
  // Months from March, each 30 or 31 days by the 153-day rule.
  const marchMonth: f64 = Math.floor((5 * dayOfYear + 2) / 153)
  const day: f64 = dayOfYear - Math.floor((153 * marchMonth + 2) / 5) + 1
  const month: f64 = marchMonth < 10 ? marchMonth + 3 : marchMonth - 9
  const year: f64 = yearOfEra + era * 400 + (month <= 2 ? 1 : 0)
  const hour: f64 = Math.floor(inDay / 3600000)
  const minute: f64 = Math.floor(inDay / 60000) - hour * 60
  const second: f64 = Math.floor(inDay / 1000) - Math.floor(inDay / 60000) * 60
  const milli: f64 = inDay - Math.floor(inDay / 1000) * 1000
  return `${padded(year, 4)}-${padded(month, 2)}-${padded(day, 2)}T${padded(hour, 2)}:${padded(minute, 2)}:${padded(second, 2)}.${padded(milli, 3)}Z`
}

/**
 * One link as a person reads it: a `Failure` as `CODE: message (location)`,
 * any other error as `name: message`, each piece's control bytes escaped.
 *
 * @param link - a link of a cause chain
 * @returns its line
 */
const renderLink = (link: Error): string => {
  const failure = failureLink(link)
  if (failure !== null) {
    return `${escapeControls(failure.codeText)}: ${escapeControls(failure.message)} (${escapeControls(failure.location)})`
  }
  return `${escapeControls(link.name)}: ${escapeControls(link.message)}`
}

/**
 * Each link of `head`'s chain, the head first, rendered into `lines`; then
 * `TRUNCATED` where the walk stopped at a link it had read before or after
 * `CHAIN_LIMIT` links.
 *
 * @param head - the error
 * @param lines - where the lines go
 */
const renderChain = (head: Error, lines: string[]): void => {
  const seen: Error[] = []
  let link: Error | null = head
  while (link !== null) {
    if (seen.length >= CHAIN_LIMIT || visited(seen, link)) {
      lines.push(TRUNCATED)
      return
    }
    lines.push(renderLink(link))
    seen.push(link)
    link = link.cause
  }
}

/**
 * `errorChain(e)` on an `Error`: one line per link, the head first, then
 * `(cause chain truncated)` where the walk stopped early.
 *
 * @param head - the error
 * @returns the chain's lines
 */
export const failureErrorChain = (head: Error): string[] => {
  const lines: string[] = []
  renderChain(head, lines)
  return lines
}

/**
 * `errorChain(e)` on a string error, which is its own one line.
 *
 * @param head - the error
 * @returns its text, escaped, as the one line
 */
export const failureErrorChainText = <E>(head: E): string[] => [escapeControls(`${head}`)]

/**
 * `errorChain(e)` on an enum error, whose one line is the member's text.
 *
 * @param head - the error
 * @returns the member's text, escaped, as the one line
 */
export const failureErrorChainEnum = <E>(head: E): string[] => [escapeControls(String(head))]

/**
 * `errorText(e)` on an `Error`: the head's line, then a `caused by: ` line
 * per link, then `(cause chain truncated)` where the walk stopped early.
 *
 * @param head - the error
 * @returns the chain as one text
 */
export const failureErrorText = (head: Error): string => {
  const lines: string[] = []
  renderChain(head, lines)
  const parts: string[] = []
  let first = true
  for (const line of lines) {
    if (first) {
      parts.push(line)
      first = false
    } else if (line === TRUNCATED) {
      parts.push(`\n${line}`)
    } else {
      parts.push(`\ncaused by: ${line}`)
    }
  }
  return parts.join("")
}

/**
 * `errorText(e)` on a string error: its text.
 *
 * @param head - the error
 * @returns its text, escaped
 */
export const failureErrorTextText = <E>(head: E): string => escapeControls(`${head}`)

/**
 * `errorText(e)` on an enum error: the member's text.
 *
 * @param head - the error
 * @returns the member's text, escaped
 */
export const failureErrorTextEnum = <E>(head: E): string => escapeControls(String(head))

/**
 * A failure's context as a JSON object: each key once, in the order it was
 * first given, and a key given more than once as the array of its values in
 * order (D10).
 *
 * @param context - the failure's fields
 * @returns the JSON object
 */
const contextJson = (context: readonly FailureField[]): string => {
  const parts: string[] = ["{"]
  for (let i = 0; i < context.length; i++) {
    const field = context[i]
    let known = false
    for (let j = 0; j < i; j++) {
      if (context[j].key === field.key) {
        known = true
      }
    }
    if (known) {
      continue
    }
    // Whether the key is repeated, and so writes its values as an array.
    let seen = false
    let many = false
    for (const other of context) {
      if (other.key === field.key) {
        many = many || seen
        seen = true
      }
    }
    if (toI32(parts.length) > 1) {
      parts.push(",")
    }
    parts.push(jsonQuote(field.key))
    parts.push(many ? ":[" : ":")
    let first = true
    for (const other of context) {
      if (other.key === field.key) {
        parts.push(first ? "" : ",")
        parts.push(jsonQuote(other.value))
        first = false
      }
    }
    parts.push(many ? "]" : "")
  }
  parts.push("}")
  return parts.join("")
}

/**
 * The members a `Failure` writes in `toLogJson`, the head's and a cause's
 * alike, with no braces: name, code, message, visibility, location, the time
 * when stamped, and the context.
 *
 * @param failure - the failure, through the view every `Failure<C>` shares
 * @returns the members, comma-separated
 */
const failureMembers = (failure: Failure<string>): string => {
  const time = failure.timed ? `,"time":${jsonQuote(isoTime(failure.time))}` : ""
  return `"name":${jsonQuote(failure.name)},"code":${jsonQuote(failure.codeText)},"message":${jsonQuote(failure.message)},"public":${failure.public ? "true" : "false"},"location":${jsonQuote(failure.location)}${time},"context":${contextJson(failure.context)}`
}

/**
 * `e.toLogJson()`: the whole failure as one JSON object, its causes in a
 * `cause` array, the nearest first. A `Failure` cause writes the head's
 * members but `cause`, any other error its `name` and `message`. Where the
 * walk stopped early, `"truncated":true` follows the array.
 *
 * @param e - the failure
 * @returns the JSON text
 */
export const failureToLogJson = <C>(e: Failure<C>): string => {
  const head: Error = e
  const seen: Error[] = [head]
  const causes: string[] = []
  let truncated = false
  let link: Error | null = e.cause
  while (link !== null) {
    if (seen.length >= CHAIN_LIMIT || visited(seen, link)) {
      truncated = true
      break
    }
    const failure = failureLink(link)
    if (failure !== null) {
      causes.push(`{${failureMembers(failure)}}`)
    } else {
      causes.push(`{"name":${jsonQuote(link.name)},"message":${jsonQuote(link.message)}}`)
    }
    seen.push(link)
    link = link.cause
  }
  const own = failureLink(head)
  const members = own === null ? "" : failureMembers(own)
  const tail = truncated ? ',"truncated":true' : ""
  return `{${members},"cause":[${causes.join(",")}]${tail}}`
}

/**
 * `e.toPublic()`: the head's code and message where it was made public
 * (`Failure.public`, `wrapPublic`), else `INTERNAL` and a fixed message
 * (D11). Context, the location and every cause stay behind.
 *
 * @param e - the failure
 * @returns what a client may be shown
 */
export const failureToPublic = <C>(e: Failure<C>): PublicFailure =>
  e.public ? new PublicFailure(e.codeText, e.message) : new PublicFailure(INTERNAL_CODE, INTERNAL_MESSAGE)

/**
 * `e.toPublicJson()`: `e.toPublic()` as `{"code":...,"message":...}`.
 *
 * @param e - the failure
 * @returns the JSON text
 */
export const failureToPublicJson = <C>(e: Failure<C>): string => {
  const shown = failureToPublic(e)
  return `{"code":${jsonQuote(shown.code)},"message":${jsonQuote(shown.message)}}`
}
