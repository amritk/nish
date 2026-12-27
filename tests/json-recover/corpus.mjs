/**
 * The documents `scripts/gen-json-recover.mjs` reads with `@stoplight/json`
 * and `nish/json-recover` is held to: written ones that name the mistake each
 * makes, and derived ones that make every small mistake at every place. Every
 * text is well-formed UTF-16, so it has the same characters in UTF-8.
 */

/** Written documents: a name that says what is wrong, and the text. */
const written = {
  "nothing": "",
  "only blanks": " \n\t",
  "only a comment": "// nothing",
  "only an unknown word": "undefined",
  "only a comma": ",",
  "only a closing brace": "}",
  "a valid document": '{"a": [1, 2.5e3, "x"], "b": {"c": null, "d": true, "e": false}}',
  "a valid scalar": "-0.5E-7",
  "a word cut short": "tru",
  "a word too long": "nulls",
  "a word in the wrong case": "[True, NULL]",
  "words run together by a slash": "[true/false]",
  "a word before a quote": '[abc"def"]',
  "two values": "1 2",
  "an object and more": '{"a":1} {"b":}',
  "more after the value is not read": '[] "\\q // /*',
  "a trailing comma in an object": '{"a":1,}',
  "a trailing comma in an array": "[1,]",
  "a trailing comma and the end": "[1,",
  "a leading comma": '{,"a":1}',
  "a leading comma in an array": "[,1]",
  "commas alone": "[,,,]",
  "commas alone in an object": "{,,}",
  "two commas": '{"a":1,,"b":2}',
  "no comma in an array": "[1 2 3]",
  "no comma in an object": '{"a":1 "b":2}',
  "no colon": '{"a" 1, "b":2}',
  "no colon and an object": '{"a" {"b":1}, "c":2}',
  "no colon and an array": '{"a" [1, 2], "c":2}',
  "two colons": '{"a"::1, "b":2}',
  "no value": '{"a":, "b":2}',
  "no value at the end": '{"a":1, "b":}',
  "no value and no colon": '{"a":1, "b"}',
  "a key alone, then a sibling of its object": '{"x":{"a"},"b":1}',
  "a key with no value, then a repeat outside": '{"x":{"a"},"a":1,"x":2}',
  "a number for a key": '{1:2, "b":3}',
  "a word for a key": '{a:1, "b":2}',
  "null for a key": '{null:1, "b":2}',
  "an array for a key": '{[1]:2, "b":3}',
  "an object for a key": '{{"a":1}:2, "b":3}',
  "single quotes": "{'a':'b', \"c\":1}",
  "an array closed by a brace": "[1, 2}",
  "an object closed by a bracket": '{"a":1]',
  "closers the wrong way round": '{"a":[1, 2}, "b":3]',
  "an unclosed array": "[1, [2, 3",
  "an unclosed object": '{"a":{"b":1',
  "an object cut after its key": '{"a"',
  "an object cut after its colon": '{"a":',
  "an object cut after its comma": '{"a":1,',
  "openers alone": '[{"a":[{',
  "a repeated key": '{"a":1,"b":2,"a":3}',
  "a key three times": '{"a":1,"a":[2],"a":{"b":3}}',
  "a repeated key without a value first": '{"a","a":1}',
  "a repeated key without a value last": '{"a":1,"b":2,"a":}',
  "a repeated key without a value between": '{"a":1,"a":,"a":3,"c":4}',
  "a repeated key spelled with an escape": '{"a":1,"\\u0061":2}',
  "a repeated key that is also cut short": '{"a":1,\n"a\n:2}',
  "a repeated key with a bad escape": '{"a":1 "\\qa":2}',
  "repeats in nested objects": '{"a":{"b":1,"b":2},"a":{"b":3,"b":4}}',
  "the same key at two levels": '{"a":{"a":1}}',
  "keys that are prefixes": '{"ab":1,"a":2,"abc":3,"a":4,"":5,"":6}',
  "keys that look like numbers": '{"2":1,"1":2,"2":3}',
  "a line comment": '{"a":1 // one\n, "b":2}',
  "a line comment to the end": "1 // one",
  "a line comment to U+2028": "[1, // one\u2028 2]",
  "a block comment": "[1, /* two * / */ 2]",
  "a block comment before a value": "/**/1",
  "an unclosed block comment": "[1, /* two",
  "an unclosed block comment with a star": "[1 /* two *",
  "a comment in a string": '"/* no */ // no"',
  "slashes alone": "[1 / 2, /, /x]",
  "comments that nest": "[/* /* */ 1 */ 2]",
  "a leading zero": "[01, -012]",
  "a number that ends at its point": '{"a":1., "b":2}',
  "a number that ends at its point, then an exponent": "[1.e5]",
  "a number that ends in its exponent": "[1e, 2E+, 3.5e-]",
  "a minus alone": "[-, -a, 1]",
  "a plus": "[+1]",
  "a point first": "[.5]",
  "numbers no double holds": "[1e999, -0, 123456789012345678901234567890]",
  "a number run into a word": "[1a, 2]",
  "an unclosed string": '["abc',
  "an unclosed string on its line": '{"a":"b\n,"c":1}',
  "an unclosed key on its line": '{"a\n:1,"c":2}',
  "an unclosed string before a carriage return": '["a\r\n, 1]',
  "a string that ends at a backslash": '["a\\',
  "U+2028 in a string": '["a\u2028b\u2029"]',
  "a tab in a string": '["a\tb"]',
  "a NUL in a string": '["a\u0000b"]',
  "every escape": '"\\"\\\\\\/\\b\\f\\n\\r\\t\\u00e9\\u20AC"',
  "a bad escape": '["a\\qb"]',
  "a bad escape of two bytes": '["a\\\u00e9b"]',
  "a bad escape of three bytes": '["a\\\u20acb"]',
  "a bad escape of four bytes": '["a\\\u{1f600}b"]',
  "a high surrogate and a bad escape of four bytes": '["\\ud83d\\\u{1f600}"]',
  "a backslash before a line break": '["a\\\nb"]',
  "a backslash before a control character": '["a\\\u0001b"]',
  "a short unicode escape": '["\\u12", "\\u12g4", "\\u"]',
  "a unicode escape cut by the end": '["\\u12',
  "two errors in one string": '["\\q\t\\u1"]',
  "a surrogate pair": '"\\ud83d\\ude00"',
  "a high surrogate alone": '["\\ud83d", "\\ud83dx"]',
  "a low surrogate alone": '["\\ude00"]',
  "surrogates the wrong way round": '["\\ude00\\ud83d"]',
  "two high surrogates and a low one": '["\\ud83d\\ud83d\\ude00"]',
  "a high surrogate and an escape between": '["\\ud83d\\n\\ude00"]',
  "a high surrogate and a dropped escape between": '["\\ud83d\\q\\ude00"]',
  "keys that are the same pair": '{"\\ud83d\\ude00":1,"\u{1f600}":2}',
  "keys that are lone surrogates": '{"\\ud83d":1,"\\ude00":2,"\\ud83d":3}',
  "every blank":
    "[\t1,\v2,\f3,\u00a04,\u16805,\u20006,\u200b7,\u202f8,\u205f9,\u300010,\ufeff11,\u202812,\u202913]",
  "a byte order mark": '\ufeff{"a":1,}',
  "near blanks": "[\u00a11,\u180e2,\u200c3,\u20604,\u30015,\u00856]",
  "characters outside ASCII": '{"\u00e9":"\u{1f600}" "\u20ac":\u{1f600}}',
  "sixty-four levels": `${"[".repeat(64)}1,${"]".repeat(64)}`,
}

