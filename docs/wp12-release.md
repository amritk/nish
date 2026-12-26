# WP12: Release engineering and production hardening

**Status:** complete, and the process below is the one in use. Releases are cut
by the train in `.github/workflows/release-pr.yml` and built and published by
`.github/workflows/release.yml`; npm publishing has been automatic since 0.11.0 (#205); 0.10.0, the first version
on the registry, was published by hand.
User-facing install instructions are in [INSTALL.md](INSTALL.md).

## The package

`nish` is an installer, not a compiler. `package.json#files` ships
`bin/` (`bin/nish`, `bin/launcher.js`, `bin/packaging.js`: plain JavaScript,
no build step), `runtime/`, `scripts/` minus the repository-only tools,
`std/`, `README.md`, `LICENSE`, `llms.txt`, `docs/AI.md` and
`docs/INSTALL.md`. `npm pack --dry-run` lists it.

`bin/nish` finds the prebuilt native compiler for this machine and hands over
to it. The binary arrives as one of four `@amritk/nish-<asset>` packages
declared as `optionalDependencies` with `os` and `cpu` set, so npm installs
the matching one. **Nothing is compiled on a user's machine on any path**:
each platform package is the binary `release.yml` built, `--verify`d and
smoke-tested on hardware of its own architecture, packed by
`scripts/platform-package.mjs` from the same staged directory as the release
tarball. A machine with no prebuilt binary (musl, FreeBSD, 32-bit) gets a
diagnostic naming the four supported platforms and exit 3.

The compiler finds `scripts/build.sh`, `runtime/` and `std/` from its package
root (`packageRootCandidates` in `src/compile.ts`): the directory above the one
`argv[0]` names, then the same for its real path, and the working directory
last, only when the compiler's own real path lies inside it (CLI-2,
[docs/security/](security/README.md)), so `--link` never runs a stranger's
`scripts/build.sh`.

`install.sh` at the repository root is the second channel: it reads `uname`,
downloads the release tarball for that platform and unpacks it into `~/.nish`,
with no Node anywhere. `tests/run.js` drives its platform mapping against
every row of `.github/seed-targets.json`. There is no `nish upgrade`: the
compiler has no networking and the CLI no subcommand for it, so upgrading
belongs to whatever installed it (`npm update -g`, or the script again).

`--version` prints `VERSION` from `src/driver/branding.ts`, baked into the binary;
`tests/run.js` fails when it disagrees with `package.json`, and
`release-pr.yml` bumps both. `prepublishOnly` runs `npm run check && npm test`.

The `// ---- WP12: package` block of `tests/run.js` packs the tarball, installs
it into a temporary prefix, checks that with no platform package the installed
`nish` refuses with exit 3 (one `NL0002` object under `--json`), then installs
a platform package built from this checkout's compiler and links and runs a
program from an unrelated directory. A stub binary checks that the launcher
passes argv through, returns the exit status, re-raises a signal, and refuses a
binary that will not start.

## What the launcher costs

Measured at 0.3.0 on x86_64-linux, 20 runs of `--version`:

| What is on PATH | Per invocation |
| --- | ---: |
| the native binary itself (`build/nish`) | 2.7 ms |
| the node shim, spawning that binary | 94 ms |
| the shim after `scripts/postinstall.mjs` has replaced it | 3.2 ms |

So `scripts/postinstall.mjs` replaces `bin/nish` with a one-line `/bin/sh`
`exec` of the binary. It execs the binary where it lies rather than copying it:
npm reaches the command through the `node_modules/.bin` symlink, and a copy
reached that way looked for `scripts/build.sh` in `node_modules/` and broke
`--link` on every install. The compiler now also adds the real path of
`argv[0]` to its package-root candidates (2026-09-21), so an unswapped shim
resolves too, and `tests/run.js` invokes the installed command through `.bin`
and asserts which directory it resolves from.

The shim is the mechanism and the swap the optimisation. `--ignore-scripts`
leaves the shim, which still works at the middle row's price. The postinstall
**exits 0 whatever happens**, because a postinstall that can break `npm ci` is
worse than the startup cost, and it does nothing in a checkout (the landmark is
`src/compile.ts`, the check `scripts/bootstrap.sh` makes).

