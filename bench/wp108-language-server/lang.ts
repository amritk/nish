// WP108: the small language the language-server probe serves
// (docs/wp108-language-server-memory.md). It is shaped like a compiler's front
// end rather than like a benchmark kernel: a scanner over the file's own text,
// a recursive-descent parser making one heap node per construct, a symbol
// table keyed by name, imports that name another file's export, and a resolver
// that walks the tree with a scope. Both servers run exactly this code, so what
// differs between them is only who owns a file's memory.
//
//   import f12_3 from 12
//   fn f40_0(a, b) {
//     let x0 = a * f12_3(b, 7) + 3
//     if x0 { let y0 = x0 + 1 }
//     return x0
//   }

/**
 * Bytes on their way in or out: the message an editor sends, or the reply it
 * gets. `data` never grows inside a region, which NL2615 refuses, so `put`
 * counts what does not fit and `fits` says whether to grow and write again.
 */
export class Bytes {
  data: u8[]
  length: i32 = 0
  constructor(capacity: i32) {
    this.data = new Array<u8>(capacity)
  }

  byte(c: i32): void {
    if (this.length < this.data.length) {
      this.data[this.length] = toU8(c)
    }
    this.length = this.length + 1
  }

  put(s: string): void {
    for (let k: i32 = 0; k < s.length; k++) {
      this.byte(s.charCodeAt(k))
    }
  }

  num(n: i32): void {
    if (n >= 10) {
      this.num(n / 10)
    }
    this.byte(48 + (n % 10))
  }

  /** Whether everything put since `length` was set to 0 is in `data`; if not, makes room for it. */
  fits(): boolean {
    if (this.length <= this.data.length) {
      return true
    }
    this.data = new Array<u8>(this.length * 2)
    return false
  }
}

/** What a node is. The parser's only output is a tree of these. */
export enum Kind {
  File,
  Func,
  Param,
  Let,
  If,
  Return,
  Binary,
  Call,
  Name,
  Num,
}

export class Node {
  kind: Kind
  /** Byte offset in the file's text. */
  pos: i32
  text: string
  kids: Node[]
  constructor(kind: Kind, pos: i32, text: string) {
    this.kind = kind
    this.pos = pos
    this.text = text
    this.kids = []
  }
}

/** A diagnostic, with its message built where the problem was found. */
export class Problem {
  pos: i32
  message: string
  constructor(pos: i32, message: string) {
    this.pos = pos
    this.message = message
  }
}

/** A declaration other files may import. */
export class Decl {
  name: string
  pos: i32
  arity: i32
  constructor(name: string, pos: i32, arity: i32) {
    this.name = name
    this.pos = pos
    this.arity = arity
  }
}

export class Import {
  name: string
  pos: i32
  file: i32
  /** What the file it comes from says it is, as `exported` packs it. `bind` writes it, each time either file changes. */
  found: i64 = -1
  constructor(name: string, pos: i32, file: i32) {
    this.name = name
    this.pos = pos
    this.file = file
  }
}

/** One version of one file: everything its text alone decides. */
export class Unit {
  file: i32
  text: string = ""
  tree: Node
  decls: Map<string, Decl>
  imports: Import[] = []
  errors: Problem[] = []
  constructor(file: i32) {
    this.file = file
    this.tree = new Node(Kind.File, 0, "")
    this.decls = new Map<string, Decl>()
  }
}

/** One use of a name, and the declaration it means: a file and a position, since a reference may not point into another file's region. */
export class Ref {
  pos: i32
  file: i32
  target: i32
  constructor(pos: i32, file: i32, target: i32) {
    this.pos = pos
    this.file = file
    this.target = target
  }
}

/** What the names of one file mean, in source order. Other files decide this too, so it is made again when one of them changes. */
export class Links {
  refs: Ref[] = []
  problems: Problem[] = []
}

// ---- Parsing -----------------------------------------------------------------

const isSpace = (c: i32): boolean => c === 32 || c === 10
const isDigit = (c: i32): boolean => c >= 48 && c <= 57
const isWord = (c: i32): boolean => (c >= 97 && c <= 122) || c === 95 || isDigit(c)

