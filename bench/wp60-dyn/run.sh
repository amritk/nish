#!/bin/bash
# WP60's gates: note §3.6's programs on `Dyn<Base>` with K real classes, against
# the hand program, in interleaved rounds (stage 2's), or stage 3's array loops.
#
#   bench/wp60-dyn/run.sh [--compiler <nish>] [--base <nish>] [--rounds N] [--cpu <n>]
#     --compiler <nish>  builds the dyn side (default build/nish)
#     --base <nish>      builds the hand side and its A-vs-A copy (default:
#                        the compiler); `main`'s compiler for a before/after
#     --rounds N         interleaved rounds (default 5)
#     --cpu <n>          pin every run to CPU n with taskset
#   SERIAL=<calls> and REG_CALLS=<calls> shorten the loops for a smoke run.
#   FORM=thin runs stage 3's array loops instead, over a union's classes: a thin
#   pointer to an object that holds its own tag, which needs no stored word.
#   FORM=word runs them over a `Dyn<Base>[]`, then the peak memory of a pool of
#   them (rss.py). It needs a --compiler that stores a Dyn: NL2935 refuses it
#   here, and docs/wp60-dyn-dispatch.md §8 says where the measured one is.
#   ROUNDS=<passes> shortens either for a smoke run.
#
# Prints the tables, and exits with the first status that
# is not 0: 3 when a case misses the gate or, under FORM=word, a pool grew or
# passed the hand program's; 1 on a checksum mismatch. A word run that misses the gate has its
# status already, so read rss.py's own lines too.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
compiler="$root/build/nish" base="" rounds=5 cpu=""
while [ $# -gt 0 ]; do
  case $1 in
    --compiler) compiler=$(realpath "$2"); shift 2;;
    --base) base=$(realpath "$2"); shift 2;;
    --rounds) rounds=$2; shift 2;;
    --cpu) cpu=$2; shift 2;;
    *) echo "run.sh: unknown argument $1" >&2; exit 2;;
  esac
done
base=${base:-$compiler}
out="$root/build/bench/wp60-dyn"
rm -rf "$out"; mkdir -p "$out/src" "$out/bin"
node "$here/gen.mjs" "$out/src" >/dev/null
groups="$here/groups-array.json"
if [ -z "${FORM:-}" ]; then
  node "$here/genreg.mjs" "$out/src"
  groups="$here/groups.json"
fi
for f in "$out"/src/*.ts; do
  n=$(basename "$f" .ts)
  case $n in
    *_dyn) "$here/buildone.sh" "$compiler" "$f" "$out/bin/$n";;
    *_hand) "$here/buildone.sh" "$base" "$f" "$out/bin/$n"; cp "$out/bin/$n" "$out/bin/${n}copy";;
  esac
done
echo "built with $compiler (dyn) and $base (hand)"
grep -m1 'model name' /proc/cpuinfo || true
cd "$out"
status=""
BENCH_CPU="$cpu" python3 "$here/bench.py" "$out/bin" "$groups" "$rounds" || status=$?
if [ "${FORM:-}" = word ]; then
  python3 "$here/rss.py" "$out/bin" || { rss=$?; status=${status:-$rss}; }
fi
exit "${status:-0}"
