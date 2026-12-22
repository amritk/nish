# Security record: stored credentials

The record of `nish/credential`: a store that keeps an API token or a password
between runs, by service and account, in files of the user who runs the
program. What it holds is what an attacker wants, and it lives in a directory
that other programs can reach, so the directory, every file in it and every
byte of its index are attacker-facing.

It says what is refused, with which code, and the test that pins each answer.
It was written on top of `main` at `67fab246`, in the change that adds the
file, and names functions rather than lines, so it has no `file:line` anchors
to move.

**Result.** The store reads and writes only a directory and files that belong
to this user, are what they should be and give nobody else a permission bit;
anything else, a link included, is `CRED_E_STORE`. A secret goes straight from
its file into a `Secret`, with no decoder over it, and a damaged index is
refused rather than repaired. What remains is what a file store cannot do: the
secret is not encrypted, a shortened file is a shorter secret, and a wipe does
not reach the disk. Seven findings (CRED-1 to CRED-7): five open, two decided.

## Scope

| File | What |
| --- | --- |
| `std/credential.ts` | where the store is (`baseDirectory`, `validService`); what may be used (`inspect`); reading (`readWhole`, `readText`, `parseIndex`, `validName`, `lockAge`, `parseSeconds`); writing (`replaceFile`, `isTemporary`, `sweep`, `indexText`); `CredentialStore` with `get`, `set`, `delete`, `accounts` and `breakLock`, and its `lock` and `unlock` |

Out of scope: the file calls themselves (`createFileSync`,
`lstatOwnerModeSync`, the mode writers), which `runtime.md` covers, and
`Secret`, `expose` and `wipe`, which `secret.md` covers.

## Threat model

**Who is trusted.** The program's own code, the person who runs it, and root.

**Who is the adversary.** Two of them.

1. **Another user on the host.** It can read what is readable to it, and can
   create, link or rename wherever a directory lets it. Its aim is to read a
   secret, or to make the program write one, or overwrite another file, at a
   place it chose.
2. **A damaged store.** A writer killed at any moment, a restored backup or
   another program of the same user can leave any bytes in any file. The aim to
   defend is that no such bytes end the program, are taken for a name outside
   the directory, or are read as somebody else's secret.

**What is not claimed.** A program that runs as the same user can read, change
and delete every secret: the file modes stop other users only (CRED-5). The
service name is the program's own choice, and two programs that choose the same
one share a store.

Every check is made on a path, and the file is opened by a second call, so the
two could see different files. What keeps another user out between them is the
directory: it is this user's and 0700, so nobody else can put anything in it.

## Findings

