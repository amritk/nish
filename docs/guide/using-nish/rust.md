# Nish and Rust

A Rust program can call a Nish library with no `unsafe` of its own: cargo
builds the library with the rest of the project, and the compiler writes the
Rust side. It works the other way round too, with a Rust crate linked into a
Nish program.

There is no crate to add. You need `nish` and `clang` on the machine that
builds, and Rust 1.82 or newer with edition 2018 or later.

## Calling Nish from Rust

Put the Nish code in a directory of the cargo project. What the files you name
export is what Rust can call (every function of your package, under
`--no-strict-exports`), and here that is one file:

<!-- nish:ok -->
```ts nish/spool.ts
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

```toml Cargo.toml
[package]
name = "app"
version = "0.1.0"
edition = "2024"
```

`--emit-cargo` writes a module for the build script. Run it once from the
directory that holds `Cargo.toml`, and commit the file. The build script calls
it:

```rust build.rs
mod nish_build;

fn main() {
    nish_build::build();
}
```

The bindings are written when cargo builds, so the program includes them from
cargo's output directory. They are named after the entry file, with a `_` for
each character that a Rust name cannot hold:

```rust src/main.rs
mod spool {
    include!(concat!(env!("OUT_DIR"), "/spool.rs"));
}

fn main() {
    let nish = spool::Nish::init();

    let spool = nish.openSpool();
    assert!(spool.put(65));
    drop(spool); // Closes the file. Going out of scope does the same.

    println!("{}", nish.total(&[1.5, 2.5, 3.0]));
    println!("{}", nish.greet("Rust"));
    match nish.half(7) {
        Ok(n) => println!("{n}"),
        Err(why) => println!("{why}"),
    }
}
```

```console
$ nish nish/spool.ts --emit-cargo nish_build.rs
$ cargo run --quiet
7
hello, Rust
7 is odd
```

**The module repeats the command that wrote it.** Any other flag on that
command line, such as `--number-mode` or `--profile`, is in the file and is
used for each build. To change a flag, run the command again. A few flags are
refused beside `--emit-cargo` because the build script chooses them, such as
`--target`, which comes from cargo.

**cargo runs the compiler again when a file it was told about changes**: the
Nish modules, the C files, their headers and the prebuilt files you list, each
`package.json` and `nish-capabilities.lock.json` it read, and the `libraries`
it found in your `libraryDirs`. It does not see a system library, a
`pkg-config` package, a file you add later or a new version of the compiler:
for those, run `cargo clean` first.

An error in the Nish code fails the build and is in cargo's output. The script
runs the `nish` on the `PATH`; set `NISH` to use another one.

If you do not use cargo, ask for the Rust file yourself, together with the C
header it goes with: `--emit-header spool.h --emit-rust spool.rs`. With
`--lib static` it ends in a list of what to link, as `// cargo:` comments.

### What each type becomes

| In Nish | In Rust |
| --- | --- |
| an exported function | a method of `Nish`, under the name it has in Nish |
| `string`, as a parameter | `&str`, copied |
| `string`, returned | `Text`, which owns its bytes |
| an array of numbers, as a parameter | `&[T]`, or `&mut [T]` when the function may write to it; copied, and what it wrote is copied back |
| an array of numbers, returned | `Vec<T>` |
| a type that may be `null` | an `Option` |
| `Result<T, E>`, returned | `Result<T, E>` |
| a numeric enum | an enum with the same members |
| a handle class | a type that closes the handle when it is dropped, with the exported methods a safe signature fits |
| any other class or interface, returned | a view that borrows, with a method for each field Rust has a type for |
| `i32`, `i64`, `u8`, `f64`, `boolean`, and the other numbers | `i32`, `i64`, `u8`, `f64`, `bool`, and so on |

A name that is a Rust keyword, or that the file uses itself, gets a `_` at its
end: `type` becomes `type_`. So does the module of an entry file named
`type.ts`, a name that is only `_`, and a parameter named like a member of its
own enum.

**`Text` is bytes, because a Nish string may hold bytes that are not UTF-8.**
`to_str()` gives a `&str` or an error, `to_string_lossy()` replaces what is not
UTF-8, and `as_bytes()` gives what is there. Printing a `Text` replaces too.
Text may hold a NUL in either direction.

**An enum value with no member ends the call with a Rust panic.** A Nish enum
can hold a number none of its members has, and a Rust enum cannot.

**A function or method that no safe signature fits is only in `ffi`.** A comment
in the file names each one, and says why:

- a constructor;
- a function that takes or returns a `declare class`, or an array of anything
  but numbers;
- a function that takes a `Result`, or one member of an enum (`Level.High`) as
  a type;
- a function that could leave a handle's pointer in an object that outlives
  the handle. Such an object has a `declare class` with fields somewhere in
  it, and the function also takes a handle or a second such object, or
  returns a handle. An interface, `Error` included, counts as such an object
  when any class in the program that implements it does.

You can still call those through the `ffi` module, whose functions are `unsafe`
and follow [the C header](building-a-library.md). A function that C cannot
spell is named as not declared, and there is no way to call it.

