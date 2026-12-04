#!/bin/sh
# Install the nish native compiler, without npm and without node.
#
#   curl -fsSL https://raw.githubusercontent.com/amritk/nish/main/install.sh | sh
#
# (A short vanity URL would go in front of that once the project has a domain
# to hang one on; the raw URL is what works today and is what the docs give.)
#
# Downloads the prebuilt compiler for this machine from a GitHub release and
# unpacks it into $NISH_INSTALL (default ~/.nish). Nothing is compiled here:
# the binary was built, --verify'd and smoke-tested on hardware of its own
# architecture by .github/workflows/release.yml before the release existed.
#
# Nothing downloaded runs, or is even unpacked, before its SHA-256 matches. A
# release up to 0.15.0 is checked against the digest pinned below, in this
# script -- a different place from the release it describes, so an asset
# replaced on GitHub after the fact does not match. A later release is checked
# against the SHA256SUMS file release.yml attaches beside it. A release that
# has neither is refused rather than trusted (docs/security/supply-chain.md).
# A release after 0.21.0 also carries a build provenance attestation, which
# is checked too when the GitHub CLI is there to check it, and skipped with a
# note when it is not -- unless NISH_REQUIRE_ATTESTATION=1, which refuses an
# install whose attestation was not checked. CI sets it.
#
# The other way in is npm -- `npm install -g nish` -- which gets the
# same binary through per-platform packages. It covers the same platforms and no
# more: since 0.6.0 there is no compiler inside that package to fall back to, so
# on anything else it refuses by name rather than serving something slower.
# docs/INSTALL.md §2 has both channels, and says which to pick.
set -eu

REPO="amritk/nish"

say() { printf '%s\n' "$*"; }
die() { printf 'install: %s\n' "$*" >&2; exit 1; }

usage() {
  cat <<'USAGE'
install.sh - install the nish native compiler

  curl -fsSL https://raw.githubusercontent.com/amritk/nish/main/install.sh | sh
  sh install.sh [<version>] [options]

Arguments:
  <version>            a release to install, e.g. 0.4.0 or v0.4.0.
                       Default: the latest release.

Options:
  --dir <path>         where to install. Default: $NISH_INSTALL, or ~/.nish
  --force              reinstall even when that version is already there
  --expect-tarball <name>
                       refuse, before downloading anything, unless the release
                       asset this machine resolves is <name>, e.g.
                       nish-0.15.0-x86_64-linux.tar.gz
  --no-modify-path     leave shell startup files alone; print the PATH line
                       to add instead
  --uninstall          remove the install directory, and the PATH line this
                       script added, and stop
  -h, --help           this text

Environment:
  NISH_INSTALL         same as --dir
  NISH_NO_MODIFY_PATH  1 is the same as --no-modify-path
  NISH_REQUIRE_ATTESTATION
                       1 refuses an install whose build provenance
                       attestation is not checked: no usable gh, or a
                       release from before attestations (0.21.0 or older)

Every download is checked against a SHA-256 before it is unpacked or run, and
one that does not match -- or that has no published digest -- is refused.
When the GitHub CLI is installed and signed in, a release after 0.21.0 also
has its build provenance attestation checked with `gh attestation verify`,
and one that fails is refused. Without gh that check is skipped, with a note,
or refused with NISH_REQUIRE_ATTESTATION=1.

Unless told not to, it puts the install's bin/ on your PATH in the startup
file of the shell $SHELL names: ~/.zshrc for zsh, ~/.bashrc for bash
(~/.bash_profile on macOS), conf.d/nish.fish for fish, and ~/.profile for any
other. The line sits between `# >>> nish >>>` markers, is added once, and
--uninstall takes it out.

Upgrading is running this again: it installs over an existing install, and
says nothing needs doing when the version already matches.
USAGE
}

# The `asset` half of a release asset name, from what `uname` says. This is the
# inverse of the `host` field in .github/seed-targets.json -- that file is the
# one place a platform is spelled, and `tests/run.js` drives this function
# against every row of it rather than trusting two lists to stay equal.
#
# `uname -m` is the reason this is a mapping and not a concatenation: Linux on
# 64-bit ARM says `aarch64` and macOS on the same chip says `arm64`, and the
# triple this project targets calls both `aarch64`.
nish_asset() {
  _os="$1"
  _arch="$2"
  case "$_os" in
    Linux) _os=linux ;;
    Darwin) _os=darwin ;;
    *) return 1 ;;
  esac
  case "$_arch" in
    x86_64 | amd64) _arch=x86_64 ;;
    aarch64 | arm64) _arch=aarch64 ;;
    *) return 1 ;;
  esac
  printf '%s-%s\n' "$_arch" "$_os"
}

# One shell word that means exactly `$1`, for a path baked into the wrapper.
#
# Single quotes, because nothing is special inside them -- not `$`, not a
# backtick, not a space -- so the only character to handle is a single quote
# itself, which closes the string, gets a backslash, and opens it again.
# Splicing the path between two quotes unescaped, which is what this replaced,
# turned `--dir "/tmp/o'neil"` into a wrapper that ran whatever followed the
# quote. scripts/postinstall.mjs quotes its own `exec` the same way.
nish_shell_quote() {
  printf "'%s'" "$(printf '%s' "$1" | sed "s/'/'\\\\''/g")"
}

# Whether a version is one this script will put in a URL: dotted, starting
# with a digit, nothing but letters, digits, `.`, `-` and `+`. That is every
# release this project has made, and what it rules out is a version that
# reaches past `/releases/download/<tag>/` -- a `/`, a `..`, a `?` -- or the
# whole URL the latest-release redirect answers with when there is no tag to
# land on.
nish_valid_version() {
  case "$1" in
    "" | [!0-9]* | *..* | *[!0-9A-Za-z.+-]*) return 1 ;;
  esac
  return 0
}

