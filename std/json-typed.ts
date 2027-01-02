/**
 * `nish/json-typed` — decode a JSON object into a class, and encode a class
 * back, with code the compiler writes from the class's fields.
 *
 *     import { JsonLimits } from "nish/json-tokenizer";
 *     import { JsonWriter } from "nish/json";
 *     import { JsonDecoder, jsonDecode, jsonEncode } from "nish/json-typed";
 *
 *     class Point { x: i32 = 0; y: i32 = 0 }
 *
 *     const d = new JsonDecoder(body, 0, toI32(body.length), new JsonLimits());
 *     const p = new Point();
 *     if (jsonDecode(d, p) === 0) {
 *       const w = new JsonWriter(out, 0);
 *       jsonEncode(w, p);              // out[0 .. w.end) is {"x":..,"y":..}
 *     }
 *
 * **What is generated, and from what.** `jsonDecode(d, out)` and `jsonEncode(w,
 * value)` are generic, and the bodies written below are not what runs natively:
 * the compiler lowers every call in place, in the module that makes it, to code
 * it writes from the layout of the class the call binds `T` to
 * (`src/features/json/typed.ts`, `src/features/json/emit.ts`).
 *
 *  That code is straight-line calls into the methods of `JsonDecoder` and the
 *  functions here for each field, and into `JsonWriter`'s, so all of the parsing
 *  is the tokenizer's and all of the writing is the writer's. A field may be an
 *  `i32`, `u32`, `i64`, `u64`, `f64` (or `number`), `boolean` or `string`, a
 *  numeric enum (its number), a string enum (its member's string), a class
 *  decoded the same way, a tagged union of
 *  classes, a `JsonNumber`, an array of any of those, a `Map<string, V>` (a
 *  JSON object) whose `V` is any of these, or a string, class, union, array or
 *  map `| null`; anything else is refused at the call, naming the field
 *  (docs/LANGUAGE.md, "Typed JSON").
 *
 * **Call shapes.** `jsonDecode(d, out)` reads the one JSON object `d` holds
 * into `out`, a declared class, and answers `d.failed`: `JSON_DECODE_OK` (0)
 * or the first error's code. `jsonEncode(w, value)` writes `value` to the
 * writer `w` as one JSON object and answers nothing; the writer's own sticky
 * code reports a failure. The decoder is a `JsonDecoder`, a `JsonTokenizer`
 * over the input and a sticky error, and the encoder is the `JsonWriter` the
 * call is given, so the encoding is written in the writer's modes: a writer
 * set with `setIndent(2)` encodes what `JSON.stringify(v, null, 2)` writes,
 * and a `setStrict(true)` writer fails a NaN or infinite `f64` field with
 * `JSON_WRITE_NON_FINITE`.
 *
 * **What a field may be**, and how each maps:
 *
 *     Field type                    JSON                          Decoded with    Encoded with
 *     i32, u32, i64                 an integer, no fraction or    d.i32(),        w.i32, w.u32,
 *                                   exponent, in the type's       d.u32(),        w.i64
 *                                   range                         d.i64()
 *     u64                           digits alone, no sign,        d.u64()         jsonEncodeU64
 *                                   fraction or exponent, up to
 *                                   2^64 - 1
 *     numeric enum E                the number of one of E's      d.i32(), then   w.i32
 *                                   members                       a switch
 *     string enum E                 the string of one of E's      d.enumString(), w.string of
 *                                   members                       then its bytes  the member's
 *                                                                 against each    string
 *                                                                 member's
 *     f64 (number in f64 mode)      any number; past the double   d.f64()         w.f64
 *                                   range an infinity, which the
 *                                   writer writes as null
 *     boolean                       true, false                   d.boolean()     w.boolean
 *     string, string | null         a string, and null for the    d.string(cur)   w.string,
 *                                   second                        jsonEncodeStringOrNull
 *     class C, C | null             an object, and null for the   C's own         C's own
 *                                   second                        decoding, into  encoding
 *                                                                 the object the
 *                                                                 field holds
 *     T[], T[] | null              an array, and null for the    d.i32Array(cur) jsonEncodeI32Array
 *                                   second                        and its kin, or and its kin, or
 *                                                                 C's or E's per  C's or E's per
 *                                                                 element         element
 *     Map<string, V>, or | null     an object whose keys are the  keys in order,  entries in the
 *                                   map's, each value a V         each value set  map's order
 *     JsonNumber                    any number, kept as the text  d.number(n)     jsonEncodeNumber
 *                                   it is written in
 *     tagged union U, U | null      an object whose tag names a   the variant's   the variant's
 *                                   variant, and null for the     decoding, into  encoding, its
 *                                   second                        the object held tag first
 *                                                                 when its tag
 *                                                                 matches
 *
 * A `Map`'s `V` is any type in this list, `| null` or not, a `Map` included;
 * `JsonNumber` may stand alone, be `| null`, be an array's element or be a
 * `Map`'s value. The code written for a nested class, an array's element class,
 * a `| null` field's class and a `Map`'s values is the same code, so it
 * recurses as the data does.
 *
 * Anything else is refused at the call's argument, naming the class and the
 * field (NL2485 for a field type, such as an `f32`, an `i32[][]`, a
 * `Level[][]`, a `Set`, an array of maps, a `Map` not keyed by `string` (an
 * enum key included) or a `Map` whose values cannot be written, and a generic
 * class of the program's own). An enum that mixes string and numeric members
 * is not one the language declares (NL1043), an enum is never `| null`
 * (NL2010) and a `const enum` is refused where it is declared (NL2285).
 *
 * A value that is not a declared class (an interface, a generic class or any
 * other type) is NL2486; decoding into an interface is left for a later
 * version. A call inside a generic function is checked for each class an
 * instantiation binds.
 *
 * **Reading the class.** A class the decoder has to make itself, an array's
 * element past the end, a `| null` field that holds `null` or a map's value,
 * is made with `new C()`, so its constructor takes no parameters (NL2488).
 * Decoding assigns every field, so a `readonly` one is refused (NL2487). A
 * decode stores what it makes into the object it fills, so a call inside a
 * `using a = arena()` block is refused (NL2424); an encoding only reads the
 * object and keeps nothing, so it may run inside one. Two fields holding one
 * object are decoded into it twice, the second winning.
 *
 * **Finding the field.** The code written for a class of three or more fields
 * switches on the key's length in bytes, so a key is compared only with the
 * names of that length. Where three or more names share a length, it switches
 * once more, on the key's byte at the one position where those names differ
 * most, and calls `keyIs` for each name with that byte there, in declaration
 * order; a byte none of them has is an unknown key at once. One or two names
 * are compared in turn with `keyIs`.
 *
 *  A key with an escape has no byte to switch on there and is compared with
 *  every name of its length, so `"id"` is the field `id`; a field name that is
 *  not ASCII is dispatched by its UTF-8 bytes like any other.
 *
 * **The decoding rules.** A JSON object's keys are the class's field names,
 * byte for byte, or the keys its options give them, found by the key's length
 * and then, among three or more names of that length, by one of its bytes:
 *
 *     class Account {
 *       static readonly json = { rename: { userId: "user_id" }, optional: ["tags"] };
 *       ...
 *     }
 *
 * The compiler reads that literal; it is not a field. Every field is required
 * but an optional one, whose missing key sets it to its default, a key may
 * appear once, and a key that names no field is an error unless `ignoreUnknown`
 * is set, when its value is stepped over, checked but not kept; the `unknown`
 * option decides that for one class instead. A number must
 * fit its field: an integer field takes an integer written without a fraction
 * or an exponent and in the field's range, and `f64` takes any number.
 *
 * `null` is accepted only by a field whose type is `| null`. Fields are written
 * to `out` as they are read, in the input's order: a nested object is decoded
 * into the object the field already holds, an array's elements into the
 * elements it already has, with new ones made past its end and the rest dropped
 * (so a reused object reuses its arrays and objects, and `Arena.used()` stays
 * flat: it is flat over 1,000 decodes of a three-level object), and a string
 * field keeps the string it holds when the input's is equal.
 *
 * A string that changes is a new string, made by one `String.fromBytes`,
 * straight from the input when it has no escape and from its unescaped bytes
 * when it has one. A class the decoder has to make — an array element past the
 * array's end, a `| null` field that holds `null`, or a map's value — is made
 * with `new C()`.
 *
 * A map is emptied once the object opens, then each key is read as a new string
 * and its value as a `V` made fresh for the key (a zero, `""`, the enum's first
 * member, `null`, or a new object, array or map) and `set`, so the entries are
 * the input's, in the input's order. A key the object gave already is
 * `JSON_DECODE_DUPLICATE` before its value is read, however either is escaped.
 * A value whose read fails is not `set`, so a map never holds a value the input
 * did not give.
 *
 * Unlike the rest of a decode, a map's entries are made anew each time, so
 * decoding into a map allocates its keys and values. Every map of one decoding
 * takes at most `maxMapKeys` keys between them (4,096 unless set), the keys of
 * a map inside another map included; the key past it is `JSON_DECODE_MAP_LIMIT`
 * before it is read, and `reset` starts the count again. At `0` or below no map
 * may take a key, and `{}` is the one map value accepted. Encoding writes the
 * entries in the map's own order, which is insertion order.
 *
 * That differs from a JavaScript object in one case: a key that reads as an
 * array index (`"1"`) keeps its place, where `JSON.parse` would move it first.
 *
 * **A class's options** are one `static readonly json` object literal written
 * in the class, which the compiler reads when it writes the class's code. It
 * is not a field: it has no slot, the class's layout is what it would be
 * without it, and the program cannot read it. It is the one `static` member a
 * class may declare. A class without it is decoded exactly as before. Its
 * options are checked where the class is declared, whether or not any call
 * decodes the class. There are nine, each a literal and none a default
 * other than being absent:
 *
 *  - `rename`, an object mapping a field to its key on the wire, a string
 *    literal of any bytes. `{"user_id":7}` is decoded into `userId` and
 *    `userId` is encoded as `"user_id"`; the field's own name is then a key
 *    no field has. The key is dispatched like any other, escapes and
 *    non-ASCII included. Without it a field's key is its name.
 *  - `optional`, an array of field names whose key may be missing. A missing
 *    one sets the field to its default, on a fresh object and on one
 *    decoded into again, so a reused object keeps nothing an earlier input
 *    gave it, and allocates nothing to do it. An optional field's default is
 *    its initializer, or, with none, what its constructor assigns it once and
 *    unconditionally: `[]`, `new Map()`, or `new C()` with no arguments for a
 *    class (`JsonNumber` included) whose constructor only assigns defaults.
 *    Such a default is reset in place: the array or map is emptied and the
 *    object's fields reset, so a reference kept to it from an earlier
 *    decoding sees the reset. A key that is given is read like any other: once, and of
 *    its field's type. Without it every field is required and a missing key is
 *    `JSON_DECODE_MISSING`.
 *  - `presence`, described below. Without it nothing is recorded.
 *  - `tag`, a string literal: what a variant of a tagged union writes as its
 *    tag, described below. Without it, or with `tag: ""`, the tag is the enum
 *    member's name, or for a string enum the member's string.
 *  - `unwrap`, a string literal: the one field besides its tag that a variant
 *    of a union is read and written as, alone, so that the union's decoder
 *    picks the variant by the JSON kind of the value's first token. Every
 *    variant of such a union is unwrapped, each a different kind.
 *  - `ref`, `true` or `false`: whether the class's `string | null` field
 *    `ref` reads the object's `$ref` key, described below. Without it, or
 *    with `ref: false`, `$ref` is a key like any other.
 *  - `rest`, a string literal: the class's `Map<string, JsonRaw>` field that
 *    keeps every key the class does not declare, described below. Without it
 *    such a key is `JSON_DECODE_UNKNOWN`, or skipped under
 *    `ignoreUnknown`.
 *  - `unknown`, `"ignore"` or `"error"`: what a key the class does not
 *    declare is, stepped over or `JSON_DECODE_UNKNOWN`, whatever the
 *    decoder's `ignoreUnknown` says. It is the class's alone: a nested class
 *    follows its own. Without it the decoder decides.
 *  - `constraints`, an object mapping a field to an object of JSON Schema
 *    validation keywords, described below. Without it a field is checked
 *    for its type alone, by exactly the code a class without it has.
 *
 * Each misuse has its own diagnostic:
 *
 *     NL2492  `static json` without `readonly` but with a type, `static
 *             readonly json` with a type annotation, or on a generic class
 *     NL2493  options, `rename`, a key or an `optional` entry not written as
 *             the literal it must be (a module constant, an array for the
 *             object, a string for `optional`'s array); `presence` or one of
 *             its entries not an object literal of string literals
 *     NL2494  an option other than `rename`, `optional`, `presence`, `tag`,
 *             `unwrap`, `ref`, `rest`, `unknown`, `constraints` and `coerce`
 *     NL2495  a name that is not one of the class's fields; `presence` naming
 *             a field or a presence field the class does not declare
 *     NL2496  a rename to a value that is not a string
 *     NL2497  two fields with one key (a rename to another field's own name
 *             included), or a field renamed or made optional twice
 *     NL2498  an optional field with no initializer that its constructor
 *             does not assign
 *     NL2499  a rename to a key that is not valid UTF-8, a lone surrogate such
 *             as `"\ud800"` included, which no input could give
 *     NL2592  a presence field that is not a `boolean`, is `readonly`, is the
 *             field it records, records two fields, is recorded by a presence
 *             field of its own or is renamed or made optional; a field
 *             recorded twice
 *     NL2722  a `tag` that is not a string literal
 *     NL2724  a `tag` on a class with no field whose type is one enum member
 *     NL2863  an `unwrap` that is not a string literal naming the one field a
 *             class has besides its tag, or given with another option
 *     NL2864  two unwrapped variants of one union whose values are one kind
 *     NL2865  a union with some variants unwrapped and some not
 *     NL2866  an unwrapped field of no one kind: `| null`, a union, a `JsonRaw`
 *     NL2867  a `ref` that is not `true` or `false`, or on a class whose
 *             field `ref` is missing, not a `string | null` initialized to
 *             `null`, or made optional or renamed by another option
 *     NL2873  a `rest` that is not a string literal, names a field that is
 *             not a `Map<string, JsonRaw>`, or names one another option names
 *     NL2883  an optional field with no initializer whose constructor
 *             assigns it twice, under a condition or a value other than
 *             `[]`, `new Map()` or `new C()`, or does more than assign them
 *     NL2884  an optional field's `new C()` default whose class takes
 *             constructor arguments or does more than assign defaults
 *     NL2885  an `unknown` that is not `"ignore"` or `"error"`, or given with
 *             `rest`
 *     NL2894  a `constraints` keyword that is not one this option checks
 *     NL2895  a keyword on a field whose type it does not apply to
 *     NL2896  a keyword's value that is not a literal it can check
 *     NL2897  a lower bound above its upper bound
 *     NL2898  a `pattern` that `regexCompile` refuses
 *     NL2899  a `format` that `jsonFormatId` does not know
 *     NL2900  an `enum` or `const` value that is not of the field's type
 *
 * A spread in the literal is refused (NL2711), a computed key as it is
 * anywhere (NL1041), a subclass by `extends`, and a second `static readonly
 * json` is a duplicate member. The options are not a value: `User.json` names a
 * class where a value is due, and is refused as any class name there is.
 *
 * Only `static readonly json` may leave out its type: written `static json = {
 * ... }`, or as an instance field, it is an ordinary field to the parser and
 * needs one, and an instance field called `json` with a type is an ordinary
 * field, read and written under its own name. A field or a method called `json`
 * may come before or after the options. Under Node the literal is a static
 * property of the class that nothing reads.
 *
 * **Which keys were given.** An optional field's missing key and a key given
 * the field's default leave the same value; the `presence` option tells
 * them apart. It names, for a field, a `boolean` field of the same class that
 * each decoding sets to whether the input gave that field's key — true for a
 * key given `null` too:
 *
 *     class UserPatch {
 *       static readonly json = { optional: ["name", "email"], presence: { name: "hasName", email: "hasEmail" } };
 *       name: string = "";
 *       email: string | null = null;
 *       hasName: boolean = false;
 *       hasEmail: boolean = false;
 *     }
 *
 * Any field can be recorded, of any kind and optional or not. A presence field
 * is off the wire: no key reads it, encoding leaves it out, and no option
 * renames it, makes it optional or records it. It is set when the object
 * closes, from the flag the decoder already keeps per field to find a duplicate
 * or a missing key, so recording costs one store per recorded field and
 * allocates nothing, and a class that records nothing compiles to the code it
 * did before.
 *
 * Each object sets its own, so a nested class or an array element answers for
 * its own keys. A decoding that fails may set some of them and not others (when
 * the input is not an object, none), so read them only when `jsonDecode`
 * answered `JSON_DECODE_OK`.
 *
 * **Following a `$ref`.** With `ref: true` the field `ref` reads the key
 * `$ref`, optional, and is written back as `"$ref"`. Decoding stays one pass
 * and keeps the ref as text; `jsonResolveRef` follows it later, against a
 * table the caller names (an OpenAPI document's `components.schemas`), to the
 * table's own object, with a hop cap and a loop check that each answer a
 * `JSON_DECODE_REF_*` code. A ref to another document is refused, never
 * fetched.
 *
 * **Keeping unknown keys.** With `rest: "extra"` the field `extra`, a
 * `Map<string, JsonRaw>` that is not a key itself, keeps every key the class
 * does not declare (a vendor `x-*` key, an `info` object a schema leaves
 * open), each value's text verbatim, in document order. Decoding clears it
 * first, so a reused object keeps no key an earlier input gave it; a key
 * given twice is `JSON_DECODE_DUPLICATE`, and the kept keys count against
 * `maxMapKeys`. A declared key never lands there: a renamed field's key, an
 * optional one, a variant's tag and, under `ref: true`, `$ref`.
 * `ignoreUnknown` changes nothing for such a class. Encoding writes the kept
 * keys after the declared fields, in the map's order, so decoding and then
 * encoding a document keeps every key; a kept key that is also a declared
 * one is written twice, and decoding the result is `JSON_DECODE_DUPLICATE`.
 *
 * **A merge patch (RFC 7396)** is that option's use: a patch class whose
 * every field is optional and recorded, decoded and then applied a field at a
 * time — a recorded key replaces its member, `null` on a `| null` field
 * removes it, an object field is applied the same way one level down, and an
 * array is replaced whole. `null` on a field that is not `| null` is
 * `JSON_DECODE_TYPE`, so a patch that removes what the type cannot lose is
 * refused before any of it is applied. `examples/merge-patch.ts` is the
 * recipe in full.
 *
 * **A tagged union.** A union of classes, each with a field whose type is
 * one member of one enum (`readonly kind: Kind.Num = Kind.Num`), is written
 * as one object whose tag picks the variant:
 *
 *     enum Kind { Num, Neg }
 *     class Num { readonly kind: Kind.Num = Kind.Num; value: f64 = 0 }
 *     class Neg {
 *       static readonly json = { tag: "negate" };
 *       readonly kind: Kind.Neg = Kind.Neg;
 *       arg: Expr;
 *       constructor() { this.arg = zero() }
 *     }
 *     type Expr = Num | Neg;               // {"kind":"negate","arg":{"kind":"Num","value":2}}
 *
 *     let e: Expr = zero();
 *     e = jsonDecodeUnion(d, e);           // d.failed says whether it worked
 *     jsonEncode(w, e);
 *
 * The tag's key is the tag field's name, or its `rename`, and every variant
 * gives the same one (NL2721). Its value is the enum member's name (a string
 * enum's member's string), or the variant's `tag` option, and no two variants
 * write the same one (NL2720). The
 * tag may be any key of the object: when it is the first, the variant is picked
 * at once; when it is not, the keys before it are stepped over, checked but not
 * kept, and the object is read again from its first key once the variant is
 * known. A nested union does the same inside the bytes its parent read ahead
 * over only when it is decoded, so each byte of the input is read again at
 * most once per level of nesting above it: at most `maxDepth` times
 * (docs/security/json.md, JSON-17), counted in `JsonTokenizer.unionReread`.
 *
 * `jsonDecode` decodes into the object it is given and cannot change which
 * class that is, so a union is decoded with `jsonDecodeUnion(d, prev)`, which
 * answers the object it decoded into: `prev` when the tag names `prev`'s
 * variant, a new one made by `new V()` when it does not or `prev` is `null`,
 * and `prev` when the decode fails (NL2719 refuses `jsonDecode` of a union;
 * NL2723 refuses `jsonDecodeUnion` of anything else). A union field, a union
 * array's element and a `| null` union field follow the same rule. Encoding
 * writes the tag first, then the variant's fields. A variant decoded alone,
 * by `jsonDecode`, reads its tag like any field and fails with
 * `JSON_DECODE_TAG` when it is not its own. The code is written once per
 * union, so a recursive union is one function that calls itself, and a
 * `Map<string, Expr>` decodes and encodes each value through it.
 *
 * A failed decode answers `prev` at the top only. A union field, element or
 * map value below it whose tag named another variant already holds the new
 * variant when the failure comes, decoded up to it, as any failed `jsonDecode`
 * leaves what it read: check `d.failed` before using the object.
 *
 * **Constraints.** `constraints: { age: { minimum: 0, maximum: 150 } }`
 * checks a field's value straight after it is read, with JSON Schema's
 * keywords: `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum` and
 * `multipleOf` on an integer, `f64` or `JsonNumber`; `minLength`,
 * `maxLength`, `pattern` and `format` on a string; `enum` and `const` on a
 * string or an integer; `minItems`, `maxItems` and `uniqueItems` on an
 * array; `minProperties` and `maxProperties` on a map. A value that fails one
 * is `JSON_DECODE_CONSTRAINT`, and `failedKeyword` names the keyword with
 * its `JSON_KEYWORD_*` constant. An integer bound is an `icmp`; an `f64`
 * bound fails unless the ordered test passes, so `NaN` fails every one; a
 * `JsonNumber` and `multipleOf` on a fraction are compared exactly on the
 * number's text. A length counts code points. A pattern is compiled
 * once per decoder and tested in time linear in the string, and what the
 * `multipleOf`s of one input divide in decimal is bounded by
 * `JsonLimits.maxMultipleOfSteps`. The checks are
 * `nish/json-constraints`'s, linked only into a program with a class that
 * declares `constraints`.
 * A `null` in a `| null` field is not checked. Encoding checks nothing.
 *
 * **Errors are sticky codes**, as the tokenizer's and the writer's are. The
 * first error sets `failed` to a negative code — a `JSON_DECODE_*` code here,
 * or the tokenizer's own `JSON_TOK_ERR_*` code when the text is not JSON or
 * crosses one of its `JsonLimits` — and `errorAt` to the byte offset of the
 * token it was found at. Every later call does nothing, and `jsonDecode`
 * answers `failed`; `reset` starts over. Nothing an input holds panics. After
 * an error, `out` holds a value of its type in every field, some of them
 * decoded and some as they were: an enum field or element never holds a number
 * that is no member's, because such a number is not stored. The codes:
 *
 *     Code                     Value  Condition                       errorAt
 *     JSON_DECODE_OK              0   nothing has failed
 *     JSON_DECODE_TYPE          -20   a value of the wrong JSON type  the value
 *     JSON_DECODE_RANGE         -21   a number its field cannot hold  the number
 *     JSON_DECODE_UNKNOWN       -22   a key that names no field       the key
 *     JSON_DECODE_DUPLICATE     -23   a key given twice               the second
 *     JSON_DECODE_MISSING       -24   a field the object lacks        the object's `}`
 *     JSON_DECODE_MAP_LIMIT     -25   more than maxMapKeys map keys   the first key past it
 *     JSON_DECODE_TAG           -26   a union's tag missing, not a    the tag's value, or
 *                                     string, or no variant's         the object's `{`
 *     JSON_DECODE_CONSTRAINT    -27   a value one of its field's      the value: an array's
 *                                     `constraints` refuses           `[`, a map's `{`
 *     JSON_DECODE_TABLE_LIMIT   -28   a table past its `maxWords`,    as the decoding left it
 *                                     or a string of 512 MiB in it
 *     JSON_TOK_ERR_*        -1 to -13 text that is not JSON, or past  the tokenizer's
 *                                     a JsonLimits limit
 *
 * **Limits.** The recursion is the data's, so the tokenizer's depth limit
 * bounds it: the caller's `JsonLimits.maxDepth`, 128 by default. Each level is
 * one native frame, so a limit raised into the hundreds of thousands can run
 * off the stack, and one kept to a few thousand cannot. The writer refuses a
 * 65th open container (`JSON_WRITER_MAX_DEPTH`), so a value decoded from
 * deeper than 64 levels encodes as `JSON_WRITE_TOO_DEEP`, as does an object
 * that holds itself; the encoding stops at the first failure. A full buffer
 * is the writer's `JSON_WRITE_FULL`. A duplicate of a key `ignoreUnknown`
 * steps over is not detected, because its value is never read. A map is
 * bounded by `maxMapKeys`, and a number's length by `JsonLimits.maxNumberBytes`.
 *
 * **A numeric enum is its number.** It is read with `d.i32()`, so a
 * number that is not an `i32` integer is that field's `JSON_DECODE_RANGE`, and
 * an integer that is not the value of one of its members is
 * `JSON_DECODE_TYPE`; a member's name, `"High"`, is a string and a type error
 * too. Two members of one value are one number. It is written as `w.i32` of
 * its value, as `JSON.stringify` writes a TypeScript numeric enum.
 *
 * **A string enum is its member's string.** It is read with `d.enumString()`
 * and the string's bytes are matched against the members' strings by length,
 * then by a byte, then with `keyIs`, so the read allocates nothing; an escaped
 * string matches as its unescaped bytes. A string that is no member's string,
 * and a value that is not a string, are `JSON_DECODE_TYPE`, and the field keeps
 * the member it held. It is written as `w.string` of the member's string, as
 * `JSON.stringify` writes a TypeScript string enum.
 *
 * **A `u64` is exact to 2^64 - 1.** It is read through the tokenizer's
 * `numberU64`, so `18446744073709551615` decodes and `18446744073709551616`,
 * `-1`, `-0` and `1.5` are `JSON_DECODE_RANGE`. It is written as its digits,
 * which `JSON.stringify` cannot do for a number past 2^53.
 *
 * **A `JsonNumber` is a number's text.** A field of it decodes and encodes any
 * number byte for byte: an integer wider than a `u64`, a fraction with more
 * digits than an `f64` holds, `1E+400` and `-0` alike. It is read as a number
 * whole, not as an object, so anything but a number is `JSON_DECODE_TYPE`, and
 * its length is bounded by `JsonLimits.maxNumberBytes` like any number's.
 * Decoding into one reuses its bytes, so `Arena.used()` stays flat over
 * decodes into one object.
 *
 * **Encoding** writes the fields in declaration order, each through the
 * writer method of its type, so the text is what `JSON.stringify` writes for
 * the same object; the writer's own sticky code reports a full buffer. A
 * presence field is left out. The keys come back in the order they were
 * written when the object is decoded from text whose keys are in that order.
 *
 * **A table instead of objects.** `jsonDecodeTable(d, out)` reads what
 * `jsonDecode` reads, through the same readers and with the same answer, and
 * writes it to a `JsonTable<T>`: `i32` words in which a record is a row, a
 * field is a slot at a place fixed by the class, and a string is where its
 * text lies in the input. Nothing is made per object or per string, and the
 * JavaScript views of docs/json-views.md read the words in place. A `coerce`
 * class is read with `jsonDecodeTableCoerce(c, out)`, and its repairs are in
 * the table. A field with `constraints` that read its string or its items
 * still makes that one value, to check it.
 *
 * **Under Node** the types are erased, so there is no layout to generate the
 * code from: `jsonDecode` and `jsonEncode` end the program with a panic
 * naming this, rather than guessing a type from whatever value a field holds
 * (docs/LANGUAGE.md, "Typed JSON", class C). Everything else here runs there,
 * so a program may run the decoder's readers and the writer under Node and
 * get the lines the native program gets; the translation of a class is a
 * function per class of the same calls into `JsonDecoder` and `JsonWriter`. A
 * program that imports `std/json-typed.ts` by path rather than as
 * `nish/json-typed` is compiled as written and gets those bodies natively too.
 *
 * Every name here is `json`-prefixed, as `std/json.ts` explains, and every
 * code is an `i32`, so the module is the same under `--number-mode f64`.
 */
