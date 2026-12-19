#!/usr/bin/env bash
# Builds the playground's own LLVM: clang (the page runs only its `-cc1` code
# generator, through `clang -c main.ll`) and wasm-ld, as two wasm32-wasip1
# modules, with only the WebAssembly target. Then it measures them against
# YoWASP's prebuilt `@yowasp/clang`, the package v1 of the playground ships.
#
#   bash playground/llvm/build.sh [WORK_DIR]
#
# WORK_DIR defaults to build/playground-llvm. The results go in WORK_DIR/out:
# clang.wasm, wasm-ld.wasm, sizes.json and sizes.md. Needs git, curl, cmake,
# ninja, a host C++ compiler, gzip and npm (npm only downloads YoWASP's
# tarball, to measure it; nothing from it runs). A full build takes hours:
# .github/workflows/playground-llvm.yml runs it by hand on a CI runner.
#
# Adapted from YoWASP/clang's build.sh (https://github.com/YoWASP/clang, commit
# 944dd7c774954180e621cc8e12984023a7f8bcbe), Licensed under the Apache License,
# Version 2.0; the licence text is in playground/llvm/LICENSE-yowasp-clang.txt.
# What changed: one pinned release and patch, a pinned wasi-sdk with its
# checksum, -Oz without assertions, clang and lld built as two modules with no
# llvm-driver, other tools, runtimes or headers, and the size record.
set -euo pipefail

# One LLVM release. Upstream LLVM does not build for a WASI host; YoWASP's fork
# carries one patch on the release ("Conditionalize use of POSIX features
# missing on WASI/WebAssembly."), so the source is that patch commit, and the
# script refuses it unless its parent is the release's own commit.
LLVM_RELEASE=llvmorg-22.1.0
LLVM_RELEASE_COMMIT=4434dabb69916856b824f68a64b029c67175e532
WASI_PATCH_REPO=https://github.com/YoWASP/llvm-project
WASI_PATCH_COMMIT=97196c8eeb1d495fa43bb8af2fb26af5ef5b89fb

# The wasi-sdk that cross-compiles it. The release publishes no checksum file,
# so this one was taken from the downloaded archive.
WASI_SDK_VERSION=35
WASI_SDK_ARCHIVE=wasi-sdk-${WASI_SDK_VERSION}.0-x86_64-linux
WASI_SDK_SHA256=92848e3c1e3ba924d88489232ab916af7e7ff143ae9dd5f0e437ee0ba4e88d72

# The YoWASP package this build is measured against: the version S1 measured,
# and its tarball's sha1 from the npm registry.
YOWASP_CLANG_VERSION=22.0.0-git20695-13
YOWASP_CLANG_SHA1=2c9ae59d1dec89860b6d4bf221e8964f21354d24

WASI_TARGET=wasm32-wasip1

root=$(cd "$(dirname "$0")/../.." && pwd)
work=$(mkdir -p "${1:-$root/build/playground-llvm}" && cd "${1:-$root/build/playground-llvm}" && pwd)
out=$work/out
src=$work/llvm-project
sdk=$work/$WASI_SDK_ARCHIVE
mkdir -p "$out"

for tool in git curl cmake ninja gzip npm sha256sum sha1sum; do
  command -v "$tool" >/dev/null || { echo "build.sh: $tool is not on PATH" >&2; exit 1; }
done

started=$SECONDS

# --- Sources ---------------------------------------------------------------

if [ "$(git -C "$src" rev-parse HEAD 2>/dev/null || true)" != "$WASI_PATCH_COMMIT" ]; then
  rm -rf "$src"
  git init -q "$src"
  git -C "$src" fetch -q --depth 2 "$WASI_PATCH_REPO" "$WASI_PATCH_COMMIT"
  git -C "$src" -c advice.detachedHead=false checkout -q FETCH_HEAD
fi
parent=$(git -C "$src" rev-parse HEAD^)
if [ "$parent" != "$LLVM_RELEASE_COMMIT" ]; then
  echo "build.sh: the WASI patch sits on $parent, not $LLVM_RELEASE ($LLVM_RELEASE_COMMIT)" >&2
  exit 1
