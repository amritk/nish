/**
 * Where `nish/glob` answers differently from the package it follows, and why.
 * `check.js` fails on a difference that is not here, and on an entry here that
 * no longer differs, so the list is exact for the corpus.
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
      ..."!|)\\+( ..*(!(a|b)".split(" "),
    ],
  },
  {
    dialects: ["fast"],
    why: "upstream loses the first piece of a run of text that follows something it had to rewrite: the `*` of `\\*|`, the `{` or `(` of a group, a dot's escape",
    patterns: [..."\\*|.{1..3}- !(a|b)***.js ,{1..3}[ab]|.js!(a) +(\\{a,b}{a,b}".split(" ")],
  },
  {
    dialects: ["fast"],
    why: "upstream passes a backslash on to its regular expression: `\\3` is a back-reference there, and `\\\\-` an escaped dash rather than a backslash and a dash",
    patterns: ["\\3", "\\\\-"],
  },
  {
    dialects: ["fast"],
    why: "upstream reads a `/**` after an escaped slash as one that may be missing, so `a` matches",
    patterns: ["{a,b}\\/**"],
  },
  {
    dialects: ["fast"],
    why: "upstream leaves the parenthesis of `@(|{)` open because of the brace in it",
    patterns: ["!@(|{)"],
  },
  {
    dialects: ["minimatch", "matchBase"],
    why: "upstream closes a negation inside parentheses without the `$` that ends it, so the `(!(a))` of `!(!(a))` leaves out everything that starts with an a there; here it leaves out just `a`",
    patterns: ["!(!(a))", "!(!(a){,a}){,b}", "!(a!({b,c}){,b}){,c}"],
  },
]

/** Differences in what a list of patterns expands to: reason, lists. */
export const KNOWN_LISTS = [
  {
    why: "a pattern that names an existing file is that file, as Spectral has it before it calls fast-glob; fast-glob alone reads a class, a group or braces",
    lists: [["[a].ts"], ["(a|b).ts"], ["{a,b}.ts"]],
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
]
