// nish/ui/editor/expand: each step selects the next larger thing, and shrink goes back.
import { Suite } from 'nish/testing'
import { makeBuffer, Selection, TextBuffer } from 'nish/ui/editor/buffer'
import { Expander, SHRINK_STEPS } from 'nish/ui/editor/expand'
import { Highlighter } from 'nish/ui/editor/tokens'

const opened = (t: Suite, text: string): TextBuffer => {
  const made = makeBuffer(text)
  if (made.isErr()) {
    t.ok('a text opens', false)
    return new TextBuffer()
  }
  return made.value
}

// The text between the marks.
const partsOf = (marked: string): string[] => {
  const parts: string[] = []
  let from: i32 = 0
  for (let i: i32 = 0; i < toI32(marked.length); i++) {
    if (toI32(marked.charCodeAt(i)) === 94) {
      parts.push(marked.slice(from, i))
      from = i + 1
    }
  }
  parts.push(marked.slice(from, marked.length))
  return parts
}

// Checks what each step selects, up to `count` of them, and that shrink goes back through the
// same ones. The selection is what the two `^` are round, or a cursor at a single one.
const check = (t: Suite, name: string, marked: string, count: i32, expected: string): void => {
  const parts = partsOf(marked)
  const buffer = opened(t, parts.join(''))
  const highlighter = new Highlighter()
  highlighter.update(buffer, 0, 100)
  const expander = new Expander(buffer, highlighter)
  const selection = new Selection()
  if (parts.length > 1) {
    const from = toI32(parts[0].length)
    selection.select(from, parts.length > 2 ? from + toI32(parts[1].length) : from)
  }
  const starts: i32[] = [selection.start()]
  const ends: i32[] = [selection.end()]
  const texts: string[] = []
  for (let i: i32 = 0; i < count && expander.expand(selection); i++) {
    starts.push(selection.start())
    ends.push(selection.end())
    texts.push(buffer.slice(selection.start(), selection.end()))
  }
  t.eqStr(name, texts.join(' ~ '), expected)
  let isBack = true
  for (let i: i32 = toI32(starts.length) - 2; i >= 0; i--) {
    isBack = expander.shrink(selection) && isBack
    if (i < toI32(starts.length) && i < toI32(ends.length)) {
      isBack = isBack && selection.start() === starts[i] && selection.end() === ends[i]
    }
  }
  t.ok(`${name}: and back`, isBack && !expander.shrink(selection))
}

const FUNCTION: string =
  'let z = 0\nconst sum = (list: i32[]): i32 => {\n  let all = 0\n  for (const one of list) {\n    all += o^ne * 2\n  }\n  return all\n}\nsum([1])\n'

const checkFixture = (t: Suite): void => {
  check(
    t,
    'a word, its expression, the lines and the blocks',
    FUNCTION,
    20,
    [
      'one',
      'one * 2',
      '    all += one * 2',
      '{\n    all += one * 2\n  }',
      '  for (const one of list) {\n    all += one * 2\n  }',
      '  let all = 0\n  for (const one of list) {\n    all += one * 2\n  }\n  return all',
      '{\n  let all = 0\n  for (const one of list) {\n    all += one * 2\n  }\n  return all\n}',
      'const sum = (list: i32[]): i32 => {\n  let all = 0\n  for (const one of list) {\n    all += one * 2\n  }\n  return all\n}',
      partsOf(FUNCTION).join(''),
    ].join(' ~ '),
  )
  check(
    t,
    'arguments, their brackets and the call',
    'x = run(1, a.b(c^c + 1)[0], 2)',
    20,
    'cc ~ cc + 1 ~ (cc + 1) ~ a.b(cc + 1)[0] ~ 1, a.b(cc + 1)[0], 2 ~ (1, a.b(cc + 1)[0], 2) ~ run(1, a.b(cc + 1)[0], 2) ~ x = run(1, a.b(cc + 1)[0], 2)',
  )
  check(t, 'the example of the module', 'go(a.^b + 1, c)\n', 3, 'b ~ a.b ~ a.b + 1')
}

