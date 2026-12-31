#!/bin/sh
# Fetch what `nish --link --target aarch64-linux-android` builds with: Google's
# Android NDK, and the build tools and platform an app package needs, at pinned
# versions, into build/android/.
#
#   scripts/fetch-android.sh --accept-licenses
#                                   fetch them, unless build/android/ has them
#   scripts/fetch-android.sh --accept-licenses --force
#                                   fetch them again, whatever is there
#
# All three are under the Android Software Development Kit License Agreement,
# which a person has to read and accept. --accept-licenses says that you have;
# without it this script prints where the text is and stops, with nothing
# downloaded.
#
# Each download is checked against its pinned sha256 before anything reads it,
# and a mismatch stops the script with nothing installed. The NDK is Google's
# build for Linux x86-64, the one host nish links an Android binary on.
#
# The result is
#
#   build/android/ndk                       the NDK, r30
#   build/android/build-tools/36.0.0        aapt2, zipalign, apksigner
#   build/android/platforms/android-36      android.jar
#
# nish reads the NDK from ANDROID_NDK_HOME, and from build/android/ndk when
# that is not set, so an NDK installed another way needs none of this.
set -eu

cd "$(dirname "$0")/.."

licence_url=https://developer.android.com/studio/terms

force=""
accepted=""
while [ $# -gt 0 ]; do
  case "$1" in
    -h | --help) sed -n '2,/^set -eu$/{/^set -eu$/d;s/^# \{0,1\}//;p}' "$0"; exit 0 ;;
    --accept-licenses) accepted=1; shift ;;
    --force) force=1; shift ;;
    *) printf 'fetch-android: unknown argument %s (try --help)\n' "$1" >&2; exit 2 ;;
  esac
done

base=https://dl.google.com/android/repository
ndk_version=r30
ndk_zip="android-ndk-$ndk_version-linux.zip"
ndk_sha256=753611f410d002cfcd3f3dc2ef49aad532089d3180b436c060a90bf0fcb64df2
tools_version=36.0.0
tools_zip=build-tools_r36_linux.zip
tools_sha256=5d9ac77fb6ff43d9da518a337b4fcf8f9097113df531d99ccefe80ef7ce8250b
platform_version=android-36
platform_zip=platform-36_r02.zip
platform_sha256=37607369a28c5b640b3a7998868d45898ebcb777565a0e85f9acf36f29631d2e

dest=build/android
stamp="$dest/.fetched"
want="$ndk_zip, $tools_zip, $platform_zip"
# An install is there when its stamp names these archives and the files the
# compiler and a package read are present; anything less is fetched again.
installed() {
  [ -f "$stamp" ] && [ "$(cat "$stamp")" = "$want" ] || return 1
  for f in ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/clang \
           "build-tools/$tools_version/aapt2" "platforms/$platform_version/android.jar"; do
    [ -f "$dest/$f" ] || return 1
  done
}
if [ -z "$force" ] && installed; then
  printf 'fetch-android: %s in %s (already there)\n' "$want" "$dest"
  exit 0
fi

if [ -z "$accepted" ]; then
  printf 'fetch-android: the Android NDK and SDK are under the Android Software Development Kit License Agreement.\n' >&2
  printf 'fetch-android: read it at %s, and run this again with --accept-licenses if you accept it.\n' "$licence_url" >&2
  exit 1
fi

host="$(uname -s)-$(uname -m)"
if [ "$host" != Linux-x86_64 ]; then
  printf 'fetch-android: an Android binary is linked on Linux x86-64, and this is %s\n' "$host" >&2
  exit 2
fi

for tool in curl unzip sha256sum; do
  command -v "$tool" >/dev/null 2>&1 || { printf 'fetch-android: %s is not on PATH\n' "$tool" >&2; exit 2; }
done

# fetch <file> <sha256>: download into $work, then refuse a file whose digest is not the pin.
fetch() {
  printf 'fetch-android: %s\n' "$base/$1"
  curl --proto '=https' --proto-redir '=https' --tlsv1.2 -fsSL --retry 3 -o "$work/$1" "$base/$1"
  got="$(sha256sum "$work/$1" | cut -d' ' -f1)"
  if [ "$got" != "$2" ]; then
    printf 'fetch-android: %s has sha256 %s, not the pinned %s\n' "$base/$1" "$got" "$2" >&2
    exit 1
  fi
}

# unpack <zip> <place>: the one directory an archive holds, as $stage/<place>.
# The archive goes once it is unpacked: the NDK's is 700 MB.
unpack() {
  mkdir "$work/unpacked"
  unzip -q "$work/$1" -d "$work/unpacked"
  rm "$work/$1"
  mkdir -p "$(dirname "$stage/$2")"
  mv "$work"/unpacked/* "$stage/$2"
  rmdir "$work/unpacked"
}

mkdir -p build
work="$(mktemp -d build/.fetch-android.XXXXXX)"
trap 'rm -rf "$work"' EXIT
# dash runs no EXIT trap when a signal ends it, so each signal exits by itself.
trap 'exit 129' HUP
trap 'exit 130' INT
trap 'exit 143' TERM
stage="$work/android"

fetch "$ndk_zip" "$ndk_sha256"
fetch "$tools_zip" "$tools_sha256"
fetch "$platform_zip" "$platform_sha256"
unpack "$ndk_zip" ndk
unpack "$tools_zip" "build-tools/$tools_version"
unpack "$platform_zip" "platforms/$platform_version"
printf '%s\n' "$want" > "$stage/.fetched"

if [ -e "$dest" ]; then mv "$dest" "$work/old"; fi
mv "$stage" "$dest"
printf 'fetch-android: %s in %s\n' "$want" "$dest"
