// nish/ui/editor/tokens: the kind of each token, and each state that a line leaves to the next.
import { Suite } from 'nish/testing'
import { FIRST_STATE, LINE_TOKENS, LineTokens, lexLine, TokenKind } from 'nish/ui/editor/tokens'

const utf8Bytes = (text: string): u8[] => {
  const bytes = new Array<u8>(toI32(text.length))
  for (let i: i32 = 0; i < toI32(text.length) && i < toI32(bytes.length); i++) {
    bytes[i] = toU8(text.charCodeAt(i))
  }
  return bytes
}

const markOf = (kind: TokenKind): string => {
  switch (kind) {
    case TokenKind.Keyword:
      return 'keyword'
    case TokenKind.Type:
      return 'type'
    case TokenKind.Name:
      return 'name'
    case TokenKind.FunctionName:
      return 'function'
    case TokenKind.Number:
      return 'number'
    case TokenKind.String:
      return 'string'
    case TokenKind.Template:
      return 'template'
    case TokenKind.RegExp:
      return 'regexp'
    case TokenKind.Comment:
      return 'comment'
    case TokenKind.Punctuation:
      return ''
    default:
      return 'unknown'
  }
}

class Reader {
  state: u32 = FIRST_STATE
  readonly tokens: LineTokens = new LineTokens()

  // The tokens of one line that follows the last one, each with its kind before it.
  line(text: string): string {
    const { tokens } = this
    const bytes = utf8Bytes(text)
    const length = toI32(bytes.length)
    this.state = lexLine(bytes, 0, length, this.state, tokens)
    const shown: string[] = []
    for (let i: i32 = 0; i < tokens.count; i++) {
      const word = String.fromBytes(bytes, tokens.startOf(i), tokens.endOf(i))
      const mark = markOf(tokens.kindOf(i))
      shown.push(`${mark}${mark === '' ? '' : ':'}${word}`)
    }
    return shown.join(' ')
  }
}

// Reads a line of code that follows nothing.
const alone = (text: string): string => {
  const reader = new Reader()
  reader.state = 0
  return reader.line(text)
}

const checkKinds = (t: Suite): void => {
  t.eqStr('a declaration', alone('const a: i32 = 1'), 'keyword:const name:a : type:i32 = number:1')
  t.eqStr('a call', alone('go(b.to(1))'), 'function:go ( name:b . function:to ( number:1 ) )')
  t.eqStr('a class', alone('new Map<string, T>()'), 'keyword:new type:Map < type:string , type:T > ( )')
  t.eqStr('a constant', alone('MAX_A + B2'), 'name:MAX_A + name:B2')
  t.eqStr('a cast', alone('string(x) as u8'), 'function:string ( name:x ) keyword:as type:u8')
  t.eqStr('a member', alone('a.new a?.Of a.string'), 'name:a . keyword:new name:a ?. name:Of name:a . name:string')
  t.eqStr('names', alone('$a _b é漢 #c'), 'name:$a name:_b name:é漢 name:#c')
  t.eqStr(
    'numbers',
    alone('0 1_0 .5 1.5e-3 0xFFn 0b10 0o7 1e 2n'),
    'number:0 number:1_0 number:.5 number:1.5e-3 number:0xFFn number:0b10 number:0o7 number:1 name:e number:2n'
  )
  t.eqStr('strings', alone("'a\\'b' \"c\" 'd"), "string:'a\\'b' string:\"c\" string:'d")
  t.eqStr('comments', alone('a // b /* c'), 'name:a comment:// b /* c')
  t.eqStr('a block comment', alone('a /* b */ c'), 'name:a comment:/* b */ name:c')
  t.eqStr(
    'operators',
    alone('a ??= b >>>= c ... => ?? ++ ** <<= !== ~ @'),
    'name:a ??= name:b >>>= name:c ... => ?? ++ ** <<= !== ~ @'
  )
  t.eqStr('an optional member', alone('a?.b'), 'name:a ?. name:b')
  t.eqStr('a condition with a number', alone('a?.5:1'), 'name:a ? number:.5 : number:1')
  t.eqStr('unknown', alone('a \\ b'), 'name:a unknown:\\ name:b')
  t.eqStr('nothing', alone('  \t '), '')
}