const checkWords = (t: Suite): void => {
  check(t, 'a cursor before a word', 'a + ^bc', 1, 'bc')
  check(t, 'a cursor behind a word', 'a + bc^', 1, 'bc')
  check(t, 'a cursor between a word and an operator', 'ab^+ c', 1, 'ab')
  check(t, 'a cursor behind an operator takes the line', 'x = a +^ b', 1, 'x = a + b')
  check(t, 'a cursor in blanks takes the line', '  a  ^  b  ', 1, '  a    b  ')
  check(t, 'a cursor on an empty line takes the text', 'a\n^\nb', 1, 'a\n\nb')
  check(t, 'part of a word', 'a + b^c^d', 1, 'bcd')
  check(t, 'parts of two words', 'x = a^b + c^d - 1', 2, 'ab + cd ~ ab + cd - 1')
  check(t, 'two ends that are whole', 'x = ^ab + cd^ - 1', 1, 'ab + cd - 1')
  check(t, 'an operator takes the line', 'x = a ^+^ b', 1, 'x = a + b')
  check(t, 'a word in a string', 'x = "one t^wo"', 3, 'two ~ one two ~ "one two"')
  check(t, 'a blank in a string', 'x = "one ^ two"', 2, 'one  two ~ "one  two"')
  check(t, 'a string that is not closed', "x = 'one t^wo", 3, "two ~ one two ~ 'one two")
  check(t, 'a quote of another kind in one', `x = "'t^wo'"`, 3, `two ~ 'two' ~ "'two'"`)
  check(t, 'a string that ends in another quote', `x = 't^wo"`, 2, `two ~ two"`)
  check(t, 'a string from the line before', "x = 'a \\\nt^wo'", 3, "two ~ a \\\ntwo ~ 'a \\\ntwo'")
  check(t, 'one in double quotes', 'x = "a \\\nt^wo \\\nb" + c', 4, 'two ~ two \\ ~ a \\\ntwo \\\nb ~ "a \\\ntwo \\\nb"')
  check(t, 'from its first line', "x = 'a^b \\\ntwo' + c", 4, "ab ~ ab \\ ~ ab \\\ntwo ~ 'ab \\\ntwo'")
  check(t, 'one with an end of two bytes', "x = 'a \\\r\nt^wo'", 3, "two ~ a \\\r\ntwo ~ 'a \\\r\ntwo'")
  check(t, 'one beside another', "x = 'a \\\nb' + 'c \\\nt^wo'", 3, "two ~ c \\\ntwo ~ 'c \\\ntwo'")
  check(t, 'one that no quote ends', "x = 'a \\\nt^wo\nb", 3, "two ~ a \\\ntwo ~ 'a \\\ntwo")
  check(t, 'an empty string', 'x = "^"', 1, '""')
  check(t, 'a word in a comment', 'x // one t^wo\ny', 3, 'two ~ // one two ~ x // one two')
  check(t, 'a word in a comment of two lines', '/* a\n b^c */ d', 4, 'bc ~  bc */ ~ /* a\n bc */ ~ /* a\n bc */ d')
  check(t, 'in the middle of three', 'x\n/* one\n t^wo\n three */\ny', 4, 'two ~  two ~ /* one\n two\n three */ ~ x\n/* one\n two\n three */\ny')
  check(t, 'in the first of three', '/* o^ne\n two\n three */\ny', 3, 'one ~ /* one ~ /* one\n two\n three */')
  check(t, 'with an empty line in it', '/* one\n\n t^wo\n\n three */\ny', 3, 'two ~  two ~ /* one\n\n two\n\n three */')
  check(t, 'on an empty line of one', '/* one\n^\n three */\ny', 2, '/* one\n\n three */ ~ /* one\n\n three */\ny')
  check(t, 'one with ends of two bytes', '/* one\r\n t^wo */\r\ny', 3, 'two ~  two */ ~ /* one\r\n two */')
  check(t, 'one beside another', '/* a\n */\n/* b\n t^wo */', 3, 'two ~  two */ ~ /* b\n two */')
  check(t, 'one that nothing ends', 'x\n/* one\n t^wo\n', 3, 'two ~  two ~ /* one\n two')
  check(t, 'after the lines of an open one', 'x = 1\n/* one\n two\n\n^', 2, '/* one\n two\n\n ~ x = 1\n/* one\n two\n\n')
  check(t, 'on an empty line of an open one', 'x = 1\n/* one\n two\n^\n', 2, '/* one\n two\n ~ x = 1\n/* one\n two\n\n')
  check(t, 'from an open one to its end', 'x = 1\n/* one\n t^wo\n\n^', 2, ' two\n\n ~ /* one\n two\n\n')
  check(t, 'from the last line of one to the end', 'x\n/* a\n b^c */\n\n^', 2, ' bc */\n\n ~ x\n/* a\n bc */\n\n')
  check(t, 'after one that is closed', 'x = 1\n/* one */\n\n^', 1, 'x = 1\n/* one */\n\n')
  check(t, 'two words on two lines of one', 'x /* o^ne\n t^wo */ y', 2, '/* one\n two */ ~ x /* one\n two */ y')
  check(t, 'a regular expression', 'x = /ab^c+/g', 2, 'abc ~ /abc+/g')
  check(t, 'the whole text stays', '^abc^', 1, '')
  check(t, 'an empty text stays', '^', 1, '')
}

