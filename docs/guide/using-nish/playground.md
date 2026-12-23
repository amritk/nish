# The playground

The [playground](https://playground.nishlang.com) compiles and runs a Nish
program in your browser, with nothing to install. The compiler, clang and the
linker all run inside the page, so your program is never sent to a server. The
first run downloads that toolchain, about 100 MB; the browser keeps it for the
next visit.

## What it runs

The page builds your program for wasm32, the same build as
`nish --profile wasi`, and runs it. It is one file, `main.ts`, that may import
the standard library. Pick an example from the menu or write your own, then
press **Run** (Ctrl+Enter, or Cmd+Enter on a Mac); **Stop** ends a program that
is still running. A compile error marks its line in the editor, and clicking
`main.ts:2:10` in the output jumps there.

What the program prints appears in the terminal below the editor. To give it
input, type in the terminal; Ctrl+D ends the input. The program starts with no
files of its own, and what it writes is gone when it exits.

<!-- nish:ok -->
```ts
export function main(): number {
  console.log(Math.sin(2.5));
  return 0;
}
```

**Allow panics** is ticked to begin with, so a program may hold code that can
panic, as `nish run --allow-panics` lets it; a panic ends the run with exit
status 1, and a stack overflow with 134. Untick it to build strict, where the
compiler refuses such code and says which guard it wants. See [Panic
sites](../../reference/language/semantics-decisions.md#panic-sites).

## What it refuses

A wasm32 program has no operating system underneath it, so some programs that
build natively do not build here.

An `async` function is refused, because the event loop that resumes it is part
of a native program:

<!-- nish:err NL2652 --profile wasi -->
```ts
async function wait(): Promise<void> {}

export async function main(): Promise<number> {
  await wait();
  return 0;
}
```

So are sockets (`nish:net`) and secure random bytes
(`crypto.getRandomValues`):

<!-- nish:err NL2404 --profile wasi -->
```ts
import { tcpListen } from "nish:net";

export function main(): number {
  console.log(tcpListen("127.0.0.1", 8080, 8));
  return 0;
}
```

A few things fail later than that:

- `spawnSync` and `spawnSyncTo` compile, and answer -1 when the program runs.
  The other process calls, such as `spawn`, are refused.
- `unlinkSync`, `renameSync`, `readdirSync` and `realpathSync` compile, and give
  back an error.
- A C function you declare with `declare function`, and `std/sqlite`, have no
  library in the page to link against.
- Threads work, but the tasks of a scope run one after another.

## Maths can differ in the last digit

`Math.sin`, `cos`, `exp`, `log` and `pow` (and `**`) come from the C maths
library of the target. The playground's is not the one your Linux or macOS
build uses, and two good libraries can round the last digit differently. The
program above prints this in the playground, and in any browser:

```
0.5984721441039564
```

A native build on Linux prints:

```
0.5984721441039565
```

To check a result against the playground, build with `nish --profile wasi`. A
maths call on a value the compiler can work out ahead of time, such as
`Math.sin(2.5)`, can still differ: your machine's compiler computes it with your
machine's library. To make your own native and wasm builds agree with each
other, compile with
[`--deterministic`](../../reference/language/builtins.md#--deterministic); the
playground does not pass that flag. See
[`Math`](../../reference/language/builtins.md#math).

## Share a program

**Share** puts the program into the page's address, after the `#`, and copies
the link. Where the browser will not copy it, take it from the address bar.
Opening a shared link loads the program and does not run it: read it, then
press **Run**. The part after `#` stays in the browser, so the program is not
sent to the site. A very large program gets no link: the compressed part is
limited to 128 KiB of text, and the source to 256 KiB.
