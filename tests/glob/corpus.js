/**
 * What the `nish/glob` fixtures are made from: the patterns, the paths they
 * are matched against, the tree the expansions walk and the lists expanded
 * over it. `scripts/gen-glob-fixtures.mjs` runs the pinned upstream packages
 * over these and writes `matches.json` and `trees.json`; `check.js` runs
 * `nish/glob` over the same ones and compares.
 */
import fs from "node:fs"
import path from "node:path"

/** The dialects, each with how the driver and the fixture name it. */
export const DIALECTS = ["fast", "minimatch", "matchBase"]

/** The paths every pattern is matched against, one bit of an answer each. */
export const PATHS = [
  ..."a|b|c|.a|a.b|a.js|b.js|ab|abc|1|2|10|a/b|a/.b|.a/b|a/b/c|a/b.js|a/b/c.js|.|..|a/..|a/.|./a|../a|a/|a/b/|/a".split(
    "|"
  ),
  ..."{a,b} [abc] a+b !a (a|b) a|b - x foo foobar bar foo.js foo/bar foo/bar/baz aa aab ba a,b é a\\b 0 01 3 12".split(
    " "
  ),
  // 2^64 + 3, which 64 bits would read as 3.
  "18446744073709551619",
  ...'a.b.c .js ..a ... $a {a a} "a" B a//b src/a.d.ts src/lib/a.ts api/v2/o.yaml ]a'.split(" "),
  // Brackets that a pattern reads as text, and the paths that tell apart what
  // minimatch's own expression makes of a negation.
  ..."a) (a) a] a[ [ [[ * ] ) [](] *(!(a) abab c.a. c. a@ a@b a@* @a/x @*/x bxc bc //".split(" "),
  "",
  "a b",
  // What a run of text loses upstream, and what `+` and `|` do there.
  ..."+ ++ b||a )a ba.js a/ba.js d/ab bb".split(" "),
  "./",
  // Quotes that a pattern may drop, and the groups that upstream reads as text.
  ...'a" a"" a"b" "a a"x aaa a/x/y a/" .a" a.b" +(a|aa) +(+(a)) *(+(a)) +(a|a)'.split(" "),
  // Text behind the slash that `x*"/"*` quotes.
  "x/a",
]