const checkExpressions = (t: Suite): void => {
  check(t, 'a member, a call and an index', 'x = a.b^b(1)[2].c', 2, 'bb ~ a.bb(1)[2].c')
  check(t, 'a keyword after a dot', 'x = a.n^ew.b', 2, 'new ~ a.new.b')
  check(t, 'an optional one', 'x = a?.b^b ?? c', 3, 'bb ~ a?.bb ~ a?.bb ?? c')
  check(t, 'a member that is not typed yet', 'x = a^a.\n}', 2, 'aa ~ x = aa.')
  check(t, 'a call on the next line is another statement', 'a^a\n(b)', 2, 'aa ~ aa\n(b)')
  check(t, 'and so is the one before', 'a\n(b^b)', 3, 'bb ~ (bb) ~ a\n(bb)')
  check(t, 'with a line before it', 'c\na\n(b^b)', 3, 'bb ~ (bb) ~ c\na\n(bb)')
  check(t, 'a chain over lines', 'x = a\n  .b^b()\n  .c()', 2, 'bb ~ a\n  .bb()\n  .c()')
  check(t, 'with a comment in it', 'x = a // one\n  .b^b()', 2, 'bb ~ a // one\n  .bb()')
  check(t, 'words before an operand', 'x = await new A^a(1).b, c', 3, 'Aa ~ Aa(1).b ~ await new Aa(1).b')
  check(t, 'words between operands', 'return a^a instanceof B && !c;', 2, 'aa ~ aa instanceof B && !c')
  check(t, 'a sign before', 'x = -a^a * -1', 2, 'aa ~ -aa * -1')
  check(t, 'a sign between', 'x = b -a^a', 2, 'aa ~ b -aa')
  check(t, 'a sign after a bracket', 'x = f() -a^a', 2, 'aa ~ f() -aa')
  check(t, 'a step after', 'x = b + a^a++', 3, 'aa ~ aa++ ~ b + aa++')
  check(t, 'a step before', 'x = b + --a^a', 2, 'aa ~ b + --aa')
  check(t, 'a step on the next line', 'a^a\n++b', 2, 'aa ~ aa\n++b')
  check(t, 'not null', 'x = b!.a^a! + 1', 3, 'aa ~ b!.aa! ~ b!.aa! + 1')
  check(t, 'a not', 'if (!a^a) {', 3, 'aa ~ !aa ~ (!aa)')
  check(t, 'a choice', 'x = a ? b^b + 1 : c', 3, 'bb ~ bb + 1 ~ x = a ? bb + 1 : c')
  check(t, 'each assignment', 'a = b^b + 1 === 2', 3, 'bb ~ bb + 1 === 2 ~ a = bb + 1 === 2')
  check(t, 'one with an operator', 'b^b >>>= 1', 2, 'bb ~ bb >>>= 1')
  check(t, 'an arrow', 'x = (a) => b^b + 1', 2, 'bb ~ bb + 1')
  check(t, 'a spread', 'f(...a^a.b, 1)', 3, 'aa ~ aa.b ~ ...aa.b, 1')
  check(t, 'two operands in a row', 'a b^b c', 2, 'bb ~ a bb c')
  check(t, 'a word that is no operand', 'return^ a', 2, 'return ~ return a')
  check(t, 'a comparison', 'x = a^a < b && c > d', 2, 'aa ~ aa < b && c > d')
  check(t, 'and the one behind it', 'x = a >= 1 << d^d', 2, 'dd ~ a >= 1 << dd')
  check(t, 'type arguments', 'x = new M^m<string, i32[]>(1)', 3, 'Mm ~ Mm<string, i32[]>(1) ~ new Mm<string, i32[]>(1)')
  check(t, 'two levels of them', 'x = a.f<A<B>>(1).b^b', 2, 'bb ~ a.f<A<B>>(1).bb')
  check(t, 'one of them', 'x = f<A, m.B^b>(1)', 3, 'Bb ~ m.Bb ~ x = f<A, m.Bb>(1)')
  check(t, 'with an arrow', 'x = b^b<(a: A) => B>(1)', 2, 'bb ~ bb<(a: A) => B>(1)')
  check(t, 'a sign that is none of them', 'x = a^a<b; c', 2, 'aa ~ x = aa<b; c')
  check(t, 'and one that closes none', 'a; b>c^c', 2, 'cc ~ a; b>cc')
  check(t, 'a block is not an operand', 'if (a) {}\n-b^b', 2, 'bb ~ -bb')
}