# The SHA-256 of a file, in lower-case hex, or failure when this machine has
# no tool to compute one. `sha256sum` is coreutils, `shasum` ships with macOS,
# and `openssl` covers what has neither.
nish_sha256() {
  if command -v sha256sum >/dev/null 2>&1; then
    set -- sha256sum "$1"
  elif command -v shasum >/dev/null 2>&1; then
    set -- shasum -a 256 "$1"
  elif command -v openssl >/dev/null 2>&1; then
    set -- openssl dgst -sha256 -r "$1"
  else
    return 1
  fi
  "$@" | awk '{ print tolower($1) }'
}

# The digest of every release tarball published before release.yml attached
# SHA256SUMS, keyed by `<version>-<asset>`, or nothing for one not listed.
#
# Each was read from the asset GitHub serves and checked against the file
# itself on 2026-10-02. They live here rather than being fetched because a
# digest fetched from the release it describes only proves the two agree with
# each other: whoever can replace an asset can replace the sums beside it. A
# release is not immutable on GitHub, and this list is -- an edit to it is a
# reviewed change to this repository. A pinned digest wins over SHA256SUMS
# when both exist.
nish_pinned_sha256() {
  case "$1-$2" in
    0.1.1-x86_64-linux) echo 0ab19cb8878d740208cd76ed44490ccdf568ce8167b7d183d402208d973b3dc7 ;;
    0.2.0-x86_64-linux) echo 85b65dda36989712add80d0742d7958194685be62ff8e0f7c7e429b869c9909b ;;
    0.3.0-x86_64-linux) echo 521d52e100ed18c07e886f09b28ab4123e01fa13c765efdc9a6b54746a19128a ;;
    0.4.0-aarch64-darwin) echo 28fd4aa18c2e8f4cf2f04215097ca60293a173cd26fe13cf12947687c2ef32c5 ;;
    0.4.0-aarch64-linux) echo 2583ef4ca627caa7ce85404d50b92f94bd5983b4aed3311ffb31604a0e13b18d ;;
    0.4.0-x86_64-darwin) echo e65141346a28e23a1709674085425a7376f7032ba275eda64d188ff5ba7a3c03 ;;
    0.4.0-x86_64-linux) echo 5754803068301334be546dae6ec65709d583ef5c1df34e88d1f07a2e3d2971ad ;;
    0.5.0-aarch64-darwin) echo ade1cc82d21e452667ff3eb4f64f17154c2c4180ed75de24a769b2216b2a7376 ;;
    0.5.0-aarch64-linux) echo 62a33b4758d2413b9792d99f471698cd174f98206ca9f6aa9a2b9fa652fdae53 ;;
    0.5.0-x86_64-darwin) echo e34d249ea92742ab8abe8baa27d21e6ef792f0f8fe0ca5d752783d9120927fc9 ;;
    0.5.0-x86_64-linux) echo 01d499097a74c1d513674f13a9085e243b5bfda9243ea12c2a59a9276e45ccc8 ;;
    0.6.0-aarch64-darwin) echo a181a50f3ff13ff89445680aacf06f09d25d63718015ecdb7391daa1b0d7d991 ;;
    0.6.0-aarch64-linux) echo 1b558a8479c8b13b72425e550226c8d5da00b0f385acb7447d7388199696c8a8 ;;
    0.6.0-x86_64-darwin) echo 2979c576982790d24ef7b5454b194dbbe5966e8d9433380819a911669c2b8aa6 ;;
    0.6.0-x86_64-linux) echo e5106a136e5d8d4c26f055fdab597f6e32a7564d598f21bb9c3bc026f41ab06e ;;
    0.8.0-aarch64-darwin) echo dd7dd86db14cf685369bfe62185d186c24121515a413e4dbc466905e73bc6a6e ;;
    0.8.0-aarch64-linux) echo df70d344429607fc9c18a6e8e804f994bad36b1b8a9c62e9f8ffa9f7108f4c5a ;;
    0.8.0-x86_64-darwin) echo 584b2e13f6c01a5e3f4bf4e65f703a01e1ac14c87674c26a90e59e164b39ff5b ;;
    0.8.0-x86_64-linux) echo 7e51df4574180cc54ff2bb6782abd69e6f5e21d94971670b11d3b31b417fb0db ;;
    0.9.0-aarch64-darwin) echo a95176ce59d0f8c2afd7d0bfe9bd3b5dd115a6b3caf9fd8cd5719eaa07fa9c9b ;;
    0.9.0-aarch64-linux) echo ee333ed22ed6b5d7f76455c3a2b71be38ff1f79e45fff52e1a5b15b8a2ebe2ba ;;
    0.9.0-x86_64-darwin) echo 3faa89a51a2e13c61aeb902541cfa6108e66b839e18cbd612e5304d77111d3c5 ;;
    0.9.0-x86_64-linux) echo 394d76c0eb280575a27a1f8b3310e32939d4fa51a5fdbb58abe73709f2dd4f72 ;;
    0.10.0-aarch64-darwin) echo e21eb2e0c9b9d8d0d892c0a7cfc41d5e0d84f531ab0ef1f4595d1279cabc5db8 ;;
    0.10.0-aarch64-linux) echo f246454c92dea3f5ea63d476b84cc44bc4bf4ffe6dfc92e9fc5858217e906897 ;;
    0.10.0-x86_64-darwin) echo a3eb219689f9ceb1237080dc65ab537b3e09b801250cc024c0c5d3ed4fe8ed3c ;;
    0.10.0-x86_64-linux) echo ece843f89d1b3482b98f793016802a8c4f269bc6627a147587d287b2c96a4622 ;;
    0.11.0-aarch64-darwin) echo 9e185aa991c03ce08fcdc1b8de5fd4ad1ce9970804e8ce48b5d109ad2f322b73 ;;
    0.11.0-aarch64-linux) echo 18cbac5148032188b430a33ffe443211185b318a3ddbdef0746ba4db7ed78152 ;;
    0.11.0-x86_64-darwin) echo 6310e21f708cd7d4f5b80236bfe763c1951e7c11430b0798281da086ade3cf0d ;;
    0.11.0-x86_64-linux) echo f5de9858e4ccb771f063be45ca5ebf1d41825177cbb04ef82e7dd410a09736f7 ;;
    0.12.0-aarch64-darwin) echo ae528fecc9eb1fcea9be65993acf98306c3ab1d6a776b1f1c5abd9ed3993cf0c ;;
    0.12.0-aarch64-linux) echo a2a51376ecf2b7ce21a3b109fd5cc95a00d744f707640d2bb82807540614b05c ;;
    0.12.0-x86_64-darwin) echo 904a45b4499c7cb52b7779d481df8685b806da4f0b46bcf84ac65116c257b15f ;;
    0.12.0-x86_64-linux) echo 24c1f0ae0b165d94c4516d40b963c12c6397400f189502395c2218c41162649a ;;
    0.13.0-aarch64-darwin) echo ef4975c0422f46f6869f1b826dd474af71517e93b98b635819d5a333498c6630 ;;
    0.13.0-aarch64-linux) echo 040fb7818d2c2d018e428e264dc6fb43ab371d44516bd306715f4136a5afee9a ;;
    0.13.0-x86_64-darwin) echo 264c9219412244ee001818b2d29b345b558b82b4794ff6994bdce89de82a33c7 ;;
    0.13.0-x86_64-linux) echo a0d26a168dd2080a70bfcb2ce4fe85e2dd398074a84249ecb94fe735be021b2e ;;
    0.14.0-aarch64-darwin) echo 861adbdbc3df6df4b134852ff16d3d97943d6241839533f74925252297b62132 ;;
    0.14.0-aarch64-linux) echo 5051142dfcf0eb02eb5889ca9b4d7676e217dde02d05bfa1ee3cf7674907de4c ;;
    0.14.0-x86_64-darwin) echo 7c1f14c528de80c831bcd5829954e23ca360478da8dcf277e22919c5f5326228 ;;
    0.14.0-x86_64-linux) echo 2258aeeb895377fc9b40a7aea3c34e045ce03151cb0865825cc1ed3f3da8b93f ;;
    0.15.0-aarch64-darwin) echo b217299039380ff2747d46abc6b2672fa9976b62cb23d05b20f39af0ed390369 ;;
    0.15.0-aarch64-linux) echo 4b5749832e7c96878c8dd8f8a807ecea47e425e943b7604946819ee47c9fb819 ;;
    0.15.0-x86_64-darwin) echo f720cf231cf299c9c160fe097a33647bd49b8e1d1c96f1338f9876d494df983a ;;
    0.15.0-x86_64-linux) echo eb1b7bdf391c20a5c6d5e088ce074b81fac4c7a32854ca3916a8d179cb5be86c ;;
  esac
}

