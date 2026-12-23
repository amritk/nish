#!/usr/bin/env bash
# Times one TechEmpower program built by a base compiler against one built by
# the head compiler, interleaved in one run with an A-vs-A band, at run.sh's
# pinning and client settings, so a cell run.sh reports is rerun on its own:
#
#   bash bench/serve-plain/tfb-ab.sh --base B --program async-main.ts --path /json --conns "64 512"
#   bash bench/serve-plain/tfb-ab.sh --base build/nish --base-program main.ts \
#     --program async-main.ts --path /plaintext --conns "1024 4096" --callgrind-rounds 5
#   bash bench/serve-plain/tfb-ab.sh --base B --program async-db-main.ts --path "/queries?queries=16" --conns 64
#   bash bench/serve-plain/tfb-ab.sh --recount build/serve-plain/tfb-ab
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
# runs for --callgrind-seconds (default 10). Each round prints four figures,
# read from the callgrind file and wrk's output:
#
#   responses counted    the responses wrk counted in the window
#   requests handled     the window's calls of urlIsHostPort, summed from the
#                        file's calls= lines: http1EndOfHead calls it once per
#                        complete request head with one Host (every wrk
#                        request), so it also counts the requests
#                        the server handled whose responses wrk had not read
#                        when it stopped (at most connections x pipeline depth)
#   Ir a response        the window's total Ir over responses counted
#   Ir a request handled the window's total Ir over requests handled
#
# The last round's top functions by self Ir a request handled go beside it.
# These rounds run a second build of each side made with -g (see build).
# --recount DIR prints the same table again from the *.callgrind and
# *.callgrind.wrk files an earlier run left in DIR, building and running
# nothing.
#
# --costs says where a request's time goes, not only its instructions. The timed
# rounds then also read the server's CPU time over the wrk window, and the
# callgrind rounds simulate the caches. Per request:
#
#   user us, kernel us  utime and stime from /proc/<pid>/stat over the window,
#                       divided by the responses wrk counted. They are 10 ms
#                       ticks, so a 10 s window resolves about 0.1% of itself,
#                       and the kernel splits them by sampling; an interrupt
#                       taken inside the process is in its kernel time
#   softirq us          CPU 0's irq and softirq time from /proc/stat over the
#                       same window, zero where the kernel charges it to the
#                       process it interrupted
#   I1, D1, L2 misses   callgrind's cache simulation (--cache-sim=yes) of this
#                       machine's L1i, L1d and L2 sizes from /sys, in user
#                       space only, divided by requests handled. D1 and L2 add
#                       reads and writes; L2 adds instructions too
#
# The functions with the most D1 misses go in SIDE-cN.misses, from the last
# round. Raw rows are in time.tsv and misses.tsv.
#
#   bash bench/serve-plain/tfb-ab.sh --base build/nish --base-program main.ts \
#     --program async-main.ts --path /plaintext --conns 1024 --callgrind-rounds 1 --costs
#
# A db program (one whose name has "db") starts a throwaway Postgres as run.sh
# does (newest /usr/lib/postgresql/*/bin, or $PG_BIN) in build/serve-plain/tfb-pg.
# A round with a Non-2xx answer or a socket error stops the run.
#
# Output: build/serve-plain/tfb-ab/summary.md (or --out DIR), headed by the
# commit of this script and of each compiler's checkout, then per cell each side's median and
# spread (min to max) of req/s and peak RSS, the band, head against base, and
# with callgrind each side's median and spread of the four figures above, each
# column's median taken on its own; raw rows in rows.tsv and ir.tsv beside it. Needs wrk, valgrind, callgrind_control, callgrind_annotate, curl,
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
recount=""
costs=0
while [ $# -gt 0 ]; do
  case $1 in
    --base | --program | --base-program | --path | --conns | --out | --recount)
      [ -n "${2:-}" ] || { echo "tfb-ab.sh: $1 takes a value" >&2; exit 2; }
      case $1 in
        --base) base=$2 ;;
        --program) program=$2 ;;
        --base-program) baseProgram=$2 ;;
        --path) path=$2 ;;
        --out) out=$2 ;;
        --recount) recount=$2 ;;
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
    --costs) costs=1 ;;
    -h | --help) awk 'NR > 1 && /^#/ { sub(/^# ?/, ""); print; next } NR > 1 { exit }' "$0"; exit 0 ;;
    *) echo "tfb-ab.sh: unknown argument $1" >&2; exit 2 ;;
  esac
  shift
