---
name: WP120 — phone apps
priority: -10
overview: Lets a Nish game run as an app on Android phones and iPhones, from the same code, shaders and graphics library as the desktop. Adds the two targets to the compiler, connects the graphics runtime to a phone's screen, and gives an app what a phone expects - pausing, saving, vibration, sharing, rotation and 120 Hz.
issue: 4429
stages:
  - id: phone-s1-android
    title: WP120 S1 — Nish programs build for Android
    goal: nish --link --target aarch64-linux-android builds a program with the Android NDK, and it prints what the desktop build prints.
    verification: node tests/run.js android && node tests/run.js cross_link && node tests/run.js windows && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js c-symbols && node tests/run.js budget && node tests/run.js ci-scope && node tests/run.js guide && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && NISH=build/nish bash docs/cookbook/regen.sh --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4430
    todos:
      - id: phone-s1-triples
        content: Add aarch64-linux-android and x86_64-linux-android to src/codegen/target.ts and every place that tests a triple's text; done when tests/cases goldens for the two C-call rules show Android's own answers — see WP120 S1
        status: pending
      - id: phone-s1-refusals
        content: Make the Windows refusals a table by target and add Android's; done when each refused builtin and module has a tests/link case naming the target and the Windows messages are unchanged — see WP120 S1
        status: pending
      - id: phone-s1-runtime
        content: Give the runtime an Android branch for the compact arena, process.platform and the units left out; done when the runtime's Android build passes the range test under qemu-aarch64 with 0x70000000 already taken — see WP120 S1
        status: pending
      - id: phone-s1-link
        content: Link with the NDK that ANDROID_NDK_HOME names in scripts/build.sh and src/compile.ts, and add scripts/fetch-android.sh for the pinned one; done when the listed programs print the same under qemu-aarch64 as natively — see WP120 S1
        status: pending
      - id: phone-s1-guide
        content: Add Android to docs/guide/using-nish/cross-compiling.md and docs/LANGUAGE.md; done when the guide checks pass and each refusal it shows is the real text — see WP120 S1
        status: pending
  - id: phone-s2-app
    title: WP120 S2 — a game that is an Android app
    goal: A nish/gfx game builds into an .apk with one script, and CI plays it in an Android emulator on every graphics change.
    verification: node tests/run.js gfx && node tests/run.js android && node tests/run.js ci-scope && node tests/run.js c-symbols && node tests/run.js guide && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4431
    todos:
      - id: phone-s2-libraries
        content: Teach scripts/fetch-gfx.sh the two Android targets; done when both prefixes hold SDL3 and wgpu-native from checked downloads and a wrong checksum still installs nothing — see WP120 S2
        status: pending
      - id: phone-s2-library
        content: Link a gfx program for Android as a shared library that exports SDL_main and JNI_OnLoad alone, and open an Android surface in runtime/gfx/nish-gfx.c; done when a check reads both from the file and its segments are aligned to 16 KiB — see WP120 S2
        status: pending
      - id: phone-s2-example
        content: Write examples/phone-app with its Android half and build.mjs; done when it makes an .apk without Gradle and apksigner verifies it — see WP120 S2
        status: pending
      - id: phone-s2-ci
        content: Add the gfx-android job and its lane; done when it plays the example in the emulator, checks its picture against the grid and fails on a planted wrong colour — see WP120 S2
        status: pending
      - id: phone-s2-guide
        content: Start docs/guide/using-nish/phone-apps.md with its route and extend docs/security/gfx.md; done when the guide checks and security-scope pass — see WP120 S2
        status: pending
  - id: phone-s3-iphone
    title: WP120 S3 — the same game on an iPhone
    goal: The example builds on a Mac into an Xcode project and an app, and CI plays it in the iPhone simulator.
    verification: node tests/run.js android && node tests/run.js iphone && node tests/run.js cross_link && node tests/run.js gfx && node tests/run.js ci-scope && node tests/run.js c-symbols && node tests/run.js guide && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4432
    todos:
      - id: phone-s3-triples
        content: Add aarch64-apple-ios and aarch64-apple-ios-simulator to the compiler with their refusals; done when both write IR on Linux with Apple's C-call rules and a --link off a Mac says to use one — see WP120 S3
        status: pending
      - id: phone-s3-runtime
        content: Give the runtime an iPhone branch for processes, the keychain and the compact arena; done when CI's Mac compiles every unit for a phone and the simulator with no warning — see WP120 S3
        status: pending
      - id: phone-s3-surface
        content: Fetch SDL3 and wgpu-native for both and open a Metal surface under SDL's uikit driver; done when the example draws its first frame in the simulator — see WP120 S3
        status: pending
      - id: phone-s3-example
        content: Add the iPhone half of examples/phone-app, which writes an Xcode project and builds it with xcodebuild; done when an unsigned device build and a simulator build both finish on CI's Mac — see WP120 S3
        status: pending
      - id: phone-s3-ci
        content: Add the gfx-iphone job and its lane, for releases and ci:full; done when it plays the example and checks its picture — see WP120 S3
        status: pending
  - id: phone-s4-manners
    title: WP120 S4 — an app that behaves like one
    goal: A phone game survives a phone call, keeps its save, turns, vibrates, shares and runs at the screen's own rate, with the calls a page already uses.
    verification: node tests/run.js gfx && node tests/run.js android && node tests/run.js iphone && node tests/run.js c-symbols && node tests/run.js guide && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js instruction-coverage && node scripts/security-scope.mjs && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4433
    todos:
      - id: phone-s4-pause
        content: Stop drawing, steps and sound when the app leaves the screen and take a new surface when it returns; done when CI sends the example away and back 10 times and it draws the same picture with the clock not having jumped — see WP120 S4
        status: pending
      - id: phone-s4-save
        content: Give nish/host/save a place on each phone; done when CI writes a save, ends the app, starts it again and reads it back — see WP120 S4
        status: pending
      - id: phone-s4-device
        content: Make deviceVibrate and deviceShare work in an app; done when CI sees the vibration request and the share sheet on Android and the calls answer true in the simulator — see WP120 S4
        status: pending
      - id: phone-s4-screen
        content: Honour App.landscape, the safe edges and the screen's rate in an app; done when CI reads a turned size, uneven edges on a screen with a cut-out and the rate the app asked for — see WP120 S4
        status: pending
      - id: phone-s4-guide
        content: Finish docs/guide/using-nish/phone-apps.md and the phone part of docs/guide/using-nish/gfx-games.md; done when the guide checks pass and each call's table has a phone app column — see WP120 S4
        status: pending
