// nish/ui/editor/complete: what is typed finds the names it starts, the nearest first.
import { Suite } from 'nish/testing'
import { makeBuffer, TextBuffer } from 'nish/ui/editor/buffer'
import { Completer, MAX_NAMES, NAME_BYTES } from 'nish/ui/editor/complete'
import { Highlighter } from 'nish/ui/editor/tokens'

const opened = (t: Suite, text: string): TextBuffer => {
  const made = makeBuffer(text)
  if (made.isErr()) {
    t.ok('a text opens', false)
    return new TextBuffer()
  }
  return made.value
}

const namesOf = (completer: Completer): string => {
  const names: string[] = []
  for (let i: i32 = 0; i < completer.count; i++) {
    names.push(completer.text(i))
  }
  return names.join(' ')
}

// Checks what is offered at the `^`.
const check = (t: Suite, name: string, marked: string, expected: string): void => {
  const at = toI32(marked.indexOf('^'))
  const buffer = opened(t, marked.slice(0, at) + marked.slice(at + 1, marked.length))
  const highlighter = new Highlighter()
  highlighter.update(buffer, 0, 100)
  const completer = new Completer(buffer, highlighter)
  t.eqI32(`${name}: the count`, completer.complete(at), completer.count)
  t.eqStr(name, namesOf(completer), expected)
}

const checkFixture = (t: Suite): void => {
  const top = 'let counter = 0\nconst getCount = (): i32 => counter\n'
  check(t, 'cou offers counter', `${top}cou^`, 'counter')
  check(t, 'gC offers getCount', `${top}gC^`, 'getCount')
  check(t, 'c offers names, then words', `${top}c^`, 'counter const case class continue')
  check(t, 'nothing typed', `${top}^`, '')
  check(t, 'nothing typed after a space', `${top}cou ^`, '')
  check(t, 'before a word', `${top}^cou`, '')
  check(t, 'after a bracket', `${top}go(^`, '')
  check(t, 'an empty file', '^', '')
}

const checkSilent = (t: Suite): void => {
  const top = 'let counter = 0\n'
  check(t, 'a line comment', `${top}// cou^`, '')
  check(t, 'a block comment', `${top}/* cou^ */`, '')
  check(t, 'a block comment over lines', `${top}/*\ncou^\n*/`, '')
  check(t, 'after a comment', `${top}/* a */cou^`, 'counter')
  check(t, 'a string', `${top}x = "cou^"`, '')
  check(t, 'a string in single quotes', `${top}x = 'cou^'`, '')
  check(t, 'a string with no end', `${top}x = "cou^`, '')
  check(t, 'a template string', `${top}x = \`cou^\``, '')
  check(t, 'a template string over lines', `${top}x = \`\ncou^\n\``, '')
  check(t, 'the code in one', `${top}x = \`a\${cou^}\``, 'counter')
  check(t, 'a regular expression', `${top}x = /cou^/`, '')
  check(t, 'a number', 'let e1 = 0\nx = 1e^', '')
  check(t, 'a number in base 16', 'let c0 = 0\nx = 0xc^', '')
  check(t, 'a word that touches a number', 'let zed = 0\nx = 1z^', '')
  check(t, 'a word after a number', 'let zed = 0\nx = 1 z^', 'zed')
  check(t, 'lines in a comment and a template', '/*\ncobra\n*/ `\ncocoa\n`\nco^', 'const continue')
  check(t, 'names in a comment and a string', '// cobra\nlet x = "cocoa" + `cola`\nco^', 'const continue')
}

const checkOrder = (t: Suite): void => {
  check(t, 'the nearest first', 'v1 v2 v3 v^ v4 v5\nv6', 'v3 v4 v2 v5 v1 v6 void')
  check(t, 'the one before wins a tie', 'v1 v^ v2', 'v1 v2 void')
  check(t, 'each name once', 'v1 v2 v1 v^ v1 v2', 'v1 v2 void')
  check(t, 'over the lines', 'v1\n\n\nv2\nv^\n\nv3\n', 'v2 v3 v1 void')
  check(t, 'distance is from the ends', 'v_long v^    v2', 'v_long v2 void')
  check(t, 'every kind of name', 'class Vat {}\nVoid()\nV^', 'Void Vat')
  check(t, 'a type of the file is there once', 'let a: string\ns^', 'string switch')
  check(t, 'words, then types', 'u^', 'using u8 u32 u64 u16')
  check(t, 'a word that a word starts with', 'as^', 'async')
  check(t, 'a whole word', 'let counter = 0\ncounter^', '')
  check(t, 'a word of the language', 'in^', 'interface')
  check(t, 'a word that is called', 'getCount()\ngetC^()', 'getCount')
  check(t, 'a word in the file is no name', 'catch\nc^', 'const case class continue')
  check(t, 'a refused word in the file', 'let x: unknown = 1\nun^', 'unknown')
  check(t, 'a refused word that is not in it', 'un^', '')
  check(t, 'a letter that no word starts with', 'z^', '')
}

