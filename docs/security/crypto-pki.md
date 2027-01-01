# Security record: PKI trust anchors and path validation

The record of two modules of #987, toward #480. `nish/crypto/pki-roots`:
where a program's root certificates come from, what the loader does with a
file it cannot use, and what it bounds (PKI-R1 to PKI-R12). `nish/crypto/pki`:
whether the chain a TLS server sent leads to one of those roots and names the
host dialled, and what one call may cost ([Path validation](#path-validation-nishcryptopki),
PKI-1 to PKI-34), with `nish/crypto/public-suffix`, the suffix list its
hostname match asks (PKI-28). They are written with the code rather than after
an audit, so that the audit starts from evidence; the path validator is then
run against x509-limbo's server-authentication cases, which found PKI-18 and
PKI-21 to PKI-24.

Anchors are function names: in `std/crypto/pki-roots.ts` on the head that
merged its half, whose base is `2cdef4fa`, and in `std/crypto/pki.ts` on the
head that merges the path validator, whose base is `351a9a8f`, except PKI-18
and PKI-21 to PKI-32, on the head that merges the x509-limbo run, whose base
is `50af350c`, PKI-27 as it stands since #1028's first change, on the head
that merges it, whose base is `8dd49b6b`, PKI-33 on the change that fixes
it, whose base is `187336a6`, and PKI-26 on the change that fixes it, whose
base is `b4820e77`. PKI-34 is on the change that fixes it, whose base is
`e3e45814`. PKI-28 is on the change that fixes it, whose base is
PKI-26's.

What this record says of ML-DSA-65 is on the change that adds it, whose base
is `d34466df`.

**Result.** The loader reads the roots `SSL_CERT_FILE` and `SSL_CERT_DIR`
name, or else the first system bundle and `/etc/ssl/certs`, and gives them
parsed, with no two alike. A file the loader cannot use never stops a load.
Neither does a PEM block it cannot use: each is counted in `skipped`, and
loading moves on to the next.

The work a hostile file can cause is bounded in
bytes per file, files per load and roots per load (PKI-R1). A FIFO or device
is never opened (PKI-R2). The module does not compile for wasm32, where it
would have no file system to answer (PKI-R4). Nothing was found to fix.
Accepted and not counted:

- the size cap is checked after the read, and there is a window between the
  file-type check and the open (PKI-R6).

On macOS the defaults are the system's bundle and the Keychain's trust
settings. Fixed: the settings were not read, so a root an administrator
trusted was refused and one they denied was trusted (PKI-R7).

Fixed: the `skipped` count's overflow check, the module's last panic site,
is gone; the count stops at `PKI_ROOTS_MAX_SKIPPED` (PKI-R8).

On Windows (WP79 S4) the defaults are the machine's ROOT store alone, read
through crypt32, and a set variable still keeps it out (PKI-R9). Fixed: the
defaults also read the POSIX bundles and `/etc/ssl/certs`, which on Windows
are `C:\etc\ssl\...`, a directory any user can create (PKI-R12). Open: the bounds of
both hosts' store readers and the Windows twin's separator and file-type rule
have no check that fails without them (PKI-R10). Accepted and not counted: the store's
trust settings are not consulted (PKI-R11).

## Scope

| File | Functions |
| --- | --- |
| `std/crypto/pki.ts` | `pkiVerifyServer`, `pkiMatchHostname`, `pkiVerifySignature`, `pkiTrustStore`, `pkiDistrustSpki`, `pkiReason`, `PkiTrustStore`, `PkiResult`, and every private helper: `PkiSearch`, `pkiExtend`, `pkiCandidate`, `pkiIsDistrusted`, `pkiNote`, `pkiLeafCode`, `pkiLeafProfileCode`, `pkiSubscriberKeyCode`, `pkiSerialSound`, `pkiSanDnsSound`, `pkiIssuerCode`, `pkiKeyIdsCode`, `pkiCriticalitySound`, `pkiTimeCode`, `pkiConstraintsCode`, `pkiSelfIssued`, `pkiDirAllowed`, `pkiIpAllowed`, `pkiIpWithin`, `pkiIpMappedPrefix`, `pkiIpV4Within`, `pkiIpExcludedBy`, `pkiDnsAllowed`, `pkiSubtreeRoot`, `dnsBaseSound`, `dnsBasesSound`, `pkiDnsWithin`, `pkiCheckSignature`, `pkiSignatureCode`, `pkiEcdsaCode`, `pkiRsaCode`, `pkiRsaKeyCode`, `pkiHostDns`, `pkiDnsMatch`, `pkiParseIp`, `pkiParseIpv6`, `pkiParseIpv4`, `pkiHexDigit`, `pkiDigit`, `pkiLabelCount`, `pkiValidDns`, `pkiStripDot`, `pkiFoldEqualAt`, `pkiLower`, `pkiHex`, `pkiHexNibble`, `pkiBytesEqual` |
| `std/crypto/public-suffix.ts` | `isPublicSuffix`, and the table `scripts/gen-public-suffix.mjs` writes |
| `std/crypto/pki-roots.ts` | `pkiLoadSystemRoots`, `pkiLoadRootsFor`, `pkiLoadRoots`, `pkiSystemBundles`, `pkiRootsDirEntry`, `PkiRoots`; `PkiRootsLoad`, `pkiRootsKeep`, `pkiRootsBlock`, `pkiRootsSplit`, `pkiRootsFile`, `pkiRootsDir`, `pkiRootsSplitDirs`, `pkiRootsIsHex`, `pkiRootsSkip`, `pkiRootsLineKind`, `pkiRootsHex`, `pkiRootsHexDigit`, `pkiRootsMerge`, `PKI_ROOTS_SYSTEM_STORE` |
| `std/atoms/ascii.ts` | `isDigitCode`: the digits of a hashed file name in a certificate directory, shared with the other parsers |
| `std/crypto/pki-roots-host.ts` | `pkiRootsHostRegular`, `pkiRootsHostListSeparator`, `pkiRootsHostStore`, `pkiRootsHostReadsFiles`: the host's half, compiled for every target but macOS and Windows |
| `std/crypto/pki-roots-host.windows.ts` | `pkiRootsHostRegular`, `pkiRootsHostListSeparator`, `pkiRootsHostStore`, `pkiRootsHostReadsFiles`: the Windows twin, compiled in its place for `x86_64-w64-windows-gnu` (WP79 S4) |
| `std/crypto/pki-roots-host.darwin.ts` | the same four functions: the macOS twin, compiled in its place for `aarch64-apple-darwin` and `x86_64-apple-darwin` (WP75 S2) |
| `std/crypto/pki-roots-records.ts` | `PkiRootsStore`, `pkiRootsRecords`: the reader of what the two C functions below write |
| `runtime/runtime-os.c` | `nishpki_store_read`, the Windows ROOT store's reader (WP79 S4) |
| `runtime/runtime-keychain.c` | `nishpki_trust_read`, the reader of the macOS trust settings, and its helpers `nishpki_policy_is_ssl`, `nishpki_self_issued`, `nishpki_verdict` and `nishpki_record` (WP75 S2) |

Out of scope:

- The DER, PEM and certificate parsers both modules call, `pemToDer`,
  `x509ParseCertificate`, `x509NameEqual` and `x509NameIsPrefix`, and its two
  ML-DSA-65 checks, `x509VerifyMlDsa65` and `x509MlDsaKeyUsageSound`. They are in
  [crypto-x509.md](crypto-x509.md). What the path validator takes from them —
  every extension field it reads — is the parser's answer, so a parser that
  answers more than the bytes say moves a decision here; X509-10 is that
  parser's record of it.
- The verifiers the path validator calls: `p256Verify`, `p384Verify`,
  `ed25519Verify`, `mldsa65Verify` ([crypto-mldsa.md](https://github.com/amritk/nish/blob/main/docs/security/crypto-mldsa.md)),
  `sha256` and `sha384`, each in its own record.
- Whether a root is fit to anchor a chain is not the loader's question. The
  path validator checks it as an issuer when it anchors a path (PKI-18,
  PKI-21).
- The `nish:fs` and `nish:process` builtins the module calls. They are in
  [runtime.md](runtime.md).

## Threat model

**Whoever sets the environment or writes these paths decides what is
trusted.** That is the contract, as it is OpenSSL's and Go's, and the loader
does not defend against it. A process that can set `SSL_CERT_FILE` or write
`/etc/ssl/certs` can add a root, and that is the point of both.

What is defended is the program that calls the loader, against a trust file
that is corrupt, truncated, enormous or not a file at all. The file may have
been left by a broken package update, or by a lower-privileged user in a
directory the variable names. A win for that file is any of these:

- a panic or an exit;
- a load that never returns;
- memory or time out of proportion to the roots it holds;
- one bad block making the good roots beside it disappear.

Disappearing roots would fail closed, but they would make a load that ought
to work fail.

A second, quieter risk is a trust store wider than the operator asked for.
The loader never falls back to the system bundle when a variable is set
(PKI-R5). Naming a file that is missing therefore trusts nothing, rather than
everything the system ships.

## Where the roots come from

`pkiLoadSystemRoots` reads the environment and calls `pkiLoadRootsFor`, which
the tests call with fixture paths in place of the environment and `/etc`:

1. **When `SSL_CERT_FILE` or `SSL_CERT_DIR` is set and not empty**, exactly
   what they name. The file's roots come first. Then come the roots of every
   directory in the `:`-separated (on Windows, `;`-separated) `SSL_CERT_DIR` list, with empty components
   passed over. A variable set to the empty string counts as unset, as it does
   for Go.
2. **Otherwise**, the first file of `pkiSystemBundles()` that reads as a
   regular file, and then the directory `/etc/ssl/certs`. A root found in both
   is kept once, from the bundle.

On Windows the defaults are every certificate of the local machine's and the
user's ROOT store, and nothing else: step 2's paths are drive-rooted there,
so `/etc/ssl/certs` is `C:\etc\ssl\certs` on the current drive, which any
user can create (PKI-R12). The twin's `pkiRootsHostReadsFiles` answers false,
and `pkiLoadSystemRoots` then passes no bundle and no directory. `nishpki_store_read` in `runtime/runtime-os.c` opens it
with `CertOpenSystemStoreW(0, L"ROOT")` and walks it with
`CertEnumCertificatesInStore`, writing each certificate's DER as a
big-endian `u32` length and its bytes. `pkiRootsHostStore` in the Windows twin
calls it once to size the buffer and once to fill it, and `pkiRootsRecords`
cuts the records: a length under 16 MiB reads as the kind 0, trusted, and a
three-byte length.
Each DER goes through `pkiRootsKeep`, so it is parsed, deduplicated and
counted against `PKI_ROOTS_MAX_ROOTS` like a root read from a file, and
`PKI_ROOTS_SYSTEM_STORE` (`<system store>`) is added to `sources` when the
store gave any certificate. This is Go's `crypto/x509/root_windows.go` source
of roots, not its method: Go hands the chain to `CertGetCertificateChain` and
lets Windows decide, where here the store is a list of anchors and the path
validator decides (PKI-R11).

On macOS step 2 finds `/etc/ssl/cert.pem`, and the roots of the Keychain's
trust settings follow the files'. `nishpki_trust_read` in
`runtime/runtime-keychain.c` walks the system, admin and user domains with
`SecTrustSettingsCopyCertificates`, asks each for its settings, and writes one
record for a certificate they trust or deny for TLS: a kind byte (0 trusted, 1
denied), a three-byte big-endian length, and the DER. In the admin and user
domains, a certificate whose settings neither trust nor deny it for TLS gets no
record. In the system domain it is a trusted one, because macOS falls back
there to the anchor it ships.

A denied root is dropped wherever it was found, the files included.
`PKI_ROOTS_SYSTEM_STORE` is in `sources` when the settings trust or deny any
certificate.

The unit and Apple's Security and CoreFoundation frameworks are linked into
every macOS program that reaches `nish/crypto/pki-roots` or its host module,
directly or through another module such as `nish/net/fetch`, even one that calls
only `pkiLoadRoots`, and into no other. An archive built with `--lib static`
carries the unit but cannot carry the frameworks, so the program that links it
adds `-framework Security -framework CoreFoundation` itself.

The Windows twin declares `nishpki_store_read` with `declare function`, so a Windows
program that imports `nish/crypto/pki-roots` reports the `ffi` capability,
which a dependency policy that refuses `ffi` refuses. So does the macOS twin,
with `nishpki_trust_read`. Other targets compile
`std/crypto/pki-roots-host.ts`, whose `pkiRootsHostStore` gives no
certificate, and report no such grant.

The bundle list and its order are those of Go's `crypto/x509/root_linux.go`,
cited as facts, not copied code:

| Path | Distribution |
| --- | --- |
| `/etc/ssl/certs/ca-certificates.crt` | Debian, Ubuntu, Arch, Gentoo |
| `/etc/pki/tls/certs/ca-bundle.crt` | Fedora, RHEL 6 |
| `/etc/ssl/ca-bundle.pem` | openSUSE |
| `/etc/pki/tls/cacert.pem` | OpenELEC |
| `/etc/pki/ca-trust/extracted/pem/tls-ca-bundle.pem` | CentOS, RHEL 7 |
| `/etc/ssl/cert.pem` | Alpine, macOS, the BSDs |

A bundle that exists but holds no root still counts as the one found, so the
search stops there, as Go's does.

Like Go's `loadSystemRoots` (`crypto/x509/root_unix.go`), the defaults read
the first bundle found and then the directory beside it, with duplicates
dropped. Two choices differ from Go:

- **The variables move together.** Go replaces its file list when
  `SSL_CERT_FILE` is set and its directory list when `SSL_CERT_DIR` is set,
  each on its own, so with only `SSL_CERT_FILE` set it still walks its
  default directories. Here, setting either one replaces both, with no
  fallback. An operator who names one file gets that file and nothing from
  `/etc`.
- **One default directory.** Go's default directories on Linux are
  `/etc/ssl/certs` and `/etc/pki/tls/certs`. Here the only one is
  `/etc/ssl/certs`.

In a directory, an entry is read when it is named `*.pem` or `*.crt`, or has
OpenSSL's hash name, eight lower-case hex digits, a dot and digits
(`1a2b3c4d.0`). A CRL's `xxxxxxxx.rN` name is not read, and neither is a
subdirectory. Entries are read in the byte order `readdirSync` returns. A
symbolic link is followed to the file it names. That file is recorded under
the name it has in the directory.

## The skip rule

A file is split into PEM blocks by the loader's own line scanner,
`pkiRootsSplit`, not by `pemToDer` over the whole text. `pemToDer` refuses a
text for one malformed block (X509-1 in crypto-x509.md). That is right for a
single certificate and wrong for a bundle of hundreds, where one bad block
would throw away every root beside it.

Each of these counts one in `skipped` and loading moves on:

- a `CERTIFICATE` block whose base64 is malformed;
- a block whose DER `x509ParseCertificate` refuses;
- a block with any other label, `TRUSTED CERTIFICATE` among them: OpenSSL's
  auxiliary trust settings are not read, so such a block is not taken as a
  plain root;
- a BEGIN line with no END line before the next BEGIN;
- a BEGIN line with trailing spaces or tabs: the splitter opens a block for
  it, and `pemToDer`, which reads such a line as no BEGIN, refuses the block;
- a block still open at the end of the file;
- a file larger than `PKI_ROOTS_MAX_FILE_BYTES`;
- an entry past `PKI_ROOTS_MAX_FILES`;
- a certificate past `PKI_ROOTS_MAX_ROOTS`;
- a certificate the macOS trust settings deny, each time one is found;
- a macOS trust-settings domain that could not be listed, a certificate in one
  whose DER could not be copied, and as a whole trust settings past 16 MiB or
  that outgrow the second buffer.

These cost nothing:

- text outside a block, a stray END line among it, since bundles carry
  comments there;
- a CR before a line's LF, and spaces or tabs before either, as far as the
  splitter is concerned;
- a path that is missing, unreadable, a directory or not a regular file;
- a certificate whose DER was already kept.

Finding nothing gives an empty `roots`, never an exit. What a program does
with no roots is its own decision.

## Findings

Each finding is a property checked and found to hold. None was a defect.
Tests are named by their exact check strings: the program's in
`tests/link/crypto_pki_roots/expected.out`, and the harness's in
`tests/run.js`. Each rule's test was confirmed by removing the rule, running
the program and watching the named checks fail. For PKI-R2, removing the rule
made the program hang until it was killed.

The findings with a severity, and the state of each:

| Id | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| PKI-R6 | Low | [The size cap follows the read, and a type check precedes the open](#pki-r6-low-the-size-cap-follows-the-read-and-a-type-check-precedes-the-open) | Accepted. |
| PKI-R7 | Low | [The macOS Keychain is not read](#pki-r7-low-the-macos-keychain-is-not-read) | Fixed by WP75 S2. |
| PKI-R8 | Low | [The `skipped` count stops at a cap](#pki-r8-low-fixed-the-skipped-count-stops-at-a-cap) | Fixed. |
| PKI-R10 | Low | [The store readers' bounds are untested](#pki-r10-low-open-the-store-readers-bounds-are-untested) | Open. |
| PKI-R11 | Low | [The Windows store's trust settings are not consulted](#pki-r11-low-the-windows-stores-trust-settings-are-not-consulted) | Accepted. |
| PKI-R12 | High | [On Windows the defaults read `C:\etc\ssl`, which any user can plant](#pki-r12-high-fixed-on-windows-the-defaults-read-cetcssl-which-any-user-can-plant) | Fixed. |

### PKI-R1: the work of one load is bounded

A file over `PKI_ROOTS_MAX_FILE_BYTES` (16 MiB, about eighty times a full
Mozilla bundle) is counted as a skip and not parsed. One load reads at most
`PKI_ROOTS_MAX_FILES` (4096) files and keeps at most `PKI_ROOTS_MAX_ROOTS`
(4096) roots. Past either cap, each further entry or certificate is a skip.
The splitter makes one pass over the text, and every key it keeps is in a
`Set`, so the time is linear in the bytes read.

Tests:

- `a file one byte past the cap is not parsed: roots`, `: sources` and
  `: skipped`
- `a file at the cap is parsed`
- `the files cap: files read` and `the files cap: the one past it skipped`
- `the roots cap: roots kept` and
  `the roots cap: the one past it skipped, the duplicate not`, over a bundle
  written as the program runs: root A with the last two bytes of its
  signature changed 4097 ways, which the parser does not check, then the
  first of those again

### PKI-R2: only a regular file is opened

`pkiRootsHostRegular` resolves the path with `realpathSync`, asks
`lstatOwnerModeSync` for the target's type, and reads it only when that type
is a regular file. Opening a FIFO for reading waits for a writer, so a FIFO
named as `SSL_CERT_FILE` would otherwise hang the load forever. A character
device such as `/dev/zero` would otherwise be read without end.

Tests:

- `a FIFO is not read: roots`, `: sources` and `: skipped`
- `a FIFO is not the bundle found: roots`, `: sources` and `: skipped`

The FIFO is what pins the rule: a directory named as a file is refused by the
read itself, with or without it. `mkfifo makes the FIFO` fails, rather than
skips, where `mkfifo` is not on `PATH`.

### PKI-R3: a bad block costs only itself

Every case in [the skip rule](#the-skip-rule) is in one fixture,
`bundle-mixed.pem`. It holds, in order:

- root A
- a broken-base64 block
- a stray END line
- A as a `TRUSTED CERTIFICATE`
- a BEGIN line with no END line
- root B with CRLF line ends
- A again
- a well-formed block that is not a certificate
- root D whose BEGIN line ends in a space and a tab
- a block cut off at the end of the file

The load gives A then B, with six skipped. Duplicate keys are dropped
across files as well as within one.

Tests:

- `a bundle: every bad block skipped and counted, a duplicate dropped: roots`,
  `: sources` and `: skipped`
- `a root in the file and the bundle is kept once, from the file: roots`
- `the directory: hash and suffix names, a duplicate once, no subdirectory: roots`

### PKI-R4: a wasm32 build is refused

The module calls `lstatOwnerModeSync`, which is refused on wasm32, so a
program that imports it does not compile for that target. It never compiles
to a loader that answers about a file system the target does not have.

Test: ``link/crypto_pki_roots_wasm: rejected with "`lstatOwnerModeSync` reaches the operating system, and a wasm32 build has none to reach"``.

### PKI-R5: a variable that is set is never widened

When either variable is set and not empty, no system bundle or directory is
read. A file or directory that is missing therefore trusts nothing. That
`pkiLoadSystemRoots` passes the two variables, each in its place, is checked
by running the test program again under `env` with the variables set as
named; with neither set, the child is compared with the parent's own load of
the defaults, so the check does not depend on the host's `/etc`.

Tests:

- `SSL_CERT_FILE alone`, `SSL_CERT_DIR alone`, `both, the file first` and
  `SSL_CERT_FILE set, SSL_CERT_DIR empty`
- `neither set: the system defaults` and `both empty: the system defaults`
- `the six system bundles, in order` and `the system directory`

- `a missing file is no fallback: roots`
- `a missing directory is no fallback: roots`
- `both set: the file, then the directory, and no default: roots`
- `the file alone, the directory empty: roots`
- `both empty: the defaults: roots`
- `a directory list, empty components passed over: roots`

### PKI-R9: on Windows, the ROOT store is read only when neither variable is set

`pkiLoadRootsFor` appends the store's certificates in the branch that reads
the defaults, after the bundles and the directory, and nowhere else, so
PKI-R5 holds on Windows too: a set `SSL_CERT_FILE` that names a missing file
trusts nothing, not the store.

`tests/nish/windows-pki-roots.ts`, which the windows section of
`tests/run.js` links for `x86_64-w64-windows-gnu` and runs under Wine with
both variables removed from its environment, checks that a load of the
defaults names `<system store>` as its only source and keeps at least one
root (checks 1 and 2), and that a load with `SSL_CERT_FILE` naming a missing
file keeps no root and names no source (check 3). CI's windows job runs the
same executable natively. Test: `windows: tests/nish/windows-pki-roots.ts
(the ROOT store reaches pkiLoadRootsFor, and pkiLoadSystemRoots reads no
planted C:\etc\ssl file) links and exits 0 under Wine`. With the store read
in both branches, check 3 fails and the program exits 3. Check 4 is
PKI-R12's.

### PKI-R12 (High, fixed): on Windows the defaults read `C:\etc\ssl`, which any user can plant

**Before.** `pkiLoadSystemRoots` passed `[PKI_SYSTEM_DIR]` and
`pkiSystemBundles()` on every target. On Windows those paths are
drive-rooted, so with neither variable set a program read
`C:\etc\ssl\certs\ca-certificates.crt`, the other bundles and every entry
of `C:\etc\ssl\certs` (or the same paths on whatever drive it ran from)
before the ROOT store. A new directory at a drive's root is one any
authenticated user may create by default, so another account on the machine
could add a root every such program trusted: a TLS server it chose would pass
`pkiVerifyServer` for any host.

**After.** The host modules export `pkiRootsHostReadsFiles`: true in
`std/crypto/pki-roots-host.ts` and false in the Windows twin.
`pkiLoadSystemRoots` passes the bundles and the directory only when it is
true, so a Windows load of the defaults reads the ROOT store alone. A set
`SSL_CERT_FILE` or `SSL_CERT_DIR` still reads what it names, as on every
target: whoever sets the environment chooses the roots.

Test: check 4 of `tests/nish/windows-pki-roots.ts`, which the windows section
of `tests/run.js` runs from the Wine prefix's C: drive with a root
(`tests/fuzz/corpus/x509-pem/cert-openssl-ca.pem`) planted at
`C:\etc\ssl\certs\ca-certificates.crt`, `C:\etc\ssl\cert.pem` and
`C:\etc\ssl\certs\planted.pem`, and removed after the run. It calls
`pkiLoadSystemRoots` and requires `<system store>` as its only source. Run
once with the bundles and directory passed on every target, the program
exits 4 and names the planted files. CI's native run has no planted file, so
there check 4 checks only that the load names the store alone.

### PKI-R10 (Low, open): the store readers' bounds are untested

These hold by reading the code, and no check fails without them:

- `nishpki_store_read` answers `-27` (`EFBIG`) without writing when the
  records pass 16 MiB (`NISHPKI_STORE_MAX`), and writes nothing when the
  buffer it is handed is smaller than the records.
- `nishpki_trust_read`, on macOS, has the same two rules, with its own cap
  (`NISHPKI_TRUST_MAX`).
- `nishpki_verdict`, on macOS, denies a certificate whose settings cannot be read,
  one with a setting that is not a dictionary, and one with a result that is
  not a number. A setting whose policy cannot be read counts if it denies and
  not if it trusts. `security` writes no such setting.
- `nishpki_verdict` ignores "trust root", as opposed to "trust as root", on a
  certificate that is not self-issued. An empty list of settings means "trust
  root", so it is ignored on such a certificate too.
- `nishpki_verdict` lets a deny win over a trust in the same list of settings,
  whichever comes first.
- `nishpki_trust_read` writes a skip for a domain it cannot list and for a
  certificate whose DER it cannot copy.
- `nishpki_trust_read` reads the system and user domains as well as the admin
  one, and trusts a certificate the system domain holds with no setting for TLS.
  The checks set the admin domain alone: a change to the user's asks on the
  screen, and the system's cannot be changed.
- Each twin's `pkiRootsHostStore` fills its buffer at most twice (a store
  that grew, or on macOS one larger than the first 1 MiB, gets one more try at
  its new size) and gives no root after that.
- The Windows twin's `SSL_CERT_DIR` separator is `;`, so a drive letter's `:` does
  not split a path.
- The Windows twin's `pkiRootsHostRegular` reads a path only when `fileOpen` opens
  it, and the runtime's Windows `nish_file_open` refuses any handle whose
  `GetFileType` is not `FILE_TYPE_DISK`: PKI-R2's rule, with the type taken
  from the open handle rather than a second call.

What the twins do with the bytes is tested: `pkiRootsRecords` is a module of
its own, and the "records:" checks of `crypto_pki_roots_denied` cut its list
short. A store large enough to reach the caps cannot be built under Wine or on
a CI runner in a test's time, and the windows section builds no FIFO or device to name.

### PKI-R7 (Low): the macOS Keychain is not read

Fixed by WP75 S2.

**Before.** On macOS the loader read one file, `/etc/ssl/cert.pem`, a static
snapshot shipped with the OS. A root that an administrator, a configuration
profile or a user had trusted in the Keychain was refused, and a root one of
them had denied was still trusted.

**After.** With `SSL_CERT_FILE` and `SSL_CERT_DIR` each unset or empty, the
loader reads the file and then the system, admin and user trust settings,
through `nishpki_trust_read` ("Where the roots come from" above). A root they
trust for TLS is added, and a root any of them denies is left out even when
the file holds it. The two sides are each kept to the safer reading:

- A deny for TLS counts however it is narrowed: one made for a single
  application, host name or key usage takes the root away from every use here.
  A deny for another policy, such as mail, is ignored, as a trust for one is.
- A trust counts only when nothing narrows it. One made for an application, a
  host name or a key usage is ignored, because a list of roots has nowhere to
  keep the condition. An ignored trust adds no root; it does not remove one the
  file or another domain already gave.
- A certificate that is not self-issued needs an explicit "trust as root".
- Settings that cannot be read, or are malformed, count against the
  certificate. No check covers this one (PKI-R10).

**What is left.** When a domain cannot be listed or a certificate's DER cannot be
copied, nothing says which roots were denied there. When the settings pass
16 MiB, or outgrow the second buffer between the two reads, none of them is
applied, in any domain. In each case the
load goes on with the file's roots and counts a skip, so a root denied there
stays trusted, as it was before this change. Failing the load instead would
stop every TLS connection on a machine where they worked.

**Tests.** CI's `macos-keychain` job runs the `keychain-roots` section on a
Mac. It adds authorities of its own to the admin settings with `security
add-trusted-cert` and dials a server under each. "keychain-roots: every server is
answered when SSL_CERT_FILE holds the roots" first shows that nothing but the
settings refuses one. No bundle on the machine holds
the root of any authority the section makes, so a refused connection alone would
not show that a deny removes one: each check also merges a file holding each root
it dials with the settings, and says whether the root is kept. The checks that decide it:

- "keychain-roots: neither root is trusted before a setting says so";
- "keychain-roots: a root the admin settings trust is trusted";
- "keychain-roots: a root the admin settings deny is not, and the other still
  is": the denied one fails with `HTTP_E_CERTIFICATE`, and is dropped from the
  file that holds it;
- "keychain-roots: a root whose setting is removed is not trusted".

One authority each, and one setting, for what narrows it:

- "keychain-roots: a trust for the TLS policy counts";
- "keychain-roots: a trust for one host name does not count, even for that
  host", "keychain-roots: a trust for one application does not count" and
  "keychain-roots: a trust for one key usage does not count": each fails if
  its condition is not looked at;
- "keychain-roots: a trust for the mail policy does not count" and
  "keychain-roots: a deny for the mail policy does not count": both fail if every
  policy is taken for TLS;
- "keychain-roots: a deny for one host, application and key usage still
  denies": it carries all three, so it fails if a deny is ignored for any of them;
- "keychain-roots: a certificate another one signed counts when it is trusted as
  a root": it fails if every certificate is taken for a self-issued one.

The section takes back every setting and certificate it added, and checks that
the admin settings then list what they did before.

**One setting can stay.** On CI's Macs the removal that would leave the admin
settings empty never returns, nor does importing an empty list over them, and
the cause is not known. So where they were empty before, the check passes with
one deny left behind, for a root the section made itself, if every removal of it
was killed by its 20-second timeout. The run prints a NOTE that names it. Any
other setting left, a certificate left, or a removal that fails in another way
still fails the check. Those Macs are thrown away after the job, and the section
runs only with `NISH_TRUST_SETTINGS_TEST=1`.

`tests/link/crypto_pki_roots_denied` runs on every host. It holds the merge
and the record reader to made-up stores: "a denied root in a file: roots", "a
root both trusted and denied: roots", "a store that could not be read:
skipped", and the "records:" checks for each malformed list.

What the trust settings say and this loader still does not apply:

- **Apple's partial distrust and per-root constraints.** Apple distrusts
  certain roots for certificates issued after a date, and constrains others to
  some names or uses. Those rules are in the OS's trust evaluation, not in the
  settings.
- **Revocation and Certificate Transparency**, which Apple's evaluation
  applies and a list of anchors cannot carry.
- **A deny on a certificate that is not in the list of roots**, such as an
  intermediate or a server's own. A deny drops a certificate from the list,
  including one that is there as "trust as root", and does nothing to one a
  server sends. A program refuses such a key with `pkiDistrustSpki` (PKI-17).
- **A trusted certificate the system does not list.** The reader sees what
  `SecTrustSettingsCopyCertificates` answers and nothing else.

## Accepted

### PKI-R6 (Low): the size cap follows the read, and a type check precedes the open

`nish:fs` has no call that gives a file's size without reading it. A file over
the cap is therefore read whole by `readFileSync`, up to its 2^31 − 1
byte limit, before it is counted as a skip. A trust directory's listing is
read whole too, before the files cap applies to its entries.

There is also a window between `lstatOwnerModeSync` and the open. In that
window the regular file could be swapped for a FIFO.

Both need someone who can write the trust paths. By the threat model, that
someone already decides what is trusted. Both would close with a builtin that
opens a file once and answers its type and size from the open descriptor.

### PKI-R8 (Low, fixed): the `skipped` count stops at a cap

**Before.** `std/crypto/pki-roots.ts` kept one panic site under the no-panic
check, the overflow check of the `+ 1` in `pkiRootsSkip`, which every skipped
block, file and directory entry goes through, and `tests/std-panics.json`
counted it (`overflow: 1`). Past `PKI_ROOTS_MAX_FILES` a trust directory's
entries are each counted as skipped without a read, so no bound below 2^31
holds for the count, and reaching the check needed 2^31 − 1 skipped entries.

**After** (examples-strict S7b). `pkiRootsSkip` stops the count at
`PKI_ROOTS_MAX_SKIPPED`, 2^31 − 1, and the doc of `PkiRoots.skipped` says that
a value there means at least that many were skipped, so the number a caller
reads is still true. `node tests/run.js std-panics` counts no site in the
module. `tests/link/crypto_pki_roots_skipped_cap` starts a load one below the
cap and skips twice; it prints that both leave the count at the cap and exits
0 ("exits with 0 and stdout matches expected.out"). Without the test in
`pkiRootsSkip` the second `+ 1` overflows and the program panics with exit 1.

### PKI-R11 (Low): the Windows store's trust settings are not consulted

A root in the ROOT store is an anchor here, with nothing Windows keeps beside
it applied:

- the `Disallowed` store, where an administrator or Windows Update puts a
  certificate it distrusts;
- a certificate's enhanced-key-usage and other properties set on the store
  entry, which can restrict a root to some uses or disable it;
- the roots Windows fetches lazily from Windows Update (the AuthRoot list)
  when a chain first needs one, so a root the machine would trust on first
  use is missing until something has asked `CertGetCertificateChain` for it.

The first two make the store wider than the machine's owner set it, where on
macOS a deny is applied (PKI-R7); the third makes it narrower, which fails closed. Applying
them means letting Windows decide the chain, the method of Go's
`root_windows.go`, which is a separate stage. A program that distrusts a root
distrusts its key itself (`pkiDistrustSpki`, PKI-17), or names a bundle it
keeps with `SSL_CERT_FILE`.

## Path validation (`nish/crypto/pki`)

**Result.** `pkiVerifyServer` accepts a chain only when a path runs from the
leaf to a root of the store with these properties:

- every signature on it verifies, under an algorithm the module offers;
- every certificate on it, the root too, is valid at the instant given;
- every issuer is a CA that may sign certificates for a server, and a root
  carries no extKeyUsage;
- the path keeps every pathLenConstraint, and every name constraint, the
  root's too;
- no certificate on it carries a critical extension the parser does not
  know;
- every issuer carries the key identifiers RFC 5280 asks of it, a root
  its authorityKeyIdentifier only;
- the leaf names the host in its subjectAltName and keeps the CA/Browser
  Forum's profile of a server's certificate;
- no certificate on it, leaf, intermediate or root, has a key the store
  distrusts (`pkiDistrustSpki`; none by default).

Each refusal has a reason code of its own (PKI-14). Each cost an attacker can
raise has a named bound, and passing a bound is a refusal, never a slow
answer (PKI-1). Run against x509-limbo, the module accepted chains that
limbo refuses; PKI-18 (Medium) and PKI-21 to PKI-24 and PKI-26 to
PKI-28 (Low) fix them, but for the one case PKI-28 keeps. PKI-33 (Low, fixed) closes an
excluded IPv4 subtree to the IPv4-mapped IPv6 form of its addresses. PKI-34
(Low, fixed) refuses a chain whose dNSName constraint is not a name. Open,
and counted:

- PKI-17 (Medium): no revocation. A caller can distrust a key by the
  SHA-256 of its subjectPublicKeyInfo, which mitigates it in part;
- PKI-19 (Low): certificate policies are not processed;
- PKI-20 (Low): Names are compared byte for byte, not folded as RFC 5280
  §7.1 says. This fails closed.
- PKI-25 (Low): six chains limbo accepts are refused. This fails closed.
- PKI-30 (Low): a leaf without extKeyUsage is accepted;
- PKI-31 (Low): a dNSName subtree with a leading period is not refused;
- PKI-32 (Low): a root without a subjectKeyIdentifier anchors a path.

PKI-29 (Informational) records that a common name the subjectAltName lacks
is not refused; it is not counted.

### Threat model

**A network attacker chooses the whole chain.** Anyone on the path to the
server, or the server itself, decides every byte of every certificate that
`chain` holds: how many there are, their order, their names and extensions,
their signatures, and how they point at one another. The attacker does not
hold the private key of any root in the store, nor of any CA that a root
signed for and that has kept its key. The store and the clock are the
caller's, and are trusted. A win is any of these:

- an accepted chain whose leaf the attacker could sign, for a host the
  attacker does not hold, or one that breaks a constraint some CA on the path
  set;
- a panic, a loop, or time or memory out of proportion to the bounds;
- a reason code other than the one that names the defect. This is the
  weakest win, since it misleads an operator but trusts nothing.

The attacker may also be a CA that a root signed for, and may then sign
whatever it likes. Its name constraints, path length and extended key usage
are what limit it, and those are in scope.

### Bounds

Each is an exported constant, so a caller can see the limit it is held to.

| Bound | Value | Refused as |
| --- | --- | --- |
| `PKI_MAX_CHAIN_CERTS`, certificates in `chain` | 128 | `PKI_ERR_CHAIN_TOO_LONG` |
| `PKI_MAX_CHAIN_BYTES`, bytes in `chain` | 1 MiB | `PKI_ERR_CHAIN_TOO_LONG` |
| `PKI_MAX_PATH`, certificates in a path, the leaf and the root counted | 8 | `PKI_ERR_CHAIN_TOO_LONG` |
| `PKI_MAX_NAMES`, dNSName and iPAddress SANs of one certificate | 1024 | `PKI_ERR_BUDGET` |
| `PKI_MAX_SUBTREES`, permitted and excluded subtrees of one certificate | 256 | `PKI_ERR_BUDGET` |
| `PKI_MAX_SIGNATURES`, signatures checked by one call | 64 | `PKI_ERR_BUDGET` |
| `PKI_MAX_NAME_CHECKS`, name-against-subtree comparisons by one call | 250,000 | `PKI_ERR_BUDGET` |
| `PKI_MIN_RSA_BITS`, an RSA key's modulus | 2048 | `PKI_ERR_WEAK_KEY` |

The search is depth first, and every candidate it tries costs a signature,
except one refused by a cheaper check. So `PKI_MAX_SIGNATURES` bounds the work
of the search, however the pool is arranged. A pool of n certificates that
all name one another could otherwise make the search try up to n! orderings.
The size of a name constraint check is the number of names below the issuer
times its subtrees. Without a budget that is up to 1024 × 256 per issuer.
The cost is charged before the check runs, so it can never be exceeded.

**What 64 signatures cost.** The attacker also picks the algorithm. Each row
is one `pkiVerifyServer` call on a chain built to spend all 64 checks, and
each ends in `PKI_ERR_BUDGET`. The chain is a leaf and a pool of issuers that
share one Name, most of which signed nothing, so the search tries each of
them again at every level. The leaf is padded with an extension until the
chain is at its limit, because every check over the leaf hashes all of it.

- "1 MiB" is the largest chain a caller can pass, `PKI_MAX_CHAIN_BYTES`, with
  65 issuers.
- "TLS" is the largest a TLS client passes: one Certificate message of 64 KiB,
  `TLS_MAX_HANDSHAKE_MESSAGE`. The ML-DSA-65 chain has 18 issuers. A message
  could hold 25, but that leaves a leaf of under 6 KiB to hash in place of
  17 KiB.

| Issuers sign with | 1 MiB: time | 1 MiB: peak memory | TLS: time | TLS: peak memory |
| --- | --- | --- | --- | --- |
| **ML-DSA-65** | **195 ms** | **7.1 MiB** | **11 ms** | **2.7 MiB** |
| Ed25519 | 208 ms | 6.9 MiB | 28 ms | 3.0 MiB |
| ECDSA P-256, SHA-256 | 82 ms | 6.5 MiB | 26 ms | 2.6 MiB |
| ECDSA P-384, SHA-384 | 419 ms | 6.4 MiB | 219 ms | 2.5 MiB |
| RSA-2048 | 72 ms | 6.2 MiB | 17 ms | 2.2 MiB |
| RSA-4096 | 124 ms | 6.4 MiB | 67 ms | 2.3 MiB |
| RSA-8192, exponent 65537 | 342 ms | 6.8 MiB | 278 ms | 2.5 MiB |
| RSA-8192, 32-bit exponent, SHA-512 | 797 ms | 6.8 MiB | 631 ms | 2.6 MiB |

Times are medians of 10 calls at `--profile speed` on a 2.10 GHz Xeon, with
`x509.ts` and `pki.ts` as the change that adds ML-DSA-65 merges them, comments
aside, on the base `d34466df`. Every row comes from one session of five rounds,
and each round timed every chain twice in a new process. Calls spread widely,
from the fastest to the slowest:

| Issuers sign with | 1 MiB | TLS |
| --- | --- | --- |
| ML-DSA-65 | 186 to 318 ms | 10.5 to 20.3 ms |
| Ed25519 | 202 to 318 ms | 26.7 to 47.0 ms |
| ECDSA P-256, SHA-256 | 79 to 124 ms | 25.4 to 46.4 ms |
| ECDSA P-384, SHA-384 | 390 to 543 ms | 213 to 426 ms |
| RSA-2048 | 71 to 110 ms | 16.5 to 19.7 ms |
| RSA-4096 | 118 to 137 ms | 63.8 to 91.2 ms |
| RSA-8192, exponent 65537 | 327 to 443 ms | 275 to 365 ms |
| RSA-8192, 32-bit exponent, SHA-512 | 772 to 850 ms | 597 to 761 ms |

To rebuild a chain, give every issuer the subject and issuer name `CA`,
`CA:TRUE`, keyCertSign and one shared subjectKeyIdentifier. A few of them
(three for ML-DSA-65 in a TLS message, none at 1 MiB) sign one another in a
line whose last member signs the leaf; a key that is not sent signs the first,
or the leaf when there is no line. The other issuers share one key and carry an
eight-byte signature of zeros. The one trusted root has another name. Choose
the count of issuers and the length of the line that reach 64 checks with the
most bytes hashed, then pad the leaf with a non-critical extension up to the
limit.

The memory is the whole process's peak, of which an idle one is
1.4 MiB. The TLS columns time `pkiVerifyServer` on the chain such a message
holds, not a live connection.

So ML-DSA-65 does not raise the time a hostile server can cost a client, which
RSA-8192 with a large exponent still sets. In a TLS message its median is the
lowest, though its range overlaps RSA-2048's: its large keys and signatures
leave room for few issuers and a short leaf. It does raise the peak memory at
the 1 MiB limit, by 0.2 MiB over Ed25519; in a TLS message Ed25519's is still
the highest.

**Code size.** A TLS client takes in the ML-DSA-65 verifier whether or not a
server ever sends such a chain. `examples/http-get-json.ts`, stripped, grew
from 725,200 to 736,864 bytes (+1.6%) at `--profile speed`, and from 613,976
to 623,096 (+1.5%) at `--profile size`.

### Choices left to the implementer

RFC 5280 leaves these to the implementer, or validators answer them
differently; the x509-limbo suite has cases for several. Each entry is this
module's answer.

- **The leaf may not be a CA.** A leaf with `cA` TRUE is refused as
  `PKI_ERR_NOT_CA`. A CA key serving TLS directly is a misissuance, and
  refusing it costs no correct server anything.
- **`anyExtendedKeyUsage` on an intermediate** stands for serverAuth. On the
  leaf it refuses the chain, even beside serverAuth (PKI-23); a leaf needs
  serverAuth itself, or no EKU at all (PKI-30).
- **An address and its IPv4-mapped form are one host to an excluded
  subtree, and two to a permitted one.** An excluded IPv4 subtree holds the
  mapped form (`::ffff:a.b.c.d`) of each address it holds, and an excluded
  IPv6 subtree whose mask covers all of `::ffff:0:0/96` holds the IPv4
  addresses it maps (PKI-33). A wider IPv6 subtree, such as `::/0`, which a
  CA that issues only IPv4 addresses may exclude, holds no IPv4 address. A
  permitted subtree holds only addresses of its own family, so an IPv4
  address under IPv6-only permitted subtrees is outside them, and so is a
  mapped address under IPv4-only ones. Both answers fail closed. OpenSSL
  compares the families apart in both lists.
- **The root is checked as an issuer, as far as the shipped roots allow.**
  RFC 5280 §6.1.1 makes a trust anchor a name and a key, but x509-limbo
  refuses an expired root, a root without basicConstraints, one with an
  unknown critical extension, one with an EKU and one whose name constraints
  a name below breaks, as the web PKI's validators do (PKI-18, PKI-21). A
  root's pathLenConstraint binds the CAs below it.

  Each structural rule on a root was first run over the 118 roots Debian's
  `ca-certificates` ships from Mozilla's store
  (`/etc/ssl/certs/ca-certificates.crt`): v3, basicConstraints present with
  `cA` TRUE, an authorityKeyIdentifier with a keyIdentifier equal to the
  subjectKeyIdentifier on a self-issued root, an authorityKeyIdentifier on one
  that is not, and keyCertSign in a keyUsage each refuse none, and are kept,
  but for keyUsage, which no limbo case tests on a root. So do the rules of
  PKI-26 and PKI-27 that reach a root: basicConstraints critical, no
  critical authorityKeyIdentifier, a critical policyConstraints, a critical
  nameConstraints, and an authorityKeyIdentifier with a keyIdentifier and without the issuer and
  serial fields; one root, ACCVRAIZ1, carries an authorityInfoAccess, and it
  is sound. A trust anchor is therefore held to these marking rules as an
  intermediate is: limbo's `rfc5280::root-non-critical-basic-constraints`
  asks for it, and the 122 roots the bundle held on the head of #1028's
  first change all conform to the rules it added. The nameConstraints rule
  came later: none of the 115 roots of the Ubuntu bundle it was checked
  against carries the extension, so it costs none of those.

  A subjectKeyIdentifier refuses one, TWCA Global Root CA,
  so a root need not carry one (PKI-32). Validity, unknown critical
  extensions, pathLenConstraint, name constraints and extKeyUsage are
  security-bearing and checked on every root whatever the store holds: two
  shipped roots carry a pathLenConstraint (Firmaprofesional CIF A62634068,
  1; NetLock Arany, 4), none carries an EKU, an unknown critical extension
  or is outside its validity. A TLS-inspection root that carries an
  extKeyUsage, as some enterprise proxies' do, anchors no path.
- **A pathLenConstraint is read on every issuer, the root too.** The parser
  keeps it whatever `cA` says, but `pkiIssuerCode` reads it only after
  requiring `cA` TRUE, and the leaf's is never read.
- **A known extension marked against §4.2 refuses the chain.** The parser keeps each decoded extension's critical flag
  (crypto-x509.md, X509-15), and a critical authorityKeyIdentifier or leaf
  extKeyUsage, a non-critical basicConstraints on an issuer, a non-critical
  policyConstraints anywhere, a non-critical nameConstraints on an issuer, and
  a subjectAltName critical when the subject is not empty, or not critical when
  it is, are refused (PKI-26). A leaf with a nameConstraints is refused however
  it is marked.
  limbo wants a non-critical nameConstraints refused under RFC 5280 and
  accepted under the web PKI; the owner chose RFC 5280 (#1028).
- **A dNSName subtree with a leading period** holds the names strictly below
  it, as OpenSSL and Go read it (PKI-31).
- **A dNSName subtree that is not a DNS name** refuses the chain, permitted or
  excluded (PKI-34).
- **Every name compares without ASCII case.** That covers the SANs, the host
  and dNSName subtrees. A SAN that is not a valid DNS name, such as one with
  an empty label, a space, a partial wildcard or a label over 63 octets,
  never matches the host.
- **An excluded directoryName refuses the chain**, whatever the subject. A
  byte-exact prefix test could let a second spelling of a Name past it, and
  refusing fails closed (PKI-20).
- **An empty issuer names no root.** A certificate whose issuer is the empty
  Name is never matched against the store, whose roots might have empty
  subjects too.
- **A key the parser cannot name is unsupported.** A P-521 root has key type
  unknown, so a signature under it is `PKI_ERR_UNSUPPORTED_ALGORITHM` and the
  path ends there.
- **A root's keyUsage is not read, an ML-DSA-65 one's neither.** RFC 9881 §5
  forbids the same uses on every certificate, but a root of the store is
  trusted for being there (PKI-21), so the rule is held to intermediates and
  the leaf (PKI-10).
- **An ML-DSA-65 leaf is accepted here and refused by TLS.** The path is
  sound, and a caller other than TLS may use the key. No signature scheme this
  library's TLS offers can use it, so a TLS client refuses the leaf after this
  module has accepted it ([tls.md](tls.md)).
- **Accepting ML-DSA-65 is not protection from a quantum attacker.** The
  chain only has to verify under some root of the store. While the store holds
  one RSA, ECDSA or Ed25519 root, or a root vouches for one such CA, whoever
  can break that key can sign a chain of its own. The gain comes only to a caller whose
  every root and every CA under them is ML-DSA-65. It does not come to a TLS
  connection at all: its leaf key is P-256, P-384 or RSA.
- **The common name is never read.** A host only in the subject's CN is
  refused, as RFC 6125 §6.4.4 allows, and a CN the subjectAltName lacks is
  not refused either (PKI-29).

### Method

The module was written from RFC 5280 §4.2 and §6.1 and RFC 6125 §6.4. It was
checked against those sections clause by clause, then by mutation, one
mutant at a time: `pki.ts` was edited, the test program was rebuilt in the
debug profile and run, and the file was then restored. A mutant is killed
when a named check fails, the debug profile panics, or the run does not
finish within 600 seconds. 85 mutants were run, on the module as its base
`351a9a8f` merged it, of three forms:

- 62 replace a refusal rule by its accepting form, so that the rule never
  refuses;
- 17 narrow or delete a rule an accepting form leaves untested: the
  serverAuth clauses of both EKU rules, an excluded dNSName or iPAddress
  subtree that always matches, a permitted directoryName that never does,
  each wildcard branch of the dNSName constraint check, the empty subtree,
  each validity bound made strict, the store's dedupe by Name rather than
  DER, the RSA and ECDSA key-type gates, and the `PKI_MAX_NAMES` and
  `PKI_MAX_SUBTREES` bounds moved down by one;
- 6 change the RSA wiring: the weak-key bound, the PSS dispatch, each hash
  mapping, and each verdict made `PKI_OK`.

80 were killed, every one of the narrowing forms among them, and one,
`int-sig`, by not finishing: without the counted signature check the
`PKI_MAX_SIGNATURES` test's search has no budget. The other five are
equivalent:

- `cand.version !== 2` (intermediate). Extensions exist only in v3, so a v1
  or v2 certificate already has no basicConstraints and fails `bcPresent`.
- `!cand.bcPresent`. The parser sets `bcCa` only when the extension is
  present, so `!bcCa` refuses everything `!bcPresent` does.
- The host's check against dNSName subtrees in `pkiConstraintsCode`. The leaf
  must hold the host as a SAN, and that SAN is checked against the same
  subtrees, so the host's own check cannot refuse anything new. It is kept
  because it states the rule.
- `pkiValidDns`, on the SAN and on a wildcard's base, in `pkiDnsMatch`, two
  mutants. The host is validated first, and folding changes only A to Z, so
  a SAN that folds equal to a valid host is itself valid.

Three facts have no test of their own:

- the redundant loop bounds in `pkiIpWithin`, which exist for the
  `performance` gate's range proof;
- the exact boundaries of `PKI_MAX_SIGNATURES` and `PKI_MAX_NAME_CHECKS`.
  Each is tested past its bound, not at it;
- that a self-issued CA's SANs are checked against name constraints. Only
  its directoryName check is skipped.

The module was then run against x509-limbo
(<https://github.com/C2SP/x509-limbo>, commit `1080e565`), by
`tests/link/crypto_pki_limbo`. Of the file's server-authentication cases it
keeps the 671 the module claims: one expected peer name, no CRL, no
max_chain_depth, no ML-DSA key but ML-DSA-65 and no key usage of their own,
and one in 20 of the BetterTLS name-constraint cases (`generate.mjs` there
says how). One case has an ML-DSA-65 key and is accepted, as limbo says; the
four with an ML-DSA-44 key and the one with ML-DSA-87 are left out. Each
verdict is printed with its reason, and a case whose verdict is not limbo's
must be listed in `divergences.ts` with the finding that keeps it.

Before PKI-18 and PKI-21 to PKI-24, 63 cases diverged; 30 did after them,
and 20 do since PKI-26 to PKI-28 were fixed, all listed under PKI-25,
PKI-26 and PKI-28 to PKI-32. No limbo case trusts a CA with a pathLenConstraint,
so `generate.mjs` adds two cases of its own from limbo's certificates (its
`ANCHORED`): a pathLen:0 CA trusted as the root over another CA, refused,
and over the leaf, accepted.

A FAILURE case is counted as agreeing whatever the refusal, and five are
refused for a reason other than the one they test. The printed reason shows
it, so a change that moves one to SUCCESS, or to the reason it tests, shows
in `expected.out`:

- `rfc5280::serial::negative` as `ERR_UNKNOWN_CRITICAL`;
- `rfc5280::nc::invalid-ipv4-address` as `ERR_UNTRUSTED`;
- `rfc5280::nc::permitted-dn-mismatch` as `ERR_HOSTNAME`;
- `webpki::aki::root-with-aki-authoritycertissuer` and
  `webpki::aki::root-with-aki-authoritycertserialnumber` as `ERR_UNTRUSTED`.

The 1-in-20 BetterTLS sample is deterministic: a case whose `tc` number is a
multiple of 20. `generate.mjs --all-bettertls` keeps all 9572, and with this
`pki.ts` before #1028 every one agreed with limbo: 9762 cases, 934 accepted,
9732 as limbo says, and the 30 divergences then listed. That run needs
limbo's full `limbo.json`, and has not been repeated since.

Each fix was then reverted alone, the run rebuilt and repeated, and the cases
that diverged anew were read: 26 reverts, each named with the cases it turns
under its finding. 23 turn a case, the root's pathLenConstraint one of the
`ANCHORED` two. Requiring a subjectKeyIdentifier on a root again turns
`rfc5280::ski::root-missing-ski` back to limbo's verdict, which `main.ts`
refuses as a divergence listed but gone (PKI-32). Three do not, and are
equivalent or tested in `tests/link/crypto_pki`:

- `cand.version !== 2` on a root, equivalent as on an intermediate;
- `!cand.bcPresent` on a root, equivalent as on an intermediate;
- `!cand.bcCa` on a root. No limbo case has a root whose basicConstraints
  says `cA` FALSE; `a root with CA:FALSE` in crypto_pki trusts `ROOT_NOCA`
  alone and is refused as `PKI_ERR_NOT_CA`, and accepts with the clause
  reverted.

Three parts of the fixes are narrower than a revert, and were mutated alone
against crypto_pki:

- the `root &&` in PKI-22's rule that a self-issued certificate's
  authorityKeyIdentifier is its subjectKeyIdentifier. A key-rollover CA is
  self-issued, not a root, and names its old key: `INT_ROLL`, under which
  `pathLen 0 does not count a self-issued CA` and `a directoryName
  constraint skips a self-issued CA` are accepted, and both fail with the
  rule applied to every self-issued CA;
- the leaf's RSA key that `rsaParsePublicKeyBits` refuses at its 1,024-bit floor, in PKI-24's key
  check. `a leaf RSA key that does not parse` is a 512-bit leaf key under a
  root of its own, `LEAF_RSHORT`, refused as `PKI_ERR_BAD_SIGNATURE`, and
  accepted with that branch taken as `PKI_OK`;
- `n < 1` in `pkiSerialSound`, PKI-23's serial check, is equivalent: the
  parser refuses an INTEGER that is not minimal DER, and a serial of no
  octets is not one, so the leaf never reaches the check with one.

The ML-DSA-65 rules were reverted one at a time, in `pki.ts` and in the
`x509.ts` functions they call: 13 reverts, among them the algorithm
identifier, its parameters, the key's length, the key type gate, the verdict,
and the key usage of the leaf and of an intermediate. Each fails at least one
case of the `pki ML-DSA-65` block of crypto_pki. The refusal of an ECDSA
signature under an ML-DSA-65 key is older code, and the case pins it.

The ML-DSA-65 fixtures are made by Python's `cryptography` 51.0.1, as the
OpenSSL used for the others has no ML-DSA, and the script is in the header of
`tests/link/crypto_pki/mldsa.ts`. The others are made by OpenSSL, with the
commands in the header of `tests/link/crypto_pki/fixtures.ts`. The f64 twin
`tests/link/crypto_pki_f64` runs the same suites in the other number mode.

### Findings

Tests are named by their exact check strings: the program's in
`tests/link/crypto_pki/expected.out`, and the harness's in `tests/run.js`.

The findings with a severity, and the state of each:

| Id | Severity | Finding | Disposition |
| --- | --- | --- | --- |
| PKI-17 | Medium | [Revocation is not checked](#pki-17-medium-revocation-is-not-checked) | Open. |
| PKI-18 | Medium | [A root's own name constraints bind the path](#pki-18-medium-fixed-a-roots-own-name-constraints-bind-the-path) | Fixed. |
| PKI-19 | Low | [Certificate policies are not processed](#pki-19-low-certificate-policies-are-not-processed) | Open. |
| PKI-20 | Low | [Names are compared byte for byte](#pki-20-low-names-are-compared-byte-for-byte) | Open. |
| PKI-21 | Low | [A root is checked as an issuer](#pki-21-low-fixed-a-root-is-checked-as-an-issuer) | Fixed. |
| PKI-22 | Low | [An issuer carries its key identifiers](#pki-22-low-fixed-an-issuer-carries-its-key-identifiers) | Fixed. |
| PKI-23 | Low | [The leaf keeps a server's profile](#pki-23-low-fixed-the-leaf-keeps-a-servers-profile) | Fixed. |
| PKI-24 | Low | [A key is whole bytes, and the leaf's is a server's](#pki-24-low-fixed-a-key-is-whole-bytes-and-the-leafs-is-a-servers) | Fixed. |
| PKI-25 | Low | [Six chains limbo accepts are refused](#pki-25-low-six-chains-limbo-accepts-are-refused) | Open. |
| PKI-26 | Low | [An extension marked against RFC 5280 §4.2 was accepted](#pki-26-low-fixed-an-extension-marked-against-rfc-5280-42-was-accepted) | Fixed. |
| PKI-27 | Low | [The authorityKeyIdentifier's issuer fields and authorityInfoAccess are decoded](#pki-27-low-fixed-the-authoritykeyidentifiers-issuer-fields-and-authorityinfoaccess-are-decoded) | Fixed. |
| PKI-28 | Low | [A wildcard was not checked against the Public Suffix List](#pki-28-low-fixed-a-wildcard-was-not-checked-against-the-public-suffix-list) | Fixed. |
| PKI-29 | Informational | [A common name the subjectAltName lacks is not refused](#pki-29-informational-a-common-name-the-subjectaltname-lacks-is-not-refused) | Open. |
| PKI-30 | Low | [A leaf without extKeyUsage is accepted](#pki-30-low-a-leaf-without-extkeyusage-is-accepted) | Open. |
| PKI-31 | Low | [A dNSName subtree with a leading period is not refused](#pki-31-low-a-dnsname-subtree-with-a-leading-period-is-not-refused) | Open. |
| PKI-32 | Low | [A root without a subjectKeyIdentifier anchors a path](#pki-32-low-a-root-without-a-subjectkeyidentifier-anchors-a-path) | Open. |
| PKI-33 | Low | [An excluded IPv4 subtree holds the mapped form of its addresses](#pki-33-low-fixed-an-excluded-ipv4-subtree-holds-the-mapped-form-of-its-addresses) | Fixed. |
| PKI-34 | Low | [A dNSName subtree that is not a name refuses the chain](#pki-34-low-fixed-a-dnsname-subtree-that-is-not-a-name-refuses-the-chain) | Fixed. |

#### PKI-1: the work of one call is bounded

Every bound in [the table](#bounds) is checked before the work it limits,
and each is tested past the bound. The size bounds are also tested at it.

Tests:

- `PKI_MAX_CHAIN_CERTS certificates`, `one more`, `PKI_MAX_CHAIN_BYTES bytes`
  and `one byte more`
- `a path of PKI_MAX_PATH certificates` and `a path past PKI_MAX_PATH`
- `a leaf of PKI_MAX_NAMES names` and `a leaf of more names`
- `an intermediate of PKI_MAX_SUBTREES subtrees` and
  `an intermediate of more subtrees`
- `more signatures than PKI_MAX_SIGNATURES` and
  `more name comparisons than PKI_MAX_NAME_CHECKS`

#### PKI-2: a chain that does not parse is refused whole

An empty chain, or any certificate that `x509ParseCertificate` refuses, is
`PKI_ERR_MALFORMED`. This holds even when that certificate would not be on
the path.

Tests: `an empty chain`, `a leaf that is no certificate` and
`an intermediate that is no certificate`.

A malformed certificate is refused without a panic, whether it is the leaf or
the intermediate: `tests/link/crypto_pki_malformed` cuts OpenSSL's leaf and
intermediate at every length short of their own, sets their outer and
tbsCertificate lengths past the buffer, writes a five-octet and an indefinite
length, and puts a SET, an OCTET STRING, a zero tag and a high-tag-number tag
where a SEQUENCE belongs. Each is `null` from `x509ParseCertificate` and
`PKI_ERR_MALFORMED` from `pkiVerifyServer` in either position, and the process
reaching its summary shows none of them panicked. Its checks are
`the leaf cut at each of 509 lengths`,
`the intermediate cut at each of 458 lengths` and the eighteen
`the leaf: …` and `the intermediate: …` lines.

`std/crypto/pki.ts` keeps no panic site under the no-panic check since #2150
(WP83 S4): every index is proven in range by a check beside it, each count
is refused past its bound before it is incremented (the name-check and
chain-byte budgets are summed in 64 bits), and the hex that keys the trust
store's maps, a subject or issuer Name's DER or a key's hash, is built without
`String.fromBytes`. `pkiHex` (and `pkiRootsHex`, which keys the roots a load
has kept) reads each octet with a for-of, so no index is left to prove, pushes
its two one-character digits and copies them out with one `join`: `n` octets
cost about `2n` one-character strings and `O(n)` time, linear like the
`String.fromBytes` copy it replaced. The host-name lines of `crypto_pki_malformed` reach the
rewritten IPv4, IPv6 and DNS readers with an otherwise valid chain, near
misses included (`192.000.002.001`, `0192.0.2.1`, `192.0.02.1`, `0300.0.2.1`,
`0xc0.0.2.1`), each refused as a mismatch. Its name-constraint lines take a
chain whose intermediate permits `example.com` (x509-limbo's
`webpki::nc::nc-permits-dns-san-pattern`), check that it verifies, then break
that one GeneralSubtree five ways with the outer lengths left whole (a dNSName
one octet past its subtree, an empty dNSName with its octets left over, a
subtree ending inside its dNSName, a `[0]` base, a SET for the subtree): each
is `null` from `x509ParseCertificate` and `PKI_ERR_MALFORMED` from
`pkiVerifyServer`, never `PKI_OK` through a constraint read as permitting every
name.
`tests/std-panics.json` lists the module with no sites, so a new one fails the
`std-panics` section.

#### PKI-3: the path is built from what was sent, in any order

The pool is searched in the order sent, with extras allowed. A candidate's
subjectKeyIdentifier must equal the child's authorityKeyIdentifier when both
are present. A certificate is never twice in a path, so a cross-signed loop
ends.

Tests:

- `P-256 leaf, P-384 intermediate, P-384 root`,
  `the path is leaf, intermediate, root` and `the path ends at the root`
- `out of order, with extra certificates` and `the extras are not in the path`
- `RSA, out of order, with extra certificates` and
  `the RSA extras are not in the path`
- `two intermediates`
- `an intermediate whose key identifier is another's`
- `a cross-signed loop`

#### PKI-4: a path ends only at a root of the store

A root sent in the chain is trusted only because the store holds it. The
store keeps each root once, by its DER.

Tests: `a root not in the store`, `no intermediate`,
`the root sent, the intermediate not`, `an empty issuer names no root`,
`a self-signed CA sent in the chain is no root`,
`a root given twice is kept once` and `two roots of one Name are both kept`.

#### PKI-5: every signature on the path is checked

That includes the root's signature over the first certificate below it.

Tests:

- `an intermediate of another key`, `a tampered leaf signature` and
  `a tampered Ed25519 signature`
- `an Ed25519 root signs the leaf`
- `pkiVerifySignature: the root signed the intermediate`,
  `pkiVerifySignature: Ed25519`, `pkiVerifySignature: P-256`,
  `pkiVerifySignature: not the root's signature` and
  `pkiVerifySignature: not a tampered P-256 signature`
- `an ML-DSA-65 leaf, intermediate and root`, and with the last byte of the
  leaf's signature changed, `a tampered leaf signature` of the
  `pki ML-DSA-65` block
- `pkiVerifySignature: ML-DSA-65` and
  `pkiVerifySignature: not another ML-DSA-65 key's`

#### PKI-6: only the offered algorithms, each under its own key type

ECDSA is accepted with SHA-256 or SHA-384 under P-256 or P-384, and Ed25519
under an Ed25519 key. SHA-1, an unknown algorithm, and an algorithm the
issuer's key cannot make are `PKI_ERR_UNSUPPORTED_ALGORITHM`. RSA is accepted
as PKCS#1 v1.5 with SHA-256, SHA-384 or SHA-512, or as RSASSA-PSS with the
hash and salt length the certificate names, under an RSA key only. ML-DSA-65
is accepted as RFC 9881 defines it, with absent parameters and an empty
context, under an ML-DSA-65 key only. An ML-DSA-65 key that is not 1,952 bytes
or a signature that is not 3,309 is `PKI_ERR_BAD_SIGNATURE`. ML-DSA-44,
ML-DSA-87 and the pre-hashed forms are unknown algorithms.

`pkiRsaCode` hands the key to `nish/crypto/rsa`'s `rsaParsePublicKeyBits` at a
1,024-bit floor, which refuses a modulus outside 1,024 to 8,192 bits as a
bad signature, and then refuses a modulus
under `PKI_MIN_RSA_BITS` (2048) as `PKI_ERR_WEAK_KEY`, before any signature
is checked. A 1,024-bit RSA root is therefore refused for its size, not
trusted for being in the store. The record of `nish/crypto/rsa`
([crypto-rsa.md](crypto-rsa.md)) covers the verification itself.

Tests:

- `SHA-1`, `pkiVerifySignature: SHA-1 is refused`,
  `an Ed25519 signature under a P-256 key` and
  `an ECDSA signature under an Ed25519 key`
- `an RSA signature under a P-256 key`
- `RSA leaf, intermediate and root, PKCS#1 v1.5`, `an RSA-PSS intermediate`,
  `RSA with SHA-384`, `RSA with SHA-512` and `pkiVerifySignature: RSA-PSS`
- `an RSA key under PKI_MIN_RSA_BITS`, `a tampered RSA signature`,
  `a tampered RSA-PSS signature` and
  `pkiVerifySignature: not the RSA root's signature`
- `a P-256 leaf under ML-DSA-65 issuers`,
  `a signature algorithm with NULL parameters`,
  `an intermediate key one byte short`,
  `an ML-DSA-65 signature under a P-256 key` and
  `an ECDSA signature under an ML-DSA-65 key`, which
  `the same ECDSA leaf under its P-256 issuer` shows is refused for the key

#### PKI-7: every certificate on the path is valid now

A certificate is valid from its notBefore to its notAfter, both included. A
root's validity has been checked since PKI-21.

Tests:

- `an expired leaf`, `a leaf not yet valid`, `an expired intermediate` and
  `an intermediate not yet valid`
- `valid at notBefore`, `valid at notAfter`, `a millisecond before notBefore`
  and `a millisecond after notAfter`

#### PKI-8: an issuer is a v3 CA, and the leaf is not

Tests: `an intermediate with CA:FALSE`,
`an intermediate without basicConstraints` and `a CA as the leaf`.

#### PKI-9: pathLenConstraint counts the CAs below, not self-issued ones

Per §6.1.4 (h) and (l), a self-issued intermediate does not count, and
neither does the leaf.

A root's pathLenConstraint binds as an intermediate's does.

Tests: `pathLen 0 above the leaf`, `pathLen 0 does not count a self-issued CA`
and `pathLen 0 above another CA`; on a root,
`nish::anchor-pathlen::pathlen::intermediate-violates-pathlen-0` in
`tests/link/crypto_pki_limbo/expected.out`, and
`nish::anchor-pathlen::pathlen::ee-with-intermediate-pathlen-0` for the leaf
it still allows.

#### PKI-10: key usage and extended key usage

An intermediate with keyUsage needs keyCertSign. A leaf with keyUsage needs
digitalSignature. When either carries an EKU, it must allow serverAuth,
with `anyExtendedKeyUsage` accepted on an intermediate only; on the leaf it
refuses the chain (PKI-23).

When the key is ML-DSA-65 and there is a keyUsage, RFC 9881 §5 also forbids
keyEncipherment, dataEncipherment, keyAgreement, encipherOnly and
decipherOnly. Any of them on the leaf or an intermediate is
`PKI_ERR_KEY_USAGE`, from `x509MlDsaKeyUsageSound`.

Tests:

- `an intermediate without keyCertSign` and `a leaf without digitalSignature`
- `an intermediate for clientAuth only`, `a leaf for clientAuth only`,
  `serverAuth on an intermediate`, `anyExtendedKeyUsage on an intermediate`
  and `a leaf for anyExtendedKeyUsage only`
- `a leaf with keyEncipherment`, `a leaf with keyAgreement` and
  `an intermediate with keyEncipherment`, each with an ML-DSA-65 key

#### PKI-11: an unknown critical extension refuses its certificate

Tests: `an unknown critical extension, intermediate` and
`an unknown critical extension, leaf`.

#### PKI-12: name constraints bind every name below their CA

Every issuer's constraints, a root's since PKI-18, are checked against the
host and every certificate below it: each dNSName and iPAddress SAN, and each
subject, by directoryName. The checks are made per issuer, so permitted subtrees narrow
down the path and excluded ones add up. A self-issued certificate's subject
is not checked, except the leaf's, per §6.1.3 (b). Its SANs are. A subtree of
a form the module does not check, such as rfc822Name, URI or otherName, or
one with a minimum or maximum other than the default, refuses the chain.

A dNSName subtree holds its own name and every name below it, by whole
labels. A subtree of `.` holds every name, and one that is not a name at all
refuses the chain (PKI-34). A wildcard SAN holds every name
one label below its base, so it is outside a permitted subtree that holds
only some of them. It is inside an excluded subtree that holds its base,
such as `org` for `*.example.org`, and inside one anywhere below its base:
`www.example.org`, which is one of its names, and also `a.www.example.org`,
which none of its names is. Refusing the deeper case is stricter than the
RFC asks, and fails closed.

Tests:

- `name constraints the leaf meets`, `name constraints, by address` and
  `excluded dNSName and iPAddress subtrees the leaf misses`
- `a wildcard at a permitted subtree`, `a wildcard over a permitted subtree`
  `a wildcard over an excluded subtree` and `a wildcard below an excluded
  subtree`
- `a dNSName subtree of . permits every name` and
  `a dNSName subtree of . excludes every name`
- `a directoryName constraint skips a self-issued CA` and
  `a leaf without a subject, under a directoryName constraint`
- `an excluded dNSName`, `a dNSName not permitted` and
  `a name that only ends in a permitted one`
- `an rfc822Name subtree`
- `an excluded directoryName`, `a subject not permitted` and
  `a self-issued leaf outside a permitted subject`
- `an iPAddress not permitted`, `an excluded iPAddress` and
  `an IPv4 address under IPv6 subtrees`
- across the families, PKI-33's checks

#### PKI-13: the host is matched as RFC 6125 §6.4 says

DNS names match without case and with one trailing dot. A wildcard is only
the whole leftmost label, stands for exactly one label, and needs at least
two labels after it, and one directly over a public suffix names nothing
(PKI-28). Addresses are compared as octets, against iPAddress
SANs only. An IPv4-mapped IPv6 address is not its IPv4 address here, though
an excluded subtree holds both (PKI-33). Both the
host and the SAN must be valid names: labels of 1 to 63 octets, 253 octets
in all, and letters, digits, hyphens and underscores. An underscore in a
leaf's dNSName refuses its chain all the same (PKI-23).

Tests: every check of the `pki hostnames` suite:

- `the name`, `without case`, `with a trailing dot`, `not two trailing dots`,
  `not a name below it` and `not a name above it`
- `a wildcard's one label`, `a wildcard without case`,
  `not a wildcard's two labels` and `not a wildcard's base`
- `not an empty label`, `not an empty host`, `not a space` and
  `not a wildcard host`
- `an IPv4 address`, `not another address`, `not a leading zero`,
  `not three octets` and `not an octet over 255`
- `an IPv6 address`, `in brackets`, `spelt out`, `not another IPv6 address`,
  `not two gaps`, `not nine groups` and `not a group of five digits`
- `an address names no dNSName`, `an IPv4 address in IPv6` and
  `not the IPv4 address it maps`
- `a dNSName in capitals`, `a dNSName with a trailing dot`, `not *.com`,
  `not a partial wildcard`, `not a wildcard inside`,
  `not an invalid dNSName`, `not a dNSName with a space` and `an underscore`
- `not a wildcard over a public suffix`, `not over one of a wildcard rule`,
  `a wildcard over a name below a public suffix`,
  `a wildcard over an exception to a rule`,
  `the name itself beside such a wildcard`, `the second of two wildcards`,
  `the first of two wildcards`,
  `a wildcard over the parent of a wildcard rule` and
  `not over a public suffix in capitals`
- `not a label of 64`, `a label of 63`, `a name of 253 octets` and
  `not a name of 254 octets`

Tests through `pkiVerifyServer`: `another host`,
`a name only in the common name`, `a wildcard name`, `an IPv4 address` and
`an IPv6 address`.

#### PKI-14: the reason is the nearest attempt's

When no path is accepted, the code returned is that of the attempt that got
nearest a root. An attempt that reached a root beats any that did not. A
longer attempt beats a shorter one, and among attempts of the same length
the first found wins. Every code has a sentence of its own in `pkiReason`.

Tests: `the nearest attempt's reason`, `the first of two as near`,
`the nearer of two`, `a root's reason before a longer path's`,
`every code has a sentence of its own` and `an unknown code has one too`.

#### PKI-15: a wasm32 build compiles

The module reads no file and calls no operating system, so it compiles for
wasm32. A wasm program must bring its own roots, since `pki-roots` is refused
there (PKI-R4).

Test: `crypto_pki: a wasm32 build importing nish/crypto/pki without pki-roots compiles`.

#### PKI-16: the same answers in either number mode

Every length, index and count is `i32`, and every time is `i64`, in both
modes.

Tests: `link/crypto_pki: exits with 0 and stdout matches expected.out` and
`link/crypto_pki_f64: exits with 0 and stdout matches expected.out`.

#### PKI-18 (Medium, fixed): a root's own name constraints bind the path

Until this run a root was a name and a key, so name constraints in a root
certificate did not bind the chains under it, and such a root could issue for
any name. `pkiIssuerCode` now applies a root's constraints as an
intermediate's (PKI-12). RFC 5914's TrustAnchorInfo constraints, and Apple's
and Mozilla's per-root restrictions (PKI-R7), are still not applied.

Tests, the x509-limbo cases that applying them alone turns, in
`link/crypto_pki_limbo: exits with 0 and stdout matches expected.out`:
`rfc5280::nc::excluded-dns-match-second`, `rfc5280::nc::excluded-ipv4-match`,
`rfc5280::nc::excluded-ipv6-match`,
`rfc5280::nc::excluded-match-permitted-and-excluded`,
`rfc5280::nc::excluded-self-issued-leaf`,
`rfc5280::nc::intermediate-with-san-rejected-by-root-nc`,
`rfc5280::nc::invalid-dnsname-wildcard` and
`rfc5280::nc::permitted-ip-mismatch`.

The x509-limbo findings below name their tests the same way: each is the
case, in that check's `expected.out`, that reverting the fix alone turns.

#### PKI-21 (Low, fixed): a root is checked as an issuer

A root that anchors a path must be valid at the instant given, carry no
unknown critical extension, be a v3 certificate whose basicConstraints says
`cA` TRUE, and carry no extKeyUsage; RFC 5280 §6.1 asks none of this, but
limbo's cases and the web PKI's validators do. Its pathLenConstraint binds
the CAs below it (PKI-9).

A root's keyUsage is not read: the one limbo case with a
root that lacks keyCertSign, `rfc5280::root-inconsistent-ca-extensions`, is
refused before it, as its root does not parse, so the rule would have no test
that fails without it. None of the 118 roots Debian ships from Mozilla's
store lacks keyCertSign. An ML-DSA-65 root is no exception:
`a root's keyUsage is not read` is one with a keyUsage RFC 9881 §5 forbids,
and it anchors its path.

Tests: `rfc5280::validity::expired-root`,
`rfc5280::unknown-critical-extension-root`,
`rfc5280::root-missing-basic-constraints`, `webpki::eku::root-has-eku` and
`nish::anchor-pathlen::pathlen::intermediate-violates-pathlen-0`. On these cases the version check and the basicConstraints one stand for
each other, and no case has a root whose basicConstraints says `cA` FALSE,
so the `cA` check has no test of its own.

#### PKI-22 (Low, fixed): an issuer carries its key identifiers

As RFC 5280 §4.2.1.1 and §4.2.1.2 ask, every issuer but a root carries a
subjectKeyIdentifier (PKI-32), and every issuer an authorityKeyIdentifier
unless it is self-issued, a cross-signed root too. A self-issued root's
authorityKeyIdentifier, when present, is its own subjectKeyIdentifier. A
missing or mismatched identifier refuses the chain as `PKI_ERR_MALFORMED`. It
is read only once the issuer's signature verifies, so an issuer with the
wrong key still reads as `PKI_ERR_BAD_SIGNATURE`. An authorityKeyIdentifier
is not compared with its issuer's subjectKeyIdentifier: the path is built by
Name and signature.

Tests: `rfc5280::ski::intermediate-missing-ski`,
`rfc5280::aki::cross-signed-root-missing-aki`,
`rfc5280::aki::intermediate-missing-aki`, `rfc5280::aki::leaf-missing-aki` and
`webpki::aki::root-with-aki-ski-mismatch`.

#### PKI-23 (Low, fixed): the leaf keeps a server's profile

Once a path above it is found, `pkiLeafProfileCode` holds the leaf to the
CA/Browser Forum's Baseline Requirements §7.1: no keyUsage keyCertSign (nor,
with an ML-DSA-65 key, one RFC 9881 §5 forbids, PKI-10), no
nameConstraints, no `anyExtendedKeyUsage`, a key a server may hold
(PKI-24), a serial number of 1 to 20 octets that is not zero, an
authorityKeyIdentifier unless it is self-issued, and dNSNames of letters,
digits and hyphens. It is judged after the search, so a chain with no path keeps the
search's reason.

Tests: `rfc5280::leaf-ku-keycertsign`, `rfc5280::nc::not-allowed-in-ee-critical`,
`rfc5280::nc::not-allowed-in-ee-noncritical`, `webpki::eku::ee-anyeku`,
`rfc5280::serial::too-long`, `rfc5280::serial::zero`,
`rfc5280::nc::nc-permits-invalid-dns-san` and `rfc5280::san::underscore-dns`.

#### PKI-24 (Low, fixed): a key is whole bytes, and the leaf's is a server's

An RSA modulus whose length is not a whole number of bytes is refused as
`PKI_ERR_WEAK_KEY` wherever it is on the path. The leaf's own key, which signs
no certificate, is held to the keys pki verifies a signature under all the
same: RSA of 2048 bits or more, ECDSA on P-256 or P-384, Ed25519, or
ML-DSA-65 of 1,952 bytes. An ML-DSA-65 key of another length is
`PKI_ERR_BAD_SIGNATURE` (`a leaf key one byte short`).

A server proves it holds its leaf's key by signing the handshake, and a key no verifier here
takes cannot prove it; the BRs' list is not the reason, since it has P-521 and
not Ed25519. A DSA or P-192 key is refused as
`PKI_ERR_UNSUPPORTED_ALGORITHM`, a short RSA one as `PKI_ERR_WEAK_KEY`.

Tests: `webpki::forbidden-rsa-key-not-divisible-by-8-in-leaf`,
`webpki::forbidden-rsa-not-divisible-by-8-in-root`,
`webpki::forbidden-dsa-leaf`, `webpki::forbidden-p192-leaf` and
`webpki::forbidden-weak-rsa-in-leaf`; `crypto_pki` "a leaf RSA key under
PKI_MIN_RSA_BITS" is a 1,024-bit leaf key under a P-256 root of its own,
`LEAF_RWEAKLEAF`, refused as `PKI_ERR_WEAK_KEY`. With the leaf's key read by
`rsaParsePublicKey` instead of `rsaParsePublicKeyBits(…, 1024)`, it answers
`PKI_ERR_BAD_SIGNATURE` and the check fails, as does `crypto_pki_limbo`'s
`webpki::forbidden-weak-rsa-in-leaf`.

#### PKI-27 (Low, fixed): the authorityKeyIdentifier's issuer fields and authorityInfoAccess are decoded

`nish/crypto/x509` now says whether a certificate carries an
authorityKeyIdentifier at all (`akiPresent`) and whether it carries the
authorityCertIssuer and serial pair (`akiIssuerSerial`), and refuses a
certificate whose authorityInfoAccess is not a non-empty run of
AccessDescriptions, each a sound OID and exactly one GeneralName
(crypto-x509.md, X509-15). `pkiKeyIdsCode` refuses, as `PKI_ERR_MALFORMED`,
a root whose authorityKeyIdentifier lacks a keyIdentifier or carries the
issuer and serial, as the web PKI's validators do; RFC 5280 §6.1 asks
neither of a trust anchor. A malformed authorityInfoAccess makes its
certificate unparseable, so its chain is refused as `PKI_ERR_MALFORMED`
wherever it sits. The path is still built by Name and signature, never by
these fields, and no AIA fetch is made.

Tests: `webpki::aki::root-with-aki-missing-keyidentifier`,
`webpki::aki::root-with-aki-all-fields` and `webpki::malformed-aia`;
`crypto_x509` "x509 criticality, authorityKeyIdentifier fields and
authorityInfoAccess" pins the fields and each refused AIA shape beside a
sound one. `webpki::aki::root-with-aki-authoritycertissuer` and
`…-authoritycertserialnumber` hold only one of the pair, which the parser
already refused (X509-10), so they stay `ERR_UNTRUSTED`.

#### PKI-33 (Low, fixed): an excluded IPv4 subtree holds the mapped form of its addresses

`pkiIpAllowed` compared an iPAddress SAN only with subtrees of its own
family, so a CA excluded from `10.0.0.0/8` could issue a leaf for
`::ffff:10.0.0.1`, the IPv4-mapped IPv6 form of an address in it, and the
chain passed. A client that dials the mapped address over a dual-stack
socket reaches the excluded IPv4 host. Hostname matching was never the
hole: `pkiMatchHostname` compares the host's octets with each SAN's, so
the 16-octet form never matches a 4-octet SAN, and that stays strict.

The excluded loop now asks `pkiIpExcludedBy`. An IPv4 subtree holds a
16-octet address that starts `::ffff:` when its last four octets lie in it;
an IPv6 subtree whose address starts `::ffff:` and whose mask is all ones
over those twelve octets holds a 4-octet address that lies under its last
four. The permitted loop is unchanged, so no address is admitted that was
refused before. Before: the mapped leaf under the excluded IPv4 subtree and
the IPv4 leaf under the excluded mapped subtree both verified as `PKI_OK`.
After: both are `PKI_ERR_NAME_CONSTRAINTS`.

Tests, in the `pki name constraints` suite under a P-256 root of their own,
`MROOT`: `an IPv4-mapped address in an excluded IPv4 subtree` and
`an IPv4 address in an excluded mapped subtree` (the two the fix turns);
`a mapped address under no constraint`,
`a mapped address outside the excluded IPv4 subtree` and
`an IPv4 address beside an excluded ::/0`, which still pass;
`a mapped address is not in a permitted IPv4 subtree` and
`an IPv4 address in a permitted IPv4 subtree`, which pin the permitted side;
and `a mapped SAN does not name its IPv4 host` and
`an IPv4 SAN does not name its mapped host`, which pin hostname matching.

#### PKI-34 (Low, fixed): a dNSName subtree that is not a name refuses the chain

RFC 5280 §4.2.1.10 makes a dNSName constraint a DNS name, and §4.2 has a
validator refuse a critical extension it cannot process. `pkiConstraintsCode`
now asks `dnsBasesSound` of an issuer's permitted and excluded subtrees
before it reads a SAN against them. A subtree is sound when it is empty or `.`,
which both hold every name, or a DNS name by `pkiValidDns` with at most one
leading and one trailing dot. Any other is `PKI_ERR_NAME_CONSTRAINTS`,
whatever names the chain holds.

Tests, in `tests/link/crypto_pki_dns_constraint`, 12 chains. Six are refused:
excluded `.example.com`, which is a name and holds the leaf's, excluded
`*.example.com`, `..example.com` and `www..example.com`, and `*.example.com`
or `*.example.org` beside a sound subtree, excluded and permitted. Six are
accepted: excluded `example.org`, `.example.org` and `example.org.`, and
permitted `example.com`, the empty name and `.`. The refusals of a subtree
that is not a name failed before and pass after.

### Open

#### PKI-17 (Medium): revocation is not checked

The module reads no CRL, no OCSP response, no stapled OCSP and no Signed
Certificate Timestamp. A leaf or intermediate whose key was stolen and
revoked is accepted until it expires. Closing this needs a stapled-OCSP
check from the TLS stage, or a CRL set, such as CRLite, shipped with the
roots. Until then a caller that must honour revocation checks the path it is
given.

**Mitigated in part** in this change, whose base is `187336a6`: a caller can
distrust a key. `pkiDistrustSpki(store, hash)` adds the SHA-256 of a
subjectPublicKeyInfo's DER, 32 bytes, to the store, and `pkiVerifyServer`
then refuses with `PKI_ERR_DISTRUSTED` (17) a path that holds a certificate
of that key: the leaf, checked after its own checks, or an issuer, checked
first in `pkiIssuerCode` so a refused candidate ends its branch and the
search goes on to any other path. The DER is the new
`X509Certificate.spki`. Matching the key rather than a certificate or a
Name covers a CA's cross-signs and reissues with one entry. The list is
empty by default, and while it is empty no hash is taken, so a program that
never calls it verifies as before. A hash of any other length is not
added, and the call answers `false`. `tlsClientDistrustSpki(trust, hash)`
in `nish/net/tls/verify` adds to a `TlsClientTrust`'s store, so every
connection on that trust (`tlsConnectWith`, `tlsClientAuthenticate`)
refuses it with `bad_certificate`. `fetch` takes the list as
`HttpOptions.distrustSpkiSha256`, added in `httpClientLoadTrust`, and fails
every https fetch with `HTTP_E_CERTIFICATE` when a hash there is not 32
bytes, rather than skipping the entry. The postgres carrier builds its
trust from a roots file alone (`pgCarrierTrust`), so it has no list yet.

This stays open: the caller has to learn of the compromise and name the key,
and nothing is learnt from CRLs, OCSP or CT. Tests: the `pki distrust`
suite in `crypto_pki` and `crypto_pki_f64` (an intermediate's, a root's and
a leaf's key refused; every certificate of a key; a key off the path, in the
pool only or of a certificate not on the path changes nothing; the bare
key's hash is not the SPKI's; a 31-byte hash is refused and adds nothing).
With the check disabled, seven of its sixteen checks fail. In
`net_http_fetch_tls`, `a chain to a trusted root whose key is distrusted is
HTTP_E_CERTIFICATE`, `a distrusted key no certificate of the chain holds
changes nothing` and `a key to distrust that is not 32 bytes fails the fetch`.

#### PKI-19 (Low): certificate policies are not processed

§6.1's policy tree, inhibitAnyPolicy, policyConstraints and policyMappings
are not computed, and the extensions are honoured only as far as the parser
refuses an unknown critical one. The web PKI's browsers do not process them
either. This is Low because a policy can only narrow what a path is for,
never widen what the module accepts.

#### PKI-20 (Low): Names are compared byte for byte

The issuer is matched against a subject, and a permitted directoryName
against a subject, by DER, not by RFC 5280 §7.1's folding (crypto-x509.md,
X509-12). Two spellings of one Name, such as PrintableString and UTF8String,
or different case or spacing, do not match. A chain that a folding validator
would build is refused as `PKI_ERR_UNTRUSTED` or
`PKI_ERR_NAME_CONSTRAINTS`, and excluded directoryNames refuse the chain
outright. Every difference fails closed.

#### PKI-25 (Low): six chains limbo accepts are refused

Each fails closed, under a check this record keeps on purpose:

- `cve::cve-2024-0567`: the path limbo builds runs through a cross-signed CA
  without an authorityKeyIdentifier (PKI-22), and is refused as
  `PKI_ERR_MALFORMED`.
- `pathlen::validation-ignores-pathlen-in-leaf` and `rfc5280::ca-as-leaf`: a
  CA as the leaf is refused (PKI-8).
- `rfc5280::nc::permitted-self-issued`: a self-issued intermediate's SANs are
  checked against the constraints above it (PKI-12).
- `rfc5280::nc::nc-forbids-othername-noop`: an otherName subtree refuses the
  chain, whether or not a name of that form is on it (PKI-12).
- `rfc5280::validity::notafter-fractional`: a certificate is expired a
  millisecond after its notAfter (PKI-7).

<a id="pki-26-low-fixed-an-extension-marked-against-rfc-5280-42-was-accepted"></a>

#### PKI-26 (Low, fixed): an extension marked against RFC 5280 §4.2 was accepted

Until #1028 the parser kept no critical flag, so a certificate that broke
RFC 5280 §4.2 by marking a known extension wrongly was accepted. It now
keeps one per decoded extension, and pki refuses as `PKI_ERR_MALFORMED` a
critical authorityKeyIdentifier anywhere on the path (§4.2.1.1), a
policyConstraints that is not critical anywhere on the path (§4.2.1.11), an
issuer whose nameConstraints (§4.2.1.10) or basicConstraints (§4.2.1.9) is
not critical, the root included, and a leaf whose
subjectAltName is critical with a subject, or not critical without one
(§4.2.1.6), and as `PKI_ERR_EXT_KEY_USAGE` a leaf whose extKeyUsage is
critical, as webpki does. A leaf that carries a nameConstraints at all,
marked either way, is refused earlier, as `PKI_ERR_NAME_CONSTRAINTS`:
`rfc5280::nc::not-allowed-in-ee-critical` and
`rfc5280::nc::not-allowed-in-ee-noncritical`. A policyConstraints marked critical, as it must
be, is not decoded and so still refuses as an unknown critical extension
(PKI-19): either way a certificate carrying one anchors or extends no path,
which no shipped root does. Tests: `rfc5280::aki::critical-aki`,
`rfc5280::pc::ica-noncritical-pc`,
`rfc5280::nc::permitted-dns-match-noncritical` for a root's nameConstraints
and `crypto_pki`'s `an intermediate's, not critical` for an intermediate's,
`rfc5280::root-non-critical-basic-constraints`,
`rfc5280::san::noncritical-with-empty-subject`,
`webpki::san::san-critical-with-nonempty-subject` and
`webpki::eku::ee-critical-eku`.

The nameConstraints rule came last. Until it, one that was not critical
bound as a critical one does, so a wrong flag never widened what a path may
name. limbo expects two answers for the same shape: a refusal in the RFC 5280
case above, which failed until the rule, and acceptance in
`webpki::nc::permitted-dns-match-noncritical`. The owner chose RFC 5280's
(#1028), so the webpki case is refused where limbo accepts it, and is listed
in `tests/link/crypto_pki_limbo/divergences.ts` as an intended difference. A
private CA whose nameConstraints is not critical is therefore refused. Low
because what was lost is catching a CA that misissues.

#### PKI-28 (Low, fixed): a wildcard was not checked against the Public Suffix List

A wildcard dNSName whose base is a public suffix, such as `*.co.uk`, was
accepted for a name one label below it. BR §3.2.2.6 forbids a CA to issue
such a certificate, which is why this is Low. `pkiMatchHostname` now asks
`isPublicSuffix` (`std/crypto/public-suffix.ts`) about the host's parent
when only a wildcard matched, and answers no name if it is a suffix. A SAN
that names the host exactly still matches, whatever its parent.

Tests: `webpki::san::public-suffix-multi-label-wildcard-san`, which limbo
refuses and which was accepted before; and in `crypto_pki` the hostname cases
over `co.uk`. `crypto_pki_public_suffix` checks the lookup's own answers.

The owner chose what ships (#1028): the list's ICANN section, in the program.

- **The hosting namespaces are not covered.** The list's PRIVATE section, such
  as `s3.amazonaws.com`, is left out, so `*.s3.amazonaws.com` still matches a
  name below it. `webpki::san::public-suffix-private-namespace-wildcard-san`
  tests that and stays in `divergences.ts` as an intended difference. The
  wildcard covers one label, and the namespace's owner decides who gets one.
- **The list is a copy, and it ages.** It is the list of 2026-12-21. A suffix
  created since is not on it, so a wildcard over one is accepted as before. A
  suffix withdrawn since is still refused. `node scripts/gen-public-suffix.mjs
  --check`, which `tests/run.js` runs, fails when the copy is over 365 days
  old, is dated after today, or differs from what the script wrote in the
  table, its date, its commit or its notice. It reads the committed date and
  never the network. Tests, in the `crypto_pki_public_suffix_list` section: `a
  list passes at 365 days old and is refused as stale at 366`, `a list dated
  after today is refused`, and the `edited by hand is refused` check of `a
  table`, `a Version line`, `a Commit line` and `a licence notice`.
- **The rules are read as written.** `*.kobe.jp` makes `foo.kobe.jp` a suffix
  and not `kobe.jp` itself, as the list's format says, so a wildcard over
  `kobe.jp` is accepted (`crypto_pki`: "a wildcard over the parent of a
  wildcard rule").

#### PKI-29 (Informational): a common name the subjectAltName lacks is not refused

The subject's common name is never read (Choices), so a leaf whose CN is not
one of its SANs, as BR §7.1.4.3 asks, is accepted for the SAN it names. The
host is matched against the SANs alone, so the CN cannot name a host, and
this is Informational. limbo is not of one mind here: cases it expects to
succeed carry a CN their SANs lack, among them
`rfc5280::nc::permitted-dns-match-more`, `rfc5280::nc::permitted-ipv4-match`,
`rfc5280::nc::permitted-ipv6-match`, `webpki::nc::nc-permits-dns-san-pattern`,
`webpki::san::exact-localhost-ip-san` and `webpki::san::leftmost-wildcard-san`,
with 19 of the BetterTLS sample; a CN-in-SAN rule refuses all 25.

Tests: the nine `webpki::cn::*` cases listed in `divergences.ts`.

#### PKI-30 (Low): a leaf without extKeyUsage is accepted

BR §7.1.2.7.6 makes a server's extKeyUsage required; RFC 5280 §4.2.1.12
reads its absence as any use. The module follows RFC 5280, so a leaf without
one is accepted, as limbo's own RFC 5280 case expects. This is Low: a leaf
with an extKeyUsage that leaves out serverAuth is still refused.

Tests: `webpki::eku::ee-without-eku`, kept, and
`rfc5280::eku::ee-without-eku`, which limbo expects to succeed.

#### PKI-31 (Low): a dNSName subtree with a leading period is not refused

RFC 5280 §4.2.1.10 allows a leading period only in a URI subtree. A dNSName
subtree such as `.example.com` is read as the names strictly below
`example.com`, as OpenSSL reads it, rather than refused as malformed; Go and
OpenSSL accept such a constraint too. Read so, a permitted `.example.com` is
narrower than `example.com`, which also holds the apex, and fails closed for
it; an excluded `.example.com` leaves the apex `example.com` itself allowed.
This is Low: the constraint is malformed, a CA that writes it means the names
below, and the one name it fails to exclude is the apex.

Test: `rfc5280::nc::invalid-dnsname-leading-period`.

#### PKI-32 (Low): a root without a subjectKeyIdentifier anchors a path

RFC 5280 §4.2.1.2 asks a CA's certificate for a subjectKeyIdentifier, and
limbo refuses a root without one. Of the 118 roots Debian's
`ca-certificates` ships from Mozilla's store, one lacks it, TWCA Global Root
CA, so the rule would refuse a root the store trusts: a root needs none
here. This is Low, anchor hygiene: the identifier only helps to build a path,
which is built here by Name and signature, and the root is still one the
store holds.

Test: `rfc5280::ski::root-missing-ski`, kept in `divergences.ts`.
