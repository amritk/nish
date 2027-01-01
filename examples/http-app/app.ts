// The notes API of `examples/http-app`: its configuration, its routes and how
// it answers each one, apart from `main` so that `tests/link/net_http_app`
// drives the same code over loopback. With `--static <dir>` it also serves the
// files under `dir` at `/static/`, through `nish/net/static`.
import { tryCopyBytes } from "nish/bytes"
import { JsonWriter, jsonField } from "nish/json"
import { http1Text } from "nish/net/http1-codec"
import { HANDLER_REFUSED, HttpHandler, HttpRequest } from "nish/net/handler"
import { ROUTER_METHOD_NOT_ALLOWED, Router, RouterLimits, routerChecked } from "nish/net/router"
import { STATIC_NOT_FOUND, StaticFiles, StaticLimits } from "nish/net/static"
import { Notes } from "./notes"

// The routes, in the order they are added.
const HEALTH: i32 = 0
const LIST: i32 = 1
const CREATE: i32 = 2
const SHOW: i32 = 3
const REMOVE: i32 = 4
const FILES: i32 = 5

// The statuses it answers.
const OK: i32 = 200
const CREATED: i32 = 201
const NO_CONTENT: i32 = 204
const BAD_REQUEST: i32 = 400
const NOT_FOUND: i32 = 404
const METHOD_NOT_ALLOWED: i32 = 405
const INTERNAL_SERVER_ERROR: i32 = 500
const INSUFFICIENT_STORAGE: i32 = 507

const ZERO: i32 = 0

/** The most of a method, and of a target, that a log line shows. */
const METHOD_MAX: i32 = 16
const TARGET_MAX: i32 = 1024

/** Copies `from[start..end)` to the front of `to`, cut to what fits, and answers how many bytes it copied. */
const keep = (to: u8[], from: readonly u8[], start: i32, end: i32): i32 => {
  if (start < 0 || end <= start) {
    return 0
  }
  const size: i32 = end - start
  const room: i32 = toI32(to.length)
  const count: i32 = size < room ? size : room
  return tryCopyBytes(to, 0, from, start, count) ? count : 0
}

/** What a log line puts after a method or a target of `start..end` that `max` bytes cut, so nobody can hide its end. */
const cutMark = (start: i32, end: i32, max: i32): string =>
  start >= 0 && end > start && end - start > max ? "..." : ""

/** What the command line set. */
export class Config {
  port: i32 = -1
  maxNotes: i32 = 1000
  drainMs: i32 = 5000
  quiet: boolean = false
  /** The directory `--static` serves at `/static/`, or `""` for none. */
  staticDir: string = ""
  error: string = ""
}

/** `text` as a non-negative decimal, or -1. */
const decimal = (text: string): i32 => {
  if (text.length === 0 || text.length > 9) {
    return -1
  }
  let value: i32 = 0
  for (let k: i32 = 0; k < toI32(text.length); k++) {
    const c: i32 = toI32(text.charCodeAt(k))
    // Nine digits at most, so `value` never passes 99999999 before the last
    // one: the second test never holds, and bounds the step below.
    if (c < 48 || c > 57 || value < 0 || value > 99999999) {
      return -1
    }
    value = value * 10 + (c - 48)
  }
  return value
}

export const configure = (args: string[]): Config => {
  const config = new Config()
  let k: i32 = 1
  while (k < toI32(args.length) && config.error === "") {
    const arg: string = args[k]
    if (arg === "--quiet") {
      config.quiet = true
    } else if (arg === "--static") {
      if (k + 1 < toI32(args.length) && args[k + 1] !== "") {
        config.staticDir = args[k + 1]
      } else {
        config.error = "--static takes a directory"
      }
      k += 1
    } else if (arg === "--max-notes" || arg === "--drain-ms") {
      const value: i32 = k + 1 < toI32(args.length) ? decimal(args[k + 1]) : -1
      if (value < 0) {
        config.error = `${arg} takes a number`
      } else if (arg === "--max-notes") {
        config.maxNotes = value
      } else {
        config.drainMs = value
      }
      k += 1
    } else if (config.port < 0 && decimal(arg) > 0 && decimal(arg) < 65536) {
      config.port = decimal(arg)
    } else {
      config.error = `unexpected argument: ${arg}`
    }
    // The loop's own test would end it here anyway; this one bounds the step.
    if (k >= toI32(args.length) - 1) {
      break
    }
    k += 1
  }
  if (config.error === "" && config.port < 0) {
    config.error = "a port is required"
  }
  return config
}