// Selections of more than one token, and what stops an expression at each end.
const checkEnds = (t: Suite): void => {
  check(t, 'a selection from an assignment', 'x ^= b^ + c', 1, 'x = b + c')
  check(t, 'from an operator', 'x ^* b^ + c', 1, 'x * b + c')
  check(t, 'from a dot', 'x = a^.b^ + c', 1, 'x = a.b + c')
  check(t, 'from a closing bracket', 'x = f(a^) + b^ + c', 1, 'x = f(a) + b + c')
  check(t, 'from the end of type arguments', 'x = new A<B^>(1)^.c + d', 1, 'x = new A<B>(1).c + d')
  check(t, 'from a comment', 'x = a ^/* c */ + b^ + c', 1, 'x = a /* c */ + b + c')
  check(t, 'with a blank before it', 'x =^ a^ + b', 1, 'x = a + b')
  check(t, 'with a blank behind it', 'x = ^a ^+ b', 1, 'x = a + b')
  check(t, 'up to a comma', 'f(^a,^ b, c)', 1, 'a, b, c')
  check(t, 'a keyword after a spread', 'f(...n^ew A(1), 2)', 2, 'new ~ new A(1)')
  check(t, 'a spread is no dot', 'f(1, x ...b^b)', 2, 'bb ~ 1, x ...bb')
  check(t, 'not equal', 'f(1, a^a !== b)', 2, 'aa ~ aa !== b')
  check(t, 'a line that starts with a parenthesis', 'a^a\n(b)\nc', 2, 'aa ~ aa\n(b)\nc')
  check(t, 'a block after an operand', 'class A extends B^b {\n}', 2, 'Bb ~ class A extends Bb {')
  check(t, 'a bracket after an operator', 'x = a^a +<T>(b)', 2, 'aa ~ x = aa +<T>(b)')
  check(t, 'type arguments of nothing', 'y = <B>(c^c)', 3, 'cc ~ (cc) ~ y = <B>(cc)')
  check(t, 'a call of what is not null', 'x = f!(a^a)', 3, 'aa ~ (aa) ~ f!(aa)')
  check(t, 'a not after a bracket', 'if (b) !(a^a)', 3, 'aa ~ (aa) ~ !(aa)')
  check(t, 'two operators in a row', 'x = y * / b^b', 2, 'bb ~ x = y * / bb')
  check(t, 'a sign that starts the text', '-b^b, c', 2, 'bb ~ -bb')
  check(t, 'a greater than with no blanks', 'x = a^a>b>(c), d', 2, 'aa ~ x = aa>b>(c), d')
  check(t, 'a semicolon in type arguments', 'x = a^a<b; c>(d), e', 2, 'aa ~ x = aa<b; c>(d), e')
  check(t, 'and from behind them', 'x = a<b; c>(d^d).e', 3, 'dd ~ (dd) ~ (dd).e')
  check(t, 'a byte that is no type', 'x = a^a<\\>(1), e', 2, 'aa ~ x = aa<\\>(1), e')
  check(t, 'the blank before a word in a string', 'x = "one^ t^wo"', 1, ' two')
  check(t, 'the blank behind one', 'x = "o^ne ^two"', 1, 'one ')
  check(t, 'a word where nothing is known', 'x = `${{{{{{{{{\na b^b c', 1, 'bb')
}

