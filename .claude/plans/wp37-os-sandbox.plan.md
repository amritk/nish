---
name: WP37 — the OS sandbox, the deferred stages
overview: --sandbox with Landlock and seccomp has landed, along with its scopes, dependency grants and the exec allowlist. Four stages are deferred (manifest scopes, an IFUNC link-time refusal, a sandboxed nish run by default, and a seccomp allowlist flag). Only S8 has a trigger in the design note (question 10, a CI measurement of Landlock, which CI now prints); S6, S7 and S9 are each "a later stage" with none named.
spec: docs/wp37-os-sandbox.md
priority: 80
labels: [deferred]
issue: 1909
stages:
  - id: s6-manifest-scopes
    title: WP37 S6 — scopes in the package.json manifest
    goal: The root package.json's nish.capabilities.allow list can carry fs.read=<dir> and fs.write=<dir> scopes, resolved from the root package's directory to their real path, and every entry it cannot honour is refused with a diagnostic, never granted whole.
    verification: node tests/run.js sandbox && node tests/run.js link && npm run lint && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check
    status: pending
    labels: [deferred, needs-decision]
    issue: 1925
    todos:
      - id: s6-decide-trigger
        content: Record in docs/wp37-os-sandbox.md section 11 question 1 the answers to both decision blocks of this stage (where a scope may point, and a scope without --sandbox) — see WP37 S6 — scopes in the package.json manifest
        status: pending
      - id: s6-manifest-parse
        content: Teach policyListMask (src/driver/compilation.ts) to read fs.read=<dir> and fs.write=<dir> under allow with grantMask's directory resolution, refusing a scope under deny, on any other capability, or naming no directory, so a refused entry never falls back to the whole capability — see WP37 S6 — scopes in the package.json manifest
        status: pending
      - id: s6-negatives
        content: Add a tests/link negative with an expected.err for each refusal (no directory, deny scope, other capability, and a scope without --sandbox under decision 2's option), a positive whose @.sandbox.read holds the resolved directory, and update docs/guide/using-nish/sandbox.md, schemas/package.schema.json (regenerating docs/reference/config/package-json.md with node scripts/gen-reference.mjs) and docs/security/sandbox.md — see WP37 S6 — scopes in the package.json manifest
        status: pending
  - id: s7-ifunc
    title: WP37 S7 — refuse IFUNC resolvers at link time
    goal: A --sandbox link whose output carries an STT_GNU_IFUNC symbol or an R_*_IRELATIVE relocation, from a package's --link-source C or a static --link-lib archive, is refused with a diagnostic and a tests/link negative, and the guide states the resolvers it cannot reach.
    verification: node tests/run.js sandbox && node tests/run.js link && npm run lint && node scripts/gen-diagnostic-codes.mjs --check && node scripts/gen-reference.mjs --check
    status: pending
    labels: [deferred]
    issue: 1927
    todos:
      - id: s7-symbol-scan
        content: After a --sandbox link, read the output ELF's dynamic and static relocations and symbol table for R_X86_64_IRELATIVE, R_AARCH64_IRELATIVE and STT_GNU_IFUNC, and refuse and delete the output on any, since --link-source C is compiled on build.sh's one clang line and leaves no object to scan — see WP37 S7 — refuse IFUNC resolvers at link time
        status: pending
      - id: s7-diagnostic
        content: Add the diagnostic code in src/diagnostics/codes.ts with a tests/link negative that provokes it, and regenerate docs/reference/diagnostics — see WP37 S7 — refuse IFUNC resolvers at link time
        status: pending
      - id: s7-record
        content: Split the IFUNC limit in docs/security/sandbox.md into a fixed half (a resolver linked into the binary, citing the tests/link negatives for an ifunc attribute and for target_clones) and an open half (a DT_NEEDED library's resolvers, and libc's own), and state the open half in docs/guide/using-nish/sandbox.md, whose opening says the sandbox applies before any of your code runs — see WP37 S7 — refuse IFUNC resolvers at link time
        status: pending
  - id: s8-run-default
    title: WP37 S8 — nish run sandboxed by default
    goal: A note decides whether and when nish run defaults to --sandbox, and if it does the default ships with a documented opt-out and the older-kernel behaviour pinned by a test.
    verification: node tests/run.js sandbox && node tests/run.js cli && npm run lint
    status: pending
    labels: [deferred, needs-decision]
    issue: 1928
    todos:
      - id: s8-note
        content: Write the proposal note for a default sandbox in nish run, answering open question 10 with the Landlock ABI the test job's shard 1 prints (.github/workflows/ci.yml, "The Landlock directory scopes ran") and the kernels of the distributions the install page names — see WP37 S8 — nish run sandboxed by default
        status: pending
      - id: s8-default
        content: Under the decision's option 2 or 3, make src/ nish run apply the default unless told otherwise, with the opt-out flag, a cli check of the refused start's exit status, and a nish-cmp file exit DECLARED entry for each corpus program it flips — see WP37 S8 — nish run sandboxed by default
        status: pending
  - id: s9-seccomp-allowlist
    title: WP37 S9 — a seccomp allowlist mode, as its own flag
    goal: A separate flag confines a program to the syscalls its runtime makes, with the denylist mode unchanged, the denylist's argument rows kept, and a test, judged by the helper's exit status, that a libc or ffi callee outside the list is killed.
    verification: node tests/run.js sandbox && node tests/run.js c-symbols && npm run lint
    status: pending
    labels: [deferred]
    issue: 1929
    todos:
      - id: s9-list
        content: Derive the allowlist from the syscalls the runtime and the compiler's computed capabilities need in runtime/runtime-sandbox.c — see WP37 S9 — a seccomp allowlist mode, as its own flag
        status: pending
      - id: s9-flag
        content: Add the flag in src/ and its docs/guide/using-nish/sandbox.md section, leaving the denylist default as is — see WP37 S9 — a seccomp allowlist mode, as its own flag
        status: pending
      - id: s9-record
        content: Add the allowlist's rows to docs/security/sandbox.md, each stating that it matches a syscall number for one AUDIT_ARCH (x32's bit refused, as runtime-sandbox.c's NISH_SB_X32 does), never a descriptor or path, and citing a check per architecture that fails when the row is removed — see WP37 S9 — a seccomp allowlist mode, as its own flag
        status: pending
---

# WP37 — the OS sandbox, the deferred stages

## Context
Landed: `--sandbox` and `--sandbox=best-effort`, the `fs.read` and `fs.write` scopes, dependency-grant scopes, the exec allowlist, SBX-1 and `process.spawn=exec:<program>` — see [the design note](../../docs/wp37-os-sandbox.md) (5 of 9 done). The four boxes left are all marked deferred and none is scheduled. Design note: [docs/wp37-os-sandbox.md](../../docs/wp37-os-sandbox.md); security record: `docs/security/sandbox.md`. The plan's issue is #1909; each stage has its own (#1925, #1927, #1928, #1929).

## WP37 S6 — scopes in the package.json manifest
The note's section 11 question 1 recommends scopes on the command line first and the manifest later, because a relative scope in a published package names a directory on someone else's machine.

What is on `main` already answers half of that. WP40's `dependencies` grants in the same manifest carry `fs.read=<dir>` and `fs.write=<dir>`, resolved from the root package's directory to its real path and refused as NL3047 when that is not a directory (`grantMask`, `src/driver/compilation.ts`; [wp40 §2a](../../docs/wp40-dependency-capabilities.md#2a-arguments)). They are not held to the package root: with the seed (0.73.0), a copy of `tests/link/sandbox_dep_fs_scoped` granted `fs.read=/etc` writes `@.sandbox.read = ... c"/etc\00\00"`, and one granted `fs.read=../pkg` writes the absolute directory above the root. A scope under the root's own `allow` list is refused today, and fails closed: `"allow": ["fs.read=./data", "clock"]` is NL3033, `` `fs.read=./data` is no capability ``, with or without `--sandbox` (`policyListMask`). So the stage reuses `grantMask`'s directory resolution and code rather than inventing a second rule, and it must keep that fail-closed shape: an entry it cannot honour is refused, never read as the bare capability.

The root manifest is package-controlled input when someone builds or runs a project they did not write. A scope only narrows what a bare `allow` entry already grants, so where it may point is a question of portability, not of reach; whether it may be written at all without `--sandbox` is a question of what the compiler claims to enforce.

### Decision needed — where a manifest scope may point

1. **Resolve it as a dependency grant's directory is resolved: from the root package's directory, absolute paths and paths above the root accepted, NL3047 when it is no directory (Recommended).** One rule for every directory the manifest names. Refusing `/tmp` or `../shared` does not make a program safer: its author then writes `fs.write` whole, which reaches more.
2. Refuse a scope whose real path is outside the root package's directory, for `allow` scopes only. The manifest then has two rules for the same spelling, and a dependency grant keeps reaching outside.
3. Refuse it outside the root for both `allow` scopes and dependency grants. This breaks every grant that names a directory outside the root, and needs `file: "exit"` `DECLARED` entries and a migration note.

If this is skipped, the stage takes option 1.

### Decision needed — a manifest scope in a build without `--sandbox`

On the command line, `--allow fs.read=<dir>` without `--sandbox` is refused: "scopes a capability to a directory, which the compiler cannot prove and nothing enforces" (`src/compile.ts:718`).

1. **Refuse the build, naming the manifest entry and `--sandbox`, as the command line does (Recommended).** Nothing enforces the scope without the sandbox, so accepting it would let the manifest claim a narrowing no one holds; it also means every build of that package, `nish run` included, needs `--sandbox`.
2. Read the scope as the whole capability when `--sandbox` is absent. Builds keep working, but the manifest then states a limit that only holds under one flag, which is the silent widening the fail-closed rule forbids.
3. Let a manifest scope turn `--sandbox` on. Package-controlled input then picks the confinement and its kernel floor for whoever builds it.

If this is skipped, the stage takes option 1.

## WP37 S7 — refuse IFUNC resolvers at link time
An IFUNC resolver runs during relocation, before the preinit call, so a package's C or a needed shared library can run code unconfined (question 11). The note recommends stating the limit now and refusing in a later stage.

There is no "ffi object" on the link path to scan: a package's C reaches the link as `--link-source <file.c>`, compiled on `scripts/build.sh`'s one `clang` line with the IR (`scripts/build.sh:1191-1202`, under LTO for the speed and size profiles), and libraries as `--link-lib`. The output binary is what can be read. Probed with clang on x86-64 Debian: a dynamically linked hello has 0 `IRELATIVE` relocations and 0 `IFUNC` symbols; one `__attribute__((ifunc))` adds 1 `IRELATIVE` (also under `-flto`); one `__attribute__((target_clones("avx2","default")))` adds 1 `IRELATIVE` and 2 `IFUNC` symbols; the same hello linked `-static` has 22, glibc's own, but no Linux profile in `build.sh` links statically (its one `-static` is the mingw line). So the stage reads the linked output, refuses, and deletes it.

The CPU-dispatch cost the note names is real, but its example is not reproduced here: GCC 13's x86-64 `libgcc.a` defines no `IFUNC` symbol. What it refuses is `target_clones` and hand-written `ifunc` in a package's own C, and a static archive that uses either. A `DT_NEEDED` shared library's resolvers stay out of reach, so the record row splits into a fixed half and an open half, and the guide page, which opens by saying the sandbox applies "before any of your code runs", states the open half now. Likely files: the link path in `src/compile.ts`, the ELF reader beside `PT_INTERP`'s in `src/capabilities/report.ts`, `docs/security/sandbox.md`, `docs/guide/using-nish/sandbox.md`.

## WP37 S8 — nish run sandboxed by default
Question 10 recommends option (c), once CI has measured Landlock on every runner, proposed in its own note, because a default that refuses to start on older kernels is a break the stability rule in LANGUAGE.md would have to allow. First deliverable is that note.

That measurement now exists for the one runner the `test` job uses: its shard 1 prints `uname -r` and the Landlock ABI, and requires the `fs.read=<dir>` and `fs.write=<dir>` checks to pass rather than skip (`.github/workflows/ci.yml`, "The Landlock directory scopes ran"; its matrix is `os: [ubuntu-latest]`). The trigger is met in form, so what is left is the owner's call. Two facts shape it: a program whose mask has `ffi` and no policy is confined to the computed set, so its C code gets nothing (question 13, `docs/security/sandbox.md`), and a refused start exits 126 (question 2).

### Decision needed — whether nish run sandboxes by default

1. Never: `--sandbox` stays opt-in, and the note records why.
2. **Default to strict `--sandbox` for a program whose mask has no `ffi`, with an opt-out flag, released as a breaking minor (Recommended).** Strict holds exactly what the compiler proved and says so when it cannot (exit 126); excluding `ffi` keeps the default from silently starving C code that no policy speaks for.
3. Default to `--sandbox=best-effort` for every program. It never refuses to start, but on an older kernel it runs less confined than the user was told, with one line on stderr.

If this is skipped, the stage writes the note with the measurements and takes option 1: a break waits for the owner's yes.

## WP37 S9 — a seccomp allowlist mode, as its own flag
Question 4 recommends the denylist first because an allowlist breaks on every libc and kernel update and on every ffi callee; an allowlist is "a later, separate flag". Likely files: `runtime/runtime-sandbox.c`, `src/` flag parsing.

The denylist is not only a list of numbers: it checks the architecture (`NISH_SB_ARCH`), refuses x32's numbering (`NISH_SB_X32`, `runtime/runtime-sandbox.c:480`), and has argument rows, `clone`'s flags and the descriptor rows that allow `io_uring_enter` only on premade rings and kill `close`, `dup2` and `dup3` onto them. An allowlist that admits any of those numbers keeps those rows. Each record row it adds states what it matches (a syscall number for one architecture, or a descriptor number in an argument) and cites a check that fails when the row is removed; the killed-callee check reads a helper's exit status (159), never a message, as `.claude/testing.md` requires for spawn checks.