/** `{"id":…,"text":…}` into `w`. */
const writeNote = (w: JsonWriter, id: i32, text: string): void => {
  w.beginObject()
  w.key("id")
  w.i32(id)
  w.key("text")
  w.string(text)
  w.endObject()
}

/**
 * Logs an answer the handler refused for a broken contract — a request
 * answered twice, a status out of range — which this program's own code
 * would have to have made, and answers `req` with a bare 500 instead. A
 * refusal before the head leaves `req` as it was, so the 500 answers it; one
 * after the head, or of a request answered already, has nothing left to
 * answer, so the 500 is refused too and that refusal is logged, and then
 * nothing of `req` is left to answer.
 */
const logRefusal = (h: HttpHandler, req: HttpRequest, answered: i32): void => {
  if (answered !== HANDLER_REFUSED) {
    return
  }
  console.error(`http-app: ${h.whyRefused()}`)
  if (h.empty(req, INTERNAL_SERVER_ERROR) === HANDLER_REFUSED) {
    console.error(`http-app: ${h.whyRefused()}`)
  }
}

/** The API: its notes, its handler and how it logs. */
export class App {
  h: HttpHandler
  notes: Notes
  quiet: boolean = false
  /** The detail of a 507, made once: text made per request stays in memory after it. */
  full: string
  /** What `--static` serves, or null without it. */
  files: StaticFiles | null = null
  /** The method and target of the request being answered, kept for its log line. */
  private method: u8[] = new Array<u8>(METHOD_MAX)
  private target: u8[] = new Array<u8>(TARGET_MAX)

  constructor(h: HttpHandler, config: Config) {
    this.h = h
    this.notes = new Notes(config.maxNotes)
    this.quiet = config.quiet
    this.full = `the store holds ${this.notes.capacity} notes`
    if (config.staticDir !== "") {
      this.files = new StaticFiles(config.staticDir, new StaticLimits())
    }
  }

  /** Answers `req` and logs it. */
  answer(req: HttpRequest): void {
    if (this.quiet) {
      this.dispatch(req)
      return
    }
    // Copied before the answer, which hands `req` back to the handler.
    const method: i32 = keep(this.method, req.head, req.methodStart, req.methodEnd)
    const target: i32 = keep(this.target, req.head, req.targetStart, req.targetEnd)
    const methodCut: string = cutMark(req.methodStart, req.methodEnd, METHOD_MAX)
    const targetCut: string = cutMark(req.targetStart, req.targetEnd, TARGET_MAX)
    const status: i32 = this.dispatch(req)
    // The line's text is given back here. Without this every request would leave its own in memory.
    using a = arena()
    console.log(
      `${http1Text(this.method, 0, method, false)}${methodCut} ${http1Text(this.target, 0, target, false)}${targetCut} ${status}`
    )
  }

