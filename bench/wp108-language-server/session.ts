// WP108: the editor's side of the probe, and the answers a server reads off one
// file. A server hands `drive` its handlers; `drive` opens every file, then
// edits one at a time and asks questions between the edits, and prints how far
// the arena and the resident set moved. The requests come from fixed seeds, so
// every server is asked the same things and must print the same checksum.
import { fileClose, fileOpen, fileReadAt } from "nish:fs"
import { monotonicNanos } from "nish:process"
import { enterWith, free, regionWith } from "nish:region"
import { Bytes, Links, Problem, Rng, Unit, generate, refAt } from "./lang"

/** One message from the editor and the room for its answer: made once, reused for every request. */
export class Request {
  file: i32 = 0
  pos: i32 = 0
  /** The file being searched for uses: an arrow given to `enterWith` reads no local, so what it needs travels here. */
  searching: i32 = 0
  /** The file's new text, on "change". */
  text: Bytes
  reply: Bytes
  constructor() {
    this.text = new Bytes(8192)
    this.reply = new Bytes(256)
  }
}

export type Handler = (r: Request) => void

/** One entry of the table a server registers its handlers in. */
export class Route {
  method: string
  run: Handler
  constructor(method: string, run: Handler) {
    this.method = method
    this.run = run
  }
}

/** What a server counts while it serves. A handler is a stored closure, which may write through an object but not to a `let`. */
export class Stats {
  served: i32 = 0
  relinked: i32 = 0
}

// ---- Answers read off one file: numbers out, text into the reply -------------

/** Points `r` at what the name at `r.pos` means, or answers 0 when there is no name. */
export const definition = (links: Links, r: Request): i32 => {
  const at = refAt(links.refs, r.pos)
  if (at < 0) {
    return 0
  }
  r.file = links.refs[at].file
  r.pos = links.refs[at].target
  return 1
}

/** Replies with the place `r` points at and the line it is on. */
export const showLine = (unit: Unit, r: Request): i32 => {
  r.reply.num(unit.file)
  r.reply.put(":")
  r.reply.num(r.pos)
  r.reply.put(" ")
  let at = r.pos
  while (at < unit.text.length && unit.text.charCodeAt(at) !== 10) {
    r.reply.byte(unit.text.charCodeAt(at))
    at++
  }
  return 0
}

export const listProblems = (problems: Problem[], r: Request): void => {
  for (const p of problems) {
    r.reply.num(p.pos)
    r.reply.put(p.message)
  }
}

/** Adds every use in the file being searched of the declaration `r` points at to the reply. */
export const listUses = (links: Links, r: Request): i32 => {
  for (const ref of links.refs) {
    if (ref.target === r.pos && ref.file === r.file) {
      r.reply.num(r.searching)
      r.reply.put(":")
      r.reply.num(ref.pos)
      r.reply.put(" ")
    }
  }
  return 0
}

/** Which files each file imports: `edges[from * files + to]`. Fixed in size, so a region may write it. */
export class Imports {
  files: i32
  edges: u8[]
  constructor(files: i32) {
    this.files = files
    this.edges = new Array<u8>(files * files)
  }

  has(from: i32, to: i32): boolean {
    return this.edges[from * this.files + to] === 1
  }

  /** Records what `unit` imports now, in place of what it imported before. */
  record(unit: Unit): void {
    const row = unit.file * this.files
    for (let to: i32 = 0; to < this.files; to++) {
      this.edges[row + to] = 0
    }
    for (const entry of unit.imports) {
      if (entry.file < this.files) {
        this.edges[row + entry.file] = 1
      }
    }
  }
}

// ---- Driving -----------------------------------------------------------------

class Statm {
  fd: i32
  constructor(fd: i32) {
    this.fd = fd
  }
}