done

# The function whose calls count requests handled: one call per complete head.
handledFn='(^|[.])urlIsHostPort$'
# Prints callgrind file $1's total Ir and its calls of $handledFn. Names are
# compressed, `fn=(id) name` the first time and `fn=(id)` after, and a call is
# a `cfn=` line followed by the `calls=N ...` line that counts it.
cgcount() {
  awk -v fn="$handledFn" '
    /^c?fn=\(/ {
      id = $1; sub(/^c?fn=/, "", id)
      name = $0; sub(/^c?fn=\([0-9]+\) ?/, "", name)
      if (name != "") names[id] = name
      callee = $0 ~ /^cfn=/ ? id : ""
      next
    }
    /^calls=/ { if (callee != "") { n = $1; sub(/^calls=/, "", n); calls[callee] += n } callee = ""; next }
    /^summary:/ && total == "" { total = $2 }
    /^totals:/ { total = $2 }
    END { for (id in calls) if (names[id] ~ fn) handled += calls[id]; printf "%.0f %.0f\n", total, handled }' "$1"
}
answered() { awk '/ requests in / { print $1 }' "$1"; }
# Appends callgrind round $4 ($1 side, $2 connections, $3 round) to TSV $5:
# side, connections, round, responses counted, requests handled, total Ir.
cgrow() {
  local n total handled
  n=$(answered "$4.wrk")
  read -r total handled < <(cgcount "$4")
  [ "${handled:-0}" != 0 ] || { echo "tfb-ab.sh: no calls of urlIsHostPort in $4 (built without -g?)" >&2; exit 1; }
  printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$1" "$2" "$3" "$n" "$handled" "$total" >>"$5"
  awk -v r="$3" -v c="$2" -v s="$1" -v n="$n" -v h="$handled" -v t="$total" 'BEGIN {
    printf "callgrind round %s c=%s %s: %d responses, %d handled, %.0f Ir a response, %.0f Ir a request handled\n", r, c, s, n, h, t / n, t / h }' >&2
}
# Median and spread of sorted numbers on stdin, to $1 decimal places (default 0).
spread() { awk -v f="%.${1:-0}f" '{ v[NR] = $1 } END { m = NR % 2 ? v[(NR + 1) / 2] : (v[NR / 2] + v[NR / 2 + 1]) / 2; printf f " (" f "–" f ")", m, v[1], v[NR] }'; }
# Prints the callgrind table from TSV $1 (cgrow's rows) over connections $2,
# headed by $3. Each column's median and spread is taken on its own, so a
# median Ir a request is not always a median total over a median count.
cgtable() {
  local c side
  printf '\n| connections | side | responses counted | requests handled | Ir a response | Ir a request handled | %s |\n' "$3"
  printf '| ---: | --- | ---: | ---: | ---: | ---: | --- |\n'
  for c in $2; do
    for side in base head; do
      awk -F '\t' -v c="$c" -v s="$side" '$1 == s && $2 == c' "$1" | grep -q . || continue
      printf '| %s | %s | %s | %s | %s | %s | |\n' "$c" "$side" \
        "$(awk -F '\t' -v c="$c" -v s="$side" '$1 == s && $2 == c { print $4 }' "$1" | sort -n | spread)" \
        "$(awk -F '\t' -v c="$c" -v s="$side" '$1 == s && $2 == c { print $5 }' "$1" | sort -n | spread)" \
        "$(awk -F '\t' -v c="$c" -v s="$side" '$1 == s && $2 == c { printf "%.0f\n", $6 / $4 }' "$1" | sort -n | spread)" \
        "$(awk -F '\t' -v c="$c" -v s="$side" '$1 == s && $2 == c { printf "%.0f\n", $6 / $5 }' "$1" | sort -n | spread)"
    done
  done
}
# Appends callgrind file $4's cache misses ($1 side, $2 connections, $3 round)
# to $out/misses.tsv: side, connections, round, $5 requests handled, then the
# I1, D1 and last-level misses. `events:` names the columns of the totals.
missrow() {
  awk -v s="$1" -v c="$2" -v r="$3" -v h="$5" '
    /^events:/ { for (i = 2; i <= NF; i++) at[$i] = i }
    /^summary:/ || /^totals:/ { for (e in at) total[e] = $(at[e]) }
    END { printf "%s\t%s\t%s\t%s\t%.0f\t%.0f\t%.0f\n", s, c, r, h, total["I1mr"], total["D1mr"] + total["D1mw"],
      total["ILmr"] + total["DLmr"] + total["DLmw"] }' "$4" >>"$out/misses.tsv"
}
# The 25 functions of callgrind_annotate listing $1 whose first $2 count
# columns sum highest, over $4 requests handled, to $3 decimal places.
topfns() {
  awk -v cols="$2" -v f="%8.$3f  %s\n" -v n="$4" '
    /^-+$/ { dashes++; next }
    dashes >= 3 && $1 ~ /^[0-9,.]+$/ {
      fn = $0; sum = 0
      for (k = 0; k < cols; k++) {
        sub(/^ */, "", fn); v = fn; sub(/ .*/, "", v); gsub(/[,.]/, "", v); sum += v
        sub(/^[0-9,.]+ *(\([^)]*\))? */, "", fn)
      }
      printf f, sum / n, fn
    }' "$1" | sort -srn -k 1,1 | awk 'NR <= 25'
}
# The --I1, --D1 and --LL flags for this machine's L1i, L1d and L2, from /sys.
cacheflags() {
  local dir size
  for dir in /sys/devices/system/cpu/cpu0/cache/index*; do
    size=$(($(tr -d K <"$dir/size") * 1024)),$(cat "$dir/ways_of_associativity"),$(cat "$dir/coherency_line_size")
    case $(cat "$dir/level")$(cat "$dir/type") in
      1Instruction) echo "--I1=$size" ;;
      1Data) echo "--D1=$size" ;;
      2*) echo "--LL=$size" ;;
    esac
  done
}
# Process $1's user and kernel ticks, then CPU $serverCpu's irq and softirq ticks.
ticks() {
  # The name in field 2 may hold spaces, so the fields count from its ")".
  sed 's/^.*) //' "/proc/$1/stat" | awk '{ printf "%s %s ", $12, $13 }'
  awk -v cpu="cpu$serverCpu" '$1 == cpu { print $7 + $8 }' /proc/stat
}
# Median and spread of $1 / $2 of TSV $3 for side $4 at connections $5, scaled by $6, to two places.
ratio() {
  awk -F '\t' -v a="$1" -v b="$2" -v s="$4" -v c="$5" -v k="$6" '$1 == s && $2 == c { printf "%.6f\n", $a / $b * k }' "$3" | sort -n | spread 2
}
# Prints the --costs tables from $out/time.tsv and $out/misses.tsv.
costtable() {
  local c side tickUs
  tickUs=$((1000000 / $(getconf CLK_TCK)))
  printf '\n| connections | side | user µs a request | kernel µs a request | softirq µs a request |\n'
  printf '| ---: | --- | ---: | ---: | ---: |\n'
  for c in $conns; do
    for side in base base-again head; do
      printf '| %s | %s | %s | %s | %s |\n' "$c" "$side" "$(ratio 5 4 "$out/time.tsv" "$side" "$c" "$tickUs")" \
        "$(ratio 6 4 "$out/time.tsv" "$side" "$c" "$tickUs")" "$(ratio 7 4 "$out/time.tsv" "$side" "$c" "$tickUs")"
    done
  done
  [ "$cgRounds" != 0 ] || return 0
  printf '\n| connections | side | I1 misses a request | D1 misses a request | L2 misses a request |\n'
  printf '| ---: | --- | ---: | ---: | ---: |\n'
  for c in $conns; do
    for side in base head; do
      printf '| %s | %s | %s | %s | %s |\n' "$c" "$side" "$(ratio 5 4 "$out/misses.tsv" "$side" "$c" 1)" \
        "$(ratio 6 4 "$out/misses.tsv" "$side" "$c" 1)" "$(ratio 7 4 "$out/misses.tsv" "$side" "$c" 1)"
    done
  done
  printf '\nSimulated caches: %s\n' "${cacheFlags[*]}"
}
if [ -n "$recount" ]; then
  [ -d "$recount" ] || { echo "tfb-ab.sh: --recount $recount is not a directory" >&2; exit 2; }
  : >"$recount/recount.tsv"
  found=""
  for cg in "$recount"/*-c*-r*.callgrind; do
    [ -f "$cg" ] || continue
    name=$(basename "$cg" .callgrind)
    side=${name%%-c*}; rest=${name#"$side"-c}
    case $side in base | head) ;; *) continue ;; esac
    cgrow "$side" "${rest%%-r*}" "${rest#*-r}" "$cg" "$recount/recount.tsv"
    found="$found ${rest%%-r*}"
  done
  [ -n "$found" ] || { echo "tfb-ab.sh: no base-c*-r*.callgrind or head-c*-r*.callgrind in $recount" >&2; exit 1; }
  cgtable "$recount/recount.tsv" "$(printf '%s\n' $found | sort -nu | tr '\n' ' ')" "recounted from $recount by the script at $(git rev-parse --short=9 HEAD)"
  exit 0
fi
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

cacheFlags=()
if [ "$costs" = 1 ]; then
  # `set -e` does not see a failure inside the substitution, so the three
  # flags are counted: without them callgrind simulates nothing, and every
  # miss would read 0.00.
  mapfile -t cacheFlags < <(cacheflags)
  [ "${#cacheFlags[@]}" = 3 ] || { echo "tfb-ab.sh: --costs needs this machine's L1i, L1d and L2 sizes from /sys/devices/system/cpu/cpu0/cache, and read ${#cacheFlags[@]} of 3" >&2; exit 1; }
fi

port=18380
# Starts side $1 on a fresh port on CPU 0 (its -g build under valgrind when
# $2 is set, writing that callgrind file), and waits until it answers; false
# when it never does (a minute, for valgrind's start).
start() {
  local side=$1 cg=${2:-} cmd=("$(cd "$out" && pwd)/$1${2:+-g}")
  port=$((port + 1))
  [ -z "$cg" ] || cmd=(valgrind --tool=callgrind --instr-atstart=no "--callgrind-out-file=$cg"
    ${cacheFlags[@]+--cache-sim=yes "${cacheFlags[@]}"} "${cmd[@]}")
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
      [ "$costs" = 0 ] || before=$(ticks "$pid")
      drive "$c" "$seconds" >"$file"
      [ "$costs" = 0 ] || after=$(ticks "$pid")
      [ "$costs" = 0 ] || printf '%s %s %s %s %s %s\n' "$side" "$c" "$round" "$(answered "$file")" "$before" "$after" |
        awk -v OFS='\t' '{ print $1, $2, $3, $4, $8 - $5, $9 - $6, $10 - $7 }' >>"$out/time.tsv"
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
      cgrow "$side" "$c" "$round" "$cg" "$out/ir.tsv"
      handled=$(tail -n 1 "$out/ir.tsv" | cut -f 5)
      callgrind_annotate --auto=no --inclusive=no --threshold=100 --show=Ir "$cg" 2>/dev/null >"$cg.txt"
      [ "$costs" = 0 ] || missrow "$side" "$c" "$round" "$cg" "$handled"
      # The top functions by self Ir and by D1 misses a request handled, from the last round.
      [ "$round" = "$cgRounds" ] || continue
      topfns "$cg.txt" 1 0 "$handled" >"$out/$side-c$c.top"
      [ "$costs" = 0 ] || {
        callgrind_annotate --auto=no --inclusive=no --threshold=100 --show=D1mr,D1mw --sort=D1mr,D1mw "$cg" 2>/dev/null >"$cg.misses.txt"
        topfns "$cg.misses.txt" 2 3 "$handled" >"$out/$side-c$c.misses"
      }
    done
  done
done

# Field $1 (4 req/s, 5 RSS) of side $2 at connections $3 from rows.tsv, one per line.
values() { awk -F '\t' -v s="$2" -v c="$3" -v f="$1" '$1 == s && $2 == c { print $f }' "$out/rows.tsv" | sort -n; }
median() { awk '{ v[NR] = $1 } END { print NR % 2 ? v[(NR + 1) / 2] : (v[NR / 2] + v[NR / 2 + 1]) / 2 }'; }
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
  [ "$cgRounds" = 0 ] || cgtable "$out/ir.tsv" "$conns" "$cgRounds rounds of $cgSeconds s"
  [ "$costs" = 0 ] || costtable
} >"$out/summary.md"
cat "$out/summary.md"