# The release SHA256SUMS line for one file name: the digest, or nothing. Both
# `sha256sum` spellings of the name are accepted -- `name` and the binary-mode
# `*name` -- and a digest that is not 64 hex digits is no digest at all.
nish_sums_lookup() {
  awk -v n="$2" '$2 == n || $2 == ("*" n) { print tolower($1); exit }' "$1" |
    grep -E '^[0-9a-f]{64}$' || true
}

# Whether a directory holds an install this script may replace or remove: one
# with a `bin/nish` in it. Anything else that already exists and is not empty
# is somebody's directory, and the swap below would move it aside and the exit
# trap would delete it -- so `--dir ~/projects` would have emptied a project
# folder. It is refused instead.
nish_is_install() {
  [ -e "$1/bin/nish" ] || [ -L "$1/bin/nish" ]
}

# Move the binary to libexec/ and leave a one-line `exec` of it at bin/nish.
# This is the whole reason this script does anything beyond unpacking.
#
# The compiler resolves scripts/build.sh and runtime/ from argv[0]'s directory
# (docs/wp19-stage0-retirement.md §5a item 4). Invoked as `$PATH` found it --
# a bare `nish` -- argv[0] is `nish` with no directory in it, so it looks in
# `./..` and every `--link` fails against whatever the working directory
# happens to be:
#
#     --link: cannot find scripts/build.sh (looked in ./.. and .)
#
# `--version` and plain `-o` keep working, which is what makes it a trap rather
# than an outage, and it is why unpacking the tarball onto `$PATH` is not an
# install. The exec hands the binary an absolute path as argv[0], so it
# resolves from `libexec/..` -- the install directory -- whatever the caller
# typed and wherever they are. It goes in `libexec` because the wrapper has to
# take the name `nish`, and the two cannot both be that file.
# Whether $1 is a wrapper nish_write_wrapper wrote: a `#!/bin/sh` script whose
# second line is the marker. Only those two lines, never "the marker anywhere":
# the compiler itself names the marker (`nish upgrade` reads a wrapper's text
# for it), and 0.40.1's aarch64 builds carry the string literally, so a
# whole-file grep took the real compiler for its wrapper, skipped the move and
# wrote the wrapper over it -- an install with nothing left to run.
nish_is_wrapper() {
  LC_ALL=C sed -n '1p;1q' "$1" 2>/dev/null | LC_ALL=C grep -qx '#!/bin/sh' &&
    LC_ALL=C sed -n '2p;2q' "$1" 2>/dev/null | LC_ALL=C grep -q '^# Written by install\.sh\.'
}

nish_write_wrapper() {
  _dir="$1"
  mkdir -p "$_dir/libexec" "$_dir/bin"
  # Unconditionally, because the caller has just unpacked a fresh `bin/nish`
  # over whatever was there: a guard that skipped the move when `libexec/nish`
  # already existed would make an upgrade into an existing install keep the OLD
  # binary and point a new wrapper at it, silently. The marker is what stops a
  # second call with no unpack in between moving the wrapper on top of the
  # compiler.
  if [ -e "$_dir/bin/nish" ] && ! nish_is_wrapper "$_dir/bin/nish"; then
    mv -f "$_dir/bin/nish" "$_dir/libexec/nish"
  fi
  {
    printf '#!/bin/sh\n'
    printf '# Written by install.sh. Execs the compiler by absolute path, so that it\n'
    # shellcheck disable=SC2016 # the wrapper's comment names $PWD, unexpanded
    printf '# resolves its runtime from this install rather than from $PWD -- which\n'
    printf '# every release up to 0.5.0 needs, because it resolves no symlink.\n'
    printf 'exec %s "$@"\n' "$(nish_shell_quote "$_dir/libexec/nish")"
  } > "$_dir/bin/nish"
  chmod +x "$_dir/bin/nish"
}