import { hexCodeValue } from "nish/atoms/hex"
import { equalBytes } from "nish/bytes"
import { JsonWriter } from "nish/json"
import {
  JSON_DEFAULT_MAX_NUMBER_BYTES,
  JSON_TOK_ARRAY_BEGIN,
  JSON_TOK_ARRAY_END,
  JSON_TOK_END,
  JSON_TOK_FALSE,
  JSON_TOK_KEY,
  JSON_TOK_NULL,
  JSON_TOK_NUMBER,
  JSON_TOK_OBJECT_BEGIN,
  JSON_TOK_OBJECT_END,
  JSON_TOK_STRING,
  JSON_TOK_TRUE,
  JsonCheckState,
  JsonHeldPatterns,
  JsonLimits,
  JsonTokenizer,
} from "nish/json-tokenizer"
import { jsonNumberCanonical } from "nish/json-number"
import { bitmask, ge, loadU8x16, splatU8x16 } from "nish:simd"

/** Nothing has failed. */
export const JSON_DECODE_OK: i32 = 0
/**
 * A value of the wrong JSON type for its field: a string for an `i32`, an
 * array for a class, `null` for a field that is not `| null`, a top-level
 * value that is not an object, or an integer that is no member's value for
 * an enum. `errorAt` is the value.
 */
export const JSON_DECODE_TYPE: i32 = -20
/**
 * A number its field cannot hold: a fraction or an exponent for an integer
 * field, a value outside its range, or a negative number, `-0` included, for
 * a `u64`. `errorAt` is the number.
 */
export const JSON_DECODE_RANGE: i32 = -21
/** A key that names no field of the class, while `ignoreUnknown` is off; `errorAt` is the key. */
export const JSON_DECODE_UNKNOWN: i32 = -22
/**
 * A key the object already gave, a field's or a `Map`'s, however either is
 * escaped; `errorAt` is the second. A key `ignoreUnknown` steps over is not
 * checked, because its value is never read.
 */
export const JSON_DECODE_DUPLICATE: i32 = -23
/** An object that ended without a required field of the class; `errorAt` is its closing brace. */
export const JSON_DECODE_MISSING: i32 = -24
/**
 * More keys, over every `Map` field one decoding fills, than `maxMapKeys`;
 * `errorAt` is the first key past the limit. The global `Map` hashes a
 * string under a per-process random key, so a body cannot choose keys that
 * collide, and this limit bounds what all the maps of one decoding hold
 * together (docs/security/json.md, JSON-13).
 */
export const JSON_DECODE_MAP_LIMIT: i32 = -25
/**
 * A tagged union's object whose tag is missing, not a string, or none of the
 * union's variants' wire tags, or a variant's object whose tag is not that
 * variant's own; `errorAt` is the tag's value, or the object's `{` when the
 * tag is missing.
 */
export const JSON_DECODE_TAG: i32 = -26
/**
 * A value that breaks one of its field's `constraints`: `failedKeyword` is
 * the keyword's `JSON_KEYWORD_*` constant, and `errorAt` is the value's first
 * byte, an array's `[` or a map's `{`.
 */
export const JSON_DECODE_CONSTRAINT: i32 = -27
/**
 * A table that does not fit its `maxWords`, or a string, key or raw text of
 * 512 MiB or more in it: only `jsonDecodeTable` and `jsonDecodeTableCoerce`
 * answer it, whatever else the input holds.
 */
export const JSON_DECODE_TABLE_LIMIT: i32 = -28
/** `failedKeyword` for `minimum`. */
export const JSON_KEYWORD_MINIMUM: i32 = 1
/** `failedKeyword` for `maximum`. */
export const JSON_KEYWORD_MAXIMUM: i32 = 2
/** `failedKeyword` for `exclusiveMinimum`. */
export const JSON_KEYWORD_EXCLUSIVE_MINIMUM: i32 = 3
/** `failedKeyword` for `exclusiveMaximum`. */
export const JSON_KEYWORD_EXCLUSIVE_MAXIMUM: i32 = 4
/** `failedKeyword` for `multipleOf`. */
export const JSON_KEYWORD_MULTIPLE_OF: i32 = 5
/** `failedKeyword` for `minLength`. */
export const JSON_KEYWORD_MIN_LENGTH: i32 = 6
/** `failedKeyword` for `maxLength`. */
export const JSON_KEYWORD_MAX_LENGTH: i32 = 7
/** `failedKeyword` for `pattern`. */
export const JSON_KEYWORD_PATTERN: i32 = 8
/** `failedKeyword` for `format`. */
export const JSON_KEYWORD_FORMAT: i32 = 9
/** `failedKeyword` for `enum`. */
export const JSON_KEYWORD_ENUM: i32 = 10
/** `failedKeyword` for `const`. */
export const JSON_KEYWORD_CONST: i32 = 11
/** `failedKeyword` for `minItems`. */
export const JSON_KEYWORD_MIN_ITEMS: i32 = 12
/** `failedKeyword` for `maxItems`. */
export const JSON_KEYWORD_MAX_ITEMS: i32 = 13
/** `failedKeyword` for `uniqueItems`. */
export const JSON_KEYWORD_UNIQUE_ITEMS: i32 = 14
/** `failedKeyword` for `minProperties`. */
export const JSON_KEYWORD_MIN_PROPERTIES: i32 = 15
/** `failedKeyword` for `maxProperties`. */
export const JSON_KEYWORD_MAX_PROPERTIES: i32 = 16
/**
 * A `$ref` that does not start with `#`: it names another document, a file
 * or a URL, and `jsonResolveRef` never reads anything but the table it is
 * given. The ref is left as text, and the caller may follow it itself.
 */
export const JSON_DECODE_REF_EXTERNAL: i32 = -40
/**
 * A `#` ref that is not, once percent-decoded, the table's prefix and then
 * exactly one entry name: a pointer to elsewhere in the document, one more
 * than one level deeper, one with a `%` not followed by two hex digits, one
 * that holds a NUL (raw or `%00`), or one whose `~` is not `~0` or `~1`.
 */
export const JSON_DECODE_REF_POINTER: i32 = -41
/** A ref whose entry name is not a key of the table. */
export const JSON_DECODE_REF_MISSING: i32 = -42
/** A chain of refs that names an entry it has already passed: a loop, which would never end. */
export const JSON_DECODE_REF_CYCLE: i32 = -43
/**
 * A chain of refs that has not ended after `JSON_REF_MAX_HOPS` hops, a loop
 * longer than that included.
 */
export const JSON_DECODE_REF_DEPTH: i32 = -44

/** A repair that read the value as another JSON type of the same meaning: `"42"` as `42`, `1` as `true`. */
export const JSON_REPAIR_CONVERTED: i32 = 1
/** A repair that gave the field its class default, because its value could not be read or was missing. */
export const JSON_REPAIR_DEFAULTED: i32 = 2
/** A repair that dropped a repeated key's value and kept the first. */
export const JSON_REPAIR_DROPPED: i32 = 3
/**
 * The most repairs a decoder's log ever holds, whatever `maxRepairs` says,
 * so the log's four slots a repair stay inside an `i32` index.
 */
export const JSON_REPAIR_LOG_CAP: i32 = 65536

/** What a program running under Node is told, where the compiler would have written the code. */
const JSON_TYPED_ERASED: string =
  "nish/json-typed: jsonDecode, jsonDecodeUnion and jsonEncode are written by the compiler from the class's fields, and under Node the types are erased"

/**
 * `n` zeroed bytes, `n` at least `0`. A length that fits a `u16`, a number's
 * and nearly every string's, is one allocation whose length needs no check;
 * a longer one is grown a byte at a time.
 */
const jsonTypedZeroBytes = (n: i32): u8[] => {
  if (n >= 0 && n <= 65535) {
    return new Array<u8>(toU16(n))
  }
  const bytes: u8[] = []
  for (let k: i32 = 0; k < n; k += 1) {
    bytes.push(toU8(0))
  }
  return bytes
}

/**
 * The JSON Pointer of the value that starts at byte `at` of
 * `src[off, off + len)`, such as `/tags/3`: the root is `""`, a key is
 * written as `nish/json-pointer`'s `jsonPointerEscape` writes it (`~` as
 * `~0`, `/` as `~1`), and an array element is its index. An offset at an object's or array's closing bracket answers that
 * object's or array's own pointer, which is where a decoder's repair log puts
 * a missing key. It answers the pointer of the value an offset that starts no
 * value comes before, and, past the end or past bytes that are not JSON, the
 * pointer of the place the scan stopped.
 *
 * It scans the bytes up to `at` under the default `JsonLimits`, after the
 * decode and only when it is called: the decoder's log holds offsets so the
 * decode itself never builds a path.
 *
 * @param src The bytes the decoder read.
 * @param off Where the text starts in `src`, as given to the decoder.
 * @param len How many bytes of `src` the text is, as given to the decoder.
 * @param at The offset, in `src`, of the value to name: a `repairAt` or an `errorAt`.
 * @returns The value's JSON Pointer.
 */
export const jsonPointerAt = (src: u8[], off: i32, len: i32, at: i32): string => {
  const tok: JsonTokenizer = new JsonTokenizer(src, off, len, new JsonLimits())
  // One entry per open object or array: its kind, its next index, and the
  // escaped segment of the member being read (empty until one starts).
  const kinds: i32[] = []
  const next: i32[] = []
  const segs: string[] = []
  const key: u8[] = []
  while (true) {
    const kind: i32 = tok.next()
    const start: i32 = tok.tokStart
    // The three stacks move together; `top` is the open container's entry.
    const top: i32 = toI32(segs.length) - 1
    if (kind === JSON_TOK_KEY) {
      const n: i32 = tok.stringLength()
      while (toI32(key.length) < n) {
        key.push(toU8(0))
      }
      const got: i32 = tok.stringInto(key, 0)
      const escaped: u8[] = []
      for (let k: i32 = 0; k < got && k < toI32(key.length); k += 1) {
        const b: u8 = key[k]
        if (b === toU8(126)) {
          escaped.push(toU8(126))
          escaped.push(toU8(48))
        } else if (b === toU8(47)) {
          escaped.push(toU8(126))
          escaped.push(toU8(49))
        } else {
          escaped.push(b)
        }
      }
      const seg: string = String.fromBytes(escaped, 0, escaped.length)
      if (top >= 0 && top < toI32(segs.length)) {
        segs[top] = seg
      }
      continue
    }
    const isValue: boolean =
      kind === JSON_TOK_OBJECT_BEGIN || kind === JSON_TOK_ARRAY_BEGIN || kind >= JSON_TOK_STRING
    const isClose: boolean = kind === JSON_TOK_OBJECT_END || kind === JSON_TOK_ARRAY_END
    if (
      isValue &&
      top >= 0 &&
      top < toI32(kinds.length) &&
      top < toI32(next.length) &&
      top < toI32(segs.length)
    ) {
      if (kinds[top] === JSON_TOK_ARRAY_BEGIN) {
        const i: i32 = next[top]
        segs[top] = `${i}`
        // An array's count stays below its byte length, which an `i32` holds.
        if (i < 2147483647) {
          next[top] = i + 1
        }
      }
    }
    // A value names itself; a closing bracket names its own container, whose
    // segment is the entry below the one it closes; anything else (the end,
    // a tokenizer error) names where the scan is.
    let named: i32 = top + 1
    if (isClose && top >= 0) {
      named = top
    }
    if (start >= at || !(isValue || isClose)) {
      const parts: string[] = [""]
      for (let k: i32 = 0; k < named && k < toI32(segs.length); k += 1) {
        parts.push(segs[k])
      }
      return parts.length > 1 ? parts.join("/") : ""
    }
    if (kind === JSON_TOK_OBJECT_BEGIN || kind === JSON_TOK_ARRAY_BEGIN) {
      kinds.push(kind)
      next.push(0)
      segs.push("")
    } else if (isClose) {
      if (kinds.length > 0) {
        kinds.pop()
      }
      if (next.length > 0) {
        next.pop()
      }
      if (segs.length > 0) {
        segs.pop()
      }
    }
  }
}

/**
 * A JSON number kept as the text it was written in, so that no digit is lost:
 * an integer wider than a `u64` and a fraction with more digits than an `f64`
 * holds are decoded and encoded again byte for byte. A field of this class is
 * read and written as one number, not as an object: `jsonDecode` copies the
 * number's text into it, and `jsonEncode` writes that text back unchanged.
 *
 * It reads its text as `nish/json-value` reads a number (`numberText`,
 * `isI64`, `i64`, `isU64`, `u64`, `f64`), through a tokenizer of its own, so
 * the two answer alike; the two are separate types until the typed layer
 * can name a `JsonValue`'s number directly.
 *
 * A new one holds `0`. Decoding into one reuses its bytes, so an object
 * decoded again with numbers no longer than before allocates nothing for
 * them. Its length is bounded by `JsonLimits.maxNumberBytes` like any
 * number's, and anything but a number read into it is `JSON_DECODE_TYPE`.
 * `setText(t)` sets it when `t` is one JSON number and answers whether it was.
 * Its methods run under Node.
 */
export class JsonNumber {
  /** The text is `bytes[0, count)`, one JSON number; the bytes past it are room. */
  bytes: u8[]
  /** How many of `bytes` are the number's text, `1` for the `0` a new one holds. */
  count: i32 = 1

  /** A number that holds `0`. */
  constructor() {
    this.bytes = [48]
  }

  /**
   * The number's text, exactly as it was decoded or set.
   * @returns A new string, `""` when `count` was set outside `bytes`.
   */
  text(): string {
    const { bytes, count } = this
    return count < 0 || count > toI32(bytes.length) ? "" : String.fromBytes(bytes, 0, count)
  }

  /**
   * A tokenizer over the text, read to its one token. It may open no
   * container and take a number of any length, so it allocates no stack.
   *
   * @returns A new tokenizer whose current token is the number.
   */
  private reader(): JsonTokenizer {
    const limits: JsonLimits = new JsonLimits()
    limits.maxDepth = 0
    limits.maxNumberBytes = this.count
    const tok: JsonTokenizer = new JsonTokenizer(this.bytes, 0, this.count, limits)
    tok.next()
    return tok
  }

  /**
   * Whether the number is an `i64`.
   *
   * @returns `true` when it is written without a fraction or an exponent and its value fits an `i64`.
   */
  isI64(): boolean {
    return this.reader().isInteger()
  }

  /**
   * The number as an `i64`.
   *
   * @returns The value when `isI64()` holds, and `0` otherwise.
   */
  i64(): i64 {
    return this.reader().numberI64()
  }

  /**
   * Whether the number is a `u64`.
   *
   * @returns `true` when it is written in digits alone, with no sign, fraction or exponent, and fits a `u64`.
   */
  isU64(): boolean {
    return this.reader().isU64()
  }

  /**
   * The number as a `u64`.
   *
   * @returns The value when `isU64()` holds, and `0` otherwise.
   */
  u64(): u64 {
    return this.reader().numberU64()
  }

  /**
   * The number as an `f64`.
   *
   * @returns The nearest `f64`, ties to even, as `JSON.parse` reads it; an infinity past the double range.
   */
  f64(): f64 {
    return this.reader().numberF64()
  }

  /**
   * Sets the text to `text` when it is one JSON number and nothing else; any
   * other text leaves the number as it was.
   *
   * @param text The new text: one JSON number, with no blank around it.
   * @returns `true` when `text` was one JSON number and is now the text.
   */
  setText(text: string): boolean {
    const n: i32 = toI32(text.length)
    const bytes: u8[] = jsonTypedZeroBytes(n)
    for (let k: i32 = 0; k < n && k < toI32(bytes.length); k += 1) {
      let c: i32 = toI32(text.charCodeAt(k))
      // A number is ASCII; anything wider fails the check below as `~` does.
      if (c > 127) {
        c = 126
      }
      bytes[k] = toU8(c)
    }
    const limits: JsonLimits = new JsonLimits()
    limits.maxDepth = 0
    limits.maxNumberBytes = n
    const tok: JsonTokenizer = new JsonTokenizer(bytes, 0, n, limits)
    const isNumber: boolean = tok.next() === JSON_TOK_NUMBER && tok.tokStart === 0 && tok.tokEnd === n
    if (!isNumber || tok.next() !== JSON_TOK_END) {
      return false
    }
    this.bytes = bytes
    this.count = n
    return true
  }
}

