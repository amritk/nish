# Security record: a package's C link

The record of `nish.link` (WP66 S7,
[wp66-c-headers.md](https://github.com/amritk/nish/blob/main/docs/wp66-c-headers.md)):
a `package.json` names C `libraries`, each passed to the linker as `-l<name>`,
and C or C++ `sources`, each compiled with clang beside the runtime, for
`nish run` and `--link`. WP99 S11 added the rest of what a C library's own build says:
`pkgConfig`, `includeDirs`, `defines`, `libraryDirs`, `staticLibraries`,
`objects`, `frameworks` and `rpath`. A dependency's link takes effect only once
the root package's `nish.link.dependencies` grants it that entry, as WP40
grants a capability.

It says what the check covers, what it cannot reach, and the test that pins
each property. It is written with the code rather than after an audit.

Anchors are function names in the files below at the squash merge of the pull
request that adds `nish.link` (part of #1793), and at that of #2802 for the
keys WP99 S11 adds.

**Result.** What a `package.json` puts on the clang command line is a name
from an allowlist of characters, the real path of a `.c`, `.cpp`, `.cc`, `.a` or `.o` file
inside that package, the real path of a directory, a define whose name is a C
name, or a run path. Each is one argument behind a flag Nish wrote, so nothing
the manifest writes becomes a flag. What `pkg-config` prints is held to the
same rules, word by word (PL-11). A dependency adds nothing the root
does not name, entry by entry, for the one directory the root resolves the package's
name to, and a key the reader does not know is refused
rather than skipped. The run cache key holds the link set, each source's
bytes and every file `clang -M` lists for the compile of that source, so a
changed source, or anything it `#include`s, links again. Each property, PL-1
to PL-6, PL-11, PL-12, PL-14 (C in a page), PL-15 (C++) and PL-16 (Rust), names the tests that pin it; a claim with no test beside it is stated
from the code alone. Two findings were fixed before merge (PL-F1 and PL-F2,
Low), and one after it (PL-F3, Medium). Five limits are accepted: PL-7 (the C runs with every power the
program has), PL-8 (`-l` takes whatever the linker finds), PL-9 (a
source's `#include`s are not confined), PL-10 (a file `clang -M` does not
list is not in the run cache key) and PL-13 (`pkg-config` is the one on the
user's `PATH`, configured by the user's environment).

`readLinkSet` runs on every compile that emits IR, so the link diagnostics
(NL3059, NL3060, NL3061) are reported by a compile to IR and by `--json` as
well as under `nish run` and `--link`. `--fix`, `--emit-ast`, `--emit-ts` and
`--emit-checked` stop before it and link nothing.

## Scope

| File | Functions |
| --- | --- |
| `src/driver/manifest.ts` | `manifestNish` (the `link` key), `manifestLink`, `manifestReadLinkObject`, `manifestReadLinkList`, `manifestReadLinkGrants`, `manifestLinkProblem` and the check it picks for each list (`manifestLinkFileProblem` with `manifestLinkSuffixes` and `manifestLinkEndsIn`, `manifestLinkDirProblem`, `manifestLinkDefine`, `manifestLinkRpath`, `manifestLinkLibrary`), `manifestLinkPathProblem`, `manifestLinkOutside`, `manifestPrintableAscii` (NL3059, NL3060) |
| `src/driver/link-inputs.ts` | `pkgConfigFlags`, `askPkgConfig`, `isStaticLibrary`, `isObjectFile` |
| `src/driver/compilation.ts` | `rootPackageDirFor`, `dependencyLabel` |
| `src/compile.ts` | `readLinkSet`, `readDependencyLinks`, `linkPackages`, `refuseUngranted` (NL3061), `addLinkRequest`, `linkEntry`, `linkDirectory`, `addLinkFile`, `addPkgConfig`, `linkPlace`, `readLinkIncludes`, `linkProgram` (the `--link-*` arguments) |
| `src/driver/run-cache.ts` | `LinkSet`, `LinkSource`, `makeRulePaths`, `linkSetLines`, `addDirectoryLines`, `runCacheKey` |
| `scripts/build.sh` | `--link-lib`, `--link-source`, `--link-depends`, `--link-include`, `--link-define`, `--link-std`, `--link-host-imports`, `--link-dir`, `--link-prebuilt`, `--link-framework`, `--link-rpath`, `--link-file`, `--c-heap`, `is_cxx`, `depends_cc`, `source_cc`, `cxx_lib`; for a page, `run_page_link`, `link_page_c`, `check_page_c` |
| `runtime/page-libc.c` | what a page's C stands on: `_initialize`, the heap (`malloc` and its family), the answers for the console, the clock and the environment, one-thread `pthread_*` and `sem_*` |
| `runtime/page-libc/check.mjs`, `runtime/page-libc/*.h` | the check of what a page's C imports; the declarations of `pthread.h` and `semaphore.h` |

## What the check covers

### PL-1: a library name is never a flag

`manifestLinkLibrary` accepts 1 to 255 characters of
`[A-Za-z0-9_][A-Za-z0-9_.+-]*`: a first character that is not `-`, and no
`,`, `=`, `/`, space or quote, so `-Wl,…`, `-shared` and `-fplugin=…` are all
NL3060. `scripts/build.sh` checks the name again (without the length cap)
and refuses one starting with `-` before it writes `-l<name>`, so a caller
other than the compiler cannot pass a flag either; its bracket ranges follow
the shell's locale, so its set is not claimed to equal the compiler's, only
that it is never a flag. The
length cap refuses a longer name; it never truncates one into another.

A name in `libraries` reaches the linker: the program that calls a symbol
only a test-built shared library defines links with the entry and does not
link without it.

Tests: `link/pkg_link_flag_library` (expected.err `` `-Wl,-rpath,/tmp` is not a library name ``);
`package-link: a library named in \`libraries\` is passed to the linker, and without it the link fails on the unresolved symbol`.
The length cap and the refusal of a leading `.` or `+` are stated from the
code; no test provokes them.

A `frameworks` entry and a `pkgConfig` entry are names under the same
allowlist. A `pkgConfig` name that ends in `.pc`, in any case, is refused as
well, because `pkg-config` opens such a name as a file (pkgconf 1.8.1 opens
`evil.PC`). A `defines` entry is a C name, alone
or before `=` and a value of printable ASCII, so `-D` is always followed by a
name; the value is one argument whatever it holds, so a blank, a quote or a
`-` in it starts no flag. An `rpath` entry is `$ORIGIN`, a path under
`$ORIGIN/` or an absolute path, with no other `$`, no `:` (which would start a
second entry), no `,` and no backslash; it is passed by `-Xlinker`, which
splits nothing, not `-Wl,`. An absolute run path, or one that climbs with
`..`, is the root's own to write, and a dependency's is an ask the root must
grant word for word (PL-3).

Tests: `link/pkg_link_frameworks_refused`, `link/pkg_link_pkg_config_refused`,
`link/pkg_link_pkg_config_case_refused`,
`link/pkg_link_defines_refused`, `link/pkg_link_rpath_refused`;
`link/pkg_link_flags` (a define whose value holds a blank and quotes reaches
the C as written).

### PL-2: a source path stays in its package

`manifestLinkFileProblem` refuses a source that is empty, holds a
character outside printable ASCII (PL-F1), is absolute, starts with `-`,
holds a backslash, climbs out with `..`, or does not end
in `.c`, `.cpp` or `.cc` (NL3060; `manifestLinkSuffixes` is the whole list, so
`.cxx`, `.C` and `.mm` are refused).

`addLinkRequest` then resolves each granted
entry (every one of the root's) with `realpathSync` and
refuses it (NL3060) unless the real path sits under the package's own real
directory. A symbolic link written inside the package cannot carry a source
out of it. `scripts/build.sh` takes a source only as an absolute path to an
existing `.c`, `.cpp` or `.cc` file; an entry that ends in one of those but resolves to a directory
passes NL3060 and is refused there (exit 2).

Tests: `link/pkg_link_source_escape` (`..`), `link/pkg_link_source_absolute`,
`link/pkg_link_source_backslash`, `link/pkg_link_source_not_c`,
`link/pkg_link_source_cxx` (`c/add.cxx`),
`link/pkg_link_source_nonascii` (the escape `"c/\u00e9.c"`),
`link/pkg_link_source_nonascii_raw` (a raw UTF-8 `é`),
`link/pkg_link_source_control` (`\u0001`), `link/pkg_link_source_nul`
(`\u0000`);
`package-link: a granted source that is a symbolic link out of its package is refused, and nothing runs`.
The empty path and the leading `-` are stated from the code; no test
provokes them.

A `staticLibraries` or `objects` entry is held to the same rules under `.a`
and `.o`, by its real path (`addLinkFile`). Its first bytes are read too. A
linker takes a file it does not recognise for a linker script, which can name
any file or library, so an entry that is not an `ar` archive (or a macOS
universal file), or not a relocatable object, is NL3060. A thin archive holds
the paths of its members rather than the members, and is refused with them.

An `includeDirs` or `libraryDirs` entry may be outside the package, because a
library's build often is (`/opt/x/lib`). It then has to say so: one that is
absolute or climbs out with `..` goes where it says, which the root wrote for
itself or granted a dependency word for word. One that reads as inside the
package must resolve inside it, so a symbolic link cannot make the grant mean
another place (`linkDirectory`). `-I` and `-D` are given to that one package's
sources and to no other source, the runtime included (`LinkSource.flags`).
A source two packages name is compiled once, so one named again with other
`-I` or `-D` is NL3060 (`LinkSet.addSource`): neither package's flags win.

Tests: `link/pkg_link_static_libraries_refused`,
`link/pkg_link_objects_refused`, `link/pkg_link_include_dirs_refused`,
`link/pkg_link_library_dirs_refused`; `link/pkg_link_flags` (the root and a
dependency each compile with their own `inc` and `SCALE`);
`link/pkg_link_source_twice`; `package-link: a header and a shared library in a
directory outside the package are found by the link, …`; the four
`package-link: … a symbolic link out of the package, is refused` checks.

### PL-3: a dependency links only what the root grants

A dependency's `nish.link` is read from each package the program loaded a
module of, as `linkPackages` lists them: a module whose file sits under a
package directory names that package, read once per real directory, so two
packages of one name are read as two. A file that two packages reach through a
link names both, whichever import came first
(`link/link_same_name_linked_file`). A module
outside any package directory names none, so no manifest is read for it, which
fails safe: a package that is not read adds nothing to the link. The root's
`nish.link.dependencies.<name>` is for the directory the root itself resolves
`<name>` to (`rootPackageDirFor`), and for no other package of that name; a
name the root cannot resolve grants nothing (PL-F3). A grant's key may be a
path, such as `pkg_app/node_modules/pkg_http`: it resolves from the root like
any other name, and lets that nested package link its C. This is intended, as
only the root manifest writes it and it names one directory. A directory the root
resolves two granted names to takes the grant under the package's own name
first, then the first written, the order `Compilation.grantOf` takes for a
capability; the lockfile, which holds no link entry, keys its rows by the
same directories (CAPS-22 in [capabilities.md](capabilities.md)). Each library and each
source a package names that its grant does not also name is NL3061, written at
the entry, and for a package that is not the root's own the message names both
directories. A grant of a source but not a
library refuses the library. Only the root may grant: `dependencies` inside a
dependency's `nish.link` is an unknown key (PL-4). A dependency that calls
its C still needs the WP40 `ffi` grant (`capabilities.md`). The two grants
are separate.

Tests: `link/pkg_link_ungranted` (an ungranted source),
`link/pkg_link_dep_library_ungranted` (a source granted, the library it also
asks for not); `link/pkg_link_dep_granted` (the granted link runs);
`link/link_same_name_relative`, `link/link_same_name_nested` and
`link/link_same_name_unresolved` (another package of a granted name);
`link/link_same_name_alias` (one the root grants by its own name for it);
`link/link_same_name_path_key` (one the root grants by a path). That a
dependency's own `dependencies` key is refused is stated from the code.

`refuseUngranted` runs over every list `linkKeys` names, so each key of
WP99 S11 is asked of the root in the same words. A grant matches an entry's
text and nothing wider: a granted `libraryDirs` of `lib` does not cover
`../lib`, and a granted `pkgConfig` name covers what that name prints and no
other name. Tests, one for each key: `link/pkg_link_dep_pkg_config_ungranted`,
`link/pkg_link_dep_include_dirs_ungranted`,
`link/pkg_link_dep_defines_ungranted`,
`link/pkg_link_dep_library_dirs_ungranted`,
`link/pkg_link_dep_static_libraries_ungranted`,
`link/pkg_link_dep_objects_ungranted`,
`link/pkg_link_dep_frameworks_ungranted`,
`link/pkg_link_dep_rpath_ungranted`; and `link/pkg_link_dep_outside_ungranted`
(directories outside the dependency, with ones inside it granted).

### PL-4: the reader fails closed

`manifestReadLinkObject` reads the ten lists `LinkRequest.list` knows and, for
the root only, `dependencies`. Any other key is NL3059, as is a value of the wrong
type, a repeated key or a repeated package. A package name under
`dependencies` that is not printable ASCII is NL3060 (PL-F1). A dependency `nish` field the reader
cannot parse at all is refused when its `package.json` mentions `link`
anywhere. Read as "nothing linked", it could hide a request. No count or
length cap drops a distinct entry: each refused entry is its own diagnostic,
except that a value that is not an object, a repeated key or a repeated
package refuses its whole object with one diagnostic and links nothing from
it.

A known leniency: `manifestReadList` on its own steps over a missing comma
(`["a" "b"]` reads as two entries) and a trailing one (`["a",]` as one). It
is reached only through `manifestNish`, which first checks the whole manifest
with `manifestMalformedAt`: a manifest that is not JSON is refused where it
breaks when it spells `nish` or holds a `\u` escape, the root's as NL3036 and
a dependency's as NL3059 (`` `package.json` stops being JSON here ``), the
latter only when its text also spells `link`. Each entry it reads is then
checked on its own, so the leniency adds no entry the text does not spell. A
new caller that reads a list without that check would inherit it.

Tests: `link/pkg_link_unknown_key` (`linkerFlags`), `link/pkg_link_wrong_type`,
`link/pkg_link_repeated_key`, `link/pkg_link_repeated_package`,
`link/pkg_link_dep_unreadable` (a dependency `nish` field that is an array
and mentions `link`), `link/pkg_link_dep_list_not_json` (a dependency's list
missing its comma), `link/pkg_link_dep_key_nonascii` (a granted package name
spelled `"pkg_m\u00fcl"`), `link/pkg_link_dep_source_collision` (the grant
`"c/\u00e9.c"` against the ask `"c/\u00ea.c"`; its expected.json pins both
refusals, the grant's in the root `package.json` and the ask's in the
dependency's). That no cap
drops an entry is stated from the code.

### PL-5: SQLite is one entry of the same set

`LinkSet.sqlite` is the standard library's built-in entry. It is set from
the IR exactly as before (`anyCallsSqlite`), and its objects and cache
fingerprint are unchanged, so `nish/sqlite` programs link as they did. A
package cannot ask for it or turn it off through `nish.link`.

It stays a flag, not a `libraries` entry, on purpose. SQLite is compiled from
the amalgamation in `runtime/sqlite/` and cached as objects keyed by those
files, not found by `-lsqlite3` on the system search path, so a `libraries`
entry would change which file is linked (PL-8). It is chosen by what the
program calls, not by a manifest, so no grant reviews it and no package may
remove it.

Tests: the existing `sqlite-link:` checks in `tests/run.js`.

### PL-6: the run cache key holds the link set

`linkSetLines` adds one `link-library` line per library, one
`link-source <length> <path> <fingerprint>` line per source, and one
`link-include <length> <path> <fingerprint>` line per file `clang -M` lists
for the compile of a source, to the key `runCacheKey` hashes. `readLinkIncludes` asks
`scripts/build.sh --link-depends` for that list: clang's `-M` make rule for
the source, under the same profile, CPU and flags the link will compile it
with, so headers, `.inc` files, an included `.c` file and system headers are
all in it, wherever they live, by name or not. What clang does not list is
not keyed (PL-10). `makeRulePaths` reads the rule, undoing clang's escapes
(`\#`, `$$`, a backslash run before a blank). A list that cannot be had (the
preprocessor fails) or read (no rule, or a path that is not absolute), or
that names a file that cannot be read, sets `includesUnlisted`, and
`cachedBinary` then links again on every run rather than trust a key that
misses a file. Clang lists a backslash in a directory name as `/`, so a
package under such a directory links on every run. A
program whose IR is unchanged but whose source, an included file or library
list changed is a miss and links again.

Tests: `package-link: \`nish run\` links the package's own source and library, and a change to the source alone links again`;
`package-link: a change to a header the linked source includes, and nothing else, links again`;
`package-link: a change to a \`.inc\` file, or a \`.c\` file, the linked source includes, and nothing else, links again`.
`package-link: \`nish run\` links again after a change to a C++ source, and to a header it alone includes`
is the same of a C++ source, whose rule is `clang++`'s.
`package-link: under a directory named with \`#\`, \`$\` and a blank, an unchanged run is a hit and a change to the included header alone links again`
pins the escapes;
`package-link: under a directory named with a backslash, which clang lists as \`/\`, every run links afresh, so a change to the included header takes effect`
pins the unreadable name.
With `addInclude` disabled, the second, the third and the one of `#`, `$` and
a blank fail, and the first and the last pass.
That a changed library list is a miss, and that an unlisted source links on
every run, are stated from the code.

The keys of WP99 S11 add a line each, with the length of every word so that no
two lists read alike: the `-I` and `-D` of each source (`link-flag`), the path
and hash of each archive and object (`link-prebuilt`), the frameworks and the
run paths. For each library directory the key holds the hash of its list of
names (`link-dir`) and the hash of every file there that a named library could
be, `lib<name>.so`, `.a`, `.dylib` or `.tbd` (`link-dir-library`), so a library
rebuilt in place is a miss, and so is one that appears and shadows another.
`pkg-config` is asked again on every `nish run`, and what it prints is keyed as
the entries it stands for.

Tests: the six `package-link: a change to …, and nothing else, links again`
checks on a static library, an object, a library in a `libraryDirs` directory,
a header in an `includeDirs` directory, a define, and what `pkg-config` prints;
`package-link: a program that needs an archive, … and an unchanged run is a hit`.
That a changed run path or framework is a miss is stated from the code.

### PL-11: `pkg-config` runs for a granted name, and its answer is checked

`addPkgConfig` runs `pkg-config --cflags --libs <name>` with no shell, one name
at a time, for a name the root wrote or granted. It runs only for `nish run`
and `--link`: a compile to IR, `--json` in an editor, starts no process a
manifest names. Its output goes to a scratch file in the run cache's private
directory.

`pkgConfigFlags` splits the answer as `pkg-config` quotes it and takes four
kinds of word: `-I` and `-L` with an absolute directory of printable ASCII,
`-D` with a define and `-l` with a library name, the last two under the rules
of PL-1. Any other word refuses the whole answer (NL3060), so `-Wl,…`,
`-pthread`, `-framework`, a bare file path or a flag a later `.pc` file adds is
never passed on and never dropped. The one thing dropped is a checked `-I` or
`-L` whose directory does not exist, which a C compiler ignores too. `nish run`
asks and looks again every time, so one created later is used. A `pkg-config`
that is missing or fails refuses the link.

Tests: the ten `package-link: \`pkg-config\` answering … is refused, and nothing runs`
checks; `package-link: a \`pkg-config\` that fails refuses the link, and nothing runs`;
`package-link: a directory \`pkg-config\` names that does not exist is left out, and the program links and runs`;
`package-link: a compile to IR does not run \`pkg-config\``. A missing
`pkg-config` is stated from the code.

### PL-12: a link refuses a key it cannot use

The compiler refuses every entry of every key for a wasm link; a link that is
not for macOS refuses `frameworks`, and a Windows one refuses `rpath` (NL3060, `linkEntry`).
Two things are left out of a link without a word: a directory `pkg-config`
names that does not exist (PL-11), and the `includeDirs` and `defines`, its own
or from `pkg-config`, of a package with no `sources`, which have nothing to
apply to. A compile that does not link takes every key, so a macOS package can
be checked on Linux.
`scripts/build.sh` refuses the same again for another caller (exit 2), except
that a page (`wasm` and `wasm-host`) takes C, which is PL-14, and refuses C++
(PL-15).

Tests: `link/pkg_link_wasm_refused` and the ten `package-link: a wasm link
refuses …` checks; `package-link: a Windows link refuses \`rpath\``;
`package-link: a link that is not macOS's refuses \`frameworks\`, and a compile to IR takes it`.
What a macOS link is handed is checked with a stand-in compiler, not a Mac:
`cross_link: scripts/build.sh on macOS hands the link a package's framework, …`.

### PL-14: C in a page has the page's power and no more

`scripts/build.sh --profile wasm` and `--profile wasm-host` take sources,
include directories, defines, a C standard and prebuilt wasm (`--link-source`,
`--link-include`, `--link-define`, `--link-std`, `--link-prebuilt`, or the same flags in a
`--link-file`), and `--link-lib` for `m`, `c` and `pthread`. Those three are in
the C library every such page links, so a name adds no other library; one on
its own still makes the page a page with C, with that library, a 1 MiB stack,
and the need for a sysroot and for `node`, which runs the check below. Every
other `--link-` flag is refused (exit 2), but `--link-depends`, which links
nothing and lists what a page's C reads, by the flags it is compiled with.

The C is compiled against the user's WASI sysroot, and what it asks a WASI
host for is answered by `runtime/page-libc.c` or refused, so the page imports
nothing for it.

`runtime/page-libc/check.mjs` reads the import section of the linked module and
fails closed: an import that is neither `nish.panic` nor declared by the
program's own IR is refused by its name, a WASI call it has never heard of
included, and so is a module it cannot read; the module is then removed.

The one C whose imports count as the program's, by their names, is the
companion file `nish c-import` wrote for a `c:` import (WP99 S12). The compiler marks it with
`--link-host-imports`, which must name the source it follows, and its imports
are the ones the header declares. Other C that asks for one of those same names
passes too, and gets the same function. `--link-std`, which the compiler passes
for a companion, takes lower-case letters, digits, `:` and `+` alone: see
[c-import.md](c-import.md#a-module-the-build-writes-from-a-manifest). C a
package names in `nish.link` is never marked, whatever its first line says.

The answers in `runtime/page-libc.c` give nothing of the user's: output is
counted and dropped, the clock and random bytes answer an error, the
environment is empty, and `exit` traps.

`nish --emit-link <file>` writes the `--link-file` a page's build is given. It
goes through the same `readLinkSet` as a native link: a dependency's entry is
written only when the root grants it (NL3061), and the path checks of PL-1 to
PL-3 come first. A key that names native code is refused (NL3060), and so is an
argument holding a line break, which the one-argument-a-line file would split
in two. A refused program writes no file, and a page with something to link and
no `--emit-link` is refused (`tests/page-c/calls.js`).

The loader calls the module's `_initialize` before any export when the program
links C, so a linked source's constructors run at load, with PL-7's powers.

Four things the check does not claim:

- C and Nish share one memory. A stray write in C can change Nish's data and the
  arena, as it can natively (PL-7); the browser's sandbox is what holds the page.
- An import the program's IR declares is the page's, and C that declares the
  same one can call it.
- C that marks a function `export_name` adds an export to the page. The loader
  calls none it does not know.
- The heap keeps its header beside each block and checks only that a freed
  block is in use. It finds a second `free` of a block whose memory has not been
  handed out again, and no overflow.
  Its size is `--c-heap`; `malloc` answers null when that is spent, and a spent
  stack traps, being below everything else in memory.

Tests: `node tests/run.js page-c` (each refusal by name, the traps, the heap
at its limit, the stack's size and place, what `--link-depends` lists, and that
the page has no import).

### PL-15: a C++ source is one more file the same grant names

A `.cpp` or `.cc` entry of `sources` reaches a link the way a `.c` one does:
the same checks (PL-2), the same grant for a dependency's (PL-3), the same
fingerprint in the run cache key (PL-6), and the same powers once it runs
(PL-7, PL-9). The real path has to end as the entry does, so an entry that
says `.c` is not compiled as C++ through a symbolic link. What differs is in
`scripts/build.sh`:

- It is compiled by the program `CC` names, given `--driver-mode=g++`, which
  is what makes `clang` behave as `clang++`. The compiler the run cache key
  holds is so the one that compiles it, and nothing looks for a second program
  on `PATH`.
- It is compiled on its own to an object in the link's scratch directory. So is
  every `.c` beside it that has flags of its own.
- The link gets one more library, the C++ standard library. Its name is the
  one the compiler prints for the target (`-###`, which prints a link and runs
  none), taken only if it is exactly `-lstdc++` or `-lc++`. A compiler that
  names neither, as for an MSVC target, is refused with exit 2; that is stated
  from the code, and no test provokes it.
- A page (`wasm` and `wasm-host`) refuses it with exit 2: its sysroot's C++
  library has not been put through PL-14's check.

An exception a source throws and catches itself is caught under every native
profile as long as every function between the two is C++. One that has to pass
through a function of a `.c` entry of `sources` is caught under `debug`. Under
`speed` and `size`, which compile that C with no unwind tables, it ends the
program (`std::terminate`, exit 134). One that leaves an `extern "C"`
function for Nish's frames is C++'s undefined behaviour, as it is in a C
program, and nothing here stops it. The shim `nish c-import --lang c++` writes
does ([c-import.md](c-import.md#what-the-header-can-write-into-the-c-shim)).

Tests: `link/pkg_link_cpp` (a `.cpp`, a `.cc` and a `.c`, with the package's
own `defines`), `link/pkg_link_source_cxx`;
`package-link: a C++ source catches what it throws under --profile speed` and
the same of `size`;
`` package-link: a granted `.c` source that is a symbolic link to a `.cpp` file is refused, and nothing runs ``;
the `page-c` rows for `count.cpp` and `count.cxx`.

### PL-16: Nish never runs cargo

A Rust library is a `.a` file like any other (PL-2, PL-3 and PL-6 hold it).
`cargo build` is the author's own step before the compile, so no compile runs
a crate's `build.rs` or a macro, and no key of `nish.link` names a crate.

The other direction starts at cargo. The module `--emit-cargo` writes runs one
program, `$NISH` or else the `nish` on `PATH`, with an argument list and no
shell. It adds no grant: that compile reads the same `package.json`, and an
ungranted dependency stops it as it stops any other (PL-3). What it prints for
cargo is read from the generated file's own `// cargo:` lines, less the fixed
lines that name the library in `OUT_DIR` and the variables to watch. A path or name
that holds a line break, which could start a directive of its own, is refused
with exit 2.

Tests: `link/rust_static_library` (a Rust `.a` in a Nish program);
`rust: --emit-rust of a file whose path holds a line break is refused`.

## Findings fixed

| Id | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| PL-F1 | Low | [Non-ASCII escapes collapsed distinct entries](#pl-f1-low-non-ascii-escapes-collapsed-distinct-entries) | Fixed. |
| PL-F2 | Low | [An included file that was not a package `.h` did not key the run cache](#pl-f2-low-an-included-file-that-was-not-a-package-h-did-not-key-the-run-cache) | Fixed. |
| PL-F3 | Medium | [A link grant was matched by the package's name alone](#pl-f3-medium-a-link-grant-was-matched-by-the-packages-name-alone) | Fixed. |

### PL-F1 (Low): non-ASCII escapes collapsed distinct entries

The manifest's string decoder turns every `\uXXXX` escape above 127 into
the one byte 127, so `"c/\u00e9.c"` and `"c/\u00ea.c"` were the same source
and a grant of one matched a request for the other. The collapsed text is
also the path opened, so both spellings named the one file `c/<DEL>.c` and no
grant reached a file it did not name; but the entry the user reviewed was not
the entry checked. `manifestPrintableAscii` now refuses a source path or a
granted package name holding any character outside 32 to 126 (NL3060), and
`manifestLinkLibrary`'s allowlist already refused one in a library name.

Before (`manifestPrintableAscii` made to accept everything):
`link/pkg_link_dep_source_collision`'s ask `"c/\u00ea.c"` matched the grant
`"c/\u00e9.c"`, so no NL3061 was raised, and it failed only because no file
`c/<DEL>.c` exists (`is no file inside the package`); a package shipping that
file would have linked. `link/pkg_link_dep_key_nonascii` linked.
`link/pkg_link_source_nonascii` was refused only as `is no file inside the
package`. After: each entry is refused as written (NL3060, `the path holds a
character that is not printable ASCII`, or for the key `a package name in
\`dependencies\` holds a character that is not printable ASCII`), and each of
the three expected.err files fails against the before build.
`link/pkg_link_source_nonascii_raw` writes the raw character, which the
decoder keeps as it is and which never collided; it pins the refusal, not the
finding.

<a id="pl-f2-low-an-included-file-that-was-not-a-package-h-did-not-key-the-run-cache"></a>

### PL-F2 (Low): an included file that was not a package `.h` did not key the run cache

The first version keyed only the `.h` files under each source's package
directory, found by walking that tree. An edit to any other file a source
includes, a `.inc`, a `.hpp`, an included `.c`, a header reached by `..` or
a system header, was a run-cache hit, and `nish run` ran the old binary. The
walk was also unbounded in a large package. The key now holds what the
compile reads, as PL-6 says, and the walk is gone.

Before (the first version): the `.inc`/`.c` check fails, each run printing
the first binary's output. With `addInclude` disabled, the header check fails
as well. After: both pass.

### PL-F3 (Medium): a link grant was matched by the package's name alone

`readDependencyLinks` looked a grant up by name, and `linkPackages` read one
manifest per name. A package nested in another dependency under the name of a
granted one took its grant when it was the first of that name loaded, and was
not read at all, so not refused, when it was not. A grant now needs the
package's real directory to be the one the root resolves the name to, and
every directory is read.

Before: `link/link_same_name_relative`, `link/link_same_name_nested` and
`link/link_same_name_unresolved` each compiled. After: each is NL3061.

## Accepted limits

### PL-7: the C runs with every power the program has

A granted library or source is native code in the same process. Nothing
confines it at run time. WP40 accepts the same of the C behind a granted
`ffi` (CAPS-6). The grant is the review point: the root names each library
and each file by hand.

### PL-8: `-l` takes what the system linker finds

A library name is resolved by the system linker's search path, not by Nish.
The name is checked; the file it finds is not. The run cache key (PL-6) holds
the name, not that file: a rebuilt `lib<name>.a` or a changed `LIBRARY_PATH`
reuses the binary already cached until the cache is cleared or a keyed input
changes.

A `libraryDirs` directory is searched for every `-l` of the link, not only for
its own package's: it can supply `m`, `c` or a library another package named.
A library found there is keyed (PL-6), but one the program did not name, such
as the C library itself, is keyed only by the directory's list of names, so
changing it in place reuses the cached binary. A `.so` there may be a linker script, which names further files; those are
neither checked nor keyed. Granting a dependency a `libraryDirs` entry grants
it the link's choice of library. A static library, an object or a source can
also carry a note that asks the linker for a library by name.

### PL-9: a source's includes are not confined

A granted source is compiled with clang's default include paths. Its
`#include` may read any header the compiler can open, inside or outside the
package. Only the source file itself is held to the package. What it reads
does key the run cache when `clang -M` lists it (PL-6), so a header it
includes from outside the package is still rebuilt on.

### PL-10: a file `clang -M` does not list is not keyed

The key holds the files `clang -M` lists, which are the files the
preprocessor opened. Two kinds of change it does not see:

- a file the compile reads after preprocessing, such as one an inline
  assembler `.incbin` directive pulls in;
- a header created later in a directory searched ahead of the one a listed
  header was found in, which the next compile would read instead.

A name clang cannot spell back (a backslash in a directory, which it lists
as `/`, or a name ending in a backslash, which `makeRulePaths` reads together
with the path after it) is not this limit: the name read cannot be opened,
so the run links afresh every time (PL-6). After either change above
`nish run` takes the cached
binary until the source, a listed file or the IR changes, or the cache is
cleared. A granted source is the root's own review point (PL-7), and a source
that reads such a file is visible in it. Stated from the code.

### PL-13: `pkg-config` is the user's

The `pkg-config` that runs is the first on `PATH`, and `PKG_CONFIG_PATH` and
the other variables it reads are the user's environment. A `.pc` file it finds
there decides which directories and libraries the granted name stands for, and
the diagnostics do not show them. For a cross target it answers as the user
configured it, which by default is for the host.