class Parser {
  unit: Unit
  /** The current token's bytes: `text[start..end)`, empty at the end of the file. */
  start: i32 = 0
  end: i32 = 0
  constructor(unit: Unit) {
    this.unit = unit
  }

  next(): void {
    const text = this.unit.text
    let at = this.end
    while (at < text.length && isSpace(text.charCodeAt(at))) {
      at++
    }
    this.start = at
    if (at < text.length) {
      const word = isWord(text.charCodeAt(at))
      at++
      while (word && at < text.length && isWord(text.charCodeAt(at))) {
        at++
      }
    }
    this.end = at
  }

  /** The current token as a string of its own. */
  word(): string {
    return this.unit.text.slice(this.start, this.end)
  }

  /** The current token's first byte, or 0 at the end of the file. */
  first(): i32 {
    return this.start < this.unit.text.length ? this.unit.text.charCodeAt(this.start) : 0
  }

  /** Whether the current token is `word`, read in place: `startsWith` takes no position. */
  at(word: string): boolean {
    if (this.end - this.start !== word.length) {
      return false
    }
    for (let k: i32 = 0; k < word.length; k++) {
      if (this.unit.text.charCodeAt(this.start + k) !== word.charCodeAt(k)) {
        return false
      }
    }
    return true
  }

  expect(word: string): void {
    if (this.at(word)) {
      this.next()
    } else {
      this.unit.errors.push(new Problem(this.start, `expected ${word}`))
      // Skipping the token that is wrong is what makes the parser end on any text.
      this.next()
    }
  }

  file(): void {
    this.next()
    const kids = this.unit.tree.kids
    while (this.first() !== 0) {
      if (this.at("import")) {
        this.next()
        const pos = this.start
        const name = this.word()
        this.next()
        this.expect("from")
        this.unit.imports.push(new Import(name, pos, this.number()))
      } else if (this.at("fn")) {
        kids.push(this.func())
      } else {
        this.expect("fn")
      }
    }
  }

  number(): i32 {
    let value: i32 = 0
    for (let k = this.start; k < this.end; k++) {
      value = (value * 10 + ((this.unit.text.charCodeAt(k) - 48) & 15)) % 100000
    }
    this.next()
    return value
  }

  func(): Node {
    this.next()
    const node = new Node(Kind.Func, this.start, this.word())
    this.next()
    this.expect("(")
    let arity: i32 = 0
    while (this.first() !== 0 && !this.at(")")) {
      node.kids.push(new Node(Kind.Param, this.start, this.word()))
      arity++
      this.next()
      if (this.at(",")) {
        this.next()
      }
    }
    this.expect(")")
    if (this.unit.decls.has(node.text)) {
      this.unit.errors.push(new Problem(node.pos, `${node.text} is declared twice`))
    }
    this.unit.decls.set(node.text, new Decl(node.text, node.pos, arity))
    this.block(node)
    return node
  }

  block(parent: Node): void {
    this.expect("{")
    while (this.first() !== 0 && !this.at("}")) {
      parent.kids.push(this.statement())
    }
    this.expect("}")
  }

  statement(): Node {
    const pos = this.start
    if (this.at("let")) {
      this.next()
      const node = new Node(Kind.Let, this.start, this.word())
      this.next()
      this.expect("=")
      node.kids.push(this.sum())
      return node
    }
    if (this.at("if")) {
      this.next()
      const node = new Node(Kind.If, pos, "")
      node.kids.push(this.sum())
      this.block(node)
      return node
    }
    this.expect("return")
    const node = new Node(Kind.Return, pos, "")
    node.kids.push(this.sum())
    return node
  }

  sum(): Node {
    let left = this.atom()
    while (this.at("+") || this.at("*")) {
      const node = new Node(Kind.Binary, this.start, this.word())
      this.next()
      node.kids.push(left)
      node.kids.push(this.atom())
      left = node
    }
    return left
  }

  atom(): Node {
    const node = new Node(isDigit(this.first()) ? Kind.Num : Kind.Name, this.start, this.word())
    this.next()
    if (!this.at("(")) {
      return node
    }
    node.kind = Kind.Call
    this.next()
    while (this.first() !== 0 && !this.at(")")) {
      node.kids.push(this.sum())
      if (this.at(",")) {
        this.next()
      }
    }
    this.expect(")")
    return node
  }
}

