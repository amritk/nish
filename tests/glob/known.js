/**
 * Where `nish/glob` answers differently from the package it follows, and why.
 * `check.js` fails on a difference that is not here, and on an entry here that
 * no longer differs, so the list is exact for the corpus. What `nish/glob`
 * answers for each is in `known.json`, and an answer that changes fails too:
 * read the change, then record it with
 * `node scripts/gen-glob-fixtures.mjs --known <driver>`.
 */

/** Differences in what a pattern matches: dialect, reason, patterns. */
export const KNOWN_MATCHES = [
  {
    dialects: ["fast"],
    why: "a group or brace that is never closed is text here; upstream has written half of its regular expression by then, escapes the parentheses in that, and is left with a broken one or one that matches something else",
    patterns: [
      ..."+(** +(*}!(a) 1[!a]*(!(a|b) @(b{a,b} !(+(| {| @(/** !*.js-**/)!( (**/ ?(**!(a)**/| !{b *)!(!(a|b)||".split(
        " "
      ),
      ..."!|*(/***(+ {[ab] @({a,b}b{a,b}* ?(!(a)/|+([!a] @(/1+([ab]/ !{!(a) +(!(a|b)?(({a,b} ..?(@(**".split(
        " "
      ),
      ..."+(* !|)\\+( ..*(!(a|b) *(!(a) ?(!(.js) /*(!(a|b)** a](** [!a]?([!a]".split(" "),
    ],
  },
  {
    dialects: ["fast"],
    why: "upstream loses the first piece of a run of text that follows something it had to rewrite: the `*` of `\\*|`, the `{` or `(` of a group, a dot's escape, a run of three stars or more, a range beside it",
    patterns: [
      "***(a|b).js",
      "***|bb",
      "******/a|",
      ..."\\*|.{1..3}- !(a|b)***.js ,{1..3}[ab]|.js!(a) +(\\{a,b}{a,b}".split(" "),
      ..."1.{1..3} {1..3}b.".split(" "),
    ],
  },
  {
    dialects: ["fast"],
    why: "upstream takes the `!` before a `(?=` for one that negates the whole pattern, and hands the group to its regular expression as a lookahead; here the `!` is text and so is what the group holds",
    patterns: ["!(?=a)"],
  },
  {
    dialects: ["fast"],
    why: "upstream escapes only the first of a run of one special character, so the second `|` of `||b` is an alternation, and the second `+` of `++` and the one of `[+` a repeat",
    patterns: ["b||**", "||b", "++", "[+"],
  },
  {
    dialects: ["fast"],
    why: "upstream writes the `**` before quoted text as a group and never closes it where other text follows the quotes, and an expression that does not parse matches nothing",
    patterns: ['**"a"b', 'a/"b"**'],
  },
  {
    dialects: ["fast"],
    why: "upstream loses quoted text before a `**`, between two stars and before a range, and is left with the wildcard alone; here the text is matched",
    patterns: [...'"a"** *"b"* *""* **"/"* **"\\/"* a/**"\\/"* "a"{1..3}'.split(" ")],
  },
  {
    dialects: ["fast"],
    why: "upstream writes the `**` after an empty pair of quotes without the guard that keeps a path of dots alone out, so `.` and `..` match",
    patterns: ['""**?', '""***'],
  },
  {
    dialects: ["fast"],
    why: "upstream loses the star behind a quoted slash where text and a star stand before the quotes, so only a path that ends in the slash matches",
    patterns: ['x*"/"*', 'x**"\\/"*'],
  },
  {
    dialects: ["fast"],
    why: "upstream takes a `+(...)` or `*(...)` for its own text where its regular expression could take very long: where it repeats another one, or has two ways that are repeats of one character, or an empty way or one of wildcards alone beside another; here it repeats what it holds, since a match takes no longer for it",
    patterns: [
      ..."+(a|aa) +(a|a) *(+(a)) +(+(a)) *(a|) +(|a) +(*|a) +(a|?) +(@(a)|a) +(+(a|b)) @(+(+(a))) +(a|a)b !(+(a|a))".split(
        " "
      ),
    ],
  },
  {
    dialects: ["fast"],
    why: "upstream makes a class of characters of a range whose end is not plain text, from what its expressions for the ends start and stop with; here such a range is text",
    patterns: ["{*\\/..}", "{/a**..}"],
  },
  {
    dialects: ["fast"],
    why: "upstream passes a backslash on to its regular expression: `\\3` is a back-reference there, and `\\\\-` an escaped dash rather than a backslash and a dash",
    patterns: ["\\3", "\\\\-"],
  },
  {
    dialects: ["fast"],
    why: "upstream passes a backslash on to its regular expression: `\\d` is any digit, `\\w` any word character and `\\b` the edge of a word there, and the letters `d`, `w` and `b` here",
    patterns: ["\\d", "\\w", "\\b", '"\\b"'],
  },
  {
    dialects: ["fast"],
    why: "upstream leaves the parenthesis of `@(|{)` open because of the brace in it",
    patterns: ["!@(|{)"],
  },
  {
    dialects: ["fast"],
    why: "upstream leaves the path `.` out where a class with a `[:name:]` in it stands behind a `**/`, though any other class there takes it, and `a/.` too",
    patterns: ["**/[[:punct:]]"],
  },
  {
    dialects: ["fast"],
    why: "upstream keeps a slash out of a negated class only where the class names no `[:name:]`; here no class matches a slash",
    patterns: ["[![:alpha:]]"],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream closes a negation inside parentheses without the `$` that ends it, and takes all that stands behind it for what it looks ahead to, the other ways of the group too: the `(!(a))` of `!(!(a))` leaves out everything that starts with an a there, `@(!(a)|b)` everything that starts with an a or a b but for `b` itself, and `@(!(a)|)` everything; here each leaves out just `a`",
    patterns: [
      ..."!(!(a)) !(!(a){,a}){,b} !(a!({b,c}){,b}){,c} @(!(a)|b) *(!(a)|b) @(!(foo)|) @(!(a)|) @(!()|)".split(
        " "
      ),
      ..."+(!(c).) *(!(a)b) *(!()a)".split(" "),
    ],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream has the negation inside another look ahead to what follows as well, so what the outer one leaves out is wrong: the `!()` of `a!(!()|)` holds nowhere, and an `a` with anything behind it matches, and the one of `b!(!())c` holds before the `c`, and `bc` does not match; here `!(!())` is nothing at all, so `bc` matches, and `!(!()|)` leaves out everything",
    patterns: ["a!(!()|)", "b!(!())c"],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream writes a wildcard that stands before a `]`, `)` or `|` behind it, so its `*]` starts with the bracket, and its `!(*)` is `()` and then anything",
    patterns: ["*]", "a*|", "?)", "*)", "**)", "!(*)", "!(?)", "?|?", "?]"],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream loses the pattern where a second group follows a negation, and is left with an expression that matches nothing",
    patterns: ["?(a)!(a|b)?(a)", "+(a)!(a)!(a)", "*()!(a)?()", "c*(@()!()!())"],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream is left with an expression that matches nothing where a group with a negation in it is never closed; here the group is text",
    patterns: ["*(!(a)", "?(!(.js)"],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream writes the word `undefined` for a `[` that is never closed and stands behind a wildcard or in a class; here it is a bracket",
    patterns: ["*[", "?[", "[*", "[ab][", "[[:alpha:][", "[!(a)!(a|b)*["],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream tries a class as an expression of its own, where the `[]` of `[](]` is a whole class and the parenthesis behind it a mistake, and then reads all of it as text",
    patterns: ["[](]", "[])]", "[](,(:]", "[]{):]"],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream carries the escape of an `@` on to the wildcard behind it, so its `a\\@*` is the text `a@*`",
    patterns: ["a\\@*", "a\\@*(b)", "\\@*/x"],
  },
  {
    dialects: ["matchBase"],
    why: "upstream finds an empty last segment in a path of two or more slashes and nothing else; here such a path has none",
    patterns: ["**"],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream trims every blank of Unicode off a pattern; here only the ASCII ones go, so a no-break space is a character of it",
    patterns: ["\u00a0a", "a\u00a0"],
  },
]

