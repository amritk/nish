// `nish/yaml` reads 16 bytes at a time while 16 are left, then one at a time,
// so a byte that ends a scan can be missed at one distance and found at the
// next. Each document here is parsed with its `@` spelled as 1 to 40 filler
// bytes, once ending where the document does and once with 40 bytes after it, so
// every stop is met at every lane and on both sides of the switch. The answer
// at each length, its filler shortened to one, must be the answer at one
// filler byte, which is printed.
//
// The keys below them hold the comparison of two keys by their spans to the
// comparison of their texts it stands in for.
import { YamlOptions, YamlStream, keyText, parseYamlWith, yamlErrorName } from "../../../std/yaml";

const LONGEST: i32 = 40;

/** `text` with a control byte as `\` and its number and each run of `filler` as one. */
const shortened = (text: string, filler: string): string => {
  const out: string[] = [];
  let previous = "";
  let i: i32 = 0;
  while (i < toI32(text.length)) {
    const c = text.substring(i, i + 1);
    const code: i32 = toI32(text.charCodeAt(i));
    if (c !== filler || previous !== filler) {
      out.push(code < 32 ? `\\${code}` : c);
    }
    previous = c;
    i += 1;
  }
  return out.join("");
};

/** The first document of `text` as flow text, then its comments and its diagnostics' codes. */
const answer = (text: string): string => {
  const options = new YamlOptions();
  options.keepComments = true;
  const stream: YamlStream = parseYamlWith(text, options);
  const root: i32 = stream.documentRoot(0);
  const out: string[] = [root < 0 ? "<none>" : keyText(stream, root)];
  let i: i32 = 0;
  while (i < stream.commentCount()) {
    out.push(` #${stream.comment(i)}`);
    i += 1;
  }
  i = 0;
  while (i < stream.diagnosticCount()) {
    out.push(` ${yamlErrorName(stream.diagnosticCode(i))}`);
    i += 1;
  }
  return out.join("");
};

/** `document` with `fill` for each `@`, then `after`. */
const filled = (document: string, fill: string, after: string): string => {
  const out: string[] = [];
  let i: i32 = 0;
  while (i < toI32(document.length)) {
    const c = document.substring(i, i + 1);
    out.push(c === "@" ? fill : c);
    i += 1;
  }
  out.push(after);
  return out.join("");
};

/** Prints the answer for `document` with one filler byte, and each longer run that answers another. */
const scan = (document: string, filler: string, after: string): void => {
  const first = shortened(answer(filled(document, filler, after)), filler);
  console.log(`${shortened(document, "")}${after === "" ? "" : "..."}  =>  ${first}`);
  let fill = filler;
  let n: i32 = 2;
  while (n <= LONGEST) {
    fill = `${fill}${filler}`;
    const got = shortened(answer(filled(document, fill, after)), filler);
    if (got !== first) {
      console.log(`  ${n} filler bytes: ${got}`);
    }
    n += 1;
  }
};

/** Prints the ranges of the diagnostics of `text`, a map of keys. */
const keys = (text: string): void => {
  const stream: YamlStream = parseYamlWith(text, new YamlOptions());
  const out: string[] = [];
  let i: i32 = 0;
  while (i < stream.diagnosticCount()) {
    out.push(` ${yamlErrorName(stream.diagnosticCode(i))}@${stream.diagnosticStart(i)}..${stream.diagnosticEnd(i)}`);
    i += 1;
  }
  console.log(`${shortened(text, "")}  =>  ${out.length === 0 ? " none" : out.join("")}`);
};

