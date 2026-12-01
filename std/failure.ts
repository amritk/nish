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
 * `FailureCode` or `FailureField`, or calling `new Error(...)`,
 * `Failure.internal(...)`, `Failure.public(...)`, `Failure.from(...)`,
 * `e.wrap(...)`, `e.wrapPublic(...)` or `r.context(...)`, is what loads it (the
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
 */
export class Failure<C> implements Error {
  readonly name: string = "Failure"
  readonly message: string
  readonly cause: Error | null
  readonly code: C
  readonly public: boolean
  readonly location: string
  readonly context: readonly FailureField[]
  readonly timed: boolean
  readonly time: f64

  constructor(code: C, message: string, cause: Error | null, shown: boolean, location: string) {
    this.message = message
    this.cause = cause
    this.code = code
    this.public = shown
    this.location = location
    this.context = []
    this.timed = false
    this.time = 0
  }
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
  new Failure<C>(code, message, null, shown, location)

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
): Failure<C> => new Failure<C>(code, message, cause, shown, location)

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
): Failure<C> => new Failure<C>(code, message, textError(`${cause}`), shown, location)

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
): Failure<C> => new Failure<C>(code, message, textError(String(cause)), shown, location)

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
    return Ok(r.value)
  }
  // @ts-expect-error The checker routes here only an `E` that is `Error` or implements it; Nish checks each instantiation.
  return Err(new Failure<C>(code, message, r.error, shown, location))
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
    return Ok(r.value)
  }
  return Err(new Failure<C>(code, message, textError(r.error), shown, location))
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
    return Ok(r.value)
  }
  return Err(new Failure<C>(code, message, textError(String(r.error)), shown, location))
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
    return Ok()
  }
  // @ts-expect-error The checker routes here only an `E` that is `Error` or implements it; Nish checks each instantiation.
  return Err(new Failure<C>(code, message, r.error, shown, location))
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
    return Ok()
  }
  return Err(new Failure<C>(code, message, textError(r.error), shown, location))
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
    return Ok()
  }
  return Err(new Failure<C>(code, message, textError(String(r.error)), shown, location))
}