/** Differences in what a list of patterns expands to: reason, lists. */
export const KNOWN_LISTS = [
  {
    why: "a pattern that names an existing file is that file, as Spectral has it before it calls fast-glob; fast-glob alone reads a class, a group or braces",
    lists: [["[a].ts"], ["(a|b).ts"], ["{a,b}.ts"], ["x/../[a].ts"]],
  },
  {
    why: "upstream loses the first piece of the text after `{1..3}`, so it looks for a file named `.yaml` in each directory",
    lists: [["api/v{1..3}/o.yaml"]],
  },
  {
    why: "upstream throws ENOTDIR where the pattern goes through a file; here nothing is found, as for a directory that does not exist",
    lists: [["a.ts/*"]],
  },
  {
    why: "upstream drops one leading `./` and then finds no entry that starts with the second",
    lists: [["././src/*.ts"]],
  },
  {
    why: "upstream does not count a `?` alone as a wildcard when it looks for the directory to start in, and looks in one named `?`",
    lists: [["?/**"]],
  },
  {
    why: 'upstream keeps the quotes and the backslash before a slash when it looks for the directory to start in, and looks in one named `src\\` or `"src"`; here both are dropped, as they are where the pattern is matched',
    lists: [["src\\/*.ts"], ["src\\/a.ts"], ["src/lib\\/**"], ['"src"/*.ts']],
  },
  {
    why: "upstream takes a repeat of `a` and `aa` for its own text, as in the list of patterns",
    lists: [["+(a|aa).ts"]],
  },
  {
    why: "upstream reads no directory deeper than the pattern has segments, where a pattern that starts with a negation matches files below that; here every file it matches is found",
    lists: [["./!*.ts"], ["!(./a).ts"]],
  },
]