/** Patterns chosen for what they say, each construct at least once. */
export const PATTERNS = [
  ..."* ** a a/b *.js **/*.js **/* a/** a/**/b a/* ? a? [abc] [!a]* [^a] [a-c].js {a,b} {a,b}.js {a,{b,c}}/b".split(
    " "
  ),
  ..."{1..3} {1..12} {3..1} {01..12} {1..10..3} {a..c} a/{b,**}/c {a} {a,b a,b [a a] {,a}b {a,} {} a{b}c".split(
    " "
  ),
  ..."!(a) !(a|b) !(a).js *(a|b) +(a|b) ?(a)b @(a|b) !(a|b)/c !(*.js) !(a/**) @(a|b)*(c) +(a)b !(a)* !(foo)bar".split(
    " "
  ),
  ...'!a !!a !*.js \\* \\a \\{a,b\\} .* .*.js a/.* ./a **/b **/.b **/a/** foo* foo/**/baz (a|b) "a"'.split(
    " "
  ),
  ..."*/** **/ */ a/ a** **a a**b *** **/** *.* **/*.* !(!(a)) a+b a+ {a,b}/{b,c} #a [[:alpha:]] [[:digit:]]*".split(
    " "
  ),
  ..."[]a] [a-] []] [!]] [a/b] [é] ??? *[ab] src/*.d.ts src/**/*.{ts,js} api/v{1..3}/*.yaml api/v{1,2}/o.yaml".split(
    " "
  ),
  // Braces after a negation: what it looks ahead to is one spelling of them.
  ..."a!(b){,b} a!(b){,c}{,b} {a,b}!(a){,a} b{!(a),b}{,a} 1!(2){1..12} 1!(0){0..3} !(a){.js,/b} !(foo){,bar}".split(
    " "
  ),
  ..."!(!(a){,a}){,b} a!(b){,b}/{b,c} !(a){01..12} !(a|a!(b)){,b} !(a!({b,c}){,b}){,c} [ab]!(a|b){,{a,b}}".split(
    " "
  ),
  // The same where the negation does not come first: a first `!` of minimatch's
  // is the pattern's own.
  ..."a!(a){.js,/b} a!(oo){,bar} b!(){01..12} a!(|a!(b)){,b} *!(a){,b}/{b,c} a{!(b),c}{,b}/b {a,b!(a)}{,b,/b}".split(
    " "
  ),
  // What is dropped behind a `!`, and a `!` behind what is dropped.
  ..."!./a !./a/** !./*.js !./** !././a !!./a !!!./a !./{a,b} !./(a) !./!(a) !./!a ././!a ./!a ././!(a) !../a".split(
    " "
  ),
  // Escapes of a regular expression, and wildcards beside a bracket: each is a
  // difference that known.js explains, but for the dialects that agree.
  ..."\\d \\w \\s \\x41 *] a*| ?) *[ [ab][ [* ?(a)!(a|b)?(a) +(a)!(a)!(a)".split(" "),
  // Groups behind a globstar: picomatch reads on over slashes before an `@(`.
  ..."**@(a|b) src/**@(.ts|.js) **+(a|b) **!(a) **?(a)b **@(?a) a/**@(b)/c x**@(a)".split(" "),
  // Classes that hold nothing, or only what a name rarely has.
  ..."[c-a] ![c-a] !**/[z-a].ts !!!([c-a]) **/[[:punct:]] [![:alpha:]]".split(" "),
  // Negations inside a group, and groups with an empty way through.
  ..."@(!(a)|b) *(!(a)|b) @(!(foo)|) @(!(a)|) +(!(c).) *(!(a)b) @(!()|) *(!()a) a!(!()|) b!(!())c".split(" "),
  ..."*()!(a)?() c*(@()!()!())".split(" "),
  // Wildcards and brackets beside one that closes nothing.
  ..."*) !(*) ?|? ?] ?[ [[:alpha:][ [](] [])] [](,(:] []{):] *(!(a) ?(!(.js)".split(" "),
  // A wildcard behind an escape.
  ..."\\@* a\\@* a\\@*(b) \\@*/x \\a* \\a?".split(" "),
  // A no-break space at either end, and an ASCII blank there.
  "\u00a0a",
  "a\u00a0",
  "\ta",
  // Three stars or more before a group, where picomatch takes the last star for
  // the group's only behind text: `a***(b)` and `**(a)`, but not `***(a)`.
  ..."***(a) ***(a).js ****(a).js a/***(b).js (***(a)) {***(a),q} (a)***(b) a***(b) ***(a|b).js ***|bb ******/a|".split(
    " "
  ),
  // Quoted text behind a globstar.
  ...'**"a.js" **"a"/b a/**"b" {**"a",b} **"a"(b) **"a"b'.split(" "),
  // A quote is dropped where it starts a segment's text, and is text behind some.
  ...'a" a"" a"b" a"* a/""** ""** ""* ""*? *.a" "a "a"* """"* a/"b" "b"!(a) ""!(a) a"/"b'.split(" "),
  ...'"a"** a/"b"** *"b"* *""* **"/"* ""**? "a"{1..3}'.split(" "),
  // An escaped quote does not end quoted text, an escape there is a piece of its
  // own, and an empty quote leaves the dot before it to start a range.
  ...'"\\"** ""**"\\a" {a."".c}'.split(" "),
  // A quoted slash between stars, and three stars behind an empty quote.
  ...'""*** "\\b" **"\\/"* x**"\\/"* x*"/"* a/**"\\/"*'.split(" "),
  // An escaped slash is a slash to what stands beside it.
  ..."a\\/** {a,b}\\/** a\\/* **\\/a **\\/* a\\/**/b a/**\\/b !a\\/** \\/a a\\/ a\\.b a\\;".split(" "),
  // An escaped star before a wildcard.
  ..."\\** \\*** \\**? \\b [+".split(" "),
  // Repeats that picomatch 2.3.2 takes for ones that backtrack, and some it does not.
  ..."+(a|aa) +(a|a) *(+(a)) +(+(a)) *(a|) +(|a) +(*|a) +(a|?) +(@(a)|a) +(+(a|b)) @(+(+(a))) +(a|a)b".split(
    " "
  ),
  ..."!(+(a|a)) +(a|ab) *(a|aab) +(*) *(?) +([a]|a) +(*(a)) *(*(a)*(b))".split(" "),
  // Text beside a range, and ranges with an odd end.
  ..."1.{1..3} {1..3}b. {1..3}a.js {*\\/..} {/a**..} a{1..3}b".split(" "),
  // A `!` or a `?` that opens no group, or one with a wildcard first in it.
  ..."!* !!!* !!* )? !(?) a!(?) !(?a) a!(?=b) !(?=a) ././.* b||** ||b ++".split(" "),
  // Each of these once made the compile loop or stop.
  ..."*(?…) *(?) *(?+[) *(?|a) **(?a) ***(?a)b *(?({+}+(".split(" "),
  "a b",
]

