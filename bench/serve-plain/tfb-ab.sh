#!/usr/bin/env bash
# Times one TechEmpower program built by a base compiler against one built by
# the head compiler, interleaved in one run with an A-vs-A band, at run.sh's
# pinning and client settings, so a cell run.sh reports is rerun on its own:
#
#   bash bench/serve-plain/tfb-ab.sh --base B --program async-main.ts --path /json --conns "64 512"
#   bash bench/serve-plain/tfb-ab.sh --base build/nish --base-program main.ts \
#     --program async-main.ts --path /plaintext --conns "1024 4096" --callgrind-rounds 5
#   bash bench/serve-plain/tfb-ab.sh --base B --program async-db-main.ts --path "/queries?queries=16" --conns 64
#
# --base names the "before" compiler, built in a checkout of the commit to
# compare against (its own std/ and runtime/ come with it); the "after"
# compiler is $NISH, else build/nish. --program is a file of
# bench/techempower/ built by the head compiler, --base-program (default the
# same file) the one the base compiler builds, so one compiler's explicit and
# async entries can be set side by side. The sides:
#
#   base        --base-program by --base, with --profile speed as run.sh builds
#   base-again  the same build made again; `cmp` must find it identical, and
#               |base-again - base| / base of the medians is the band
#   head        --program by the head compiler
#
# Each of --rounds rounds (default 5) runs every side once at each of --conns
# (default 64), in an order rotated by one each round, a fresh server each
# time, pinned as run.sh pins it: the server on CPU 0 and wrk -t 3 on CPUs 1-3,
# or for a db program Postgres on CPU 1 and wrk -t 2 on CPUs 2-3. wrk warms for
# 1 s, then runs --seconds (default 10) with run.sh's three TFB headers, and
# /plaintext pipelines 16 requests a write with bench/techempower/pipeline.lua.
# Peak RSS is VmHWM from /proc once wrk stops.
#
# With --callgrind-rounds N, each side then runs N more times under
# `valgrind --tool=callgrind --instr-atstart=no`, instrumented only while wrk
# runs for --callgrind-seconds (default 10): instructions (Ir) per request,
# the window's total over the responses wrk counted, which also counts the
# requests sent but not answered when wrk stopped (at most connections x
# pipeline depth). The last round's top functions by self Ir go beside it.
# These rounds run a second build of each side made with -g (see build).
#
# A db program (one whose name has "db") starts a throwaway Postgres as run.sh
# does (newest /usr/lib/postgresql/*/bin, or $PG_BIN) in build/serve-plain/tfb-pg.
# A round with a Non-2xx answer or a socket error stops the run.
#
# Output: build/serve-plain/tfb-ab/summary.md (or --out DIR), headed by the
# commit of this script and of each compiler's checkout, then per cell each side's median and
# spread (min to max) of req/s and peak RSS, the band, head against base, and
# with callgrind each side's median Ir per request; raw rows in rows.tsv beside
# it. Needs wrk, valgrind, callgrind_control, callgrind_annotate, curl,
# taskset, timeout and 4 CPUs.
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
cd "$root"

base=""
program=""
baseProgram=""
path=/json
conns="64"
rounds=5
seconds=10
cgRounds=0
cgSeconds=10
out=build/serve-plain/tfb-ab
while [ $# -gt 0 ]; do
  case $1 in
    --base | --program | --base-program | --path | --conns | --out)
      [ -n "${2:-}" ] || { echo "tfb-ab.sh: $1 takes a value" >&2; exit 2; }
      case $1 in
        --base) base=$2 ;;
        --program) program=$2 ;;
        --base-program) baseProgram=$2 ;;
        --path) path=$2 ;;
        --out) out=$2 ;;
        *) conns=$2 ;;
      esac
      shift
      ;;
    --rounds | --seconds | --callgrind-seconds)
      case ${2:-} in '' | *[!0-9]* | 0) echo "tfb-ab.sh: $1 takes a positive whole number, not '${2:-}'" >&2; exit 2 ;; esac
      case $1 in --rounds) rounds=$2 ;; --seconds) seconds=$2 ;; *) cgSeconds=$2 ;; esac
      shift
      ;;
    --callgrind-rounds)
      case ${2:-} in '' | *[!0-9]*) echo "tfb-ab.sh: $1 takes a whole number, not '${2:-}'" >&2; exit 2 ;; esac
      cgRounds=$2
      shift
      ;;
    -h | --help) awk 'NR > 1 && /^#/ { sub(/^# ?/, ""); print; next } NR > 1 { exit }' "$0"; exit 0 ;;
    *) echo "tfb-ab.sh: unknown argument $1" >&2; exit 2 ;;
  esac
  shift