/**
 * A copy of `s` in the memory being allocated from. Inside a region that is the
 * region, and it is the only copy the compiler takes for one: a template,
 * `slice` or `+` over a string from outside is refused although each of them
 * copies (NL2610, `refused/copy-*.ts`).
 */
const ownText = (s: string): string => {
  const bytes = new Array<u8>(s.length)
  for (let k: i32 = 0; k < s.length; k++) {
    bytes[k] = toU8(s.charCodeAt(k))
  }
  return String.fromBytes(bytes, 0, bytes.length)
}

/** The text an editor sent, in the memory being allocated from. */
export const received = (data: u8[], length: i32): string => String.fromBytes(data, 0, length)

/** Fills an empty `unit` whose text is set. */
export const parse = (unit: Unit): void => new Parser(unit).file()

// ---- Walking and resolving ---------------------------------------------------

/** Runs `visit` on `node` and everything below it, parents first: source order. */
export const walk = (node: Node, visit: (n: Node) => void): void => {
  visit(node)
  for (const kid of node.kids) {
    walk(kid, visit)
  }
}

/** The names in scope in one function: parameters and `let`s, by position. */
class Scope {
  names: string[] = []
  at: i32[] = []
  used: boolean[] = []

  find(name: string): i32 {
    for (let k = this.names.length - 1; k >= 0; k--) {
      if (this.names[k] === name) {
        return k
      }
    }
    return -1
  }

  add(node: Node): void {
    this.names.push(ownText(node.text))
    this.at.push(node.pos)
    this.used.push(false)
  }
}

/**
 * What `name` is in `unit`: its position and parameter count packed as one
 * number, since an `enter` answers no object (NL2611), or -1 for none.
 */
export const exported = (unit: Unit, name: string): i64 => {
  const decl = unit.decls.get(name)
  return decl === undefined ? -1 : toI64(decl.pos) * 256 + toI64(decl.arity)
}

/** Looks up what `unit` imports. `look` asks another file for one of its declarations: the only step the servers do differently. */
export const bind = (unit: Unit, look: (file: i32, name: string) => i64): void => {
  for (const entry of unit.imports) {
    // A file's own region is already entered, and entering it twice stops the program.
    entry.found = entry.file === unit.file ? exported(unit, entry.name) : look(entry.file, entry.name)
  }
}

/** The import that brings in `name`, or -1. The last one wins, as in a scope. */
const importNamed = (unit: Unit, name: string): i32 => {
  for (let k = unit.imports.length - 1; k >= 0; k--) {
    if (unit.imports[k].name === name) {
      return k
    }
  }
  return -1
}

/** Works out what every name in `unit` means, into an empty `links`. */
export const resolve = (links: Links, unit: Unit): void => {
  for (const entry of unit.imports) {
    if (entry.found >= 0) {
      continue
    }
    links.problems.push(new Problem(entry.pos, ownText(`file ${entry.file} exports no ${entry.name}`)))
  }
  for (const fn of unit.tree.kids) {
    const scope = new Scope()
    walk(fn, (n) => {
      if (n.kind === Kind.Param || n.kind === Kind.Let) {
        scope.add(n)
        return
      }
      if (n.kind !== Kind.Name && n.kind !== Kind.Call) {
        return
      }
      const local = scope.find(n.text)
      if (local >= 0) {
        scope.used[local] = true
        links.refs.push(new Ref(n.pos, unit.file, scope.at[local]))
        return
      }
      const own = exported(unit, n.text)
      const from = own >= 0 ? -1 : importNamed(unit, n.text)
      if (own < 0 && from < 0) {
        links.problems.push(new Problem(n.pos, ownText(`${n.text} is not declared`)))
        return
      }
      const found = from < 0 ? own : unit.imports[from].found
      if (found < 0) {
        return
      }
      links.refs.push(new Ref(n.pos, from < 0 ? unit.file : unit.imports[from].file, toI32(found / 256)))
      const arity = toI32(found % 256)
      if (n.kind === Kind.Call && n.kids.length !== arity) {
        links.problems.push(
          new Problem(n.pos, ownText(`${n.text} takes ${arity} arguments, not ${n.kids.length}`))
        )
      }
    })
    for (let k: i32 = 0; k < scope.names.length; k++) {
      if (scope.used[k]) {
        continue
      }
      links.problems.push(new Problem(scope.at[k], ownText(`${scope.names[k]} is never used`)))
    }
  }
}

