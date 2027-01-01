# Building a library for C

`--lib` makes `--link` write a library instead of a program, so a C program
(or anything that links C libraries) can call the functions your file exports.
It takes `static`, for a `.a`, or `shared`, for a `.so` on Linux and a `.dylib`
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
[Calling Nish from other languages](interop.md#c). For a Rust host the compiler
writes the bindings, and cargo builds the library: [Nish and Rust](rust.md).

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

## From C++

`--emit-hpp` writes a second header over the C one, for a C++17 or later host.
It needs `--emit-header` too, since it includes that file and declares nothing
the C header does not:

<!-- nish:ok -->
```ts
// spool.ts
declare function tmpfile(): CPtr | null;
declare function fputc(byte: i32, file: CPtr): i32;
declare function fclose(file: CPtr): i32;

export class Spool {
  readonly file: CPtr | null;
  constructor() {
    this.file = tmpfile();
  }
  put(byte: u8): boolean {
    const file = this.file;
    return file !== null && fputc(toI32(byte), file) >= 0;
  }
  [Symbol.dispose](): void {
    const file = this.file;
    if (file !== null) {
      fclose(file);
    }
  }
}

export const openSpool = (): Spool => new Spool();
export const greet = (name: string): string => `hello, ${name}`;
export const half = (n: i32): Result<i32, string> => {
  if (n % 2 !== 0) {
    return Err(`${n} is odd`);
  }
  return Ok(n / 2);
};
export const total = (cells: readonly f64[]): f64 => {
  let sum: f64 = 0.0;
  for (const cell of cells) {
    sum += cell;
  }
  return sum;
};
```

```console
$ nish spool.ts --link libspool.a --lib static --emit-header spool.h --emit-hpp spool.hpp
```

```cpp
#include <cstdio>
#include <string>
#include <vector>
#include "spool.hpp"

int main() {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);
  {
    spool::Spool s = spool::openSpool();
    if (!s.put(65)) return 1;
  }  // The destructor closes the file here.

  const std::vector<double> cells = {1.5, 2.5, 3.0};
  std::printf("%g\n", spool::total(cells));

  const std::string greeting{spool::greet("C++")};
  std::puts(greeting.c_str());

  const auto odd = spool::half(7);
  if (!odd) std::puts(std::string{odd.error()}.c_str());
  nish_reset_arena();
  return 0;
}
```

```console
$ clang++ -std=c++17 host.cpp libspool.a -I$NISH/runtime -lm -pthread -o host
$ ./host
7
hello, C++
7 is odd
```

Everything is in a namespace named after the file, so `spool.hpp` gives
`spool::`. A character a C++ name cannot hold becomes `_`, a name that would start with a
digit or `_` gets an `n` in front, and a C++ keyword or a library name the
compiler knows gets a `_` at its end. If the header does not compile because
some other name is taken, give the file another one.

| In Nish | In the C++ header |
| --- | --- |
| a handle class | a class that owns the handle and closes it in its destructor, with the exported methods as members |
| `string`, as a parameter | `std::string_view`, copied into the arena |
| an array of numbers, as a parameter | `nish::span`, over your own elements |
| `string` or an array of numbers, returned | `std::string_view` or `nish::span` over the arena |
| text or an array of numbers that may be `null` | the same type in a `std::optional` |
| `Result<T, E>`, returned | `nish::result<T, E>` |
| a number, `boolean`, numeric enum, struct, any other array or a `Result` parameter | as in the C header |

For an absent text or array, pass `std::nullopt` and not `nullptr`:
under C++17 a `nullptr` for text compiles and then crashes.

**A handle object can be moved and not copied**, so one object closes it,
once. `get()` lends the C handle, `release()` gives it up, and `reset()`
closes it early. A moved-from, released or reset object is empty, and so is
one from a function that returned `null`: test it with `if (s)`. Passing an
empty object where a handle is needed ends the process with a message.
Where a Nish parameter is `Spool | null`, pass a pointer to the object, or
`nullptr`.

**The compiler does not order closes across handles.** Declare a parent
before its children, so that they close first, and let every object go before
`nish_reset_arena()`: the handle is in the arena. Do not keep a handle object
in a global or `static` variable: some panics
[run static destructors](#when-the-library-panics), and its destructor would
then call the library.

**Text needs no NUL at its end and may hold one inside.** Its length is what
crosses, both ways.

**What comes back is a view.** A returned `std::string_view` or `nish::span`,
one inside a result too, is valid until the arena is reset or released. A
function that returns an array you passed it may give a span over your own
elements, so do not count on it outliving them either. Copy it into a
`std::string` or `std::vector` to keep it.

**A span lends your elements, not your container.** Keep them alive for as
long as the library may hold the array. What the function writes to an
element is in your container afterwards, unless it changed the array's
length first: after a `push` or a `pop`, a write may land in your container
or in a copy. Your container's own size never changes. Each array you pass
takes a few bytes of the arena, so a host that calls in a loop needs to
[free it](#memory) as it goes.

**`nish::result` is `std::expected`, and `nish::span` is `std::span`, where
the C++ library has them**, which depends on the library as well as on
`-std=`. Otherwise they are small classes of the header's own. Both have
`has_value()`, `*`, `value()` and `error()`, and `value_or()` unless the
value is `void`. They differ when you ask for the arm that is not there. The
header's own class ends the process with a message, so it also works under
`-fno-exceptions`. With `std::expected`, `value()` throws, and `*` and
`error()` are undefined behaviour, so test the result first. Files
compiled for different standards link into one program, but one cannot hand
the other a `nish::result` or a handle object when the two standards give
different types.

A function the C header names as "not declared" is named the same way here, in a
comment with its signature, and so is a constructor: open a handle with an
exported function, like `openSpool`.

A name that is a C++ keyword gets a `_` at its end. Some names are refused
instead, with what to rename
([NL4023](../../reference/diagnostics/nl4xxx.md)): one that clashes with the C
library's, like `rand`, one that is also the namespace's, and a handle class
called `get`, `release`, `reset` or `handle_`. The compiler does not know every
name of the C library: `random`, which Linux's headers add, is not refused, and
the header can fail to compile there. Rename the export if that happens.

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
