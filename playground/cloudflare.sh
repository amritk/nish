#!/usr/bin/env bash
# Build playground/dist from this checkout on a machine with no LLVM and no
# root: the build command of the Cloudflare Worker `nish-playground`, which
# Workers Builds runs on a push to main (playground/README.md, "Deploying").
#
#   bash playground/cloudflare.sh
#
# playground.yml runs this same command on a pull request that touches a file
# it reads, so a change that breaks the deploy is red before it merges.
#
# The build image is Ubuntu 24.04 with gcc and Node, and its docs name no way
# to install a package. So apt works in directories of its own under build/,
# which needs no root: it resolves and checks the packages as an install does
# (the index's signature, then each .deb's hash), and dpkg-deb unpacks them
# into build/playground-tools instead of the system.
set -euo pipefail

cd "$(dirname "$0")/.."

tools="$PWD/build/playground-tools"
apt="$PWD/build/playground-apt"

# Each package the build opens a file of is named, and not left to be found as
# a dependency: apt skips one the machine has, and clang looks for its headers
# and libraries beside itself.
packages=(
  clang-18 libclang-common-18-dev libclang-cpp18 libclang-rt-18-dev-wasm32
  lld-18 llvm-18 llvm-18-linker-tools libllvm18 wasi-libc
)

rm -rf "$tools" "$apt"
mkdir -p "$tools/bin" "$apt/state/lists/partial" "$apt/cache/archives/partial"
apt_get() {
  apt-get -qq -o Dir::State="$apt/state" -o Dir::State::status=/var/lib/dpkg/status \
    -o Dir::Cache="$apt/cache" -o Debug::NoLocking=1 -o APT::Sandbox::User=root \
    -o Acquire::Retries=3 -o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30 "$@"
}
apt_get update
apt_get install --yes --no-install-recommends --reinstall --download-only "${packages[@]}"
# glibc stays the machine's: its programs would load an unpacked libc.so.6
# through LD_LIBRARY_PATH under their own, older loader.
for deb in "$apt"/cache/archives/*.deb; do
  case "${deb##*/}" in
    libc6* | libc-bin_* | libc-dev-bin_* | locales_*) ;;
    *) dpkg-deb --extract "$deb" "$tools" ;;
  esac
done

# The tools by their plain names, which `nish --link` and build.mjs run; and
# usr/bin for the versioned ones, because Debian's clang links wasm with
# `wasm-ld-18`.
for tool in clang clang++ llc llvm-as llvm-link llvm-nm opt ld.lld wasm-ld lld; do
  ln -s "../usr/lib/llvm-18/bin/$tool" "$tools/bin/$tool"
done
export PATH="$tools/bin:$tools/usr/bin:$PATH"
export LD_LIBRARY_PATH="$tools/usr/lib/x86_64-linux-gnu:$tools/usr/lib/llvm-18/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export WASI_SYSROOT="$tools/usr"
clang --version

# The site ships the compiler this checkout's src/ describes. The seed only
# builds it.
bash scripts/fetch-seed.sh
# Only the seed's attestation check reads a token; what runs next never sees it.
unset GH_TOKEN
. scripts/nish-compiler.sh
nish_allow_panics build/seed/bin/nish
build/seed/bin/nish ${allow_panics[@]+"${allow_panics[@]}"} src/compile.ts --link build/nish

npm ci --ignore-scripts --prefix playground
node playground/build.mjs