/**
 * Any one JSON value kept as the text it was written in: a field of this
 * class accepts a string, a number, `true`, `false`, `null`, an array or an
 * object, as Go's `json.RawMessage` does. `jsonDecode` copies the value's
 * bytes, from its first byte to its last and with no blank around it, into
 * the field, and `jsonEncode` writes them back unchanged. Use it for a field
 * whose value is any JSON at all, such as a JSON Schema's `default`,
 * `example`, `const` or `enum`.
 *
 * The value is read by the decoder's tokenizer, so it is checked as all of
 * the input is: it is well formed, and it is held to every `JsonLimits`
 * bound (depth, string, number and input length). The keys of an object
 * inside it are not matched to anything, so a repeated key is kept as it
 * was written, not refused. `parse` the text with `nish/json-value` to read
 * it.
 *
 * A new one holds `null`. Decoding into one reuses its bytes, so an object
 * decoded again with values no longer than before allocates nothing for
 * them. `setBytes` sets it when the bytes are one JSON value and answers
 * whether they were.
 */
export class JsonRaw {
  /** The text is `bytes[0, count)`, one JSON value; the bytes past it are room. */
  bytes: u8[]
  /** How many of `bytes` are the value's text, `4` for the `null` a new one holds. */
  count: i32 = 4

  /** A raw value that holds `null`. */
  constructor() {
    this.bytes = [110, 117, 108, 108]
  }

  /**
   * The value's text.
   *
   * @returns A new string of the text, exactly as it was decoded or set.
   */
  text(): string {
    const bytes: u8[] = this.bytes
    const count: i32 = this.count
    if (count < 0 || count > toI32(bytes.length)) {
      return ""
    }
    return String.fromBytes(bytes, 0, count)
  }

  /**
   * Sets the text to `src[off, off + len)` when those bytes are one JSON
   * value, blanks around it allowed, under the default `JsonLimits`; any
   * other bytes leave the value as it was. The value's bytes are copied
   * without the blanks.
   *
   * @param src The bytes that hold the new value.
   * @param off Where it starts in `src`.
   * @param len How many bytes of `src` it is.
   * @returns `true` when the bytes were one JSON value and it is now the text.
   */
  setBytes(src: u8[], off: i32, len: i32): boolean {
    const tok: JsonTokenizer = new JsonTokenizer(src, off, len, new JsonLimits())
    const first: i32 = tok.next()
    if (first < 0 || first === JSON_TOK_END) {
      return false
    }
    const start: i32 = tok.tokStart
    if (tok.skipValue() < 0) {
      return false
    }
    const end: i32 = tok.tokEnd
    if (tok.next() !== JSON_TOK_END) {
      return false
    }
    const bytes: u8[] = []
    for (let i: i32 = start; i >= 0 && i < end && i < toI32(src.length); i += 1) {
      bytes.push(src[i])
    }
    this.bytes = bytes
    this.count = toI32(bytes.length)
    return true
  }
}

/** `jsonNumericShape`'s answer for bytes that are not one JSON number. */
const JSON_NUMERIC_NONE: i32 = 0
/** `jsonNumericShape`'s answer for a number with no fraction or exponent whose magnitude fits a `u64`. */
const JSON_NUMERIC_DIGITS: i32 = 1
/** `jsonNumericShape`'s answer for any other JSON number. */
const JSON_NUMERIC_OTHER: i32 = 2

/**
 * Whether `b` is an ASCII digit.
 *
 * @param b The byte.
 * @returns Whether it is `0` to `9`.
 */
const jsonIsDigit = (b: u8): boolean => b >= 48 && b <= 57

/**
 * Whether `src[from, end)` is exactly one JSON number, by the grammar
 * `nish/json-tokenizer` reads numbers with, and how `coerce` reads it. It stands on no tokenizer: a second
 * tokenizer on the decode path would store the input into memory the decoder
 * owns, and `parallelFrom` could then no longer prove a decode keeps to its
 * own memory. One pass, one state a byte: 0 before the number, 1 after its
 * `-`, 2 after a leading `0`, 3 in the integer's digits, 4 after `.`, 5 in
 * the fraction, 6 after `e`, 7 after the exponent's sign, 8 in its digits.
 *
 * @param src The bytes.
 * @param from Where the number starts.
 * @param end Where it must end, at most `JSON_DEFAULT_MAX_NUMBER_BYTES` past `from`.
 * @returns `JSON_NUMERIC_DIGITS`, `JSON_NUMERIC_OTHER`, or `JSON_NUMERIC_NONE`.
 */
const jsonNumericShape = (src: u8[], from: i32, end: i32): i32 => {
  if (from < 0 || end <= from || end > toI32(src.length) || end - from > JSON_DEFAULT_MAX_NUMBER_BYTES) {
    return JSON_NUMERIC_NONE
  }
  const ten: u64 = toU64(10)
  const most: u64 = ~toU64(0)
  let state: i32 = 0
  let fits: boolean = true
  let v: u64 = toU64(0)
  let read: i32 = 0
  for (let i: i32 = from; i >= 0 && i < end && i < toI32(src.length); i += 1) {
    const b: u8 = src[i]
    const digit: boolean = jsonIsDigit(b)
    read += 1
    if (state === 0 && b === 45) {
      state = 1
    } else if ((state === 0 || state === 1) && b === 48) {
      state = 2
    } else if ((state === 0 || state === 1 || state === 3) && digit) {
      const d: u64 = toU64(b - 48)
      // Summed below 2^64: past it the magnitude is not a `u64`, and the
      // number is read as an `f64` instead.
      if (fits && v <= (most - d) / ten) {
        v = v * ten + d
      } else {
        fits = false
      }
      state = 3
    } else if ((state === 2 || state === 3) && b === 46) {
      state = 4
    } else if ((state === 4 || state === 5) && digit) {
      state = 5
    } else if ((state === 2 || state === 3 || state === 5) && (b === 101 || b === 69)) {
      state = 6
    } else if (state === 6 && (b === 43 || b === 45)) {
      state = 7
    } else if ((state === 6 || state === 7 || state === 8) && digit) {
      state = 8
    } else {
      return JSON_NUMERIC_NONE
    }
  }
  if (read !== end - from) {
    return JSON_NUMERIC_NONE
  }
  if (state === 2 || state === 3) {
    return fits ? JSON_NUMERIC_DIGITS : JSON_NUMERIC_OTHER
  }
  return state === 5 || state === 8 ? JSON_NUMERIC_OTHER : JSON_NUMERIC_NONE
}

/**
 * The value of a JSON number `jsonNumericShape` accepted, through
 * `parseFloat`, which is `strtod` and correctly rounded. The function
 * answers a number, so its arena scope releases the string it copies.
 *
 * @param src The bytes.
 * @param from Where the number starts.
 * @param end Where it ends.
 * @returns The nearest `f64`.
 */
const jsonNumericF64 = (src: u8[], from: i32, end: i32): f64 => {
  if (from < 0 || end < from || end > toI32(src.length)) {
    return 0
  }
  return parseFloat(String.fromBytes(src, from, end))
}

/**
 * One decoding: a tokenizer over the input and the sticky error. Make one per
 * connection and `reset` it per request. Besides what it decodes, two
 * constraints allocate in `nish/json-constraints`: a `pattern` the first time
 * this decoder checks it, which `reset` keeps, and `uniqueItems` its sorted
 * copy on each check.
 */
export class JsonDecoder {
  /**
   * The tokenizer over the input, under the caller's `JsonLimits`.
   * `JsonCoerceDecoder` steps it too.
   */
  tok: JsonTokenizer
  /** `JSON_DECODE_OK`, or the first `JSON_DECODE_*` or `JSON_TOK_ERR_*` code. */
  failed: i32 = 0
  /** The byte offset in the input of the token the error was found at; `-1` until one. */
  errorAt: i32 = -1
  /**
   * The most keys every `Map` field of one decoding may take together, 4,096
   * unless set; past it, `JSON_DECODE_MAP_LIMIT`. At `0` or below, no map may
   * take a key, so a map's only accepted value is `{}`.
   */
  maxMapKeys: i32 = 4096
  /** The keys the maps of this decoding have taken so far; `reset` clears it. */
  mapKeys: i32 = 0
  /** Step over a key that names no field instead of failing with `JSON_DECODE_UNKNOWN`. */
  ignoreUnknown: boolean = false
  /**
   * Whether the tokenizer's current token is a value nothing has read yet:
   * the first token of an array element, read to see whether the array had
   * ended, or a value `takeNull` found was not `null`. `JsonCoerceDecoder`
   * clears it when it recovers.
   */
  held: boolean = false
  /**
   * The `JSON_KEYWORD_*` constant of the `constraints` keyword a value broke;
   * it means something only while `failed` is `JSON_DECODE_CONSTRAINT`, and
   * `reset` leaves it.
   */
  failedKeyword: i32 = 0

  /**
   * A decoder over `src[off, off + len)`, with no error and no map key taken.
   *
   * @param src The bytes that hold the input.
   * @param off Where the input starts in `src`.
   * @param len How many bytes of `src` the input is.
   * @param limits The tokenizer's limits; its `maxDepth`, 128 by default,
   *   bounds the recursion, one native frame a level.
   */
  constructor(src: u8[], off: i32, len: i32, limits: JsonLimits) {
    this.tok = new JsonTokenizer(src, off, len, limits)
  }

  /**
   * Starts over on `src[off, off + len)`, keeping the limits, `ignoreUnknown`,
   * `maxMapKeys` and the patterns compiled so far, and clearing any error, the
   * count of map keys taken and the `multipleOf` steps spent.
   *
   * @param src The bytes that hold the next input.
   * @param off Where it starts in `src`.
   * @param len How many bytes of `src` it is.
   */
  reset(src: u8[], off: i32, len: i32): void {
    this.tok.reset(src, off, len)
    this.failed = JSON_DECODE_OK
    this.errorAt = -1
    this.held = false
    this.mapKeys = 0
  }

  /**
   * Records the first error; once one is recorded, this does nothing.
   * Public for `JsonCoerceDecoder`, which reads through this decoder.
   *
   * @param code The `JSON_DECODE_*` or `JSON_TOK_ERR_*` code.
   * @param at The byte offset of the token it was found at.
   */
  fail(code: i32, at: i32): void {
    if (this.failed === JSON_DECODE_OK) {
      this.failed = code
      this.errorAt = at
    }
  }

  /**
   * `JSON_DECODE_TYPE` at the current token, unless the read that found it
   * failed already.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  wrongType(): void {
    this.fail(JSON_DECODE_TYPE, this.tok.tokStart)
  }

  /**
   * `JSON_DECODE_CONSTRAINT` at `at`, naming `keyword` in `failedKeyword`,
   * unless a read failed already.
   *
   * @param keyword The `JSON_KEYWORD_*` constant of the broken keyword.
   * @param at The byte offset of the value that broke it.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/emit.ts.
   */
  constraintFailed(keyword: i32, at: i32): void {
    if (this.failed === JSON_DECODE_OK) {
      this.failedKeyword = keyword
      this.fail(JSON_DECODE_CONSTRAINT, at)
    }
  }

  /**
   * Takes the next value's first token and holds it for the read that
   * follows, so a constraint on an array or a map can name its `[` or `{`.
   *
   * @returns The token's byte offset.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/emit.ts.
   */
  valueAt(): i32 {
    const k: i32 = this.take()
    if (k >= 0) {
      this.held = true
    }
    return this.tok.tokStart
  }

  /**
   * The offset of the current token, the first byte of the value a read
   * just took.
   *
   * @returns The byte offset.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/emit.ts.
   */
  tokenAt(): i32 {
    return this.tok.tokStart
  }

  /**
   * The text of the current token, the bytes of the value a read just took,
   * or `""` when there is none.
   *
   * @returns The token's text.
   *
   * @internal Called by `JsonCoerceDecoder.string`.
   */
  tokenText(): string {
    const tok: JsonTokenizer = this.tok
    const src: u8[] = tok.src
    const start: i32 = tok.tokStart
    const end: i32 = tok.tokEnd
    if (start >= 0 && start <= end && end <= toI32(src.length)) {
      return String.fromBytes(src, start, end)
    }
    return ""
  }

  /**
   * What this decoder's `constraints` keep between inputs, made on the first
   * call, before any step is spent, so the steps left are still the limit. It
   * hangs off the tokenizer, which has the room and is what `reset` resets.
   *
   * @returns The state, the same one on every call.
   */
  private checkState(): JsonCheckState {
    const tok: JsonTokenizer = this.tok
    const made: JsonCheckState | null = tok.checks
    if (made !== null) {
      return made
    }
    const state = new JsonCheckState(tok.multipleOfStepsLeft)
    tok.checks = state
    return state
  }

  /**
   * Spends `steps` of what this input has left of
   * `JsonLimits.maxMultipleOfSteps`.
   *
   * @param steps How many digits a `multipleOf` check would divide.
   * @returns `false`, spending none, when fewer than `steps` are left.
   *
   * @internal Called by `nish/json-constraints`'s `jsonCheckMultipleOf`.
   */
  takeMultipleOfSteps(steps: i32): boolean {
    // Keeps the limit before any of it is spent, for `reset` to give back.
    this.checkState()
    const tok: JsonTokenizer = this.tok
    const left: i32 = tok.multipleOfStepsLeft
    if (steps < 0 || steps > left) {
      return false
    }
    tok.multipleOfStepsLeft = left - steps
    return true
  }

  /**
   * The patterns this decoder has compiled, for `jsonCheckPattern`.
   *
   * @returns What `holdPatterns` was last given, or `null` before that.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/emit.ts.
   */
  heldPatterns(): JsonHeldPatterns | null {
    return this.tok.checks?.patterns ?? null
  }

  /**
   * Keeps `patterns`, which `jsonCheckPattern` answered, for the next check.
   *
   * @param patterns Every pattern this decoder has compiled.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/emit.ts.
   */
  holdPatterns(patterns: JsonHeldPatterns | null): void {
    this.checkState().patterns = patterns
  }

  /**
   * Takes the next value as a string enum's string, which it leaves as the
   * current token for `keyLength`, `keyByte` and `keyIs` to match against
   * the members' strings.
   *
   * @returns `true` at a string; `false` with `JSON_DECODE_TYPE` for any other value, and after any error.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  enumString(): boolean {
    const k: i32 = this.take()
    if (k === JSON_TOK_STRING) {
      return true
    }
    if (k >= 0) {
      this.wrongType()
    }
    return false
  }

  /**
   * Takes the next value's first token: the held token, when there is one,
   * and the tokenizer's next otherwise. Public for `JsonCoerceDecoder`.
   *
   * @returns Its `JSON_TOK_*` kind, or the negative code of the error, which it records.
   */
  take(): i32 {
    if (this.failed !== JSON_DECODE_OK) {
      return this.failed
    }
    if (this.held) {
      this.held = false
      return this.tok.kind
    }
    const k: i32 = this.tok.next()
    if (k < 0) {
      this.fail(k, this.tok.errorAt)
    }
    return k
  }

  /**
   * Takes the next value as the opening of an object.
   *
   * @returns `true` when it opens one; `false` with `JSON_DECODE_TYPE` for any other value, and after any error.
   */
  beginObject(): boolean {
    const k: i32 = this.take()
    if (k === JSON_TOK_OBJECT_BEGIN) {
      return true
    }
    if (k >= 0) {
      this.wrongType()
    }
    return false
  }

  /**
   * Reads the next key of the open object, or its end.
   *
   * @returns `true` at a key; `false` at the object's end and after any error.
   */
  nextField(): boolean {
    if (this.failed !== JSON_DECODE_OK) {
      return false
    }
    const k: i32 = this.tok.next()
    if (k === JSON_TOK_KEY) {
      return true
    }
    if (k < 0) {
      this.fail(k, this.tok.errorAt)
    }
    return false
  }

  /**
   * Whether the current key, its escapes decoded, is `name`.
   *
   * @param name The field's name or its key on the wire.
   * @returns `true` when the key's bytes are `name`'s UTF-8.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  keyIs(name: string): boolean {
    return this.tok.keyEquals(name)
  }

  /**
   * The current key's length in bytes once decoded, or `-1` when the current
   * token is not a key or string: what the code written for a class switches on before
   * it compares a key's bytes with a field's name.
   *
   * @returns The decoded length in bytes, or `-1`.
   */
  keyLength(): i32 {
    return this.tok.stringLength()
  }

  /**
   * Byte `at` of the current key when the key has no escape, so that its
   * bytes are the input's, and `-1` otherwise: for a key with an escape, for
   * an `at` outside it, and when the current token is not a key or string. A `-1`
   * matches no byte of a field's name, and the code written for a class then
   * compares the key with each name of its length through `keyIs`, which
   * decodes the escapes.
   *
   * @param at The byte's index in the key.
   * @returns The byte, `0` to `255`, or `-1`.
   */
  keyByte(at: i32): i32 {
    const tok: JsonTokenizer = this.tok
    const n: i32 = tok.stringLength()
    const start: i32 = tok.tokStart
    const src: u8[] = tok.src
    // The width between the quotes is in `i64`, where it cannot wrap. The
    // opening quote is a byte of `src`, so the `+ 1` fits, and a byte `at`
    // past it is in `src` only when `at` is below the bytes left; then its
    // index, `from + at`, is spelled as the length less the bytes after it,
    // differences `src/analysis/bounds.ts` proves once each operand's sign is tested.
    if (
      toI64(n) !== toI64(tok.tokEnd) - toI64(start) - toI64(2) ||
      at < 0 ||
      at >= n ||
      start < 0 ||
      start >= toI32(src.length)
    ) {
      return -1
    }
    const length: i32 = toI32(src.length)
    const from: i32 = start + 1
    const left: i32 = length - from
    if (left < 0 || at >= left) {
      return -1
    }
    const after: i32 = left - at
    if (after <= 0) {
      return -1
    }
    const i: i32 = length - after
    if (i < 0 || i >= length) {
      return -1
    }
    return toI32(src[i])
  }

  /**
   * Whether the maps of this decoding may take another key, the current one:
   * whether they have taken fewer than `maxMapKeys` between them, counting
   * it as taken when they may. A key is counted here, before its value is
   * read, so the keys of a map inside another map count before the outer
   * key's value is whole, and the total never passes the limit.
   * `JSON_DECODE_MAP_LIMIT` at the key when they may not.
   *
   * @returns `true` when the key is counted; `false` with `JSON_DECODE_MAP_LIMIT`.
   */
  mapRoom(): boolean {
    const keys: i32 = this.mapKeys
    if (keys < this.maxMapKeys) {
      this.mapKeys = keys + 1
      return true
    }
    this.fail(JSON_DECODE_MAP_LIMIT, this.tok.tokStart)
    return false
  }

  /**
   * The current key, decoded: a `Map` field's key.
   *
   * @returns A new string, or `""` when the current token is not a key or string.
   */
  key(): string {
    return this.text()
  }

  /**
   * The current key or string as a new string, made by one
   * `String.fromBytes`: straight from the input when it has no escape, and
   * from its unescaped bytes when it has one.
   *
   * @returns A new string, or `""` when the current token is neither.
   */
  text(): string {
    const tok: JsonTokenizer = this.tok
    const n: i32 = tok.stringLength()
    if (n < 0) {
      return ""
    }
    const { tokStart: start, tokEnd: end } = tok
    const src: u8[] = tok.src
    // In `i64`, where the width between the quotes cannot wrap. A string
    // token starts at a byte of the input and spans `n + 2` bytes, so the
    // other tests always hold: they prove both quotes' moves fit, and that
    // the bytes between the quotes are a window of `src`.
    if (toI64(n) === toI64(end) - toI64(start) - toI64(2) && start >= 0 && end > 0) {
      const to: i32 = end - 1
      if (start < to && to < toI32(src.length)) {
        const from: i32 = start + 1
        // Never false, after `start < to`: it states the window's order for
        // the slice. No escape, so the bytes between the quotes are the
        // string's, copied once by `String.fromBytes`.
        if (from <= to) {
          return String.fromBytes(src, from, to)
        }
      }
    }
    // The unescaped bytes are a temporary: a caller that keeps only the string
    // it answers gives them back (the call-site reclaim, docs/LANGUAGE.md).
    const bytes: u8[] = jsonTypedZeroBytes(n)
    const at: i32 = 0
    tok.stringInto(bytes, at)
    // `bytes` is `n` long, and `stringInto` writes its elements without
    // growing it: its own length is the window's end, which needs no proof.
    return String.fromBytes(bytes, 0, toI32(bytes.length))
  }

  /**
   * Handles a key that names no field: with `ignoreUnknown` set, steps over
   * the key's value, checked but not kept, and otherwise records
   * `JSON_DECODE_UNKNOWN` at the key.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  unknownField(): void {
    this.unknownFieldAs(this.ignoreUnknown)
  }

  /**
   * Handles a key that names no field of a class whose `unknown` option
   * decides it, whatever `ignoreUnknown` says: steps over the key's value
   * when `ignore`, and otherwise records `JSON_DECODE_UNKNOWN` at the key.
   *
   * @param ignore Whether the class's option is `"ignore"`.
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  unknownFieldAs(ignore: boolean): void {
    if (this.failed !== JSON_DECODE_OK) {
      return
    }
    if (!ignore) {
      this.fail(JSON_DECODE_UNKNOWN, this.tok.tokStart)
      return
    }
    const k: i32 = this.tok.skipValue()
    if (k < 0) {
      this.fail(k, this.tok.errorAt)
    }
  }

  /**
   * Opens a tagged union's object and reads ahead to its tag, the key `key`,
   * stepping over the values of the keys before it, and leaves the tag's
   * string as the current token for `keyLength`, `keyByte` and `keyIs`. A
   * missing tag, or one that is not a string, is `JSON_DECODE_TAG`; any other
   * value than an object is `JSON_DECODE_TYPE`.
   *
   * What it answers is the union's own state, held by the decoder the
   * compiler writes for the union and handed to `enterUnion`, so a decoder
   * that decodes no union keeps none.
   *
   * @param key The tag's key on the wire.
   * @returns At the tag's string, `-1` when the tag was the object's first
   *   key, or else the offset of the object's `{`, where `enterUnion` goes
   *   back to; `-2` after any error.
   *
   * @internal Called by name by the decoder the compiler writes for a union,
   *   src/features/json/emit.ts.
   */
  unionTag(key: string): i32 {
    if (!this.beginObject()) {
      return -2
    }
    const tok: JsonTokenizer = this.tok
    const start: i32 = tok.tokStart
    let first: boolean = true
    while (this.nextField()) {
      if (tok.keyEquals(key)) {
        const k: i32 = tok.next()
        if (k < 0) {
          this.fail(k, tok.errorAt)
          return -2
        }
        if (k !== JSON_TOK_STRING) {
          this.fail(JSON_DECODE_TAG, tok.tokStart)
          return -2
        }
        return first ? -1 : start
      }
      first = false
      const k: i32 = tok.skipValue()
      if (k < 0) {
        this.fail(k, tok.errorAt)
        return -2
      }
    }
    this.fail(JSON_DECODE_TAG, start)
    return -2
  }