### One `Nish` at a time

`Nish` stands for the library's [arena](../language/memory.md), which the
bindings use from one thread at a time. That gives these rules:

- `Nish::init()` panics while another `Nish` is alive. Make one in `main` and
  pass `&nish` down.
- `Nish` and everything it gives you stay on the thread that made them. The
  compiler refuses to send them to another one. `Text` and `Vec` are copies and
  can go anywhere.
- `cargo test` runs tests in parallel, each on its own thread. Keep the `Nish`
  tests in one test function, or make each `Nish` under a `Mutex` they share.
- A program can include the bindings of one Nish library. A second one does not
  link. Export what you need from one entry file.

**Memory grows until you free it.** Each call that takes or returns text or an
array uses some of the arena. `nish.reset()` frees all of it. It takes
`&mut self`, so it does not compile while a handle or a view is still in use:

```rust
nish.reset(); // Refused if `spool` is used, or dropped, after this line.
```

**Leaking a handle leaves it open.** `std::mem::forget` runs no destructor. A
handle dropped while a Nish function is running, which takes a Rust function
that Nish calls back, is not closed either.

### When Nish ends the process

A failed check in Nish is not a Rust panic. It prints its message and ends the
process with exit code 1. No destructor runs, and `catch_unwind` does not see
it ([When the library panics](building-a-library.md#when-the-library-panics)).
Return a [`Result`](../language/errors.md) for a failure that Rust should
handle.

A number type with a range is checked in Nish. The bindings take the plain
integer and say so in the method's documentation, so check the value first.

The Nish code is part of what you trust. If it calls C functions, or
functions of [`nish:unsafe`](../../reference/nish-unsafe.md) that can break
memory, a mistake there is as serious as one in an `unsafe` block. The compiler
warns where your own package imports one of those. A C function that
keeps one handle's pointer inside another is such a mistake: the bindings
cannot see it, and Rust may close the two in either order.

## Linking a Rust crate into a Nish program

A Rust crate built as a `staticlib` is a C library to Nish. Give the functions
the C calling convention and a fixed name:

```toml rust/Cargo.toml
[package]
name = "words"
version = "0.1.0"
edition = "2024"

[lib]
crate-type = ["staticlib"]
```

```rust rust/src/lib.rs
use std::ffi::{CStr, c_char};

/// How many words `text` has, or -1 when it is not UTF-8.
///
/// # Safety
/// `text` is a NUL-terminated string.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn count_words(text: *const c_char) -> i32 {
    match unsafe { CStr::from_ptr(text) }.to_str() {
        Ok(text) => text.split_whitespace().count() as i32,
        Err(_) => -1,
    }
}
```

[cbindgen](https://github.com/mozilla/cbindgen) reads the crate and writes its
C header:

```c words.h
#include <stdarg.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>

/**
 * How many words `text` has, or -1 when it is not UTF-8.
 *
 * # Safety
 * `text` is a NUL-terminated string.
 */
int32_t count_words(const char *text);
```

[`nish c-import`](c-import.md) turns the header into a module, and the program
imports it:

```ts main.ts
import { count_words } from "./words";

export const main = (): i32 => {
  console.log(`${count_words("one two  three")} words`);
  return 0;
};
```

The library goes in
[`nish.link`](interop.md#calling-c-from-nish-declare-function) of the package that uses it:

```json package.json
{
  "name": "app",
  "nish": {
    "link": { "staticLibraries": ["rust/target/release/libwords.a"] }
  }
}
```

```console
$ cargo build --quiet --release --manifest-path rust/Cargo.toml
$ cbindgen rust/src/lib.rs --lang c --output words.h
$ nish c-import words.h -o words.ts
$ nish run main.ts
3 words
```

Build the crate first: `nish run`, and any command that writes LLVM IR or a
program, fails while the library is not there. When the Rust code changes, run `cargo build`
again, and repeat the other steps if a signature changed.

A crate may need system libraries of its own.
`cargo rustc --release -- --print native-static-libs` lists them: put the ones
the link misses in `libraries`, beside `staticLibraries`.

**A Rust panic must not cross into Nish.** Rust ends the process when a panic
reaches the edge of an `extern "C"` function. Catch it inside with
`std::panic::catch_unwind` and return a code if the program should go on.

**A type with an open and a close function becomes a handle** if the header
says which function closes it. cbindgen copies an attribute from a doc comment,
and both functions need one:

- above `ring_new`,
  `/// cbindgen:postfix=__attribute__((ownership_returns(ring_free)))`;
- above `ring_free`,
  `/// cbindgen:postfix=__attribute__((ownership_takes(ring_free, 1)))`.

`nish c-import` then writes a class that [`using`](../language/memory.md)
closes. There is
[a complete example](https://github.com/amritk/nish/blob/main/tests/link/rust_static_library/README.md)
in the repository.

Rules in full: [a handle class](../../reference/language/declarations.md#a-handle-class-a-class-that-owns-a-cptr).
