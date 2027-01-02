# Security record: YAML into a JsonDocument

The record of the time `nish/yaml` (`std/yaml.ts`) takes to parse a text, and
of `nish/yaml-json` (`std/yaml-json.ts`): `YamlJsonLoader.load`
turns one document of a parsed `YamlStream` into a `JsonDocument`, expanding
aliases and applying merge keys. A program loads a config or an OpenAPI
document a peer wrote, so the load is attacker-facing: a few kilobytes of
anchors and aliases can name an exponential tree. It says what the load
refuses and with which code, what bounds its work, and the test that pins
each property. Of the parser it reads from, `std/yaml.ts`, what is in scope is
the work that could grow faster than the text: the merge-value check (YJ-5),
and the lookups of map keys, anchors and tag handles with the text that
aliases and tag prefixes spell out (YJ-9 to YJ-12). YJ-7 and YJ-8 record two
of the parser's guards as well, because #2453 asked where each is pinned; they
put no more of the parser in scope, and neither does the property that its
vector scans load nothing past the text.

**Anchors.** Every `std/yaml-json.ts` line below is at `9efc0ea`, on the branch
of #1072, and every `std/yaml.ts` line at `69ac0c90`, before the vector scans
of #1946, which are named by function; the findings name the commit that fixed
each. Round 1 of #1072's review, at
`cee74d4`, found YJ-1 to YJ-3; round 2, at `099862e`, found YJ-4 and YJ-5.
YJ-5's fix was made on `187336a6`, and YJ-6 to YJ-8 were recorded for #2453.

**Result.** The work the loader does is linear in the stream's nodes plus
the values it is allowed to build. Expansion is counted before anything is
built, every map and sequence a merge walks is charged to a budget, and every
refusal has a code and the range of the node that caused it. The parse
before it is linear in the same input for every shape below: `parseYaml`'s
merge check reads a shared merge sequence once, however many merge keys name
it (YJ-5), keys, anchors and tag handles are looked up in seeded hash tables
(YJ-9, YJ-11, YJ-12), and all the text decoded to spell aliases in keys, and
tag prefixes, is charged to a budget in proportion to the input (YJ-10, YJ-12). Nine findings,
all fixed, and three guards kept on purpose, each decided with its reason
(YJ-6 to YJ-8).

## Scope

| File | Functions |
| --- | --- |
| `std/yaml-json.ts` | `YamlJsonLoader`: `load`, `count`, `pushNode`, `pushParts`, `sizeOf`, `partSize`, `plus`, `build`, `tooMuchText`, `buildScalar`, `buildSeq`, `buildMap`, `buildOwnMap`, `storeScalar`, `storeKey`, `storeJsonNumber`, `quickCount`, `quickPart`, `firstNode`, `mergeShaped`, `keyRange`, `mergeInto`, `mergeMap`, `newMergeStamp`, `markMerged`, `addEntry`, `findEntry`, `isMergeKey`, and the option paths `isResolvedKey`, `resolvedKey` and `resolvedText`; `yamlJsonErrorName` |
| `std/yaml.ts` | `YamlParser`: `checkMerge`, `aliasedSeqMerges`, `mergesMap` (the merge-value check); `trackKey`, `releaseKeySet`, `defineAnchor`, `scanAlias`, `resolveTag`, `readDirective`, `refuseExpansion` and `YamlFlowWriter` (the cost of their lookups and of the text they spell out) |
| `std/atoms/hex.ts` | `hexValue`, `hexCodeValue`: the hex digits of an escape and a hex integer, shared with the other parsers; not for secrets, because the table is indexed by the byte: code that decodes a key, a token or a signature keeps its own arithmetic |
| `std/atoms/ascii.ts` | `isDigitCode`: the digits of a number, shared with the other parsers |