const checkTemplates = (t: Suite): void => {
  check(t, 'an expression in a template', 'x = `a ${b + c^c} d` + e', 5, 'cc ~ b + cc ~ ${b + cc} ~ `a ${b + cc} d` ~ `a ${b + cc} d` + e')
  check(t, 'two in one', 'x = `${b, c^c}`', 2, 'cc ~ b, cc')
  check(t, 'the text before it', 'x = `a^a ${b} d`', 2, 'aa ~ aa ')
  check(t, 'and the whole of it', 'x = `a^a ${b} d` + 1', 4, 'aa ~ aa  ~ `aa  ~ `aa ${b} d`')
  check(t, 'an expression that starts a line', 'x = `a^a\n${b} d` + 1', 3, 'aa ~ `aa ~ `aa\n${b} d`')
  check(t, 'quotes in one', "x = `${a}'t^wo'${b}`", 2, "two ~ 'two'")
  check(t, 'the last line of one', 'x = `a\nb^b c`', 2, 'bb ~ bb c')
  check(t, 'a member of one with text at its end', 'x = `a ${b} d`.c^c', 2, 'cc ~ `a ${b} d`.cc')
  check(t, 'of one that ends at the start of a line', 'x = `a ${b}\n`.c^c', 2, 'cc ~ `a ${b}\n`.cc')
  check(t, 'of one behind that', 'x = `a\n` + `b`.c^c', 2, 'cc ~ `b`.cc')
  check(t, 'a bracket in the text of one', 'x = f(`${a}(`).c^c', 2, 'cc ~ f(`${a}(`).cc')
  check(t, 'a tag', 'x = f.g`a ${b^b}`.c', 3, 'bb ~ ${bb} ~ f.g`a ${bb}`.c')
  check(t, 'a member of one', 'x = `a ${b}`.c^c', 2, 'cc ~ `a ${b}`.cc')
  check(t, 'one over two lines', 'x = `a\n${b}`.c^c', 2, 'cc ~ `a\n${b}`.cc')
}