## Exit codes and failure modes

| Code | When | Message shape |
| ---: | --- | --- |
| 0 | success, and `--help` / `--version` | `wrote <file.ll>` / `linked <exe>: <bytes> bytes (<profile>)` on stderr; the usage text or the version on **stdout** |
| 1 | a diagnostic from the parser, validator or checker; a driver refusal (`--link` without `main`, several modules with a single `-o file.ll`); an unreadable input or unwritable output | `file:line:col: error: ...` with caret excerpt, or one line |
| 2 | usage *error*: unknown flag, missing argument, no inputs | `usage: ...` on stderr for no inputs; ``compile: unknown flag `--x`; run `nish --help` for the flags`` for a flag; one line naming what is missing (`compile: --profile needs one of ...`) for a missing argument |
| 3 | a program that had to run would not: no `scripts/build.sh` beside the compiler; `build.sh` (or the `clang` / `$CC` it runs) failed or could not be spawned; or `bin/nish` found no prebuilt compiler for this platform, or one that would not start | `--link: cannot find scripts/build.sh (looked in ...)`; build.sh's stderr then `--link: <build.sh> failed (exit N); the IR is in ...`; or the launcher's refusal naming the supported platforms |
| 70 | internal compiler error (`EX_SOFTWARE`, `src/support/ice.ts`) | `nish <version>: internal compiler error`, what broke, and a request to report it with the input and command line |

