# Cross-compiling for the other Linux architecture

On a Linux machine, `nish --link --target` builds a binary for the other
64-bit Linux architecture: an ARM64 (`aarch64`) binary on an x86-64 machine,
or an x86-64 one on an ARM64 machine. The binary carries your program, the
Nish runtime and SQLite (when your program uses it), all compiled for the
target, so you can copy it to that machine and run it there.

| You want | Run |
| --- | --- |
| an ARM64 Linux binary | `NISH_SYSROOT=/ nish app.ts --link app --target aarch64-unknown-linux-gnu` |
| an x86-64 Linux binary | `NISH_SYSROOT=/ nish app.ts --link app --target x86_64-unknown-linux-gnu` |
| to try it on this machine | `qemu-aarch64 -L /usr/aarch64-linux-gnu ./app` |

The flags are described on [the CLI page](cli.md#compiling-ir-and-binaries).

## What you need

A cross link needs two things beyond what a native link needs:

- **The target's C library and headers**, which the build links against.
  On Debian and Ubuntu, install the target's `libc6-dev` cross package and its
  GCC support library, then point `NISH_SYSROOT` at `/`:

  ```sh
  # on x86-64, for ARM64
  sudo apt-get install libc6-dev-arm64-cross libgcc-13-dev-arm64-cross
  # on ARM64, for x86-64
  sudo apt-get install libc6-dev-amd64-cross libgcc-13-dev-amd64-cross
  ```

  Those packages put the libraries under `/usr/aarch64-linux-gnu/` (or
  `/usr/x86_64-linux-gnu/`) and name them by absolute paths there, which is why
  the sysroot is `/` and not that directory. `NISH_SYSROOT` can also be the
  root of a whole system of the target's architecture, such as a mounted disk
  image.
- **lld**, the LLVM linker (`ld.lld`), which links for every architecture.
  The GNU linker links only for its own, so a cross link always uses lld. The
  `lld` package installs it.

The C compiler is the same `clang` a native link uses.

## An example

This program builds natively, and for the other architecture with the
commands above:

<!-- nish:ok -->
```ts
export const main = (): i32 => {
  console.log("hello from the other architecture");
  return 0;
};
```

Built on an x86-64 machine with `--target aarch64-unknown-linux-gnu`, `file`
reports an ARM64 binary:

```
app: ELF 64-bit LSB pie executable, ARM aarch64, version 1 (SYSV), dynamically linked, interpreter /lib/ld-linux-aarch64.so.1, for GNU/Linux 3.7.0, ...
```

To run it on the machine that built it, install `qemu-user` and give the
emulator the target's libraries:

```sh
qemu-aarch64 -L /usr/aarch64-linux-gnu ./app
```

The binary prints the same output, and exits with the same status, as the
native build of the same program.

## What is refused

A cross link that cannot be done is a usage error: `nish` exits with status
2, before it compiles anything, and names what is missing.

- **No sysroot.** Without `NISH_SYSROOT`, with it empty, or naming no
  directory (that case adds `; <path> is not a directory`). A relative path
  is read from where you run `nish`:

  ```log
  error: --link --target aarch64-unknown-linux-gnu needs NISH_SYSROOT, the directory holding that triple's glibc and its headers: `/` on Debian and Ubuntu with the target's libc6-dev cross package installed
  ```

- **No lld.** With no `ld.lld` on `PATH`:

  ```log
  error: --link --target aarch64-unknown-linux-gnu links with lld, and ld.lld is not on PATH; install lld
  ```

- **A macOS target.** A macOS binary links against Apple's SDK, so it is
  built on a Mac. Without `--link`, `--target aarch64-apple-darwin` still
  writes the IR.
- **A Linux target from macOS.** A Mac does not link a Linux binary yet;
  build it on Linux.

`--target` with the host's own triple (or `--target host`) is a native link
and needs neither a sysroot nor lld. A cross link takes the `debug`,
`speed` and `size` profiles; a profile-guided build (`--pgo-generate`,
`--pgo-use`) is not cross-linked.

A program that imports `nish:gfx` does not cross-link yet: its link reads the
host's SDL3 and wgpu libraries, which are the wrong architecture, so it fails
at the link with the linker's error.

## The build cache

A cross link keeps its compiled runtime and SQLite in the
[build cache](cli.md#running-a-program-nish-run) beside the native ones, keyed by the
target and the sysroot, so a second cross link compiles only your program,
and switching between the native and the cross build rebuilds neither.