# An absolute spelling of a path, without requiring it to exist yet.
#
# The wrapper `nish_write_wrapper` writes bakes this in, and a wrapper holding
# a relative path resolves against whoever's working directory happens to be
# current -- so `--dir build/nish` produces a compiler that runs from the
# directory it was installed from and nowhere else, which is a worse version of
# the argv[0] defect the wrapper exists to work around. `$PWD` rather than
# `cd`, so a path whose parent does not exist yet still comes back absolute.
nish_abspath() {
  case "$1" in
    /*) printf '%s\n' "$1" ;;
    *) printf '%s\n' "$PWD/${1#./}" ;;
  esac
}

# The version a compiler reports, or nothing. `--version` answers `nish <v>`,
# and the word is dropped here so the caller compares versions. Anything
# unreadable, unrunnable or not there at all is "nothing", because every one of
# those means the same thing to this script.
nish_version_of() {
  [ -x "$1" ] || return 0
  "$1" --version 2>/dev/null | sed -n 's/^nish //p' || true
}

# The version installed in a directory, through its wrapper -- so this answers
# for the install as a whole rather than for a binary, and comes back empty if
# the wrapper is there but points somewhere that is not.
nish_installed_version() {
  nish_version_of "$1/bin/nish"
}

# Whether dotted version $1 is newer than $2, comparing the first three
# numbers and nothing after them, so a pre-release counts as its release.
nish_newer_than() {
  awk -v a="$1" -v b="$2" 'BEGIN {
    split(a, x, /[^0-9]+/)
    split(b, y, /[^0-9]+/)
    for (i = 1; i <= 3; i++) {
      if (x[i] + 0 != y[i] + 0) { exit !(x[i] + 0 > y[i] + 0) }
    }
    exit 1
  }'
}

# Why this machine cannot check a build provenance attestation, or nothing when
# it can. It takes the GitHub CLI, signed in (`gh auth login`, or GH_TOKEN), at
# a version whose `gh attestation verify` knows every flag the check below
# passes -- an older one would either fail on a flag it has never heard of or,
# worse, accept the attestation without pinning what signed it.
#
# `gh auth token` answers from the environment and gh's config alone, so no
# token at all is "signed out" at once. `gh auth status` then asks GitHub's API
# whether the token works, and a dropped request there failed CI's seed fetches
# under NISH_REQUIRE_ATTESTATION=1 as "not signed in" with a good GH_TOKEN; so
# it gets three tries, 1 and 2 seconds apart, and gh's own words if all fail.
# A failure still ends in this function naming a reason, which is a refusal
# when the check is required.
nish_gh_cannot_verify() {
  command -v gh >/dev/null 2>&1 || { echo "gh is not installed"; return 0; }
  gh auth token >/dev/null 2>&1 || { echo "gh is not signed in (gh auth login)"; return 0; }
  nish_gh_try=1
  while ! nish_gh_auth="$(gh auth status 2>&1)"; do
    if [ "$nish_gh_try" -ge 3 ]; then
      printf 'gh has a token but gh auth status failed 3 times; it said: %s\n' \
        "$(printf '%s' "$nish_gh_auth" | tr '\n' ' ' | sed 's/  */ /g; s/ $//')"
      return 0
    fi
    sleep "$nish_gh_try"
    nish_gh_try=$((nish_gh_try + 1))
  done
  nish_gh_help="$(gh attestation verify --help 2>&1)" || nish_gh_help=""
  for nish_gh_flag in --repo --signer-workflow --source-ref --deny-self-hosted-runners; do
    case "$nish_gh_help" in
      *"$nish_gh_flag"*) ;;
      *) echo "this gh is too old to check one (its attestation verify has no $nish_gh_flag)"; return 0 ;;
    esac
  done
}

# Downloads URL ($1) to OUT ($2), passing any further arguments to curl. A 404
# is an answer -- the release does not carry the file -- so it returns 44 at
# once; anything else that fails (a 5xx, an off-the-books 618 from the release
# CDN, a dropped connection) is the network's, not the release's, and gets
# three tries, 1 and 2 seconds apart, before it returns 1. With no retry, one
# such response read as "publishes no SHA256SUMS" and turned a CI shard red.
# curl's own --retry-all-errors would retry the 404 too, and older curls lack it.
nish_fetch() {
  nish_fetch_url="$1"
  nish_fetch_out="$2"
  shift 2
  nish_fetch_try=1
  while :; do
    nish_fetch_code="$(curl -fL -w '%{http_code}' "$@" "$nish_fetch_url" -o "$nish_fetch_out")" && return 0
    [ "$nish_fetch_code" = 404 ] && return 44
    [ "$nish_fetch_try" -ge 3 ] && return 1
    sleep "$nish_fetch_try"
    nish_fetch_try=$((nish_fetch_try + 1))
  done
}

# ---- PATH --------------------------------------------------------------------
#
# Printing an `export PATH=` line for the user to paste left nearly everyone
# who ran the one-liner at `command not found: nish`. So the line goes into
# the startup file of the shell `$SHELL` names, between two marker lines that
# make a second install a no-op and let --uninstall take it out again.
# --no-modify-path or NISH_NO_MODIFY_PATH=1 leaves every file alone; CI and
# scripts/fetch-seed.sh pass it, since a seed in build/ is no one's command.
#
# None of this reaches the shell the user typed `curl | sh` into: the script
# runs in a child of it, and a child cannot change its parent's environment.
# That is why the closing message names the file to source.