| Id | Severity | Where | Description | Disposition |
| --- | --- | --- | --- | --- |
| CRED-1 | Low | `std/credential.ts` (`set`, `delete`, `get`) | A wipe reaches the memory the module holds, not every copy. The file's blocks stay on the disk after a `delete` or a replacing `set` until the file system reuses them, and so do a snapshot, a backup and the page cache. A secret the caller made from a string leaves that string in memory, and an array that grew leaves the buffers it outgrew. | **Open.** An unlink does not erase, and overwriting in place would neither be atomic nor reach a copy-on-write file system. A caller builds the secret in one `u8[]` of its final size and wipes it. |
| CRED-2 | Low | `std/credential.ts` (`get`, `replaceFile`) | A secret's file is its bytes and nothing else, so a file cut short is a shorter secret that nothing detects. A killed writer cannot cause it, because the file is renamed into place whole; another program of the user can, and so can a power cut, because the file is not synced before the rename. | **Open.** The format was chosen so that no decoder runs over a secret. The service the secret is for refuses a short one. |
| CRED-3 | Low | `std/credential.ts` (`replaceFile`, `sweep`) | A writer killed between its write and its rename leaves a `.tmp` file with the secret in it. It is 0600 in the 0700 directory, and it stays until the next `set`, `delete` or `breakLock` that takes the lock. That writer was also holding the lock, so the first call to work is `breakLock`. | **Open.** Bounded by the next writer: "removes the lock and its holder's files only", "set removes them too", "and delete". |
| CRED-4 | Low | `std/credential.ts` (`baseDirectory`, `set`) | The owner and mode of the base directory (`$XDG_CONFIG_HOME`, `$HOME/.config`) are not checked. Where another user can write to it, that user can rename the store away, or put a directory of theirs in its place. | **Open.** A directory of theirs is refused ("another user's"), so what is lost is the use of the store, not a secret. |
| CRED-5 | Low | `std/credential.ts` | The secret is stored as it is, not encrypted, so any program of the same user can read it, and so can whoever reads a backup of the directory. | **Decided**, on the stage's issue: a key kept beside the file would protect nothing, and the module and its guide page say so. A backend over the system's keyring is a later stage. |
| CRED-6 | Low | `std/credential.ts` (`lock`, `breakLock`) | A writer killed with the lock leaves it, and every later `set` and `delete` answers `CRED_E_LOCKED` until someone calls `breakLock`. A program that calls it while the holder is alive lets two writers in at once, and a name one of them added can be lost from the index. | **Decided**, on the stage's issue: a lock taken back by its age would do the same to a holder that is only slow. `detail()` gives the age and the caller decides. Pinned by "held since 1970: still held". |
| CRED-7 | Low | `std/credential.ts` | Some guards are reached by no test; they were checked by reading. The list is under [Guards no test reaches](#guards-no-test-reaches). | **Open.** |

## Properties verified

Each property below is pinned by a test that fails if it stops holding. The
tests are the checks of `tests/link/std_credential`, run by "link/std_credential:
exits with 0 and stdout matches expected.out", unless another is named. Each was
run with its guard taken out of the module, and failed.

- **What is made is private.** The directory is made 0700, and so is a base
  directory that was missing; the secret and the index are 0600: "the base
  directory's mode", "and HOME/.config is made private", "the directory's mode",
  "the secret's mode", "the index's mode". The lock is 0600 too: "the lock's
  mode".
- **A directory others can reach is never used.** One that is a link, is not a
  directory, has any group or other bit, or belongs to another user is
  `CRED_E_STORE` from `get`, `set`, `delete` and `breakLock`, and `accounts` is
  empty with that code: "a link to a private directory", "breakLock there", "mode
  750", "mode 705", "mode 701", "mode 720", "a plain file", "another user's". A
  base below a plain file is refused, not taken for a store with nothing in it:
  "a base that is a plain file".
- **A link is never followed.** Nothing is written through a linked directory,
  account, index or lock, and nothing is read from one: "nothing is written
  through it", "an account that is a link", "an index that is a link", "a lock
  that is a link: set", "a lock that is a link: delete", with both checks named
  "its target is as it was". `breakLock` removes the link itself: "breakLock
  removes the link", "and not its target".
- **An account file others can reach is never read or replaced**: "an account of
  mode 640", "an account of mode 604", "an account of mode 620", "an account that
  is a directory"; and the index likewise: "an index others can read".
- **No name reaches a path as it was given.** A service that is empty or `.`, or
  that holds `..`, a slash or a control byte, is `CRED_E_LOCATION`: the eight
  checks `the service "…"`. An account's file is named by the hex of its bytes:
  "an account name that is no file name". A name in the index that is not the hex
  of 1 to 100 bytes makes the index damaged: "an odd name", "a name in capitals",
  "an empty name", "a name too long", "a name that climbs". So does a name listed
  twice: "a name twice".
- **A relative base is never used**: "a relative XDG_CONFIG_HOME", "both
  relative". With no absolute one there is no store: "neither set", "both empty".
- **A damaged index is `CRED_E_STORE`, never repaired and never a panic**: the
  other checks of the suite "a damaged index", with "it is left for a person to
  look at" and "random bytes, 50 times". The module has no panic site:
  `tests/link/std_credential_strict` compiles the guide's program with no
  `--allow-panics`.
- **What is read is bounded.** A secret over 65,536 bytes is refused both ways:
  "a secret one byte too long", "a file over the largest is not read". An index
  over 1 MiB is refused both ways: "an index over 1 MiB", "no room for another
  name".
- **A write is whole or not at all.** When the lock, the secret or the index
  cannot be written, the call is `CRED_E_STORE`, the old secret is whole and no
  file is left behind: the suite "a write that fails", which limits the size of
  the files its writer may make.
- **One writer at a time.** A `set` or `delete` that finds a lock answers
  `CRED_E_LOCKED` and changes nothing: "held: set", "held: delete", "a locked call
  removes nothing"; and of the names that writers add at once none is lost: "every
  account is there", "with its own secret".
- **A lock is never taken back by age**: "held since 1970: still held". A writer
  removes only the lock it made: "a writer gives back only its own lock".
- **A secret is never in an argument list.** The module starts no process:
  `tests/link/std_credential_strict/expected.caps.json` pins its capabilities as
  `clock`, `entropy`, `env`, `fs.read` and `fs.write`, without `process.spawn`.

## Guards no test reaches

Each line here is a guard whose removal left every check passing, or a race that
no check stages. They were checked by reading only.

- **A file that shrinks while it is read** (`readWhole`): fewer bytes than the
  file's size is `CRED_E_STORE`, not a shorter secret. A file that grows after its
  size is read gives its first bytes, with no error. The module never changes a
  file in place (it renames a new one over it), so only another program of the
  same user can do either.
- **A lock its own writer cannot read back** (`unlock`): it is left where it is,
  so every later `set` and `delete` answers `CRED_E_LOCKED` until `breakLock`.
- **The temporary file is new** (`replaceFile`): the exclusive create refuses a
  name that is taken. The name holds a 128-bit random token, so no test can take
  it first.
- **A failed rename** (`replaceFile`): it is an error, and the temporary file is
  removed. `inspect` has already refused the targets a test could make fail.
- **A failed unlink of a secret** (`remove`): it is `CRED_E_STORE`. A directory
  that allows no unlink allows no lock either, so the call ends earlier.
- **No random bytes** (`lock`): the call is `CRED_E_STORE`.
- **The lock's time is out of range** (`lockAge`, `MAX_MTIME`): the age is 0, as
  it is for any time in the future.
- **A failure to lock after `breakLock` removed the lock**: the call gives that
  failure back.
- **The wipe of what was read or built** (`secureZero` in `readWhole` and
  `store`): nothing reads the memory back afterwards.
- **Races between two calls**: a file removed between the check in `get` and its
  open; a writer that takes the lock between the unlink in `breakLock` and its own
  lock; a lock that changes hands between the read in `unlock` and its unlink.
- **The macOS location** (`baseDirectory`): the checks run on Linux only.

## Notes

The index is written before a new secret and after a removed one, so a writer
killed between the two leaves a name with no file, never a file with no name.
`get` answers `CRED_E_NOT_FOUND` for such a name and `accounts` leaves it out:
"a listed account with no file", "is not in accounts", "and can be stored again".
