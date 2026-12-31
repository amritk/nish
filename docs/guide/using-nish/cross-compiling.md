# Cross-compiling

On a Linux machine, `nish --link --target` builds a binary for another
machine: for [Windows on x86-64](#windows), for
[Android](#android), or for the other 64-bit Linux architecture: an ARM64 (`aarch64`) binary on an x86-64 machine,
or an x86-64 one on an ARM64 machine. On a Mac, it builds for the
[other Mac architecture](#macos). The binary carries your program, the
Nish runtime and SQLite (when your program uses it), all compiled for the
target, so you can copy it to that machine and run it there.

| You want | Run |
| --- | --- |
| an ARM64 Linux binary | `NISH_SYSROOT=/ nish app.ts --link app --target aarch64-unknown-linux-gnu` |
| an x86-64 Linux binary | `NISH_SYSROOT=/ nish app.ts --link app --target x86_64-unknown-linux-gnu` |
| to try it on this machine | `qemu-aarch64 -L /usr/aarch64-linux-gnu ./app` |
| a Windows x86-64 executable | `nish app.ts --link app.exe --target x86_64-w64-windows-gnu` |
| an Intel Mac binary, on a Mac | `nish app.ts --link app --target x86_64-apple-darwin` |
| an Apple silicon binary, on a Mac | `nish app.ts --link app --target aarch64-apple-darwin` |
| an Android binary, for a phone | `nish app.ts --link app --target aarch64-linux-android` |
| an Android binary, for the emulator | `nish app.ts --link app --target x86_64-linux-android` |
| a Windows executable that draws | [`sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu`](#a-program-that-draws), then the same |

The flags are described on [the CLI page](cli.md#compiling-ir-and-binaries).

## What you need

A cross link to Linux needs two things beyond what a native link needs
([macOS](#macos), [Windows](#windows) and [Android](#android) have their own
lists):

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

These cross links are usage errors: `nish` exits with status 2, before it
compiles anything, and names what is missing.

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
  built on a Mac, which a GitHub Actions macOS runner can be:
  [Releasing binaries](releasing-binaries.md) has the workflow. Without
  `--link`, `--target aarch64-apple-darwin` still writes the IR.
- **A Linux target from macOS.** A Mac does not link a Linux binary yet;
  build it on Linux.

A problem that shows only at the link, after your program has compiled, exits
with status 3 instead. A missing macOS SDK is one, and so are missing SDL3 and
wgpu-native libraries for a program that draws.

`--target` with the host's own triple (or `--target host`) is a native link
and needs neither a sysroot nor lld. A cross link takes the `debug`,
`speed` and `size` profiles; a profile-guided build (`--pgo-generate`,
`--pgo-use`) is not cross-linked.

A program that imports `nish/gpu` or `nish:gfx` cross-links only for
[Windows](#a-program-that-draws) and [macOS](#macos), and is
[refused for Android](#what-an-android-build-refuses). For another Linux
architecture its link reads the host's SDL3 and wgpu libraries, which are the
wrong architecture, so it fails at the link with the linker's error.

## macOS

On a Mac, `--target x86_64-apple-darwin` builds an Intel binary and
`--target aarch64-apple-darwin` an Apple silicon one, whichever kind of Mac
you are on:

```sh
nish app.ts --link app --target x86_64-apple-darwin
```

This needs a Nish release newer than 0.75.0. That one builds for the Mac you are
on, whichever of the two you name.

One macOS SDK holds both architectures, so there is nothing to download for the
other one. `nish` compiles and links against the SDK that
`xcrun --show-sdk-path` prints; if it prints none, the link stops and says to
run `xcode-select --install`. `NISH_SYSROOT` and lld are not used.

`lipo -archs app` prints the architecture a binary holds (`x86_64` or `arm64`).

To ship one file that runs on both, build each and join them with `lipo`:

```sh
nish app.ts --link app-x86_64 --target x86_64-apple-darwin
nish app.ts --link app-arm64 --target aarch64-apple-darwin
lipo -create -output app app-x86_64 app-arm64
```

A program that draws links the SDL3 and wgpu-native built for the target's
architecture, from `build/gfx/macos-x86_64/` or `build/gfx/macos-aarch64/`.
`scripts/fetch-gfx.sh` fetches them only for the Mac it runs on, so run it on a
Mac of the other architecture and copy that directory over, or name an install
with `NISH_GFX_PREFIX`.

## Windows

On Linux, `--target x86_64-w64-windows-gnu` builds a Windows executable
(`x86_64-pc-windows-gnu` and `x86_64-w64-mingw32` name the same target). It
links against mingw-w64, the GNU toolchain's Windows C library, with lld:

```sh
sudo apt-get install gcc-mingw-w64-x86-64 lld
nish app.ts --link app.exe --target x86_64-w64-windows-gnu
```

On Debian and Ubuntu that package puts mingw-w64 under
`/usr/x86_64-w64-mingw32/`, so `NISH_SYSROOT` defaults to `/usr` and needs no
setting. Elsewhere, set it to the directory holding `x86_64-w64-mingw32/`.
The executable imports only DLLs every Windows install has (`KERNEL32`,
`ADVAPI32`, `SHELL32`, `bcrypt`, `CRYPT32`, `WS2_32`, `IPHLPAPI` and
`msvcrt`).

To run it on the Linux machine that built it, install Wine:

```sh
sudo apt-get install wine
wine ./app.exe
```

### What a Windows build has yet

A Windows build carries the core runtime (memory, strings, `console` output,
`process.exit`, the clock and randomness) and the operating system:

**Files and directories** take and give UTF-8 paths, with `/` or `\`
between components and a drive letter at the front (`C:/data`). A path past
the old 260-character limit works without any setting. A private mode (`0o600`,
`0o700`) gives the file an access list that only your user can read; the
other mode bits mean nothing on Windows. A symbolic link or junction as the
last component of a path a no-follow call opens fails with `ELOOP`, as on
Linux.

**The environment and the terminal** read the Windows environment and the
console: raw mode, the window size and key reads go through the Windows
console API.

**Child processes** (`spawnSync`, `spawn`, `spawnPiped` and the rest) start
the program directly, never through `cmd.exe`, with each argument quoted so
the child's C runtime reads back exactly the array you passed. A `.bat` or
`.cmd` file is refused (it would run under `cmd.exe`, which parses its
arguments again), and a name not found on `PATH` fails as it does on Linux.
The current directory is searched only when `PATH` names it. `kill` with signal
9 or 15 ends the child, which then exits with `128 + signal`, as a shell
reports it on Linux.

**The network** (`nish:net`, and `std/net` above it: `serve`, `fetch`,
TLS, Postgres) runs on Winsock, and a failure answers the same Linux error
number it does on Linux (`-111` for a refused connection, `-11` for one that
would block). TCP, UDP and Unix-domain stream sockets work, with these
differences:
- The `poll*` calls wait with `WSAPoll`. It looks at every socket in the
  set on each wait, so a server's cost per wait grows with its open
  connections, and its timeout is whole milliseconds, so `pollWaitBatchUs`
  rounds up. A server that holds tens of thousands of connections belongs
  on Linux.
- `udpSendBatch` and `udpRecvBatch` send and receive one datagram at a
  time: the same results, without Linux's batching. A segment size
  or an ECN mark above `0` answers `-95` here, as on macOS.
- `unixSocketPair` builds its pair from a listener on a fresh random path
  in the temporary directory, which it deletes once the pair is connected.
  Where Windows has no Unix sockets (before Windows 10 1803, and Wine), it
  connects the pair over `127.0.0.1` instead.
  A `@name` (abstract) Unix path, `SO_REUSEPORT` (flag 1 of
  `tcpListenFlags`, and any flag of `udpBind`) and a `NET_UNIX_SEQPACKET`
  pair answer `-95`.
- A descriptor that is not a socket answers `-9`, as a closed one does,
  where Linux answers `-88`: on Windows every descriptor the network calls
  take is a socket or a poll loop.
- `pollWait` may report a connection the program shut itself with
  `netShutdown(fd, 2)` as writable only, where Linux also reports it
  readable and hung up.

**`nish:async`**: tasks, timers and `await` on a socket run on the same
`WSAPoll` wait.

**Certificates and DNS**: with neither `SSL_CERT_FILE` nor `SSL_CERT_DIR`
set, `https` trusts the roots in Windows' own `ROOT` certificate store. The
resolver asks the nameservers Windows is configured with and reads the
`hosts` file under `%SystemRoot%\System32\drivers\etc`.

**Threads**: `--threads` and the data-parallel forms run on Windows
threads, through the winpthreads library linked into the `.exe`, so no DLL
ships beside it. A `scopeWithStack` task that overflows its stack does not
stop the program there as it does on Linux: under Wine it ends that thread
alone, and `join()` answers `Ok()` with the task's answer never stored. Give
such a scope a stack sized for its deepest task.

**SQLite** (`std/sqlite.ts`) uses SQLite's own Windows file layer. Its
`openDatabase` takes the VFS name `"unix"`, meaning SQLite's default, and
answers `SQLITE_MISUSE` for `"unix-excl"`, `"unix-dotfile"` and
`"unix-none"`, which only POSIX systems have.

A program that reaches anything else is refused when it compiles, with exit
status 2 and the chain of calls that reaches it:

- **What Windows does not have** is refused for good: POSIX signals, user ids
  and mode bits, handing a child the program's descriptors, and passing
  descriptors over a Unix socket. So is an import of `nish/sync/shm`,
  `nish/sync/ring` (shared memory), `nish/net/prefork` or the HTTP/3 server:

  ```log
  `signalFd` reaches POSIX signals, which `x86_64-w64-windows-gnu` does not have — the chain that reaches it: main.ts:9:18 calls watch, main.ts:6:26 calls signalFd
  ```

- **`--debug-arena` and `--sandbox`** are refused before anything compiles:
  the debug arena is not ported, and `--sandbox` confines a Linux process.

The same refusals hold without `--link`, so writing the IR for this target
checks a program for them too.

### A program that draws

A program that imports `nish/gpu` or `nish:gfx` links for Windows against
Windows builds of wgpu-native and SDL3, and draws with Direct3D 12.
`scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu` downloads wgpu-native's
mingw build and builds SDL3 from source with mingw-w64's compilers, so it
needs the C++ compiler, CMake and Ninja too:

```sh
sudo apt-get install gcc-mingw-w64-x86-64 g++-mingw-w64-x86-64 cmake ninja-build lld
sh scripts/fetch-gfx.sh --target x86_64-w64-windows-gnu
nish examples/gfx/triangle.ts --link triangle.exe --target x86_64-w64-windows-gnu
```

They go into `build/gfx/windows-x86_64/`, where a Windows link looks for them;
`NISH_GFX_PREFIX` names another install. Both are linked in statically, so the
`.exe` is the one file to copy, and it imports only DLLs Windows ships (the
ones above, and `user32`, `gdi32`, `ole32`, `winmm` and the others SDL3 and
wgpu-native call; Direct3D 12 itself is loaded when the program runs). Without the libraries the link stops before it starts and
names the `fetch-gfx.sh` command to run. Run the program on Windows.

## Android

On Linux on x86-64, `--target aarch64-linux-android` builds a program for a
64-bit ARM phone (`arm64-v8a`, Android's own name, means the same target), and
`--target x86_64-linux-android` builds one for the emulator on a PC. The
program runs on Android 10 and later. It links with Google's Android NDK, which
brings its own compiler, linker and C library. Download the
[NDK for Linux](https://developer.android.com/ndk/downloads), unpack it, and set
`ANDROID_NDK_HOME` to its directory:

```sh
export ANDROID_NDK_HOME=/opt/ndk
nish app.ts --link app --target aarch64-linux-android
```

In a checkout of the nish repository, a script fetches the release nish is
tested with. The npm package does not have it:

```sh
sh scripts/fetch-android.sh --accept-licenses
```

It checks the NDK against a pinned SHA-256 and puts it in `build/android/ndk`,
where that checkout's compiler looks when `ANDROID_NDK_HOME` is not set. The NDK
is under Google's licence, which you have to accept: without
`--accept-licenses` the script prints where to read it and stops.

The result is a command-line program, not an app you can install. It is linked
statically, so it is one file with nothing to put beside it. Run it on a phone
or an emulator through `adb`, or on the machine that built it with
`qemu-user`:

```sh
adb push app /data/local/tmp/app
adb shell /data/local/tmp/app

qemu-aarch64 ./app
```

### What differs on Android

**The system's name.** `process.platform` answers `"android"`, and
`saveFolders` in `nish/host/save-place` answers the folders it does on Linux.

**Secrets.** `nish/credential` keeps them in files. A store that asks for the
Keychain or the Secret Service answers `CRED_E_STORE`, because a phone has
neither.

**Starting a program** (`spawnSync`, `spawn` and the rest) works from
`adb shell`. Inside an app, Android decides which programs may run, so a call
may fail there; handle its error.

**Certificates and names.** Android keeps its trusted certificates and its
nameservers where `https` and the resolver do not look yet. Set `SSL_CERT_FILE`
to roots you ship with the program, as
[TLS certificates](tls-certificates.md) shows, and connect by address or give
the resolver its nameservers.

**Time zones.** Android keeps no time-zone files where `nish/temporal` looks
for them. Set `TZDIR` to a directory of them that you ship with the program if
it asks for a zone other than UTC.

**A faster listener.** Android blocks io_uring for apps, so a listener opened
with `NET_LISTEN_RING` works but [serves descriptors](networking.md), as on a
Linux kernel without io_uring, and `netRingState()` answers `-38`.

### What an Android build refuses

Each of these stops with exit status 2, unless it says otherwise.

- **No NDK.** The message ends with the directory that holds no NDK:

  ```log
  error: --link --target aarch64-linux-android needs the Android NDK: set ANDROID_NDK_HOME to its directory, or, in a checkout of nish, fetch it with `sh scripts/fetch-android.sh --accept-licenses`, which accepts Google's licence; /opt/ndk holds no toolchains/llvm/prebuilt/linux-x86_64/bin/clang
  ```

  With `ANDROID_NDK_HOME` unset and no `nish` package found, there is no such
  directory. The message then ends with where it looked for the package.

- **Shared memory and prefork.** An import of `nish/sync/shm`,
  `nish/sync/ring` or `nish/net/prefork` is refused when the program compiles,
  with or without `--link`, with exit status 1:

  ```log
  `nish/sync/shm` reaches POSIX shared memory, which `aarch64-linux-android` does not have
  ```

- **`--sandbox`**, which confines a Linux process. Android confines each app
  itself.
- **`--lib`**: an Android library is not supported yet.
- **A program with a window.** One that calls `nish/gpu` or `nish:gfx` is
  refused at the link, with exit status 3:

  ```log
  error: the module calls runtime/gfx/, which --target aarch64-linux-android cannot link yet: a program with a window is not supported on Android
  ```

- **An `rpath` in a package's `"nish"` field**, with exit status 1: a static
  binary has no run path.

## The build cache

A cross link keeps its compiled runtime and SQLite in the
[build cache](cli.md#running-a-program-nish-run) beside the native ones, keyed by the
target and, for Linux, Windows and Android, the sysroot (a Windows or Android
link keeps only the runtime units that system has), so a second cross link compiles only your program,
and switching between the native and the cross build rebuilds neither.