NISH_PATH_BEGIN="# >>> nish >>>"
NISH_PATH_END="# <<< nish <<<"

# The file a new terminal running shell $1 (a path or a name) reads, for a
# system $2 (`uname -s`) and a home directory $3.
#
# bash differs by system because terminals do: Linux ones start interactive
# non-login shells, which read ~/.bashrc, and macOS's Terminal starts login
# shells, which read the first of ~/.bash_profile, ~/.bash_login and
# ~/.profile that exists and nothing else. Creating ~/.bash_profile beside an
# existing ~/.profile would make bash stop reading ~/.profile, so on macOS the
# one bash already reads is the one written. fish gets a file of its own in
# conf.d/, which it reads by itself. Every other shell gets ~/.profile, which
# a POSIX login shell reads.
nish_profile_for() {
  case "${1##*/}" in
    zsh) printf '%s/.zshrc\n' "${ZDOTDIR:-$3}" ;;
    bash)
      if [ "$2" = Darwin ]; then
        for _f in .bash_profile .bash_login .profile; do
          [ -e "$3/$_f" ] && { printf '%s/%s\n' "$3" "$_f"; return 0; }
        done
        printf '%s/.bash_profile\n' "$3"
      else
        printf '%s/.bashrc\n' "$3"
      fi
      ;;
    fish) printf '%s/fish/conf.d/nish.fish\n' "${XDG_CONFIG_HOME:-$3/.config}" ;;
    *) printf '%s/.profile\n' "$3" ;;
  esac
}

# Why a directory cannot go into a startup file, or nothing when it can. The
# line holds it in single quotes, which every one of these shells reads as
# literal text except for a quote itself and, in fish, a backslash; a newline
# would split the marked block and a colon would split PATH.
nish_path_unsafe() {
  case "$1" in
    *"'"* | *"\\"* | *:*) echo "its path holds a quote, a backslash or a colon" ;;
    *"
"*) echo "its path holds a newline" ;;
  esac
}

# The marked block that puts directory $2 on PATH, for the shell $1 names.
nish_path_block() {
  _q="$(nish_shell_quote "$2")"
  printf '%s\n' "$NISH_PATH_BEGIN"
  printf '%s\n' "# Added by nish's install.sh; \`sh install.sh --uninstall\` removes it."
  case "${1##*/}" in
    fish)
      printf 'if not contains -- %s $PATH\n' "$_q"
      printf '    set -gx PATH %s $PATH\n' "$_q"
      printf 'end\n'
      ;;
    *) printf 'export PATH=%s:"$PATH"\n' "$_q" ;;
  esac
  printf '%s\n' "$NISH_PATH_END"
}

# Whether file $1 holds a marked block for directory $2.
nish_path_has_block() {
  [ -f "$1" ] || return 1
  NISH_NEEDLE="$(nish_shell_quote "$2")" awk -v b="$NISH_PATH_BEGIN" -v e="$NISH_PATH_END" '
    $0 == b { inb = 1; next }
    $0 == e { inb = 0; next }
    inb && index($0, ENVIRON["NISH_NEEDLE"]) { found = 1 }
    END { exit !found }' "$1"
}

# Append the block for directory $3 to file $2, for shell $1; the caller has
# checked it is not there already. Appending, rather than writing the file
# anew, keeps a startup file that is a symlink into a dotfiles checkout a
# symlink.
nish_path_add() {
  mkdir -p "$(dirname "$2")" || return 1
  # A last line with no newline would run into the marker.
  if [ -s "$2" ] && [ -n "$(tail -c 1 "$2")" ]; then
    printf '\n' >>"$2" || return 1
  fi
  nish_path_block "$1" "$3" >>"$2"
}

# Take the block for directory $2 out of file $1, leaving every other line,
# and blocks for other directories, as they were. Written back through `cat`
# rather than moved, for the symlink's sake; a fish file that held nothing
# but the block goes.
nish_path_remove() {
  nish_path_has_block "$1" "$2" || return 1
  _out="$(mktemp)" || return 1
  NISH_NEEDLE="$(nish_shell_quote "$2")" awk -v b="$NISH_PATH_BEGIN" -v e="$NISH_PATH_END" '
    $0 == b { inb = 1; buf = $0 "\n"; mine = 0; next }
    inb {
      buf = buf $0 "\n"
      if (index($0, ENVIRON["NISH_NEEDLE"])) mine = 1
      if ($0 == e) { inb = 0; if (!mine) printf "%s", buf; buf = "" }
      next
    }
    { print }
    END { if (inb) printf "%s", buf }' "$1" >"$_out" && cat "$_out" >"$1"
  _st=$?
  rm -f "$_out"
  [ "$_st" -eq 0 ] || return 1
  case "$1" in
    */fish/conf.d/nish.fish) [ -s "$1" ] || rm -f "$1" ;;
  esac
  return 0
}

# Every startup file an install of this script's may have written, for
# --uninstall: the user may have changed shells since.
nish_path_candidates() {
  printf '%s/.zshrc\n' "${ZDOTDIR:-$1}"
  [ -z "${ZDOTDIR:-}" ] || [ "$ZDOTDIR" = "$1" ] || printf '%s/.zshrc\n' "$1"
  for _f in .bashrc .bash_profile .bash_login .profile; do
    printf '%s/%s\n' "$1" "$_f"
  done
  printf '%s/fish/conf.d/nish.fish\n' "${XDG_CONFIG_HOME:-$1/.config}"
}

# The command that reads file $2 into a running shell $1. `source` is not
# POSIX, and ~/.profile may be read by a shell without it.
nish_source_cmd() {
  case "${1##*/}" in
    zsh | bash | fish) printf 'source %s\n' "$(nish_shell_quote "$2")" ;;
    *) printf '. %s\n' "$(nish_shell_quote "$2")" ;;
  esac
}