  /**
   * Records `JSON_DECODE_TAG` at the current string, a tag no variant of the
   * union gives.
   *
   * @internal Called by name by the decoder the compiler writes for a union,
   *   src/features/json/emit.ts.
   */
  unknownTag(): void {
    this.fail(JSON_DECODE_TAG, this.tok.tokStart)
  }

  /**
   * Readies the object `unionTag` read the tag of for its variant's fields:
   * when the tag was the first key, the next key is the one after it; when it
   * was not, the object starts over from its first key, and the tag is read
   * again as a field. The bytes from the `{` to the end of the tag are read
   * twice, once for each union object they are inside, so a decoding reads
   * its input at most `maxDepth` + 1 times (docs/security/json.md, JSON-17).
   *
   * @param start What `unionTag` answered for this object: `-1`, or its `{`.
   * @returns `true` when the tag is already read; `false` when it is still to come.
   *
   * @internal Called by name by the decoder the compiler writes for a union,
   *   src/features/json/emit.ts.
   */
  enterUnion(start: i32): boolean {
    if (start < 0) {
      return true
    }
    this.tok.rewindObject(start)
    return false
  }

  /**
   * The bytes this decoding has read twice, `JsonTokenizer.unionReread` of
   * its tokenizer: at most `maxDepth` times the input's length
   * (docs/security/json.md, JSON-17). A method, not a field, so the count
   * costs a decoder no byte and `reset` no store.
   *
   * @returns The bytes read again since the decoder last started over.
   *
   * @internal Read by tests/link/json_tagged_union, which pins the counts.
   */
  unionReread(): i32 {
    return this.tok.unionReread
  }

  /**
   * Reads a variant's tag field: its value must be the string `name`, and
   * anything else is `JSON_DECODE_TAG` at the value.
   *
   * @param name The variant's tag on the wire.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  tagValue(name: string): void {
    const k: i32 = this.take()
    if (k === JSON_TOK_STRING) {
      if (!this.tok.keyEquals(name)) {
        this.fail(JSON_DECODE_TAG, this.tok.tokStart)
      }
      return
    }
    if (k >= 0) {
      this.fail(JSON_DECODE_TAG, this.tok.tokStart)
    }
  }

  /**
   * Reads the value of a key the class does not declare, verbatim, as a new
   * `JsonRaw`. The decoder the compiler writes asks `mapRoom` first, so a rest
   * key counts against `maxMapKeys` as a `Map` field's key does, and keeps
   * the answer in the class's rest field only if the read did not fail. The
   * map itself is never passed here: the written decoder calls its methods,
   * so a program with no rest field emits no `Map` code for it.
   *
   * @returns The value, read; empty when the decoding has failed.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  restRaw(): JsonRaw {
    const r = new JsonRaw()
    this.raw(r)
    return r
  }

  /**
   * Records `JSON_DECODE_DUPLICATE` at the current key, which the object
   * already gave.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  duplicateField(): void {
    this.fail(JSON_DECODE_DUPLICATE, this.tok.tokStart)
  }

  /**
   * Records `JSON_DECODE_MISSING` at the `}` of the object just closed,
   * which left out a required field.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  missingField(): void {
    this.fail(JSON_DECODE_MISSING, this.tok.tokStart)
  }

  /**
   * Ends the decoding after the top-level value: nothing but blanks may
   * follow it, and anything else is `JSON_DECODE_TYPE`.
   *
   * @returns `failed`: `JSON_DECODE_OK`, or the first error's code.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  finish(): i32 {
    if (this.failed === JSON_DECODE_OK) {
      const k: i32 = this.tok.next()
      if (k < 0) {
        this.fail(k, this.tok.errorAt)
      } else if (k !== JSON_TOK_END) {
        this.wrongType()
      }
    }
    return this.failed
  }

  /**
   * Takes the next value when it is `null`, and holds it for the read that
   * follows when it is not.
   *
   * @returns `true` when it was `null`; `false` otherwise and after any error.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  takeNull(): boolean {
    const k: i32 = this.take()
    if (k === JSON_TOK_NULL) {
      return true
    }
    if (k >= 0) {
      this.held = true
    }
    return false
  }

  /**
   * Takes the next value as the opening of an array.
   *
   * @returns `true` when it opens one; `false` with `JSON_DECODE_TYPE` for any other value, and after any error.
   */
  beginArray(): boolean {
    const k: i32 = this.take()
    if (k === JSON_TOK_ARRAY_BEGIN) {
      return true
    }
    if (k >= 0) {
      this.wrongType()
    }
    return false
  }

  /**
   * Whether the open array has another element, whose first token is then
   * held for the read that follows.
   *
   * @returns `true` at an element; `false` at the array's end and after any error.
   */
  nextElement(): boolean {
    if (this.failed !== JSON_DECODE_OK) {
      return false
    }
    const k: i32 = this.tok.next()
    if (k === JSON_TOK_ARRAY_END) {
      return false
    }
    if (k < 0) {
      this.fail(k, this.tok.errorAt)
      return false
    }
    this.held = true
    return true
  }

  /**
   * The next value as an integer, from `lo` to `hi` when `bounded`, or `0`
   * with an error. Every `i64` it answers is the tokenizer's or made with
   * `toI64`, so that under Node, where an `i64` is a BigInt, what a caller
   * computes with it never mixes a BigInt with a number.
   *
   * @param lo The least value accepted when `bounded`.
   * @param hi The greatest value accepted when `bounded`.
   * @param bounded Whether `lo` and `hi` apply.
   * @returns The value; `0` with `JSON_DECODE_TYPE` for a value that is not
   *   a number, and with `JSON_DECODE_RANGE` for a fraction, an exponent or
   *   a value out of bounds.
   */
  private integer(lo: i64, hi: i64, bounded: boolean): i64 {
    const k: i32 = this.take()
    if (k !== JSON_TOK_NUMBER) {
      if (k >= 0) {
        this.wrongType()
      }
      return toI64(0)
    }
    if (!this.tok.isInteger()) {
      this.fail(JSON_DECODE_RANGE, this.tok.tokStart)
      return toI64(0)
    }
    const v: i64 = this.tok.numberI64()
    if (bounded && (v < lo || v > hi)) {
      this.fail(JSON_DECODE_RANGE, this.tok.tokStart)
      return toI64(0)
    }
    return v
  }

  /**
   * The next value as an `i32`: an integer written without a fraction or an
   * exponent, from -2^31 to 2^31 - 1. A numeric enum is read with it too.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` or `JSON_DECODE_RANGE`.
   */
  i32(): i32 {
    const lo: i64 = -2147483648
    const hi: i64 = 2147483647
    return toI32(this.integer(lo, hi, true))
  }

  /**
   * The next value as a `u32`: an integer written without a fraction or an
   * exponent, from 0 to 2^32 - 1. The bounds are compared and never computed
   * with, so under Node a number beside a BigInt is fine.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` or `JSON_DECODE_RANGE`.
   */
  u32(): u32 {
    const lo: i64 = 0
    const hi: i64 = 4294967295
    // Through `f64`, which holds every `u32` exactly: under Node `toU32` takes
    // no BigInt, and the `i64` the tokenizer answers is one there.
    return toU32(toF64(this.integer(lo, hi, true)))
  }

  /**
   * The next value as an `i64`: an integer written without a fraction or an
   * exponent. Any integer `isInteger` accepts fits an `i64`, so there is no
   * range to check.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` or `JSON_DECODE_RANGE`.
   */
  i64(): i64 {
    return this.integer(toI64(0), toI64(0), false)
  }

  /**
   * The next value as a `u64`: an integer written in digits alone, with no
   * sign, fraction or exponent, up to 2^64 - 1, read through the tokenizer's
   * `numberU64`. A negative number, `-0` included, and one past 2^64 - 1 are
   * `JSON_DECODE_RANGE`, as a fraction is.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` or `JSON_DECODE_RANGE`.
   */
  u64(): u64 {
    const k: i32 = this.take()
    if (k !== JSON_TOK_NUMBER) {
      if (k >= 0) {
        this.wrongType()
      }
      return toU64(0)
    }
    if (!this.tok.isU64()) {
      this.fail(JSON_DECODE_RANGE, this.tok.tokStart)
      return toU64(0)
    }
    return this.tok.numberU64()
  }

  /**
   * Sets `n` back to the `0` a new `JsonNumber` holds, keeping its bytes for
   * the next number, so nothing is allocated.
   *
   * @param n The number a missing optional key resets.
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts, when an optional key whose default is
   *   `new JsonNumber()` is missing.
   */
  resetNumber(n: JsonNumber): void {
    const b: u8[] = n.bytes
    if (b.length > 0) {
      b[0] = 48
    } else {
      b.push(48)
    }
    n.count = 1
  }

  /**
   * The next value as a `JsonNumber`: its text, copied into `n`'s bytes
   * exactly as the input writes it. Anything but a number is
   * `JSON_DECODE_TYPE`, and `n` keeps the number it held. Its bytes are
   * reused, and grown only for a longer number.
   *
   * @param n The number to copy the text into.
   */
  number(n: JsonNumber): void {
    const k: i32 = this.take()
    if (k !== JSON_TOK_NUMBER) {
      if (k >= 0) {
        this.wrongType()
      }
      return
    }
    const tok: JsonTokenizer = this.tok
    const src: u8[] = tok.src
    const bytes: u8[] = n.bytes
    const { tokStart: start, tokEnd: end } = tok
    let copied: i32 = 0
    for (let i: i32 = start; i >= 0 && i < end && i < toI32(src.length); i += 1) {
      // Read into a local first: a push ends what the guard proved about `i`.
      const b: u8 = src[i]
      if (copied < toI32(bytes.length)) {
        bytes[copied] = b
      } else {
        bytes.push(b)
      }
      // Byte `copied` now holds `b`, so `copied` is below the length and
      // this always counts it; the test is what proves the `+ 1` fits.
      if (copied < toI32(bytes.length)) {
        copied += 1
      }
    }
    n.count = copied
  }

  /**
   * The next value as a `JsonRaw`: its bytes, from its first token's start to
   * its last token's end, copied into `r`'s bytes exactly as the input writes
   * them. Any value is taken, and an array or object is read to its closer
   * by the tokenizer, under its limits, so a malformed or too deep value is
   * the tokenizer's error and `r` keeps the value it held. Its bytes are
   * reused, and grown only for a longer value.
   *
   * @param r The raw value to copy the text into.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecode`, src/features/json/emit.ts.
   */
  raw(r: JsonRaw): void {
    const k: i32 = this.take()
    if (k < 0) {
      return
    }
    const tok: JsonTokenizer = this.tok
    const start: i32 = tok.tokStart
    const last: i32 = tok.skipValue()
    if (last < 0) {
      this.fail(last, tok.errorAt)
      return
    }
    const src: u8[] = tok.src
    const bytes: u8[] = r.bytes
    const end: i32 = tok.tokEnd
    let copied: i32 = 0
    for (let i: i32 = start; i >= 0 && i < end && i < toI32(src.length); i += 1) {
      // Read into a local first: a push ends what the guard proved about `i`.
      const b: u8 = src[i]
      if (copied < toI32(bytes.length)) {
        bytes[copied] = b
      } else {
        bytes.push(b)
      }
      // Byte `copied` now holds `b`, so `copied` is below the length and
      // this always counts it; the test is what proves the `+ 1` fits.
      if (copied < toI32(bytes.length)) {
        copied += 1
      }
    }
    r.count = copied
  }

  /**
   * Looks at the next value's first token to pick the variant of a union
   * picked by JSON kind, and holds the token back for that variant to read.
   * The kinds are `1` a string, `2` a number, `3` `true` or `false`, `4` an
   * array and `5` an object; `null` is none of them.
   *
   * @param kinds The kinds the union's variants take, bit `1 << kind` each.
   * @returns The value's kind when one of the variants takes it; `0` with
   *   `JSON_DECODE_TYPE` when none does, and `0` after any error.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeUnion`, src/features/json/emit.ts.
   */
  unionKind(kinds: i32): i32 {
    const k: i32 = this.take()
    if (k < 0) {
      return 0
    }
    let kind: i32 = 0
    if (k === JSON_TOK_STRING) {
      kind = 1
    } else if (k === JSON_TOK_NUMBER) {
      kind = 2
    } else if (k === JSON_TOK_TRUE || k === JSON_TOK_FALSE) {
      kind = 3
    } else if (k === JSON_TOK_ARRAY_BEGIN) {
      kind = 4
    } else if (k === JSON_TOK_OBJECT_BEGIN) {
      kind = 5
    }
    if (kind === 0 || (kinds & (1 << kind)) === 0) {
      this.wrongType()
      return 0
    }
    this.held = true
    return kind
  }

  /**
   * The next value as an `f64`: any number, the nearest double, and past the
   * double range an infinity.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` for a value that is not a number.
   */
  f64(): f64 {
    const k: i32 = this.take()
    if (k === JSON_TOK_NUMBER) {
      return this.tok.numberF64()
    }
    if (k >= 0) {
      this.wrongType()
    }
    return 0
  }

  /**
   * The next value as a `boolean`.
   *
   * @returns `true` for `true`; `false` for `false`, and with `JSON_DECODE_TYPE` for any other value.
   */
  boolean(): boolean {
    const k: i32 = this.take()
    if (k === JSON_TOK_TRUE) {
      return true
    }
    if (k !== JSON_TOK_FALSE && k >= 0) {
      this.wrongType()
    }
    return false
  }

  /**
   * The next value as a string: `cur` itself when the input's string is equal
   * to it, which allocates nothing, and a new string otherwise.
   *
   * @param cur The string the field holds now.
   * @returns The string read; `cur` with `JSON_DECODE_TYPE` for a value that is not a string.
   */
  string(cur: string): string {
    const k: i32 = this.take()
    if (k !== JSON_TOK_STRING) {
      if (k >= 0) {
        this.wrongType()
      }
      return cur
    }
    if (this.tok.keyEquals(cur)) {
      return cur
    }
    return this.text()
  }

  // Arrays of scalars and strings: each element is read into the slot the
  // array already has, or pushed past its end, and what is left over is
  // popped, so an array of the same length grows nothing.
  // JsonCoerceDecoder repeats these readers with its coerce element reads
  // (its i32Array onward): change both together.

  /**
   * The next value as an array whose every element is an `i32`, read as `i32()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  i32Array(xs: i32[]): i32[] {
    if (!this.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.nextElement()) {
      const v: i32 = this.i32()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is a `u32`, read as `u32()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  u32Array(xs: u32[]): u32[] {
    if (!this.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.nextElement()) {
      const v: u32 = this.u32()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is an `i64`, read as `i64()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  i64Array(xs: i64[]): i64[] {
    if (!this.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.nextElement()) {
      const v: i64 = this.i64()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is a `u64`, read as `u64()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  u64Array(xs: u64[]): u64[] {
    if (!this.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.nextElement()) {
      const v: u64 = this.u64()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is an `f64`, read as `f64()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  f64Array(xs: f64[]): f64[] {
    if (!this.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.nextElement()) {
      const v: f64 = this.f64()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is a `boolean`, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  booleanArray(xs: boolean[]): boolean[] {
    if (!this.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.nextElement()) {
      const v: boolean = this.boolean()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is a string, read as `string(cur)` reads one, each against the string its slot holds, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * grows nothing. Only the container is reused: an element whose text
   * changed is a new string. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  stringArray(xs: string[]): string[] {
    if (!this.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.nextElement()) {
      let cur: string = ""
      if (!grown && n < toI32(xs.length)) {
        cur = xs[n]
      }
      // Read into a local first: the call ends what the guard proved about `n`.
      const v: string = this.string(cur)
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as `null`, or as an array `i32Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  i32ArrayOrNull(xs: i32[] | null): i32[] | null {
    if (this.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.i32Array(xs)
    }
    const fresh: i32[] = []
    return this.i32Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `u32Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  u32ArrayOrNull(xs: u32[] | null): u32[] | null {
    if (this.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.u32Array(xs)
    }
    const fresh: u32[] = []
    return this.u32Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `i64Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  i64ArrayOrNull(xs: i64[] | null): i64[] | null {
    if (this.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.i64Array(xs)
    }
    const fresh: i64[] = []
    return this.i64Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `u64Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  u64ArrayOrNull(xs: u64[] | null): u64[] | null {
    if (this.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.u64Array(xs)
    }
    const fresh: u64[] = []
    return this.u64Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `f64Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  f64ArrayOrNull(xs: f64[] | null): f64[] | null {
    if (this.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.f64Array(xs)
    }
    const fresh: f64[] = []
    return this.f64Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `booleanArray` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  booleanArrayOrNull(xs: boolean[] | null): boolean[] | null {
    if (this.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.booleanArray(xs)
    }
    const fresh: boolean[] = []
    return this.booleanArray(fresh)
  }

  /**
   * The next value as `null`, or as an array `stringArray` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  stringArrayOrNull(xs: string[] | null): string[] | null {
    if (this.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.stringArray(xs)
    }
    const fresh: string[] = []
    return this.stringArray(fresh)
  }
}

/**
 * A decoder for a class that gives `coerce: true`: it reads through a strict
 * `JsonDecoder`, `d`, and converts what a strict read refuses where the
 * value's meaning is plain (`"42"` for an `i32`, `1` for a `boolean`), and a
 * field whose value cannot be read takes its default. Each problem is
 * counted and, while the log has room, logged as a repair. Pass it to
 * `jsonDecodeCoerce`; `JsonDecoder` keeps none of this state, so a class
 * without `coerce` decodes exactly as before coercion existed.
 */
export class JsonCoerceDecoder {
  /**
   * The strict decoder underneath, which holds the tokenizer, `failed`,
   * `maxMapKeys` and `ignoreUnknown`; every read this class does not convert
   * is its read.
   */
  d: JsonDecoder
  /** The repair log, four `i32`s an entry: offset, code, keyword, action. */
  private repairs: i32[] = []
  /**
   * The code of the first problem the decoding repaired or stopped at,
   * `JSON_DECODE_OK` when there was none; `errorAt` is its offset.
   */
  reason: i32 = 0
  /**
   * The `JSON_DECODE_*` or `JSON_TOK_ERR_*` code the decoding stopped reading
   * at, `JSON_DECODE_OK` when it read the whole input; the field it
   * interrupted and every later one took its default.
   */
  stopped: i32 = 0
  /** The byte offset of `reason`'s problem; `-1` when there was none. */
  errorAt: i32 = -1
  /**
   * The `JSON_KEYWORD_*` constant of the constraint a value broke when that
   * was the decoding's first problem, otherwise 0.
   */
  failedKeyword: i32 = 0
  /** How many repairs the decoding made, logged or not. */
  repairCount: i32 = 0
  /** The most repairs the log keeps, 16 unless set; later ones are only counted. */
  maxRepairs: i32 = 16
  /** How many entries of `repairs` this decoding wrote. */
  private logged: i32 = 0
  /** The offset of the first repair. */
  private firstAt: i32 = -1
  /** The sign `whole` read. */
  private wholeNegative: boolean = false
  /** The magnitude `whole` read. */
  private wholeMagnitude: u64 = 0

  /**
   * A decoder over `src[off, off + len)`, with no error, no repair and no
   * map key taken.
   *
   * @param src The bytes that hold the input.
   * @param off Where the input starts in `src`.
   * @param len How many bytes of `src` the input is.
   * @param limits The tokenizer's limits; its `maxDepth`, 128 by default,
   *   bounds the recursion, one native frame a level.
   */
  constructor(src: u8[], off: i32, len: i32, limits: JsonLimits) {
    this.d = new JsonDecoder(src, off, len, limits)
  }

  /**
   * Starts over on `src[off, off + len)`, as `JsonDecoder.reset` does,
   * keeping `maxRepairs`; the next decoding clears the repairs.
   *
   * @param src The bytes that hold the next input.
   * @param off Where it starts in `src`.
   * @param len How many bytes of `src` it is.
   */
  reset(src: u8[], off: i32, len: i32): void {
    this.d.reset(src, off, len)
    this.reason = JSON_DECODE_OK
    this.stopped = JSON_DECODE_OK
    this.errorAt = -1
    this.failedKeyword = 0
    this.repairCount = 0
    this.logged = 0
    this.firstAt = -1
  }

  /**
   * Records a problem the decoding repaired: the first one becomes `reason`
   * and `errorAt`, and each is counted and, while the log has room, logged.
   *
   * @param code The `JSON_DECODE_*` code strict decoding fails with.
   * @param at The byte offset of the value, or of the `}` for a missing key.
   * @param keyword The `JSON_KEYWORD_*` constant for a constraint, otherwise 0.
   * @param action A `JSON_REPAIR_*` constant.
   */
  private repair(code: i32, at: i32, keyword: i32, action: i32): void {
    if (this.reason === JSON_DECODE_OK) {
      this.reason = code
      this.firstAt = at
      this.failedKeyword = keyword
    }
    this.errorAt = this.firstAt
    const n: i32 = this.logged
    if (n >= 0 && n < this.maxRepairs && n < JSON_REPAIR_LOG_CAP) {
      this.logPut(n * 4, at)
      this.logPut(n * 4 + 1, code)
      this.logPut(n * 4 + 2, keyword)
      this.logPut(n * 4 + 3, action)
      this.logged = n + 1
    }
    const count: i32 = this.repairCount
    if (count < 2147483647) {
      this.repairCount = count + 1
    }
  }

  /**
   * Stores `v` at slot `i` of the log, growing it by one when `i` is its end.
   *
   * @param i The slot.
   * @param v The value.
   */
  private logPut(i: i32, v: i32): void {
    const log: i32[] = this.repairs
    if (i >= 0 && i < toI32(log.length)) {
      log[i] = v
    } else {
      log.push(v)
    }
  }

  /**
   * One field of log entry `i`, or `none` past the entries this decoding logged.
   *
   * @param i The entry.
   * @param field Which of its four `i32`s.
   * @param none The answer past the log.
   * @returns The field, or `none`.
   */
  private logGet(i: i32, field: i32, none: i32): i32 {
    if (i >= 0 && i < this.logged && i < 0x10000000 && field >= 0 && field < 4) {
      const j: i32 = (i << 2) | field
      const log: i32[] = this.repairs
      if (j >= 0 && j < toI32(log.length)) {
        return log[j]
      }
    }
    return none
  }