Out of scope: the rest of `std/yaml.ts` (the parser's grammar) and
`std/json-value.ts` (the document, covered by [json.md](json.md)).

## Threat model

The YAML text is the attacker's. The program chose the `JsonDocument`'s
limits (`maxValues`, `JsonLimits.maxTotalBytes`) and the stream's parse
options. A parse must end in time linear in the text. A load must end in time
linear in the stream and the limits, never
build past `maxValues` values or `maxTotalBytes` of text, and never recurse
deeper than the loader's `maxDepth` (`std/yaml-json.ts:225`, set to
`JSON_WRITER_MAX_DEPTH`, 64).

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| YJ-1 | Medium | `std/yaml-json.ts:1081` (`mergeInto`), `:1125` (`mergeMap`) | A merge chain where each map merges the one before twice (`a_k: &a_k {<<: [*a_{k-1}, *a_{k-1}]}`, 61 maps) made the load visit 2^60 maps: `YAML_JSON_MERGE_HOPS` bounded the depth of a merge, not its width, and the count passed because each map holds no values of its own. | **Fixed** in `c0145a7`. A map is merged into a given map at most once (`markMerged`, `:1185`, against a stamp per map being built: `newMergeStamp` in `buildMap`, `:970`), and the pairs every merge visits are charged to a budget of `maxValues` plus the stream's node count; past it the load is `YAML_JSON_ERR_EXPANSION` at the merge key. Before: the doubling chain does not finish. After: it loads in under a second. |
| YJ-2 | Low | `std/yaml-json.ts:590` (`sizeOf`) | A map's size subtracted its merge keys from each part's size after adding it, so a part that had saturated at `maxValues + 1` could be taken back under the cap, and the count could pass a document that expands past `maxValues`. The document's own `maxValues` check still refused the build, after the work. | **Fixed** in `c0145a7`: a saturated part keeps the map saturated. |
| YJ-3 | Low | `std/yaml-json.ts:1105`, `:1113` (`mergeInto`) | A merge key whose value is not a mapping (`<<: 5`, `<<: [1, 2]`, `<<: *scalar`) was skipped by the loader. `parseYaml` already refuses each of these (`YAML_ERR_BAD_MERGE`), so a parsed stream never reached the skip; a stream the parser did not check could. | **Fixed** in `c0145a7`: the loader refuses them too, as `YAML_JSON_ERR_MERGE` at the value. The test reaches the loader's own check, not only the parser's: it parses each shape with `merge` off, so the parser's check is skipped, then turns `stream.merge` on before the load. |
| YJ-4 | Medium | `std/yaml-json.ts:1081` (`mergeInto`) | Merging was not linear when a merge value is a shared sequence. `mergeInto` walked a sequence's items once per merge key that names it, and an item already merged into the map was skipped uncharged, so `x: &x {}`, `s: &s [*x, *x, …]` with 100,000 items (about 500 KB) and then about 35,000 maps `{<<: *s}` (about 300 KB) made the loader take about 3.5 × 10^9 steps from about 1 MB of text, all inside the budget YJ-1 added. | **Fixed** in `9efc0ea`: the walk of a merge sequence charges its item count to the same budget before it starts, past which the load is `YAML_JSON_ERR_EXPANSION` at the merge key. Before: the scaled-down test (200 items, 200 maps, `maxValues` 1,000) loaded, and its check read `expected -43, got 8388608`. After: it is refused at `<<: *s`. |
| YJ-5 | Medium | `std/yaml.ts:3896` (`checkMerge`, called by `makePair`, `:3877`) | The parser's merge check has YJ-4's shape and runs first. For every merge pair whose value is a sequence, or an alias to one, `checkMerge` walks the sequence's items to see that each merges a map, so the input of YJ-4 costs about 3.5 × 10^9 steps in `parseYaml` before the loader is called, and the loader's budget never sees it. A program that parses with `merge` off skips the check, and with it merging. | **Fixed** in the change on `187336a6`: the first merge that names a sequence through an alias reads its items, up to the first that merges no map, and the parser keeps the verdict per sequence node (`aliasedSeqMerges`, `std/yaml.ts:3936`, against `mergeVerdicts`, `:1990`); every later alias merge of it is answered from the verdict, still reported at its alias when bad. A sequence written out at the merge key is read where it stands, linear in the text. The items read are counted in `YamlStream.mergeItemsChecked` (`:452`). Before: `x: &x {}`, `s: &s [*x × N]` and N maps `{<<: *s}` read N² items, 160,000 at N = 400, and parsed in 13, 85 and 233 ms at N = 2,000, 4,000 and 8,000 (34, 68 and 136 KB). After: N items, and 1, 2 and 5 ms. |
| YJ-6 | None (a property, recorded) | `std/yaml-json.ts:408` (`count`), `:590` (`sizeOf`), `:644` (`plus`) | The count of the values a node expands to saturates at `over`, `cap + 1`, rather than growing: a part past `cap`, a sum past `cap` (summed in an `i64`, so it cannot wrap first), and a node outside the counted table all answer `over`. | **Decided: kept.** A saturated count is the answer "too many", not a made-up size: `load` (`:360`) refuses a root whose count is past `cap` before it builds anything, with `JSON_VALUE_ERR_VALUES` at the root (or `YAML_JSON_ERR_EXPANSION` at the alias, when one alias's expansion was the one too big), and a part that saturated keeps its map saturated whatever merge keys come off it (YJ-2). `cap` is the document's `maxValues` clamped to `JSON_VALUE_MAX_VALUES`, 2^22, so `over` fits an `i32`. Pinned by "merge bomb: a saturated count stays saturated" and "merge bomb: refused by the count, at the root" in `tests/link/std_yaml_json`; the out-of-table answer is reached by no input and is untested. |
| YJ-7 | None (a property, recorded) | `std/yaml.ts:2697`–`:2706` (the end of a `BAD_ESCAPE` report) | An escape that is not a valid one is reported over the backslash and the character after it, whose UTF-8 width `leadCharWidth` (`:1929`) reads from its lead byte; the step over its bytes stops at the text's end. | **Decided: kept.** The cap binds only when the text ends inside a character, which a string holding valid UTF-8 never does, so the reported end is the character's end for any well-formed text and the text's end otherwise, never past it. The one-byte report is pinned by `ranges of "\q"\n` (`BAD_ESCAPE@1..3`) in `tests/link/std_yaml`, and the hex paths by `ranges of "\x4"\n` and `ranges of "\U00110000"\n`; a multi-byte character after the backslash, and the cap itself, are reached by no test and are untested. |
| YJ-8 | None (a property, recorded) | `std/yaml.ts:3091` (the block scalar header) | An explicit indentation indicator's value is read as `c & 15`. | **Decided: kept.** The mask runs only under `c >= YAML_ONE && c <= YAML_NINE`, the bytes `1` to `9` (0x31 to 0x39), whose low four bits are the digit, so it answers 1 to 9 and never a made-up width. Pinned by `block \|2\n   a\n` and `block \|1\n  a\n` in `tests/link/std_yaml`, which read a different scalar for each width, and by `ranges of a: \|12\n  b\n` (`BAD_BLOCK_HEADER@5..6`), a second indicator refused. |
| YJ-9 | Medium | `std/yaml.ts:4045` (`trackKey`) | Past 16 pairs a map's repeated-key check looked keys up in a table hashed by unseeded 32-bit FNV-1a, so keys written to share one hash made each lookup walk all the keys before it. | **Fixed** in `bb4f385b`: the keys go into the built-in `Set<string>`, whose hash has a secret drawn when the process starts. Before: eight times the text (8,192 colliding keys against 1,024) took 6.5 times its share of the time. After: its share. Pinned by "colliding keys: linear" in `tests/link/std_yaml_hostile`. |
| YJ-10 | Medium | `std/yaml.ts:4045` (`trackKey`), `:5039` (`YamlFlowWriter`) | The text of a collection or alias key was spelled out in full to compare it, aliases expanded, and up to 16 pairs were spelled again for each comparison. One long scalar and many keys that alias it cost the product of the two. | **Fixed** in `bb4f385b`, `89de7e41` and `69ac0c90`: the parse spells a collection or alias key once, the key of a `k: v` entry of a flow sequence too, and what it takes is charged to `expansionLeft` (`:2019`): for a scalar every byte its decoding reads (`bodySize`, `:5202`), so the blank lines after a block scalar, which lie past its source range, count too. The budget is 4 MiB plus 16 bytes per byte of text over the whole stream; past it the parse reports `EXPANSION_LIMIT` at the key, once per document, and does not spell the key for a later one either. Before: 4.9 times its share with the alias inside a collection key, and 8.1 with the alias as the key. After: its share. Pinned by "an alias in collection keys: linear", "an alias as the key: linear", "scalar keys after an alias: linear", "alias keys past the limit: linear" and "limited in single pairs: true" in `tests/link/std_yaml_hostile`; the last three also fail at `bb4f385b`, where the second of them took 4.7 times its share. The six checks named "blank lines after …: linear" there (a literal, folded, stripped, kept and empty block as the key, and a literal one inside a collection key) fail at `c35ed334`, which charged a block scalar by its range: each took about 8 times its share. No other scalar style is decoded past its range. |
| YJ-11 | Medium | `std/yaml.ts:2597` (`defineAnchor`), `:2834` (`scanAlias`) | An alias searched the document's anchors from the latest back, so many aliases to the first of many anchors cost the product of the two. | **Fixed** in `bb4f385b`: the anchors are a `Map<string, i32>` holding the latest node of each name. Before: 7.2 times its share. After: its share. Pinned by "many anchors: linear" in `tests/link/std_yaml_hostile`. |
| YJ-12 | Medium | `std/yaml.ts:2408` (`resolveTag`), `:3204` (`readDirective`) | A tag searched the document's `%TAG` handles one by one, and copied its handle's prefix in full however long, so many handles, or one long prefix, times many tags cost the product. | **Fixed** in `bb4f385b`: the handles are a `Map<string, string>`, and each prefix a tag spells out is charged to the budget of YJ-10; past it the parse reports `EXPANSION_LIMIT` at the tag. Before: 7.8 times its share for the handles and 10.5 for the prefix. After: its share. Pinned by "many tag handles: linear" and "a long tag prefix: linear" in `tests/link/std_yaml_hostile`. |

**Untested guards.** The load fails with the code `JsonDocument.append`
answers when a slot cannot be added (`std/yaml-json.ts:919` in `buildSeq`,
`:1006` in `buildMap`, `:1053` in `buildOwnMap`). These returns are read from
the code only, since no input reaches them. `append` refuses only past
2^31 − 1 slots, and a document cannot use that many: a container's slots,
the ones its moves leave behind included, come to at most four per member
plus four, so the 2^22 values a document holds use at most 2^25 slots. `append`'s
own refusals are tested in [json.md](json.md) ("The builders' limits").
`YamlLineIndex`'s `Err` for a line start past its offset
(`std/yaml-lines.ts:228`, reached from `byteColumn` and, under Node, from the
UTF-16 columns) is untested too: the search answers the last line start at or
before the offset, so no input reaches it, and the test is what lets
`offset - start` be proved in range. So are the two `Err`s of a column no `i32`
holds. The one `byteColumn` answers, and under Node `utf16Column` (`:232`),
needs a line of 2^31 − 1 bytes, or units under Node. The one the UTF-16 columns
answer natively (`:253`) needs a line of at least 2^30 bytes, and that few only
when the bytes are not valid UTF-8: a byte from `0xF0` up counts two units.

## Properties verified

Each property below is pinned by a test that fails if it stops holding; the
tests are the checks of `tests/link/std_yaml_json`, run by the check
"link/std_yaml_json: exits with 0 and stdout matches expected.out". Each
check is named by its exact string.

- **An alias bomb is refused before anything is built**: the count
  (`std/yaml-json.ts:408`) runs over the nodes once, saturating at
  `maxValues + 1`, and a document that expands past `maxValues` is
  `YAML_JSON_ERR_EXPANSION` at its largest alias with nothing appended: "bomb:
  a billion laughs is refused", "bomb: at the first alias whose copy is past
  the limit", "bomb: nothing was built", "bomb: one past maxValues is
  refused", "bomb: no alias, too many values"; within the limit, "bomb: an
  expansion within maxValues loads".
- **The text an alias copies is bounded while it is built** (`:685`,
  `tooMuchText`): past `JsonLimits.maxTotalBytes` the load is refused: "text
  bomb: copies of a long string past maxTotalBytes are refused", "text bomb:
  at the copy that does not fit", "text bomb: nothing is kept", "text bomb: no
  alias, too much text".
- **The loader's merging is linear** (YJ-1, YJ-4): "merge bomb: a doubling
  merge chain loads", "merge bomb: in linear time, well under a second",
  "merge bomb: merge visits past the budget are refused", "merge bomb: at the
  merge key it ran out on", "merge bomb: the walks of a shared merge sequence
  are charged", "merge bomb: at the merge key that names the sequence", and
  within the default budget "merge bomb: a shared merge sequence loads within
  the default budget".
- **The parser's merge check is linear** (YJ-5): checks of
  `tests/link/std_yaml`, run by the check "link/std_yaml: exits with 0 and
  stdout matches expected.out": "a merge sequence 400 merges share is read
  once" (400 items read, not 160,000), "a bad shared merge sequence is
  reported at each alias", "and is read once, to its bad item", and "a merge
  sequence written out is read where it stands".
- **The parser's lookups are linear** (YJ-9 to YJ-12): checks of
  `tests/link/std_yaml_hostile`, run by the check "link/std_yaml_hostile: exits
  with 0 and stdout matches expected.out". Each shape is parsed eight times at
  one size and once at eight times that size, in turn for five rounds, and the
  fastest of the second may take at most three times as long as the fastest of
  the first; `expected.out` also holds how many diagnostics each gives. The
  before figures are the ratios this test measured with `std/yaml.ts` as it was.
  The eight shapes the findings first named failed there, and the six of blank
  lines after a block scalar fail at `c35ed334` (YJ-10). Two more passed at
  both and guard the tables the fix reuses: "small documents after a large one:
  linear" and "small maps after a large one: linear" fail when a table is
  cleared, at the cost of its capacity, instead of replaced once it has grown.
- **What aliases in keys and tag prefixes expand to is bounded** (YJ-10,
  YJ-12) while the text is parsed, with or without `uniqueKeys`: "limited with
  uniqueKeys off: true", "a limit in each of two documents: 2", and below the
  limit "a hundred aliases in keys: 0", in the same test. The budget's size is
  pinned to the byte by "as much as the limit: 0" and "one byte more than the
  limit: 1": one of them fails if the 4 MiB or the 16 changes. The bound is the parse's: `keyText`
  and `pathNode` spell the key they are asked about, one refused at the limit
  included, so a program that reads keys from a stream with an
  `EXPANSION_LIMIT` diagnostic has no such bound. `YamlJsonLoader.load` refuses
  such a document.
- **The parser's hash is seeded per process, not per parse**: a program that
  links `nish/yaml` draws the built-in `Map`'s secret at startup, whose
  strength and failure are [runtime.md](runtime.md)'s.
- **A map merging itself is refused by the parser**: "merge bomb: a map
  merging itself is refused by the parser" (`YAML_JSON_ERR_YAML`) and "merge
  bomb: at the alias to the unfinished map" (`*a`, since the anchor binds only
  when its map is finished). The loader's own self-guard, `markMerged(at)` in
  `buildMap` (`:970`), is therefore not reached by any test; it stays as the
  guard for a stream the parser did not build.
