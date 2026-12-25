#!/usr/bin/env bash
# Measures bench/serve-plain/main.ts, a plain `serve` and `Router` app, built
# by two compilers side by side: its req/s, its peak RSS and its instructions
# per request, on a handler that never suspends (/hello) and one that
# suspends once (/wait).
#
#   bash bench/serve-plain/run.sh --base /path/to/base/build/nish
#   bash bench/serve-plain/run.sh --base B --rounds 7 --seconds 5 --callgrind-seconds 10
#
# --base names the "before" compiler, built in a checkout of the commit to
# compare against (its own std/ and runtime/ come with it); the "after" side
# is $NISH, else build/nish. Each round runs the base, the base again and the
# head on each path, starting one side later each round, a fresh server each
# time, pinned to CPU 0 with wrk on the other CPUs. The band is the gap between
# the base's two medians, so it comes from the same rounds as the head's:
#
#   req/s      wrk, 64 connections, one request each in flight, --seconds
#              long, after a 1 s warm-up
#   peak RSS   VmHWM from /proc/<pid>/status once wrk stops
#
# After the rounds, the base and the head run once each under
# `valgrind --tool=callgrind --instr-atstart=no`, instrumented only while wrk
# runs (--callgrind-seconds): instructions (Ir) per request, which divide the
# window's total by the responses wrk counted, and so also count the at most
# 64 requests sent but not answered when wrk stopped.
#
# Output: build/serve-plain/summary.md, each side's median and spread
# (min to max) over the rounds with the band, and the raw wrk files beside it. Needs wrk,
# valgrind, callgrind_control, callgrind_annotate, curl, timeout and 2 CPUs.
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
cd "$root"

base=""
rounds=5
seconds=5
cgSeconds=10
while [ $# -gt 0 ]; do
  case $1 in
    --base)
      base=${2:-}
      shift
      ;;
    --rounds | --seconds | --callgrind-seconds)
      case ${2:-} in '' | *[!0-9]* | 0) echo "run.sh: $1 takes a positive whole number, not '${2:-}'" >&2; exit 2 ;; esac
      case $1 in --rounds) rounds=$2 ;; --seconds) seconds=$2 ;; *) cgSeconds=$2 ;; esac
      shift
      ;;
    -h | --help) awk 'NR > 1 && /^#/ { sub(/^# ?/, ""); print; next } NR > 1 { exit }' "$0"; exit 0 ;;
    *) echo "run.sh: unknown argument $1" >&2; exit 2 ;;
  esac
  shift
done
[ -n "$base" ] || { echo "run.sh: --base <compiler> is required" >&2; exit 2; }
[ -x "$base" ] || { echo "run.sh: --base $base is not an executable" >&2; exit 2; }
head=${NISH:-build/nish}
[ -x "$head" ] || npm run build
for tool in wrk valgrind callgrind_control callgrind_annotate curl taskset timeout; do
  command -v "$tool" >/dev/null || { echo "run.sh: $tool is not installed" >&2; exit 1; }
done
cpus=$(nproc)
[ "$cpus" -ge 2 ] || { echo "run.sh: needs 2 CPUs (server, client)" >&2; exit 1; }
ulimit -n "$(ulimit -Hn)" 2>/dev/null || true

out=build/serve-plain
rm -rf "$out"
mkdir -p "$out"
# A bench program, so its build takes `--allow-panics` from a compiler that lists it.
. "$root/scripts/nish-compiler.sh"
build() {
  local allow_panics=()
  nish_allow_panics "$1"
  "$1" ${allow_panics[@]+"${allow_panics[@]}"} bench/serve-plain/main.ts --link "$out/$2" --profile speed -g \
    >"$out/compile-$2.log" 2>&1 || {
    cat "$out/compile-$2.log" >&2
    exit 1
  }
}
build "$base" base
build "$head" head
cp "$out/base" "$out/base-again"

port=18280
pid=""
stop() {
  if [ -n "$pid" ]; then
    kill -TERM "$pid" 2>/dev/null || true
    for _ in $(seq 100); do
      kill -0 "$pid" 2>/dev/null || break
      sleep 0.1
    done
    kill -KILL "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
    pid=""
  fi
}
trap stop EXIT

# Starts `$@` then a fresh port on CPU 0, and waits until /hello answers;
# false when it never does (a minute, for valgrind's start).
start() {
  port=$((port + 1))
  taskset -c 0 "$@" "$port" >"$out/server.log" 2>&1 &
  pid=$!
  for _ in $(seq 600); do
    curl -fs -o /dev/null --max-time 2 "http://127.0.0.1:$port/hello" && return 0
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.1
  done
  cat "$out/server.log" >&2
  stop
  return 1
}

threads=$((cpus - 1 > 8 ? 8 : cpus - 1))
clientCpus="1-$((cpus - 1))"
# One wrk run: $1 the path, $2 seconds. Prints wrk's output.
drive() {
  taskset -c "$clientCpus" wrk -t "$threads" -c 64 -d "${2}s" --timeout 8 "http://127.0.0.1:$port$1" 2>&1
}
answered() { awk '/ requests in / { print $1 }' "$1"; }
clean() { ! grep -qE 'Non-2xx|Socket errors' "$1"; }