/** The anonymous resident set in bytes: /proc/self/statm's `resident` less its `shared`. Linux only. */
const anonResident = (s: Statm, buf: u8[]): i64 => {
  const got = fileReadAt(s.fd, buf, 0, buf.length, 0).unwrapOr(-1)
  let field: i32 = 0
  let value: i64 = 0
  let resident: i64 = 0
  for (let k: i32 = 0; k < got; k++) {
    const c = toI32(buf[k])
    if (c >= 48 && c <= 57) {
      value = value * 10 + toI64(c - 48)
      continue
    }
    if (field === 1) {
      resident = value
    } else if (field === 2) {
      return (resident - value) * 4096
    }
    field = field + 1
    value = 0
  }
  return -1
}

const statm = (fd: i32): Statm => new Statm(fd)

/** Asks for `method`, twice if the reply did not fit the first time, and folds the reply into the checksum. */
const ask = (routes: Route[], method: string, r: Request, sum: i64): i64 => {
  const { file, pos } = r
  do {
    r.file = file
    r.pos = pos
    r.reply.length = 0
    for (const route of routes) {
      if (route.method === method) {
        route.run(r)
      }
    }
  } while (!r.reply.fits())
  let total = sum
  for (let k: i32 = 0; k < r.reply.length; k++) {
    total = (total * 31 + toI64(r.reply.data[k])) & 0xffffffffffff
  }
  return total
}

/** How many files nine edits in ten go to, as a person works on a few at a time. Half of them are among the ten most files import. */
const HOT: i32 = 8

/** Opens `files` files, makes `edits` edits with their queries, and reports every `every` edits. */
export const drive = (routes: Route[], stats: Stats, files: i32, edits: i32, every: i32): void => {
  const r = new Request()
  const fd = fileOpen("/proc/self/statm").unwrapOr(-1)
  const buf = new Array<u8>(256)
  const versions = new Array<i32>(files)
  let sum: i64 = 0
  const opened: i64 = monotonicNanos()
  for (let file: i32 = 0; file < files; file++) {
    generate(r.text, file, 0, files)
    r.file = file
    sum = ask(routes, "open", r, sum)
  }
  sum = ask(routes, "check", r, sum)
  const started: i64 = monotonicNanos()
  let editing: i64 = 0
  let asking: i64 = 0
  let worst: i64 = 0
  const rng = new Rng(7)
  for (let edit: i32 = 1; edit <= edits; edit++) {
    const file = rng.below(10) < 9 ? rng.below(HOT) * 3 : rng.below(files)
    versions[file] = versions[file] + 1
    generate(r.text, file, versions[file], files)
    r.file = file
    const t0: i64 = monotonicNanos()
    sum = ask(routes, "change", r, sum)
    const t1: i64 = monotonicNanos()
    for (let q: i32 = 0; q < 8; q++) {
      r.file = rng.below(files)
      r.pos = 200 + rng.below(4000)
      sum = ask(routes, "definition", r, sum)
    }
    r.file = file
    sum = ask(routes, "errors", r, sum)
    r.file = file
    r.pos = 200 + rng.below(4000)
    sum = ask(routes, "references", r, sum)
    asking = asking + (monotonicNanos() - t1)
    editing = editing + (t1 - t0)
    if (t1 - t0 > worst) {
      worst = t1 - t0
    }
    if (edit % every === 0) {
      // Read before the line is built: the line's own strings go back with the scope.
      const mark: i64 = Arena.mark()
      const s = regionWith(fd, statm)
      const anon: i64 = enterWith(s, buf, anonResident)
      free(s)
      using _scope = arena()
      console.log(`edits ${edit} mark ${mark} anon ${anon}`)
    }
  }
  if (fileClose(fd).isErr()) {
    console.log("cannot close /proc/self/statm")
  }
  console.log(
    `served ${stats.served} relinked ${stats.relinked} opened_ns ${started - opened} edit_ns ${editing / toI64(edits)} ask_ns ${asking / toI64(edits)} worst_ns ${worst} checksum ${sum}`
  )
}