  /** Answers `req`; answers the status it sent. */
  dispatch(req: HttpRequest): i32 {
    const h: HttpHandler = this.h
    switch (req.route) {
      case HEALTH: {
        const w = h.json()
        w.beginObject()
        w.key("status")
        w.string("ok")
        w.key("notes")
        w.i32(this.notes.count())
        w.endObject()
        logRefusal(h, req, h.sendJson(req, OK))
        return OK
      }
      case LIST: {
        const w = h.json()
        w.beginArray()
        for (let k: i32 = 0; k < toI32(this.notes.ids.length) && k < toI32(this.notes.texts.length); k++) {
          writeNote(w, this.notes.ids[k], this.notes.texts[k])
        }
        w.endArray()
        logRefusal(h, req, h.sendJson(req, OK))
        return OK
      }
      case CREATE: {
        const body: u8[] = req.body
        const end: i32 = req.bodyLength
        const text: string | null =
          end >= 0 && end <= toI32(body.length) ? jsonField(String.fromBytes(body, 0, end), "text") : null
        if (text === null) {
          logRefusal(
            h,
            req,
            h.problem(req, BAD_REQUEST, "Bad Request", 'the body is a JSON object with a string field "text"')
          )
          return BAD_REQUEST
        }
        const id: i32 = this.notes.add(text)
        if (id < 0) {
          logRefusal(h, req, h.problem(req, INSUFFICIENT_STORAGE, "Insufficient Storage", this.full))
          return INSUFFICIENT_STORAGE
        }
        writeNote(h.json(), id, text)
        logRefusal(h, req, h.sendJson(req, CREATED))
        return CREATED
      }
      case SHOW: {
        // A parameter that is not a decimal is -1, an id no note has.
        const at: i32 = this.notes.find(req.paramDecimal(ZERO))
        if (at < 0 || at >= toI32(this.notes.ids.length) || at >= toI32(this.notes.texts.length)) {
          logRefusal(h, req, h.problem(req, NOT_FOUND, "Not Found", "there is no note with that id"))
          return NOT_FOUND
        }
        writeNote(h.json(), this.notes.ids[at], this.notes.texts[at])
        logRefusal(h, req, h.sendJson(req, OK))
        return OK
      }
      case REMOVE: {
        if (!this.notes.remove(req.paramDecimal(ZERO))) {
          logRefusal(h, req, h.problem(req, NOT_FOUND, "Not Found", "there is no note with that id"))
          return NOT_FOUND
        }
        logRefusal(h, req, h.empty(req, NO_CONTENT))
        return NO_CONTENT
      }
      case FILES: {
        const files: StaticFiles | null = this.files
        // A path it refuses, a file that is not there, or no `--static`: 404.
        if (files !== null) {
          const served: i32 = files.serveHandler(h, req, req.paramStart(ZERO), req.paramEnd(ZERO))
          if (served === HANDLER_REFUSED) {
            logRefusal(h, req, served)
            return INTERNAL_SERVER_ERROR
          }
          if (served !== STATIC_NOT_FOUND) {
            return files.status
          }
        }
        logRefusal(h, req, h.refuse(req))
        return NOT_FOUND
      }
      default: {
        // NOT_FOUND, or METHOD_NOT_ALLOWED with the `Allow` of the methods the path takes.
        const status: i32 = req.route === ROUTER_METHOD_NOT_ALLOWED ? METHOD_NOT_ALLOWED : NOT_FOUND
        logRefusal(h, req, h.refuse(req))
        return status
      }
    }
  }
}

/** Turns the handler once and answers every whole request it made. */
export const serveTurn = (app: App, timeoutMs: i32): void => {
  app.h.wait(timeoutMs)
  let req: HttpRequest | null = app.h.next()
  while (req !== null) {
    app.answer(req)
    req = app.h.next()
  }
}

/** Adds the API's routes to `router`, in the order of their constants. */
const addRoutes = (router: Router): Router => {
  router.add("GET", "/health")
  router.add("GET", "/notes")
  router.add("POST", "/notes")
  router.add("GET", "/notes/:id")
  router.add("DELETE", "/notes/:id")
  router.add("GET", "/static/*")
  return router
}

/** The API's routes under limits `routerChecked` passed, or the limit it refused. */
export const tryAppRoutes = (): Result<Router, string> => {
  const made: Result<Router, string> = routerChecked(new RouterLimits())
  if (!made.ok) {
    return Err(made.error)
  }
  return Ok(addRoutes(made.value))
}