done
[ -n "$base" ] || { echo "tfb-ab.sh: --base <compiler> is required" >&2; exit 2; }
[ -x "$base" ] || { echo "tfb-ab.sh: --base $base is not an executable" >&2; exit 2; }
[ -n "$program" ] || { echo "tfb-ab.sh: --program <bench/techempower file> is required" >&2; exit 2; }
[ -n "$baseProgram" ] || baseProgram=$program
for p in "$program" "$baseProgram"; do
  [ -f "bench/techempower/$p" ] || { echo "tfb-ab.sh: bench/techempower/$p does not exist" >&2; exit 2; }
done
for c in $conns; do
  case $c in '' | *[!0-9]* | 0) echo "tfb-ab.sh: --conns takes positive whole numbers, not '$c'" >&2; exit 2 ;; esac
done
head=${NISH:-build/nish}
[ -x "$head" ] || npm run build
tools=(wrk curl taskset timeout)
[ "$cgRounds" = 0 ] || tools+=(valgrind callgrind_control callgrind_annotate)
for tool in "${tools[@]}"; do
  command -v "$tool" >/dev/null || { echo "tfb-ab.sh: $tool is not installed" >&2; exit 1; }
done
[ "$(nproc)" -ge 4 ] || { echo "tfb-ab.sh: needs 4 CPUs (server, Postgres, client)" >&2; exit 1; }
ulimit -n "$(ulimit -Hn)" 2>/dev/null || true

rm -rf "$out"
mkdir -p "$out"
. "$root/scripts/nish-compiler.sh"
# Builds bench/techempower/$2 with compiler $1 into $out/$3, adding flag $4
# when given. The timed sides build as run.sh does, without -g; callgrind's
# sides add -g, because the link strips the symbols its per-function counts
# need, and -g moves the code itself (16 bytes of .text on async-main.ts).
build() {
  local allow_panics=()
  nish_allow_panics "$1"
  "$1" ${allow_panics[@]+"${allow_panics[@]}"} "bench/techempower/$2" --link "$out/$3" --profile speed ${4:+"$4"} \
    >"$out/compile-$3.log" 2>&1 || {
    cat "$out/compile-$3.log" >&2
    exit 1
  }
}
build "$base" "$baseProgram" base
build "$base" "$baseProgram" base-again
build "$head" "$program" head
cmp -s "$out/base" "$out/base-again" || { echo "tfb-ab.sh: two base builds differ, so there is no band" >&2; exit 1; }
if [ "$cgRounds" != 0 ]; then
  build "$base" "$baseProgram" base-g -g
  build "$head" "$program" head-g -g
fi

db=0
case $program$baseProgram in *db*) db=1 ;; esac
serverCpu=0
clientCpus=1-3
threads=3
pgDir=$root/build/serve-plain/tfb-pg
pgPort=15532
pgAs=()
[ "$(id -u)" = 0 ] && pgAs=(runuser -u postgres --)
pgStop() {
  [ -n "${pgBin:-}" ] && [ -d "$pgDir/data" ] &&
    ${pgAs[@]+"${pgAs[@]}"} "$pgBin/pg_ctl" -D "$pgDir/data" -m fast -w stop >/dev/null 2>&1 || true
}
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
trap 'stop; pgStop' EXIT