  /**
   * The byte offset of logged repair `i`: the value's first byte, or the
   * `}` of the object that left out a key.
   *
   * @param i The entry, from 0 below `min(repairCount, maxRepairs)`.
   * @returns The offset; `-1` past the log.
   */
  repairAt(i: i32): i32 {
    return this.logGet(i, 0, -1)
  }

  /**
   * The code strict decoding fails with for logged repair `i`.
   *
   * @param i The entry, from 0 below `min(repairCount, maxRepairs)`.
   * @returns A `JSON_DECODE_*` code; `JSON_DECODE_OK` past the log.
   */
  repairCode(i: i32): i32 {
    return this.logGet(i, 1, JSON_DECODE_OK)
  }

  /**
   * The constraint keyword of logged repair `i`.
   *
   * @param i The entry, from 0 below `min(repairCount, maxRepairs)`.
   * @returns A `JSON_KEYWORD_*` constant for a constraint, otherwise 0.
   */
  repairKeyword(i: i32): i32 {
    return this.logGet(i, 2, 0)
  }

  /**
   * What logged repair `i` did.
   *
   * @param i The entry, from 0 below `min(repairCount, maxRepairs)`.
   * @returns A `JSON_REPAIR_*` constant; 0 past the log.
   */
  repairAction(i: i32): i32 {
    return this.logGet(i, 3, 0)
  }

  /**
   * The current string token's raw contents, between the quotes, read as one
   * JSON number: no blank, escape or sign of anything else.
   *
   * @returns A `JSON_NUMERIC_*` shape; `JSON_NUMERIC_NONE` when the contents are not one number.
   */
  private stringShape(): i32 {
    const tok: JsonTokenizer = this.d.tok
    if (tok.kind !== JSON_TOK_STRING) {
      return JSON_NUMERIC_NONE
    }
    return jsonNumericShape(tok.src, this.stringFrom(), this.stringEnd())
  }

  /**
   * Where the current string token's text starts: past its opening quote.
   *
   * @returns The offset, or `0` for a token the tokenizer did not place.
   */
  private stringFrom(): i32 {
    const s: i32 = this.d.tok.tokStart
    if (s >= 0 && s < 2147483647) {
      return s + 1
    }
    return 0
  }

  /**
   * Where the current string token's text ends: at its closing quote.
   *
   * @returns The offset, or `0` for a token the tokenizer did not place.
   */
  private stringEnd(): i32 {
    const e: i32 = this.d.tok.tokEnd
    if (e > 0) {
      return e - 1
    }
    return 0
  }

  /**
   * The value of the number the current string token holds; call it where
   * `stringShape` was not `JSON_NUMERIC_NONE`.
   *
   * @returns The nearest `f64`.
   */
  private stringF64(): f64 {
    const tok: JsonTokenizer = this.d.tok
    return jsonNumericF64(tok.src, this.stringFrom(), this.stringEnd())
  }

  /**
   * Whether the number written in `src[from, end)` is a whole number whose
   * magnitude is at most `negMost` when it is negative and `posMost`
   * otherwise, decided on its text by `nish/json-number` and never through an
   * `f64`, as §5.2 of `docs/wp61-json-typed-checks.md` reads an integer
   * written with a fraction or an exponent: `1.0`, `1e2` and
   * `12345678901234567890.0` are read exactly, and `1.5` and `1e400` are not
   * whole or too large. Where it answers true, `wholeNegative` and
   * `wholeMagnitude` hold the value; `-0` is zero.
   *
   * @param from Where the number's text starts.
   * @param end Where it ends.
   * @param negMost The largest magnitude a negative value may have.
   * @param posMost The largest magnitude a positive value may have.
   * @returns Whether the value is whole and fits.
   */
  private whole(from: i32, end: i32, negMost: u64, posMost: u64): boolean {
    const src: u8[] = this.d.tok.src
    if (from < 0 || end <= from || end > toI32(src.length)) {
      return false
    }
    // `nish/json-number`'s canonical text is the significant digits, `e` and
    // the exponent of the last digit; that digit is nonzero, so the value is
    // whole exactly when that exponent is not negative.
    const canon: string = jsonNumberCanonical(String.fromBytes(src, from, end))
    const n: i32 = toI32(canon.length)
    this.wholeNegative = false
    this.wholeMagnitude = toU64(0)
    if (canon === "0") {
      return true
    }
    let i: i32 = 0
    if (canon.startsWith("-")) {
      this.wholeNegative = true
      i = 1
    }
    const most: u64 = this.wholeNegative ? negMost : posMost
    const ten: u64 = toU64(10)
    let v: u64 = toU64(0)
    // Past the `e`: a `-` is a fraction; an exponent of 100 or more is refused
    // before it is summed, and one from 20 to 99 overflows the scale below.
    let e: i32 = -1
    for (let j: i32 = i; j < n; j += 1) {
      const c: i32 = toI32(canon.charCodeAt(j))
      if (e < 0 && c !== 101) {
        const d: u64 = toU64(c - 48)
        if (d > most || v > (most - d) / ten) {
          return false
        }
        v = v * ten + d
      } else if (e < 0) {
        e = 0
      } else if (c < 48 || c > 57 || e >= 10) {
        return false
      } else {
        e = e * 10 + (c - 48)
      }
    }
    for (let k: i32 = 0; k < e; k += 1) {
      if (v > most / ten) {
        return false
      }
      v = v * ten
    }
    this.wholeMagnitude = v
    return e >= 0
  }

  /**
   * The rest of `integer`, for a value that is not an integer token, kept out
   * of it so the read of a plain integer stays small enough to inline. Without
   * `coerce` it is the strict error. With it, an integral number however it
   * is written, or a string that is one, is read exactly from its text by
   * `whole`, so `1.0e18` is 10^18 and nothing is rounded through an `f64`.
   *
   * @param k The token kind `take` answered.
   * @param lo The least value accepted when `bounded`.
   * @param hi The greatest value accepted when `bounded`.
   * @param bounded Whether `lo` and `hi` apply.
   * @returns The value, logged as converted; `0` with the strict error otherwise.
   */
  private integerMiss(k: i32, lo: i64, hi: i64, bounded: boolean): i64 {
    if (k !== JSON_TOK_NUMBER && k !== JSON_TOK_STRING) {
      if (k >= 0) {
        this.d.wrongType()
      }
      return toI64(0)
    }
    const tok: JsonTokenizer = this.d.tok
    const at: i32 = tok.tokStart
    let code: i32 = JSON_DECODE_RANGE
    let from: i32 = at
    let end: i32 = tok.tokEnd
    if (tok.kind === JSON_TOK_STRING) {
      if (this.stringShape() === JSON_NUMERIC_NONE) {
        this.d.fail(JSON_DECODE_TYPE, at)
        return toI64(0)
      }
      code = JSON_DECODE_TYPE
      from = this.stringFrom()
      end = this.stringEnd()
    }
    // Summed against the bound for its sign, 2^63 for a negative number and
    // 2^63 - 1 for a positive one, as the tokenizer's own scan is.
    const one: u64 = toU64(1)
    const top: u64 = one << toU64(63)
    if (!this.whole(from, end, top, top - one)) {
      this.d.fail(JSON_DECODE_RANGE, at)
      return toI64(0)
    }
    const u: u64 = this.wholeMagnitude
    // `~(u - 1)` is `-u` for `u` at least 1, 2^63 included.
    let v: i64 = toI64(0)
    if (!this.wholeNegative) {
      v = toI64(u)
    } else if (u !== toU64(0)) {
      v = ~toI64(u - one)
    }
    if (bounded && (v < lo || v > hi)) {
      this.d.fail(JSON_DECODE_RANGE, at)
      return toI64(0)
    }
    this.repair(code, at, 0, JSON_REPAIR_CONVERTED)
    return v
  }

  /**
   * `coerce`'s `u64` read, for a value `u64` refused: as `integerMiss`,
   * with no negative value but `-0`.
   *
   * @returns The value, logged as converted; `0` with the strict error otherwise.
   */
  private coerceU64(): u64 {
    const tok: JsonTokenizer = this.d.tok
    const at: i32 = tok.tokStart
    let code: i32 = JSON_DECODE_RANGE
    let from: i32 = at
    let end: i32 = tok.tokEnd
    if (tok.kind === JSON_TOK_STRING) {
      if (this.stringShape() === JSON_NUMERIC_NONE) {
        this.d.fail(JSON_DECODE_TYPE, at)
        return toU64(0)
      }
      code = JSON_DECODE_TYPE
      from = this.stringFrom()
      end = this.stringEnd()
    }
    // No negative value but zero: `-0` and `-0.0` are read, `-1` is not.
    if (!this.whole(from, end, toU64(0), ~toU64(0))) {
      this.d.fail(JSON_DECODE_RANGE, at)
      return toU64(0)
    }
    this.repair(code, at, 0, JSON_REPAIR_CONVERTED)
    return this.wholeMagnitude
  }

  /**
   * `coerce`'s boolean read: the strings `"true"`, `"false"`, `"1"` and
   * `"0"`, and the numbers `1` and `0` spelt just so. `1.0`, `1e0`, `01` and
   * `" 1"` are not booleans however their value reads (#3514).
   *
   * @param k The current token's kind.
   * @returns `1` or `0`, logged as converted; `-1` for anything else.
   */
  private coerceBoolean(k: i32): i32 {
    const t: JsonTokenizer = this.d.tok
    let b: i32 = -1
    if (k === JSON_TOK_STRING) {
      if (t.keyEquals("true") || t.keyEquals("1")) {
        b = 1
      } else if (t.keyEquals("false") || t.keyEquals("0")) {
        b = 0
      }
    } else if (k === JSON_TOK_NUMBER) {
      const { src, tokStart: i, tokEnd: e } = t
      const c: i32 = i >= 0 && i < toI32(src.length) && e === i + 1 ? toI32(src[i]) : 0
      b = c === 49 || c === 48 ? c - 48 : -1
    }
    if (b >= 0) {
      this.repair(JSON_DECODE_TYPE, t.tokStart, 0, JSON_REPAIR_CONVERTED)
    }
    return b
  }

  /**
   * The next value as an integer, from `lo` to `hi` when `bounded`, or `0`
   * with an error. Every `i64` it answers is the tokenizer's or made with
   * `toI64`, so that under Node, where an `i64` is a BigInt, what a caller
   * computes with it never mixes a BigInt with a number.
   *
   * @param lo The least value accepted when `bounded`.
   * @param hi The greatest value accepted when `bounded`.
   * @param bounded Whether `lo` and `hi` apply.
   * @returns The value; `0` with `JSON_DECODE_TYPE` for a value that is not
   *   a number, and with `JSON_DECODE_RANGE` for a fraction, an exponent or
   *   a value out of bounds.
   */
  private integer(lo: i64, hi: i64, bounded: boolean): i64 {
    const k: i32 = this.d.take()
    if (k !== JSON_TOK_NUMBER || !this.d.tok.isInteger()) {
      return this.integerMiss(k, lo, hi, bounded)
    }
    const v: i64 = this.d.tok.numberI64()
    if (bounded && (v < lo || v > hi)) {
      this.d.fail(JSON_DECODE_RANGE, this.d.tok.tokStart)
      return toI64(0)
    }
    return v
  }

  /**
   * The next value as an `i32`: an integer written without a fraction or an
   * exponent, from -2^31 to 2^31 - 1. A numeric enum is read with it too.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` or `JSON_DECODE_RANGE`.
   */
  i32(): i32 {
    const lo: i64 = -2147483648
    const hi: i64 = 2147483647
    return toI32(this.integer(lo, hi, true))
  }

  /**
   * The next value as a `u32`: an integer written without a fraction or an
   * exponent, from 0 to 2^32 - 1. The bounds are compared and never computed
   * with, so under Node a number beside a BigInt is fine.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` or `JSON_DECODE_RANGE`.
   */
  u32(): u32 {
    const lo: i64 = 0
    const hi: i64 = 4294967295
    // Through `f64`, which holds every `u32` exactly: under Node `toU32` takes
    // no BigInt, and the `i64` the tokenizer answers is one there.
    return toU32(toF64(this.integer(lo, hi, true)))
  }

  /**
   * The next value as an `i64`: an integer written without a fraction or an
   * exponent. Any integer `isInteger` accepts fits an `i64`, so there is no
   * range to check.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` or `JSON_DECODE_RANGE`.
   */
  i64(): i64 {
    return this.integer(toI64(0), toI64(0), false)
  }

  /**
   * The next value as a `u64`: an integer written in digits alone, with no
   * sign, fraction or exponent, up to 2^64 - 1, read through the tokenizer's
   * `numberU64`. A negative number, `-0` included, and one past 2^64 - 1 are
   * `JSON_DECODE_RANGE`, as a fraction is.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` or `JSON_DECODE_RANGE`.
   */
  u64(): u64 {
    const k: i32 = this.d.take()
    if (k !== JSON_TOK_NUMBER) {
      if (k === JSON_TOK_STRING) {
        return this.coerceU64()
      }
      if (k >= 0) {
        this.d.wrongType()
      }
      return toU64(0)
    }
    if (!this.d.tok.isU64()) {
      return this.coerceU64()
    }
    return this.d.tok.numberU64()
  }

  /**
   * The next value as a `JsonNumber`: its text, copied into `n`'s bytes
   * exactly as the input writes it. Anything but a number is
   * `JSON_DECODE_TYPE`, and `n` keeps the number it held. Its bytes are
   * reused, and grown only for a longer number.
   *
   * @param n The number to copy the text into.
   */
  number(n: JsonNumber): void {
    const k: i32 = this.d.take()
    const tok: JsonTokenizer = this.d.tok
    let start: i32 = tok.tokStart
    let end: i32 = tok.tokEnd
    if (k !== JSON_TOK_NUMBER) {
      if (k !== JSON_TOK_STRING || this.stringShape() === JSON_NUMERIC_NONE) {
        if (k >= 0) {
          this.d.wrongType()
        }
        return
      }
      this.repair(JSON_DECODE_TYPE, start, 0, JSON_REPAIR_CONVERTED)
      start = this.stringFrom()
      end = this.stringEnd()
    }
    const src: u8[] = tok.src
    const bytes: u8[] = n.bytes
    let copied: i32 = 0
    for (let i: i32 = start; i >= 0 && i < end && i < toI32(src.length); i += 1) {
      // Read into a local first: a push ends what the guard proved about `i`.
      const b: u8 = src[i]
      if (copied < toI32(bytes.length)) {
        bytes[copied] = b
      } else {
        bytes.push(b)
      }
      // Byte `copied` now holds `b`, so `copied` is below the length and
      // this always counts it; the test is what proves the `+ 1` fits.
      if (copied < toI32(bytes.length)) {
        copied += 1
      }
    }
    n.count = copied
  }

  /**
   * `f`, or `0` with `JSON_DECODE_RANGE` at `at` when `f` is an infinity: a
   * number past the double range is out of range under `coerce`, so the field
   * takes its default as the log's `DEFAULTED` says, and `jsonEncode` never
   * meets an infinity it would write as `null` (#3512, #3513).
   *
   * @param f The value read.
   * @param at Where its token starts.
   * @returns `f` when finite, else `0`.
   */
  private finite(f: f64, at: i32): f64 {
    // `f - f` is `NaN` for an infinity and `0` for every finite `f`.
    if (f - f === 0) {
      return f
    }
    this.d.fail(JSON_DECODE_RANGE, at)
    return 0
  }

  /**
   * The next value as an `f64`: any number, the nearest double; a number or
   * numeric string past the double range, such as `1e999`, is `JSON_DECODE_RANGE`.
   *
   * @returns The value; `0` with `JSON_DECODE_TYPE` for a value that is not a number, and
   *   `JSON_DECODE_RANGE` for one past the double range.
   */
  f64(): f64 {
    const k: i32 = this.d.take()
    const at: i32 = this.d.tok.tokStart
    if (k === JSON_TOK_NUMBER) {
      return this.finite(this.d.tok.numberF64(), at)
    }
    if (k === JSON_TOK_STRING) {
      if (this.stringShape() !== JSON_NUMERIC_NONE) {
        const f: f64 = this.stringF64()
        if (f - f !== 0) {
          return this.finite(f, at)
        }
        this.repair(JSON_DECODE_TYPE, at, 0, JSON_REPAIR_CONVERTED)
        return f
      }
    }
    if (k >= 0) {
      this.d.wrongType()
    }
    return 0
  }

  /**
   * The next value as a `boolean`.
   *
   * @returns `true` for `true`; `false` for `false`, and with `JSON_DECODE_TYPE` for any other value.
   */
  boolean(): boolean {
    const k: i32 = this.d.take()
    if (k === JSON_TOK_TRUE) {
      return true
    }
    if (k !== JSON_TOK_FALSE && k >= 0) {
      const b: i32 = this.coerceBoolean(k)
      if (b >= 0) {
        return b === 1
      }
      this.d.wrongType()
    }
    return false
  }

  /**
   * The next value as a string: `cur` itself when the input's string is equal
   * to it, which allocates nothing, and a new string otherwise.
   *
   * @param cur The string the field holds now.
   * @returns The string read; `cur` with `JSON_DECODE_TYPE` for a value that is not a string.
   */
  string(cur: string): string {
    const k: i32 = this.d.take()
    if (k !== JSON_TOK_STRING) {
      if (k === JSON_TOK_NUMBER || k === JSON_TOK_TRUE || k === JSON_TOK_FALSE) {
        this.repair(JSON_DECODE_TYPE, this.d.tok.tokStart, 0, JSON_REPAIR_CONVERTED)
        return this.d.tokenText()
      }
      if (k >= 0) {
        this.d.wrongType()
      }
      return cur
    }
    if (this.d.tok.keyEquals(cur)) {
      return cur
    }
    return this.d.text()
  }

  /**
   * The nesting depth before a field's value, for `coerceRecover`.
   *
   * @returns The tokenizer's depth.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   `coerce` class, src/features/json/emit.ts.
   */
  coerceMark(): i32 {
    return this.d.tok.depth
  }

  /**
   * After a `coerce` field's read: whether it kept its value. A value-level
   * problem is logged as defaulted, cleared, and the rest of the value is
   * stepped over down to `mark`; a stop leaves `failed` set, and the field it
   * interrupted and every later one take their defaults.
   *
   * @param mark What `coerceMark` answered before the read.
   * @returns `true` when the read succeeded; `false` when the field takes its default.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   `coerce` class, src/features/json/emit.ts.
   */
  coerceRecover(mark: i32): boolean {
    const d: JsonDecoder = this.d
    const code: i32 = d.failed
    if (code === JSON_DECODE_OK) {
      return true
    }
    if (
      code !== JSON_DECODE_TYPE &&
      code !== JSON_DECODE_RANGE &&
      code !== JSON_DECODE_CONSTRAINT &&
      code !== JSON_DECODE_TAG
    ) {
      return false
    }
    const at: i32 = d.errorAt
    d.failed = JSON_DECODE_OK
    d.held = false
    this.repair(code, at, code === JSON_DECODE_CONSTRAINT ? d.failedKeyword : 0, JSON_REPAIR_DEFAULTED)
    const tok: JsonTokenizer = this.d.tok
    while (tok.depth > mark) {
      const k: i32 = tok.next()
      if (k < 0) {
        d.fail(k, tok.errorAt)
        return false
      }
    }
    return false
  }

  /**
   * Under `coerce`, a key the object already gave: logged as dropped, and its
   * value stepped over, so the first value stands.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   `coerce` class, src/features/json/emit.ts.
   */
  coerceDuplicate(): void {
    this.repair(JSON_DECODE_DUPLICATE, this.d.tok.tokStart, 0, JSON_REPAIR_DROPPED)
    const k: i32 = this.d.take()
    if (k >= 0) {
      const last: i32 = this.d.tok.skipValue()
      if (last < 0) {
        this.d.fail(last, this.d.tok.errorAt)
      }
    }
  }

  /**
   * Under `coerce`, a required key the object just closed left out: logged
   * as defaulted at its `}`, unless reading stopped.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   `coerce` class, src/features/json/emit.ts.
   */
  coerceMissing(): void {
    if (this.d.failed === JSON_DECODE_OK) {
      this.repair(JSON_DECODE_MISSING, this.d.tok.tokStart, 0, JSON_REPAIR_DEFAULTED)
    }
  }

  /**
   * Starts a `coerce` decoding: the readers convert from here on.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   `coerce` class, src/features/json/emit.ts.
   */
  coerceBegin(): void {
    this.reason = JSON_DECODE_OK
    this.stopped = JSON_DECODE_OK
    this.errorAt = -1
    this.failedKeyword = 0
    this.repairCount = 0
    this.logged = 0
    this.firstAt = -1
  }

  /**
   * Ends a `coerce` decoding as `finish` does, then records any stop in
   * `stopped` (and in `reason`, `errorAt` and `failedKeyword` when it was the
   * first problem) and clears `d.failed`: a `coerce` decoding always answers
   * `JSON_DECODE_OK`.
   *
   * @returns `JSON_DECODE_OK`.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   `coerce` class, src/features/json/emit.ts.
   */
  coerceFinish(): i32 {
    const d: JsonDecoder = this.d
    d.finish()
    const stop: i32 = d.failed
    this.stopped = stop
    if (this.reason === JSON_DECODE_OK) {
      this.reason = stop
      if (stop !== JSON_DECODE_OK) {
        this.errorAt = d.errorAt
        if (stop === JSON_DECODE_CONSTRAINT) {
          this.failedKeyword = d.failedKeyword
        }
      }
    }
    d.failed = JSON_DECODE_OK
    return JSON_DECODE_OK
  }

  // Arrays of scalars and strings: each element is read into the slot the
  // array already has, or pushed past its end, and what is left over is
  // popped, so an array of the same length grows nothing.
  // These readers repeat JsonDecoder's own (i32Array onward) with the
  // element read through this decoder's coerce methods: change both together.