/** A small document that has every kind of token. */
const BASE = '{"a":[1,-2.5e3,"x\\u00e9\\n"],/*c*/"b":{"a":null,"\u00e9":true},//d\n"a":false}'

/** What is put in at every place of `BASE`. */
const INSERTED = ['"', "\\", "{", "}", "[", "]", ",", ":", "/", "-", "\n", "x"]

/** Pieces the random documents are made of; the openers come twice so that they nest. */
const PIECES = [
  "{", "{", "[", "[", "}", "]", ",", ",", ",", ":", ":", '"a"', '"a"', '"b"', '""', '"\\u0061"', "1", "-2.5e3",
  "1.", "1e", "0", "-", "true", "null", "nul", " ", "\n", "//c\n", "/*c*/", "/*", "/", '"a', '"\\q"', '"\\u1"',
  '"\t"', "\u2028", "\ufeff", "\u{1f600}", '"\\ud83d', "\\\u{1f600}",
]

/**
 * `count` documents of `PIECES`, the same ones for the same `seed`: a linear
 * congruential generator of 32 bits, not `Math.random`.
 */
export const randomTexts = (seed, count) => {
  let state = seed
  const below = (n) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return (state >>> 8) % n
  }
  return Array.from({ length: count }, () => {
    const opener = ["{", "[", ""][below(3)]
    return opener + Array.from({ length: 1 + below(14) }, () => PIECES[below(PIECES.length)]).join("")
  })
}

const cut = (at) => ({ name: `the first ${at} units`, text: BASE.slice(0, at) })
const places = Array.from({ length: BASE.length }, (_, at) => at)

export const documents = [
  ...Object.entries(written).map(([name, text]) => ({ name, text })),
  ...places.map(cut),
  ...places.map((at) => ({ name: `without unit ${at}`, text: BASE.slice(0, at) + BASE.slice(at + 1) })),
  ...places.flatMap((at) =>
    INSERTED.filter((_, i) => (i + at) % 3 === 0).map((piece) => ({
      name: `${JSON.stringify(piece)} at unit ${at}`,
      text: BASE.slice(0, at) + piece + BASE.slice(at),
    }))
  ),
  ...randomTexts(2041, 400).map((text, i) => ({ name: `random ${i}`, text })),
]
