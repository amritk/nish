# Security record: `nish schema`

The record of `nish schema`: the subcommand that reads a JSON Schema and
writes a Nish module of typed JSON classes. It covers the text that reaches
the module and the terminal from the schema, its file name and the command
line, at base commit `4797f00c`. It names functions rather than lines, so it
holds at any commit that has them. Whether the classes accept exactly what the
schema does is `docs/wp62-json-schema-classes.md`'s subject, not this
record's.

**Result.** The module is plain text whatever the schema holds: a control or
bidirectional formatting character is written as its `\uXXXX` escape, which a
comment shows and a string literal reads back as the same character. The
text a message takes from a schema is plain text on one line. One finding was fixed
(SCHEMA-1, Low) and one is open (SCHEMA-2, Low).

## Scope

| File | Functions |
| --- | --- |
| `src/tools/schema/emit.ts` | `emitSchema`, `addComments`, `addJsdoc`, `commentLines`, `lineBreakWidth`, `docLine`, `docLines`, `schemaDocText`, `controlAt`, `plainText`, `identifierOf`, `pascalOf`, `isRenameIdentifier`, and `SchemaGen`'s `refuse` and its warnings |
| `src/tools/schema/cli.ts` | `schemaCommand`, `schemaArgs`, `schemaUsage`, `flagsLine`, `quotedWord` |

Read but not owned: `addJsonQuoted` in `src/support/strings.ts`, which writes
each string literal, and `src/tools/schema/constraints.ts`, whose text reaches
the module only through `emitSchema`.

## Threat model

The attacker may control the schema (every keyword, key and value in it) and
its file name. The person running the command chooses the command line, and
compiles the module it writes.

Out of scope: what a program does with a value its own schema gives it, and
the compiler's reading of the module, which is any other source file's.

## What is defended

### Text stays in its comment or its literal

A comment is split at every line terminator TypeScript ends one at
(`commentLines`), and `*/` and a leading `@` are escaped in a JSDoc body
(`docLine`). A string is written by `addJsonQuoted`. Every class and field
name is an ASCII identifier, made by `identifierOf` or `pascalOf` or checked by
`isRenameIdentifier`.

Tests:

- `schema: a line break in $id, $comment or a flag value cannot end the comment it is written into`
- `schema: every tests/schema file writes its golden module, and every refused one its pointer`
  (`doc-text`, `line-separator`, `naming`)

### The module and the messages are plain text

`plainText` escapes C0, DEL, C1, U+061C, U+200E, U+200F, U+2028 to U+202E and
U+2066 to U+2069. `emitSchema` passes the whole module through it, so no path
into the module needs a call of its own. A line break, a tab (the module's own,
or one in a schema's text), U+2028 and U+2029 are kept there. `refuse` passes
each refusal through it, and so does the one warning that quotes the schema;
there all of those are escaped too. The path that `schemaCommand` prints before
a message does not pass through it (SCHEMA-2).

Tests:

- `schema: every tests/schema file writes its golden module, and every refused one its pointer`
  (`control-characters`)
- `schema: a control character in the file name or a flag value is written as its escape in the module's header`
- `schema: a control character, line break or tab in a refused pointer is printed as its escape`

## Findings

| Id | Severity | File | Finding | State |
| --- | --- | --- | --- | --- |
| SCHEMA-1 | Low | `src/tools/schema/emit.ts` (`emitSchema`, `refuse`) | Control and bidirectional formatting characters in a schema's text, its file name or a flag value were copied as they are into the module's comments and string literals, and from the schema into a refusal or a warning. | **Fixed.** `plainText` writes each as its `\uXXXX` escape. Before, each of the three checks above fails; after, each passes. |
| SCHEMA-2 | Low | `src/tools/schema/cli.ts` (`schemaCommand`, `schemaUsage`) | A message names the schema's path, the `-o` path or a refused argument as the command line gave it, control characters included. | **Open.** The module is not affected. Untested. |

## Accepted limits

Not counted in the index row.

- **An escape in a comment looks like the same six characters typed there.** A
  comment is for reading, and `nish schema` reads none back. The `Flags:` line
  is written to be pasted into a command line, but a flag value with an escaped
  character in it does not paste back as the same value.
- **A byte that is not valid UTF-8 is kept** when the schema's file name or a
  flag value holds one. The schema itself cannot: it is refused as not JSON.
- **U+2028 and U+2029 stay as they are in a string literal**, where TypeScript
  allows them. A comment is split at them, and a message escapes them.
  The `line-separator` golden pins the literal and the comment;
  `control-characters.warn` and the refused-pointer check pin the message.
- **Other characters that do not show, such as U+200B, are kept**, in comments
  and literals alike: they neither reorder text nor reach the terminal as a
  command.