/** The reference at or before `pos`, the last one, or -1: `refs` is in source order. */
export const refAt = (refs: Ref[], pos: i32): i32 => {
  let low: i32 = 0
  let high: i32 = refs.length
  while (low < high) {
    const mid = low + ((high - low) >> 1)
    if (refs[mid].pos <= pos) {
      low = mid + 1
    } else {
      high = mid
    }
  }
  return low - 1
}

// ---- The editor's side: generated text ---------------------------------------

/** Functions in a file, and names it imports. */
export const FUNCS: i32 = 20
export const IMPORTS: i32 = 6

/** xorshift64: one stream for the texts, one for the edits. */
export class Rng {
  x: i64
  constructor(seed: i64) {
    this.x = seed * 2654435761 + 88172645463325252
  }

  below(n: i32): i32 {
    this.x = this.x ^ (this.x << 13)
    this.x = this.x ^ (this.x >> 7)
    this.x = this.x ^ (this.x << 17)
    return toI32(((this.x >> 1) & 0x7fffffff) % toI64(n))
  }
}

/** A function's parameter count: it moves every few versions, so an edit breaks callers in other files. */
const arityOf = (file: i32, func: i32, version: i32): i32 => (file + func + ((version + func) >> 2)) % 4

/** The file `file`'s import number `j` names. The first is one of ten hubs, which most edits' importers share. */
const importOf = (file: i32, j: i32, version: i32, files: i32): i32 =>
  (j === 0 ? file % 10 : file * 7 + j * 31 + (j === 1 ? version : 0) + 1) % files

const nameFrom = (out: Bytes, file: i32, func: i32): void => {
  out.put("f")
  out.num(file)
  out.put("_")
  out.num(func)
}

const operand = (out: Bytes, rng: Rng, lets: i32, arity: i32): void => {
  const pick = rng.below(3)
  if (pick === 0 && lets > 0) {
    out.put("x")
    out.num(rng.below(lets))
  } else if (pick === 1 && arity > 0) {
    out.put("p")
    out.num(rng.below(arity))
  } else {
    out.num(rng.below(1000))
  }
}

/** Writes version `version` of file `file`, about 5.3 kB: what `didChange` carries. */
export const generate = (out: Bytes, file: i32, version: i32, files: i32): void => {
  out.length = 0
  const rng = new Rng(toI64(file) * 65537 + toI64(version))
  for (let j: i32 = 0; j < IMPORTS; j++) {
    const from = importOf(file, j, version, files)
    out.put("import ")
    nameFrom(out, from, (file + j) % FUNCS)
    out.put(" from ")
    out.num(from)
    out.put("\n")
  }
  for (let f: i32 = 0; f < FUNCS; f++) {
    if (version % 5 === 4 && f === version % FUNCS) {
      // An export a file importing it still names: an error in the importer.
      continue
    }
    const arity = arityOf(file, f, version)
    out.put("fn ")
    nameFrom(out, file, f)
    out.put("(")
    for (let p: i32 = 0; p < arity; p++) {
      out.put(p > 0 ? ", p" : "p")
      out.num(p)
    }
    out.put(") {\n")
    for (let k: i32 = 0; k < 8; k++) {
      out.put("  let x")
      out.num(k)
      out.put(" = ")
      operand(out, rng, k, arity)
      out.put(rng.below(2) === 0 ? " + " : " * ")
      if (rng.below(2) === 0) {
        const j = rng.below(IMPORTS)
        const from = importOf(file, j, version, files)
        const func = (file + j) % FUNCS
        nameFrom(out, from, func)
        out.put("(")
        // The arity of the export's first version: right until the exporter is edited.
        const wants = arityOf(from, func, 0)
        for (let a: i32 = 0; a < wants; a++) {
          if (a > 0) {
            out.put(", ")
          }
          operand(out, rng, k, arity)
        }
        out.put(")\n")
      } else {
        operand(out, rng, k, arity)
        out.put("\n")
      }
    }
    out.put("  if x7 { let y = x0 + x1 }\n  return x7\n}\n")
  }
}