fi
tagged=$(git ls-remote https://github.com/llvm/llvm-project "refs/tags/$LLVM_RELEASE^{}" | cut -f1)
if [ "$tagged" != "$LLVM_RELEASE_COMMIT" ]; then
  echo "build.sh: upstream $LLVM_RELEASE is ${tagged:-missing}, not $LLVM_RELEASE_COMMIT" >&2
  exit 1
fi

if [ ! -x "$sdk/bin/clang" ]; then
  curl -fsSL -o "$work/$WASI_SDK_ARCHIVE.tar.gz" \
    "https://github.com/WebAssembly/wasi-sdk/releases/download/wasi-sdk-$WASI_SDK_VERSION/$WASI_SDK_ARCHIVE.tar.gz"
  echo "$WASI_SDK_SHA256  $work/$WASI_SDK_ARCHIVE.tar.gz" | sha256sum -c --quiet
  tar -xzf "$work/$WASI_SDK_ARCHIVE.tar.gz" -C "$work"
  rm "$work/$WASI_SDK_ARCHIVE.tar.gz"
fi

# --- Native tablegen -------------------------------------------------------

# The cross build runs llvm-tblgen and clang-tblgen on the host.
cmake -G Ninja -S "$src/llvm" -B "$work/tblgen" \
  -DCMAKE_BUILD_TYPE=Release \
  -DLLVM_TARGETS_TO_BUILD=WebAssembly \
  -DLLVM_ENABLE_PROJECTS=clang \
  -DLLVM_INCLUDE_TESTS=OFF \
  -DLLVM_INCLUDE_BENCHMARKS=OFF \
  -DLLVM_INCLUDE_EXAMPLES=OFF \
  -DLLVM_INCLUDE_DOCS=OFF \
  -DCLANG_INCLUDE_TESTS=OFF
cmake --build "$work/tblgen" --target llvm-tblgen clang-tblgen
tblgen_done=$SECONDS

# --- clang and wasm-ld for wasm32-wasip1 -----------------------------------

# -mcpu=lime1: the wasm features every current browser has. LLVM calls mmap on
# paths this configuration never reaches, hence the emulated mman. Compiling
# can need a lot of memory and stack: 4 GiB maximum and an 8 MiB stack, first
# so an overflow traps instead of corrupting the heap. LTO drops the imports of
# host APIs (threads) LLVM names but never calls here.
wasm_cflags="--sysroot=$sdk/share/wasi-sysroot -mcpu=lime1 -D_WASI_EMULATED_MMAN -flto"
wasm_ldflags="--sysroot=$sdk/share/wasi-sysroot -lwasi-emulated-mman -flto -Wl,--strip-all"
wasm_ldflags="$wasm_ldflags -Wl,--max-memory=4294967296 -Wl,-z,stack-size=8388608,--stack-first"

cat >"$work/toolchain-wasi.cmake" <<END
set(CMAKE_SYSTEM_NAME WASI)
set(CMAKE_SYSTEM_VERSION 1)
set(CMAKE_SYSTEM_PROCESSOR wasm32)
set(CMAKE_FIND_ROOT_PATH_MODE_PROGRAM NEVER)
set(CMAKE_FIND_ROOT_PATH_MODE_LIBRARY ONLY)
set(CMAKE_FIND_ROOT_PATH_MODE_INCLUDE ONLY)
set(CMAKE_FIND_ROOT_PATH_MODE_PACKAGE ONLY)
set(CMAKE_C_COMPILER $sdk/bin/clang)
set(CMAKE_C_COMPILER_TARGET $WASI_TARGET)
set(CMAKE_CXX_COMPILER $sdk/bin/clang++)
set(CMAKE_CXX_COMPILER_TARGET $WASI_TARGET)
set(CMAKE_LINKER $sdk/bin/wasm-ld)
set(CMAKE_AR $sdk/bin/ar)
set(CMAKE_RANLIB $sdk/bin/ranlib)
set(CMAKE_C_FLAGS "$wasm_cflags")
set(CMAKE_CXX_FLAGS "$wasm_cflags")
set(CMAKE_EXE_LINKER_FLAGS "$wasm_ldflags")
END

# MinSizeRel with -Oz in place of its -Os, and no assertions. The build stays
# static and single-threaded: WASI has no dynamic loading and no threads here.
cmake -G Ninja -S "$src/llvm" -B "$work/wasm" \
  -DCMAKE_TOOLCHAIN_FILE="$work/toolchain-wasi.cmake" \
  -DCMAKE_BUILD_TYPE=MinSizeRel \
  -DCMAKE_C_FLAGS_MINSIZEREL="-Oz -DNDEBUG" \
  -DCMAKE_CXX_FLAGS_MINSIZEREL="-Oz -DNDEBUG" \
  -DLLVM_NATIVE_TOOL_DIR="$work/tblgen/bin" \
  -DLLVM_TARGETS_TO_BUILD=WebAssembly \
  -DLLVM_DEFAULT_TARGET_TRIPLE=$WASI_TARGET \
  -DLLVM_ENABLE_PROJECTS="clang;lld" \
  -DLLVM_ENABLE_ASSERTIONS=OFF \
  -DLLVM_ENABLE_THREADS=OFF \
  -DLLVM_ENABLE_PIC=OFF \
  -DLLVM_BUILD_STATIC=ON \
  -DBUILD_SHARED_LIBS=OFF \
  -DLLVM_ENABLE_ZLIB=OFF \
  -DLLVM_ENABLE_ZSTD=OFF \
  -DLLVM_ENABLE_LIBXML2=OFF \
  -DLLVM_ENABLE_LIBEDIT=OFF \
  -DLLVM_ENABLE_PLUGINS=OFF \
  -DLLVM_TOOL_LLVM_DRIVER_BUILD=OFF \
  -DLLVM_BUILD_TOOLS=OFF \
  -DLLVM_BUILD_UTILS=OFF \
  -DLLVM_INCLUDE_UTILS=OFF \
  -DLLVM_INCLUDE_RUNTIMES=OFF \
  -DLLVM_INCLUDE_TESTS=OFF \
  -DLLVM_INCLUDE_BENCHMARKS=OFF \
  -DLLVM_INCLUDE_EXAMPLES=OFF \
  -DLLVM_INCLUDE_DOCS=OFF \
  -DLLVM_PARALLEL_LINK_JOBS=1 \
  -DCLANG_ENABLE_STATIC_ANALYZER=OFF \
  -DCLANG_PLUGIN_SUPPORT=OFF \
  -DCLANG_BUILD_TOOLS=OFF \
  -DCLANG_BUILD_EXAMPLES=OFF \
  -DCLANG_INCLUDE_TESTS=OFF \
  -DCLANG_INCLUDE_DOCS=OFF \
  -DLLD_BUILD_TOOLS=OFF \
  -DDEFAULT_SYSROOT=/usr \
  -DCLANG_RESOURCE_DIR=/usr
# Only the two programs the page runs: "all" would build every library and
# tool the options above leave in.
cmake --build "$work/wasm" --target clang lld

# The cross build can name a program with the release's major version
# (clang-22) or CMake's WASI suffix (.wasm): take whichever is there, so a
# naming change fails here by name instead of copying nothing.
llvm_major=${LLVM_RELEASE#llvmorg-}
llvm_major=${llvm_major%%.*}
built_program() {
  local name
  for name in "$1" "$1.wasm" "$1-$llvm_major" "$1-$llvm_major.wasm"; do
    if [ -f "$work/wasm/bin/$name" ]; then
      echo "$work/wasm/bin/$name"
      return
    fi
  done
  echo "build.sh: no $1 in $work/wasm/bin: $(ls "$work/wasm/bin" | tr '\n' ' ')" >&2
  return 1
}
clang_program=$(built_program clang)
lld_program=$(built_program lld)
# lld picks its flavour from argv[0], so the page runs this module as wasm-ld.
cp -L "$clang_program" "$out/clang.wasm"
cp -L "$lld_program" "$out/wasm-ld.wasm"
built=$SECONDS

# --- YoWASP, the size to beat ----------------------------------------------

yowasp=$work/yowasp
rm -rf "$yowasp" && mkdir -p "$yowasp"
(cd "$yowasp" && npm pack --silent "@yowasp/clang@$YOWASP_CLANG_VERSION" >/dev/null)
echo "$YOWASP_CLANG_SHA1  $yowasp/yowasp-clang-$YOWASP_CLANG_VERSION.tgz" | sha1sum -c --quiet
tar -xzf "$yowasp/yowasp-clang-$YOWASP_CLANG_VERSION.tgz" -C "$yowasp"

# --- The record ------------------------------------------------------------

# One row per module: name, bytes, gzip -9 bytes.
measure() {
  printf '%s\t%s\t%s\n' "$1" "$(stat -c %s "$2")" "$(gzip -9 -c "$2" | wc -c)"
}
{
  measure clang.wasm "$out/clang.wasm"
  measure wasm-ld.wasm "$out/wasm-ld.wasm"
} >"$work/ours.tsv"
for module in "$yowasp"/package/gen/*.wasm; do
  measure "$(basename "$module")" "$module"
done >"$work/yowasp.tsv"

total() { awk -F'\t' -v c="$2" '{ s += $c } END { print s }' "$1"; }
ours_raw=$(total "$work/ours.tsv" 2)
ours_gz=$(total "$work/ours.tsv" 3)
yowasp_raw=$(total "$work/yowasp.tsv" 2)
yowasp_gz=$(total "$work/yowasp.tsv" 3)

rows_json() { awk -F'\t' '{ printf "%s{\"file\":\"%s\",\"bytes\":%s,\"gzip\":%s}", (NR > 1 ? "," : ""), $1, $2, $3 }' "$1"; }
cat >"$out/sizes.json" <<END
{
  "llvm": { "release": "$LLVM_RELEASE", "commit": "$LLVM_RELEASE_COMMIT", "wasiPatch": "$WASI_PATCH_REPO@$WASI_PATCH_COMMIT" },
  "wasiSdk": "$WASI_SDK_VERSION",
  "targets": "WebAssembly",
  "buildSeconds": { "tblgen": $((tblgen_done - started)), "total": $((built - started)) },
  "ours": { "files": [$(rows_json "$work/ours.tsv")], "bytes": $ours_raw, "gzip": $ours_gz },
  "yowasp": { "package": "@yowasp/clang@$YOWASP_CLANG_VERSION", "files": [$(rows_json "$work/yowasp.tsv")], "bytes": $yowasp_raw, "gzip": $yowasp_gz }
}
END

{
  echo "LLVM $LLVM_RELEASE ($LLVM_RELEASE_COMMIT) with $WASI_PATCH_REPO@$WASI_PATCH_COMMIT,"
  echo "wasi-sdk $WASI_SDK_VERSION, only the WebAssembly target; built in $((built - started)) s."
  echo
  echo "| Module | Bytes | gzip -9 bytes |"
  echo "| --- | ---: | ---: |"
  awk -F'\t' '{ printf "| ours: `%s` | %s | %s |\n", $1, $2, $3 }' "$work/ours.tsv"
  echo "| **ours, total** | **$ours_raw** | **$ours_gz** |"
  awk -F'\t' -v v="$YOWASP_CLANG_VERSION" '{ printf "| @yowasp/clang %s: `%s` | %s | %s |\n", v, $1, $2, $3 }' "$work/yowasp.tsv"
  echo "| **@yowasp/clang, total** | **$yowasp_raw** | **$yowasp_gz** |"
  echo
  awk -v a="$ours_gz" -v b="$yowasp_gz" 'BEGIN { printf "gzipped, ours is %.1f%% of YoWASP'"'"'s (%d bytes less).\n", 100 * a / b, b - a }'
} >"$out/sizes.md"
cat "$out/sizes.md"
