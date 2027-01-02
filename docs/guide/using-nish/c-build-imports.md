# Importing a C header: `c:` imports

Name a C library's header in `package.json`, and import it. The build writes
the module from the header each time it changes, for the target you are
building, so the declarations always match the C you link:

```json package.json
{
  "name": "app",
  "nish": {
    "cImports": {
      "scale": { "header": "c/scale.h" }
    },
    "link": { "sources": ["c/scale.c"] }
  }
}
```

```c c/scale.h
#define SCALE_MAX 100
int scale_clamp(int value);
```

```c c/scale.c
#include "scale.h"
int scale_clamp(int value) { return value > SCALE_MAX ? SCALE_MAX : value; }
```

```ts main.ts
import { SCALE_MAX, scale_clamp } from "c:scale"

export const main = (): i32 => {
  console.log(`${scale_clamp(250)} of ${SCALE_MAX}`)
  return 0
}
```

```console
$ nish run main.ts
100 of 100
```

An installed library needs no C file of yours. Name its header and what to
link:

```json
"cImports": { "zlib": { "header": "zlib.h", "link": ["z"] } }
```

The module is the one [`nish c-import`](c-import.md) writes, under the same
rules, so that page says how each C type arrives in Nish. Use `nish c-import`
when you want the module checked in, and a `c:` import when you want the
build to keep it up to date. Both need `clang`, and a `c:` import needs it on
every machine that compiles the program, without `--link` too.

## What an entry holds

Each name under `cImports` is what follows `c:` in the import. Only `header` is
required:

| Key | What it is |
| --- | --- |
| `header` | the header: a file of the package, or a name `clang` finds, such as `zlib.h` |
| `include` | other headers, or directories of them ending in `/`, to bind too when `header` includes them |
| `includeDirs` | directories to look for headers in |
| `defines` | macros to set: `NAME` or `NAME=VALUE` |
| `std` | the C or C++ standard, such as `c11` |
| `lang` | `c++` for [a C++ header](c-import.md#binding-a-c-header) |
| `pkgConfig` | the library's `pkg-config` name: where its headers are, and what to link |
| `link` | libraries to link, as in `nish.link`'s `libraries` |
| `overrides` | an [overrides file](c-import.md#the-overrides-file): which functions to bind, and a macro's type |

`includeDirs`, `defines`, `pkgConfig` and `link` are arrays of strings where
[`nish.link`](interop.md#calling-c-from-nish-declare-function) has arrays,
except that `pkgConfig` is one name here. C files of your own still go in
`nish.link.sources`, and the `defines` of `nish.link` are set for every header
the build reads. A key the build does not know is refused (NL3075), and so
is a value it cannot take (NL3076). A header the build could not bind is
NL3079, which says why.

A `c:` name that no entry has is NL3078. This program is refused in a package
whose `cImports` has no `gauge`:

<!-- nish:err NL3078 -->
```ts
import { level } from "c:gauge"

export const main = (): i32 => level()
```

When the module needs a C file beside it, for a `static inline` function, a
macro or [a function the page supplies](c-in-a-page.md#calling-the-page-from-a-c-header), the build writes, compiles and links that file as well.

## Where the modules are

The build keeps them in `.nish/c/<target>/` of your package, `host` when you
name no target. Put `.nish/` in `.gitignore`. The build writes a module again
when the header, a file it includes, a flag, or `clang` changes. It also
writes one again when somebody edited it, so change the header or the
overrides file, never the module.

`nish run --watch` does not watch headers.

### For `tsc` and your editor

`tsc` does not know where `c:` leads. One command writes the modules and tells
it:

```console
$ nish c-import --sync
```

It works on the nearest `package.json`, for that package's own `c:` imports
and not a dependency's, and adds this to the `paths` of the
`tsconfig.json` beside it:

```json
"c:*": ["./.nish/c/host/*"]
```

Run it again after you change a header. The rest of `tsconfig.json` is left as
it was. A file that extends another one, and a file with a `baseUrl`, are not
edited: the command prints the entry for you to add, and
exits 1. An entry for `"c:*"` that is there already is left alone.

## A library whose header says nothing about memory

A C type does not say how long a buffer is, so a `const unsigned char *`
parameter arrives as a `CPtr`, which an array does not fit, until the header
[annotates it](c-import.md#annotations-what-a-type-does-not-say). When the
library is yours, annotate its header. When it is not, either copy the array
into memory the library gives you, or lend it through a C function of your
own. This package does both with one library, `tally`:

```json package.json
{
  "name": "app",
  "nish": {
    "cImports": {
      "tally": { "header": "vendor/tally.h" },
      "near": { "header": "c/near.h" }
    },
    "link": { "sources": ["c/near.c", "vendor/tally.c"] }
  }
}
```

```c vendor/tally.h
#include <stddef.h>
void *tally_alloc(size_t n);
void tally_free(void *p);
unsigned tally_sum(const unsigned char *data, size_t n);
```

```c vendor/tally.c
#include <stdlib.h>
#include "tally.h"
void *tally_alloc(size_t n) { return malloc(n); }
void tally_free(void *p) { free(p); }
unsigned tally_sum(const unsigned char *data, size_t n) {
  unsigned sum = 0;
  for (size_t i = 0; i < n; i++) sum += data[i];
  return sum;
}
```

**To copy**, ask the library for memory and fill it with `writeCBytes` from
`nish:unsafe`. `readCBytes` copies the other way. Importing either warns,
because it reads or writes memory at an address nothing checks:

```ts copied.ts
import { tally_alloc, tally_free, tally_sum } from "c:tally"
import { writeCBytes } from "nish:unsafe"

export const copied = (data: readonly u8[]): u32 => {
  const room = tally_alloc(toU64(data.length))
  if (room === null) return 0
  writeCBytes(room, data)
  const total = tally_sum(room, toU64(data.length))
  tally_free(room)
  return total
}
```

**To lend the array and copy nothing**, write a C function that passes it on,
and annotate that function in your own header:

```c c/near.h
#include <stddef.h>
#define COUNT(n) __attribute__((annotate("nish:count(" #n ")")))
unsigned near_sum(const unsigned char *data COUNT(len), size_t len);
```

```c c/near.c
#include "near.h"
#include "../vendor/tally.h"
unsigned near_sum(const unsigned char *data, size_t len) { return tally_sum(data, len); }
```

```ts main.ts
import { near_sum } from "c:near"
import { copied } from "./copied"

const lent = (data: readonly u8[]): u32 => near_sum(data, toU64(data.length))

export const main = (): i32 => {
  const data: u8[] = [1, 2, 3]
  console.log(`${copied(data)} ${lent(data)}`)
  return 0
}
```

The function must be yours. An annotation in your package's header about a
function that no file in `nish.link.sources` defines is refused (NL3079): it
would be your guess about somebody else's code. The function must be defined
whichever flags a build gives your C, so do not put it under an `#ifdef` of
`NDEBUG` or `__OPTIMIZE__`. The build tries a few sets of those flags, not every
combination, and checks again when your C changes.
A [tag on a union](c-import.md#a-union-with-a-tag) counts as such an
annotation for each function that takes or returns the struct.

An installed library's own header, in a system directory or where `pkg-config`
says, is believed when it is read as it is installed. An entry that reads it
together with a header of your package, or with a define whose value is not a
whole number, is refused once the header states something about memory: give the
system header an entry of its own. The `defines` of `nish.link` reach every
entry, so move such a define from there into a C file.

## A dependency's `c:` imports

A package you depend on can have `cImports` of its own. They do nothing until
your root `package.json` grants them by name, next to
[what else it links](interop.md#calling-c-from-nish-declare-function):

```json package.json
{
  "name": "app",
  "nish": {
    "capabilities": { "dependencies": { "pkg_sum": ["ffi"] } },
    "link": {
      "dependencies": {
        "pkg_sum": { "cImports": ["sum"], "sources": ["c/sum.c"] }
      }
    }
  }
}
```

Without the grant the import is refused (NL3077), before `clang` runs. The
entry's `pkgConfig`, its `link` libraries, and a directory outside the package
each need a grant too, and the message names the one that is missing.

Granting a name lets that package's C run in your program. When the binding
needs a C file, the build compiles the header into it, so a function the header
marks `__attribute__((constructor))` can run before `main`, even if you never
call it. The entry's `defines` come with the grant. Read the header
before you grant it, as you would read a file under `sources`.