const checkBrackets = (t: Suite): void => {
  check(t, 'the nearest of three kinds', '{ [ (a^a; b) ] }', 5, 'aa ~ aa; b ~ (aa; b) ~ [ (aa; b) ] ~ { [ (aa; b) ] }')
  check(t, 'an object', 'x = { a: 1, b^b: 2 }', 3, 'bb ~ a: 1, bb: 2 ~ { a: 1, bb: 2 }')
  check(t, 'empty brackets', 'f( ^ )', 1, '(  )')
  check(t, 'one that is not closed is looked past', 'f(a, [b^b; c)', 3, 'bb ~ a, [bb; c ~ (a, [bb; c)')
  check(t, 'one that closes too early is looked past', 'x(a (b^ c) d^)', 2, 'a (b c) d ~ (a (b c) d)')
  check(t, 'a line with one that is not closed', 'a\ny = [ ( ^ ^b\nlonger text\n]\nc', 2, 'y = [ (  b ~ y = [ (  b\nlonger text\n]')
  check(t, 'and with one that closes nothing', 'a\nb ) c^ ^\nd', 2, 'b ) c  ~ a\nb ) c \nd')
  check(t, 'lines with a block that starts in them', 'a\nif ^(b) {^\n  c\n}\nd', 2, 'if (b) { ~ if (b) {\n  c\n}')
  check(t, 'lines with a block that ends in them', 'a\nif (b) {\n  c\n^}\ne^\nd', 1, 'if (b) {\n  c\n}\ne')
  check(t, 'lines with a block in another', '{\n^  if (a) {^\n    b\n  }\n  c\n}', 1, '  if (a) {\n    b\n  }')
  check(t, 'lines with a block and its else', 'a\nif ^(b) {^\n  c\n} else {\n  d\n}\ne', 2, 'if (b) { ~ if (b) {\n  c\n} else {\n  d\n}')
  check(t, 'an else', 'a\nif (b) {\n  c\n^} else {^\n  d\n}\ne', 1, 'if (b) {\n  c\n} else {\n  d\n}')
}

const checkShrink = (t: Suite): void => {
  const buffer = opened(t, 'x = (((a))) + 1')
  const highlighter = new Highlighter()
  highlighter.update(buffer, 0, 10)
  const expander = new Expander(buffer, highlighter)
  const selection = new Selection()
  selection.select(8, 7)
  t.ok('nothing to go back to', !expander.shrink(selection))
  t.ok('a backward selection grows', expander.expand(selection))
  t.ok('and goes back', expander.shrink(selection))
  t.ok('to a backward one', selection.anchor === 8 && selection.head === 7)
  expander.expand(selection)
  selection.place(0)
  t.ok('not after the selection moved', !expander.shrink(selection))
  t.ok('a step from there', expander.expand(selection) && expander.shrink(selection))
  t.ok('is all that it goes back', !expander.shrink(selection) && selection.end() === 0)

  const brackets: string[] = []
  for (let i: i32 = 0; i < 161; i++) {
    brackets.push(i < 80 ? '(' : i === 80 ? 'a' : ')')
  }
  const many = opened(t, brackets.join(''))
  highlighter.update(many, 0, 10)
  const deep = new Expander(many, highlighter)
  selection.place(80)
  let steps: i32 = 0
  while (deep.expand(selection)) {
    steps += 1
  }
  t.eqI32('a step for each bracket and one for the name', steps, 81)
  steps = 0
  while (deep.shrink(selection)) {
    steps += 1
  }
  t.eqI32('it goes back as far as it says', steps, SHRINK_STEPS)
  t.eqI32('and forgets the oldest', selection.end() - selection.start(), 33)

  selection.place(80)
  let isFree = true
  for (let i: i32 = 0; i < 100; i++) {
    const marked = Arena.mark()
    deep.expand(selection)
    if (i % 3 === 2) {
      deep.shrink(selection)
    }
    isFree = isFree && Arena.mark() === marked
  }
  t.ok('a step allocates nothing', isFree)
}

// Checks that no step from the `^` up to the whole text allocates, nor one back.
const checkFree = (t: Suite, name: string, marked: string): void => {
  const parts = partsOf(marked)
  const buffer = opened(t, parts.join(''))
  const highlighter = new Highlighter()
  highlighter.update(buffer, 0, 100)
  const expander = new Expander(buffer, highlighter)
  const selection = new Selection()
  selection.place(toI32(parts[0].length))
  const before = Arena.mark()
  let steps: i32 = 0
  while (steps < 100 && expander.expand(selection)) {
    steps += 1
  }
  const isWhole = selection.start() === 0 && selection.end() === buffer.length()
  while (expander.shrink(selection)) {
    // Back to the cursor.
  }
  const isFree = Arena.mark() === before
  t.ok(`${name}: up to the whole text`, isWhole && steps > 2)
  t.ok(`${name}: allocates nothing`, isFree)
}