for round in $(seq "$rounds"); do
  case $((round % 3)) in
    1) order="base base-again head" ;;
    2) order="base-again head base" ;;
    *) order="head base base-again" ;;
  esac
  for path in /hello /wait; do
    for side in $order; do
      start "$out/$side" || { echo "run.sh: $side did not start" >&2; exit 1; }
      drive "$path" 1 >/dev/null
      file=$out/${side}${path//\//-}-$round.wrk
      drive "$path" "$seconds" >"$file"
      clean "$file" || { echo "run.sh: $side $path round $round saw errors:" >&2; cat "$file" >&2; exit 1; }
      rss=$(awk '/^VmHWM:/ { print $2 }' "/proc/$pid/status")
      stop
      printf '%s\t%s\t%s\n' "$(awk '/^Requests\/sec:/ { print $2 }' "$file")" "$rss" "$(answered "$file")" \
        >>"$out/${side}${path//\//-}.tsv"
    done
  done
done

for path in /hello /wait; do
  for side in base head; do
    start valgrind --tool=callgrind --instr-atstart=no --callgrind-out-file="$out/$side${path//\//-}.callgrind" \
      "$out/$side" || exit 1
    drive "$path" 2 >/dev/null
    timeout 30 callgrind_control -i on "$pid" >/dev/null || { stop; echo "callgrind_control -i on did not answer" >&2; exit 1; }
    drive "$path" "$cgSeconds" >"$out/$side${path//\//-}.cg.wrk"
    timeout 30 callgrind_control -i off "$pid" >/dev/null || { stop; echo "callgrind_control -i off did not answer" >&2; exit 1; }
    stop
    callgrind_annotate --auto=no --inclusive=no --threshold=100 "$out/$side${path//\//-}.callgrind" 2>/dev/null |
      awk -v n="$(answered "$out/$side${path//\//-}.cg.wrk")" \
        '/PROGRAM TOTALS/ { gsub(",", "", $1); printf "%.0f\n", $1 / n; exit }' >"$out/$side${path//\//-}.ir"
  done
done

# The median and the spread of column $2 of file $1, as "median (min–max)".
stat() {
  cut -f "$2" "$1" | sort -n | awk '{ v[NR] = $1 }
    END { m = NR % 2 ? v[(NR + 1) / 2] : (v[NR / 2] + v[NR / 2 + 1]) / 2; printf "%.0f (%.0f–%.0f)", m, v[1], v[NR] }'
}
median() { cut -f "$2" "$1" | sort -n | awk '{ v[NR] = $1 } END { print NR % 2 ? v[(NR + 1) / 2] : (v[NR / 2] + v[NR / 2 + 1]) / 2 }'; }
{
  printf '# bench/serve-plain\n\n'
  printf '%s, %s CPUs, %s, %s; base %s, head %s; %s rounds of %s s, callgrind %s s\n\n' \
    "$(lscpu | awk -F: '/Model name/ { gsub(/^ +/, "", $2); print $2; exit }')" "$cpus" "$(date -u +%Y-%m-%d)" \
    "$(git rev-parse --short HEAD)" "$base" "$head" "$rounds" "$seconds" "$cgSeconds"
  printf '| path | | base | base again | head | band | head vs base |\n| --- | --- | ---: | ---: | ---: | ---: | ---: |\n'
  for path in /hello /wait; do
    b=$out/base${path//\//-}
    a=$out/base-again${path//\//-}
    h=$out/head${path//\//-}
    printf '| `%s` | req/s, median (min–max) | %s | %s | %s | %s | %s |\n' "$path" \
      "$(stat "$b.tsv" 1)" "$(stat "$a.tsv" 1)" "$(stat "$h.tsv" 1)" \
      "$(awk -v a="$(median "$b.tsv" 1)" -v b="$(median "$a.tsv" 1)" 'BEGIN { d = (b - a) / a * 100; printf "%.1f%%", d < 0 ? -d : d }')" \
      "$(awk -v a="$(median "$b.tsv" 1)" -v b="$(median "$h.tsv" 1)" 'BEGIN { printf "%+.1f%%", (b - a) / a * 100 }')"
    printf '| `%s` | peak RSS KiB, median (min–max) | %s | %s | %s | | %s |\n' "$path" \
      "$(stat "$b.tsv" 2)" "$(stat "$a.tsv" 2)" "$(stat "$h.tsv" 2)" \
      "$(awk -v a="$(median "$b.tsv" 2)" -v b="$(median "$h.tsv" 2)" 'BEGIN { printf "%+.0f KiB", b - a }')"
    printf '| `%s` | Ir per request (callgrind) | %s | | %s | | %+d |\n' "$path" "$(cat "$b.ir")" "$(cat "$h.ir")" \
      "$(($(cat "$h.ir") - $(cat "$b.ir")))"
  done
} >"$out/summary.md"
cat "$out/summary.md"