if [ "$db" = 1 ]; then
  pgBin=${PG_BIN:-$(find /usr/lib/postgresql -maxdepth 2 -name bin -type d 2>/dev/null | sort -V | tail -n 1)}
  [ -n "$pgBin" ] && [ -x "$pgBin/initdb" ] || { echo "tfb-ab.sh: no Postgres binaries (set PG_BIN)" >&2; exit 1; }
  clientCpus=2-3
  threads=2
  rm -rf "$pgDir"
  mkdir -p "$pgDir"
  [ "$(id -u)" = 0 ] && chown postgres: "$pgDir"
  ${pgAs[@]+"${pgAs[@]}"} "$pgBin/initdb" -D "$pgDir/data" -U postgres --auth=trust -E UTF8 --no-locale >"$pgDir.log" 2>&1 || {
    cat "$pgDir.log" >&2
    exit 1
  }
  printf 'local all postgres trust\nhost all all 127.0.0.1/32 scram-sha-256\n' >"$pgDir/data/pg_hba.conf"
  taskset -c 1 ${pgAs[@]+"${pgAs[@]}"} "$pgBin/pg_ctl" -D "$pgDir/data" -l "$pgDir/data/log" -w \
    -o "-c listen_addresses=127.0.0.1 -c port=$pgPort -c unix_socket_directories=$pgDir -c fsync=off -c max_connections=100" \
    start >>"$pgDir.log" 2>&1 || {
    cat "$pgDir.log" >&2
    exit 1
  }
  pgSql() { ${pgAs[@]+"${pgAs[@]}"} "$pgBin/psql" -h "$pgDir" -p "$pgPort" -U postgres -q -v ON_ERROR_STOP=1 "$@" >/dev/null; }
  pgSql -c "create role nish_tfb login password 'nish-tfb'" -c "create database nish_tfb owner nish_tfb"
  # TFB's tables, as run.sh loads them.
  pgSql -d nish_tfb <<'SQL'
create table world (id integer primary key, randomnumber integer not null default 0);
insert into world select g, floor(random() * 10000 + 1)::integer from generate_series(1, 10000) g;
create table fortune (id integer primary key, message varchar(2048) not null);
insert into fortune values
  (1, 'fortune: No such file or directory'),
  (2, 'A computer scientist is someone who fixes things that aren''t broken.'),
  (3, 'After enough decimal places, nobody gives a damn.'),
  (4, 'A bad random number generator: 1, 1, 1, 1, 1, 4.33e+67, 1, 1, 1'),
  (5, 'A computer program does what you tell it to do, not what you want it to do.'),
  (6, 'Emacs is a nice operating system, but I prefer UNIX. — Tom Christaensen'),
  (7, 'Any program that runs right is obsolete.'),
  (8, 'A list is only as strong as its weakest link. — Donald Knuth'),
  (9, 'Feature: A bug with seniority.'),
  (10, 'Computers make very fast, very accurate mistakes.'),
  (11, '<script>alert("This should not be displayed in a browser alert box.");</script>'),
  (12, 'フレームワークのベンチマーク');
alter table world owner to nish_tfb;
alter table fortune owner to nish_tfb;
SQL
fi