# Put directory $1 on PATH for new terminals, or say how to, and say which.
# Sets nish_path_manual when the user is left to do it themselves.
nish_setup_path() {
  _bin="$1"
  nish_path_manual=""
  case ":$PATH:" in
    *":$_bin:"*)
      say "That directory is already on your PATH."
      return 0
      ;;
  esac
  _why=""
  if [ -n "$no_modify_path" ]; then
    _why="skip"
  elif [ -z "${HOME:-}" ]; then
    _why="HOME is not set"
  else
    _why="$(nish_path_unsafe "$_bin")"
  fi
  if [ -z "$_why" ]; then
    _shell="${SHELL:-sh}"
    _file="$(nish_profile_for "$_shell" "$(uname -s)" "$HOME")"
    if nish_path_has_block "$_file" "$_bin"; then
      say "Your PATH gets it from $_file already."
      say "That takes effect in a new terminal; to use nish in this one, run:"
      say ""
      say "    $(nish_source_cmd "$_shell" "$_file")"
      return 0
    elif nish_path_add "$_shell" "$_file" "$_bin"; then
      say "Added it to your PATH in $_file."
      say "That takes effect in a new terminal; to use nish in this one, run:"
      say ""
      say "    $(nish_source_cmd "$_shell" "$_file")"
      return 0
    fi
    _why="$_file could not be written"
  fi
  nish_path_manual=1
  [ "$_why" = skip ] || say "Your shell profile was not changed: $_why."
  say "Put it on your PATH by adding this to your shell profile:"
  say ""
  say "    export PATH=\"$_bin:\$PATH\""
}

# Sourced for the functions alone, by the tests that check them against
# seed-targets.json and against the defect above. Everything below is the
# install.
[ "${NISH_INSTALL_SOURCE_ONLY:-}" = "1" ] && return 0 2>/dev/null

version=""
install_dir="${NISH_INSTALL:-$HOME/.nish}"
force=""
uninstall=""
no_modify_path=""
[ "${NISH_NO_MODIFY_PATH:-}" = "1" ] && no_modify_path=1
expect_tarball=""

while [ $# -gt 0 ]; do
  case "$1" in
    -h | --help) usage; exit 0 ;;
    --dir) [ $# -ge 2 ] || die "--dir needs a path"; install_dir="$2"; shift 2 ;;
    --force) force=1; shift ;;
    --expect-tarball)
      # An empty name is refused here rather than read as "no expectation":
      # the guard below would skip on it, and a caller that passed the flag
      # asked for the check.
      { [ $# -ge 2 ] && [ -n "$2" ]; } || die "--expect-tarball needs a file name"
      expect_tarball="$2"; shift 2 ;;
    --uninstall) uninstall=1; shift ;;
    --no-modify-path) no_modify_path=1; shift ;;
    -*) die "unknown option $1 (try --help)" ;;
    *) [ -z "$version" ] || die "two versions given: $version and $1"; version="$1"; shift ;;
  esac
done

install_dir="$(nish_abspath "$install_dir")"

if [ -n "$uninstall" ]; then
  [ -d "$install_dir" ] || die "nothing installed in $install_dir"
  nish_is_install "$install_dir" ||
    die "$install_dir has no bin/nish, so it is not an install of this script's; not removing it"
  rm -rf "$install_dir"
  say "removed $install_dir"
  # Every file, not only the current shell's: the block names this directory,
  # so one written for another install is left where it is.
  if [ -n "${HOME:-}" ]; then
    nish_path_candidates "$HOME" | while IFS= read -r nish_rc; do
      if nish_path_remove "$nish_rc" "$install_dir/bin"; then
        say "removed the PATH line from $nish_rc"
      fi
    done
  fi
  say "If you added it to your PATH yourself, take that line out of your shell profile."
  exit 0
fi

asset="$(nish_asset "$(uname -s)" "$(uname -m)" || true)"
if [ -z "$asset" ]; then
  die "no prebuilt compiler for $(uname -s) on $(uname -m).
  This project publishes one for x86_64/aarch64 on linux and darwin, and that
  is the whole list -- the npm package refuses on anything else rather than
  falling back, because there is no second compiler in it to fall back to.
  docs/INSTALL.md has what is left for this platform: bootstrapping from a
  released nish that runs here, in a checkout of the repository."
fi

# The tarball the caller says this machine should get, when it says one. CI's
# seed rows name theirs from .github/seed-targets.json and run on whatever a
# runner label provides today, and a label can move to other hardware -- two
# macOS ones have. Without this a drifted row installs the asset `uname`
# resolves instead, bootstraps with it, and reports success under the row's
# name. Everything but the version is known before any request -- the asset
# half comes from `uname` -- so the name is taken apart here, before the
# latest-release lookup and the already-installed short cut: it has to be
# exactly `nish-`, a release version, `-$asset.tar.gz`, or it is refused with
# nothing requested and what is installed left alone.
#
# The version between them has to be dotted integers -- `^[0-9]+(\.[0-9]+)*$`,
# no empty component, nothing else. That is the scheme .github/seed-due.sh
# holds every release to and the only one seed-matrix.sh can emit, so it is an
# allow-list of what a row can name rather than a deny-list of what it should
# not. nish_valid_version is wider -- it allows letters and `-` -- and read
# `nish-9.9.9-AARCH64-DARWIN-x86_64-linux.tar.gz` as version
# `9.9.9-AARCH64-DARWIN`; a list of platform words to refuse missed every
# spelling it did not list. Letters and `-` cannot appear here at all now.
nish_expect_refuse() {
  die "this machine ($(uname -s)-$(uname -m)) resolves $1, but the caller expects $expect_tarball.
  The runner and the row it was meant to check disagree about the platform: fix
  the row's runner or its host in .github/seed-targets.json. Nothing was installed."
}
nish_expect_version() {
  _want="${1#nish-}"
  [ "$_want" != "$1" ] || return 1
  _rest="${_want%-"$2".tar.gz}"
  [ "$_rest" != "$_want" ] || return 1
  case "$_rest" in
    "" | .* | *. | *..* | *[!0-9.]*) return 1 ;;
  esac
  return 0
}
if [ -n "$expect_tarball" ]; then
  nish_expect_version "$expect_tarball" "$asset" || nish_expect_refuse "nish-<version>-$asset.tar.gz"
