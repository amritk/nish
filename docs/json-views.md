# The JSON table

The table is what a typed-JSON decode writes when its result goes to a web
page as views rather than as objects. WebAssembly checks and coerces the JSON
once and writes a run of `i32` words that say where each value is. The page
copies the words out, keeps the JSON bytes it passed in, and reads both
through view classes the compiler generates.

This page fixes the format. The decoder writes it, the views read it, and a
view's edits stay inside it, so a change to any of the three starts here.
`jsonDecodeTable` writes it, and `jsonDecodeTableCoerce` does for a `coerce`
class; nothing reads it yet. What a class may hold is
[Typed JSON](LANGUAGE.md#typed-json-nishjson-typed)'s to say.

The words are a copy, and none of them is a pointer into the module's memory.
Every byte offset counts from the first byte of the array the decoder was
given, as `errorAt` does, so a decoder that started part-way into its array
changes no offset. The page keeps that whole array, and must not change its
bytes while it uses the document.

## Words and rows

- **A row is a run of words, named by the index of its first word.** Another
  row holds that index to point at it.
- **Every row the decoder writes starts at an even index,** after a zero word
  where it has to. An `f64`, an `i64` or a `u64` stands at an even distance
  from its row's start, so it is at an even index, and a `Float64Array` or a
  `BigInt64Array` over the same buffer reads it. A string slot is two separate
  `i32`s, and in a map it can start at an odd index.
- **Words 0, 1 and 2 are zero, always.** They make two rows that nobody
  writes: row 0 is `null` or an empty list, and row 1 is an empty map. Read as
  a list, row 0 has a count of 0. Read as a map, row 1 has a count of 0 and an
  index size of 0.
- **A row, a count and a string's length word are never negative** as decoded,
  so a negative one always marks [an edit or a default string](#slots-that-point-into-the-side-array).
  A number's own words and a flags word can be negative and mean nothing by it.
- **A record with no slots has a row all the same:** an index like any other,
  never 0, with no words there to read.

## The header

| Words | Field | Holds |
| --- | --- | --- |
| 0 to 2 | | Zero: rows 0 and 1 above. |
| 3 | layout hash | Which build of the class wrote the table. |
| 4 to 7 | map key | The 128-bit key of [every map's hash index](#a-maps-hash-index) in this table, lowest word first. |
| 8 | root | The root record's row; 0 when `code` is not `JSON_DECODE_OK`, and there is nothing to read, whatever words follow the header. |
| 9 | `code` | What the decode answered: `JSON_DECODE_OK`, or why a strict decode failed. Under `coerce` it is `JSON_DECODE_OK`, or `JSON_DECODE_TABLE_LIMIT` past [a limit](#limits). |
| 10 | `errorAt` | The decoder's own `errorAt`. A strict decode's is the byte offset of its failure. Under `coerce` it is that of the first problem, a repair or a stop. -1 when there was none. |
| 11 | `stopped` | Under `coerce`, the code that reading stopped at; `JSON_DECODE_OK` when it read the whole input. |
| 12 | repair count | Under `coerce`, how many repairs were made, logged or not. |
| 13 | repair log | The row of a count, then four words for each repair the log kept: offset, code, keyword, action. 0 when it kept none. |

The first row the decoder writes is at 14. Words 11 to 13 are `stopped`,
`repairCount` and the repair log of `JsonCoerceDecoder`
([`std/json-typed.ts`](../std/json-typed.ts)), and are zero for a class without
`coerce`. The table does not carry the decoder's `reason` or `failedKeyword`.

**The layout hash** is a 32-bit FNV-1a over the root class. For each field it
takes in all that a reader's words rest on:

- its name, and its key on the wire, or that it has none: a presence field, a
  `rest` field and the one field of an `unwrap` class are never a key in the JSON;
- its kind, its exact type (an array's item type and a map's value type
  included), and whether it is nullable;
- the place of its slot in the record, and of its bit if it has one;
- its default string, if it has one;
- an enum's members and their values, and a union's variants and their tags,
  in the order their indexes count;
- a tag field's own text on the wire, which a class has whether or not a union
  holds it.

The walk takes a class's fields in declaration order, and goes into the classes
a field reaches before it takes the next field: a union's variants in the order
of their indexes. A class reached a second time adds only its number in the
walk, which is what ends the walk of a recursive class. The compiler writes one
value into the wasm and into the views, so a view refuses a table from another
build, such as a stale cached `.wasm` beside a new `.mjs`.

## A record

A record is one object of a class. Its slots stand in this order:

1. the two-word slots, in the order the class declares their fields;
2. the flags words, as many as its bits need, 32 to a word;
3. the one-word slots, in declaration order.

Each `boolean` field has one flags bit, a presence field included. Bits are
given in declaration order from the lowest bit of the first flags word.

## Slots by kind

The kinds are the `JSON_FIELD_*` constants of
[`src/features/json/typed.ts`](../src/features/json/typed.ts). Each has at
least one row here, and `node tests/run.js json-views` fails on one that has
none. "Items" are what follows a count.

| Kind | The field's type | Words | Holds |
| --- | --- | --- | --- |
| `JSON_FIELD_SCALAR` | `boolean` | a bit | One bit of a flags word. |
| `JSON_FIELD_SCALAR` | `i32`, `u32` | 1 | The value. |
| `JSON_FIELD_SCALAR` | `f64`, `i64`, `u64` | 2 | The value's 8 bytes, lowest word first. |
| `JSON_FIELD_SCALAR` | `string` | 2 | [A string slot](#a-string-slot). |
| `JSON_FIELD_CLASS` | a class | 1 | Its record's row. |
| `JSON_FIELD_CLASS` | `JsonRaw`, `JsonNumber` | 2 | A string slot over the raw text: the value's first byte to its last, or for a `JsonNumber` [coerced from a string](#options), the number inside the quotes. |
| `JSON_FIELD_ARRAY` | an array of `i32`, `u32` or `boolean` | 1 | The row of a count, then one word per item; a `boolean` is 0 or 1. |
| `JSON_FIELD_ARRAY` | an array of `f64`, `i64` or `u64` | 1 | The row of a count, one unused word, then two words per item. |
| `JSON_FIELD_ARRAY` | an array of `string` | 1 | The row of a count, one unused word, then a string slot per item. |
| `JSON_FIELD_CLASS_ARRAY` | an array of a class | 1 | The row of a count, then each item's row. |
| `JSON_FIELD_CLASS_ARRAY` | an array of `JsonRaw` or `JsonNumber` | 1 | As an array of `string`, over the raw text. |
| `JSON_FIELD_ENUM` | an enum, numeric or string | 1 | The member's index in declaration order; of two members with one number, the first. |
| `JSON_FIELD_ENUM_ARRAY` | an array of an enum | 1 | The row of a count, then one member index per item. |
| `JSON_FIELD_MAP` | `Map<string, V>` | 1 | [A map's row](#a-map). |
| `JSON_FIELD_UNION` | a tagged union | 1 | The row of two words: [the variant's index](#a-unions-variant-index), then that variant's record's row. |
| `JSON_FIELD_UNION_ARRAY` | an array of a tagged union | 1 | The row of a count, then one word per item: the index of that item's own two-word row, as a tagged union's slot holds. |
| `JSON_FIELD_TAG` | a variant's tag | 0 | Nothing: the variant's index says it, and [the reader](#what-a-reader-must-do) writes the tag from that. |

### A union's variant index

The index counts the variants from 0 in the order `variantsOf`
([`src/checker/types.ts`](../src/checker/types.ts)) gives them, which is not
the order the program writes them in: the compiler sorts a union's variants, so
that `A | B` and `B | A` are one type. The decoder and the views must both take
the order from there.

### A string slot

The first word is the byte offset of the string's contents, just past its
opening quote. The second is its length word:

| Bits | Mean |
| --- | --- |
| 0 to 28 | The length in bytes, as written in the JSON. |
| 29 | The contents hold an escape, so they have to be unescaped. |
| 30 | The contents hold a byte outside ASCII. |
| 31 | Never set by a length; the word is -1 in [a slot that points into the side array](#slots-that-point-into-the-side-array). |

Bit 29 is never set over raw text, which is read as it was written.

### A map

A map's row holds a count, an index size, the entries in document order, then
a hash index when there are more than 8. The index size is the hash index's
length in words, and 0 when there is none.

An entry is its key, a string slot, and then its value, laid out as the kind
of `V` says. It takes three words for a one-word value and four for a two-word
one. A `boolean` value takes a whole word, 0 or 1, as an array's item does.

### A map's hash index

The size is the first power of two from 16 up that is at least twice the
count. A key's place is its hash's low bits, `hash & (size - 1)`, and a taken
place moves on to the next one, from the last back to the first. A place holds
the entry's number plus one, counted from the first entry, and 0 is empty.

The hash is the one a `Map<string, V>` uses
([`src/features/collections/emit.ts`](../src/features/collections/emit.ts)):
SipHash-1-3, its two halves XORed to 32 bits and a result of 0 moved to 1, over
the key's unescaped UTF-8 bytes. Two spellings of one key, one with an escape,
therefore find the same entry. Its 128-bit key is four hashes of fixed strings
under the program's own random key, so it changes from run to run as that does,
and the program's own key never leaves it. The views compute the hash in
JavaScript with pairs of 32-bit numbers, from the key in the header.

The key is there because whoever wrote the document chose its map keys. Under
a hash with no key they could choose ones that collide, and every `get`, and
the decoder's check for a repeated key, would become a scan
(JSON-13 in [the JSON record](security/json.md)). A seeded FNV-1a does not
help: its low bits depend only on the seed's low bits. The page may hold the
key, because the page supplied its random bits. `toObject` and `toJSON` never
write it.

**A table tells whoever receives it the key**, and every table of one process
has the same one. A server that sends a table to the peer that wrote the
document therefore lets that peer choose colliding map keys for the documents
it sends next. Send such a peer the JSON, not the table. Where it must have the
table, `maxMapKeys` on the decoder is what bounds the work: the keys of one
document are at most that many, so the most a lookup passes over is too.

## Options

| Option | In the table |
| --- | --- |
| nullable class or union (`T \| null`) | Row 0 is `null`. |
| nullable array | Row 0 is `null`. An empty list then has a row of its own, with a count of 0. |
| nullable map | Row 0 is `null`, and row 1 is still an empty map. |
| nullable `string`, `JsonRaw` or `JsonNumber` | Offset 0 with length 0 is `null`. An empty string's offset is never 0, because its quote comes before it. |
| `optional` | The slot of a missing key holds [the field's default](#defaults-that-are-not-in-the-json). |
| `presence` | The presence field has a flags bit of its own, read as a `boolean`: whether the key was given. The recorded field's slot does not change, and a missing key is still an error in a strict class unless the field is `optional` too. `toObject` and `toJSON` leave the presence field out, because it is never on the wire. |
| `rename`, `ref` | No word changes. The views use the field's name, and `toObject` and `toJSON` use the key on the wire. |
| `unwrap` | The record is laid out as usual. `toObject` and `toJSON` write its one field's value, as `jsonEncode` does. |
| `rest` | The field is a map of `JsonRaw`, laid out as any map. `toObject` and `toJSON` write its entries among the class's own keys, as `jsonEncode` does. |
| `tag` | No word changes. It is the string `toObject` and `toJSON` write for the variant's tag, in place of the enum member's own. |
| `unknown`, `constraints` | Nothing: they decide what the decode accepts. |
| `coerce` | No slot changes; words 11 to 13 of the header are set. |

A coerced value needs no text of its own. A number or a `boolean` coerced to a
`string` is the offset and length of its token in the JSON, which has no quote
to step past. A string coerced to a number is that number, in its slot. A string
coerced to a `JsonNumber` is the text between its quotes, as `jsonDecode` keeps
it.

## Defaults that are not in the JSON

A key that is missing, or a value that a repair gave up on, has its field's
default in its slot. The decoder writes it there when it knows the field needs
it, so a document that gives every key writes no default.

Numbers, `boolean`s, enum members, `new C()`, `[]` and `new Map()` are ordinary
slots. A string default, such as `"string"`, is nowhere in the page's bytes, so
the compiler numbers every such text the root class reaches, from 0. The slot
holds that number as an index into the document's side array, which starts as a
copy of those texts. The `null` of a `new JsonRaw()` and the `0` of a
`new JsonNumber()` are texts of this kind, for a field and for the items or
values of one: a list or a map of either always takes a number, for the item a
repair gives up on.

`new C()` is a record of `C`'s own defaults. `new C(1)` is not in the table: what
a constructor makes of an argument is known only by running it, so
`jsonDecodeTable` refuses an `optional` field with such a default (NL2919). It
refuses one of `new C()` too where the compiler cannot tell what `C` holds
without running it: a field that starts as a computed value, such as
`n: i32 = LIMIT`, or a constructor that assigns a number or calls a function,
for example.

The numbers follow the walk the [layout hash](#the-header) takes. Each field
with such a text takes the next number, and equal texts in two fields take two.

`""` needs no number in a field that is not nullable, where offset 0 with
length 0 reads as `""`. In a nullable field those words mean `null`, so there
it takes a number like any other text.

## Slots that point into the side array

Each document has a side array on the page, for values that are neither in the
words nor in the JSON. Three words can point into it:

| Where | State | Means |
| --- | --- | --- |
| a string slot | the second word is -1 | The text is the side array's item at the first word. |
| a slot that holds a row | the word is negative | The value is the side array's item at `~word`. |
| the count of a list's or a map's row | the word is negative | An edit has moved the whole list or map to the side array's item at `~word`, and the rest of the row is stale. |

The decoder writes only the first, and only for a default string. The others
come from an edit on the page. A number, a `boolean`, an enum member and a
`null` are edited in place and need no state.

Rows 0 and 1 are shared by every field that uses them, so an edit never writes
to either. An empty list or map there takes its first item by pointing the
slot that held the row into the side array.

## What a reader must do

- **Check the layout hash first.** On a mismatch, throw a `TypeError` that
  names the class, and read nothing else.
- **`toObject()` gives a plain object with the keys `jsonEncode` writes,** with
  each `i64` and `u64` as a `bigint`. A map's keys and a `rest` field's are set
  as own properties, so a `__proto__` key changes no prototype.
- **An enum is written as its member's own value, never its index:** a number
  or a string, as `jsonEncode` writes it. A variant's tag comes first in its
  object and is always a string: the class's `tag` option, or else the string
  member's text, or else the numeric member's name.
- **`toJSON()` gives the same object with `i64` and `u64` as numbers.** It
  throws a `RangeError` for one beyond 2^53 or below -2^53, so
  `JSON.stringify(view)` never silently loses the digits of either type.
- **Raw text is parsed by both, and can lose digits there.** A `JsonRaw` or
  `JsonNumber` becomes what `JSON.parse` makes of its text, which holds a
  number to an `f64`'s precision: `9007199254740993` becomes
  `9007199254740992`, with no error. The view's own property gives the text,
  with every digit.
- **Both stop with a `RangeError` at the 65th open object or array,** where
  `jsonEncode` stops (`JSON_WRITER_MAX_DEPTH` in
  [`std/json.ts`](../std/json.ts)). An edit can make a value hold itself, and
  this is what ends that walk. Depth is counted on the value written, not on
  the document it came from: the decoder reads 128 levels by default, so a value
  with 65 of them in its fields decodes, its views read it, and only these two
  refuse it, while a document that is deep only in a key the class skips is
  written whole. As in `jsonEncode`, what is open inside a raw text does not
  count.

## Limits

| What | At most |
| --- | --- |
| one string, key or raw text, as written in the JSON | 512 MiB, less one byte: the 29 bits of a length |
| the end of the JSON in the decoder's array | byte 2147483583, 2 GiB less 65 bytes: the tokenizer's own limit |

Past the first, or when the table does not fit its words, the decode answers
`JSON_DECODE_TABLE_LIMIT` (-28). A `coerce` decode answers it too, since a table
cut short is not a repaired document. How many words a table may take is
`JsonTable.maxWords`; with fewer than the header's 14 there is no header, and the
code is only the one the call answers. Past the second, the tokenizer refuses the input before a
byte is read, with `JSON_TOK_ERR_WINDOW`
([`std/json-tokenizer.ts`](../std/json-tokenizer.ts)), as in any typed decode.

## Adding a kind

A new `JSON_FIELD_*` constant needs three things: a row in
[Slots by kind](#slots-by-kind), the decoder's code that writes it, and the
view that reads it. The check sees only the first.