// Words that the language reads in some places only.
const checkWords = (t: Suite): void => {
  t.eqStr('a type', alone('type A = B'), 'keyword:type type:A = type:B')
  t.eqStr('a name type', alone('type = from.of'), 'name:type = name:from . name:of')
  t.eqStr('from a file', alone("export { a } from 'b'"), "keyword:export { name:a } keyword:from string:'b'")
  t.eqStr('a resource', alone('using a = b'), 'keyword:using name:a = name:b')
  t.eqStr('a name using', alone('const using = 1'), 'keyword:const name:using = number:1')
  t.eqStr('one that is read', alone('using.a + using'), 'name:using . name:a + name:using')
  t.eqStr('a loop', alone('for (const of of from)'), 'keyword:for ( keyword:const name:of keyword:of name:from )')
}

// How many tokens are kept of a long line of `/` that start no regular expression.
const manyRegExps = (part: string): i32 => {
  const parts: string[] = []
  for (let i: i32 = 0; i < 100000; i++) {
    parts.push(part)
  }
  const reader = new Reader()
  reader.state = 0
  const bytes = utf8Bytes(parts.join(''))
  lexLine(bytes, 0, toI32(bytes.length), reader.state, reader.tokens)
  return reader.tokens.count
}

// Whether a `/` after a variable of this name divides it, so that the comment at the end of
// the line stays one: on its line, in an assignment, on the next line and after a comment.
const isDivided = (word: string): boolean => {
  const reader = new Reader()
  const next = '/ number:2 comment:// src/*'
  const isOnLine =
    alone(`const h = ${word} / 2 // matches src/*`) ===
    `keyword:const name:h = name:${word} / number:2 comment:// matches src/*`
  const isInPlace = alone(`${word} /= 2 // src/*`) === `name:${word} /= number:2 comment:// src/*`
  reader.line(`a = ${word}`)
  const isOnNext = reader.line('/ 2 // src/*') === next
  reader.line(`a = ${word} /* b */`)
  return isOnLine && isInPlace && isOnNext && reader.line('/ 2 // src/*') === next
}

const checkDivided = (t: Suite): void => {
  const words: string[] = [
    'abstract', 'as', 'async', 'await', 'catch', 'declare', 'delete', 'enum', 'finally', 'from', 'in', 'instanceof',
    'of', 'private', 'protected', 'public', 'readonly', 'static', 'try', 'type', 'typeof', 'using', 'var', 'yield',
  ]
  const others: string[] = []
  for (const word of words) {
    if (!isDivided(word)) {
      others.push(word)
    }
  }
  t.eqStr('a variable with the name of each keyword is divided', others.join(' '), '')
  t.eqStr('a comment is no division', alone('static /* a */ b'), 'keyword:static comment:/* a */ name:b')
  t.eqStr('nor is one to the end', alone('static // a'), 'keyword:static comment:// a')
  t.eqStr('a method of', alone('static of(a)'), 'keyword:static function:of ( name:a )')
  t.eqStr('a loop of brackets', alone('a of (b)'), 'name:a keyword:of ( name:b )')
  t.eqStr('and one after a keyword and a name', alone('static a of (b)'), 'keyword:static name:a keyword:of ( name:b )')
  t.eqStr('a cast', alone('readonly as i32'), 'keyword:readonly keyword:as type:i32')
  t.eqStr('a loop of async', alone('for (const async of a)'), 'keyword:for ( keyword:const name:async keyword:of name:a )')
  // The limits that the header names.
  t.eqStr('no operand starts with a stroke', alone('typeof /b/'), 'name:typeof / name:b /')
  const reader = new Reader()
  reader.line('a = 1')
  t.eqStr('in that starts a line', reader.line('in / 2 / 3'), 'keyword:in regexp:/ 2 / number:3')
  t.eqStr('as that starts a line', reader.line('as / 2 / 3'), 'name:as / number:2 / number:3')
  // A line is read from what the one before it left, and not from its last word.
  reader.line('a = static')
  t.eqStr('of after a line', reader.line('of (a)'), 'keyword:of ( name:a )')
  t.eqStr('in keeps its operand', alone('a in /b/'), 'name:a keyword:in regexp:/b/')
  t.eqStr('and so after a word', alone('async instanceof /b/'), 'keyword:async keyword:instanceof regexp:/b/')
}

// The kind of a word in a line that starts after a `}`, which ends an expression.
const kindIn = (reader: Reader, before: string, word: string, after: string): string => {
  reader.line('}')
  const kinds = `${reader.line(`${before}${word}${after}`)} `
  if (kinds.includes(`keyword:${word} `)) {
    return 'keyword'
  }
  return kinds.includes(`function:${word} `) ? 'function' : 'name'
}