  /**
   * The next value as an array whose every element is an `i32`, read as `i32()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  i32Array(xs: i32[]): i32[] {
    if (!this.d.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.d.nextElement()) {
      const v: i32 = this.i32()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is a `u32`, read as `u32()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  u32Array(xs: u32[]): u32[] {
    if (!this.d.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.d.nextElement()) {
      const v: u32 = this.u32()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is an `i64`, read as `i64()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  i64Array(xs: i64[]): i64[] {
    if (!this.d.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.d.nextElement()) {
      const v: i64 = this.i64()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is a `u64`, read as `u64()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  u64Array(xs: u64[]): u64[] {
    if (!this.d.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.d.nextElement()) {
      const v: u64 = this.u64()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is an `f64`, read as `f64()` reads one, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  f64Array(xs: f64[]): f64[] {
    if (!this.d.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.d.nextElement()) {
      const v: f64 = this.f64()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is a `boolean`, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * allocates nothing. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  booleanArray(xs: boolean[]): boolean[] {
    if (!this.d.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.d.nextElement()) {
      const v: boolean = this.boolean()
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as an array whose every element is a string, read as `string(cur)` reads one, each against the string its slot holds, into `xs`.
   *
   * Each element overwrites the slot `xs` already has or is pushed past its
   * end, and the slots left over are popped, so an array no longer than `xs`
   * grows nothing. Only the container is reused: an element whose text
   * changed is a new string. A value that is not an array fails with `JSON_DECODE_TYPE`, or
   * with the tokenizer's code when the input is malformed, and leaves `xs`
   * untouched; a failure inside the array leaves its contents unspecified.
   *
   * @param xs The array the field holds now, whose slots are reused.
   * @returns `xs`, holding the input's elements.
   */
  stringArray(xs: string[]): string[] {
    if (!this.d.beginArray()) {
      return xs
    }
    let n: i32 = 0
    let grown = false
    while (this.d.nextElement()) {
      let cur: string = ""
      if (!grown && n < toI32(xs.length)) {
        cur = xs[n]
      }
      // Read into a local first: the call ends what the guard proved about `n`.
      const v: string = this.string(cur)
      if (!grown && n < toI32(xs.length)) {
        // `n` is below an `i32` length, so the `+ 1` fits.
        xs[n] = v
        n += 1
      } else {
        // Every slot `xs` had is written: the rest of the input is pushed.
        xs.push(v)
        grown = true
      }
    }
    // An input shorter than `xs` leaves slots of the old value past `n`.
    while (!grown && toI32(xs.length) > n && xs.length > 0) {
      xs.pop()
    }
    return xs
  }

  /**
   * The next value as `null`, or as an array `i32Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  i32ArrayOrNull(xs: i32[] | null): i32[] | null {
    if (this.d.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.i32Array(xs)
    }
    const fresh: i32[] = []
    return this.i32Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `u32Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  u32ArrayOrNull(xs: u32[] | null): u32[] | null {
    if (this.d.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.u32Array(xs)
    }
    const fresh: u32[] = []
    return this.u32Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `i64Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  i64ArrayOrNull(xs: i64[] | null): i64[] | null {
    if (this.d.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.i64Array(xs)
    }
    const fresh: i64[] = []
    return this.i64Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `u64Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  u64ArrayOrNull(xs: u64[] | null): u64[] | null {
    if (this.d.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.u64Array(xs)
    }
    const fresh: u64[] = []
    return this.u64Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `f64Array` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  f64ArrayOrNull(xs: f64[] | null): f64[] | null {
    if (this.d.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.f64Array(xs)
    }
    const fresh: f64[] = []
    return this.f64Array(fresh)
  }

  /**
   * The next value as `null`, or as an array `booleanArray` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  booleanArrayOrNull(xs: boolean[] | null): boolean[] | null {
    if (this.d.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.booleanArray(xs)
    }
    const fresh: boolean[] = []
    return this.booleanArray(fresh)
  }

  /**
   * The next value as `null`, or as an array `stringArray` reads, into `xs`
   * when it is an array and into a new one when it is `null`.
   *
   * @param xs The array the field holds now, or `null`.
   * @returns `null` for `null`, and otherwise the array read.
   */
  stringArrayOrNull(xs: string[] | null): string[] | null {
    if (this.d.takeNull()) {
      return null
    }
    if (xs !== null) {
      return this.stringArray(xs)
    }
    const fresh: string[] = []
    return this.stringArray(fresh)
  }

  /**
   * The next value's string as a place in the input: what `string` reads,
   * with nothing copied. A number or a boolean is its token's own text.
   *
   * @param w The table's writer, which takes the span.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTableCoerce`, src/features/json/table.ts.
   */
  stringSpan(w: JsonTableWriter): void {
    const d: JsonDecoder = this.d
    const k: i32 = d.take()
    if (k === JSON_TOK_STRING) {
      w.textSpan(d)
    } else if (k === JSON_TOK_NUMBER || k === JSON_TOK_TRUE || k === JSON_TOK_FALSE) {
      this.repair(JSON_DECODE_TYPE, d.tok.tokStart, 0, JSON_REPAIR_CONVERTED)
      w.span(d.tok.tokStart, d.tok.tokEnd, false)
    } else if (k >= 0) {
      d.wrongType()
    }
  }

  /**
   * The next value's number text as a place in the input: what `number`
   * reads, with nothing copied. A numeric string is the text in its quotes.
   *
   * @param w The table's writer, which takes the span.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTableCoerce`, src/features/json/table.ts.
   */
  numberSpan(w: JsonTableWriter): void {
    const d: JsonDecoder = this.d
    const k: i32 = d.take()
    if (k === JSON_TOK_NUMBER) {
      w.span(d.tok.tokStart, d.tok.tokEnd, false)
    } else if (k === JSON_TOK_STRING && this.stringShape() !== JSON_NUMERIC_NONE) {
      this.repair(JSON_DECODE_TYPE, d.tok.tokStart, 0, JSON_REPAIR_CONVERTED)
      w.span(this.stringFrom(), this.stringEnd(), false)
    } else if (k >= 0) {
      d.wrongType()
    }
  }

  /**
   * How many repairs the log holds: `repairCount`, or `maxRepairs` past it.
   *
   * @returns The count.
   *
   * @internal Called by `JsonTableWriter`, which copies the log.
   */
  repairsKept(): i32 {
    return this.logged
  }
}

/** How many words the table's header takes; the first row is after them. */
const JSON_TABLE_HEADER: i32 = 14
/** The most words a table can have, whatever `maxWords` asks: 1 GiB of them. */
const JSON_TABLE_MAX_WORDS: i32 = 268435456
/** The most keys the second run's set has places for: four words each. */
const JSON_TABLE_MAX_KEYS: i32 = 67108864
/** The length of a string slot's word; the bits above are its marks. */
const JSON_TABLE_LENGTH: i32 = 0x1fffffff
/** The mark of a string that holds an escape. */
const JSON_TABLE_ESCAPED: i32 = 0x20000000
/** The mark of a string that holds a byte past ASCII. */
const JSON_TABLE_NON_ASCII: i32 = 0x40000000
/** A map with more entries than this has a hash index after them. */
const JSON_TABLE_SCAN_ENTRIES: i32 = 8

/**
 * A hash of `key` under the program's own random key. The body is never
 * emitted: each call is lowered in place as `std/collections.ts`'s is
 * (src/checker/generics.ts `mapIntrinsicRole`), so a program that makes a
 * table draws a random key even when it has no `Map`.
 */
const hashKey = <K>(_key: K): u32 => 1

/**
 * What `jsonDecodeTable` writes a table with: the words, the stack an open
 * list or map keeps its rows on, and what finds a key given twice. The code
 * the compiler writes is its only caller; read the table from `JsonTable`.
 *
 * Every write is checked and none panics. A table that does not fit sets
 * `full`, which stays set and makes the answer `JSON_DECODE_TABLE_LIMIT`.
 *
 * A key given twice is found when its map closes, not when it is read, so a
 * map costs one hash a key. What decides the answer is then the order the
 * problems come in, so the decoding runs once more with `exact` set, where
 * every key is looked up as it is read. There is never a third run: the
 * second one finds each problem where `jsonDecode` does.
 */
export class JsonTableWriter {
  /** The table's words; those from `used` on are room. */
  words: i32[] = []
  /** The input the string slots point into. */
  source: u8[] = []
  /** The rows of every open list and map. */
  private stack: i32[] = []
  /** The second run's keys, a hash table of four words a place: map, key slot, hash. */
  private seen: i32[] = []
  /** The low half of the hash key. */
  private key0: u64
  /** The high half. */
  private key1: u64
  /** Unescapes a key that holds an escape; made for the first one. */
  private unescaper: JsonTokenizer | null = null
  /** A key's unescaped bytes. */
  private keyA: u8[] = []
  /** The bytes of the key it is compared with. */
  private keyB: u8[] = []
  /** How many of `words` the table takes. */
  used: i32 = 0
  /** The most words the table, or the stack beside it, may take. */
  maxWords: i32 = JSON_TABLE_MAX_WORDS
  /** Where the string `span` was last given starts. */
  spanAt: i32 = 0
  /** Its length and marks: the second word of its slot. */
  spanWord: i32 = 0
  /** Where the input starts in `source`. */
  private from: i32 = 0
  /** Where it ends. */
  private to: i32 = 0
  /** How many words of `stack` are taken. */
  private top: i32 = 0
  /** The first byte past ASCII at or after the last string asked about; `-1` before one was. */
  private high: i32 = -1
  /** How many maps opened in this run; a map's number is what this was then. */
  private maps: i32 = 0
  /** How many of its places are taken. */
  private seenCount: i32 = 0
  /** Whether the table, or one string in it, did not fit. */
  full: boolean = false
  /** Whether this is the second run, which looks every key up. */
  private exact: boolean = false
  /** Whether a map that closed held a key twice. */
  private recheck: boolean = false

  /**
   * A writer whose maps are indexed under the 128-bit key `key0`, `key1`.
   *
   * @param key0 The low half of the hash key.
   * @param key1 The high half.
   */
  constructor(key0: u64, key1: u64) {
    this.key0 = key0
    this.key1 = key1
  }

  // The words.

  /**
   * `xs`, or a longer copy of it, with at least `need` words; `xs` with
   * `full` set when that is past `maxWords`.
   *
   * @param xs The array to grow.
   * @param need How many words it must have.
   * @returns An array of at least `need` words unless `full` is set.
   */
  private room(xs: i32[], need: i64): i32[] {
    const have: i64 = toI64(xs.length)
    if (need <= have) {
      return xs
    }
    const most: i32 = this.maxWords < JSON_TABLE_MAX_WORDS ? this.maxWords : JSON_TABLE_MAX_WORDS
    if (need > toI64(most)) {
      this.full = true
      return xs
    }
    // Twice the length it has, so that growing costs a constant a word.
    const words: i32 = toI32(xs.length)
    let size: i64 = need
    if (words >= 0 && words < JSON_TABLE_MAX_WORDS) {
      const twice: i64 = toI64(words) + toI64(words)
      if (twice > need) {
        size = twice
      }
    }
    if (size > toI64(most)) {
      size = toI64(most)
    }
    if (size < toI64(0) || size > toI64(JSON_TABLE_MAX_WORDS)) {
      return xs
    }
    const length: i32 = toI32(size)
    if (length < 0) {
      return xs
    }
    const next: i32[] = new Array<i32>(length)
    for (let i: i32 = 0; i < toI32(xs.length) && i < toI32(next.length); i += 1) {
      next[i] = xs[i]
    }
    return next
  }

  /**
   * Writes one word; past the table it does nothing.
   *
   * @param at The word's index.
   * @param v The word.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  set(at: i32, v: i32): void {
    const words: i32[] = this.words
    if (at >= 0 && at < toI32(words.length)) {
      words[at] = v
    }
  }

  /**
   * One word; past the table, 0.
   *
   * @param at The word's index.
   * @returns The word.
   */
  get(at: i32): i32 {
    const words: i32[] = this.words
    return at >= 0 && at < toI32(words.length) ? words[at] : 0
  }

  /**
   * Sets the bits of `mask` in one word, which start clear.
   *
   * @param at The word's index.
   * @param mask The bits.
   * @param on Whether to set them.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  flag(at: i32, mask: i32, on: boolean): void {
    if (on) {
      this.set(at, this.get(at) | mask)
    }
  }

  /**
   * A new row of `n` zero words, at an even index. A row of no words still
   * takes a place, so it is not another record's row, or a null one.
   *
   * @param n How many words.
   * @returns The row, or 0 with `full` set.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  alloc(n: i32): i32 {
    const at: i32 = this.used
    const wide: i64 = n < 1 ? toI64(1) : toI64(n)
    const end: i64 = toI64(at) + wide + (wide & toI64(1))
    if (this.full || at < 0) {
      return 0
    }
    const words: i32[] = this.room(this.words, end)
    if (end > toI64(words.length)) {
      this.full = true
      return 0
    }
    this.words = words
    // The array may be an earlier decoding's, whose words are still there.
    for (let i: i32 = at; toI64(i) < end && i >= 0 && i < toI32(words.length); i += 1) {
      words[i] = 0
    }
    this.used = toI32(end)
    return at
  }

  // The stack of open lists and maps.

  /**
   * Where the stack is now: the start of the list or map that opens here.
   *
   * @returns The place, for `closeList` or `closeMap`.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  mark(): i32 {
    return this.top
  }

  /**
   * Adds one word to the innermost open list or map.
   *
   * @param v The word.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  push(v: i32): void {
    const at: i32 = this.top
    if (this.full || at < 0 || at >= JSON_TABLE_MAX_WORDS) {
      return
    }
    const stack: i32[] = this.room(this.stack, toI64(at) + toI64(1))
    if (at < toI32(stack.length)) {
      stack[at] = v
      this.stack = stack
      this.top = at + 1
    }
  }

  /**
   * Copies what was pushed since `base` to the row at `to`, and drops it.
   *
   * @param base What `mark` answered.
   * @param to The first word to write.
   */
  private unload(base: i32, to: i32): void {
    const { stack, words } = this
    const end: i32 = this.top
    let o: i32 = to
    for (
      let i: i32 = base;
      i >= 0 && i < end && i < toI32(stack.length) && o >= 0 && o < toI32(words.length);
      i += 1
    ) {
      words[o] = stack[i]
      o += 1
    }
    this.top = base
  }

  /**
   * How many words were pushed since `base`.
   *
   * @param base What `mark` answered.
   * @returns The count, at least 0.
   */
  private pushed(base: i32): i32 {
    const end: i32 = this.top
    return base >= 0 && end > base ? end - base : 0
  }

  /**
   * Closes a list: writes the items pushed since `base` as one row.
   *
   * @param base What `mark` answered.
   * @param pairs Whether an item is two words, which start at an even index.
   * @param nullable Whether an empty list needs a row, because 0 is `null`.
   * @returns The list's row; 0 for an empty one that is not `nullable`.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  closeList(base: i32, pairs: boolean, nullable: boolean): i32 {
    const n: i32 = this.pushed(base)
    if (n === 0 && !nullable) {
      return 0
    }
    const head: i32 = pairs ? 2 : 1
    const row: i32 = n > JSON_TABLE_MAX_WORDS ? 0 : this.alloc(n + head)
    if (row <= 0 || row > JSON_TABLE_MAX_WORDS) {
      this.top = base
      return 0
    }
    this.set(row, pairs ? n >> 1 : n)
    this.unload(base, row + head)
    return row
  }

  // Maps.

  /**
   * Opens a map.
   *
   * @returns The map's number, for `hasKey` and `entry`.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  openMap(): i32 {
    // The input is under 2^31 bytes and a map takes two, so the count does
    // not reach its end; the test is what proves the addition fits.
    const maps: i32 = this.maps
    const map: i32 = maps < 2147483647 ? maps + 1 : maps
    this.maps = map
    return map
  }

  /**
   * Whether map `map` has the key already. The first run answers `false`
   * for every key: `closeMap` finds one given twice.
   *
   * @param map What `openMap` answered.
   * @param at Where the key starts.
   * @param word Its length and marks.
   * @returns Whether an `entry` of this map had the same key.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  hasKey(map: i32, at: i32, word: i32): boolean {
    if (!this.exact) {
      return false
    }
    const place: i64 = this.seenPlace(map, at, word, this.hash(map, at, word))
    return place >= toI64(0) && this.seenGet(place) !== 0
  }

  /**
   * Starts an entry of the innermost open map; its value is pushed next.
   *
   * @param map What `openMap` answered.
   * @param at Where the key starts.
   * @param word Its length and marks.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  entry(map: i32, at: i32, word: i32): void {
    this.push(at)
    this.push(word)
    if (this.exact) {
      this.remember(map, at, word)
    }
  }

  /**
   * Looks among the entries of a rest map for a key whose value failed. The
   * map takes nothing for such a key, so `closeMap` never sees it, and a key
   * given twice is an error that comes before its value's.
   *
   * @param base What `mark` answered when the map was opened.
   * @param at Where the key starts.
   * @param word Its length and marks.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  restLost(base: i32, at: i32, word: i32): void {
    const { stack, top: end } = this
    // Hashes first: unescaping one long key against every entry would cost their product.
    const hash: i32 = this.hash(0, at, word)
    for (let i: i32 = base; i >= 0 && i < end && i < JSON_TABLE_MAX_WORDS; i += 4) {
      if (i + 1 >= toI32(stack.length)) {
        return
      }
      const key: i32 = stack[i]
      const marks: i32 = stack[i + 1]
      if (this.hash(0, key, marks) === hash && this.same(at, word, key, marks)) {
        this.recheck = true
        return
      }
    }
  }

  /**
   * Closes a map: writes the entries pushed since `base` as one row, then an
   * index of their hashes when there are more than eight.
   *
   * @param base What `mark` answered.
   * @param width How many words an entry is: 3, or 4 with a two-word value.
   * @returns The map's row; 1 for an empty one.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  closeMap(base: i32, width: i32): i32 {
    const words: i32 = this.pushed(base)
    if (words === 0) {
      return 1
    }
    const count: i32 = width === 4 ? words >> 2 : toI32(toI64(words) / toI64(3))
    let size: i32 = 0
    if (count > JSON_TABLE_SCAN_ENTRIES) {
      size = 16
      while (size < JSON_TABLE_MAX_WORDS && size >> 1 < count) {
        size <<= 1
      }
    }
    const row: i32 =
      words > JSON_TABLE_MAX_WORDS || size < 0 || size > JSON_TABLE_MAX_WORDS
        ? 0
        : this.alloc(2 + words + size)
    if (row <= 0 || row > JSON_TABLE_MAX_WORDS) {
      this.top = base
      return 1
    }
    this.set(row, count)
    this.set(row + 1, size)
    this.unload(base, row + 2)
    if (size === 0) {
      this.scan(row + 2, count, width)
    } else {
      this.index(row + 2, count, width, size)
    }
    return row
  }

  /**
   * Looks for a key given twice in a map of eight entries or fewer.
   *
   * @param at The first entry.
   * @param count How many entries.
   * @param width How many words each is.
   */
  private scan(at: i32, count: i32, width: i32): void {
    const step: i64 = toI64(width)
    for (let i: i32 = 1; i < count && i < JSON_TABLE_MAX_WORDS; i += 1) {
      const a: i64 = toI64(at) + toI64(i) * step
      const place: i32 = this.at(a)
      const word: i32 = this.at(a + toI64(1))
      for (let j: i32 = 0; j < i; j += 1) {
        const b: i64 = toI64(at) + toI64(j) * step
        if (this.same(place, word, this.at(b), this.at(b + toI64(1)))) {
          this.recheck = true
          return
        }
      }
    }
  }

  /**
   * Writes a map's hash index after its entries, looking for a key given twice.
   *
   * @param at The first entry.
   * @param count How many entries.
   * @param width How many words each is.
   * @param size How many places the index has, a power of two above `count`.
   */
  private index(at: i32, count: i32, width: i32, size: i32): void {
    const step: i64 = toI64(width)
    const base: i64 = toI64(at) + toI64(count) * step
    const mask: i32 = size > 0 ? size - 1 : 0
    for (let i: i32 = 0; i < count && i < JSON_TABLE_MAX_WORDS; i += 1) {
      const a: i64 = toI64(at) + toI64(i) * step
      const key: i32 = this.at(a)
      const word: i32 = this.at(a + toI64(1))
      let place: i32 = this.hash(0, key, word) & mask
      // More places than entries, so a free one ends the walk.
      for (let tries: i32 = 0; tries < size; tries += 1) {
        const taken: i32 = this.at(base + toI64(place))
        if (taken <= 0) {
          break
        }
        const b: i64 = toI64(at) + toI64(taken - 1) * step
        if (this.same(key, word, this.at(b), this.at(b + toI64(1)))) {
          // One is enough: the run is done again, so the rest of this index is not read.
          this.recheck = true
          return
        }
        place = place < mask ? place + 1 : 0
      }
      const free: i64 = base + toI64(place)
      if (free >= toI64(0) && free < toI64(JSON_TABLE_MAX_WORDS)) {
        this.set(toI32(free), i + 1)
      }
    }
  }

  /**
   * One word at a place computed in `i64`, where a sum of indexes cannot wrap.
   *
   * @param at The word's index.
   * @returns The word; past the table, 0.
   */
  private at(at: i64): i32 {
    if (at < toI64(0) || at > toI64(2147483647)) {
      return 0
    }
    return this.get(toI32(at))
  }

  // The second run's set of keys, one for every map.

  /**
   * One word of `seen`.
   *
   * @param at The word's index.
   * @returns The word; past the set, 0.
   */
  private seenGet(at: i64): i32 {
    const seen: i32[] = this.seen
    if (at < toI64(0) || at > toI64(2147483647)) {
      return 0
    }
    const i: i32 = toI32(at)
    return i >= 0 && i < toI32(seen.length) ? seen[i] : 0
  }

  /**
   * Where map `map` has the key in `seen`, or the free place it would take.
   *
   * @param map The map's number.
   * @param at Where the key starts.
   * @param word Its length and marks.
   * @param hash Its hash under `map`.
   * @returns The place's first word; `-1` when `seen` has no free place.
   */
  private seenPlace(map: i32, at: i32, word: i32, hash: i32): i64 {
    const places: i32 = toI32(toI64(this.seen.length) >> toI64(2))
    if (places <= 0) {
      return toI64(-1)
    }
    const mask: i32 = places - 1
    let place: i32 = hash & mask
    for (let tries: i32 = 0; tries < places; tries += 1) {
      const p: i64 = toI64(place) * toI64(4)
      const owner: i32 = this.seenGet(p)
      if (owner === 0) {
        return p
      }
      if (
        owner === map &&
        this.seenGet(p + toI64(3)) === hash &&
        this.same(at, word, this.seenGet(p + toI64(1)), this.seenGet(p + toI64(2)))
      ) {
        return p
      }
      place = place < mask ? place + 1 : 0
    }
    return toI64(-1)
  }

