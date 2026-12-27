#!/bin/bash
# buildone.sh <compiler> <src.ts> <out-binary>: one gate program to a speed
# binary. The compiler writes the .ll beside the binary; this checkout's
# scripts/build.sh and runtime/ link it, for both sides, so the two sides
# differ only by the compiler's IR (the runtime is not on the hot path).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
nishc=$1 src=$2 bin=$3
ll="${bin}.ll"
"$nishc" "$src" -o "$ll" >"${bin}.log" 2>&1 || { cat "${bin}.log" >&2; exit 1; }
llvm-as "$ll" -o /dev/null
(cd "$root" && scripts/build.sh "$ll" runtime/runtime.c -o "$bin" --profile speed) >>"${bin}.log" 2>&1 || { cat "${bin}.log" >&2; exit 1; }
