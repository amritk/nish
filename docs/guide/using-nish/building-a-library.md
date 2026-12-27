# Building a library for C

`--lib` makes `--link` write a library instead of a program, so a C program
(or anything that links C libraries) can call your exported functions. It
takes `static`, for a `.a`, or `shared`, for a `.so` on Linux and a `.dylib`
on macOS.

<!-- nish:ok -->
```ts
// stats.ts
export const total = (xs: readonly f64[]): f64 => {
  let sum: f64 = 0.0;
  for (const x of xs) {
    sum += x;
  }
  return sum;
};
```

```console
$ nish stats.ts --link libstats.a --lib static --emit-header stats.h
```

`--emit-header` writes the prototypes the host includes, and `--lib` without
it exits 2: the header is how the compiler checks that C can call what the
library exports. The prototypes include `nish.h`, which is in
`$NISH/runtime`, so the host's compile names that directory with `-I`:

```c
#include <stdio.h>
#include "stats.h"

static void on_panic(const char *message, size_t length) {
  fprintf(stderr, "my app: %.*s\n", (int)length, message);
}

int main(void) {
  nish_set_panic_hook(on_panic);
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);

  double cells[3] = {1.5, 2.5, 3.0};
  nish_array xs = {3, 3, (char *)cells};
  printf("%g\n", total(&xs));
  nish_reset_arena();
  return 0;
}
```

```console
$ clang host.c libstats.a -I$NISH/runtime -lm -pthread -o host
$ ./host
7
```

The library needs no `main` of its own, and does not export one if it has it.
A program that exports no function C can call is refused.
How strings, arrays and `Result`s cross, and which signatures do not, is the
same as for any C host:
[Calling Nish from other languages](interop.md#c).

## Static or shared

- **`--lib static`** writes one `.a`. The host links it with `-lm -pthread`,
  and with each C library your program itself links (`--link-lib`, the
  `libraries`, `libraryDirs`, `pkgConfig`, `frameworks` and `rpath` of a
  package's `nish.link`), because an archive does not record them. A package's
  `sources`, `staticLibraries` and `objects` are inside the archive.
- **`--lib shared`** records what it needs itself, so the host names only the
  file. It carries its own file name as its `soname` (`@rpath/<name>` on
  macOS), so the loader has to find it: install it where the loader looks, or
  give the host a run path:

  ```console
  $ nish stats.ts --link libstats.so --lib shared --emit-header stats.h
  $ clang host.c libstats.so -I$NISH/runtime -Wl,-rpath,'$ORIGIN' -o host
  ```

On Linux a shared library must find every C function it calls when it is
linked. A `declare function` that only the host would define fails the build:
the linker names it as an `undefined symbol` (lld) or an `undefined reference`
(GNU ld). Put it in a C library and name that with `--link-lib`, or build
`--lib static`, where the host's own link supplies it.

Either way the library shows the host only the functions `stats.h` declares
and the `nish_` entry points `nish.h` declares. Everything else, the standard
library's functions included, is hidden and cannot clash with a name of the
host's.

`--profile debug`, `speed` and `size`, `-g`, and `--threads` work as they do
for a program. The library is for the machine that builds it or for the other
Linux architecture ([Cross-compiling](cross-compiling.md)); Windows and wasm
are not supported here. For wasm, build a
[module](interop.md) instead.

Two Nish libraries do not fit in one static host: each has its own copy of the
runtime, and the link reports the `nish_` names twice. Build one library from
both programs.

## Call `nish_init` before any export

`nish_init(NISH_LIB_THREADS, NISH_LIB_ABI)` checks that the host was compiled
to match the library. The two macros come from `nish.h`, so they say how the
*host* was compiled, and the library knows how it was. When they differ the
process ends there, with a message, instead of corrupting memory later:

```console
$ ./host
nish_init: this library was built with --threads: compile the host with -DNISH_THREADS
```

A library built with `--threads` needs `-DNISH_THREADS` on every C file that
includes its header, and one built without it needs that flag gone. The other
message, about `NISH_LIB_ABI`, means the host was compiled against another
release's `nish.h`: compile it again with the one from the release that built
the library.

Nothing makes the host call `nish_init`. One that does not is not checked.

## When the library panics

A failed check or a `panic` in the library ends the whole process, host
included, with exit code 1. Nish does not unwind into the host, because the
library's memory may be in an unknown state by then. Return a
[`Result`](../language/errors.md) for a failure the host should handle.

`nish_set_panic_hook` lets the host log or flush before that happens. The
hook runs once, on the thread that failed, after the message is on standard
error:

- It gets the message and its length. The text has no final newline and no
  terminating zero byte, and it is valid only during the call.
- `expect` can print a long chain of causes. The hook gets the first 1024
  bytes of it; standard error has all of it.
- It must not call back into the library, `longjmp` out of the hook, or throw
  a C++ exception. The process still ends once it returns.
- If the library had put the terminal in [raw mode](terminal.md#raw-mode), it
  is still raw while the hook runs, with echo and line input off. Nish restores
  it after the hook returns, so the hook should not prompt for input.
- `nish_set_panic_hook(NULL)` removes it.

Set the hook before `nish_init`, as above, and it reports a mismatch too.

After the hook, a failed index, slice or integer operation, running out of
memory and a refused `nish_init` end the process with `_exit(1)`, which skips
the host's `atexit` handlers and C++ static destructors. Every other panic,
`panic` and `expect` among them, ends it with `exit(1)`, so they still run, and
they must not call the library. Put what must always happen in the hook.

To find what can panic, leave `--allow-panics` off: the compiler then refuses
each site it cannot prove safe
([When failure is not an option](../language/errors.md#when-failure-is-not-an-option-panic)).

## Memory

Whatever a function allocates stays in the library's arena until the host
frees it. `nish_reset_arena()` frees all of it. To free one call's memory and
keep the rest, take a mark before the call and release it once you have copied
the result out: `nish_arena_mark` and `nish_arena_release` in `nish.h`.

The rules for what an exported function may take and return are in the
[language reference](../../reference/language/declarations.md#calling-c).