port=18380
# Starts side $1 on a fresh port on CPU 0 (its -g build under valgrind when
# $2 is set, writing that callgrind file), and waits until it answers; false
# when it never does (a minute, for valgrind's start).
start() {
  local side=$1 cg=${2:-} cmd=("$(cd "$out" && pwd)/$1${2:+-g}")
  port=$((port + 1))
  [ -z "$cg" ] || cmd=(valgrind --tool=callgrind --instr-atstart=no "--callgrind-out-file=$cg" "${cmd[@]}")
  if [ "$db" = 1 ]; then
    taskset -c "$serverCpu" "${cmd[@]}" "$pgPort" nish_tfb nish-tfb nish_tfb "$port" 127.0.0.1 127.0.0.1 1 4 \
      >"$out/server.log" 2>&1 &
  else
    taskset -c "$serverCpu" "${cmd[@]}" "$port" >"$out/server.log" 2>&1 &
  fi
  pid=$!
  for _ in $(seq 600); do
    curl -fs -o /dev/null --max-time 2 -H "Host: tfb-server" "http://127.0.0.1:$port$path" && return 0
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.1
  done
  echo "tfb-ab.sh: $side did not start:" >&2
  cat "$out/server.log" >&2
  stop
  return 1
}
# One wrk run: $1 connections, $2 seconds. Prints wrk's output.
drive() {
  local args=(-t "$threads" -c "$1" -d "${2}s" --timeout 8 -H "Host: tfb-server" -H "Connection: keep-alive"
    -H "Accept: text/plain,text/html;q=0.9,application/xhtml+xml;q=0.9,application/xml;q=0.8,*/*;q=0.7")
  if [ "$path" = /plaintext ]; then
    taskset -c "$clientCpus" wrk "${args[@]}" -s "$root/bench/techempower/pipeline.lua" "http://127.0.0.1:$port$path" -- 16 2>&1
  else
    taskset -c "$clientCpus" wrk "${args[@]}" "http://127.0.0.1:$port$path" 2>&1
  fi
}
answered() { awk '/ requests in / { print $1 }' "$1"; }
# Stops the run on a wrk file with a Non-2xx answer or a socket error.
clean() {
  ! grep -qE 'Non-2xx|Socket errors' "$1" || { echo "tfb-ab.sh: errors in $1:" >&2; cat "$1" >&2; exit 1; }
}

sides=(base base-again head)
for round in $(seq "$rounds"); do
  shift=$(((round - 1) % 3))
  order=("${sides[@]:$shift}" "${sides[@]:0:$shift}")
  for c in $conns; do
    for side in "${order[@]}"; do
      start "$side" || exit 1
      drive "$c" 1 >/dev/null
      file=$out/$side-c$c-r$round.wrk
      drive "$c" "$seconds" >"$file"
      clean "$file"
      rss=$(awk '/^VmHWM:/ { print $2 }' "/proc/$pid/status")
      stop
      printf '%s\t%s\t%s\t%s\t%s\n' "$side" "$c" "$round" "$(awk '/^Requests\/sec:/ { print $2 }' "$file")" "$rss" \
        >>"$out/rows.tsv"
      echo "round $round c=$c $side $(tail -n 1 "$out/rows.tsv" | cut -f 4,5)" >&2
    done
  done
done

for round in $(seq "$cgRounds"); do
  for c in $conns; do
    for side in base head; do
      cg=$out/$side-c$c-r$round.callgrind
      start "$side" "$cg" || exit 1
      drive "$c" 2 >/dev/null
      timeout 60 callgrind_control -i on "$pid" >/dev/null 2>&1 || { stop; echo "callgrind_control -i on did not answer" >&2; exit 1; }
      drive "$c" "$cgSeconds" >"$cg.wrk"
      timeout 60 callgrind_control -i off "$pid" >/dev/null 2>&1 || { stop; echo "callgrind_control -i off did not answer" >&2; exit 1; }
      stop
      n=$(answered "$cg.wrk")
      callgrind_annotate --auto=no --inclusive=no --threshold=100 "$cg" 2>/dev/null >"$cg.txt"
      ir=$(awk -v n="$n" '/PROGRAM TOTALS/ { gsub(",", "", $1); printf "%.0f\n", $1 / n; exit }' "$cg.txt")
      printf '%s\t%s\t%s\t%s\n' "$side" "$c" "$round" "$ir" >>"$out/ir.tsv"
      echo "callgrind round $round c=$c $side $ir Ir/request" >&2
      # The top functions by self Ir per request, from the last round.
      [ "$round" != "$cgRounds" ] || awk -v n="$n" '
        /^-+$/ { dashes++; next }
        dashes >= 3 && $1 ~ /^[0-9,]+$/ && count < 25 {
          ir = $1; gsub(",", "", ir); fn = $0; sub(/^ *[0-9,]+ *(\([^)]*\))? */, "", fn)
          printf "%8.0f  %s\n", ir / n, fn; count++
        }' "$cg.txt" >"$out/$side-c$c.top"
    done
  done