fi

if [ -e "$install_dir" ] && ! nish_is_install "$install_dir" &&
  { [ ! -d "$install_dir" ] || [ -n "$(ls -A "$install_dir")" ]; }; then
  die "$install_dir already exists, is not empty and is not a nish install.
  Installing would replace it and delete what is in it. Pick an empty or new
  directory with --dir, or remove this one yourself."
fi

command -v curl >/dev/null 2>&1 || die "curl is required"
command -v tar >/dev/null 2>&1 || die "tar is required"

[ -n "$version" ] || version="${NISH_VERSION:-}"
if [ -z "$version" ]; then
  # The redirect rather than the API: /releases/latest redirects to the tag, so
  # this needs no token and is not rate limited the way api.github.com is for
  # an unauthenticated caller behind a shared address.
  version="$(curl -fsSLI -o /dev/null -w '%{url_effective}' \
    "https://github.com/$REPO/releases/latest" | sed 's#.*/tag/##')"
  [ -n "$version" ] || die "could not work out the latest version; pass one, e.g. sh install.sh v0.4.0"
fi
case "$version" in v*) ;; *) version="v$version" ;; esac
plain="${version#v}"
nish_valid_version "$plain" || die "$version is not a release version (one looks like 0.15.0 or v0.15.0)"

name="nish-$plain-$asset"

# The whole name is compared once the version is known. With a version given
# that is before any request; with none, it is after the one request that
# finds the latest release and before anything is downloaded -- everything but
# the version was already compared, before that request, above.
if [ -n "$expect_tarball" ] && [ "$expect_tarball" != "$name.tar.gz" ]; then
  nish_expect_refuse "$name.tar.gz"
fi

have="$(nish_installed_version "$install_dir")"
if [ "$have" = "$plain" ] && [ -z "$force" ]; then
  say "nish $plain is already installed in $install_dir"
  say "Nothing to do. --force reinstalls it."
  # A user who installed before this script set PATH up, and runs it again
  # to get that, lands here.
  say ""
  nish_setup_path "$install_dir/bin"
  exit 0
fi

url="https://github.com/$REPO/releases/download/$version/$name.tar.gz"

if [ "$have" = "$plain" ]; then
  say "reinstalling nish $plain ($asset) in $install_dir"
elif [ -n "$have" ]; then
  say "upgrading nish $have to $plain ($asset) in $install_dir"
else
  say "installing nish $plain ($asset) into $install_dir"
fi

# Staged beside the destination rather than in $TMPDIR, so the swap at the end
# is a rename within one filesystem rather than a copy across two.
parent="$(dirname "$install_dir")"
mkdir -p "$parent"
tmp="$(mktemp -d "$parent/.nish-install.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT INT TERM
stage="$tmp/stage"
mkdir -p "$stage"

# The digest the tarball has to match, settled before the tarball is fetched:
# pinned here, or the line for it in the release's SHA256SUMS. A release with
# neither is refused now, without downloading anything it would refuse.
expected="$(nish_pinned_sha256 "$plain" "$asset")"
if [ -z "$expected" ]; then
  sums_url="https://github.com/$REPO/releases/download/$version/SHA256SUMS"
  nish_fetch_status=0
  nish_fetch "$sums_url" "$tmp/SHA256SUMS" -sS || nish_fetch_status=$?
  [ "$nish_fetch_status" -ne 44 ] ||
    die "$version publishes no SHA256SUMS ($sums_url), and this script pins no digest for it,
  so there is nothing to check $name.tar.gz against. It is not installed: an
  unverified download is never run."
  [ "$nish_fetch_status" -eq 0 ] ||
    die "could not download $sums_url after 3 tries; nothing is installed. Try again later."
  expected="$(nish_sums_lookup "$tmp/SHA256SUMS" "$name.tar.gz")"
  [ -n "$expected" ] || die "$version's SHA256SUMS has no entry for $name.tar.gz; not installing it"
fi

nish_fetch "$url" "$tmp/nish.tar.gz" -S --progress-bar ||
  die "could not download $url
  Check https://github.com/$REPO/releases for what $version actually carries:
  not every release attaches every platform, and one already published cannot
  grow an asset."

# Checked before tar or the binary sees a byte of it. `tar` has had path
# traversal bugs of its own, and the version check below runs the download, so
# both come after this and neither is the check.
actual="$(nish_sha256 "$tmp/nish.tar.gz")" ||
  die "no sha256sum, shasum or openssl on PATH, so the download cannot be verified; not installing it"
[ "$actual" = "$expected" ] || die "$name.tar.gz does not match its published SHA-256, so it is not installed.
  expected $expected
  got      $actual"

# The SHA-256 above proves the tarball is the one SHA256SUMS names, but both
# came from the same release, so whoever could replace one could replace the
# other. A build provenance attestation is the part they cannot forge: it is
# signed by a short-lived certificate GitHub issues to release.yml's own run,
# naming the tag it ran on, and it is recorded in a public transparency log.
# Every release after 0.21.0 carries one (docs/security/supply-chain.md, SC-16).
#
# Checking it needs the GitHub CLI, and this script does not require it: curl
# and tar are still all an install takes. So without a usable `gh` the check is
# skipped with a note saying so, and with one a failed check refuses the
# install, the same as a digest that does not match.
#
# NISH_REQUIRE_ATTESTATION=1 turns both skips into refusals: a release too old
# to carry an attestation, and a machine whose gh cannot check one. CI sets it,
# so a seed reaches a build only once GitHub's record of where it was built
# agrees (SC-32 in docs/security/supply-chain.md).
require_attestation="${NISH_REQUIRE_ATTESTATION:-}"
if ! nish_newer_than "$plain" 0.21.0 && [ "$require_attestation" = "1" ]; then
  die "$version predates build provenance attestations (0.21.0 and older carry
  none), and NISH_REQUIRE_ATTESTATION=1 refuses an install it cannot check."