  /**
   * Adds a key to `seen`, which keeps at least half its places free.
   *
   * @param map The map's number.
   * @param at Where the key starts.
   * @param word Its length and marks.
   */
  private remember(map: i32, at: i32, word: i32): void {
    const places: i64 = toI64(this.seen.length) >> toI64(2)
    if (toI64(this.seenCount) * toI64(2) >= places) {
      this.widen(places)
    }
    const hash: i32 = this.hash(map, at, word)
    const p: i64 = this.seenPlace(map, at, word, hash)
    const seen: i32[] = this.seen
    if (p < toI64(0)) {
      this.full = true
      return
    }
    this.seenPut(seen, p, map, at, word, hash)
    const count: i32 = this.seenCount
    this.seenCount = count < 2147483647 ? count + 1 : count
  }

  /**
   * Writes one place of a set of keys.
   *
   * @param seen The set.
   * @param p The place's first word.
   * @param map The map's number.
   * @param at Where the key starts.
   * @param word Its length and marks.
   * @param hash Its hash under `map`.
   */
  private seenPut(seen: i32[], p: i64, map: i32, at: i32, word: i32, hash: i32): void {
    if (p < toI64(0) || p > toI64(JSON_TABLE_MAX_WORDS)) {
      return
    }
    const i: i32 = toI32(p)
    if (i >= 0 && i < toI32(seen.length) - 3) {
      seen[i] = map
      seen[i + 1] = at
      seen[i + 2] = word
      seen[i + 3] = hash
    }
  }

  /**
   * Doubles `seen`, moving every key by the hash it is stored with. A key's
   * entry takes three words or more, so a table with no room for the keys has
   * already passed its limit.
   *
   * @param places How many places it has.
   */
  private widen(places: i64): void {
    const next: i64 = places < toI64(64) ? toI64(64) : places << toI64(1)
    if (next > toI64(JSON_TABLE_MAX_KEYS) || toI64(this.seenCount) * toI64(3) > toI64(this.maxWords)) {
      this.full = true
      return
    }
    const old: i32[] = this.seen
    const size: i32 = toI32(next)
    if (size < 1 || size > JSON_TABLE_MAX_KEYS) {
      return
    }
    const length: i32 = size * 4
    if (length < 0) {
      return
    }
    const fresh: i32[] = new Array<i32>(length)
    const mask: i32 = size - 1
    for (let i: i32 = 0; i >= 0 && i < toI32(old.length) - 3; i += 4) {
      if (old[i] === 0) {
        continue
      }
      let place: i32 = old[i + 3] & mask
      for (let tries: i32 = 0; tries < mask; tries += 1) {
        const p: i32 = place << 2
        if (p >= 0 && p < toI32(fresh.length) && fresh[p] === 0) {
          break
        }
        place = place < mask ? place + 1 : 0
      }
      this.seenPut(fresh, toI64(place) * toI64(4), old[i], old[i + 1], old[i + 2], old[i + 3])
    }
    this.seen = fresh
  }

  // Keys: their bytes, whether two are one key, and their hash.

  /**
   * The tokenizer that unescapes, over one string of the source.
   *
   * @param at Where its opening quote is.
   * @param n How many bytes it is, with its quotes.
   * @returns The one tokenizer, set to read there.
   */
  private tokenizerAt(at: i32, n: i32): JsonTokenizer {
    const held: JsonTokenizer | null = this.unescaper
    if (held !== null) {
      held.reset(this.source, at, n)
      return held
    }
    // The first run read the string under the caller's own limits.
    const limits: JsonLimits = new JsonLimits()
    limits.maxStringBytes = 2147483647
    limits.maxTotalBytes = 2147483647
    const made: JsonTokenizer = new JsonTokenizer(this.source, at, n, limits)
    this.unescaper = made
    return made
  }

  /**
   * Writes the unescaped bytes of a string slot that holds an escape to `out`.
   *
   * @param out The buffer, grown when it is short.
   * @param at Where the string starts.
   * @param word Its length and marks.
   * @returns How many bytes it is.
   */
  private unescape(out: u8[], at: i32, word: i32): i32 {
    const n: i32 = word & JSON_TABLE_LENGTH
    while (toI32(out.length) < n) {
      out.push(0)
    }
    if (at < 1) {
      return 0
    }
    const tok: JsonTokenizer = this.tokenizerAt(at - 1, n + 2)
    tok.next()
    const wrote: i32 = tok.stringInto(out, 0)
    return wrote < 0 ? 0 : wrote
  }

  /**
   * Whether two string slots are one string, once unescaped.
   *
   * @param a Where the first starts.
   * @param aWord Its length and marks.
   * @param b Where the second starts.
   * @param bWord Its length and marks.
   * @returns Whether their bytes are the same.
   */
  private same(a: i32, aWord: i32, b: i32, bWord: i32): boolean {
    let n: i32 = aWord & JSON_TABLE_LENGTH
    let m: i32 = bWord & JSON_TABLE_LENGTH
    if (((aWord | bWord) & JSON_TABLE_ESCAPED) === 0) {
      return n === m && equalBytes(this.source, a, this.source, b, n)
    }
    let x: u8[] = this.source
    let y: u8[] = this.source
    let i: i32 = a
    let j: i32 = b
    if ((aWord & JSON_TABLE_ESCAPED) !== 0) {
      n = this.unescape(this.keyA, a, aWord)
      x = this.keyA
      i = 0
    }
    if ((bWord & JSON_TABLE_ESCAPED) !== 0) {
      m = this.unescape(this.keyB, b, bWord)
      y = this.keyB
      j = 0
    }
    return n === m && equalBytes(x, i, y, j, n)
  }

  /**
   * The hash of a key: SipHash-1-3 of its unescaped bytes under the table's
   * key, its halves XORed to 32 bits, never 0.
   *
   * @param map 0 for a map's own index, otherwise a map's number, hashed
   *   first so that one key in many maps takes unrelated places in `seen`.
   * @param at Where the key starts.
   * @param word Its length and marks.
   * @returns The hash.
   */
  private hash(map: i32, at: i32, word: i32): i32 {
    let bytes: u8[] = this.source
    let from: i32 = at
    let n: i32 = word & JSON_TABLE_LENGTH
    if ((word & JSON_TABLE_ESCAPED) !== 0) {
      n = this.unescape(this.keyA, at, word)
      bytes = this.keyA
      from = 0
    }
    return hashBytes(this.key0, this.key1, map, bytes, from, n)
  }

  // Strings.

  /**
   * Sets `spanAt` and `spanWord` to the string slot of `source[from, to)`.
   *
   * @param from Its first byte.
   * @param to The byte past its last.
   * @param escaped Whether it is a JSON string's contents and holds an escape.
   */
  span(from: i32, to: i32, escaped: boolean): void {
    const n: i64 = toI64(to) - toI64(from)
    this.spanAt = 0
    this.spanWord = 0
    if (n < toI64(0) || n > toI64(JSON_TABLE_LENGTH)) {
      this.full = true
      return
    }
    // The input is read forward, so one search for the next byte past ASCII
    // answers every string before it.
    if (this.high < from) {
      this.high = this.nextHigh(from)
    }
    this.spanAt = from
    this.spanWord =
      toI32(n) | (escaped ? JSON_TABLE_ESCAPED : 0) | (this.high < to ? JSON_TABLE_NON_ASCII : 0)
  }

  // What a `JsonDecoder` reads next, as a place in its input. Methods of the
  // writer, so a program that decodes only into objects declares none of them.

  /**
   * The next value's string, into `spanAt` and `spanWord`: what
   * `JsonDecoder.string` reads, with nothing copied.
   *
   * @param d The decoder to read from.
   */
  stringSpan(d: JsonDecoder): void {
    const k: i32 = d.take()
    if (k === JSON_TOK_STRING) {
      this.textSpan(d)
    } else if (k >= 0) {
      d.wrongType()
    }
  }

  /**
   * The current key or string: the bytes between its quotes, marked when they
   * hold an escape.
   *
   * @param d The decoder whose token it is.
   */
  textSpan(d: JsonDecoder): void {
    const tok: JsonTokenizer = d.tok
    const start: i32 = tok.tokStart
    const end: i32 = tok.tokEnd
    if (start >= 0 && end > 0 && start < end) {
      const from: i32 = start + 1
      const to: i32 = end - 1
      // Every escape decodes to fewer bytes than it is written with, so a
      // string whose decoded length is its raw length has none.
      this.span(from, to, toI64(tok.stringLength()) !== toI64(to) - toI64(from))
    }
  }

  /**
   * The next value's text, whatever it is: what `JsonDecoder.raw` reads, with
   * nothing copied.
   *
   * @param d The decoder to read from.
   */
  rawSpan(d: JsonDecoder): void {
    if (d.take() < 0) {
      return
    }
    const tok: JsonTokenizer = d.tok
    const start: i32 = tok.tokStart
    const last: i32 = tok.skipValue()
    if (last < 0) {
      d.fail(last, tok.errorAt)
      return
    }
    this.span(start, tok.tokEnd, false)
  }

  /**
   * The next value's number text: what `JsonDecoder.number` reads, with
   * nothing copied.
   *
   * @param d The decoder to read from.
   */
  numberSpan(d: JsonDecoder): void {
    const k: i32 = d.take()
    if (k === JSON_TOK_NUMBER) {
      this.span(d.tok.tokStart, d.tok.tokEnd, false)
    } else if (k >= 0) {
      d.wrongType()
    }
  }

  /**
   * The first byte of the input past ASCII at or after `from`.
   *
   * @param from Where to look from.
   * @returns Its index; at or past the input's end when there is none.
   */
  private nextHigh(from: i32): i32 {
    const src: u8[] = this.source
    // The input may be a window of a much larger array.
    const to: i32 = this.to
    let i: i32 = from
    while (i >= 0 && i < to && i <= toI32(src.length) - 16) {
      if (bitmask(ge(loadU8x16(src, i), splatU8x16(0x80))) !== 0) {
        break
      }
      i += 16
    }
    while (i >= 0 && i < to && i < toI32(src.length) && src[i] < 0x80) {
      i += 1
    }
    return i
  }

  /**
   * The string of a slot, for a constraint that reads one.
   *
   * @param at Where it starts.
   * @param word Its length and marks.
   * @returns A new string.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  text(at: i32, word: i32): string {
    if ((word & JSON_TABLE_ESCAPED) !== 0) {
      const n: i32 = this.unescape(this.keyA, at, word)
      return n >= 0 && n <= toI32(this.keyA.length) ? String.fromBytes(this.keyA, 0, n) : ""
    }
    const src: u8[] = this.source
    const end: i64 = toI64(at) + toI64(word & JSON_TABLE_LENGTH)
    if (at < 0 || end > toI64(src.length)) {
      return ""
    }
    const to: i32 = toI32(end)
    return at <= to && to <= toI32(src.length) ? String.fromBytes(src, at, to) : ""
  }

  /**
   * The number of a slot, for a constraint that reads one.
   *
   * @param at Where its text starts.
   * @param word The text's length.
   * @returns A new number.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  numberAt(at: i32, word: i32): JsonNumber {
    const n: JsonNumber = new JsonNumber()
    n.setText(this.text(at, word))
    return n
  }

  // Lists read back for `uniqueItems`.

  /**
   * How many items the list at `row` has.
   *
   * @param row The list's row.
   * @returns The count.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  count(row: i32): i32 {
    return this.get(row)
  }

  /**
   * A list of `i32`s.
   *
   * @param row The list's row.
   * @returns A new array of its items.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  listI32(row: i32): i32[] {
    const xs: i32[] = []
    const n: i32 = this.count(row)
    for (let i: i32 = 0; i < n; i += 1) {
      xs.push(this.at(toI64(row) + toI64(1) + toI64(i)))
    }
    return xs
  }

  /**
   * A list of `u32`s.
   *
   * @param row The list's row.
   * @returns A new array of its items.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  listU32(row: i32): u32[] {
    const xs: u32[] = []
    const n: i32 = this.count(row)
    for (let i: i32 = 0; i < n; i += 1) {
      xs.push(toU32(this.at(toI64(row) + toI64(1) + toI64(i))))
    }
    return xs
  }

  /**
   * A list of `boolean`s.
   *
   * @param row The list's row.
   * @returns A new array of its items.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  listBoolean(row: i32): boolean[] {
    const xs: boolean[] = []
    const n: i32 = this.count(row)
    for (let i: i32 = 0; i < n; i += 1) {
      xs.push(this.at(toI64(row) + toI64(1) + toI64(i)) !== 0)
    }
    return xs
  }

  /**
   * The two words of item `i` of a list of pairs, as 64 bits.
   *
   * @param row The list's row.
   * @param i The item.
   * @returns The first word below the second.
   */
  private pair(row: i32, i: i32): u64 {
    const p: i64 = toI64(row) + toI64(2) + toI64(i) * toI64(2)
    return toU64(toU32(this.at(p))) | (toU64(toU32(this.at(p + toI64(1)))) << toU64(32))
  }

  /**
   * A list of `i64`s.
   *
   * @param row The list's row.
   * @returns A new array of its items.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  listI64(row: i32): i64[] {
    const xs: i64[] = []
    const n: i32 = this.count(row)
    for (let i: i32 = 0; i < n; i += 1) {
      xs.push(toI64(this.pair(row, i)))
    }
    return xs
  }

  /**
   * A list of `u64`s.
   *
   * @param row The list's row.
   * @returns A new array of its items.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  listU64(row: i32): u64[] {
    const xs: u64[] = []
    const n: i32 = this.count(row)
    for (let i: i32 = 0; i < n; i += 1) {
      xs.push(this.pair(row, i))
    }
    return xs
  }

  /**
   * A list of strings.
   *
   * @param row The list's row.
   * @returns A new array of its items.
   *
   * @internal Called by name by the decoder the compiler writes for a
   *   class's `constraints`, src/features/json/table.ts.
   */
  listString(row: i32): string[] {
    const xs: string[] = []
    const n: i32 = this.count(row)
    for (let i: i32 = 0; i < n; i += 1) {
      const p: i64 = toI64(row) + toI64(2) + toI64(i) * toI64(2)
      xs.push(this.text(this.at(p), this.at(p + toI64(1))))
    }
    return xs
  }

  // The runs.

  /**
   * Starts a table for what `d` has left of its input.
   *
   * @param d The decoder, in any state: one that failed already answers that
   *   failure, as `jsonDecode` does.
   * @param to Where its input ends.
   * @param maxWords The most words the table may take.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  begin(d: JsonDecoder, to: i32, maxWords: i32): void {
    this.source = d.tok.src
    this.from = d.tok.tokStart
    this.to = to
    this.maxWords = maxWords
    // A window or a size `reset` refused is the tokenizer's alone until a read.
    const failed: boolean = d.failed !== JSON_DECODE_OK || d.tok.failed !== 0
    // A second run resets the decoder to `from`, which takes back only a whole
    // decoding: any other looks each key up in its one run.
    this.exact = failed || d.tok.tokEnd !== d.tok.tokStart || d.mapKeys !== 0
    this.full = false
    // A table is near half its input's size, so this seldom grows twice. An
    // input nobody will read says nothing: a refused window may start at -2^31.
    const bytes: i64 = failed ? toI64(0) : toI64(to) - toI64(this.from)
    const first: i64 = bytes / toI64(4) + toI64(64)
    const most: i64 = toI64(maxWords)
    // An earlier decoding may have had a higher limit, and `room` asks about
    // the limit only when an array grows.
    if (toI64(this.words.length) > most) {
      this.words = []
    }
    if (toI64(this.stack.length) > most) {
      this.stack = []
    }
    this.words = this.room(this.words, first < most ? first : most)
    this.full = false
    this.start()
  }

  /** Starts a run: an empty table with its header. */
  private start(): void {
    this.used = 0
    this.top = 0
    this.high = -1
    this.recheck = false
    this.maps = 0
    this.seenCount = 0
    this.alloc(JSON_TABLE_HEADER)
  }

  /**
   * Whether a run has to be done again, because a map held a key twice: only
   * a run that looks each key up as it is read stops where it is given again.
   *
   * @returns Whether to run again, with every key looked up as it is read.
   */
  private twice(): boolean {
    if (this.exact || this.full || !this.recheck) {
      return false
    }
    this.exact = true
    this.seen = []
    this.start()
    return true
  }

  /**
   * Asks for a second run when the first stopped at a map's key limit: the
   * key over it may be one a `rest` map already had, which is then the problem
   * `jsonDecode` reports, and only a run that looks each key up can tell.
   *
   * @param failed What stopped the run.
   */
  private recount(failed: i32): void {
    if (failed === JSON_DECODE_MAP_LIMIT) {
      this.recheck = true
    }
  }

  /**
   * Ends a run of a strict decoding.
   *
   * @param d The decoder, reset to the start when the answer is `true`.
   * @returns Whether to run again.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  again(d: JsonDecoder): boolean {
    d.finish()
    this.recount(d.failed)
    if (!this.twice()) {
      return false
    }
    // What the run now thrown away refused.
    d.failedKeyword = 0
    d.reset(this.source, this.from, this.size())
    return true
  }

  /**
   * Ends a run of a `coerce` decoding.
   *
   * @param c The decoder, reset to the start when the answer is `true`.
   * @returns Whether to run again.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTableCoerce`, src/features/json/table.ts.
   */
  againCoerce(c: JsonCoerceDecoder): boolean {
    c.coerceFinish()
    this.recount(c.stopped)
    if (!this.twice()) {
      return false
    }
    // What the run now thrown away refused.
    c.d.failedKeyword = 0
    c.reset(this.source, this.from, this.size())
    c.coerceBegin()
    return true
  }

  /**
   * How many bytes the input is.
   *
   * @returns The count, at least 0.
   */
  private size(): i32 {
    const { from, to } = this
    return from >= 0 && to > from ? to - from : 0
  }

  /**
   * Writes the header of a strict decoding's table.
   *
   * @param d The decoder.
   * @param layout The hash of the class's layout.
   * @param root The root record's row.
   * @returns The code `jsonDecodeTable` answers.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  seal(d: JsonDecoder, layout: i32, root: i32): i32 {
    return this.head(layout, root, d.failed, d.errorAt)
  }

  /**
   * Writes the header of a `coerce` decoding's table, and its repair log.
   *
   * @param c The decoder.
   * @param layout The hash of the class's layout.
   * @param root The root record's row.
   * @returns The code `jsonDecodeTableCoerce` answers.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTableCoerce`, src/features/json/table.ts.
   */
  sealCoerce(c: JsonCoerceDecoder, layout: i32, root: i32): i32 {
    const kept: i32 = c.repairsKept()
    const base: i32 = this.top
    for (let i: i32 = 0; i < kept; i += 1) {
      this.push(c.repairAt(i))
      this.push(c.repairCode(i))
      this.push(c.repairKeyword(i))
      this.push(c.repairAction(i))
    }
    const log: i32 = this.closeList(base, false, false)
    if (log !== 0) {
      this.set(log, kept)
    }
    const code: i32 = this.head(layout, root, JSON_DECODE_OK, c.errorAt)
    this.set(11, c.stopped)
    this.set(12, c.repairCount)
    this.set(13, this.full ? 0 : log)
    return code
  }

  /**
   * Writes the header words every table has.
   *
   * @param layout The hash of the class's layout.
   * @param root The root record's row.
   * @param failed What the decoder answered.
   * @param errorAt Where.
   * @returns `failed`, or `JSON_DECODE_TABLE_LIMIT` when the table did not fit.
   */
  private head(layout: i32, root: i32, failed: i32, errorAt: i32): i32 {
    const code: i32 = this.full ? JSON_DECODE_TABLE_LIMIT : failed
    if (this.full) {
      // A record with no room was written at row 0, over the header.
      for (let i: i32 = 0; i < JSON_TABLE_HEADER; i += 1) {
        this.set(i, 0)
      }
    }
    if (toI32(this.seen.length) > 0) {
      this.seen = []
    }
    this.set(3, layout)
    this.set(4, lowWord(this.key0))
    this.set(5, lowWord(this.key0 >> toU64(32)))
    this.set(6, lowWord(this.key1))
    this.set(7, lowWord(this.key1 >> toU64(32)))
    this.set(8, code === JSON_DECODE_OK ? root : 0)
    this.set(9, code)
    this.set(10, errorAt)
    return code
  }
}

/**
 * The low 32 bits of `v`, as the `i32` with the same bits.
 *
 * @param v The value.
 * @returns The word.
 */
const lowWord = (v: u64): i32 => toI32(toU32((v << toU64(32)) >> toU64(32)))

/**
 * SipHash-1-3 of `bytes[from, from + n)` under the key `key0`, `key1`, with
 * its halves XORed to 32 bits and 0 moved to 1. With `map` set, the message
 * is those 8 bytes and then the key's; the length counted is the key's.
 *
 * @param key0 The low half of the key.
 * @param key1 The high half.
 * @param map 0, or the number to hash before the bytes.
 * @param bytes The array.
 * @param from Where the message starts.
 * @param n How many bytes it is.
 * @returns The hash.
 */
const hashBytes = (key0: u64, key1: u64, map: i32, bytes: u8[], from: i32, n: i32): i32 => {
  let v0: u64 = key0 ^ ((toU64(0x736f6d65) << toU64(32)) | toU64(0x70736575))
  let v1: u64 = key1 ^ ((toU64(0x646f7261) << toU64(32)) | toU64(0x6e646f6d))
  let v2: u64 = key0 ^ ((toU64(0x6c796765) << toU64(32)) | toU64(0x6e657261))
  let v3: u64 = key1 ^ ((toU64(0x74656462) << toU64(32)) | toU64(0x79746573))
  let at: i32 = from
  let left: i32 = n
  // 0 while the message lasts, then one for each finishing round.
  let after: i32 = 0
  let salted: boolean = map === 0
  while (after < 4) {
    let m: u64 = 0
    if (!salted) {
      m = toU64(toU32(map))
      salted = true
    } else if (left >= 0) {
      const take: i32 = left < 8 ? left : 8
      for (let k: i32 = 0; k < take; k += 1) {
        if (at >= 0 && at < toI32(bytes.length)) {
          m |= toU64(bytes[at]) << toU64(toU32(k) << 3)
          at += 1
        }
      }
      if (left < 8) {
        m |= toU64(toU32(n)) << toU64(56)
        left = -1
      } else {
        left -= 8
      }
    } else {
      after += 1
      if (after === 1) {
        v2 ^= toU64(255)
      }
    }
    if (after === 4) {
      break
    }
    v3 ^= m
    v0 += v1
    v2 += v3
    v1 = ((v1 << toU64(13)) | (v1 >> toU64(51))) ^ v0
    v3 = ((v3 << toU64(16)) | (v3 >> toU64(48))) ^ v2
    v0 = (v0 << toU64(32)) | (v0 >> toU64(32))
    v2 += v1
    v0 += v3
    v1 = ((v1 << toU64(17)) | (v1 >> toU64(47))) ^ v2
    v3 = ((v3 << toU64(21)) | (v3 >> toU64(43))) ^ v0
    v2 = (v2 << toU64(32)) | (v2 >> toU64(32))
    v0 ^= m
  }
  const h: u64 = v0 ^ v1 ^ v2 ^ v3
  const folded: i32 = lowWord(h ^ (h >> toU64(32)))
  return folded === 0 ? 1 : folded
}

/**
 * A JSON object of class `T` decoded to words by `jsonDecodeTable`, laid out
 * as docs/json-views.md says. It holds `words`, `used` and the JSON the
 * strings are read from, and is read from JavaScript, not from Nish code.
 *
 * Decoding into one again reuses its words, so a table that is still being
 * read must not be decoded into.
 */
export class JsonTable<T> {
  /** Always null: it ties a table to its class, so a `JsonTable<A>` is not a `JsonTable<B>`. */
  readonly of: T | null = null
  /** The table's words, `words[0, used)`; the rest is room. */
  words: i32[] = []
  /** How many of `words` the table takes. */
  used: i32 = 0
  /** The JSON it was decoded from, which its strings point into. */
  source: u8[] = []
  /**
   * The most words the table may take, 268435456 (1 GiB) unless set lower;
   * past it the decoding answers `JSON_DECODE_TABLE_LIMIT`. The decoder keeps
   * as many again beside it for the lists and maps that are open, and while it
   * decodes a body that gives a map key twice or has more keys than
   * `maxMapKeys`, at most eight times as many for the keys.
   */
  maxWords: i32 = JSON_TABLE_MAX_WORDS
  /** What the decoder writes the table with. */
  private writer: JsonTableWriter

