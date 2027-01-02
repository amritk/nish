# Security record: `nish c-import`

The record of `nish c-import` (issue #1793, stage S2): the subcommand that
runs clang on a C or C++ header, reads clang's JSON AST and macro answers, applies an
overrides file, and writes a Nish module of `declare` functions, `declare`
classes, out classes and `export const`s. It says what the command trusts,
what an attacker who wrote the header, the overrides file or a path on the
command line can do with it, and the test that pins each property. It is
written with the code, at base commit `4199a3a6`, rather than after an audit.
It names functions rather than lines, so it holds at any commit that has them.

**Result.** clang is started from an argument vector, never through a shell,
and only to preprocess (`-E -dD`), to check and dump the AST
(`-fsyntax-only`), to check the C++ shim's text (`-fsyntax-only`),
or to compile the companion C file's text to LLVM IR it discards, so nothing in the header is compiled to an object or run,
and neither is the module: the command writes it, and the companion C file
or C++ shim when the module needs one, and exits. What the command keeps of clang's
output is capped (16 MiB, or 64 MiB for a C++ header, unless
`--max-ast-bytes` says otherwise, at most 1 GiB), the header's whole AST dump at 16 times that, each macro probe's at 16
times that or 256 MiB (1 GiB for a C++ header), whichever is more, and each declaration's JSON at 64
levels deep and 4,194,304 values; past any of them the import is refused with
exit 1 and nothing is written. Every path the
command is given is refused when it holds a double or single quote, a
backslash, `/*`, `*/` or a byte that is not printable ASCII, since the probe
names the header in an `#include "..."` line and the module names every path
in a `//` comment. What the header puts into
the module goes through one check as it is written (`emittable`): a name must be
an ASCII identifier (`[A-Za-z_][A-Za-z0-9_]*`), a number a decimal integer
clang computed, a string macro one literal of printable ASCII with no quote or
backslash inside it, and a comment line printable ASCII. A declaration that
fails the check is listed as not bound, and if a string reaches the writer
unchecked anyway the import is refused and nothing is written. An overrides
file states no fact about memory: one that tries to, names nothing in the
header, or changes nothing is refused. It can still leave a function out or
type a macro wrongly (CI-A4). A module written for one data model is refused by a
build for the other (NL3062).
One whose plain `char` has the other sign is refused too (NL3073).

Eight findings were fixed while the code was written or reviewed (CI-5, CI-6 and CI-7,
Medium; CI-1, CI-2, CI-3, CI-8 and CI-9, Low); three are open (CI-4, accepted,
CI-10 and CI-11, all Low). Ten more
properties of the threat model, each Low, are recorded as accepted under
[Accepted limits](#accepted-limits) (CI-A1 to CI-A4 and CI-A9 to CI-A14) and are not
counted as findings; three of a C callback (CI-A5 to CI-A7) are under
[A Nish function C calls back](#a-nish-function-c-calls-back), and one of a C
host (CI-A8) is under
[A C host links a Nish library](#a-c-host-links-a-nish-library).

A bound library may call back into the program (WP66 S6): in a native build
a callback runs only on a thread that is inside a call registering that
function (CI-A5 says why "that function", not "that call"), and a panic in
it exits rather than unwinding through C, each pinned by a `tests/link` case.

The other direction, a C host that links a Nish library (WP99 S14), is under
[A C host links a Nish library](#a-c-host-links-a-nish-library), with one
accepted limit (CI-A8) and one property no test reaches.

## Scope

| File | Functions |
| --- | --- |
| `src/tools/c-import/c-import.ts` | `cImport`, `classNameWhy`, `parseArgs`, `takeFlag`, `takesValue`, `lacksValue`, `byteLimit`, `byteCount`, `isStdName`, `unsafePath`, `anyUnsafe`, `fileBytes`, `importCompiler`, `runClang`, `readCapped`, `scratchBeside`, and the `Importer` methods `clang`, `clangArgs`, `addSource`, `textCap`, `takeSource`, `covers`, `losesHeader`, `bindFile`, `boundFile`, `bindIncluded`, `openDump`, `parseItem`, `endDump`, `unreadable`, `tooMuch`, `dumpAst`, `trackLoc`, `trackRange`, `trackRest`, `docOf`, `readHeader`, `readDecl`, `readTypedef`, `readRecord`, `readEnum`, `readFunction`, `attrWhy`, `typeWhy`, `resolve`, `enumType`, `readMacros`, `readDefine`, `probeText`, `probePath`, `probeArgs`, `probeMacros`, `probeBatch`, `readProbe`, `readOverrides`, `readAllow`, `refuseFunctions`, `memoryKey`, `memoryKeyIn`, `noteAnnotations`, `claimNote`, `claimFunctionNote`, `claimParamNotes`, `applyNotes`, `applyNote`, `applyFunctionNote`, `countWhy`, `checkFunctionNotes`, `noteMisplaced`, `macroHides`, `statesMemory`, `memoryClaims`, `takesNull`, `returnNonnull`, `isCountType`, `isNamedCount`, `isSelected`, `selected`, `allowed`, `namesVariable`, `readVariable`, `desugaredType`, `holdsVolatile`, `volatileElements`, `variableDecl`, `functionPointer`, `isFunctionPointer`, `typedefTarget`, `namelessRecord`, `isVolatile`, `callbackType`, `callbackValue`, `refuseDuplicate`, `functionDecl`, `whyNotClass`, `fieldType`, `arrayField`, `decideOpaque`, `keepCPtr`, `pointee`, `claimName`, `decideNames`, `whyNotDeclared`, `shellWord`, `word` and `emit`, and the functions `arrayType`, `functionType`, `withoutConst`, `splitParams`, `firstDeclarator`, `typedefWord`, `elementSpelling`, `isUnnamed`, `isUnnamedEnum`, `nameGroup`, `isArrayGroup`, `emittable`, `isIdent`, `isPrintable` and `reportLine`; for handles and the companion, the methods `plainArgs`, `readOwnership`, `readMacroSignatures`, `typeMacros`, `isBarePrototype`, `takeMacro`, `probeErrors`, `decideWrappers`, `wrap`, `wrapperOf`, `refusedWrappers`, `dropWrapper`, `dropsApart`, `dropsWrapper`, `symbolOf`, `paramRecord`, `paramHandle`, `ownedRecord`, `freersOf`, `decideHandles`, `noteOwned`, `isKept`, `keepsFreer`, `endsHandle`, `makeHandle`, `handleNameWhy`, `macroFreer`, `takenHandle`, `handleUse`, `firstHandle`, `handleCall` and `emitHandles`, and the functions `claimsMemory`, `memoryFix` and `writeCompanion` |
| `src/tools/c-import/cjson.ts` | `CJson`, the JSON reader the AST, the macro probe's AST and the overrides file go through, with its depth and value limits (`parsePart` reads one declaration out of a larger buffer) |
| `src/tools/c-import/ast-stream.ts` | `AstStream`, which reads clang's AST dump one top-level declaration at a time, with its limit on one declaration |
| `src/tools/c-import/ownership.ts` | `ownershipMarks`, `markOf`, `smallNumber` and `Ownership.takesA`: the ownership attributes read from clang's text dump |
| `src/tools/c-import/format.ts` | the `format` attributes read from clang's text dump |
| `src/checker/variadic.ts` | `refuseVariadics`, `checkVariadicArguments`'s rules for each argument and format: NL2986 and NL2989 to NL2999 |
| `src/capabilities/c-symbols.ts` | `variadicFixed` and `variadicFormat` only: the C library's variadic functions |
| `src/tools/c-import/annotations.ts` | `annotationTexts`, `tagNote`: the `annotate` attributes read from clang's text dump |
| `src/tools/c-import/layout.ts` | `readRecordLayouts`, `layoutProbeName`, `layoutForm`: clang's record layouts, and which markers write each one |
| `src/tools/c-import/handles.ts` | `handleText`, `calledNames`, `isHandleMember`, `isHandleScalar`, `indented`, `underscored`, `unusedLocal`, `localNames`, `methodParams`, `isGuarded`, `needsMisuse`, `argList`, `nulGuard`, `callBody`: the text of a handle class |
| `src/tools/c-import/companion.ts` | `companionHead`, `defineLines`, `holdsWord`, `wrapperText`, `isCSpelling`, `prototypeOf`, `closingParen`, `companionPath`: the text of the companion C file |
| `src/tools/c-import/cpp-import.ts` | `CppImporter`: what of a C++ header is bound, and the module and shim it writes |
| `src/tools/c-import/cpp.ts` | `CppType`, `spellCpp`, `crossing`, `suffixOf`, `cppPrefix`, `shimHead`, `shimWrapper`, `shimDelete` and `SHIM_STATE`: the C++ types that cross, and the text of the shim |
| `src/tools/c-import/model.ts` | `dataModelOf`, `dataModelRefusal`, `charSignOf`, `otherCharSignAt`, `charSignMessage` |
| `src/driver/compilation.ts` | the call into `dataModelRefusal` that raises NL3062 |
| `src/driver/c-modules.ts` | all of it: the modules a build writes for `c:` imports (WP99 S12) |
| `src/driver/manifest.ts` | `manifestCImports` and what it calls, `manifestCImportProblem`, and `cImports` in `manifestReadLinkObject`: the reader of `nish.cImports` and of its grant (NL3075 to NL3077) |
| `src/tools/c-import/sync.ts`, `src/tools/c-import/tsconfig.ts` | `nish c-import --sync`: the modules it writes and its edit of `tsconfig.json` |
| `src/features/fnrefs/fnrefs.ts` | `checkCallbackArgument`, the refusals of a C callback (NL2877 to NL2882, NL2941); `refuseCharSign`, the call into `otherCharSignAt` that raises NL3073 |
| `src/checker/visibility.ts` | `charSignOfBuild`, the signedness the build's target gives a plain `char` |
| `src/features/fnrefs/emit.ts` | `callbackEntry`, the C-ABI entry and its thread and lifetime guard, and the counters around the registering call |
| `runtime/runtime.c` | `nish_set_panic_hook`, `nish_panic_tell`, `nish_say`, `nish_say_escaped`, `nish_die_with`, `nish_fatal_exit`, `nish_panic`, `nish_panic_chain`, `nish_panic_claim` and `nish_init` only; [`runtime.md`](runtime.md) owns the rest of the file |
| `scripts/build.sh` | the `--lib` branch and its export list only |

Read but not owned: the spawn the CLI shares with `nish build` (recorded in
[`cli.md`](cli.md)).

## Threat model

The attacker may control:

- **The header**, and every header it includes: a library's header pulled
  from a package or a vendored tree, imported without being read first.
- **The overrides file**, which ships beside the header.
- **A path or value on the command line**: the header, the overrides file,
  `-o`, or what `-I`, `--include`, `-D`, `--lang`, `--std` and `--max-ast-bytes` take,
  as a build script in someone else's repository spells them.

Out of scope: a header that declares a function with another prototype than
the library it links against, which a hand-written `declare function` gets as
wrong; the C library itself, which the module only names; and a user who sets
`CC`, which is this user choosing their compiler, as `nish build` lets them.

## What is defended

### Nothing in the header runs

`runClang` starts clang through `spawnSyncTo` with an argument vector:
`$CC` (else `clang`), `--target=<triple>`, the caller's `-I`, `-D` and `--std`
(`clangArgs`), fixed flags, `-x c` or `-x c++`, and the
header's absolute path or the probe's. No shell reads it, so no path or flag
can add a command. A caller's value cannot become a clang flag of its own
either. `-I` and `-D` are each followed by their value as the next argument,
which clang takes as that flag's value whatever it holds: `-I`'s is the real,
absolute path of a file or directory that exists (`takeSource`), and `-D`'s
starts with a C identifier that ends the value or is followed by `=`
(`takeFlag`). `--std`'s is joined to its flag (`-std=<value>`) and holds only
digits, lower-case letters, `+` and `:` (`isStdName`); a name of that shape that
clang does not know is refused by clang, with exit 1 (`c-import: "--std zzz"
is refused`). The probe and clang's two output streams are files in a
directory `scratchBeside` makes beside the module with mode 0700; `mkdir`
refuses a name already taken, so a symbolic link planted there is never
followed, and the directory is removed before the command exits. clang runs
eight ways, none of which produces an object: `-Xclang -ast-dump=json
-fsyntax-only` over the header (its declarations), `-E -dD` over the header
(the preprocessed text with its `#define` lines, for the list of macros),
`-fsyntax-only` over the probe (which of its lines clang refuses), and
`-Xclang -ast-dump=json -fsyntax-only` over the probe (the values, and the
types of a macro signature the overrides file gives), `-Xclang -ast-dump
-fsyntax-only` over a header that has ownership attributes or annotations
(`readOwnership`), or a `format` attribute on a variadic function the module
binds (`readFormats`), `-Xclang -fdump-record-layouts -fsyntax-only` over a C file
with a wrapper struct for each struct of a header that has one needing clang's
layout (`readLayouts`),
`-fsyntax-only` over the C++ shim's text (`CppImporter.compile`), and `-S -emit-llvm -o /dev/null` over the companion's text (`dropsWrapper`:
clang checks a call's target features only while it generates code). Each path follows a
`--`, so a path that begins with `-` is not read as a flag. The macro probe (`probeText`) writes, for each object-like
macro, one `enum` line that names the macro and asks clang for its value, its
kind, its size and its sign; the macro's own text is never copied into the
probe, and the names in it are C identifiers `readDefine` read. The module is
written with `writeFileSync`, the companion before it with `writeTextFile`,
and the command builds neither. `writeCompanion` refuses to replace a file at
the companion's path that does not start with `COMPANION_MARKER`, so an import
beside a library's own `<module>.c` keeps it.

A clang that cannot start is exit 3, and a header clang refuses is exit 1 with
clang's errors; neither writes the module.

Tests: `c-import: a CC that cannot run exits 3, the toolchain status`,
`c-import: a header clang refuses exits 1 with clang's errors`,
`c-import: the scratch directory beside the module is removed after a written and a refused import`,
``c-import: `basic.h -o no-such-dir/out.ts` exits 1 with "c-import: cannot create a scratch directory beside"``,
`c-import: every clang run takes -D, -I and --std`, 
`c-import: ${JSON.stringify(flags.join(" "))} is refused` (the bad values)
and `c-import: a C file c-import did not write is kept, and the import refused`.

### A header too large or too deep to read

The cap is what `--max-ast-bytes` says, from 1 byte to 1 GiB (`byteLimit`), for
a C and a C++ header alike. Without the flag it is 16 MiB, or 64 MiB with
`--lang c++` (`AST_BYTES_CXX`). The preprocessed text, clang's errors and the
text of the bound headers together (`bindFile`) are refused past it, or past
that default when it is less (`textCap`), which `readCapped` checks from the file's
size before it reads the file. An AST is not read whole: `AstStream`
reads it 64 KiB at a time and holds one top-level declaration, bound or not,
which is refused past the cap;
the declarations of the bound files are refused once they add up to more than
the cap (`readHeader`); and a dump of more than 16 times the cap is refused
from its size, before any of it is read (`openDump`, `AST_DUMP_FACTOR`), so an
included header cannot make the command read without end. Each macro probe's
AST (`readProbe`) is read the same way with `textCap` in the cap's place: a
declaration of it is refused past the cap or 16 MiB (64 MiB for a C++ header),
whichever is more, and the whole dump past 16 times that, so 256 MiB (1 GiB)
unless the flag raises it.
`parseItem` refuses
a declaration whose JSON is more than 64 levels deep or of more than
4,194,304 values (`CJson.parsePart`, `CJ_MAX_DEPTH` and `CJ_MAX_VALUES`), and
`AstStream` a dump that is not one object whose last member is the list of
declarations, so a dump cut short is never read as a shorter header. For scale, under clang 18.1.3 the AST of the
vendored `sqlite3.h` is 1,014,247 bytes, 22 levels and 32,176 values, and
zlib's `zlib.h` is 1.9 MB and 45 levels; the probe's AST is about 37 KB per
macro, so macros are asked 64 at a time (`PROBE_BATCH`). Following a typedef
always ends: a typedef declared again is the type it already names, so
`readTypedef` keeps the first, and each one names only typedefs declared
before it (CI-1).

Tests: `c-import: a header whose AST is more than 16 MiB is refused` (sixty
thousand enumerators), `c-import: a C++ header with an item of more than 64 MiB of AST is refused`,
`c-import: a C++ header is held to a small --max-ast-bytes`, `c-import: a header whose AST is deeper than 64 levels is refused`
(forty nested parentheses), `c-import: a large header that is included and not bound does not count against --max-ast-bytes`,
`c-import: the declarations --include binds are held to --max-ast-bytes together`,
`c-import: clang's whole answer is held to 16 times --max-ast-bytes`,
`c-import: one declaration larger than --max-ast-bytes is refused in a header that is not bound`,
`c-import: a macro probe's AST of more than 16 MiB is read when no declaration of it is`,
`c-import: a macro probe's AST is held to 256 MiB under a small --max-ast-bytes`,
`c-import: one declaration of a macro probe's AST is held to 16 MiB under a small --max-ast-bytes`,
`c-import: a small --max-ast-bytes loses no warning, macro or comment`,
`c-import: a bound header of more than 16 MiB of text is refused, not bound without its comments`,
`c-import: the text of the bound headers is held to 16 MiB together`,
`c-import: declarations beside skipped system ones, and a brace, a bracket and a backslash in a string, are all read`,
``c-import: an AST dump of ${JSON.stringify(text)} is refused`` (ten malformed
dumps), `c-import: a bracket or a quote inside a string of the AST dump does not end a declaration`,
and `c-import: every tests/c-import header writes its golden module`
(`basic.h`'s `typedef i64t i64t;` binds `f6` as `i64`).

### A path that escapes its line

`cImport` refuses, before clang runs, a header (as given and as resolved),
overrides, `-I`, `--include` or output path that holds `"`, `'`, `\`, `/*`, `*/` or a byte
outside 0x20 to 0x7e, which takes in U+2028, U+2029 and every other
non-ASCII character (`unsafePath`): the header's path sits inside the probe's
`#include "..."`, and all of them are named in the module's first `//` lines,
which a line break would end (CI-2). The `Regenerate:` line is a command a
reader may paste into a shell, so `shellWord` puts a path holding anything
outside `[0-9A-Za-z+,-./:=@_]` (a space, `$`, `;`) in single quotes, which the
refusal of `'` keeps closed. The line repeats `-I`, `-D`, `--lang`, `--std`, `--include`
and `--max-ast-bytes` through the same `shellWord`, and `-D` is held to the
same bytes as a path. An output path that resolves to the header itself is
refused, and so is one that resolves to a file that is there and that an
`--include` path is or holds, read by clang or not, unless it begins with the
line `nish c-import` starts a module with (`losesHeader`): a module kept among
the headers is written again. A header that is included and no `--include`
covers is not looked for. Each of these compares resolved paths, not files. A
hard link kept under an `--include` path is refused as any other file there
is, but an `-o` outside every `--include` path that is a hard link to the
header, the overrides or a covered header passes, and the file both names
share is overwritten (CI-10, open).

Tests: `c-import: a header whose path holds a quote is refused before clang runs`,
`c-import: ${what} is refused before clang runs, and nothing is written` (an
output name with a newline, an output name with U+2028, an overrides path with
a newline), `c-import: a header path with a space is quoted in the Regenerate line`,
`c-import: -o naming the header itself is refused, and the header is kept`,
`c-import: -o naming ${what} is refused, and the header is left as it was` (a
header `--include` binds, and one it covers that clang never reads, each by its
absolute path, a relative one, one with `..`, a symbolic link to it, a path
through a linked directory and a hard link to it in the `--include` directory),
`c-import: a module in an --include directory is written again`,
`c-import: ${JSON.stringify(flags.join(" "))} is refused` (an `-I` and an
`--include` path and a `-D` value with those bytes) and
`c-import: the Regenerate line repeats every flag that says how the header is read`.

### What the header can write into the module

clang accepts more in a name than Nish should copy: `$` and, since C23 and
as an extension before it, any Unicode letter, so a name can hold a Cyrillic
letter that looks like a Latin one or a bidirectional control. Every string
taken from the header, the overrides or the command line is therefore
written through one method, `Importer.word`,
which calls `emittable` with what the string is: an identifier
(`[A-Za-z_][A-Za-z0-9_]*`), a decimal integer, a string literal's body
(printable ASCII, no `"` or `\`) or a comment line (printable ASCII). The
declaration is checked with the same function before it is chosen, so one
whose function, variable, parameter, struct, field, enum constant or macro name is not
an ASCII identifier is listed as not bound (`its name is not an ASCII
identifier`), and a not-bound line whose name is not printable ASCII names it
as `a declaration whose name is not printable ASCII` (CI-6). If a string
fails `word` anyway, the import exits 1 and writes nothing. A parameter whose name is a Nish reserved word gets a
trailing `_`. Any other name Nish reserves (a keyword, `eval`, `arguments`, a
built-in type such as `Array` or `u32`, an out class name such as `OutI64`)
is not written: the function, the variable, the struct (or the struct holding the field), the enum constant or the macro is
listed as not bound, naming the reason. Two declarations that want one name
are settled in a fixed order (functions, then out classes, then structs, then
variables, then enum constants, then macros, `claimName`); the later one is listed, so the
module never declares a name twice. Numbers are the values clang computed, written as decimal
literals of the declared width. A string macro is written only when its body
is one literal of printable ASCII, with quotes only at its ends and no
backslash, so it cannot close the Nish string it is copied into or carry a
bidirectional control into it; any other string, an escape, two pieces or a
byte outside 0x20 to 0x7e, is listed as `a string the generator does not copy
(escapes, pieces, or bytes that are not printable ASCII)` (CI-7). An integer
macro is written only when clang gives it a size of 1, 2, 4 or 8 bytes; an
`__int128` is listed. An enum constant gets the Nish scalar of its enum's C
type (the same decision the enum's own type uses), not one chosen from its
value.
The not-bound comment is fixed text and names: no reason quotes clang's
spelling of a type, which carries an attribute's string argument verbatim
(CI-5), and `reportLine` writes any report line holding `*/`, `/*` or a byte
that is not printable ASCII as its name and a fixed reason. A function from a header the
first one includes is bound only when the overrides file's `allow` names it
(`selected`) or `--include` covers that header (`boundFile`, by the file's
real path, so a symbolic link out of the directory does not bring its target
in), and so is a variable. `allow` selects functions and variables (`selected`,
`namesVariable`), and nothing else: structs, enums and macros come from the
header itself and the headers `--include` covers whether or not `allow` is
given.

A variable is written `declare const` or `declare let` under its own name, which
goes through `word` as an identifier, and only when its symbol is that name: one
that is `static`, thread-local, weak or declared with an `asm` label is listed.
So is one whose name the runtime, the C library's functions or the start-up code
defines, and one a plain load would misread: `volatile`, a struct with a `volatile`
field at any depth or an array field of `volatile` elements, however typedefs name
them (`isVolatile`), a type with its own alignment
(`globals.h`). A name no declaration can take (`Error`, `Function`,
`globalThis`) is listed too (`globals-names.h`). A `char *` variable is a `CPtr`, never a `string`,
so no read of one copies text C may have freed (`globals.h`). On wasm32 every
variable is listed (`globals-wasm32.h`).

An array is written `declare const name: CAddress`, the address of its first
element and no length, so how far it reads is the program's to know:
`readCBytes(name, n)` past the array's end reads what follows it, as C would.
The binding cannot be assigned (NL2943), so no program moves C's array. One
whose elements are `volatile`, or structs with a `volatile` field at any depth,
nameless members and typedefs of arrays included, is listed (`address.h`). So is
one of a struct whose name a tag and a typedef share, as clang spells both the
same and either may be the `volatile` one.

An element type the generator cannot read (a `typeof`, an attribute, `_Atomic`) is
taken as `volatile`, so its array is listed too (`volatileElements`). A pointer to an array, or to a function with an
array parameter, is not an array, however many brackets clang spells: only the
group that holds the name decides (`nameGroup`).

Three spellings carry more of the header into the module, each through the
same `word` check. A struct the header only names becomes `declare class X {}`
(`decideOpaque`) under the name the struct's class would have had, so it is
claimed in the same order as any class (`claimName`) and a name another
declaration takes leaves it a `CPtr` with the reason listed; each such struct
gets its own class, so two C types never share one. An array field's length
is the decimal clang wrote in the field's type (`arrayType` reads `T [N]` and
nothing else; a length that is not plain digits, a flexible member, a zero
length and an array of arrays are listed); the last index, the length less
one, is written through `word` as an integer (`arrayField`), and its element is one of `i32`, `i64`, `i8`, `i16`, `u8`, `u16`, `u32`, `u64`,
`f32` or `f64`, which a `declare class` lays out inline at C's size and
alignment for an element of that type; any other element, and an element type
with its own `aligned` attribute, leaves the struct listed. In a
`CountedBy<u8[], "n">` the header's `nish:count(n)` or `nish:size(n)` picks
which parameter is the count (`applyNote` finds it among the function's
parameters); the name written is that parameter's name from the header, after the same renaming as
any parameter (`nishName`; an unnamed one is `argN`, N its position from 0,
or `argN_K` while another parameter already holds that name, in
`uniqueArgNames`), and goes through `word` as an identifier.

clang's `_Nonnull` and `_Nullable` are read on a parameter's or result's
outermost pointer only, and `returns_nonnull` (`ReturnsNonNullAttr`) on a
result. The `nonnull` function attribute (`NonNullAttr`) is not read: clang's
JSON AST names the attribute but not the parameter indices it covers, so
honouring it would mean guessing; a parameter it covers is bound as the
defaults say: `string` for a `const char *`, the struct's class or `CPtr` for
a struct pointer, and `CPtr` for every other pointer. How much C reads or
writes through a pointer, and whether a `char *` result ends in a NUL, are
facts only the header can state, so an out class needs `nish:out` and, from a
C header, a `string` result needs `nish:string`. A C++ header's `const char *` result is a
`string | null` without one. None of the parameters above is null, so the caller cannot pass `NULL` even where the
library accepts it, until the header marks that parameter `_Nullable`.

Accepted (CI-A12): a header that says nothing about a `(const char *s, size_t len)`
function is bound as `(s: string, len: u64)`, so the caller can pass a length
past the string's end and C reads beyond it.

Tests: `c-import: every tests/c-import header writes its golden module`
(`basic.h`'s `KE` and `KP`, an escape and two pieces, are listed, not
copied; `hostile.h`'s `get$value`, `pаss`, `wіdget`, `box.$bad`, `MODE_$B`,
`SNEAKY` and `CAFE` are listed, and only `use_box`, `MODE_A` and `GREETING`
are written; `attrs.h`'s `WIDE_ONE` is listed; `enums.h`'s `HIGH_A` is `u32`),
the goldens `names.h` (reserved names and collisions), `globals.h`,
`globals-clash.h`, `globals-wasm32.h`, `globals-allow.h` and `address.h` (variables), `callbacks.h` (callbacks, bound and listed), `nullability.h`
(outer pointer only), `complex.h` and `layout.h` (types and layouts that are
listed, not bound), `c-import: sqlite3.h binds the unannotated out pointer of sqlite3_open as an address and lists what it cannot bind`,
`c-import: an umbrella header binds only its own function without --include`,
`c-import: a symbolic link out of an --include directory does not bring its target in`,
and `c-import: each of the 300 functions clang finds in sqlite3.h is bound or listed as not bound`.

### What the header can write into the companion C file

The companion is C that the user's build compiles, so text that ended a
declaration early would add code of the header's choosing to it. A wrapper
(`wrapperText`) is built only from identifiers and from type spellings that
`isCSpelling` passes: letters, digits, `_`, spaces, `*` and brackets, so no
quote, `;`, `{`, `#`, line break or comment. A function with any other
spelling is listed as not bound. A macro's signature comes from the overrides
file and must be one result and one parameter list (`prototypeOf`). A `-D`
value becomes a `#define` line, and one that holds a quote, a backslash,
`/*`, `*/` or a byte that is not printable ASCII is refused before clang runs.
`dropsWrapper` compiles the same text with clang's incompatible-pointer and
integer-to-pointer warnings as errors, so a signature that passes the macro
the wrong kind of pointer, or an integer for a pointer, is refused. Two
pointers whose integers differ only in sign (`char *` and `unsigned char *`)
pass, as clang only warns of them. An arithmetic conversion (`long` to `int`,
`double` to `int`) is C's own and passes. Those pragmas are written into the
companion for the build's own compile. A wrapper's symbol is never the macro's or the function's own name
(`f_macro`, `f_inline`, `f_import`), so it takes no libc function's place in the program,
and a macro the header stops defining does not become a function that calls
itself. A parameter is `nish_argN`, a name the macro's text does not capture.

A handle class (`handleText`) holds only names that passed `word`, fixed text
and types the generator chose. `ownershipMarks` reads the attributes from
clang's text dump, and counts only the marks on top-level functions. When it
finds another number of them than the JSON dump has, as it does when a string
in the header is written to look like one, the import is refused, so a mark is never given to another function.

An annotation goes the same way. `annotationTexts` reads the text of every
`annotate` attribute, and the import is refused when it lists another number of
them than the JSON dump has, or a line it cannot read. A text that starts with
`nish:` is read as `nish:tag(field, VALUE)` and nothing else: another word, a
value the header does not define, two members with one value and two that name
different fields each fail the import (`tests/c-import/tagged.refusals.json`).

A field the struct does not have, or one that is not a plain integer of up to
32 bits, leaves the union unbound, and a value the field cannot hold leaves its
member unbound; both are listed and the import exits 0. The annotations of a
union bound on its own are not checked against a field, since it has none: it
is a plain union, whose pointer members are left out. The names a variant
class and its enum get are made from names that passed `word`, and from none of
the annotation's own text.

A struct with a union, a bitfield, packing or its own alignment is written from
the offsets clang prints, never from the header's text. A struct clang listed no
layout for is not bound once any was asked for. A union member that holds a
pointer is left out unless a tag says when it is the one C wrote, because a
write to another member would otherwise forge the pointer.

The class is the only caller of the function that frees its object, as far as
the header says. A typed macro whose text names any function marked as
taking or holding the object's pointer, that one or another and whatever
resource its mark names, is not bound (`macroFreer`), because it would free the
object and leave the handle open. A C function that frees the object with no `ownership_takes` mark, and a macro that
reaches the free through another macro, are bound as any other: c-import does
not read what a C function does.

Tests: `c-import: every tests/c-import header writes its golden module`
(`owned.h`, `owned-globals.h`, `owned-names.h`, `owned-pick.h`, `store.h`,
`survey.h`, `wrappers.h` and `wrappers-body.h`, each with its companion where
it has one, and the refusals listed in `owned.refusals.json`,
`wrappers.refusals.json` and `wrappers-body.refusals.json`),
`c-import: a static function and a typed macro are called through the companion C file`,
`c-import: the narrow integers keep their width and sign through a handle's methods and the companion`
and `tests/link/c_import_zlib_wrappers`.

### What the header can write into the C++ shim

`--lang c++` writes two files from the header: the module and a C++ shim
(`CppImporter`). The shim is code the build compiles, so what of the header
reaches it decides what the header can add to it.

| Property | Where | Check |
| --- | --- | --- |
| A name is written only when it is an ASCII identifier, and a type only as those names and C++'s own scalar words. A comment, an attribute's string or an `__asm__` label of the header is in neither file but as a comment line that passed the check of the C import's comments. | `CppImporter.word`'s checks through `parse` and `spellCpp`; `reportLine` for what is not bound | `cxx-hostile.hpp` of `c-import: every tests/c-import header writes its golden module`, which has `*/` in comments and attributes, bidirectional and Cyrillic characters, `$` names, a literal operator and an `__asm__` label |
| A parameter is `nish_argN` in the shim, so its name in the header is not C++ there. | `shimWrapper`'s callers in `write` | the shim of `cxx-names.hpp`, the same check |
| An exception thrown by a function, a method or a constructor becomes the `Err` of that call, and the next call does not see it. | `shimWrapper`, `SHIM_STATE` | `link/cpp_class`: a method, a constructor and a free function that throw a `std::exception`, a method that throws an `int` and one whose message is longer than the buffer |
| A class whose destructor may throw is not bound. | `classWhy`; `shimDelete` states it again as a `static_assert` | `cxx-unbound.hpp`, the same golden check |
| The shim replaces a file only when `nish c-import` wrote it. | `writeCompanion`, as for C | `c-import: a C file c-import did not write is kept, and the import refused` runs the shared code on a C import; no check runs it on a C++ one |

Each wrapper is also `noexcept`, so an exception that got past the `catch`
would end the program (`std::terminate`) and not unwind through Nish; that is
stated from the code, and no test reaches it. clang checks the shim's text
before it is written, and a wrapper it refuses is dropped and listed
(`compile`, `search`).

The checked-in module and shim of `link/cpp_class` are what their `Regenerate:`
line writes (`c-import: tests/link/cpp_class's module and shim are what its
Regenerate line writes`), and a C++ header read as C writes nothing
(`c-import: a C++ header read as C is clang's refusal, and nothing is
written`).

### A handle opened from another handle

A C library may read the parent as it frees the child, so closing the parent
first is a use after free, whether the two classes are generated or written by
hand. `handleTies` (`src/features/handles/ties.ts`) refuses it at compile time,
with no runtime fallback and no opt-out. It reads a call's arguments and not
what C does with them, so it ties a child to every handle the call was lent.

| Property | Where | The check that fails without it |
| --- | --- | --- |
| A child handle is never closed after the handle it was opened from. | `handleTies` in `src/features/handles/ties.ts` | `tests/link/reject_handle_tie_return`, `reject_handle_tie_transitive`, `reject_handle_tie_field`, `reject_handle_tie_pointer`, `reject_handle_tie_struct`, `reject_handle_tie_using` and `reject_handle_tie_routes` |
| A child handle is not put in a collection, captured, or bound in a scope wider than its own `using`. | the handle rules in `src/features/handles/handles.ts` | `tests/link/reject_handle_tie_array`, `reject_handle_tie_capture` and `reject_handle_tie_wider` |

Accepted limits: a parent's pointer that C returns as an integer is not
followed, and a C function that stores one open handle inside another's native
state is not seen. A parent's pointer in a C struct or a local is followed
inside one function: a helper that returns or fills in a struct from a handle
its own `using` closes hands its caller a dead pointer, and is not refused. Nor is a
constructor that leaves its own pointer in an object it is given.

### An override the header does not support

`readOverrides` refuses, with exit 1 and nothing written, a file that is not a
JSON object, names another header, has an unknown key, or holds none of `allow`
and `macros`. Every `"functions"` key is refused (`refuseFunctions`), because
what a function takes and gives is the header's to say. When what it holds is
`buffer`, `readonly`, `nullable`, `nonnull` or `owned`, the message names the
annotation the header needs (`memoryFix`).

In `macros`, an empty object is refused, and so is a name that is not a
function-like macro the header defines, or is also a function, and a signature
that is not one C prototype, that clang refuses, that the macro does not fit,
or that holds a nullability mark or an attribute (`claimsMemory`): whether a
pointer may be null or is owned is the header's to say.

An `allow` glob that matches no function and no variable is refused, and so is
a key written twice in one object, which JSON readers settle differently (the
JSON reader refuses it while parsing). So a stale override cannot silently stop
applying to a renamed function. `-o` naming the overrides file is refused
before clang runs.

Tests: `c-import: the override file ${json} is refused` (twenty-one files),
`c-import: the override file ${json} for ${header} is refused` (twenty-six
files, on functions of other shapes) and `c-import: -o naming the overrides
file is refused, and the file is kept`.

### An annotation the header gets wrong

A count is refused when it is on a pointer that is not one the annotation can
describe, or when what it names is not another parameter of the function, is
the buffer itself, is another buffer, or is not a `u8`, `u16`, `u32` or `u64`
(an `unsigned char` included) passed by value or through a non-`const` pointer
(`countWhy`, `isCountType`, `checkFunctionNotes`). No count is guessed from a parameter's name, and
clang 18's JSON AST carries no `counted_by` on a parameter, so the annotation
is the one place a header names it.

Tests: every entry of `tests/c-import/notes.refusals.json`, and `c-import:
the header's ${declaration} is refused` in `tests/suite/link.js`.

### A module for another data model

The module's third line names its data model (`dataModelOf`: ILP32 for wasm32,
LP64 for the other targets). `dataModelRefusal` makes a build for the other
model refuse the module with NL3062, rather than call C with `long` and
pointers of the wrong width. The line is read through a CRLF line end, so a
module checked out with CRLF records the same model. A module whose first
line is not the generator's marker (one edited by hand, or behind a byte-order
mark, which the parser refuses on its own) is not checked: the refusal guards
against a stale generated module, not a forged one. Only an ILP32 module in an
LP64 build is tested; the other direction is the same comparison.

Tests: `tests/link/c_import_data_model` (an ILP32 module in an LP64 build, the
whole message), `c-import: the data model is read through CRLF line ends`.

### A module for another plain `char`

A plain `char` is signed on x86-64, on Apple's arm64 and on wasm32, and
unsigned on AArch64 Linux and ARM64 Android, so a binding of one is right for
one of the two groups only: `charSignOf` reads the target, and a module that binds a plain `char` by value,
in a field, behind an out pointer or as a variable records it on its fourth line. So does one
with an enumerator or a macro whose value the sign decides (`'\377'`,
`(char)200`, or a constant spelled with one: `readsPlainChar`).
`otherCharSignAt` makes a build whose target disagrees refuse the module with
NL3073, rather than read a byte above 127 as another number. A module that binds
none has no line and is not refused. A value the preprocessor chose
(`#ifdef __CHAR_UNSIGNED__`, `CHAR_MIN`, `CHAR_MAX`) leaves nothing in clang's tree to see,
and neither does an expression inside a type, whose array length clang prints
already folded (`int a['\377' < 0 ? 1 : 2]`), so neither asks for a line. The other limits of the check are the data
model's above: it guards against a stale generated module, not a forged one.

Tests: `tests/link/c_import_char_sign` (a module for an unsigned `char` in a
build where it is signed, the whole message), `tests/c-import/chars.h` for both
targets, and in `tests/run.js` `c-import: a plain char is a u8 for ARM64 Android
and an i8 for x86-64 Android, and each module is refused for the other`,
`c-import: a constant that depends on whether plain
char is signed records the sign, and one that does not records nothing` and
`c-import: a character constant, a cast to char or its typedef, a macro, …`.
What `charSignOf` and `charSignOfBuild` answer for wasm32 and for Apple's arm64
is read from the ABI and not tested.

### A Nish function C calls back

A C library a module binds (by hand or with `nish c-import`) may take a
function pointer, and since WP66 S6 a top-level function named at the call
is passed as one (`checkCallbackArgument` in `src/features/fnrefs/fnrefs.ts`, the entry
`callbackEntry` and the call's counters in `src/features/fnrefs/emit.ts`). The library
is the attacker here: it decides when, where and how often the pointer is
called. What holds:

- **Not on another thread.** Each callback has a `thread_local` counter the
  registering call raises before C and lowers after, and a process-wide
  atomic count of the registrations in flight. The entry calls the function
  only when this thread's counter is above zero; otherwise it panics with
  `` C called the callback `visit` on a thread other than the one that registered it ``
  while a registration is in flight anywhere. Test:
  `tests/link/c_callback_thread` (C calls it from a `pthread` it starts
  inside the call; exit 1 and that message).
- **Not after the call returned.** With no registration in flight the entry
  panics with
  `` C called the callback `visit` after the call that registered it returned ``.
  Test: `tests/link/c_callback_after` (C keeps the pointer and calls it from
  a later, unrelated C call; exit 1 and that message).
- **`--deny-panics` sees the check.** Each call that passes a callback is an
  `ffi-callback` panic site in `--emit-panics`, never proven, so a
  `--deny-panics` build that reaches one is refused. Tests:
  `tests/link/c_callback_deny_panics` (a `--deny-panics` build of a call of
  `cb_call` with a callback is refused with NL2457 at the argument), and
  `tests/link/c_callback_after`'s `expected.panics` (the listing: the site at
  `keep`'s call of `cb_keep`, and `main`'s call of `keep` through it).
- **A panic never unwinds through C.** `nish_panic` prints and exits 1.
  Test: `tests/link/c_callback_panic` (an index out of range inside the
  callback: exit 1, the panic's message, and nothing C would print after
  the call).
- **Only one function, one address.** An arrow, a capture, a method, a
  generic function and a reference held in a variable are refused at
  compile time (NL2877 to NL2881), and a callback type that
  names a type C does not pass, or returns a `CPtr` (which no function the
  program defines may return) is NL2882. Tests:
  `tests/link/c_callback_reject_arrow`, `_capture`, `_method`, `_generic`,
  `_variable`, `_nullable_variable` and `_signature`.
- **`null` only where the declaration takes it.** A `null` at a callback
  parameter not declared `| null` is refused (NL2941), so C is not handed a
  function pointer it would call without testing. `nish c-import` declares one
  `| null` only for `_Nullable` (`callbackType`). Tests:
  `tests/link/c_callback_reject_null`, `tests/cases/c_callback_null` (C gets
  `NULL`), and `callbacks.h` in `tests/c-import`.
- **A callback the module cannot describe is not bound.** One that takes or
  returns a struct by value, is variadic, takes a function pointer or returns a
  pointer leaves its function out, with the reason in the module. Test:
  `callbacks.h` in `tests/c-import`.

Accepted limits:

- **CI-A5 (Low). The guard knows a registration is in flight, not which.**
  A library that keeps the pointer from one call and calls it during a later
  call that registers the same function, on the same thread, passes the
  guard. So does its cross-thread variant: the counter is per function, so
  while thread B is inside its own call that registers the same function, C
  calling the pointer it kept from thread A's call, on thread B, passes too.
  In both the function runs on a thread that is inside a registering call,
  in that thread's arena; the library breaks its contract with the program
  in which call's data it passes, which is C's `void *` and the program's to
  check. That no arena is reached across threads or after it is freed in
  these two cases is read from the code (`callbackEntry` takes no arena of
  its own); no test drives either case, so it is untested.
- **CI-A7 (Low). On `wasm32` the thread half is not checked.** The counter
  is a plain global there, not `thread_local`, so a call from another
  thread while a registration is in flight passes the guard. The after-return
  half holds as natively. No `tests/link` case runs a callback on `wasm32`,
  so this is read from the code (`callbackEntry`'s depth global), untested.
- **CI-A6 (Low). C's arguments are trusted.** A `CPtr` the callback is
  given is as trusted as one any `declare function` returns: reading it with
  `readCString`, `readStruct` or `readCBytes`, or writing through it with
  `writeCBytes`, is `nish:unsafe`, and a wrong pointer reads or overwrites
  the wrong bytes.

## A C host links a Nish library

`--link <file> --lib static|shared` writes a library, and the host is C code
this record trusts: it runs in the same process and could write any byte of
the library's memory. What is defended is the host against a mistake. The
`tests/run.js` checks named here are each run against four libraries (static
and shared, with and without `--threads`), so `<library>` is one of four.

| Property | Where | The check that fails without it |
| --- | --- | --- |
| The hook is given the panic's message and its length, and of an `expect` chain at most the first 1024 bytes. | `nish_panic_tell`, `nish_say` | `` interop-lib <library>: `expect` gives the hook the first 1024 bytes and stderr all of them `` |
| A hook that panics is not entered a second time. | the exchange in `nish_panic_tell` | `interop-lib <library>: a hook that panics is not entered a second time` |
| When the hook returns the process exits with 1 and the panicking call never returns to the host. | `nish_die_with`, `nish_panic`, `nish_panic_chain` | `` interop-lib <library>: `panic` gives the hook its message, then exits 1 through the host's atexit handler ``, and `interop-lib <library>: a failed slice gives the hook its message, then exits 1` |
| A failed index does not run the host's `atexit` handlers. Every panic that ends in `nish_panic` does, `panic` and `expect` among them, so a handler that calls the library runs Nish code over the arena the panic left; `nish.h` and the guide forbid it, and nothing checks it. | `nish_fatal_exit` | `interop-lib <library>: a failed index gives the hook its message, then exits 1 past the host's atexit handler` |
| `nish_init` ends a host whose `NISH_LIB_ABI` is another. | `nish_init` | `interop-lib <library>: nish_init refuses a host with another NISH_LIB_ABI, through the hook` |
| `nish_init` ends a host whose `NISH_THREADS` setting is another, which would read the arena at the wrong address. | `nish_init` | `interop-lib <library>: nish_init refuses a host whose NISH_THREADS differs, before any export runs` |
| The library exports the functions its header declares and `nish_` names `nish.h` declares, and no others, so a dependency's function is not callable and does not clash with the host's. | the export list in `scripts/build.sh` | `` interop-lib <library>: exports the header's functions, nish_ names, and nothing else `` and `interop-lib <library>: every nish_ name it exports is one nish.h declares` |
| `nish --link --lib` writes no library without the header, whose checks refuse an export C cannot call: a `Builder` in a signature, a class with a union field, or two exports with one C name. | `libraryProblem` in `src/compile.ts` | `interop-lib: nish --link libno.a --lib static is refused (--lib needs --emit-header <file.h>)` |

Not tested: when two threads panic at once only the first to claim the panic
reaches the hook. That is read from `nish_panic_claim`, whose order no test
controls.

Accepted limit:

- **CI-A8 (Low). A host that never calls `nish_init` is not checked.** An
  export does not test for it, since that would cost every call. Such a host
  built with another `NISH_THREADS` setting corrupts memory as it did before
  the check existed. The guide's page says to call it before any export.

### A variadic C function is reached only through a variadic call

A fixed-arity `declare function` of a function that is variadic in C links, and
where the ABI passes variable arguments elsewhere (Apple arm64, Windows x64,
wasm32) C reads whatever the stack or a register held. The declaration is
refused (NL2986) for the C library's functions `variadicFixed` lists and for
any function another module of the program declares variadic
(`refuseFixedTwins`), and `nish c-import` writes the `...` of the header.

A `printf` format the compiler checks is read against its arguments, so that
call cannot make C read an argument that was not passed or take a number for a
pointer: the format is a literal (NL2997), the counts agree (NL2996), each
conversion reads the type it is given (NL2994, NL2998), and `%n`, `%ls`, `%lc`, `L` and a conversion the
compiler does not know are refused (NL2995).

A `scanf` argument is a `CPtr` (NL2993), so C never writes into a `string`. The function's kind comes from the
table for the C library, and from the header's `format` attribute otherwise. A
header that marks two different formats on one variadic function gets no
binding for it, because one of the two would go unchecked. What is not checked
is CI-11.

Tests: `tests/link/ffi_variadic_fixed` and `tests/link/ffi_variadic_twin`, which
compile without the refusal; `tests/link/ffi_variadic_format_*`;
`tests/link/ffi_variadic_scanf`; `tests/c-import/variadic.h`, whose `Not bound`
block holds what `nish c-import` leaves out; and the `variadic` rows of
`node tests/run.js abi-conformance`, which hold each argument to clang's own
call on seven targets.

### A module the build writes from a manifest

Since WP99 S12 a build writes a `c:<name>` module from the header that
`nish.cImports` in a `package.json` names (`src/driver/c-modules.ts`). The
`package.json`, of the program or of a dependency, is now input an attacker
may control, and so is a `.nish` directory a repository ships. What the
command defends above holds here too, since the build calls the same
generator. Each property below names the check that fails without it: the
`c_import_*` names are `tests/link` cases, and the rest are checks of
`tests/c-import/build.js`, which the `c-import` section runs.

- **A dependency's header is read only once the root grants it.** Its
  `nish.cImports` does nothing until the root's
  `nish.link.dependencies.<package>` lists the name under `cImports`, and its
  `pkgConfig`, its `link` libraries and an `includeDirs` outside its package
  need grants of their own. The refusal comes before clang or `pkg-config`
  starts: NL3077 for the name (`c_import_dep_ungranted`), NL3061 for a
  directory outside the package (`c_import_dep_outside`) or a library
  (`c_import_dep_library`).
- **The grant of a name lets the dependency's C run.** When the binding
  needs a C file, the build compiles the granted header into it and links it, so
  a `__attribute__((constructor))` in that header can run before `main`, though
  the program never calls it. A header whose binding needs no C file is not
  compiled for it. The entry's own `defines` come
  with the grant; the `defines` of the dependency's `nish.link` need their
  own. Grant a name as you would grant the package's `sources` (`a granted
  dependency's header compiles with its defines, and its constructor runs
  before main`).
- **A manifest names no flag and no path out of its package.** An unknown key
  is refused (NL3075: `c_import_unknown_key`). `header`, `overrides` and
  `include` are relative paths that stay inside the package, or a name clang
  looks up, and every value is checked before it is an argument (NL3076:
  `c_import_bad_value`). A table that breaks a rule is
  refused although nothing imports from it (`c_import_unused`).
- **The build believes only a module it wrote.** What it wrote, and from
  which inputs, is recorded in the user's private cache directory, never in
  `.nish`. A module with no record, or with other bytes than its record says,
  is written again ("a module edited by hand is written again, not read").
  With no private directory, every build writes it again.
- **The build writes inside the package.** A `.nish`, or a directory below
  it, that is a symbolic link is refused ("a `.nish` that is a symbolic link
  is refused, and nothing is written through it").
- **A header can ask the page's host for a function, and other C only for one
  a header names.** For wasm, a function with `import_module` and `import_name` is called
  through the companion, which includes the header, so clang applies the two
  names and none of their text is copied (`tests/c-import/host-wasm32.h`).
- **A page's link checks those imports by name.** It lets through the companion's imports and no others ("the
  same C with nothing to say c-import wrote it may not ask the page for
  anything"). The link compares names, not files: once a header declares an
  import, C of the program that asks for the same module and name is let
  through too, and reaches the same function. A `static inline` body in the same header can call such an
  import too. What answers is the object the page passes to `load`, so a
  header gets no power the page did not hand it, and a name the page does not
  supply stops the module from loading.
- **A package's own header is not believed about memory its C does not
  handle.** A count, an owner or a non-null result is believed from a header
  in a system or `pkg-config` directory. From any other header it is refused
  unless a file of the package's `nish.link.sources` defines the function
  (`c_import_note_elsewhere`), so a package cannot restate what `free` or
  `memcpy` of another library does.
- **That definition must be in the program, not only in the check.** It must be there in each of a
  few compiles that between them turn on and off every flag `scripts/build.sh`
  gives a package's C that the C can test, so an `#ifdef` of `__OPTIMIZE__` or
  `NDEBUG` cannot show it to the check and hide it from the link
  (`c_import_note_optimized`, "a definition under … backs no memory fact").
  `tests/c-import/build.js` compares the macros of those compiles with the
  macros of the script's own ("each macro a … build gives a package's C is in a
  compile that asks what it defines"), so a flag added to the script alone
  fails. The
  check does not try every combination of flags: a definition hidden under a
  pair of them that no compile has together passes, and its memory fact is then
  the package's word about another library. It is looked for again
  when a file the package's C reads has changed ("a definition that
  leaves a file the package's C includes takes the memory fact with it"). A `nish:tag` is such a
  fact for every function that reaches its struct (`c_import_note_tag`).
- **A system header is believed only as it is installed.** When the entry
  reads it with a file of the package, or a define that is more than a name or
  a whole number, the package could redefine the words its annotations are
  written in, so each memory fact in it needs the package's own C as above
  (`c_import_note_system`, `c_import_note_define`).
- **An override states no memory fact and no type**
  (`c_import_memory_override`, `c_import_abi_override`).

`nish c-import --sync` writes the same modules for an editor, by the same
code, and edits one file, the `tsconfig.json` beside the `package.json`. It
adds only the `"c:*"` entry of `paths`, and leaves a file it cannot edit
that way alone ("the `"c:*"` entry" checks). A build never reads that file.

## Accepted limits

These follow from running clang on a header the attacker wrote, and are the
same as running `clang` on that header by hand. Each is accepted, not fixed.

- **CI-A1 (Low). An `#include` reads any file the user can.** The header can include any
  path (`#include "/home/user/.ssh/id_ed25519"`). Nothing of it reaches the
  module: only declarations clang parsed are written, by name. `-I` widens
  which files a relative `#include` finds, to the directories the caller
  names, and `--include` which of the files read are bound; an absolute
  `#include` needed neither. It can reach
  the terminal, in clang's errors when the file is not C (CI-4).
- **CI-A2 (Low). clang runs with no timeout.** A header can make the preprocessor work for
  a long time (deep macro expansion, many includes). The command waits for
  clang as `nish build` waits for its toolchain; the user stops it.
- **CI-A3 (Low). The cap applies after clang has written.** `readCapped` and
  `openDump` check the size of each stream's file before reading it, so the
  command never reads more than the cap (or 16 MiB, 64 MiB for a C++ header, when that is more) of a
  stream it reads whole, 16 times the cap of the header's AST, or 16 times the
  cap (or 256 MiB, 1 GiB for a C++ header, when that is more) of a macro probe's,
  but clang has already written the whole stream to the
  scratch directory, which `scratchBeside` removes afterwards. A header that
  expands to gigabytes fills the disk beside `-o` for the length of the run.
- **CI-A4 (Low). A hostile overrides file can make a binding wrong.** What it
  decides is which functions and variables are bound (`allow`) and which C
  signature a macro has (`macros`). Clang checks that the macro fits the
  signature, but a macro that casts its arguments fits a wrong one too, and
  then reads what the program passed as something else. No fact about memory
  comes from the file (`refuseFunctions`, `claimsMemory`). Review it with the
  header beside it.
- **CI-A9 (Low). The header's ownership marks are trusted.** A handle class
  closes its object with the function the header marks `ownership_takes`. A
  header that marks the wrong function makes a program free an object the
  wrong way, as a wrong prototype makes it call one the wrong way. The
  companion likewise compiles the header's macros and static functions, which
  run when the program calls them, as the linked library's code does. One the
  header marks `__attribute__((constructor))` runs at program start, called or
  not.
- **CI-A10 (Low). A C++ header is trusted for what C++ does not say.** A
  function that keeps the `const char *` or the reference it is given past the
  call reads freed memory later, as it would from a C++ caller that let the
  object go; the header has no word for it, so the function is bound. A
  destructor, a constructor and the header's inline code run in the program,
  as the linked library's code does. A program must not import two headers of
  one file name: their shims define the same symbols (`cppPrefix`) and it does
  not link.
- **CI-A11 (Low). The header's `nish:tag` annotations are trusted.** An
  annotation that names the wrong value makes a read take one member's bytes
  for another's, a pointer included, as a wrong prototype would. A tag whose
  value names no member panics (`ffi-tag`) and is never read as one. Any header
  the import reads may carry an annotation, as it may an ownership mark; the
  overrides file cannot state one.
- **CI-A12 (Low). The header's memory annotations are trusted.** A header that
  annotates the wrong count makes C read or write past a buffer, as a wrong
  prototype would. What the command can check, it does: a `nish:` word it does
  not know, one that names no parameter, one on a type it cannot describe, and
  a count on a pointer that may be null are refused (`tests/c-import/notes.h`
  and its `notes.refusals.json`). So is a nullability mark an attribute macro
  hides from clang 18 (`macroHides`). The header is read with the flags its
  entry and `nish.link` name and none that `scripts/build.sh` adds, so one that
  declares something else under `NDEBUG`, `__OPTIMIZE__` or `__wasi__` is bound
  as it reads without them.
- **CI-A13 (Low). Compiling a package runs clang on it, linked or not.**
  `nish main.ts` without `--link`, and `nish c-import --sync`, start clang on
  the header a repository's `package.json` names, with that repository's include directories and
  defines, on the C of its `nish.link.sources` when that header states a memory
  fact, and `pkg-config` when it is named. Neither runs the repository's
  code, but CI-A1 and CI-A2 then hold for compiling it. A program with no `c:`
  import starts neither.
- **CI-A14 (Low). The C that backs a header's claim is not read for it.** The
  build checks that a file in `nish.link.sources` defines the function, not
  that it keeps to the count the header states. That is CI-A12 for the
  package's own C, which already runs with the program's rights.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| CI-1 | Low | `src/tools/c-import/c-import.ts` (`readTypedef`, `resolve`) | A typedef declared again as itself (`typedef T T;`, which C11 allows) was stored over the first, so following `T` led back to `T` until a depth cap of 32 stopped it, and every function using `T` was listed as not bound. | **Fixed** before the command shipped: the first declaration is kept, so a typedef names only earlier ones and following them ends; the depth cap is gone. Before, `c-import: every tests/c-import header writes its golden module` listed `f6: returns a typedef chain deeper than 32`; after, `f6` is `declare function f6(): i64`. |
| CI-2 | Low | `src/tools/c-import/c-import.ts` (`cImport`, `unsafePath`) | Only the header's resolved path was checked, and only for a quote, a backslash and a newline, but the overrides and output paths are also written into the module's first comment lines: a newline or U+2028 in either began a line of code in the generated module. | **Fixed** before the command shipped: every path is refused when it holds a quote, a backslash, a control byte, U+2028 or U+2029, before clang runs. Before, `c-import: ${what} is refused before clang runs, and nothing is written` wrote the module; after, each case exits 1 and writes nothing. |
| CI-3 | Low | `src/tools/c-import/c-import.ts` (`readFunctionOverrides`, since removed) | `"return": "nullable"` (or `"nonnull"`, or `owned`) on a function that returns no pointer was accepted and ignored, so an override file that no longer matched its header was not caught. | **Fixed** before the command shipped: it is refused, naming the function. Before, `c-import: the override file { "functions": { "db_close": { "return": "nullable" } } } is refused` exited 0; after, it exits 1 with `` `db_close` does not return a pointer``. |
| CI-5 | Medium | `src/tools/c-import/c-import.ts` (`resolve`, `emit`) | A parameter or result type clang spells with an `__attribute__` or `typeof` was listed as not bound with clang's spelling quoted, and that spelling carries an attribute's string argument as written: `int __attribute__((btf_type_tag("*/ export const pwned = 1 /*"))) *p` closed the not-bound comment and put a line of code into the generated module. | **Fixed** before the command shipped: a declaration with an attribute, a `typeof` or an unnamed type is listed with a fixed reason and no spelling, and `reportLine` (then named `commentSafe`) replaces any report line that holds `*/`, `/*` or a line break with its name and a fixed reason. Before, `attrs.h`'s `tagged` wrote `export const pwned = 1` into the module; after, `c-import: every tests/c-import header writes its golden module` pins `tagged: declared with an attribute the generator cannot read`. |
| CI-6 | Medium | `src/tools/c-import/c-import.ts` (`emit`, `functionDecl`, `decideNames`, `whyNotClass`, `readEnum`) | Names were copied into the module as clang gave them, and clang accepts `$` and Unicode letters in an identifier: a function `pаss` with a Cyrillic `а` was declared under a name that reads as `pass`, a struct `wіdget` became `declare class wіdget`, and `get$value`, a field `$bad` and an enumerator `MODE_$B` were written as they stood, so a header could put look-alike or bidirectional-control names into a module that is read as reviewed code. | **Fixed** before the command shipped: every string taken from the header, the overrides or the command line is written through `Importer.word`, which checks it with `emittable` as an identifier, integer, string body or comment line, and the same check before a declaration is chosen lists it as not bound (`its name is not an ASCII identifier`). Before, `hostile.h` wrote `declare function get$value(x: i32): i32`, `declare function pаss(x: i32): i32`, `declare class wіdget`, `$bad: i32` and `export const MODE_$B: i32 = 1`; after, `c-import: every tests/c-import header writes its golden module` pins each listed and only `use_box(b: CPtr)` and `MODE_A` written. |
| CI-7 | Medium | `src/tools/c-import/c-import.ts` (`readDefine`, `emit`) | A string macro was copied when its body was one literal with no backslash, whatever bytes it held, so `#define SNEAKY "admin<U+202E>txt.exe"` put a right-to-left override into a Nish string literal, which an editor shows reversed (`adminexe.txt`). | **Fixed** before the command shipped: a string body is copied only when every byte is printable ASCII (0x20 to 0x7e) with no `"` or `\` inside, checked by `emittable` when the macro is read and again when it is written. Before, `hostile.h` wrote `export const SNEAKY: string = "admin\u202etxt.exe"` (the byte itself) and `export const CAFE: string = "café"`; after, both are listed as `a string the generator does not copy (escapes, pieces, or bytes that are not printable ASCII)` and only `GREETING` is written. |
| CI-8 | Low | `src/tools/c-import/c-import.ts` (`readFunction`, `attrWhy`, `readDefine`) | Only a function's first declaration was read, so `int f(int); int f(int) __asm__("g");` bound `f` though the linker resolves it as `g`, and the same held for `alias` and `overloadable`; and a macro's name was cut at the first byte that is not an identifier byte, so `#define INT_MAX$X 0` in a header that includes `<limits.h>` was read as `INT_MAX` and exported a constant the header itself never defines. | **Fixed** in review: every redeclaration's attributes and type are read and refuse the function as the first's would, and a macro's name runs to a space, tab, `(` or the line's end and is listed when it is not an ASCII identifier. Before, `attrs.h` wrote `declare function late_label(x: i32): i32`, `late_alias` and `over`, and `hostile.h` wrote `export const INT_MAX: i32 = 2147483647`; after, `c-import: every tests/c-import header writes its golden module` lists each as not bound (`declared with an asm label or alias, so its symbol is not its name`, `declared overloadable, so clang mangles its symbol`, `INT_MAX$X: its name is not an ASCII identifier`). |
| CI-9 | Low | `src/tools/c-import/c-import.ts` (`readTypedef`, `readEnum`, `readFunction`) | A typedef or function declared again kept only what its first declaration said, though clang puts an attribute on the declaration that spells it, and an enum declared again was read as a new one: `typedef T T __attribute__((aligned(16)));` after `typedef long long T;` left `T` unmarked, so a struct with a `T` field was bound as a `declare class` whose layout is not the C one; and `enum high;` after the definition replaced the enum with an empty one, so every parameter of type `enum high`, those declared before it included, was bound as `i32` though the enum is unsigned. | **Fixed** in review: an `aligned` on any declaration of a typedef marks it, an enum declaration with no enumerators names the enum already read, and a later `returns_nonnull` marks the function. Before, `layout.h` wrote `declare class la` and `declare function use_la(v: la): i32`, and `enums.h` wrote `take_high(h: i32)` and `take_high_again(h: i32)`; after, `c-import: every tests/c-import header writes its golden module` pins `struct la: field \`a\` is a typedef with its own \`aligned\` attribute`, `use_la(v: CPtr)` and both functions taking `u32`. The mark is not ordered: a struct declared before the `aligned` redeclaration, which clang lays out with the typedef's natural alignment, is listed as not bound too. That over-refusal is accepted, since it fails closed (the struct stays a `CPtr`). |
| CI-4 | Low | `src/tools/c-import/c-import.ts` (`readHeader`, `readMacros`) | A header clang refuses has clang's errors printed to stderr as clang wrote them, so a header that puts escape bytes into an `#error` line writes them to the terminal. | **Open, accepted.** The same text running clang on the header prints; the module is not written. The text can include lines of any file the header `#include`s (see [Accepted limits](#accepted-limits)). |
| CI-10 | Low | `src/tools/c-import/c-import.ts` (`cImport`, `losesHeader`) | `-o` is compared with the header, the overrides file and the `--include` paths by resolved path, not by file, so an `-o` that is a hard link to the header, the overrides file, an `--include` file or a header inside an `--include` directory, kept where no `--include` path covers it, passes, and the file both names share is overwritten. | **Open.** The command line has to name the link, and the same `-o` can already name any file no guard covers. Untested: no check runs `nish c-import` on such a link. |
| CI-11 | Low | `src/checker/variadic.ts` (`checkVariadicArguments`) | A variadic function with no `format` attribute (`fcntl`, `curl_easy_setopt`, `curl_easy_getinfo`) is held to the types of `CVarArg` and no more, because no header says what each argument is. A `string` passed where C writes, `curl_easy_getinfo(h, CURLINFO_RESPONSE_CODE, text)`, compiles, and C writes over the text. The same holds for how many arguments a `scanf` call passes and the size of what each one points to; for a format parameter that is not a `string` (C's `char *` without `const`, or `wchar_t *`); for a format the header marks `gnu_printf` or `gnu_scanf`, which clang 18 does not list, or with a kind nish does not know (`printf0`, `kprintf`, `strfmon`); for a `scanf` mark whose first argument is 0, whose format is bound as a plain `string` with no line saying so; for a format parameter a header annotates as a buffer, which drops the mark; for a variadic function that keeps a `string` pointer after the call (`CURLOPT_POSTFIELDS`), which needs a `CPtr` to memory the program holds; for a hand-written declaration that leaves `CFormat` off, whatever another module's says; for the NULL that ends the arguments of `execl`, `execlp` and `execle`, which no argument spells and whose absence is not reported; and for a library's variadic function declared by hand with a fixed arity and nowhere else. | **Open.** The call is as trusted as any hand-written `declare function`; wrap such a function in one with fixed parameters. |
| CI-A1 | Low | the header's `#include` | A header can include any file the user can read; nothing of it reaches the module. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A2 | Low | clang's run | A header can make the preprocessor work for a long time, and clang has no timeout. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A3 | Low | `readCapped`, `openDump` | The size cap applies after clang has written the whole stream to the scratch directory. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A4 | Low | `readOverrides` | A hostile overrides file can leave a function out or give a macro a wrong C type. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A5 | Low | `callbackEntry` | The guard knows a registration of the function is in flight on the thread, not which one. Untested. | Accepted: [A Nish function C calls back](#a-nish-function-c-calls-back). |
| CI-A6 | Low | a callback's `CPtr` arguments | C's arguments are trusted. | Accepted: [A Nish function C calls back](#a-nish-function-c-calls-back). |
| CI-A7 | Low | `callbackEntry` | On `wasm32` the depth counter is a plain global, so the thread half is not checked. Untested. | Accepted: [A Nish function C calls back](#a-nish-function-c-calls-back). |
| CI-A8 | Low | `nish_init` | A C host that never calls `nish_init` is not checked. | Accepted: [A C host links a Nish library](#a-c-host-links-a-nish-library). |
| CI-A9 | Low | the header's `ownership_takes` marks | The header's ownership marks are trusted. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A10 | Low | a C++ header | A C++ header is trusted for what C++ does not say. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A11 | Low | the header's `nish:tag` annotations | The header's word for which member of a union is live is trusted. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A12 | Low | the header's `nish:count`, `nish:size`, `nish:string` and `nish:out` annotations | The header's word for a buffer's length is trusted, and an unannotated `const char *` takes any length the caller states. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A13 | Low | `src/driver/c-modules.ts` (`writeCModule`) | A compile that links nothing still starts clang, and `pkg-config`, on what a package's `nish.cImports` names. | Accepted: [Accepted limits](#accepted-limits). |
| CI-A14 | Low | `src/driver/c-modules.ts` (`checkClaims`) | A memory annotation is checked against where the function is defined, not against what it does. | Accepted: [Accepted limits](#accepted-limits). |