const checkArena = (t: Suite): void => {
  checkFree(t, 'a template', 'x = f(`a ${b + c^c}\n d` + e)\ny')
  checkFree(t, 'a string', 'x = "one t^wo" + 1\ny')
  checkFree(t, 'a string over lines', "x = 'a \\\nt^wo' + 1\ny")
  checkFree(t, 'a comment over lines', 'x /* a\n\nb^c */\ny')
  checkFree(t, 'a type argument', 'x = f<A, m.B^b>(1)\ny')
  checkFree(t, 'type arguments', 'x = new M^m<A<B>>(1).c\ny')
  checkFree(t, 'a block', FUNCTION)
  checkFree(t, 'an end of two bytes', 'if (a) {\r\n  b^b = 1\r\n}\r\ny')
  checkFree(t, 'letters that are not ASCII', 'x = "é 😀" + ét^é\ny')
}

const piecesOf = (): string[] => [
  '(', ')', '[', ']', '{', '}', '${', '`', '"', "'", '<', '>', '>>', '.', '...', '?.', '+', '-', '++', '!',
  ' ', '\n', '\n', ', ', '; ', ' = ', '=>', 'a', 'b1', 'é', 'new ', ' as ', '1.5', '//', '/*', '*/', '/', '\\',
]

// A text of random pieces parses hardly ever. Whatever it holds, each step is larger than the
// one before, and the last is the file.
const checkRandom = (t: Suite): void => {
  const pieces = piecesOf()
  let state: u32 = 7
  let isLarger = true
  let isBack = true
  let isWhole = true
  let steps: i32 = 0
  for (let round: i32 = 0; round < 400; round++) {
    const parts: string[] = []
    for (let i: i32 = 0; i < 60; i++) {
      state = state * 1664525 + 1013904223
      const pick = toI32((state >>> 8) % toU32(pieces.length))
      if (pick >= 0 && pick < toI32(pieces.length)) {
        parts.push(pieces[pick])
      }
    }
    const buffer = opened(t, parts.join(''))
    const highlighter = new Highlighter()
    highlighter.update(buffer, 0, 100)
    const expander = new Expander(buffer, highlighter)
    const selection = new Selection()
    const at = buffer.boundary(round % buffer.length())
    selection.place(at)
    let start = at
    let end = at
    let taken: i32 = 0
    while (taken < 200 && expander.expand(selection)) {
      isLarger = isLarger && selection.start() <= start && selection.end() >= end
      isLarger = isLarger && selection.end() - selection.start() > end - start
      isLarger = isLarger && buffer.boundary(selection.start()) === selection.start()
      isLarger = isLarger && buffer.boundary(selection.end()) === selection.end()
      start = selection.start()
      end = selection.end()
      taken += 1
    }
    isWhole = isWhole && start === 0 && end === buffer.length()
    for (let i: i32 = 0; i < taken; i++) {
      isBack = expander.shrink(selection) && isBack
    }
    isBack = isBack && selection.isEmpty() && selection.head === at
    steps += taken
  }
  t.ok('each step in a random text is larger', isLarger)
  t.ok('the last is the text', isWhole)
  t.ok('and they go back to the cursor', isBack)
  t.ok('there are many', steps > 1000)
}

export const main = (): i32 => {
  const t = new Suite('ui editor tokens expand')
  checkFixture(t)
  checkWords(t)
  checkExpressions(t)
  checkEnds(t)
  checkTemplates(t)
  checkBrackets(t)
  checkShrink(t)
  checkArena(t)
  checkRandom(t)
  return t.done()
}
