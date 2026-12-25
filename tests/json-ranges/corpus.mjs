/**
 * The documents `JsonDocument.parseRanged`'s ranges are held against
 * jsonc-parser's on: `scripts/gen-json-ranges.mjs` records what jsonc-parser
 * answers for each, and `tests/run.js` parses each in Nish and compares.
 *
 * Every one is valid JSON, since `parseRanged` answers no tree for any other.
 * After an edit here, run the generator again: the check fails on a document
 * the recorded ranges do not have.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const suite = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "json-suite", "test-parsing.txt")

/** The JSON files JSONTestSuite says every parser accepts, unpacked from the form `pack.js` writes. */
const accepted = fs
  .readFileSync(suite, "utf8")
  .split("\n")
  .filter((line) => line.startsWith("y_"))
  .map((line) => {
    const space = line.indexOf(" ")
    const bytes = line
      .slice(space + 1)
      .replace(/%([0-9A-F]{2})/g, (_, hex) => String.fromCharCode(Number.parseInt(hex, 16)))
    return {
      name: line.slice(0, space),
      text: new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(Buffer.from(bytes, "latin1")),
    }
  })

/** One of every value kind, as an object's members and as an array's elements. */
const kinds = {
  string: "text",
  empty: "",
  yes: true,
  no: false,
  nothing: null,
  integer: -12,
  fraction: 3.25,
  object: { inner: 1 },
  array: [1, "two"],
  emptyObject: {},
  emptyArray: [],
}

/** An OpenAPI document of the shape a linter reads, with text outside ASCII and outside the BMP. */
const openapi = {
  openapi: "3.1.0",
  info: { title: "Caf\u00e9 \u{1f355}", version: "1.0.0", description: 'Line one\nline "two"\t\\ end' },
  servers: [{ url: "https://example.com/v1" }],
  paths: {
    "/pets/{id}": {
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer", minimum: 0 } }],
      get: {
        operationId: "getPet",
        responses: {
          200: { description: "\u6210\u529f", content: { "application/json": { example: null } } },
          default: {},
        },
      },
    },
  },
  tags: [],
}

/** `depth` arrays and objects by turns, each the only thing in the one around it, with a value after each. */
const nested = (depth) => {
  let text = "0"
  for (let i = 0; i < depth; i++) {
    text = i % 2 === 0 ? `[ ${text}, ${i}]` : `{"k${i}" :${text},"after": ${i} }`
  }
  return text
}

/** The documents, each with the name a failure is reported by. */
export const documents = [
  { name: "a string alone", text: '"alone"' },
  { name: "a number alone, blanks around it", text: " \t\r\n -0.5e-3 \n" },
  { name: "a literal alone", text: "null" },
  { name: "every kind, minified", text: JSON.stringify([kinds, Object.values(kinds)]) },
  { name: "every kind, indented", text: `${JSON.stringify([kinds, Object.values(kinds)], null, 2)}\n` },
  {
    name: "every blank between every token",
    text: '\n\t{ \r\n"a"\t: \r[\n1 ,\t2\r\n, { } , [ \n ] ]\r,\n"b" \n:\t"x" }\r\n',
  },
  {
    name: "every number form",
    text: "[0, -0, 10, 1.50, 1e5, 1E+5, 1.25e-05, 123456789012345678901234567890]",
  },
  {
    name: "every escape, in a key and in a value",
    text: String.raw`{"\"\\\/\b\f\n\r\t\u0041\u00e9\ud83d\ude00" : "\"\\\/\b\f\n\r\t\u0041\u00e9\ud83d\ude00", "after": 1}`,
  },
  { name: "strings that hold brackets and commas", text: '{"{[,:": "}],", "a]": ["[", ",", ":"], "z}": 0}' },
  {
    name: "text of two, three and four bytes a character, in keys and in values",
    text: '{"\u00e9\u00df": "\u00fc\u00f1", "\u4e2d\u6587": ["\u20ac", "\u6f22\u5b57"], "\u{1f600}": {"\u{1f468}\u200d\u{1f469}": "\u{10ffff}"}, "z": 1}',
  },
  {
    name: "characters jsonc-parser takes for blanks or line breaks, inside strings",
    text: '["\u2028", {"\u2029\u0085": "\u00a0\u3000"}, "\ufeff", "\u200b", 1]',
  },
  {
    name: "keys a JSON Pointer escapes, and an empty one",
    text: '{"a/b": 1, "m~n": {"": [2]}, "": 3, " ": 4, "0": [5]}',
  },
  { name: "sixty containers deep", text: nested(60) },
  {
    name: "an object of sixty members",
    text: JSON.stringify(
      Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`k${(i * 37) % 60}`, { v: i }]))
    ),
  },
  { name: "an OpenAPI document", text: JSON.stringify(openapi, null, 2) },
  { name: "a repeated key", text: '{"a": 1, "b": [true], "a": {"c": 22}}' },
  ...accepted,
]