// Checks one kind for `of` and `as` in each place, and names the first place that differs.
const checkPlaces = (t: Suite, name: string, befores: string[], afters: string[], kind: string): void => {
  const reader = new Reader()
  let wrong: string = ''
  for (const before of befores) {
    for (const after of afters) {
      for (const word of ['of', 'as']) {
        if (wrong === '' && kindIn(reader, before, word, after) !== kind) {
          wrong = `${before}${word}${after}`
        }
      }
    }
  }
  t.eqStr(name, wrong, '')
}

// Whether a line that follows another one starts with some kinds.
const startsWith = (reader: Reader, prior: string, line: string, kinds: string): boolean => {
  reader.line(prior)
  return reader.line(line).startsWith(kinds)
}

// Whether a line that follows another one has a kind in it.
const hasKind = (reader: Reader, prior: string, line: string, kind: string): boolean => {
  reader.line(prior)
  return reader.line(line).includes(kind)
}

// A loop's variable can have any of these names, and the `of` after it is the operator.
const checkLoops = (t: Suite): void => {
  const names = [
    'abstract', 'as', 'async', 'await', 'catch', 'declare', 'delete', 'enum', 'finally', 'from', 'in',
    'instanceof', 'of', 'private', 'protected', 'public', 'readonly', 'static', 'try', 'type', 'typeof',
    'using', 'var', 'yield', 'get', 'set', 'override', 'accessor',
  ]
  const reader = new Reader()
  let wrong: string = ''
  for (const start of ['const', 'let']) {
    for (const name of names) {
      for (const after of [' a', '(a)', ' (a)', '[a]', ' [a]']) {
        const line = `for (${start} ${name} of${after})`
        const kinds = `keyword:for ( keyword:${start} name:${name} keyword:of `
        if (wrong === '' && !startsWith(reader, '}', line, kinds)) {
          wrong = line
        }
      }
    }
  }
  t.eqStr('the of of a loop, and its variable', wrong, '')
}

// `of` and `as` beside a word, a comment or an operator that says what they are.
const checkNearby = (t: Suite): void => {
  t.eqStr('a cast of await', alone('await as i32'), 'keyword:await keyword:as type:i32')
  t.eqStr('a cast that is awaited', alone('await as as i32'), 'keyword:await name:as keyword:as type:i32')
  t.eqStr('the word typeof before of', alone('typeof of as i32'), 'keyword:typeof name:of keyword:as type:i32')
  t.eqStr('a cast of type', alone('type as i32'), 'name:type keyword:as type:i32')
  t.eqStr('a loop of using', alone('using of xs'), 'name:using keyword:of name:xs')
  t.eqStr('a type named of', alone('type of = i32'), 'keyword:type name:of = type:i32')
  t.eqStr('a generic type named T', alone('type T<A> = A'), 'keyword:type type:T < type:A > = type:A')
  t.eqStr('a variable named using', alone('using { a }'), 'name:using { name:a }')
  t.eqStr('a test of type', alone('type instanceof a'), 'name:type keyword:instanceof name:a')
  t.eqBool('a check of type', alone('type satisfies A').startsWith('name:type '), true)
  t.eqStr('an interface named of', alone('interface of {'), 'keyword:interface name:of {')
  t.eqStr('a loop after a member const', alone('a.const of (b)'), 'name:a . keyword:const keyword:of ( name:b )')
  t.eqStr('a loop after a member get', alone('a.get of (b)'), 'name:a . name:get keyword:of ( name:b )')
  t.eqStr('a loop after a pattern', alone('{ get } of (b)'), '{ name:get } keyword:of ( name:b )')
  t.eqStr('an object type', alone('type { a }'), 'keyword:type { name:a }')
  const reader = new Reader()
  let wrong: string = ''
  for (const line of ['override /* c */ of<T>(a: T)', 'get /* get */ of (a)']) {
    if (wrong === '' && hasKind(reader, '}', line, 'keyword:of')) {
      wrong = line
    }
  }
  t.eqStr('a method after a comment', wrong, '')
  wrong = ''
  for (const start of ['', 'if (b) ']) {
    for (const word of ['of', 'as', 'in', 'instanceof']) {
      const line = `${start}${word} /= 2 // by`
      if (wrong === '' && hasKind(reader, 'a = 1', line, 'regexp:')) {
        wrong = line
      }
    }
  }
  t.eqStr('a division that assigns', wrong, '')
  t.eqStr('one more of', alone('if (a) of++'), 'keyword:if ( name:a ) name:of ++')
  t.eqStr('a generic type named of', alone('type of<A> = A'), 'keyword:type name:of < type:A > = type:A')
  // More limits that the header names.
  t.eqStr('a method of after a brace', alone('} of(a)'), '} keyword:of ( name:a )')
  t.eqStr('a method as with a space', alone('get as (a)'), 'name:get keyword:as ( name:a )')
  t.eqStr('a method static', alone('static(a)'), 'keyword:static ( name:a )')
  t.eqStr('a class type', alone('class type {'), 'keyword:class keyword:type {')
  reader.line('for (const')
  t.eqStr('a loop on two lines', reader.line('await of a)'), 'keyword:await name:of name:a )')
  t.eqStr('as that ends a line', alone('(static as'), '( keyword:static name:as')
}