---

# WP120 — phone apps

## Context

A Nish game runs in a phone's browser today ([WP115](wp115-phone-games-and-c-pages.plan.md)) and as a program on Linux, macOS and Windows. It can't be a phone app. In a browser, a game is held to 60 frames a second on an iPhone, and it can't use the phone's own graphics features.

`nish/gfx` was built for this. The desktop half draws with [wgpu-native](https://github.com/gfx-rs/wgpu-native) and opens its window with [SDL3](https://libsdl.org), and both run on phones. A trial on 2026-12-29 (main at `334343c8`, NDK r30, Android 10 as the oldest version) found:

| Tried | Result |
| --- | --- |
| The 20 native units of `runtime/` compiled for Android | all compile, none changed |
| A program with a `Map`, linked and run under `qemu-aarch64` | prints what the desktop prints |
| `examples/gfx/demos/nave.ts` with SDL3 3.4.20 and wgpu-native v29.0.1.1 | links as a phone's library of 9 MB, once `nish-gfx.c` can name Android's surface (7 lines) |
| That library in an app, without Gradle | a 3.7 MB `.apk` for one kind of processor |

The app then ran in an Android 14 emulator on a software GPU, with no KVM, and drew the moving cathedral at 1280 by 720 through Vulkan. Two things went wrong on the way, and each is a rule below. The library loaded only once the NDK's static C++ library was linked in, because wgpu-native needs it, and nothing had said so, since a shared library may be linked with symbols missing. And pressing Home ended the app with an abort, because Android had taken its window away while it drew.

wgpu-native also publishes static libraries for iPhones and the iPhone simulator at that version. Nothing was tried for iPhone, because that needs a Mac.

## Approach

```mermaid
flowchart LR
  S1[S1 Android programs] --> S2[S2 Android app] --> S3[S3 iPhone app] --> S4[S4 phone behaviour]
  W[WP114 finished] --> S2
  S4 --> N[WP119]
```

One after another, because each edits the build script, the fetch script or the graphics runtime the last one did. S1 can start at once. S2 waits for WP114 (#4146), whose open stages edit `runtime/gfx/nish-gfx.c` and `std/gfx.ts`.

1. **The desktop half, on a phone.** An app is the native build: the same `std/`, the same C, the same wgpu-native, the same WGSL. A phone draws through Vulkan or Metal. No second renderer and no web view.
2. **Nish owns the loop,** as on the desktop. SDL runs `main` on a thread of its own on Android, and on an iPhone it keeps the system's events moving while the program polls. `runApp` doesn't change.
3. **The system's own tools make the app.** On Android these are the NDK, `aapt2`, `d8` and `apksigner`; on a Mac, `xcodebuild`. Nish has no app format of its own, and the example shows each command.
4. **The same calls.** Where a page has a call for something, an app answers the same one. This plan adds no phone-only module.

### Rules for every stage

- The IR and binaries of every existing target stay byte for byte the same, but for what a stage names.
- Each download is pinned by version and sha256, as `scripts/fetch-gfx.sh` does.
- A program's code never asks which phone it is on to work. `process.platform` answers `"android"` or `"ios"` for one that wants to know.
- A phone-only file is linked only for a phone.
- Cloud sessions have no Mac and no fast emulator. S2 to S4 use CI's jobs for that, a push at a time, and say in the PR which facts come from there.

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/security/README.md`, `tests/nish-cmp/**` (one new file a change), `tests/section-reads.json`, `tests/runner-costs.json`, `tests/shard-costs.json`, `docs/guide/index.md`, `docs/guide/using-nish/standard-library.md`, `docs/wp7-runtime.md`, `tests/runtime-budgets.js`, `docs/wp10-ci.md`, `scripts/section-reads.mjs`, `scripts/shard-costs.mjs`, `THIRD_PARTY_NOTICES.md`.

**Generated, rebuilt by any stage and never edited by hand:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/**`, `std/gpu/sys.ts`.

## WP120 S1 — Nish programs build for Android

**Owns:** `src/codegen/target.ts`, `src/codegen/c-abi.ts`, `src/capabilities/{capabilities,c-symbols}.ts`, `src/driver/{compilation,run-cache}.ts`, `src/compile.ts`, `src/diagnostics/codes.ts`, `scripts/build.sh`, `scripts/fetch-android.sh` (new), `runtime/{runtime,runtime-os,runtime-shm,runtime-sandbox,runtime-uring}.c`, `runtime/nish.h`, `std/host/save-place.ts`, `docs/LANGUAGE.md`, `docs/guide/using-nish/cross-compiling.md`, `docs/guide/using-nish/cli.md`, `runtime/nish.d.ts`, `std/credential.ts`, `.github/workflows/ci.yml`, `docs/security/{supply-chain,runtime,sandbox,credential}.md`, `tests/cases/ffi_*_android.*` (new), `tests/link/android_*/**` (new), `tests/suite/{android,link,sections,harness}.js`, `tests/run.js`, `tests/runtime/range-test.c`, `scripts/ci-scope.mjs`, `tests/suite/ci.js`

**Starts** at once.

```sh
sh scripts/fetch-android.sh --accept-licenses
nish app.ts --link app --target aarch64-linux-android
```

- **Two triples:** `aarch64-linux-android` for phones and `x86_64-linux-android` for the emulator. `arm64-v8a` is an alias of the first. The oldest Android is 10 (API 29), written in one place and passed to clang as `--target=aarch64-linux-android29`.
- **Places that test a triple's text** and would answer wrongly: `cExtendsNarrow`, which would say yes on ARM64; the layouts; `runtimeEntryUnits`; and `crossLinkFor`. Each gets a case that fails with its Android branch taken out. `zeroBasedLinks` answers no for Android already, and a case holds it to that. The two `ffi_*_android` cases show how small integers and structs are passed.
- **The compact arena.** On Linux it reserves 15 GiB at the fixed address 1 GiB. An Android app's own Java runtime already uses parts of that range, near `0x70000000`, so the program would stop before `main`. On Android it takes the based form that macOS and Windows use, and compiled code must not treat the base as a constant.
- **Refusals.** `windowsRefusal` and `windowsRefusedModule` become one table by target, and NL2861's message names the target in use. `--sandbox`, which `src/compile.ts` refuses by triple in a check of its own, is refused too. Android refuses the landlock sandbox, prefork, POSIX shared memory (`shm_open` is a stub there) and io_uring, which Android blocks for apps. `spawnSync` and its kind work from a shell and may fail in an app; the guide says so and nothing is refused.
- **`process.platform`** answers `"android"`, as Node does there. `runtime/nish.d.ts` lists the new answer. `std/credential.ts` asks it for a keychain, and answers that a phone has none. `nish/host/save` keeps its files under `$HOME`, as on Linux.
- **The NDK** is read from `ANDROID_NDK_HOME`, or from `build/android/ndk`, where `scripts/fetch-android.sh` puts r30. That script also fetches the build tools and platform 36 for S2. Google's licence has to be accepted by a person, so without `--accept-licenses` it prints where to read it and stops. CI passes the flag.
- **Compiled by which clang.** The IR and the C go through the NDK's own clang and lld. Nish's IR is written for LLVM 18 and the trial read it with 21; `llvm-as` 18 still checks it.
- **A program with no `nish/gfx`** is linked statically, so it runs from `adb shell` and under `qemu-aarch64`. A gfx program is refused with "use S2's" until S2.
- **Checks,** in a section named `android`: programs for `Map` and hashing, floats, files, threads, async sockets on loopback, SQLite and a panic's text and exit status, each built natively and for ARM64 Android and compared. It needs the NDK and `qemu-user`, and is a counted skip without them. CI's `test` job runs it in one shard, which fetches the NDK first, as the `windows` section's shard installs Wine. `qemu-user` is installed there already.

**Pre-approved:** `.github/workflows/ci.yml` — in the `test` job, one step that fetches the NDK in the shard that needs it, beside the one for Wine. `scripts/ci-scope.mjs` — that need's name in `NEEDS`, and the files the section reads.

## WP120 S2 — a game that is an Android app

**Owns:** `runtime/gfx/**`, `runtime/phone/**` (new), `std/gfx.ts`, `scripts/build.sh`, `scripts/fetch-gfx.sh`, `scripts/fetch-android.sh`, `src/compile.ts`, `src/capabilities/c-symbols.ts`, `examples/phone-app/**` (new), `docs/guide/using-nish/phone-apps.md` (new), `docs/security/{gfx,supply-chain}.md`, `tests/suite/{android,ci,gfx}.js`, `tests/gfx/android*` (new), `tests/gfx/phone-programs.json` (new), `tests/gfx/checks/android.js` (new), `tests/gfx/grids/phone-*.txt` (new), `tests/gfx/windows.js`, `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`

**Pre-approved:** `.github/workflows/ci.yml` — one new job, `gfx-android`, on `ubuntu-latest`, its output in `scope` and its name in `ci-gate`'s `needs`. `scripts/ci-scope.mjs` — its lane, run on a pull request that changes graphics code, as `gfx_windows` is.

**Starts after** S1, and after WP114 (#4146) has closed.

```sh
node examples/phone-app/build.mjs android --out build/phone-app
adb install build/phone-app/game.apk
```

- **The link.** `nish game.ts --link libmain.so --target aarch64-linux-android` makes a shared library, because Android loads an app's code that way. It exports `SDL_main`, which calls the program's `main`, and `JNI_OnLoad`, and hides the rest. It is linked with `-lc++_static -lc++abi`, which wgpu-native needs, and with `-z defs`, so that a missing symbol fails the link and not the phone. Its segments are aligned to 16 KiB, which Google Play asks for from 2027-02-01.
- **The screen.** `nishgfx_surface_create` learns `WGPUSurfaceSourceAndroidNativeWindow`, from SDL's `android` driver. The size is the screen's real pixels.
- **`console.log`** goes to Android's log under the program's name, since an app has no terminal. `runtime/phone/entry-android.c`, the entry the link adds, does this; the program doesn't change.
- **The example.** `examples/phone-app` is a small game on `nish/gfx` with touch: `game.ts`, `android/AndroidManifest.xml`, `android/Main.java` (a class of a few lines over SDL's `SDLActivity`) and `build.mjs`. SDL's Java files are compiled from the pinned SDL download, not copied into the repository. `build.mjs` calls `javac`, `d8`, `aapt2`, `zipalign` and `apksigner` with a debug key it makes, and prints each command. It needs a JDK, 17 or later. The app is for testing on your own phone; the guide links to Google's page for the rest.
- **Leaving the app** may still end it in this stage. S4 mends that, and the guide page isn't linked from the index until then.
- **`game.ts` is one file for all.** The same source builds for the desktop and, through `index.html`, for a page. A check builds all three.
- **A phone with no Vulkan** gets the message `runApp` gives when no adapter answers, shown in a system dialog through `SDL_ShowSimpleMessageBox`, and the app closes.
- **CI.** `gfx-android` plays every program in `tests/gfx/phone-programs.json`, a list a later stage adds to without touching the job. It starts with the example, `examples/gfx/triangle.ts`, `tests/gfx/sprites-offscreen.ts` and `examples/gfx/demos/nave.ts`, built for x86_64. It starts the emulator's headless test image of Android 14 with KVM and software Vulkan, installs each, and reads two things: the picture the program reads back itself, printed as a grid in the log, and one screenshot, to show that it reached the screen. The first is compared with the grid of the `gfx` job. It aims to finish within 15 minutes. If the emulator's Vulkan refuses a feature a program needs, that program's check is a counted skip that names the feature, and at least the triangle and the example must draw.

## WP120 S3 — the same game on an iPhone

**Owns:** `src/codegen/{target,c-abi,emit}.ts`, `src/capabilities/{capabilities,c-symbols}.ts`, `src/driver/{compilation,run-cache}.ts`, `src/compile.ts`, `src/checker/std-modules.ts`, `runtime/{runtime,runtime-os,runtime-shm,runtime-keychain}.c`, `runtime/gfx/**`, `runtime/phone/**`, `runtime/nish.d.ts`, `std/credential.ts`, `scripts/{build,fetch-gfx}.sh`, `std/host/save-place.ts`, `examples/phone-app/**`, `docs/LANGUAGE.md`, `docs/guide/using-nish/{phone-apps,cross-compiling}.md`, `docs/security/{gfx,runtime}.md`, `tests/cases/ffi_*_ios.*` (new), `tests/link/ios_*/**` (new), `tests/suite/{iphone,ci,gfx,sections,harness}.js`, `tests/run.js`, `.github/workflows/ci.yml`, `scripts/ci-scope.mjs`

**Pre-approved:** `.github/workflows/ci.yml` — one new job, `gfx-iphone`, on `macos-latest`, its output in `scope` and its name in `ci-gate`'s `needs`. `scripts/ci-scope.mjs` — its lane, which runs on the Release PR and with `ci:full`, as `gfx_macos` does.

**Starts after** S2.

- **Two triples:** `aarch64-apple-ios` and `aarch64-apple-ios-simulator`. The oldest version is iOS 16. Both use Apple's ARM64 rules for C calls, which today are chosen by whether a triple ends in `darwin`, and both write IR on any host. A `--link` away from a Mac is refused as a macOS one is, and says that a GitHub macOS runner can do it.
- **`isDarwinBuild`** is asked for two different things: Apple's object format, which an iPhone shares, and macOS's own files and libraries, which it doesn't have. It becomes two questions, and the PR lists each place and which one it asks. The `.darwin.ts` twins stay macOS's.
- **Not on an iPhone:** starting another program, the keychain's list of trusted certificates, POSIX shared memory and signals from a terminal. Each is refused at the call, and its unit is left out of the link. `--sandbox` is refused as on macOS. `process.platform` answers `"ios"`, in `runtime/nish.d.ts` too.
- **The compact arena.** iOS limits how much address space an app may reserve, by phone. The based form asks for 15 GiB, then half of that, down to 1 GiB, and the limit it got is what the "used up" message names.
- **How it starts.** SDL has to own an iPhone app's `main`: `SDL_RunApp` calls Apple's `UIApplicationMain`, and that calls the program. So on these two triples the compiler names its C wrapper `nish_app_main` in place of `main`, and `runtime/phone/entry-ios.m` includes `SDL_main.h` and calls it. An iPhone program without `nish/gfx` can't be linked, and says so.
- **The link** makes a static library. `scripts/build.sh` refuses a gfx program with `--lib` today, and makes this one exception. Then the example's Xcode project links it with SDL3, wgpu-native and Apple's frameworks. `scripts/build.sh --print-frameworks ios` lists them, so they are written once.
- **The surface** is a Metal layer, as on macOS. `nishgfx_surface_create` tests for SDL's `cocoa` driver today and learns `uikit`.
- **`examples/phone-app/build.mjs iphone`** writes `build/phone-app/ios/` with an Xcode project from templates in `examples/phone-app/ios/`, and runs `xcodebuild` for the simulator, or for a phone with `--device`. Without a team id a device build is unsigned, and the guide shows how to open the project in Xcode and pick a team. A free Apple account is enough to try an app on one's own phone for 7 days.
- **CI.** `gfx-iphone` makes both builds, starts a simulator, installs the example with `xcrun simctl`, and compares the grid it prints with the `gfx` job's. CI's Macs are virtual machines, so whether the simulator finds a Metal adapter is theirs to say: with none the picture is a counted skip, and the app must still start and say so in its own words.
- **Checks on Linux:** the IR of both triples, the refusals, and the templates' text.

## WP120 S4 — an app that behaves like one

**Owns:** `std/gfx.ts`, `std/gfx.wasm32.ts`, `std/gfx/{input,audio,clock}.ts`, `runtime/page-gfx.mjs`, `runtime/page-gfx.d.ts`, `runtime/page-gfx-screen.mjs`, `std/host/device.ts`, `std/host/device.phone.ts` (new), `std/host/save.ts`, `std/host/save-place.ts`, `src/checker/std-modules.ts`, `src/driver/compilation.ts`, `runtime/gfx/**`, `runtime/phone/**` (new), `scripts/build.sh`, `src/capabilities/c-symbols.ts`, `examples/phone-app/**`, `docs/guide/using-nish/{phone-apps,gfx-games}.md`, `docs/security/{gfx,host-device,host-save}.md`, `tests/gfx/phone-*` (new), `tests/gfx/checks/{android,phone}.js`, `tests/link/{gfx_save,host_device}*/**`, `tests/suite/{android,iphone,selfhost}.js`

**Starts after** S3. WP116 S5 (#4292) also edits `runtime/page-gfx.mjs`; whichever lands second merges `main` and keeps both.

| What | On a phone | How |
| --- | --- | --- |
| Leaving the app | drawing, `App.step`, `App.update` and sound stop; the clock doesn't jump on return | An SDL event watch, because iOS ends an app that draws after it has been told it is in the background. The surface is let go and made again, since Android takes the window away. The device, textures and buffers are kept |
| `App.onHide` (new: a hook, none by default) | called once before that, with time to write a save | A page calls it on `visibilitychange`, through an export its entry may have, and a desktop window when it is closed. The field is on both halves' `App`, so one source compiles for all |
| `nish/host/save` | the app's own folder | Android gives no `HOME`, so the entry sets it to the app's folder before `main`. An iPhone's own `HOME` is that folder already |
| `deviceVibrate` | vibrates | `VIBRATE` in the manifest; an impact on an iPhone, whose length can't be set |
| `deviceShare` | opens the system's share sheet | The states are a page's |
| `App.landscape` | holds the app in landscape | SDL's orientation hint. False lets it turn with the phone, and `gpu.resize` follows |
| Safe edges | what the notch and the home bar cover | SDL's safe area, which the shim reads already |
| The screen's rate | asked for on each start and return | `CADisableMinimumFrameDurationOnPhone` in the example's `Info.plist`; `Surface.setFrameRate` on Android |
| The back button | `KEY_BACK`; a game that doesn't read it is left, as other apps are | |

- **`runtime/phone/`** holds one C file for Android, which calls Java through JNI, and one Objective-C file for iPhone. Neither is linked elsewhere. `device.phone.ts` is the twin both phone targets compile, picked as `.windows.ts` twins are, and `tests/suite/selfhost.js` learns the suffix.
- **Text to share** is the program's own and goes to the system as plain text, never as a link the system opens. The security record covers this and the `VIBRATE` permission, the only one the example asks for besides the network, which it doesn't ask for.
- **A hidden app that is killed** starts again from its save. The guide shows `App.onHide` with `saveWrite`.
- **Checks.** In both CI jobs: away and back 10 times with the same picture and a step count that didn't jump; a save read after the app was ended; a turned screen. On Android also `dumpsys vibrator`, the share sheet as the top activity, and an emulator screen with a cut-out. What the simulator can't show, such as a felt vibration or 120 Hz, is listed in the PR for a person to try.

## Decisions

- **Approved:** by the owner, 2026-12-29, against main @ 334343c8d246ffda82193ec7fc2de561da2e008b
- **Phone apps before WP119.** Said 2026-12-29: native phone apps come before the work on frames the GPU drives.
- **Both Android and iPhone before WP119 starts.** Asked 2026-12-29.
- **The same WebGPU everywhere, to share nearly all code.** Said 2026-12-29.
- **Also approved with this plan:** one step in the `test` job that fetches the NDK for the `android` section.
- **Android's check on every graphics change, iPhone's before a release and with `ci:full`,** and the changes to `.github/workflows/ci.yml` and `scripts/ci-scope.mjs` that add them merge without asking. Asked 2026-12-29. Any other change to a CI file waits.
- **The owner has no Mac.** Asked 2026-12-29. iPhone apps are built and checked on GitHub's Macs, and no stage waits for a real iPhone.
- **Nish makes apps to test with, not store packages.** Said 2026-12-29. Release signing, store files, uploads and testing on rented phones are out of scope.
- **S1 and #4475 (WP99 S6) run at the same time.** Decided by the run's lead, 2026-12-30. #4475 is open and rewrites the classification code in `src/codegen/c-abi.ts`. `cAbiOf` there already answers AAPCS64 for `aarch64-linux-android` and System V for `x86_64-linux-android`, so S1 changes that file only where a test shows a wrong answer, and keeps such a change small. #4475 also takes the codes NL2964 to NL2985: S1 numbers any new code after them where the generator allows it. Whichever merges second merges `main` and renumbers.
- **Assumed:** the number WP120, Android 10 and iOS 16 as the oldest versions, ARM64 phones only, and Vulkan only on Android.
- **Assumed:** the example calls Google's and Apple's tools itself, without Gradle, so a build reads no project of someone else's making.
- **If an Android emulator can't draw in CI:** the job builds and starts the app, the picture check is a counted skip that says why, and the owner's Android phone is the proof, in the run's report.
- **If wgpu-native fails in the iPhone simulator:** the same, with the device build proven to link.

**Run:** merges on its own · report as a file · deadline 24h
**Before the run:** nothing for S1. WP114 (#4146) closed for S2.

## Acceptance

1. One game source builds for the desktop, a page, Android and an iPhone, with no line that asks which it is.
2. The example's picture in the Android emulator matches the grid the `gfx` job draws.
3. The example starts in the iPhone simulator and, where that has a Metal adapter, matches the same grid.
4. A game sent away and brought back 10 times keeps its picture, its clock and its save.
5. A program that calls something a phone lacks is refused when it is compiled, naming the call and the target.
6. Every existing target's goldens, sizes and `bench/realtime` rows are unchanged.

## Out of scope

- Release signing, Google Play and App Store packages, uploads, store listings, purchases, push messages and achievements.
- Building for an iPhone without a Mac.
- 32-bit phones, Android on a watch or a television, tvOS and visionOS. An iPad and an Android tablet run the phone app, unmeasured.
- OpenGL ES, for phones without Vulkan.
- Typing with the phone's keyboard, the camera, location and motion sensors.
- `std/ui` as a way to write an ordinary app: it draws in an app as it does in a window, and no more is promised here.
- The system's trusted certificates on a phone. A program that opens TLS gives its own, as `docs/guide/using-nish/tls-certificates.md` shows.

## Tests

| What | Like |
| --- | --- |
| The `android` section | `cross_link` in [tests/suite/link.js](../../tests/suite/link.js): build for another machine, run under qemu, compare |
| Refusals | `tests/link/windows_*_refused` |
| Pictures from another machine's build | [tests/gfx/windows-readback.mjs](../../tests/gfx/windows-readback.mjs) |

## Verification

Each stage's `verification` line lists its commands. In a cloud session `scripts/fetch-android.sh --accept-licenses` and `apt-get install qemu-user` make the `android` section run; read its skip count. The emulator can be run there without KVM (`ANDROID_I_WANT_MY_TCG=yes`), slowly, to look into a failure of the CI job. S1 to S3 change `src/`, so each also builds with the seed. S3 and S4 carry `ci:full` before they merge, so that the iPhone job runs.