// Each word that a letter offers. One that the compiler refuses in every program is not among them.
const checkEachWord = (t: Suite): void => {
  const offered: string[] = []
  const letters = 'abcdefghijklmnopqrstuvwxyz'
  for (let i: i32 = 0; i < toI32(letters.length); i++) {
    const buffer = opened(t, letters.slice(i, i + 1))
    const highlighter = new Highlighter()
    highlighter.update(buffer, 0, 1)
    const completer = new Completer(buffer, highlighter)
    completer.complete(1)
    offered.push(namesOf(completer))
  }
  t.eqStr('the words of each letter', offered.join('|'),
    'as async await|break boolean|const case class continue|default do declare|else export extends enum|for function false from f64 f32|||if import implements interface i32 i64 i16 i8|||let||new null number|of|private public protected||return readonly|switch string|this true type|using u8 u32 u64 u16|void|while|||')
}

const checkMembers = (t: Suite): void => {
  const top = 'let counter = 0\n'
  check(t, 'after a dot', `${top}a.c^`, 'counter')
  check(t, 'after a dot and a line', `${top}a\n  .c^`, 'counter')
  check(t, 'after ?.', `${top}a?.c^`, 'counter')
  check(t, 'after ...', `${top}[...c^`, 'counter const case class continue')
  check(t, 'after a colon', `${top}a ? b : c^`, 'counter const case class continue')
  check(t, 'after a dot and a comment', `${top}a./* x */c^`, 'counter')
  check(t, 'after a dot, blanks and two comments', `${top}a. /* x */ /* y */ c^`, 'counter')
  check(t, 'after a dot and a comment that ends its line', `${top}a. // hi\nc^`, 'counter')
  check(t, 'after a dot and a comment over lines', `${top}a. /* x\n\n y */ c^`, 'counter')
  check(t, 'after ?. and a comment', `${top}a?. /* x */ c^`, 'counter')
  check(t, 'after ... and a comment', `${top}[... /* x */ c^`, 'counter const case class continue')
  check(t, 'after a comment that ends in a dot', `${top}/* x. */ c^`, 'counter const case class continue')
  check(t, 'after a line comment that ends in a dot', `${top}// x.\nc^`, 'counter const case class continue')
  check(t, 'after a number that ends in a dot', `${top}1. c^`, 'counter const case class continue')
  check(t, 'after text that ends in a dot', `${top}"."c^`, 'counter const case class continue')
}

const checkMatches = (t: Suite): void => {
  check(t, 'the case counts', 'Counter counter\nCo^', 'Counter')
  check(t, 'a small letter is not a capital', 'getCount\ngc^', '')
  check(t, 'a later part', 'getAllCounts\ngC^', 'getAllCounts')
  check(t, 'a part with no first letter', 'getAllCounts\nAC^', '')
  check(t, 'more of that part', 'getAllCounts getAllCats\ngCou^', 'getAllCounts')
  check(t, 'two parts', 'getAllCounts getAll\ngAC^', 'getAllCounts')
  check(t, 'parts out of order', 'getAllCounts\ngCA^', '')
  check(t, 'small letters and parts', 'getAllCounts\ngetAC^', 'getAllCounts')
  check(t, 'the first capital of several', 'getURLValue\ngV^', 'getURLValue')
  check(t, 'and of the rest', 'getURLValue\ngUV^', 'getURLValue')
  check(t, 'several in the middle', 'parseHTMLString\npS^', 'parseHTMLString')
  check(t, 'several in another', 'toJSONString\ntS^', 'toJSONString')
  check(t, 'a letter inside of several', 'getURLValue\ngL^', '')
  check(t, 'after an underscore', 'MAX_BYTES MAX_LINES\nMB^', 'MAX_BYTES')
  check(t, 'a capital that starts no part', 'MAX_BYTES\nMX^', '')
  check(t, 'a capital that is next', 'MAX_BYTES\nMAX^', 'MAX_BYTES')
  check(t, 'after a digit', 'utf8Array\nuA^', 'utf8Array')
  check(t, 'not the middle', 'recount\ncount^', '')
  check(t, 'longer than the name', 'coun\ncounte^', '')
  check(t, 'shorter than one before it', 'coun cxxxte\ncounte^', '')
  check(t, 'one that starts another', 'count counter\nco^', 'counter count const continue')
  check(t, 'the start of the word it is in', 'cou\nco^unter', 'cou const continue')
  check(t, 'a dollar', '$el el\n$^', '$el')
  check(t, 'letters that are not ASCII', 'été étang\nét^', 'étang été')
}