const checkMembers = (t: Suite): void => {
  const modifiers: string[] = [
    'abstract ', 'async ', 'declare ', 'private ', 'protected ', 'public ', 'public static ', 'readonly ', 'static ',
  ]
  const others: string[] = ['', 'accessor ', 'get ', 'override ', 'set ']
  const fields: string[] = ['<T>(a: T): T {', '?: i32', '!: i32', ': i32', ' = 1']
  checkPlaces(t, 'a method after a modifier', modifiers, ['(a: i32): i32 {'], 'function')
  checkPlaces(t, 'a generic method or a field', modifiers, fields, 'name')
  checkPlaces(t, 'a field that ends its line', modifiers, ['', ' // a', ' / 2'], 'name')
  checkPlaces(t, 'a method after a word that is no keyword', others, ['(a: i32): i32 {'], 'function')
  checkPlaces(t, 'a generic one or a field', others, fields, 'name')
  checkPlaces(t, 'a variable after a word that takes one', ['typeof ', 'await ', 'delete ', 'a = yield '], [' in a', ' [a]', ' < 3'], 'name')
  checkPlaces(t, 'one with the name that enum gives it', ['enum '], [' {'], 'name')
  const operands: string[] = [' a', ' [a]', ' "a"', " 'a'", ' `a`', ' {']
  checkPlaces(t, 'a word with its operand', ['readonly ', 'for (const async ', 'for (const get ', 'a '], operands, 'keyword')
  checkPlaces(t, 'one before a bracket', ['a '], [' (a)', ' <T>a'], 'keyword')
  checkPlaces(t, 'and one with no space', ['a ', '(a) ', 'a.get() '], ['(a)', '<T>a'], 'keyword')
  t.eqStr('and the cast of one', alone('typeof of as i32'), 'keyword:typeof name:of keyword:as type:i32')
  t.eqStr('a loop over a match', alone('a of /`/g'), 'name:a keyword:of regexp:/`/g')
  t.eqStr('and one after get', alone('for (const get of /`/g'), 'keyword:for ( keyword:const name:get keyword:of regexp:/`/g')
}