done

# Field $1 (4 req/s, 5 RSS) of side $2 at connections $3 from rows.tsv, one per line.
values() { awk -F '\t' -v s="$2" -v c="$3" -v f="$1" '$1 == s && $2 == c { print $f }' "$out/rows.tsv" | sort -n; }
median() { awk '{ v[NR] = $1 } END { print NR % 2 ? v[(NR + 1) / 2] : (v[NR / 2] + v[NR / 2 + 1]) / 2 }'; }
spread() { awk '{ v[NR] = $1 } END { m = NR % 2 ? v[(NR + 1) / 2] : (v[NR / 2] + v[NR / 2 + 1]) / 2; printf "%.0f (%.0f–%.0f)", m, v[1], v[NR] }'; }
# The commit of the checkout compiler $1 was built in (its build/ directory's
# parent, when that is a checkout's top), with -dirty when that tree has
# edits; "no git checkout" otherwise.
built() {
  local dir
  dir=$(cd "$(dirname "$1")/.." && pwd -P)
  if [ "$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null)" = "$dir" ]; then
    printf '%s%s\n' "$(git -C "$dir" rev-parse --short=9 HEAD)" "$(git -C "$dir" diff --quiet HEAD -- 2>/dev/null || echo -dirty)"
  else
    echo "no git checkout"
  fi
}
{
  printf '# bench/serve-plain/tfb-ab.sh\n\n'
  printf '%s, %s CPUs, %s, script at %s; base %s at %s (%s), head %s at %s (%s); `%s`; %s rounds of %s s; server on CPU %s, wrk -t %s on CPUs %s\n\n' \
    "$(lscpu | awk -F: '/Model name/ { gsub(/^ +/, "", $2); print $2; exit }')" "$(nproc)" "$(date -u +%Y-%m-%d)" \
    "$(git rev-parse --short=9 HEAD)" "$base" "$(built "$base")" "$baseProgram" "$head" "$(built "$head")" "$program" "$path" "$rounds" "$seconds" \
    "$serverCpu" "$threads" "$clientCpus"
  printf '| connections | base req/s | base-again req/s | head req/s | band | head vs base | base peak RSS KiB | head peak RSS KiB |\n'
  printf '| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n'
  for c in $conns; do
    b=$(values 4 base "$c" | median)
    a=$(values 4 base-again "$c" | median)
    h=$(values 4 head "$c" | median)
    printf '| %s | %s | %s | %s | %s | %s | %s | %s |\n' "$c" "$(values 4 base "$c" | spread)" \
      "$(values 4 base-again "$c" | spread)" "$(values 4 head "$c" | spread)" \
      "$(awk -v b="$b" -v a="$a" 'BEGIN { d = (a - b) / b * 100; printf "%.1f%%", d < 0 ? -d : d }')" \
      "$(awk -v b="$b" -v h="$h" 'BEGIN { printf "%+.1f%%", (h - b) / b * 100 }')" \
      "$(values 5 base "$c" | spread)" "$(values 5 head "$c" | spread)"
  done
  if [ "$cgRounds" != 0 ]; then
    printf '\n| connections | base Ir per request, median (min–max) | head Ir per request, median (min–max) | %s rounds of %s s |\n' "$cgRounds" "$cgSeconds"
    printf '| ---: | ---: | ---: | --- |\n'
    for c in $conns; do
      printf '| %s | %s | %s | |\n' "$c" \
        "$(awk -F '\t' -v c="$c" '$1 == "base" && $2 == c { print $4 }' "$out/ir.tsv" | sort -n | spread)" \
        "$(awk -F '\t' -v c="$c" '$1 == "head" && $2 == c { print $4 }' "$out/ir.tsv" | sort -n | spread)"
    done
  fi
} >"$out/summary.md"
cat "$out/summary.md"