/** How many generated patterns each dialect answers, besides the chosen ones. */
const GENERATED = 600

const PIECES = [
  ..."a b c * * ? . / / ** { } , ( ) | ! + @ !( *( +( ?( @( [ a] [ab] [!a] - .. 1 3 \\".split(" "),
  ..."{1..3} {a,b} !(a) **/ /** *.js !(a|b) .js".split(" "),
]

/** The generated patterns: the same on every run, since nothing is random. */
const generated = () => {
  let state = 2045
  const below = (limit) => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
    return ((t ^ (t >>> 14)) >>> 0) % limit
  }
  const made = new Set()
  while (made.size < GENERATED) {
    const length = 2 + below(5)
    made.add(Array.from({ length }, () => PIECES[below(PIECES.length)]).join(""))
  }
  return [...made]
}

/** Every pattern of the corpus, once. */
export const allPatterns = () => [...new Set([...PATTERNS, ...generated()])]

/** Stands for the tree's own directory in a pattern or an answer. */
export const ROOT = "<root>"

const DIRECTORIES = [
  ..."src/lib/deep src/.hid node_modules/p od[d] api/v1 api/v2 api/v10 empty x/dir.ts ../out".split(" "),
]

const FILES = [
  ..."a.ts b.js .dot.ts README.md src/a.ts src/a.d.ts src/b.js src/.x.ts src/lib/c.ts src/lib/d.d.ts".split(
    " "
  ),
  ..."src/lib/deep/e.ts src/.hid/h.ts node_modules/p/i.ts od[d]/f.ts [a].ts {a,b}.ts !neg.ts é.ts".split(" "),
  ..."api/v1/o.yaml api/v2/o.yaml api/v10/o.yaml x/dir.ts/in.ts (a|b).ts st*r.ts ../out/z.ts".split(" "),
  "a b.ts",
]

const LINKS = [
  ["dangling.ts", "nowhere"],
  ["linksrc", "src"],
  ["linka.ts", "a.ts"],
]

/** Builds the tree under `at/tree`, with a sibling `at/out`, and answers its root. */
export const buildTree = (at) => {
  const root = path.join(at, "tree")
  for (const directory of DIRECTORIES) {
    fs.mkdirSync(path.join(root, directory), { recursive: true })
  }
  for (const file of FILES) {
    fs.writeFileSync(path.join(root, file), "")
  }
  for (const [name, target] of LINKS) {
    fs.symlinkSync(target, path.join(root, name))
  }
  return root
}