const checkRegExps = (t: Suite): void => {
  t.eqStr('a regular expression', alone('a = /[/]\\/b/gi'), 'name:a = regexp:/[/]\\/b/gi')
  t.eqStr('one after a word', alone('return /a/'), 'keyword:return regexp:/a/')
  t.eqStr('one after a not', alone('!/a/'), '! regexp:/a/')
  t.eqStr('a division', alone('a / b / c'), 'name:a / name:b / name:c')
  t.eqStr('one after a bracket', alone('(a) / b / c'), '( name:a ) / name:b / name:c')
  t.eqStr('one after this', alone('this / b / c'), 'keyword:this / name:b / name:c')
  t.eqStr('one after a step', alone('a++ / b / c'), 'name:a ++ / name:b / name:c')
  t.eqStr('one after a name that is there', alone('a! / b / c'), 'name:a ! / name:b / name:c')
  t.eqStr('one after a member that is a keyword', alone('a.default / 2 // b/*'), 'name:a . keyword:default / number:2 comment:// b/*')
  t.eqStr('with a quote behind it', alone('a.default / `b/c`'), 'name:a . keyword:default / template:`b/c`')
  t.eqStr('an optional one', alone('a?.class / b / c'), 'name:a ?. keyword:class / name:b / name:c')
  t.eqStr('behind a comment', alone('a. /* x */ case / b / c'), 'name:a . comment:/* x */ keyword:case / name:b / name:c')
  t.eqStr('a spread is no dot', alone('...new /b/'), '... keyword:new regexp:/b/')
  t.eqStr('a keyword behind a member', alone('a.b in /c/'), 'name:a . name:b keyword:in regexp:/c/')
  t.eqStr('one with no end', alone('= /a'), '= / name:a')
  t.eqStr('one that the class of another hid', alone('(/[(/a/'), '( / [ ( regexp:/a/')
  t.eqStr('one before a bracket', alone('(/[(/a/['), '( / [ ( regexp:/a/ [')
  t.eqStr('one behind many with no end', alone('(/[(/[(/[(/a/'), '( / [ ( / [ ( / [ ( regexp:/a/')
  // Reading the line to its end from each `/` takes many seconds here, and reading it once 10 ms.
  const from = Date.now()
  t.eqI32('many with no end are read once', manyRegExps('(/['), LINE_TOKENS)
  t.eqI32('and many with no bracket', manyRegExps('/\\'), LINE_TOKENS)
  t.ok('and soon', toF64(Date.now() - from) < 4000)
  t.eqStr('one that only a class ends', alone('(/[(/[/]'), '( / [ ( / [ / ]')
  const reader = new Reader()
  t.eqStr('a line that ends a value', reader.line('a'), 'name:a')
  t.eqStr('is divided by the next', reader.line('/ b / c'), '/ name:b / name:c')
  t.eqStr('one that does not', reader.line('='), '=')
  t.eqStr('is not', reader.line('/ b / c'), 'regexp:/ b / name:c')
  t.eqStr('a dot that ends a line', reader.line('a.'), 'name:a .')
  t.eqStr('is before the keyword of the next', reader.line('case / b / c'), 'keyword:case / name:b / name:c')
  t.eqStr('one before a comment', reader.line('a. // b'), 'name:a . comment:// b')
  t.eqStr('and an empty line', reader.line(''), '')
  t.eqStr('and a comment over lines', reader.line('/* c'), 'comment:/* c')
  t.eqStr('that ends', reader.line('d */'), 'comment:d */')
  t.eqStr('is too', reader.line('case'), 'keyword:case')
  t.eqStr('and a line after that divides', reader.line('/ b / c'), '/ name:b / name:c')
  t.eqStr('a keyword that is no member', reader.line('case'), 'keyword:case')
  t.eqStr('is before a value', reader.line('/ b / c'), 'regexp:/ b / name:c')
}

const checkStates = (t: Suite): void => {
  const reader = new Reader()
  t.eqStr('the first line', reader.line('#!/bin/a'), 'comment:#!/bin/a')
  t.eqStr('only the first', reader.line('#!/bin/a'), 'unknown:#!/bin/a')
  t.eqStr('a comment opens', reader.line('a /* b'), 'name:a comment:/* b')
  t.eqStr('and goes on', reader.line('const'), 'comment:const')
  t.eqStr('over an empty line', reader.line(''), '')
  t.eqStr('and closes', reader.line('c */ d'), 'comment:c */ name:d')
  t.eqStr('a string goes on', reader.line("= 'a\\"), "= string:'a\\")
  t.eqStr('to its quote', reader.line("b' + c"), "string:b' + name:c")
  t.eqStr('one with the other quote', reader.line('= "a\\'), '= string:"a\\')
  t.eqStr('too', reader.line("b'\" + c"), "string:b'\" + name:c")
  t.eqStr('one that is not carried', reader.line("= 'a"), "= string:'a")
  t.eqStr('ends with its line', reader.line('b'), 'name:b')
  t.eqStr('one before an empty line', reader.line("= 'a\\"), "= string:'a\\")
  t.eqStr('ends', reader.line(''), '')
  t.eqStr('there', reader.line('b'), 'name:b')
  t.eqStr('a template opens', reader.line('= `a $'), '= template:`a $')
  t.eqStr('has code', reader.line('b${ {'), 'template:b ${ {')
  t.eqStr('over a line', reader.line('c: `d${1}` } + 2'), 'name:c : template:`d ${ number:1 } template:` } + number:2')
  t.eqStr('and closes', reader.line('}e` + f'), '} template:e` + name:f')
  t.eqStr('one with an escape', reader.line('`\\${a}\\`` b'), 'template:`\\${a}\\`` name:b')
  t.eqStr('a brace that closes nothing', reader.line('} a'), '} name:a')
  t.ok('leaves the state of a name', reader.state === 64)
}