  /**
   * An empty table. Its maps are indexed under a key derived from the
   * program's random key, so the key the table carries does not tell what
   * the program's own maps are keyed with.
   */
  constructor() {
    const a: u64 = toU64(hashKey("nish/json-typed table key 0"))
    const b: u64 = toU64(hashKey("nish/json-typed table key 1"))
    const c: u64 = toU64(hashKey("nish/json-typed table key 2"))
    const d: u64 = toU64(hashKey("nish/json-typed table key 3"))
    this.writer = new JsonTableWriter(a | (b << toU64(32)), c | (d << toU64(32)))
  }

  /**
   * Starts a decoding.
   *
   * @param d The decoder.
   * @param to Where its input ends.
   * @returns The writer to decode with.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  begin(d: JsonDecoder, to: i32): JsonTableWriter {
    this.writer.begin(d, to, this.maxWords)
    return this.writer
  }

  /**
   * Takes what the writer wrote.
   *
   * @internal Called by name by the decoder the compiler writes for
   *   `jsonDecodeTable`, src/features/json/table.ts.
   */
  take(): void {
    this.words = this.writer.words
    this.used = this.writer.used
    this.source = this.writer.source
  }
}

/**
 * Decodes the JSON object `c` holds, the whole input, into `out`, converting
 * what a strict read refuses where the value's meaning is plain and giving a
 * field whose value cannot be read its default: `T`'s class must declare
 * `coerce: true` in its `static json` header, and every class it reaches
 * then reads the same way. The compiler writes the code from `T`'s fields at
 * every call, as for `jsonDecode`; under Node this body ends the program
 * with a panic. A call inside a `using a = arena()` block is refused (NL2424).
 *
 * @param _c The coerce decoder over the input; its `reason`, `stopped`,
 *   `errorAt` and repair log say what was repaired, and `reset` starts it over.
 * @param _out The object to decode into: a declared class, whose fields,
 *   nested objects and arrays are reused.
 * @returns `JSON_DECODE_OK`: a coerce decoding always finishes; `c.stopped`
 *   says whether it read the whole input.
 */
export const jsonDecodeCoerce = <T>(_c: JsonCoerceDecoder, _out: T): i32 => {
  panic(JSON_TYPED_ERASED)
}

/**
 * Decodes the JSON object `d` holds, the whole input, into `out`. The
 * compiler writes the code from `T`'s fields at every call, in the module that
 * makes it; under Node this body ends the program with a panic, because the
 * types are erased. Called as `jsonDecode(d, out)`, with `T` the class of `out`;
 * every field of every class it reaches must be a type the module header lists,
 * and a class the decoder makes must have a constructor with no parameters.
 * The top-level value must be an object, or the answer is `JSON_DECODE_TYPE`,
 * and nothing but blanks may follow it. A call inside a `using a = arena()`
 * block is refused (NL2424).
 *
 * @param _d The decoder over the input; its `failed` and `errorAt` say what
 *   went wrong, and `reset` starts it over.
 * @param _out The object to decode into: a declared class, whose fields,
 *   nested objects and arrays are reused.
 * @returns `d.failed`: `JSON_DECODE_OK`, or the first error's code, a
 *   `JSON_DECODE_*` or the tokenizer's `JSON_TOK_ERR_*`.
 */
export const jsonDecode = <T>(_d: JsonDecoder, _out: T): i32 => {
  panic(JSON_TYPED_ERASED)
}

/**
 * Decodes the JSON text `d` reads into a tagged union, `T`: the object's tag
 * picks the variant. When it is `prev`'s, `prev` is decoded into and
 * returned, its fields, nested objects and arrays reused; otherwise a new
 * object of that variant is made with its constructor of no parameters and
 * returned. The tag may be any key of the object; it is cheapest first. The
 * compiler writes the code from the union's variants at every call, and `T`
 * is never written at the call; under Node this body ends the program with a
 * panic, because the types are erased.
 *
 * @param _d The decoder over the input; its `failed` and `errorAt` say what
 *   went wrong, and `reset` starts it over.
 * @param _prev The value the union holds now, reused when the tag names its variant.
 * @returns The decoded value; on any failure `prev`, perhaps partly
 *   overwritten, with `d.failed` set to the first error's code, such as
 *   `JSON_DECODE_TAG`.
 */
export const jsonDecodeUnion = <T>(_d: JsonDecoder, _prev: T): T => {
  panic(JSON_TYPED_ERASED)
}

/**
 * Decodes the JSON object `d` holds, the whole input, into a table instead of
 * objects: the checks and the answer are `jsonDecode`'s, but each field
 * is written to `out.words` and each string stays where it is in the input,
 * so nothing is made per object or per string. The JavaScript views
 * docs/json-views.md describes read the table. The compiler writes the code
 * from `T`'s fields at every call, as for `jsonDecode`; under Node this body
 * ends the program with a panic. A call inside a `using a = arena()` block is
 * refused (NL2424).
 *
 * @param _d The decoder over the input, new or just `reset`; its `failed` and
 *   `errorAt` say what went wrong.
 * @param _out The table to write, whose words are reused. It names `T`: a
 *   class `jsonDecode` accepts, without `coerce`.
 * @returns `d.failed`: `JSON_DECODE_OK`, or the first error's code; or
 *   `JSON_DECODE_TABLE_LIMIT` when the table did not fit, whatever `d` found.
 */
export const jsonDecodeTable = <T>(_d: JsonDecoder, _out: JsonTable<T>): i32 => {
  panic(JSON_TYPED_ERASED)
}

/**
 * `jsonDecodeTable` for a class whose `static json` header declares
 * `coerce: true`: it repairs what `jsonDecodeCoerce` repairs, and the table's
 * header and repair log say what that was. A call inside a `using a = arena()`
 * block is refused (NL2424).
 *
 * @param _c The coerce decoder over the input, new or just `reset`.
 * @param _out The table to write, whose words are reused. It names `T`: a
 *   class `jsonDecodeCoerce` accepts.
 * @returns `JSON_DECODE_OK`, with `c.stopped` saying whether it read the whole
 *   input; or `JSON_DECODE_TABLE_LIMIT` when the table did not fit.
 */
export const jsonDecodeTableCoerce = <T>(_c: JsonCoerceDecoder, _out: JsonTable<T>): i32 => {
  panic(JSON_TYPED_ERASED)
}

/**
 * Writes `value` to `w` as one JSON object, its fields in declaration order,
 * the text `JSON.stringify` writes for it, in the writer's modes. The compiler
 * writes the code from `T`'s fields at every call; under Node this body ends
 * the program with a panic, because the types are erased. A full buffer is
 * the writer's `JSON_WRITE_FULL`, and a value deeper than 64 levels, or one
 * that holds itself, its `JSON_WRITE_TOO_DEEP`.
 *
 * @param _w The writer, whose sticky code reports any failure.
 * @param _value The object to write: a declared class.
 */
export const jsonEncode = <T>(_w: JsonWriter, _value: T): void => {
  panic(JSON_TYPED_ERASED)
}

// What an encoding calls for a field that is not one writer call. Exported
// because the code the compiler writes calls them from the module that
// encodes, which may not be this one.

/**
 * Writes a `string | null` field's value: `null`, or the string.
 *
 * @param w The writer.
 * @param s The value.
 *
 * @internal Called by name by the code the compiler writes for `jsonEncode`,
 *   src/features/json/typed.ts `jsonEncodeHelper`.
 */
export const jsonEncodeStringOrNull = (w: JsonWriter, s: string | null): void => {
  if (s === null) {
    w.nullValue()
  } else {
    w.string(s)
  }
}

/**
 * Writes a `u64` as its digits: at most 20 of them, written with `raw` from an
 * array of this call's own that nothing keeps. A value past 2^63 has no
 * `i64` to go through the writer's `i64` as, so every `u64` takes this one
 * loop. Every `u64` here is built with `toU64`, a BigInt under Node.
 *
 * @param w The writer.
 * @param v The value.
 */
export const jsonEncodeU64 = (w: JsonWriter, v: u64): void => {
  const ten: u64 = toU64(10)
  const zero: u64 = toU64(0)
  const digits: u8[] = new Array<u8>(20)
  let rest: u64 = v
  let first: i32 = toI32(digits.length)
  for (let k: i32 = first - 1; k >= 0 && k < toI32(digits.length); k -= 1) {
    digits[k] = toU8(48 + toI32(rest % ten))
    rest = rest / ten
    first = k
    if (rest === zero) {
      break
    }
  }
  // `first` is a slot of the 20, so the `i64` difference is 1 to 20.
  w.raw(digits, first, toI32(toI64(digits.length) - toI64(first)))
}

/**
 * Writes a `JsonNumber` as the text it holds, byte for byte.
 *
 * @param w The writer.
 * @param n The number.
 */
export const jsonEncodeNumber = (w: JsonWriter, n: JsonNumber): void => {
  const start: i32 = 0
  w.raw(n.bytes, start, n.count)
}

/**
 * Writes a `JsonRaw` as the text it holds, byte for byte.
 *
 * @param w The writer.
 * @param r The raw value.
 */
export const jsonEncodeRaw = (w: JsonWriter, r: JsonRaw): void => {
  const start: i32 = 0
  w.raw(r.bytes, start, r.count)
}

/**
 * Writes an array whose every element is an `i32`.
 *
 * @param w The writer.
 * @param xs The elements, in order.
 */
export const jsonEncodeI32Array = (w: JsonWriter, xs: i32[]): void => {
  w.beginArray()
  for (const x of xs) {
    w.i32(x)
  }
  w.endArray()
}

/**
 * Writes an array whose every element is a `u32`.
 *
 * @param w The writer.
 * @param xs The elements, in order.
 */
export const jsonEncodeU32Array = (w: JsonWriter, xs: u32[]): void => {
  w.beginArray()
  for (const x of xs) {
    w.u32(x)
  }
  w.endArray()
}

/**
 * Writes an array whose every element is an `i64`.
 *
 * @param w The writer.
 * @param xs The elements, in order.
 */
export const jsonEncodeI64Array = (w: JsonWriter, xs: i64[]): void => {
  w.beginArray()
  for (const x of xs) {
    w.i64(x)
  }
  w.endArray()
}

/**
 * Writes an array whose every element is a `u64`, each as `jsonEncodeU64` writes it.
 *
 * @param w The writer.
 * @param xs The elements, in order.
 */
export const jsonEncodeU64Array = (w: JsonWriter, xs: u64[]): void => {
  w.beginArray()
  for (const x of xs) {
    jsonEncodeU64(w, x)
  }
  w.endArray()
}

/**
 * Writes an array whose every element is an `f64`, a NaN or an infinity as the writer writes one.
 *
 * @param w The writer.
 * @param xs The elements, in order.
 */
export const jsonEncodeF64Array = (w: JsonWriter, xs: f64[]): void => {
  w.beginArray()
  for (const x of xs) {
    w.f64(x)
  }
  w.endArray()
}

/**
 * Writes an array whose every element is a `boolean`.
 *
 * @param w The writer.
 * @param xs The elements, in order.
 */
export const jsonEncodeBooleanArray = (w: JsonWriter, xs: boolean[]): void => {
  w.beginArray()
  for (const x of xs) {
    w.boolean(x)
  }
  w.endArray()
}

/**
 * Writes an array whose every element is a string.
 *
 * @param w The writer.
 * @param xs The elements, in order.
 */
export const jsonEncodeStringArray = (w: JsonWriter, xs: string[]): void => {
  w.beginArray()
  for (const x of xs) {
    w.string(x)
  }
  w.endArray()
}

/**
 * Writes `null`, or the array as `jsonEncodeI32Array` writes it.
 *
 * @param w The writer.
 * @param xs The elements, or `null`.
 */
export const jsonEncodeI32ArrayOrNull = (w: JsonWriter, xs: i32[] | null): void => {
  if (xs === null) {
    w.nullValue()
  } else {
    jsonEncodeI32Array(w, xs)
  }
}

/**
 * Writes `null`, or the array as `jsonEncodeU32Array` writes it.
 *
 * @param w The writer.
 * @param xs The elements, or `null`.
 */
export const jsonEncodeU32ArrayOrNull = (w: JsonWriter, xs: u32[] | null): void => {
  if (xs === null) {
    w.nullValue()
  } else {
    jsonEncodeU32Array(w, xs)
  }
}

/**
 * Writes `null`, or the array as `jsonEncodeI64Array` writes it.
 *
 * @param w The writer.
 * @param xs The elements, or `null`.
 */
export const jsonEncodeI64ArrayOrNull = (w: JsonWriter, xs: i64[] | null): void => {
  if (xs === null) {
    w.nullValue()
  } else {
    jsonEncodeI64Array(w, xs)
  }
}

/**
 * Writes `null`, or the array as `jsonEncodeU64Array` writes it.
 *
 * @param w The writer.
 * @param xs The elements, or `null`.
 */
export const jsonEncodeU64ArrayOrNull = (w: JsonWriter, xs: u64[] | null): void => {
  if (xs === null) {
    w.nullValue()
  } else {
    jsonEncodeU64Array(w, xs)
  }
}

/**
 * Writes `null`, or the array as `jsonEncodeF64Array` writes it.
 *
 * @param w The writer.
 * @param xs The elements, or `null`.
 */
export const jsonEncodeF64ArrayOrNull = (w: JsonWriter, xs: f64[] | null): void => {
  if (xs === null) {
    w.nullValue()
  } else {
    jsonEncodeF64Array(w, xs)
  }
}

/**
 * Writes `null`, or the array as `jsonEncodeBooleanArray` writes it.
 *
 * @param w The writer.
 * @param xs The elements, or `null`.
 */
export const jsonEncodeBooleanArrayOrNull = (w: JsonWriter, xs: boolean[] | null): void => {
  if (xs === null) {
    w.nullValue()
  } else {
    jsonEncodeBooleanArray(w, xs)
  }
}

/**
 * Writes `null`, or the array as `jsonEncodeStringArray` writes it.
 *
 * @param w The writer.
 * @param xs The elements, or `null`.
 */
export const jsonEncodeStringArrayOrNull = (w: JsonWriter, xs: string[] | null): void => {
  if (xs === null) {
    w.nullValue()
  } else {
    jsonEncodeStringArray(w, xs)
  }
}

/** The most refs `jsonResolveRef` follows from one value before it answers `JSON_DECODE_REF_DEPTH`. */
export const JSON_REF_MAX_HOPS: i32 = 32

const JSON_REF_PERCENT: i32 = 37
const JSON_REF_SLASH: i32 = 47
const JSON_REF_ZERO: i32 = 48
const JSON_REF_ONE: i32 = 49
const JSON_REF_TILDE: i32 = 126

/**
 * Follow the `$ref` of a decoded value to the table entry it names, and on
 * through that entry's own `$ref`, to the first value that has none. Nothing
 * is copied or inlined: the answer is the table's own object, so every ref to
 * one entry answers the same object. Only the table is read; a ref to
 * another document is refused, never fetched.
 *
 *     const pet = jsonResolveRef(schemas, "#/components/schemas", field,
 *       (s: Schema): string | null => s.ref)
 *
 * A ref is accepted only as `base`, a `/` and one entry name, a JSON Pointer
 * token, so `~1` reads as `/` and `~0` as `~`. The fragment is percent-decoded
 * first, as a URI fragment's pointer is: `%20` reads as a space and `%7E1` as
 * `~1`, so as `/`, while `%2F` is a `/` between tokens, one level too deep. A
 * `%` without two hex digits, and a NUL, raw or `%00`, are refused. The
 * decoded name is looked up byte for byte. A ref with no `%` allocates no
 * more than it did; one with a `%` costs one `u8[]` and one string, each no
 * longer than the ref.
 *
 * @param table The entries a ref may name, by their unescaped names: an
 *   OpenAPI document's `components.schemas`, decoded. It is not changed.
 * @param base The prefix every ref into `table` starts with, as written in
 *   the refs once percent-decoded, such as `"#/components/schemas"`, with
 *   no trailing `/`.
 * @param value The value whose ref is followed; a value whose ref is `null`
 *   is its own answer.
 * @param refOf Reads a value's ref: the field a class's `ref: true` option
 *   decodes `$ref` into, `null` when the object had no `$ref`.
 * @returns `Ok` of the first value along the chain whose ref is `null`, or
 *   `Err` of `JSON_DECODE_REF_EXTERNAL` for a ref that does not start with
 *   `#`, `JSON_DECODE_REF_POINTER` for one that is not `base` and one name
 *   once decoded, or holds a bad escape or a NUL,
 *   `JSON_DECODE_REF_MISSING` for a name the table lacks,
 *   `JSON_DECODE_REF_CYCLE` for a chain that names an entry twice, or
 *   `JSON_DECODE_REF_DEPTH` past `JSON_REF_MAX_HOPS` hops.
 */
export const jsonResolveRef = <T>(
  table: Map<string, T>,
  base: string,
  value: T,
  refOf: (value: T) => string | null
): Result<T, i32> => {
  const seen: string[] = []
  let at: T = value
  for (let hop: i32 = 0; hop < JSON_REF_MAX_HOPS; hop++) {
    const maybe: string | null = refOf(at)
    if (maybe === null) {
      return Ok(at)
    }
    // The ref must be `#`, then `base` and a `/`, then one escaped name. The
    // checks and the unescapes sit in this generic body, not in helpers, so a
    // module that never calls it emits none of their IR.
    if (!maybe.startsWith("#")) {
      return Err(JSON_DECODE_REF_EXTERNAL)
    }
    // Percent-decode before the `~` unescape, and only a ref that holds a
    // `%`: `#` is ASCII and not `%`, so it stays the first byte.
    let ref: string = maybe
    if (maybe.indexOf("%") >= 0) {
      const raw: i32 = toI32(maybe.length)
      const bytes = new Array<u8>(raw)
      let len: i32 = 0
      let i: i32 = 0
      while (i < raw && i >= 0) {
        const c: i32 = toI32(maybe.charCodeAt(i))
        let b: i32 = c
        if (c === JSON_REF_PERCENT) {
          if (i + 2 >= raw) {
            return Err(JSON_DECODE_REF_POINTER)
          }
          let v: i32 = 0
          for (let k: i32 = 1; k <= 2; k++) {
            const d: i32 = hexCodeValue(toI32(maybe.charCodeAt(i + k)))
            if (d < 0) {
              return Err(JSON_DECODE_REF_POINTER)
            }
            v = v * 16 + d
          }
          b = v
          i += 3
        } else {
          i += 1
        }
        if (len < toI32(bytes.length) && b >= 0 && b <= 255) {
          bytes[len] = toU8(b)
          len += 1
        }
      }
      ref = String.fromBytes(bytes, 0, len)
    }
    const n: i32 = toI32(ref.length)
    const prefix: string = `${base}/`
    if (!ref.startsWith(prefix)) {
      return Err(JSON_DECODE_REF_POINTER)
    }
    // A `~` must be followed by `0` (for `~`) or `1` (for `/`): `tilde`
    // holds that one is due, so each byte is read once, with no look-ahead.
    const pieces: string[] = []
    let start: i32 = toI32(prefix.length)
    let tilde: boolean = false
    for (let i: i32 = start; i < n; i++) {
      const c: i32 = i >= 0 ? toI32(ref.charCodeAt(i)) : -1
      if (tilde) {
        if (c !== JSON_REF_ZERO && c !== JSON_REF_ONE) {
          return Err(JSON_DECODE_REF_POINTER)
        }
        pieces.push(c === JSON_REF_ONE ? "/" : "~")
        tilde = false
        start = i + 1
      } else if (c === JSON_REF_TILDE) {
        // `start` is never past `i`: the test is for the prover.
        if (start >= 0 && start <= ref.length && start <= i) {
          pieces.push(ref.substring(start, i))
        }
        tilde = true
      } else if (c === JSON_REF_SLASH || c === 0) {
        return Err(JSON_DECODE_REF_POINTER)
      }
    }
    if (tilde) {
      return Err(JSON_DECODE_REF_POINTER)
    }
    if (start >= 0 && start <= ref.length) {
      pieces.push(ref.substring(start, n))
    }
    const name: string = pieces.join("")
    for (const x of seen) {
      if (x === name) {
        return Err(JSON_DECODE_REF_CYCLE)
      }
    }
    seen.push(name)
    const next = table.get(name)
    if (next === undefined) {
      return Err(JSON_DECODE_REF_MISSING)
    }
    at = next
  }
  return refOf(at) === null ? Ok(at) : Err(JSON_DECODE_REF_DEPTH)
}