/** The pattern lists expanded over the tree. */
export const LISTS = [
  ["**/*.ts"],
  ["**"],
  ["*"],
  ["*.ts", "a.ts"],
  ["a.ts"],
  ["./a.ts"],
  ["./!neg.ts"],
  ["./!none.ts"],
  ["./!*.ts"],
  ["!(./a).ts"],
  ["src"],
  ["src/"],
  ["a.ts/"],
  ["src/*"],
  ["src/**", "!**/*.d.ts"],
  ["src/**", "!src/lib"],
  ["src/**", "!src/lib/**"],
  ["**/*.ts", "!node_modules"],
  ["**/*.ts", "!**/node_modules/**"],
  ["!a.ts", "*.ts"],
  ["!*.ts"],
  ["src/{a,b}.*"],
  ["{src,api}/**/*.{ts,yaml}"],
  ["api/v{1..3}/o.yaml"],
  ["api/v{1..10}/*"],
  ["../out/*.ts"],
  ["../out/z.ts"],
  ["src/../a.ts"],
  ["src/../*.ts"],
  ["<root>/src/*.ts"],
  ["<root>/a.ts"],
  ["<root>/**/*.ts", "!<root>/src/**"],
  ["[a].ts"],
  ["\\[a\\].ts"],
  ["od\\[d\\]/*.ts"],
  ["od[d]/*.ts"],
  ["(a|b).ts"],
  ["@(a|b).ts"],
  ["!(a|b).ts"],
  ["nothere/*"],
  ["nothere.ts"],
  ["a.ts/*"],
  ["*/../a.ts"],
  ["x/../[a].ts"],
  ["{x,src}/../a.ts"],
  ["src/**/../a.ts"],
  ["nope*/../a.ts"],
  ["<root>/*/../a.ts"],
  ["linksrc/../*.ts"],
  ["?/**"],
  [".*"],
  ["**/.*"],
  ["src/.hid/*"],
  ["*/**/*.ts"],
  ["x/**"],
  ["x/*.ts"],
  ["x/dir.ts/*"],
  ["linksrc/*.ts"],
  ["linksrc/**/*.ts"],
  ["dangling.ts"],
  ["dang*"],
  ["empty/**"],
  ["**//*.ts"],
  ["src//*.ts"],
  ["././src/*.ts"],
  ["src/./*.ts"],
  ["./**/*.ts", "!./src/**"],
  ["**/lib/**", "!**/deep"],
  ["**/lib/**", "!**/d*p"],
  ["**/", "a.ts"],
  ["src/lib/"],
  ["*/"],
  ["src/*/"],
  ["**/v+([0-9])/*"],
  ["a.ts", "!a.*"],
  ["é.ts"],
  ["*é*"],
  ["a b.ts"],
  ["a?b.ts"],
  ["st\\*r.ts"],
  ["st*r.ts"],
  ["{a,b}.ts"],
  ["**/*.ts", "!**/*"],
  ["*.ts", "!<root>/a.ts"],
  ["**", "!src/{lib,.hid}/**", "!node_modules/**"],
  ["src/**/deep/**/*.ts"],
  ["./"],
  ["."],
  [".."],
  ["../tree/*.ts"],
  ["s!(r)c/*"],
  ["a.ts", "src/a.ts", "**/a.ts"],
  ["+(a|b).*"],
  ["src/a.ts*"],
  ["**/*[a-c].ts"],
  // Escaped slashes and quotes, in what names a directory and in what does not.
  ["src\\/*.ts"],
  ["src\\/a.ts"],
  ["src/lib\\/**"],
  ["{src,api}\\/**"],
  ["**\\/a.ts"],
  ["src/**", "!src/lib\\/**"],
  ["src/**", "!src\\/a.ts"],
  ['"src"/*.ts'],
  ['"a.ts"'],
  ['a.ts"'],
  ['src/"a".*'],
  ['src/""*.ts'],
  ["src/**", '!"src/a.ts"'],
  ["+(a|aa).ts"],
]