- **A saturated count stays saturated** (YJ-2): "merge bomb: a saturated
  count stays saturated", "merge bomb: refused by the count, at the root".
- **A merge value that is not a mapping is refused at its range** (YJ-3), five
  shapes, by the parser ("merge shape ${i}: a merge value that is not a
  mapping is refused", "merge shape ${i}: at the value") and by the loader
  itself ("merge shape ${i}: the loader refuses it too", "merge shape ${i}:
  the loader refuses it at the value").
- **A map's own keys are unique by the parser's check**: a map with no merge
  key, whose keys are spelled as their source text, in a stream parsed with
  `uniqueKeys` (`YamlStream.uniqueKeys`), is built from its pairs in order by
  `buildOwnMap` (`std/yaml-json.ts:1029`),
  which does not look for a repeated key itself. It relies on `parseYaml`'s
  check, which matches keys by the same `keyText` the loader stores, so a
  repeat is a parse error and the document never loads. The loader trusts the
  flag: `YamlStream.uniqueKeys` is `@internal`, false on a new stream, and set
  only by the parser, to its `YamlOptions.uniqueKeys` (`std/yaml.ts:306`), then
  back to false when a key goes past the expansion limit and is not compared
  (YJ-10; "keys known to be unique past the limit: false" in
  `tests/link/std_yaml_hostile`); a
  program that sets it on a stream the parser did not check gets a document
  that may repeat a key. The guard that sends a map to the general path is
  `mergeShaped` (`std/yaml-json.ts:1286`): any key shaped as a merge key (a
  plain `<<`, untagged or `!!merge`), a pair with no key, or under
  `resolvedKeys` a null, boolean or number key (`isResolvedKey`), turns `buildMap`
  (`:946`) away from `buildOwnMap`. A stream parsed without the check takes `buildMap`'s
  general path, which refuses a repeat with `JSON_VALUE_ERR_DUPLICATE`. Checks
  of `tests/link/std_yaml_json_own_keys`, run by the check
  "link/std_yaml_json_own_keys: exits with 0 and stdout matches expected.out",
  for a plain `1` and a quoted `"1"`, a plain `a` and a quoted `'a'`, a
  flow-collection key and its flow text, a null `~` and a quoted `""`, an
  alias key and its anchor's text, a `!!str ~` and a quoted `"~"`, an escaped
  tab and a tab, and a block scalar key and its text (the last four pairs added
  with the own-key path, each a way two spellings decode to one key):
  "${name}: refused by the parser",
  "${name}: refused by the loader" (the stream parsed with `uniqueKeys` off),
  "${name}: at the second key"; and for the keys it stores and the ranges it
  gives them, "quoted and flow keys, in order", "a quoted key's range has its
  quotes", "a flow key's range is its source". A key shaped as a merge key
  turns the map to the general path whatever `stream.merge` says at the load,
  since the parser checked repeats with the flag as it was then: "merge off
  after the parse: repeated << refused". The shape check reads a key's bytes
  only after its length, so an empty key at the end of the text is not read
  past: "an empty last key loads".
- **A number is stored from its source only when the source is already its
  JSON text**: `storeJsonNumber` (`std/yaml-json.ts:772`) copies a plain int
  or float scalar's span straight into the document only when the span, and
  nothing past it, reads as RFC 8259's number grammar less `-0`; anything else
  (a sign, `0x`, `0o`, a leading `0` or `+`, `1.`, `.5`) answers `-1` with
  nothing stored, and `buildScalar` takes `yamlJsonNumber`'s path as before.
  A sign alone reads no byte past the span. Pinned by "numbers: exact JSON
  text" (fifteen spellings on both paths), by "numbers: a lone sign is read in
  its span" (an int whose span is cut to its `-` loads as `0`, as
  `yamlJsonNumber` writes it, not as the number `-`), and by
  `tests/link/std_yaml_json_golden`, whose output was produced by the loader
  before this path and is compared byte for byte: "link/std_yaml_json_golden:
  exits with 0 and stdout matches expected.out".
- **A scalar the parser marks verbatim is copied with no search for a line
  break, and never past its text or its buffer**: the parser sets
  `YAML_VERBATIM` in a flow scalar's `extras` (`std/yaml.ts:297`) only when
  its span is one line and, quoted, holds no escape or doubled quote, and
  `storeScalar` (`std/yaml-json.ts:742`) then copies the span with
  `JsonDocument.copySpan` rather than `storeSpan`, which refuses a break. Both
  copies test the whole span against the text and the grown buffer once, then
  store each byte at an index the prover discharges (`std/json-value.ts`,
  [JSON-18](json.md#the-dynamic-tree)); the store index runs from `byteTop` to
  `byteTop + (to - from)` in step with the read, so the one test bounds every
  store, and `tests/link/std_json_proven_stores`, built with `--deny-panics`,
  pins every store as proven. A mark on a stream edited after the parse is
  trusted for its break and nothing else: a span marked verbatim that runs
  past the text is refused whole and the scalar is read by `stream.text`.
  Pinned by "strings: a verbatim span past the text is refused" and by
  `tests/link/std_yaml_json_golden`, compared byte for byte with the output of
  the loader before the mark.
- **A vector scan loads no byte past the text**: `skipSpaces`, `breakAt`,
  `plainStop`, `quoteStop` and `flowStop` load 16 bytes only while the loop's
  own condition says that 16 are left, which is what the prover discharges each
  `loadU8x16` with, and read the rest one at a time. An unproved load would be
  a new `index` panic site, and `std/yaml.ts` may hold none
  (`tests/std-panics.json`, counted by `node tests/run.js std-panics`).
- **A vector scan stops where a byte at a time would**:
  `tests/link/std_yaml_scans` parses each of its documents with a filler of 1
  to 40 bytes before the byte a scan looks for, with and without 40 bytes after
  it, so that byte falls in every lane and on both sides of the last whole
  load. Its output was produced by the parser before the scans: "link/std_yaml_scans:
  exits with 0 and stdout matches expected.out".
- **With `merge` off, `<<` is an ordinary key**: "merge off: loads", "merge
  off: `<<` is an ordinary key".
- **Depth is bounded** (`:665`; a chain of merges past `YAML_JSON_MERGE_HOPS`
  is the same code, `:1086`): "depth: 65 deep is refused", "depth:
  at the one too deep", "depth: 64 deep loads".
- **`.inf`, `-.inf` and `.nan` are refused by default** with `YAML_JSON_ERR_NOT_FINITE`
  at the scalar (`:725`; "not finite: ${cases[i]} is refused", "not finite:
  ${cases[i]} at its node"; and "not finite: a quoted or tagged one is a
  string"), and an over-long hex or octal integer with
  `YAML_JSON_ERR_NUMBER` ("numbers: a hex integer past 256 digits", "numbers:
  at it").
- **`nonFinite` admits only the three spellings**: the loader stores `.inf`,
  `-.inf` or `.nan` whatever case the source used, never the source text, and
  JSON output is still JSON, since `JsonDocument.write` spells each `null`.
  Pinned by `tests/link/std_yaml_json_options`.
- **A resolved key is no longer than a value may be.** Under `resolvedKeys` an
  integer key is written out in decimal. A hex or octal one past
  `YAML_JSON_MAX_RADIX_DIGITS` is `YAML_JSON_ERR_NUMBER` at the key, so what
  converts is at most 309 decimal digits. A key of `YAML_JSON_LONG_KEY`
  source bytes or more is spelled once a load, however many alias copies and
  merges store it ("cost: a copied map's long key, in under a second", "cost:
  a merged map's long hex keys, in under a second"); what a copy stores counts
  against `JsonLimits.maxTotalBytes`, and a merged pair against the merge
  budget. Two keys that resolve to one text (`0x10` and `16`), which the
  parser's check does not see, are `JSON_VALUE_ERR_DUPLICATE` at the second.
  Pinned by `tests/link/std_yaml_json_options`.

## Bench opt-outs

`bench/std-json-equal` builds without `--allow-panics`: its `.args` file is
gone, and the `std/json-*` modules it links keep no panic site the prover
cannot discharge. `bench/std-yaml-parse`, `bench/std-yaml-json` and
`bench/std-yaml-json-load` keep `--allow-panics`, and the reason is the bench
programs' own tallies, not `std/yaml*.ts` or `std/json-*.ts`: building each one
without the flag is refused at `sum += 1` (`bench/std-yaml-parse.ts:19`),
`sum += toI64(out.length)` and `sum += toI64(index.line(at)) + …`
(`bench/std-yaml-json.ts:66`, `:71`), and `sum += toI64(keys)` and
`sum += toI64(doc.length(…))` (`bench/std-yaml-json-load.ts:61`, `:63`) as an
`i64` `+=` the prover cannot bound, plus `pending[pending.length - 1]`
(`bench/std-yaml-parse.ts:14`). A refused build says so for the bench file's
line; none of the refused sites is in a `std/` module. The flag is a bench
opt-out for those tallies and says nothing about the library. What fails if
`std-json-equal` stops building without the flag: CI's `node bench/run.mjs
--instructions --check` builds each bench with its `.args` (`sourceArgs` in
`bench/run.mjs`), so a refused `std-json-equal` fails its row. Run here with
`build/nish bench/std-json-equal.ts --link <out>` and no flag, it linked (58312
bytes). That no refused site of the other three is in `std/` is read from the
refusals' file and line, which this record lists; no check pins it.
