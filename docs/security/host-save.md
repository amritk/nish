# Security record: `nish/host/save` and its page half

The record of what a program keeps between runs by importing `nish/host/save`:
up to 16 KiB of text, in the browser's `localStorage` on a page and in a file on
the desktop. The page half reads module storage it must not trust. Both halves
read back text that anyone with the player's machine or the site's scripts could
have changed, and the desktop half turns a name into a path. This record says
what is bounded or refused, what is not, and which test pins each answer.

The design is
[the WP114 plan](https://github.com/amritk/nish/blob/main/.claude/plans/wp114-big-3d-scenes.plan.md).
It was written on top of `main` at `b21815a2`, in the change that adds the
files, and names functions rather than lines, so it has no `file:line` anchors
to move.

**Result.** A program reaches one save: on a page the one key the page named, on
the desktop the one file its name leads to under the user's data folder. No name
it may give holds a dot or a slash. What it reads back is at most 16,384 bytes,
whatever was put there, and a write on the desktop is whole or absent. The text
is neither secret nor protected from change, so a program must read it as input
from a stranger. Four findings, all Low: two decided and two open.

## Scope

| File | What |
| --- | --- |
| `std/host/save.ts` | the desktop half: the read, the folders, the temporary file and the rename |
| `std/host/save.wasm32.ts` | the module as a page runs it: its control words, its storage and every call |
| `std/host/save-place.ts` | the rule for a name, and the folders on Linux, macOS and Windows |
| `std/atoms/ascii.ts` | `isDigit`: the digits of a save name, shared with the other parsers |
| `runtime/page-save.mjs` | `attachSave`: the option, the browser's storage, and every read of module storage |
| `runtime/page-save.d.ts` | its types |

`runtime/page-parts.mjs` gains one entry, `SAVE_CTRL`, that names the page file
to load. How a part is chosen and loaded is [host-socket.md](host-socket.md)'s.

Out of scope:

- The browser's own rules for `localStorage`: its quota, when it is blocked or
  cleared, and which pages share an origin.
- `nish:fs`, which makes the folders and the files.
- What a program does with the text it reads.

## Threat model

1. **The module's storage.** The page treats every word and byte it reads there
   as untrusted, because a bug in the program can write anything to it.
2. **A player who edits the save**, and any script of the same site or program
   of the same user that does. The text may be anything, of any length, and on
   the desktop `save.txt` may be a folder, a link or a pipe.
3. **A site that serves a hostile program** through a page of its own. The
   program chooses the name it opens and the text it writes.
4. **A name that tries to leave its folder**, in a desktop program that takes it
   from input.
5. **Another user of the same machine**, who should not read the save.

The page's own code, the compiler, the browser, the operating system and the
user's own environment variables are trusted.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| SV-1 | Low | `std/host/save.wasm32.ts` (the module declares no capability) | A capability report on a `wasm32` build does not show that a game keeps a save, because the page does the storing and the module only writes its own storage. | **Decided**, as HS-1 in [host-socket.md](host-socket.md#findings) was: capabilities do not govern what a page does. The page has to turn the save on with an option, and names it. The desktop build does report entropy, env, fs.read and fs.write (`tests/link/std_host_save/expected.caps.json`). |
| SV-2 | Low | `std/host/save.ts`, `runtime/page-save.mjs` | The save is plain text with no signature. The player, any script of the same site and any program of the same user can read it and change it. | **Decided.** A key to sign it with would have to be in the program, where the same people can read it. The module comments and the guide say to read the text as input from a stranger and to keep no secret in it. |
| SV-3 | Low | `std/host/save.ts` (`storeSave`) | Nothing asks the disk to flush, before the rename or after it, so a power cut soon after a write can lose that save and the one it replaced. A crash between the create and the rename leaves one `save.txt.<token>.tmp`, and no later run removes it. A run whose rename and removal both fail leaves the same file, and its own next write removes it. | **Open.** `nish:fs` has no flush. A run leaves at most one such file, of at most 16 KiB and for this user only. |
| SV-4 | Low | `std/host/save-place.ts` (`saveFolders`) | The save was never written on macOS: only its path is checked. On Windows itself CI runs the writes of `tests/nish/windows-save.ts`, and not the rest of what `tests/host-save/desktop.mjs` checks on Linux. | **Open.** The three systems' paths are checked on every system ("link/std_host_save: exits with 0 and stdout matches expected.out"). |

## Properties verified

The checks that `tests/host-save/mutant-list.mjs` names were seen to fail with
what they pin removed, and every CI run repeats it: on 25 mutants of
`runtime/page-save.mjs` and one of its entry in `runtime/page-parts.mjs`, each
with one guard or one step taken out or changed. The list names the check that
fails first for each.

The Nish halves were mutated once by hand and not in CI: 35 mutants of
`std/host/save.ts` and `std/host/save-place.ts`, and 8 of
`std/host/save.wasm32.ts`. Each was seen to fail `tests/link/std_host_save`,
`tests/host-save/desktop.mjs` or `tests/host-save/check.mjs`.

### A program reaches one save

- A name is 1 to 64 lowercase letters, digits and `-`, starting with a letter or
  a digit, and is not one Windows keeps for a device. So it holds no dot, slash,
  backslash, colon or zero byte. The two halves give one answer ("attach: both
  halves refuse the name "../a"" and the 24 checks beside it).
- On the desktop a refused name touches nothing ("desktop: a name that leaves
  its folder is refused", "desktop: and touches nothing"). `saveFolders` tests
  the name again, so a caller that skips `saveNameOk` gets no path.
- On a page the program's name is checked and otherwise unused. The key is
  `nish:` and the page's own option, so a program that opens another name still
  reads and writes that one key ("page: no other key is touched", "page: a page
  of another name does not"). A page that gives no option gives no save
  ("attach: with no name there is no save, whatever the browser holds").
- The `nish` folder keeps a program called `steam` out of the folder a program
  of that name made.
- A data folder that is not an absolute path is not used, so a save never lands
  in the current directory ("desktop: a data folder that is not absolute is not
  used").

### What is read back is bounded

- On the desktop at most 16,385 bytes are read, whatever the file's size. One
  past the limit reads as no save ("desktop: a file past the limit reads as no
  save").
- On a page a longer value reads as no save, and nothing is written past the
  module's storage ("edited: a value of 20,000 bytes reads as no save", "edited:
  one of exactly the limit is a save").
- A folder or a pipe in the file's place reads as no save, and a pipe does not
  hold the program up ("desktop: a folder reads as no save, and refuses a
  write", "desktop: a pipe reads as no save, and does not wait for one").
- A save that is there and cannot be opened or read turns saving off for the
  run, so no write replaces it ("desktop: a save that cannot be opened turns
  saving off", "desktop: so does one that cannot be read"). `meansNoSave` lists
  the errors that say there is none, and any other counts as a save.
- **Limit:** the system's word that nothing is there is taken as it is. Windows
  answers the same error for a network share or a drive that cannot be reached
  (`nish_win_errno` in `runtime/runtime-os.c`), so a save on one reads as none,
  and a later write in that run replaces it if the share has come back. No
  check covers this.
- The desktop hands back bytes that are not UTF-8 as they are ("desktop: bytes
  that are not UTF-8 are read as they are"). A browser's storage holds text, so
  a page never does.

### A write on the desktop is whole or absent

- The text goes to a file made only when absent, whose name ends in 16 random
  bytes in hex, and that file is renamed over the save. A reader that polled
  while two copies wrote saw a whole save every time ("desktop: the file is a
  whole save at every moment", "desktop: two copies at once each keep every
  save").
- With no random bytes there is no write, rather than a name another program
  could guess.
- A write that fails removes its temporary file ("desktop: which leaves no
  temporary file"), and is told in the state ("desktop: a write that cannot be
  made is refused, and still read back").
- When that removal fails too, the next write removes the file, so one refusal
  does not refuse every later write of the run ("desktop: a temporary file left
  behind does not refuse the next write", "desktop: nor does one left half
  written"). While it cannot be removed, writes are refused and there is one
  such file, not one a write ("desktop: and there is only ever one").
- **Limit:** a write makes the folder that `XDG_DATA_HOME`, `HOME` or `APPDATA`
  names and those below it, not one above it. With that one missing every write
  is refused, and the state says so.
- A link in the save's place is read through, and a write replaces the link and
  not what it names ("desktop: a link is read through", "desktop: and a write
  replaces it, not what it names").

### Other users of the machine

The folders this makes are 0700 and the file is 0600 ("desktop: the folders and
the file are this user's only"). A folder already there keeps its mode
("desktop: a folder already there keeps its mode"), so a data folder that others
may write to is theirs to change. On Windows the runtime turns the same modes
into an access list with one entry, for this user, that inherits nothing
(`nish_owner_sd` in `runtime/runtime-os.c`); no check of this module reads it
back.

### The page reads module storage as untrusted

- `attachSave` refuses a layout it could not use: "attach: a SAVE_CTRL too short
  is refused", "attach: and one that is no words' place", "attach: SAVE_CTRL
  without its text is refused" and "attach: storage too short is refused".
- The length is checked before a byte is read ("module's bytes: a length of -1
  stores nothing", "module's bytes: a length of 16385 stores nothing", "module's
  bytes: a length of 2147483647 stores nothing").
- The text is copied before it is decoded, and bytes that are not UTF-8 are
  refused, so the old save stays ("shared memory: its text is copied before it
  is decoded", "module's bytes: ones that are not UTF-8 are refused, not
  changed").
- A browser that blocks storage or is full is a state and never an error thrown
  into the page's loop ("refused: blocked storage is no save, not an error",
  "refused: a full store refuses the write").
- A program that writes in every step makes the page store up to 16 KiB in every
  step. Nothing here counts them. One save is one key, so the site's quota is
  charged for it once.

### Closing the page's half

A write still waiting is stored when the page stops the program and when the
player leaves the page ("last: a save made in setup is kept by a stop", "last: a
save made after the last step is kept by the page going away"). A stop takes the
listener off ("last: a stop takes the listener off").

### A program that does not import it is unchanged

`node tests/run.js host-save-size` compiles a program with the import and one
without: the second has no `SAVE_` entry in its layout, so the page loads no
code for it.

## Divergences

| | Page | Desktop |
| --- | --- | --- |
| The save's name | the page's `save` option | the name `saveOpen` was given |
| When it is stored | after the step | before `saveWrite` returns |
| Bytes that are not UTF-8 | refused | kept |
| Capabilities | none | entropy, env, fs.read, fs.write |

On `wasm32-wasi` there is no page, so the state is `SAVE_OFF` and nothing is
kept.

## Tests

`node tests/run.js host-save` runs the first three sections below. None of them
needs a browser.

- `host-save`: the module's calls and the page's `attachSave` under Node, with a
  stand-in for the browser's storage (`tests/host-save/check.mjs`); the same
  check under each mutant (`tests/host-save/mutants.mjs`); and the desktop
  program over a planted data folder (`tests/host-save/desktop.mjs`), and on
  Linux over a disk that refuses part of a write (`tests/host-save/refuse.c`).
- `host-save-size`: a program with the import and one without it.
- `host-save-scope`: `scripts/security-scope.mjs` refuses each of the four code
  files when no record's scope names it.
- `node tests/run.js "gfx checks"`: Chromium saves, reloads and reads the text
  back, under `startGame` and `startGfx` (`tests/gfx/checks/save.js`).
- `node tests/run.js std_host_save`: the two link cases.
- `tests/nish/windows-save.ts`: a save under `%APPDATA%`, and no temporary file
  left beside it, in CI under Wine and on Windows itself.