`--help` answers a question, so it prints on stdout and exits 0; no inputs
print the same text on stderr with exit 2, and an unknown flag one line. All three causes of exit 3 are one
`NL0002` object under `--json`, told apart by `message`. Every failure,
including exit 3 and 70, is one JSON object on stdout under `--json`
([wp10-ci.md](wp10-ci.md#failures-without-a-source-position)). `build.sh` runs
after the IR is written, so a toolchain failure names the `.ll` files to build
by hand. `nish run` uses the same bands until the program starts and returns
the program's own status after that.

The `// ---- WP12: exit codes` block of `tests/run.js` exercises each code: the
internal error through the `NISH_SIMULATE_ICE=1` test hook, a missing toolchain
with an empty `PATH`, and a build failure with `CC` pointing at a stub.

## Smoke test

`npm run smoke` (`scripts/smoke.sh`) builds every `examples/**/*.ts` that
declares `export const main` with `--link --profile size`, runs it, and prints
a size table. A program must exit 0 unless it carries `// smoke: exit <n>`;
`// smoke: argv <args>` gives it a command line, `// smoke: args <flags>`
extra compiler flags, and `// smoke: skip <reason>` leaves out a file that
declares `main` but is not a native program (a browser page's entry).
Each program's stdout must match its pin, `tests/smoke/<name>.stdout`, or
`tests/smoke/<name>.<host>.stdout` on a host that has one (`linux-arm64`,
`darwin-arm64`, `darwin-x64`), so an example whose output changes fails; `SMOKE_UPDATE=1 npm run smoke` rewrites
the pins that host reads from the run. CI's `examples` job runs it with
`NISH=build/nish`.
`release.yml` separately smoke-tests each unpacked tarball: `--version`, then
linking and running `hello.ts` and a program that imports `nish/text`, from a
directory unrelated to both the checkout and the unpack.

## What the release tarball carries

The staged directory `release.yml`'s `binaries` job builds is what both
channels ship: `bin/nish` (stage2), `runtime/`, `scripts/build.sh`, `std/`,
`LICENSE`, `INSTALL.md` and `docs/AI.md`, the language card an agent's
`nish --help` names by absolute path: the compiler looks for it under its own
root, which is this directory, not the main npm package beside it. `std/`
joined it on 2026-09-20; every release from
0.1.1 to 0.4.0 lacks it, so their compilers refuse any `import ... from
"nish/<module>"`. `nish-cmp` found that on its first run, and it is why
`cmpSince` in `.github/seed-targets.json` skips those seeds. `release.yml` has
three presence gates — the tarball, the platform package and the main
package — and each takes the standard-library modules from
`scripts/std-module-paths.mjs`, which reads `stdModuleNames` in
`src/checker/std-modules.ts` of the commit being released; `tests/run.js` checks that
the script's answer is every module `std/` has and that each gate calls it, so
adding a module never edits the workflow.

## The lockfile's copy of the platform pins

There is none any more, and that is the fix. The checked-in `package.json`
pins no platform package, so neither does `package-lock.json`.
`release.yml`'s Pack step runs `scripts/pin-platform-packages.mjs` on its
checkout just before `npm pack`. That writes one `@amritk/nish-<asset>` per
matrix row into `optionalDependencies`, each at the release's version. The
step then reads the pins back out of the packed tarball and fails if they are
not exactly those packages at that version. `release-pr.yml` bumps only the
version: in `package.json`, in both places in `package-lock.json`, and in
`src/driver/branding.ts`. CI's `lint` job holds every commit to
`npm ls --package-lock-only`, the Release PR and tags included.

What this replaced, so it is not rebuilt. The pins used to be checked in, in
two places that went stale separately: v0.4.0 shipped a lockfile root still
pinning 0.3.0 because the bump read only the top-level field. Worse, the
platform packages' own lockfile entries carry the `resolved` URL and
`integrity` hash of a tarball that does not exist until the release publishes
it. So every release commit landed one version behind, and from 0.11.0
`npm ci` refused `main` the moment the publish went out. A `lockfile` job then
waited up to half an hour for the registry, regenerated the lockfile, and
opened and merged a pull request. CI's lockfile check had to skip the Release
PR and tags, and `main` was red in between. Writing the pins at pack time
removes the job, the wait, the skip and the red window together. The published
package is the same: `tests/run.js` runs the pin script on a copy and checks
one pin per seed target at the current version.

## Release procedure

Releases ride a train; nothing is published from a developer machine.

1. **Merge pull requests as usual.** Every merge to `main` runs
   `release-pr.yml`, which computes the next version from the conventional
   commits since the last tag and opens or refreshes one
   **`chore(release): <version>`** pull request on `release/next`, carrying the
   version bump, `changelog/<version>.json` and the `CHANGELOG.md` section
   rendered from it. A `feat` moves the minor and anything else the patch;
   before 1.0 a break also moves the minor. Only conventional subjects become
   entries, and each skipped subject is named on stderr. The notes are
   reviewed before anyone can read them, and corrected in the JSON on that
   branch once it is locked, since a merge rewrites it until then.
   `scripts/changelog-gen.mjs` also honours a `Release-As: X.Y.Z` trailer,
   which can only raise the version; the project stays on 0.x until its owner
   says otherwise and does not use it (`CLAUDE.md`).
   `scripts/changelog-gen.test.mjs` pins the version rules.

   Opening the pull request needs **Settings > Actions > General > Workflow
   permissions > "Allow GitHub Actions to create and approve pull requests"**.
   Without it the branch is still pushed and the job warns with a link to open
   the pull request by hand. Neither this workflow nor the `release` and `npm` jobs read a
   repository secret; `playground`, beside `npm`, reads two.

2. **Approve the Release pull request's waiting run.** "Approve and run" on it
   is the start of a release, and a person's decision. Until it, the required
   `ci-gate` is unreported and the pull request cannot merge: `ci.yml`'s gate
   takes that name on `release/next` only in the run the approval dispatches.

   The button is `release-lock.yml`'s run. The job pushes `release/next` with
   the default `GITHUB_TOKEN`, whose `pull_request` runs GitHub holds as
   `action_required`; `release-pr.yml` keeps that one and deletes the other
   held runs, and the held runs of the commits it replaced. The approved run
   (`scripts/release-lock.mjs`) adds the **`release: locked`** label, then
   dispatches `ci.yml`, `pr-title.yml` and `interop.yml` at `release/next`.
   While the label is on, `release-pr.yml` leaves the branch alone, so the run
   finishes on the commit that was approved. Before the lock, each merge to
   `main` replaced that commit and cancelled its run: of the 58 `ci.yml` runs
   dispatched in the 34 hours after 0.74.0, 49 were cancelled and 3 passed.

   - `main` stays open. What merges during a lock is in the next release.
   - **To unlock**, remove the label. `release-pr.yml` rebuilds the branch from
     `main`, and the new commit waits for approval again. That is how a fix for
     a red run gets into the release: merge it to `main`, then unlock.
   - **To lock by hand**, add the label: it does what the approval does.
   - A person's push to a locked branch, a corrected note say, keeps the lock
     and tests the new commit. **Do not use "Update branch"**: it brings in
     commits the notes do not name. The lock compares the branch's base with the
     commit the notes were written at and refuses it, so no check starts and it
     cannot merge until it is unlocked and rebuilt.
   - **What merges during a lock does not conflict with it.** The Release pull
     request writes only the changelog, the version in `package.json`,
     `package-lock.json` and `src/driver/branding.ts`, and
     `docs/site/break/version.mjs`, and no other pull request writes those
     lines. The job stages them by name and fails if anything else changed.
     It used to rebuild `docs/site/break/` too, with the version inside, so any
     merge that moved `nish --help` or the game's sources conflicted (0.76.0
     did, twice). A generated file that has to name the version keeps it in a
     file of its own.
   - Were it to conflict all the same (a hand edit of a version line), unlock
     it and run `release-pr.yml` by hand: GitHub starts no `pull_request`
     workflow on a conflicted pull request, so removing the label alone does
     not rebuild it until the next merge to `main`.
   - A lock that lands while the job is pushing a new commit is taken off
     again, with a comment, because nobody approved that commit.

   A dispatched run reports its checks on the pull request's head commit. A
   pull request's required checks never count a dispatched run's check runs,
   so `ci.yml`'s gate also reports its outcome as a `ci-gate` commit status,
   which the ruleset's required `ci-gate` does count. GitHub refuses the merge
   while any run at the head waits for approval, required or not, which is why
   the others are deleted; one that cannot be is named in a warning, and
   approving or deleting it by hand clears the merge. A dispatched title check
   reads the commit's subject, which the job also uses as the title, and fails
   on any branch but `release/next`.

3. **Merge the Release pull request.** That is the act of releasing, and it is
   a human's decision. The workflow sees `changelog/<version>.json` without a
   `v<version>` tag, tags **the Release pull request's head**, and
   **dispatches `release.yml` at the tag**. The head is the commit that was
   tested and that the notes describe; the merge commit also carries whatever
   merged during the lock. A squash leaves the head out of `main`'s history, so
   GitHub says the tagged commit "does not belong to any branch", `git
   describe` on `main` does not find the tag, and a plain `git fetch` does not
   bring it (`git fetch --tags` does). `changelog-gen.mjs --last-tag` answers
   by version instead, and the next release's range is `<tag>..main`. Tagging
   the merge lost a change from the notes whenever something had slipped in
   before it, as #3289 was from 0.70.0 and #3499 from 0.73.0. The same job then
   opens the next Release pull request when something merged during the lock.

   GitHub can refuse a workflow's token a ref whose `.github/workflows/` differs
   from `main`'s, which a workflow edit merged during the lock would make so. If
   the tag push is refused, nothing is released, the job is red on every push to
   `main`, and its error holds the commands to push the tag by hand, which
   starts `release.yml` through its `push: tags` trigger.
   The dispatch is what starts the release: a tag pushed with the default
   `GITHUB_TOKEN` raises no `push` event, which is why `v0.1.0` was tagged and
   never built. `release.yml` keeps its `push: tags` trigger for a tag a human
   pushes.

4. **`release.yml`** runs on the tag:
   - `verdict` (`scripts/ci-verdict.mjs`) looks for a green `ci.yml` run that
     release-lock.yml dispatched at `release/next` on a commit with the tag's
     tree, and `ci` calls `ci.yml` through `workflow_call` only when it finds
     none ([wp10](wp10-ci.md#the-release-reuses-the-release-prs-run));
   - `targets` refuses anything but a tag equal to `package.json#version`, then
     asks `.github/seed-due.sh` which assets this version is due to carry;
   - `binaries` is a matrix over that answer, one job per target on a runner
     of its own architecture, with nothing cross-compiled: it checks the
     runner's `uname` against the row's `host` (it needs only `targets`, so it
     builds while `ci` runs), fetches the previous release
     for that platform as the seed, runs `scripts/bootstrap.sh --verify`,
     stages and tars the result, smoke-tests the unpacked tarball, and packs
     the platform package;
   - `release` checks every due asset is present, runs `npm pack` and checks
     the tarball's contents, renders the notes from `changelog/<version>.json`
     (cut at 120,000 characters, refused if empty), and creates the GitHub
     release with the npm tarball, the native tarballs, the platform packages
     and one `SHA256SUMS`. It `needs` the whole matrix, so one broken target
     stops the release rather than publishing three binaries of four.

5. **`npm`** publishes by npm's trusted publishing, platform packages first and
   the main package last, so a half-finished publish never leaves an
   installable main package whose binaries are missing. There is no token:
   each package trusts `release.yml` in `amritk/nish`, the job is the only one
   holding `id-token: write`, it runs no `npm ci`, and every version carries a
   provenance attestation. It publishes the tarballs downloaded back from the
   GitHub release, with `--access public` because a scoped package is private
   by default. A failed publish is fixed by re-running the job, which skips
   versions already on the registry. A package for a newly added platform must
   be published by hand once before trust can be set on it; the job names the
   two commands.
   Beside `npm`, `interop` runs `interop.yml` with the compiler `release` just
   published as the server image's seed; a red `interop` after a good publish
   is re-run alone (or fixed in a patch release), not a reason to delete the
   release.
   `playground` runs there too: it calls `playground.yml`, which builds
   `playground/dist` from the tag and deploys it to playground.nishlang.com on
   Cloudflare Pages. Nothing waits on it, and a red one leaves the last site up:
   re-run it alone while its release is the newest (an older one would put the
   older site back), or run the `playground` workflow by hand from `main` with
   `deploy` ticked. Unlike `npm` it does need a token, a repository secret; until
   the owner has done the one-time setup in
   [`playground/README.md`](../playground/README.md#deploying) the job fails and
   names the secret that is missing.

If a release is wrong, delete the GitHub release and the tag, fix, and release
a *new* patch version; never move a tag CI has already built. To preview the
train locally:

```bash
npm run changelog -- --next             # the version the commits imply
npm run changelog -- --version 0.2.0    # those notes, on stdout
npm pack --dry-run
```

## The bootstrap seed

**`src/` is built by the last released `nish`.** The seed is always a release,
never the working tree: `scripts/fetch-seed.sh` puts the newest release for
this platform in `build/seed/`, `NISH_BOOTSTRAP` names another binary, and
`scripts/bootstrap.sh` has no fallback when neither exists. CI's `bootstrap`
job builds `src/` with the newest release on every platform that release
carries a seed for, and each `binaries` row builds the new release from the
previous one.

The consequence: **a construct added in 0.N cannot be used by `src/` until
0.(N+1)**, the first release that understands it. This is rule 1 of
[wp14-selfhost.md](wp14-selfhost.md) §6 with its subject moved from stage0 to
the seed. `--verify` asserts `IR(stage1) == IR(stage2)` and stage3
byte-identical to stage2, and only reports `IR(seed) == IR(stage1)`, because a
release may emit better code than the one before it. 0.1.0 was the base case,
built by stage0; every later release is built by its predecessor.

## The provenance tag

From WP19 G6 until R6 each release also cut `ddc-<version>`, marking a commit
where stage0 and stage1 emitted identical IR for every module of `src/` (the
diverse-double-compiling half of the argument). R6 deleted stage0, so the
`ddc` job went with it. The tags already cut are never moved or deleted: they
are the only commits at which that property can be demonstrated again
([wp19-stage0-retirement.md](wp19-stage0-retirement.md), G6). `rebuild.yml`
builds forward from `ddc-0.6.0` to the latest release each month
(`scripts/ddc-chain.sh`, [security/supply-chain.md](security/supply-chain.md),
SC-29), and every week it builds the latest release again from its tag (SC-28).

## The npm name

**Decided 2026-10-22: the package is `nish`, and so is the command.** The
bare name belonged from 2014 to `stdarg`'s deprecated "Node.js Interactive
shell" (versions 0.0.0 and 0.0.1), which is why 0.10.0 to 0.18.0 were
published as `@amritk/nish` (0.19.0 was built under that name too, and its npm
publish failed) (decided 2026-09-19, when a scope was reversible
into a bare name and npm's dispute process was slow and could fail). The name
was handed over in October 2026, and 0.20.0 is the first release under it.

- The platform packages stay `@amritk/nish-<asset>`, the esbuild pattern
  (`esbuild` installs `@esbuild/linux-x64`): nobody types their names, they
  were already published and trusted by `release.yml`, and npm's spam check
  refused the unscoped `nish-<asset>` names outright. So the platform name is
  no longer the main name plus a suffix: `PLATFORM_PACKAGE_PREFIX` in
  `bin/packaging.js` spells it once, and `platformPackageName` is what the
  launcher, `postinstall.mjs`, `platform-package.mjs`, `release.yml` and
  `tests/run.js` call, and what `scripts/pin-platform-packages.mjs` calls to
  write the pins at pack time.
- `npm pack` names the main tarball `nish-<version>.tgz` and a platform one
  `amritk-nish-<asset>-<version>.tgz`, beside the release's
  `nish-<version>-<asset>.tar.gz`.
- `tests/nish/cli.ts` still reads the tool name from `bin`'s key rather than
  from `package.json#name`. The two strings agree again, but only `bin` is
  the tool.
- The standard-library prefix `STD_PREFIX` is `nish/`, which is now also the
  package's own specifier: `nish/text` from an installed package reaches
  `std/text.ts` through `exports`, the same file the compiler reads.
- `@amritk/nish` stays on the registry, deprecated with a pointer to `nish`,
  so a lockfile that pins it keeps installing.

## Which compiler the package ships

**Decided 2026-09-19, amended 2026-09-20 and 2026-09-22.** `bin.nish` runs the
self-hosted native compiler, delivered as per-platform prebuilt packages (the
esbuild pattern), with **no fallback**. The options priced were (a) shipping
`src/` so the user builds the compiler (clang required, two or three
compilations, about 0.9 MB more per tarball), (b) per-platform prebuilt
binaries, and (c) making the native binary `nish` with stage0 kept as seed and
oracle. They were never exclusive: (c) chose the binary, (b) its delivery.

The fallback for an unsupported platform was first (a), then — because it was
already in the package as the seed and oracle — stage0's `dist/`. R6 deleted
stage0, which left `dist/` no reason to ship but the fallback, and keeping a
second implementation buildable for musl, FreeBSD and 32-bit hosts alone was
the doubling WP19 set out to remove. Since 0.6.0 those platforms get exit 3
and a sentence; [INSTALL.md](INSTALL.md) lists what is left for them, and
[wp19-stage0-retirement.md](wp19-stage0-retirement.md) §6 prices it.

One lesson from this section's history is kept because it still applies: (b)
was first ruled out on a cost — "`release.yml` runs one `ubuntu-latest` job
and attaches one tarball" — that went stale where it stood while the release
matrix was built for the seed protocol. A cost recorded here is re-measured
before it is cited again.

## Not in this work package

- Windows native support (`build.sh` is bash; WSL is documented instead).
- Prebuilt binaries of the compiler were out of scope when WP12 shipped, while
  the compiler was a Node program. That is **reversed**: `release.yml` attaches
  a prebuilt binary for each of `x86_64`/`aarch64` × `linux`/`darwin` from the
  release each one's `attachedSince` names — 0.1.1 for `x86_64-linux`, and
  0.4.0 for the other three. `aarch64-linux` waited for 0.4.0 only on a run
  exercising its rows, and the darwin pair from 0.4.0 also on the ld64 fixed
  point ([wp10-ci.md](wp10-ci.md#ci-matrix)).

Multi-error reporting and `--json` were listed here as follow-ups and landed
in WP10 ([wp10-ci.md](wp10-ci.md), "Multi-error reporting" and "`--json`").
