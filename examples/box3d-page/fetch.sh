#!/bin/sh
# Fetch Box3D at the commit pinned here, into examples/box3d-page/build/box3d.
#
#   examples/box3d-page/fetch.sh                   fetch it, unless it is there
#   examples/box3d-page/fetch.sh --archive <file>  unpack this archive, and fetch nothing
#   examples/box3d-page/fetch.sh --into <dir>      put it there instead
#
# The archive is checked against its sha256 before anything unpacks it. One that
# does not match stops the script and changes nothing. A directory that holds
# something else is never replaced. To move the pin, change the commit and the
# digest together.
set -eu

# Box3D, MIT licensed. The digest is of the archive GitHub makes of the commit.
commit=804557eb957ae77454c33f09b34a23bd4ffb0708
pin=a0ac585dff1993171d797515c83278a6a61ea1cdc2b7ad883af031f3b68df6e2
url="https://github.com/erincatto/box3d/archive/$commit.tar.gz"

fail() {
  printf 'box3d-page: %s\n' "$1" >&2
  exit 1
}

here="$(cd "$(dirname "$0")" && pwd)"
into="$here/build/box3d"
archive=""
while [ $# -gt 0 ]; do
  case "$1" in
    --archive | --into)
      [ $# -ge 2 ] || fail "$1 takes a path"
      if [ "$1" = --archive ]; then archive=$2; else into=$2; fi
      shift 2 ;;
    *) fail "usage: fetch.sh [--archive <file>] [--into <dir>]" ;;
  esac
done

# sha256 of a file: sha256sum on Linux, shasum on macOS.
sha256() {
  if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1
  else shasum -a 256 "$1" | cut -d' ' -f1
  fi
}

if [ -z "$archive" ] && [ -f "$into/.sha256" ] && [ "$(cat "$into/.sha256")" = "$pin" ]; then
  exit 0
fi

# What is there is about to be replaced, so it has to be empty, or to have a line
# of `.sha256` that is a digest and nothing else, as the copies made here do.
if [ -e "$into" ] && ! grep -Eqsx '[0-9a-f]{64}' "$into/.sha256"; then
  held="$(ls -A "$into")"
  [ -z "$held" ] || fail "$into holds something other than a fetched Box3D, so it was left alone"
fi

# Beside $into, so the last step is a rename and a run that is stopped halfway
# leaves no half of a library to build.
mkdir -p "$(dirname "$into")"
work="$(mktemp -d "$(dirname "$into")/.box3d.XXXXXX")"
trap 'rm -rf "$work"' EXIT

if [ -z "$archive" ]; then
  archive="$work/box3d.tar.gz"
  # A redirect must stay on https too, and a server that stops answering ends the
  # script instead of hanging it.
  curl --proto '=https' --proto-redir '=https' --tlsv1.2 --connect-timeout 30 --max-time 300 \
    -fsSL --retry 3 -o "$archive" "$url"
fi
got="$(sha256 "$archive")"
[ "$got" = "$pin" ] || fail "$archive has the sha256 $got, not the pinned $pin"

mkdir "$work/new"
tar -xzf "$archive" -C "$work/new" --strip-components=1
printf '%s\n' "$pin" > "$work/new/.sha256"
if [ -e "$into" ]; then mv "$into" "$work/old"; fi
mv "$work/new" "$into"