// What a state holds, and what it does not.
const checkDepth = (t: Suite): void => {
  const reader = new Reader()
  let isKept = true
  for (let i: i32 = 0; i < 7; i++) {
    isKept = isKept && reader.line('`${ {{{{{{{') === 'template:` ${ { { { { { { {'
  }
  t.ok('seven levels of seven braces are kept', isKept)
  for (let i: i32 = 0; i < 7; i++) {
    isKept = isKept && reader.line('}}}}}}} }`') === '} } } } } } } } template:`'
  }
  t.ok('and closed', isKept && reader.state === 64)

  const levels = new Reader()
  for (let i: i32 = 0; i < 7; i++) {
    levels.line('`${')
  }
  t.eqStr('an eighth level is read', levels.line('`${ a'), 'template:` ${ name:a')
  t.eqStr('on its line', levels.line('}` b'), 'unknown:}` b')
  t.eqStr('and what follows is plain', levels.line('const /* '), 'unknown:const /* ')

  const closed = new Reader()
  for (let i: i32 = 0; i < 7; i++) {
    closed.line('`${')
  }
  t.eqStr('one that its line closes', closed.line('`${ a }`'), 'template:` ${ name:a } template:`')
  t.eqStr('loses nothing', closed.line('}`'), '} template:`')

  const braces = new Reader()
  braces.line('`${ {{{{{{{{')
  t.eqStr('an eighth brace is too many', braces.line('a'), 'unknown:a')
  const plain = new Reader()
  plain.line('{{{{{{{{{{')
  t.eqStr('outside of a template it is not', plain.line('a'), 'name:a')

  t.eqStr('sixty-four levels on a line', repeated('`${', 64), 'read')
  t.eqStr('one more is plain', repeated('`${', 65), 'plain')
}

// Whether a line of a repeated text ends in a token that is unknown.
const repeated = (part: string, count: i32): string => {
  const reader = new Reader()
  const parts: string[] = []
  for (let i: i32 = 0; i < count; i++) {
    parts.push(part)
  }
  reader.line(parts.join(''))
  return reader.tokens.kindOf(reader.tokens.count - 1) === TokenKind.Unknown ? 'plain' : 'read'
}

const checkTokens = (t: Suite): void => {
  const tokens = new LineTokens()
  const bytes = new Array<u8>(LINE_TOKENS + 1)
  bytes.fill(59)
  t.eqI32('a line with no tokens has none at a place', tokens.indexAt(0), -1)
  lexLine(bytes, 0, LINE_TOKENS, 0, tokens)
  t.ok('a line as long as is kept', tokens.count === LINE_TOKENS && !tokens.isCut)
  lexLine(bytes, 0, LINE_TOKENS + 1, 0, tokens)
  t.ok('a longer one is cut', tokens.count === LINE_TOKENS && tokens.isCut)
  const line = utf8Bytes('ab  c(')
  lexLine(line, 0, toI32(line.length), 0, tokens)
  t.ok('the next is not', tokens.count === 3 && !tokens.isCut)
  t.eqI32('the token at a place', tokens.indexAt(1), 0)
  t.eqI32('at the end of one', tokens.indexAt(2), 0)
  t.eqI32('between two', tokens.indexAt(3), -1)
  t.eqI32('where one starts at the end of another', tokens.indexAt(5), 2)
  t.eqI32('at the end', tokens.indexAt(6), 2)
  t.eqI32('past it', tokens.indexAt(7), -1)
  t.eqI32('before the line', tokens.indexAt(-1), -1)
  t.eqI32('a token the line does not have', tokens.startOf(3) + tokens.endOf(3) + tokens.startOf(-1), 0)
  t.ok('has no kind', tokens.kindOf(3) === TokenKind.Unknown && tokens.kindOf(-1) === TokenKind.Unknown)
  lexLine(line, 4, 5, 0, tokens)
  t.ok('a part of the bytes', tokens.count === 1 && tokens.startOf(0) === 4 && tokens.endOf(0) === 5)
  t.ok('is of its own kind', tokens.kindOf(0) === TokenKind.Name)
  lexLine(line, -5, 100, 0, tokens)
  t.eqI32('a line out of the bytes is what they have', tokens.count, 3)
}

export const main = (): i32 => {
  const t = new Suite('ui editor tokens')
  checkKinds(t)
  checkWords(t)
  checkRegExps(t)
  checkDivided(t)
  checkMembers(t)
  checkLoops(t)
  checkNearby(t)
  checkStates(t)
  checkDepth(t)
  checkTokens(t)
  return t.done()
}
