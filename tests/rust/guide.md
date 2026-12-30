# The guide's Rust projects

The files and commands of `docs/guide/using-nish/rust.md`, without its prose.
The `rust` section fails when the two differ, on any machine, and follows this
copy where a Rust toolchain is installed. So an edit to the page's prose needs
no toolchain, and an edit to its code changes this file too, which is what
selects the `rust` job (`scripts/ci-scope.mjs`).

## Calling Nish from Rust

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

```rust build.rs
mod nish_build;

fn main() {
    nish_build::build();
}
```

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

## Linking a Rust crate into a Nish program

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

```ts main.ts
import { count_words } from "./words";

export const main = (): i32 => {
  console.log(`${count_words("one two  three")} words`);
  return 0;
};
```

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