fi
if nish_newer_than "$plain" 0.21.0; then
  gh_missing="$(nish_gh_cannot_verify)"
  if [ -n "$gh_missing" ] && [ "$require_attestation" = "1" ]; then
    die "the build provenance attestation of $name.tar.gz cannot be checked:
  $gh_missing. NISH_REQUIRE_ATTESTATION=1 refuses an install it cannot check."
  elif [ -n "$gh_missing" ]; then
    say "note: the build provenance attestation was not checked: $gh_missing."
    say "  The SHA-256 was. docs/INSTALL.md says how to check the attestation by hand."
  elif gh attestation verify "$tmp/nish.tar.gz" --repo "$REPO" \
    --signer-workflow "$REPO/.github/workflows/release.yml" \
    --source-ref "refs/tags/$version" --deny-self-hosted-runners \
    >"$tmp/attestation.log" 2>&1; then
    say "verified: $name.tar.gz was built by $REPO's release workflow at $version"
  else
    cat "$tmp/attestation.log" >&2
    die "$name.tar.gz has no build provenance attestation from $REPO's release
  workflow at $version that gh will accept, so it is not installed. Its SHA-256
  matched SHA256SUMS, which only shows the two agree with each other."
  fi
fi

# --strip-components=1 because the tarball holds one directory, `$name/`, whose
# layout is already the one the compiler needs: bin/nish beside runtime/ and
# scripts/, which it resolves one level up from its own path.
tar -xzf "$tmp/nish.tar.gz" -C "$stage" --strip-components=1
[ -x "$stage/bin/nish" ] || die "$name.tar.gz does not carry bin/nish"
# Three files rather than release.yml's seven, and deliberately the short list:
# these are what every release since 0.1.1 has carried, and the rest is what a
# given release happens to have. `runtime-os.c` arrived in 0.2.0 when the
# runtime was split into two translation units, so demanding it here would make
# this script refuse to install 0.1.1 -- which it did, until it was pointed at
# one. What the tarball ought to contain is `release.yml`'s question and it
# gates it at build time; this is only checking that what arrived is a compiler
# and not, say, an HTML error page that `tar` happened to accept.
for f in bin/nish runtime/runtime.c runtime/nish.h scripts/build.sh; do
  [ -e "$stage/$f" ] || die "$name.tar.gz is missing $f, so this is not a usable compiler"
done

nish_write_wrapper "$stage"

# Run the thing before letting it replace a working compiler, and check it says
# the version that was asked for. That catches a truncated download, a tarball
# built for another architecture, and an asset whose name does not match what
# is inside it -- none of which `tar` complains about.
#
# The binary directly, not through the wrapper: the wrapper written above holds
# an absolute path, and at this point that path is the staging directory, which
# is about to stop existing. It is rewritten after the move.
got="$(nish_version_of "$stage/libexec/nish")"
[ -n "$got" ] || die "the compiler in $name.tar.gz did not run on this machine"
[ "$got" = "$plain" ] || die "$name.tar.gz contains nish $got, not $plain"

# Swap, rather than unpacking over the top. A failed or partial extract into a
# live install leaves no working compiler and nothing to go back to; this way
# the old one stays whole until the new one has run.
backup=""

# Put back whatever was there. Written as an `if` rather than
# `[ -n "$backup" ] && mv ...`: under `set -e` a bare AND-list whose left side
# is false is itself a failed command, so the short form would exit the script
# on the no-backup path -- silently, before the `die` beneath it could say
# what went wrong.
restore_backup() {
  if [ -n "$backup" ]; then
    rm -rf "$install_dir"
    mv "$backup" "$install_dir"
  fi
}

if [ -e "$install_dir" ]; then
  backup="$tmp/previous"
  mv "$install_dir" "$backup"
fi
if ! mv "$stage" "$install_dir"; then
  restore_backup
  die "could not move the new install into $install_dir; the previous one is untouched"
fi

# Now that the files are at their final path, rewrite the wrapper to point at
# it. Calling this a second time is safe and is what the marker in it is for:
# the binary is already in libexec/ and `bin/nish` is already a wrapper, so
# this rewrites the one line and moves nothing.
nish_write_wrapper "$install_dir"

# Through the wrapper this time, which is what a user will run. A version here
# proves the whole path: the command, the absolute exec, and the binary.
final="$(nish_installed_version "$install_dir")"
if [ "$final" != "$plain" ]; then
  # The staged binary ran a moment ago, so reaching here means the move or the
  # wrapper rewrite went wrong rather than the download. Put the old install
  # back anyway: the trap is about to delete the backup, and leaving a broken
  # compiler in place with nothing to fall back to is the one outcome all of
  # this staging exists to avoid.
  restore_backup
  die "installed into $install_dir, but running $install_dir/bin/nish did not answer nish $plain"
fi
installed="nish $final"

say ""
say "$installed is in $install_dir/bin"
say ""
nish_setup_path "$install_dir/bin"
say ""
say "  nish --version          what you just installed"
say "  nish upgrade            upgrade to the latest release"
say "  sh install.sh --help    versions, --dir, --uninstall"
# Not a symlink into /usr/local/bin. A symlink leaves argv[0] pointing at the
# link, and the compiler does not resolve one before looking for its runtime
# next door -- the same defect the exec above works around, reached a different
# way. Copy the wrapper if you want it somewhere else; it holds an absolute
# path and works from anywhere.
if [ -n "$nish_path_manual" ]; then
  say ""
  say "To put it somewhere already on your PATH, copy the wrapper rather than"
  say "linking it -- it holds an absolute path, and a symlink would not resolve:"
  say ""
  say "    cp $install_dir/bin/nish ~/.local/bin/nish"
fi