const checkWord = (t: Suite): void => {
  const buffer = opened(t, 'counter count\n  couple\n')
  const highlighter = new Highlighter()
  highlighter.update(buffer, 0, 100)
  const completer = new Completer(buffer, highlighter)
  completer.complete(19)
  t.eqStr('a cursor in a word', namesOf(completer), 'count counter')
  t.ok('takes the place of all of it', completer.from === 16 && completer.to === 22)
  t.eqI32('a length', completer.length(1), 7)
  t.ok('no length past the last', completer.length(2) === 0 && completer.length(-1) === 0)
  t.ok('a byte', completer.byteAt(0, 4) === 116 && completer.byteAt(1, 0) === 99)
  t.ok('no byte past the end', completer.byteAt(0, 5) === -1 && completer.byteAt(0, -1) === -1)
  t.ok('no byte past the last name', completer.byteAt(2, 0) === -1 && completer.byteAt(-1, 0) === -1)
  t.ok('no text past the last name', completer.text(2) === '' && completer.text(-1) === '')
  completer.complete(24)
  t.ok('a place with no word', completer.count === 0 && completer.from === 23 && completer.to === 23)
  t.ok('a place past the file', completer.complete(1000) === 0 && completer.complete(-5) === 0)
  t.ok('an edit', buffer.replace(0, 0, 'cousin ').isOk())
  highlighter.update(buffer, 0, 100)
  completer.complete(26)
  t.eqStr('a name that was typed since', namesOf(completer), 'count counter cousin')
}

const checkCaps = (t: Suite): void => {
  const lines: string[] = ['n^']
  for (let i: i32 = 0; i < 40; i++) {
    lines.push(`n${i}`)
  }
  const first: string[] = []
  for (let i: i32 = 0; i < MAX_NAMES; i++) {
    first.push(`n${i}`)
  }
  check(t, 'no more than it holds', lines.join('\n'), first.join(' '))
  lines[0] = 'n^'
  check(t, 'words fill what is left', lines.slice(0, 20).join('\n'), `${first.slice(0, 19).join(' ')} new`)

  const letters: string[] = ['z']
  for (let i: i32 = 1; i < NAME_BYTES; i++) {
    letters.push('a')
  }
  const longest = letters.join('')
  check(t, 'the longest name', `${longest}\nz^`, longest)
  check(t, 'a longer one is left out', `${longest}a zb\nz^`, 'zb')
  check(t, 'what is typed is longer', `${longest}\n${longest}a^`, '')
}

const checkArena = (t: Suite): void => {
  const lines: string[] = []
  for (let i: i32 = 0; i < 2000; i++) {
    lines.push(`const value${i} = value${i % 7} + ${i} // c`)
  }
  const buffer = opened(t, lines.join('\n'))
  const highlighter = new Highlighter()
  highlighter.update(buffer, 0, 100)
  const completer = new Completer(buffer, highlighter)
  const marked = Arena.mark()
  let count: i32 = 0
  for (let i: i32 = 0; i < 2000; i += 50) {
    count += completer.complete(buffer.lineStart(i) + 7)
  }
  t.ok('it finds names all over', count === 40 * MAX_NAMES)
  t.ok('a completion allocates nothing', Arena.mark() === marked)
}

export const main = (): i32 => {
  const t = new Suite('ui editor tokens names')
  checkFixture(t)
  checkSilent(t)
  checkOrder(t)
  checkEachWord(t)
  checkMembers(t)
  checkMatches(t)
  checkWord(t)
  checkCaps(t)
  checkArena(t)
  return t.done()
}