export const main = (): i32 => {
  const texts: readonly string[] = [
    // A plain scalar, and a key, in block context.
    "a: @",
    "a: @\nb: 2",
    "a: @\r\nb: 2",
    "a: @\rb: 2",
    "a: @ # c\nb: 2",
    "a: @\t# c\nb: 2",
    "a: @#b",
    "a: @:b",
    "a: @:b#c:d #e",
    "a: @: b",
    "a: @ b:\n  c",
    "a: @\n  @ y\n  z@\nb: 2",
    "a: @\n  @: y",
    "@: 1",
    "@:\t1",
    "@:\n  b",
    "@:",
    "@:b: 1",
    "@#b: 1",
    "@ #b: 1",
    "- @: 1\n  b: 2",
    // In flow context; `\f` and U+001A differ from `,` and `:` in one bit.
    "[@]",
    "[@, b]",
    "[@ , b]",
    "{@: b}",
    "{@}",
    "[@:b]",
    "[@#b]",
    "[@ # c\n, b]",
    "[@\n@, b]",
    "[@\r\n@, b]",
    "[@\r@, b]",
    "[@\n--- , b]",
    "a:\n - [@,\n b]",
    "a:\n - [@,\n  b]",
    "[[@], {@}]",
    "[@[b]]",
    "[@{b}]",
    "[@;b]",
    "[@\fb]",
    "[@\u001ab]",
    "[@Mb]",
    "[@\\b]",
    // Quoted.
    '"@"',
    "'@'",
    "'@''b'",
    '"@\\nb"',
    '"@\n b"',
    "'@\n b'",
    "'@\r b'",
    "\"@'b\"",
    "'@\"\\b'",
    '"@',
    "'@",
    '"@": 1',
    '"@\\": b": 1',
    '"@\\\\": 1',
    '"@\': b": 1',
    "'@'': b': 1",
    "'@\\': 1",
    "'@\": b': 1",
    '"@\n b": 1',
    '"@\\\n b": 1',
    '["@\n b": 1]',
    '["@": 1]',
    '["@"]: 1',
    '["@\n b"]: 1',
    "<<: '@'",
    '"<<": "@"',
    '{"@\\": b": 1}',
    // Block scalars and comments.
    "a: |\n  @\n  @",
    "a: |\r\n  @\r\n  b@\r\n",
    "a: >\n  @\n  @\n\n  b",
    "a: >\n  @\n   @\n  b",
    "# @\na: 1 # @"
  ];
  for (const text of texts) {
    scan(text, "x", "");
    scan(text, "x", "\n#uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu");
  }
  const indents: readonly string[] = [
    "a:\n @b: 1\n @c: 2",
    "a:\n @b: 1\n@\n @c: 2\n",
    "a:\n @- b\n @- c",
    "a: b\n @c",
    "a: b\n @# c",
    "a: |\n @b\n @c",
    "a: |\n b\n @\n c",
    "a: |1\n @b",
    "a: >\n @b\n\n @c",
    "a: [\n @b,\n @c]",
    "a:\n  - [\n  @b]",
    "-@b",
    "-@- b",
    "a:@b"
  ];
  for (const text of indents) {
    scan(text, " ", "");
    scan(text, " ", "\n#uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu");
  }

  // Keys of one text in two styles, and keys that only look alike.
  keys('abcde: 1\n"abcde": 2');
  keys("abcde: 1\n'abcde': 2\nabcdf: 3\nabcd: 4");
  keys('abcde: 1\n"abc\\x64e": 2');
  keys("it's: 1\n'it''s': 2");
  keys("abcde: 1\n&k abcde: 2");
  keys("abcde: 1\n!!str abcde: 2");
  keys("abcde: 1\n!!null abcde: 2");
  keys("? !!null abcde\n: 1\n? ~\n: 2");
  keys("? !!str abcde\n: 1\n? abcde\n: 2");
  keys("{abcde: 1, abcde: 2, abcd: 3}");
  keys('n: 1\n"n": 2');
  // Every spelling of null is one key, and it is not the string that spells it.
  keys("~: 1\nnull: 2");
  keys("~: 1\nNULL: 2");
  keys('~: 1\n"~": 2');
  keys('null: 1\n"null": 2');
  keys('~: 1\n"": 2');
  keys(": 1\nnull: 2");
  // A merge key is compared with nothing; the string `<<` is a key like any other.
  keys("<<: {a: 1}\n<<: {b: 2}");
  keys('<<: {a: 1}\n"<<": 2');
  keys('"<<": 1\n"<<": 2');
  // An empty block scalar's text is empty however many breaks its source spans.
  keys("? |-\n\n\n: 1\n? |-\n\n\n\n\n: 2\n");
  keys("? |-\n  abcde\n: 1\nabcde: 2\n");
  return 0;
};
