#!/usr/bin/env bash
# The ring measurement with the application on top (WP63 S4;
# docs/wp63-iouring-net.md §4 and §10; docs/BENCHMARKS.md, "io_uring under
# the handler"): bench/handler-ring/server.ts, a `nish/net/handler` server
# answering every request with a SQLite lookup, run as one process with
# BENCH_RING=1 against five SO_REUSEPORT processes on descriptors, both under
# the same hard RLIMIT_NOFILE, at 18,000 connections and at the box's C, in
# interleaved rounds. The five-process server also runs as a byte-identical
# copy of its build in every round, and the gap between the two is the noise
# band (.claude/testing.md, "A Measured: trailer").
#
#   bash bench/handler-ring/run.sh                  # 18k and the box's C, 5 rounds
#   bash bench/handler-ring/run.sh --quick          # 18k, 1 round, short windows
#   bash bench/handler-ring/run.sh --conns "18000 60000" --rounds 3
#   bash bench/handler-ring/run.sh --compiler build/nish
#   bash bench/handler-ring/run.sh --conns 90000 --think 4 --warmup 4 --designs "ring epoll"
#   bash bench/handler-ring/run.sh --nodb --conns 18000 --designs "ring epoll1 epoll epoll-copy"
#   bash bench/handler-ring/run.sh --nodb --conns 18000 --base-compiler /path/to/older/nish \
#     --designs "ring ring-copy ring-base h1-ring h1-ring-copy h1-ring-base"
#   bash bench/handler-ring/run.sh --conns "18000 96000" --designs "ring ring-copy" \
#     --min-events "1 64 256" --max-wait-ms 1
#   bash bench/handler-ring/run.sh --conns 90000 --think 1.6 --warmup 8 --seconds 15 \
#     --designs "ring fifo fifo-copy lifo lifo-shed"
#
# fifo, lifo and lifo-shed are the overload policies of `HandlerLimits`, one
# ring process each from the one build, told apart by server.ts's options.
# All three answer at most --take N requests a turn (default 64; the server
# reads up to 128 events a turn, so past saturation the backlog is in the
# handler's queue, which the policies act on). fifo is oldest first; lifo adds
# --lifo-after MS (`lifoAfterMs`, default 20) and lifo-shed that and
# --shed-after MS (`shedAfterMs`, default 200). fifo-copy is fifo's
# byte-identical copy, the A-vs-A band. ring, which empties the queue every
# turn, run beside them shows what the bounded take costs. Each round's line
# gains, over the measured window and from the server's `counts` lines (one
# about every 4,096 requests, so each edge is up to that many early), taken,
# newest (those taken newest first: a round with none did not measure the
# policy) and srv_shed. A policy table per round and per design follows the
# rounds.
#
# loadgen.c counts answers by length, 129 bytes, so it would read a shed 503 as
# two answers. A run with lifo-shed builds a copy of it, made here, for every
# design of that run: a 503 is no answer in rps and no sample in the
# percentiles, its connection thinks and asks again, and the line gains shed=,
# the window's requests answered 503. They are not in lat_lost either.
#
# --min-events "M ..." runs ring and ring-copy once per M (whole numbers, no
# leading zero, none twice), as the design ring@M with BENCH_MIN_EVENTS=M and
# BENCH_MAX_WAIT_MS=--max-wait-ms (default 0): `HttpHandler.wait` waits up to
# that many ms for M events a turn (`pollWaitBatch`), and M = 1 is the plain
# `pollWait` loop. The runtime caps a batch at 64 events, so an M above 64
# waits as 64 does. Every ring@M runs in each round's rotated order with the
# other designs, and the summary prints each ring@M against ring@1: the p50
# and p99 the batch adds, its CPU per request, and the band between ring@1
# and ring-copy@1. ring-base runs once, as ring-base@1: it is built from
# base-source.sh's copy of server.ts, without the lines that set the batch
# fields, so a --base-compiler whose std predates them builds it, and it
# prints no `batch` line.
#
# ring-nap is ring's build with BENCH_NAP=1 and the plain wait: after a pass
# that answered fewer than 64 requests it sleeps 1 ms in pollWait on an empty
# pollCreate() loop (server.ts), the nap a batch window is measured against.
# It runs once, as ring-nap, in each round's rotation, and the summary prints
# it against ring@1 (ring without --min-events) as it prints each ring@M.
#
# --nodb runs every server with BENCH_NODB=1: /plaintext answers its 129 bytes
# without a query, so the CPU a request costs is the handler's and the
# codec's (docs/BENCHMARKS.md, "A minimal GET on Http1Server").
#
# --think S runs the load closed-loop: each connection sends its next request
# S seconds after its last answer, as a keep-alive client with think time
# does, and the offered rate is C / S. Without it the load is --rate across
# all connections. Latency (p50, p99, p99.9) is counted over the measured
# window only, so the connect burst is outside it. The server runs on
# --server-cpus (default 0, one core: the prefork workers share it) and the
# load on the remaining cores; --server-cpus "" runs both unpinned.
# --designs picks from ring, epoll (five SO_REUSEPORT processes), epoll-copy
# (its byte-identical copy, the noise band) and epoll1 (one process on
# descriptors, which holds at most L - 64 connections and is skipped above
# that; raising the hard limit needs CAP_SYS_RESOURCE, which a container's
# root may lack), and h1 and h1-copy: bench/http1-server.ts, the HTTP/1.1
# load-test server, as one process on descriptors, and a byte-identical copy
# of its build, the band between them. It serves the same 129-byte
# /plaintext with no database, and with the same L - 64 bound as epoll1.
# h1-ring and h1-ring-copy are the same two builds with BENCH_RING=1: one
# process on io_uring slots (`slots` = C + 1,024, as for ring), so
# Http1Server's head + body go out through the ring's sends. ring-copy is
# ring's byte-identical copy, its noise band. ring-base-copy is the same for
# the --base-compiler build: with it the summary also prints the base pair's
# band, so a gap against ring-base is read against both bands.
#
# --base-compiler NISH builds the two sources a second time with another
# compiler (an older checkout's build/nish, which links that checkout's
# runtime/; server.ts goes through base-source.sh first, so its std need not
# have the batch fields), and the designs ring-base and h1-ring-base run
# those builds as ring and h1-ring do, interleaved with them in every round.
# The summary then prints each design against its -base build beside the
# band between the design and its copy: a before/after of a runtime or
# compiler change.
#
# Packets per response: segs.c (built here) samples /proc/net/snmp's Tcp
# OutSegs and InSegs every 10 ms while the load runs, and each round's line
# gains outsegs_rsp and insegs_rsp, the counters' rise over loadgen's
# measured window [win_lo, win_hi) divided by the responses answered in it
# (rps x the window). Each edge's value is interpolated between the two
# samples around it. The counters are the network namespace's, not the
# server's: they count every TCP segment on the box, the load generator's
# requests and every pure ACK in either direction included, and anything
# else the box sends over TCP meanwhile. On loopback each segment is counted
# once out and once in, so the two figures read alike; a response that
# leaves as two segments instead of one raises both by one.
#
# The box's C is the most connections five descriptor processes hold under
# the limit L (65535, or this shell's hard limit if lower), each keeping 800
# descriptors back for its listener, loop, database and streams:
# 5 x (L - 800), rounded down to a thousand. On a hard limit of 20,000 that is
# 96,000; on the benchmark box's 65,535 it would be 323,000.
#
# The load is bench/fd-limit/loadgen.c, at a fixed total rate or, with
# --think, closed-loop: C keep-alive connections, `GET /plaintext`, responses
# counted at 129 bytes. A run whose load lost connections (loadgen's
# `send_failed` or `closed` above 0) offered less than it says, and is
# flagged; so is one with window requests left unanswered (`lat_lost`), whose
# percentiles leave them out and are lower bounds, and the summary's `lost`
# column sums them. The database is bench/sqlite's, made by `node bench/sqlite/run.mjs --validate` and copied
# here once per run. Needs gcc, node, Linux 6.1 or later and memory for both
# ends of C connections.
#
# BENCH_URING_STATS=1 runs every server with NISH_URING_STATS=1 and runs
# poke.sh beside each round's loadgen: once every connection is up it waits
# the warmup and a quarter of the window, then sends SIGUSR1 twice, a quarter
# of the window apart, to each server process whose handler for it is
# installed (SigCgt in /proc/PID/status), so a ring listener prints its
# `uring-stats signal` line under load; each round's server stderr is kept as
# $out/<design>-<C>-<round>.err. A build whose runtime predates the dump
# installs no handler and is sent nothing. Every server process's
# /proc/PID/smaps at the second signal, the base build's included, is kept
# as $out/<design>-<C>-<round>.<pid>.smaps, its PSS by mapping. Each round's
# line gains sends_rsp, SENDs per response: the rise in the lines' `sends`
# between the two signals over the window's rate times the time between them
# (sends.awk), and sig_a and sig_b, the signals' times after win_lo on
# loadgen's clock. sends_rsp is n/a for a build that prints no lines and for
# a round whose signals did not both fall inside [win_lo, win_hi]. Without
# BENCH_URING_STATS the summary's sends/rsp column is n/a on every row.
set -euo pipefail

if [ -n "${BENCH_URING_STATS:-}" ]; then export NISH_URING_STATS=1; fi
root=$(cd "$(dirname "$0")/../.." && pwd)
out="$root/build/bench/handler-ring"
compiler="$root/build/nish"
base_compiler=""
conns=""
rounds=5
rate=30000
warmup=3
seconds=10
port=9312
think=0
designs_arg="ring epoll epoll-copy"
min_events=""
max_wait_ms=0
take=64
lifo_after=20
shed_after=200
server_cpus=0

while [ $# -gt 0 ]; do
  case "$1" in
  --quick)
    conns="18000"
    rounds=1
    warmup=1
    seconds=3
    ;;
  --conns) conns="$2"; shift ;;
  --rounds) rounds="$2"; shift ;;
  --rate) rate="$2"; shift ;;
  --seconds) seconds="$2"; shift ;;
  --warmup) warmup="$2"; shift ;;
  --compiler) compiler="$2"; shift ;;
  --base-compiler) base_compiler="$2"; shift ;;
  --think) think="$2"; shift ;;
  --designs) designs_arg="$2"; shift ;;
  --server-cpus) server_cpus="$2"; shift ;;
  --min-events) min_events="$2"; shift ;;
  --max-wait-ms) max_wait_ms="$2"; shift ;;
  --take) take="$2"; shift ;;
  --lifo-after) lifo_after="$2"; shift ;;
  --shed-after) shed_after="$2"; shift ;;
  --nodb) export BENCH_NODB=1 ;;
  *)
    echo "usage: run.sh [--quick] [--nodb] [--conns \"C ...\"] [--rounds N] [--rate R] [--think S] [--seconds S] [--warmup S] [--designs \"D ...\"] [--server-cpus LIST] [--min-events \"M ...\"] [--max-wait-ms W] [--take N] [--lifo-after MS] [--shed-after MS] [--compiler nish] [--base-compiler nish]" >&2
    exit 2
    ;;
  esac
  shift
done

# The closed loop spreads its first requests over the first think time, so
# the window opens only after it (loadgen refuses a shorter warm-up too).
if awk -v t="$think" -v w="$warmup" 'BEGIN { exit !(t > w) }'; then
  echo "run.sh: --warmup $warmup is shorter than --think $think" >&2
  exit 2
fi

# HandlerLimits refuses a minEvents under 1 and a maxWaitMs outside 0 to
# 1000; refuse them here, before a build, rather than as a server that dies.
# A leading zero or a repeat would name one batch size by two labels (064 and
# 64 both run minEvents 64), so both are refused too.
seen_m=" "
for m in $min_events; do
  if ! [[ $m =~ ^[1-9][0-9]*$ ]]; then
    echo "run.sh: --min-events takes whole numbers of at least 1 with no leading zero, not $m" >&2
    exit 2
  fi
  if [[ $seen_m == *" $m "* ]]; then
    echo "run.sh: --min-events names $m twice" >&2
    exit 2
  fi
  seen_m="$seen_m$m "
done
if ! [[ $max_wait_ms =~ ^[0-9]+$ ]] || [ "$max_wait_ms" -gt 1000 ]; then
  echo "run.sh: --max-wait-ms takes a whole number from 0 to 1000, not $max_wait_ms" >&2
  exit 2
fi

for o in "--take $take" "--lifo-after $lifo_after" "--shed-after $shed_after"; do
  if ! [[ ${o#* } =~ ^(0|[1-9][0-9]{0,8})$ ]]; then
    echo "run.sh: ${o%% *} takes a whole number with no leading zero, not ${o#* }" >&2
    exit 2
  fi
done

hard=$(ulimit -Hn)
limit=65535
if [ "$hard" != unlimited ] && [ "$hard" -lt "$limit" ]; then limit=$hard; fi
boxc=$((5 * (limit - 800) / 1000 * 1000))
if [ -z "$conns" ]; then conns="18000 $boxc"; fi

# The server's cores and the load's: the load takes every core the server
# does not, so neither steals the other's time.
srv_pin=()
load_pin=()
if [ -n "$server_cpus" ]; then
  srv_pin=(taskset -c "$server_cpus")
  load_cpus=$(node -e '
    const n = Number(process.argv[1]), own = new Set();
    for (const part of process.argv[2].split(",")) {
      const [a, b = a] = part.split("-").map(Number);
      for (let i = a; i <= b; i++) own.add(i);
    }
    const rest = [];
    for (let i = 0; i < n; i++) if (!own.has(i)) rest.push(i);
    process.stdout.write(rest.join(","));
  ' "$(nproc)" "$server_cpus")
  if [ -n "$load_cpus" ]; then load_pin=(taskset -c "$load_cpus"); fi
fi

mkdir -p "$out"
loadgen_src="$root/bench/fd-limit/loadgen.c"
case " $designs_arg " in
*" lifo-shed "*)
  # The copy of loadgen.c that tells a shed 503 from an answer (the header
  # says how). Each edit hangs off one line of the original, and a line that is
  # missing or not alone stops the run: the copy would count 503s as answers.
  loadgen_src="$out/loadgen-shed.c"
  awk '
    $0 == "  volatile long win_sent[MAX_CHILD], win_answered[MAX_CHILD];" {
      a++; print; print "  volatile long win_shed[MAX_CHILD];"; next
    }
    $0 == "      long got = c->got + r;" {
      b++
      print "      if (c->got == 0 && r >= 12 && memcmp(buf, \"HTTP/1.1 503\", 12) == 0) {"
      print "        /* The problem body ends in a brace; a 503 cut short is a lost connection. */"
      print "        if (buf[r - 1] != 125) {"
      print "          close(c->fd);"
      print "          c->state = C_NONE;"
      print "          sh->closed[k]++;"
      print "          continue;"
      print "        }"
      print "        if (c->state == C_BUSY && in_window(c->sent_at)) {"
      print "          sh->win_shed[k]++;"
      print "          sh->win_answered[k]++;"
      print "        }"
      print "        if (c->state == C_BUSY && think > 0) {"
      print "          long tail = (qh + qn) % n;"
      print "          q[tail].idx = idx;"
      print "          q[tail].at = t + think;"
      print "          qn++;"
      print "        }"
      print "        c->state = C_IDLE;"
      print "        continue;"
      print "      }"
      print; next
    }
    $0 == "  long lat_n = 0, lat_lost = 0;" { c++; print "  long lat_n = 0, lat_lost = 0, shed = 0;"; next }
    $0 == "    lat_lost += sh->win_sent[k] - sh->win_answered[k];" { d++; print; print "    shed += sh->win_shed[k];"; next }
    sub(/win_lo=%.3f win_hi=%.3f\\n"/, "win_lo=%.3f win_hi=%.3f shed=%ld\\n\"") { e++ }
    sub(/closed, sh->win_lo, sh->win_hi\);/, "closed, sh->win_lo, sh->win_hi, shed);") { f++ }
    { print }
    END { if (a != 1 || b != 1 || c != 1 || d != 1 || e != 1 || f != 1) exit 1 }
  ' "$root/bench/fd-limit/loadgen.c" >"$loadgen_src" || {
    echo "run.sh: bench/fd-limit/loadgen.c moved; the edits that count a shed 503 no longer apply" >&2
    exit 1
  }
  ;;
esac
gcc -O2 -Wall -Wextra -I "$root/bench/fd-limit" -o "$out/loadgen" "$loadgen_src"
gcc -O2 -Wall -Wextra -o "$out/segs" "$root/bench/handler-ring/segs.c"
# The server is a bench program, not an example: it builds the way the suite
# builds its cases (`scripts/nish-compiler.sh` -> `nish_allow_panics`).
. "$root/scripts/nish-compiler.sh"
nish_allow_panics "$compiler"
# shellcheck disable=SC2154 # nish_allow_panics sets allow_panics
"$compiler" ${allow_panics[@]+"${allow_panics[@]}"} "$root/bench/handler-ring/server.ts" --link "$out/server" >/dev/null
cp "$out/server" "$out/server-copy"
cmp "$out/server" "$out/server-copy"
case " $designs_arg " in
*" h1 "* | *" h1-copy "* | *" h1-ring "* | *" h1-ring-copy "* | *" h1-ring-base "*)
  "$compiler" ${allow_panics[@]+"${allow_panics[@]}"} "$root/bench/http1-server.ts" --link "$out/h1" >/dev/null
  cp "$out/h1" "$out/h1-copy"
  cmp "$out/h1" "$out/h1-copy"
  ;;
esac
case " $designs_arg " in
*"-base "* | *" ring-base-copy "*)
  if [ -z "$base_compiler" ]; then
    echo "run.sh: a -base design needs --base-compiler" >&2
    exit 2
  fi
  nish_allow_panics "$base_compiler"
  # Build only the base binaries a requested design runs, and refuse a pair
  # that does not differ: it would measure nothing.
  # ring-base builds base-source.sh's copy of server.ts, without the lines
  # that set minEvents and maxWaitMs: a std from before them refuses both.
  bash "$root/bench/handler-ring/base-source.sh" "$out/server-base.ts"
  for pair in "ring-base server $out/server-base.ts" "h1-ring-base h1 $root/bench/http1-server.ts"; do
    read -r design bin src <<<"$pair"
    case " $designs_arg " in
    *" $design "* | *" $design-copy "*)
      "$base_compiler" ${allow_panics[@]+"${allow_panics[@]}"} "$src" --link "$out/$bin-base" >/dev/null
      if cmp -s "$out/$bin" "$out/$bin-base"; then
        echo "run.sh: --base-compiler builds the same $bin binary as --compiler" >&2
        exit 2
      fi
      ;;
    esac
  done
  # ring-base-copy is the base build's byte-identical copy: its band.
  case " $designs_arg " in
  *" ring-base-copy "*)
    cp "$out/server-base" "$out/server-base-copy"
    cmp "$out/server-base" "$out/server-base-copy"
    ;;
  esac
  ;;
esac
node "$root/bench/sqlite/run.mjs" --validate --compiler "$compiler" >/dev/null
cp "$root/build/bench/sqlite/feed.db" "$out/feed.db"
rm -f "$out/feed.db-wal" "$out/feed.db-shm"

echo "== box"
grep -m1 'model name' /proc/cpuinfo | sed 's/.*: //'
echo "cpus $(nproc), $(awk '/MemTotal/ {printf "%.1f GiB", $2 / 1048576}' /proc/meminfo)"
echo "kernel $(uname -r), virt $(systemd-detect-virt 2>/dev/null || echo unknown)"
echo "hard RLIMIT_NOFILE $hard; every server runs under $limit:$limit; the box's C is $boxc"
if [ "$think" != 0 ]; then
  echo "closed loop: think ${think}s per connection, warm-up ${warmup}s, window ${seconds}s, $rounds rounds"
else
  echo "rate $rate req/s, warm-up ${warmup}s, window ${seconds}s, $rounds rounds"
fi
echo "server cpus ${server_cpus:-unpinned}, load cpus ${load_cpus:-unpinned}; designs $designs_arg"
if [ "${BENCH_NODB:-}" = 1 ]; then echo "no query a request (BENCH_NODB=1)"; else echo "a SQLite lookup a request"; fi
case " $designs_arg " in
*" fifo"* | *" lifo"*) echo "fifo and lifo designs: at most $take requests a turn; lifoAfterMs $lifo_after, shedAfterMs $shed_after" ;;
esac
if [ -n "$min_events" ]; then echo "ring batches: minEvents $min_events, maxWaitMs $max_wait_ms (a batch is capped at 64 events)"; fi

results="$out/results.txt"
: >"$results"

# The server under test, stopped with its workers when the run ends or fails,
# and the segment sampler beside it.
server=""
sampler=""
stop_sampler() {
  if [ -n "$sampler" ]; then
    kill "$sampler" 2>/dev/null || true
    wait "$sampler" 2>/dev/null || true
    sampler=""
  fi
}
stop_server() {
  stop_sampler
  if [ -n "$server" ]; then
    pkill -P "$server" 2>/dev/null || true
    kill "$server" 2>/dev/null || true
    wait "$server" 2>/dev/null || true
    server=""
  fi
}
trap stop_server EXIT

# wait_for <pattern>: until the server prints a line matching it.
wait_for() {
  for _ in $(seq 100); do
    if grep -q "$1" "$out/server.out" 2>/dev/null; then return 0; fi
    sleep 0.1
  done
  echo "server did not start: $(cat "$out/server.out" "$out/server.err")" >&2
  return 1
}

# run <design> <conns> <round>: one server, one load, one result line.
run() {
  local design=$1 c=$2 r=$3 pids n slots bin=$out/server
  # ring@M is the design ring with minEvents M (--min-events).
  local kind=${design%@*} me=1 mw=0
  if [[ $design == *@* ]]; then
    me=${design##*@}
    mw=$max_wait_ms
  fi
  : >"$out/server.out"
  # The overload policy's options, and the `policy` line they must print.
  local policy=() policy_line=""
  case "$kind" in
  fifo | fifo-copy) policy=(--take "$take") policy_line="policy $take 0 0" ;;
  lifo) policy=(--take "$take" --lifo-after "$lifo_after") policy_line="policy $take $lifo_after 0" ;;
  lifo-shed)
    policy=(--take "$take" --lifo-after "$lifo_after" --shed-after "$shed_after")
    policy_line="policy $take $lifo_after $shed_after"
    ;;
  esac
  case "$kind" in
  ring | ring-copy | ring-base | ring-base-copy | ring-nap | fifo | fifo-copy | lifo | lifo-shed)
    n=1
    slots=$((c + 1024))
    local nap=0
    if [ "$kind" = ring-copy ] || [ "$kind" = fifo-copy ]; then bin=$out/server-copy; fi
    if [ "$kind" = ring-base ]; then bin=$out/server-base; fi
    if [ "$kind" = ring-base-copy ]; then bin=$out/server-base-copy; fi
    if [ "$kind" = ring-nap ]; then nap=1; fi
    env -u BENCH_CORES BENCH_RING=1 BENCH_NAP="$nap" BENCH_MIN_EVENTS="$me" BENCH_MAX_WAIT_MS="$mw" ${srv_pin[@]+"${srv_pin[@]}"} prlimit --nofile="$limit:$limit" "$bin" "$port" "$slots" "$out/feed.db" ${policy[@]+"${policy[@]}"} >"$out/server.out" 2>"$out/server.err" &
    server=$!
    # `rings` follows `listening`: wait for the line the check reads.
    wait_for '^rings '
    if ! grep -q '^rings 1$' "$out/server.out"; then
      echo "the kernel refused rings: $(cat "$out/server.out")" >&2
      exit 1
    fi
    # ring-base is built without the batch lines (base-source.sh) and runs
    # the plain wait whatever its label says.
    if [ "$kind" != ring-base ] && [ "$kind" != ring-base-copy ] && ! grep -q "^batch $me $mw\$" "$out/server.out"; then
      echo "$design did not take minEvents $me and maxWaitMs $mw: $(cat "$out/server.out")" >&2
      exit 1
    fi
    if [ -n "$policy_line" ] && ! grep -qx "$policy_line" "$out/server.out"; then
      echo "$design did not take ${policy[*]}: $(cat "$out/server.out")" >&2
      exit 1
    fi
    if [ "$kind" = ring-nap ] && ! grep -q '^nap 64 1$' "$out/server.out"; then
      echo "$design did not take BENCH_NAP: $(cat "$out/server.out")" >&2
      exit 1
    fi
    pids=$server
    ;;
  epoll | epoll-copy)
    n=5
    # Every descriptor the limit leaves: SO_REUSEPORT does not split C evenly.
    slots=$((limit - 64))
    if [ "$design" = epoll-copy ]; then bin=$out/server-copy; fi
    env -u BENCH_RING BENCH_CORES=5 ${srv_pin[@]+"${srv_pin[@]}"} prlimit --nofile="$limit:$limit" "$bin" "$port" "$slots" "$out/feed.db" >"$out/server.out" 2>"$out/server.err" &
    server=$!
    wait_for listening
    # Worker 0 prints `listening`; the others bind beside it.
    sleep 1
    pids=$(pgrep -P "$server" | paste -sd, -)
    ;;
  epoll1)
    n=1
    slots=$((limit - 64))
    if [ "$c" -gt "$slots" ]; then
      echo "epoll1 skipped at C=$c: one process holds at most $slots connections under $limit" >&2
      return 0
    fi
    env -u BENCH_RING -u BENCH_CORES ${srv_pin[@]+"${srv_pin[@]}"} prlimit --nofile="$limit:$limit" "$bin" "$port" "$slots" "$out/feed.db" >"$out/server.out" 2>"$out/server.err" &
    server=$!
    wait_for listening
    pids=$server
    ;;
  h1-ring | h1-ring-copy | h1-ring-base)
    n=1
    slots=$((c + 1024))
    bin=$out/h1
    if [ "$design" = h1-ring-copy ]; then bin=$out/h1-copy; fi
    if [ "$design" = h1-ring-base ]; then bin=$out/h1-base; fi
    env -u BENCH_CORES BENCH_RING=1 ${srv_pin[@]+"${srv_pin[@]}"} prlimit --nofile="$limit:$limit" "$bin" "$port" "$slots" >"$out/server.out" 2>"$out/server.err" &
    server=$!
    wait_for '^rings '
    if ! grep -q '^rings 1$' "$out/server.out"; then
      echo "the kernel refused rings: $(cat "$out/server.out")" >&2
      exit 1
    fi
    pids=$server
    ;;
  h1 | h1-copy)
    n=1
    slots=$((limit - 64))
    if [ "$c" -gt "$slots" ]; then
      echo "$design skipped at C=$c: one process holds at most $slots connections under $limit" >&2
      return 0
    fi
    env -u BENCH_RING -u BENCH_CORES ${srv_pin[@]+"${srv_pin[@]}"} prlimit --nofile="$limit:$limit" "$out/$design" "$port" "$slots" >"$out/server.out" 2>"$out/server.err" &
    server=$!
    wait_for listening
    pids=$server
    ;;
  *)
    echo "unknown design $design" >&2
    exit 2
    ;;
  esac
  local line segs sends="" poke=""
  ${load_pin[@]+"${load_pin[@]}"} "$out/segs" >"$out/segs.txt" &
  sampler=$!
  if [ -n "${BENCH_URING_STATS:-}" ]; then
    bash "$root/bench/handler-ring/poke.sh" signal "$server" "$c" "$warmup" "$seconds" \
      "$out/server.err" "$out/segs" "$out/$design-$c-$r" "$out/sends.mark" &
    poke=$!
  fi
  line=$(${load_pin[@]+"${load_pin[@]}"} "$out/loadgen" -c "$c" -r "$rate" -t "$think" -p "$port" -w "$warmup" -d "$seconds" -n "$pids" -l "$design")
  stop_sampler
  if [ -n "$poke" ]; then
    # A poke still running when loadgen is done missed the window: its
    # mark file never comes and the round's sends_rsp is n/a.
    kill "$poke" 2>/dev/null || true
    wait "$poke" 2>/dev/null || true
    cp "$out/server.err" "$out/$design-$c-$r.err"
    sends=" $(bash "$root/bench/handler-ring/poke.sh" sends "$out/sends.mark" "$out/$design-$c-$r.err" "$line")"
  fi
  # The counters at win_lo and win_hi, each interpolated between the samples
  # around it, over the window's responses; n/a if a sample is missing.
  segs=$(awk -v line="$line" '
    BEGIN {
      nf = split(line, f, " ")
      for (i = 1; i <= nf; i++) { split(f[i], kv, "="); v[kv[1]] = kv[2] }
      lo = v["win_lo"] + 0; hi = v["win_hi"] + 0; resp = v["rps"] * (hi - lo)
    }
    { t[NR] = $1; o[NR] = $2; n[NR] = $3 }
    function at(e, a,   i) {
      for (i = 2; i <= NR; i++)
        if (t[i - 1] <= e && e <= t[i]) return a[i - 1] + (a[i] - a[i - 1]) * (e - t[i - 1]) / (t[i] - t[i - 1])
      return ""
    }
    END {
      ol = at(lo, o); oh = at(hi, o); il = at(lo, n); ih = at(hi, n)
      if (ol == "" || oh == "" || resp <= 0) { print "outsegs_rsp=n/a insegs_rsp=n/a"; exit }
      printf "outsegs_rsp=%.3f insegs_rsp=%.3f\n", (oh - ol) / resp, (ih - il) / resp
    }
  ' "$out/segs.txt")
  line="$line $segs$sends"
  if [ -n "$policy_line" ]; then
    # The last `counts` line at or before each edge of the window.
    line="$line $(awk -v line="$line" '
      BEGIN {
        nf = split(line, f, " ")
        for (i = 1; i <= nf; i++) { split(f[i], kv, "="); v[kv[1]] = kv[2] }
        lo = v["win_lo"] * 1000; hi = v["win_hi"] * 1000
      }
      $1 == "counts" && $2 <= lo { t0 = $3; n0 = $4; s0 = $5 }
      $1 == "counts" && $2 <= hi { t1 = $3; n1 = $4; s1 = $5 }
      END { printf "taken=%d newest=%d srv_shed=%d\n", t1 - t0, n1 - n0, s1 - s0 }
    ' "$out/server.out")"
  fi
  echo "round=$r procs=$n $line" | tee -a "$results"
  if ! [[ $line == *" send_failed=0 closed=0 "* ]]; then
    echo "warning: $design at C=$c round $r lost connections during the load; it offered less than C / think" >&2
  fi
  # A request the window sent and the 2 s drain left unanswered is in no
  # percentile, so each one makes the round's percentiles a lower bound.
  if ! [[ $line == *" lat_lost=0 "* ]]; then
    echo "warning: $design at C=$c round $r left window requests unanswered (lat_lost); its percentiles are lower bounds" >&2
  fi
  stop_server
  sleep 1
}

# Each ring design runs once per --min-events value, as ring@M.
read -r -a asked <<<"$designs_arg"
designs=()
for d in "${asked[@]}"; do
  case "$d" in
  ring | ring-copy)
    if [ -n "$min_events" ]; then
      for m in $min_events; do designs+=("$d@$m"); done
      continue
    fi
    ;;
  ring-base | ring-base-copy)
    # The base build cannot batch: it runs once, as ring-base@1.
    if [ -n "$min_events" ]; then
      designs+=("$d@1")
      continue
    fi
    ;;
  esac
  designs+=("$d")
done
nd=${#designs[@]}
for c in $conns; do
  echo "== C=$c"
  for r in $(seq "$rounds"); do
    # Rotate the order each round so no design always runs first.
    for i in $(seq 0 $((nd - 1))); do
      run "${designs[$(((i + r) % nd))]}" "$c" "$r"
    done
  done
done

echo "== per round: server CPU µs per request (user + sys)"
awk '
  {
    for (i = 1; i <= NF; i++) { split($i, kv, "="); v[kv[1]] = kv[2] }
    k = v["conns"] SUBSEP v["round"]
    us[k, v["label"]] = v["srv_us"]
    if (!(k in seen)) { seen[k] = 1; order[++n] = k }
    if (!(v["label"] in lseen)) { lseen[v["label"]] = 1; labels[++nl] = v["label"] }
    if (v["label"] ~ /@|^fifo|^lifo/) batched = 1
  }
  function fmt(x) { return x == "" ? "-" : sprintf("%.2f", x) }
  END {
    # With --min-events every design is a label per batch size, and the
    # overload policies have no epoll to save against, so the table gives each
    # label a column in the order the rounds first ran them.
    if (batched) {
      printf "%-8s %5s", "C", "round"
      for (j = 1; j <= nl; j++) printf " %14s", labels[j]
      printf "\n"
      for (i = 1; i <= n; i++) {
        k = order[i]; split(k, cr, SUBSEP)
        printf "%-8s %5s", cr[1], cr[2]
        for (j = 1; j <= nl; j++) printf " %14s", fmt(us[k, labels[j]])
        printf "\n"
      }
      exit
    }
    printf "%-8s %5s %8s %8s %10s %8s %8s\n", "C", "round", "ring", "epoll", "epoll-copy", "saving", "band"
    for (i = 1; i <= n; i++) {
      k = order[i]; split(k, cr, SUBSEP)
      e = us[k, "epoll"]; ec = us[k, "epoll-copy"]; u = us[k, "ring"]
      # A design --designs left out prints as "-", and so does a ratio it
      # would need, rather than as a zero that reads like a measurement.
      s = (e > 0 && u > 0) ? sprintf("%.1f%%", (e - u) / e * 100) : "-"
      b = (e > 0 && ec > 0) ? (ec - e) / e * 100 : ""
      b = b == "" ? "-" : sprintf("%.1f%%", b < 0 ? -b : b)
      printf "%-8s %5s %8s %8s %10s %8s %8s\n", cr[1], cr[2], fmt(u), fmt(e), fmt(ec), s, b
    }
  }
' "$results"

echo "== summary: server CPU µs per request (user + sys), median of $rounds (min-max); user, sys, out/rsp, in/rsp (outsegs_rsp, insegs_rsp) and sends/rsp (sends_rsp, BENCH_URING_STATS=1) are medians too"
awk -v limit="$limit" '
  function med(a, n,   i, j, t) {
    for (i = 2; i <= n; i++) for (j = i; j > 1 && a[j - 1] > a[j]; j--) { t = a[j]; a[j] = a[j - 1]; a[j - 1] = t }
    return n % 2 ? a[(n + 1) / 2] : (a[n / 2] + a[n / 2 + 1]) / 2
  }
  {
    for (i = 1; i <= NF; i++) { split($i, kv, "="); v[kv[1]] = kv[2] }
    k = v["conns"] SUBSEP v["label"]
    n[k]++; us[k, n[k]] = v["srv_us"]; box[k, n[k]] = v["box_us"]; rps[k, n[k]] = v["rps"]
    usr[k, n[k]] = v["srv_user_us"]; sys[k, n[k]] = v["srv_sys_us"]
    oseg[k, n[k]] = v["outsegs_rsp"]; iseg[k, n[k]] = v["insegs_rsp"]
    if (v["outsegs_rsp"] == "n/a") noseg[k] = 1
    snd[k, n[k]] = v["sends_rsp"]
    if (v["sends_rsp"] == "" || v["sends_rsp"] == "n/a") nosnd[k] = 1
    p50[k, n[k]] = v["p50_ms"]; p99[k, n[k]] = v["p99_ms"]; p999[k, n[k]] = v["p999_ms"]
    lost[k] += v["lat_lost"]; if (v["lat_n"] == 0) nolat[k] = 1
    p99lo[k] = (n[k] == 1 || v["p99_ms"] < p99lo[k]) ? v["p99_ms"] : p99lo[k]
    p99hi[k] = (n[k] == 1 || v["p99_ms"] > p99hi[k]) ? v["p99_ms"] : p99hi[k]
    lo[k] = (n[k] == 1 || v["srv_us"] < lo[k]) ? v["srv_us"] : lo[k]
    hi[k] = (n[k] == 1 || v["srv_us"] > hi[k]) ? v["srv_us"] : hi[k]
    if (n[k] == 1 || v["up"] < up[k]) up[k] = v["up"]
    fds[k] = v["srv_fds"]; procs[k] = v["procs"]; pss[k] = v["srv_pss_mb"]; mem[k] = v["mem_used_mb"]
    if (!(v["conns"] in seen)) { seen[v["conns"]] = 1; order[++nc] = v["conns"] }
    if (!(v["label"] in lseen)) { lseen[v["label"]] = 1; lorder[++nl] = v["label"] }
  }
  END {
    printf "%-8s %-12s %5s %8s %6s %18s %7s %7s %8s %8s %9s %8s %8s %8s %8s %7s %20s %8s %6s\n", "C", "design", "procs", "held", "fds", "srv µs/req", "user", "sys", "out/rsp", "in/rsp", "sends/rsp", "box µs", "rps", "PSS MB", "box MB", "p50 ms", "p99 ms", "p99.9 ms", "lost"
    for (ci = 1; ci <= nc; ci++) {
      c = order[ci]
      nbase = split("ring ring-copy ring-base ring-base-copy ring-nap fifo fifo-copy lifo lifo-shed epoll epoll-copy epoll1 h1 h1-copy h1-ring h1-ring-copy h1-ring-base", base, " ")
      # Each design, then its --min-events runs (ring@M) in the order they ran.
      nds = 0
      for (bi = 1; bi <= nbase; bi++) {
        ds[++nds] = base[bi]
        for (li = 1; li <= nl; li++) if (index(lorder[li], base[bi] "@") == 1) ds[++nds] = lorder[li]
      }
      for (di = 1; di <= nds; di++) {
        k = c SUBSEP ds[di]
        if (!(k in n)) continue
        delete a; delete b; delete q; delete l50; delete l99; delete l999; delete mu; delete ms; delete so; delete si; delete sn
        for (i = 1; i <= n[k]; i++) { a[i] = us[k, i]; b[i] = box[k, i]; q[i] = rps[k, i]; l50[i] = p50[k, i]; l99[i] = p99[k, i]; l999[i] = p999[k, i]; mu[i] = usr[k, i]; ms[i] = sys[k, i]; so[i] = oseg[k, i]; si[i] = iseg[k, i]; sn[i] = snd[k, i] }
        m[k] = med(a, n[k]); mb = med(b, n[k]); mq = med(q, n[k])
        mso[k] = (k in noseg) ? "" : med(so, n[k])
        # A round with no sampler reading prints n/a for the design, as the
        # percentiles do below.
        if (k in noseg) { sso = "n/a"; ssi = "n/a" } else { sso = sprintf("%.3f", med(so, n[k])); ssi = sprintf("%.3f", med(si, n[k])) }
        # So is a design with a round that counted no SENDs.
        ssn = (k in nosnd) ? "n/a" : sprintf("%.3f", med(sn, n[k]))
        # If any round of a design at this C had no answer in its window, its
        # percentiles print n/a for every round: a median would mix in zeros.
        if (k in nolat) { s50 = "n/a"; s99 = "n/a"; s999 = "n/a" }
        else { s50 = sprintf("%.2f", med(l50, n[k])); s99 = sprintf("%.2f (%.2f-%.2f)", med(l99, n[k]), p99lo[k], p99hi[k]); s999 = sprintf("%.2f", med(l999, n[k])) }
        printf "%-8s %-12s %5s %8s %6s %7.2f (%.2f-%.2f) %7.2f %7.2f %8s %8s %9s %8.2f %8.0f %8s %8s %7s %20s %8s %6d\n", c, ds[di], procs[k], up[k], fds[k], m[k], lo[k], hi[k], med(mu, n[k]), med(ms, n[k]), sso, ssi, ssn, mb, mq, pss[k], mem[k], s50, s99, s999, lost[k]
        mp50[k] = (k in nolat) ? "" : med(l50, n[k]); mp99[k] = (k in nolat) ? "" : med(l99, n[k])
      }
      # Each batched ring@M against ring@1 at this C: the latency the batch
      # adds at p50 and p99, its CPU per request, and the noise band between
      # ring@1 and its byte-identical copy.
      # ring-nap is printed the same way; without --min-events ring is its ring@1.
      at1 = ((c SUBSEP "ring@1") in m) ? "@1" : ""
      one = c SUBSEP "ring" at1; onec = c SUBSEP "ring-copy" at1
      for (li = 1; li <= nl; li++) {
        if ((lorder[li] !~ /^ring@/ && lorder[li] != "ring-nap") || lorder[li] == "ring@1") continue
        x = c SUBSEP lorder[li]
        if (!((x in m) && (one in m)) || m[one] <= 0) continue
        d = (m[one] - m[x]) / m[one] * 100
        printf "         %s against ring%s: %.1f%% %s CPU per request", lorder[li], at1, (d < 0 ? -d : d), (d >= 0 ? "less" : "more")
        if (mp50[x] != "" && mp50[one] != "") printf "; p50 %+.2f ms, p99 %+.2f ms", mp50[x] - mp50[one], mp99[x] - mp99[one]
        if (onec in m) { band = (m[onec] - m[one]) / m[one] * 100; printf "; noise band (ring%s vs ring-copy%s) %.1f%%", at1, at1, (band < 0 ? -band : band) }
        printf "\n"
      }
      # The widest spread between ring and its byte-identical copy at any
      # minEvents at this C, as a share of the ring median: the noise band
      # docs/BENCHMARKS.md reads each comparison above against.
      wide = -1
      for (li = 1; li <= nl; li++) {
        if (lorder[li] != "ring" && lorder[li] !~ /^ring@/) continue
        x = c SUBSEP lorder[li]; xc = c SUBSEP "ring-copy" substr(lorder[li], 5)
        if (!((x in m) && (xc in m)) || m[x] <= 0) continue
        s = (m[xc] - m[x]) / m[x] * 100
        if (s < 0) s = -s
        if (s > wide) { wide = s; wlab = lorder[li] }
      }
      if (wide >= 0) printf "         widest identical-build spread: %.1f%% (%s %.2f vs ring-copy%s %.2f)\n", wide, wlab, m[c SUBSEP wlab], substr(wlab, 5), m[c SUBSEP "ring-copy" substr(wlab, 5)]
      # Each design against its --base-compiler build, beside the band
      # between the design and its byte-identical copy.
      split("ring h1-ring", cd, " ")
      for (ki = 1; ki <= 2; ki++) {
        # Under --min-events the ring trio runs as ring@1, ring-copy@1 and
        # ring-base@1.
        at = ((c SUBSEP cd[ki] "@1") in m) ? "@1" : ""
        x = c SUBSEP cd[ki] at; xc = c SUBSEP cd[ki] "-copy" at; xb = c SUBSEP cd[ki] "-base" at
        if (!((x in m) && (xc in m) && (xb in m)) || m[xb] <= 0 || m[x] <= 0) continue
        d = (m[xb] - m[x]) / m[xb] * 100; band = (m[xc] - m[x]) / m[x] * 100
        if (band < 0) band = -band
        printf "         %s: %.1f%% %s CPU per request than %s-base%s; noise band (%s vs its copy) %.1f%%", cd[ki] at, (d < 0 ? -d : d), (d >= 0 ? "less" : "more"), cd[ki], at, cd[ki] at, band
        if (mso[x] != "" && mso[xb] != "") printf "; out/rsp %.3f against %.3f", mso[x], mso[xb]
        # ring-base-copy: the band between the base build and its copy.
        xbc = c SUBSEP cd[ki] "-base-copy" at
        if ((xbc in m) && m[xb] > 0) { bb = (m[xbc] - m[xb]) / m[xb] * 100; printf "; base band (%s-base vs its copy) %.1f%%", cd[ki], (bb < 0 ? -bb : bb) }
        printf "\n"
      }
      e = c SUBSEP "epoll"; ec = c SUBSEP "epoll-copy"; u = c SUBSEP "ring"
      if ((e in m) && (ec in m) && (u in m)) {
        band = m[e] > 0 ? (m[ec] - m[e]) / m[e] * 100 : 0
        if (band < 0) band = -band
        d = m[e] > 0 ? (m[e] - m[u]) / m[e] * 100 : 0
        printf "         the ring process is %.1f%% %s than five on descriptors; noise band (epoll vs its copy) %.1f%%\n", (d < 0 ? -d : d), (d >= 0 ? "cheaper" : "dearer"), band
        if (last == "" || c + 0 > last + 0) { last = c; lastd = d; lastband = band; lastup = up[u]; lastfds = fds[u] }
      }
    }
    if (last != "") {
      verdict = (lastup + 0 > limit + 0 && lastd > lastband) ? "go" : "no-go"
      printf "== advisory verdict at the highest C, %s: %s (the ring process held %s, past the limit of %s every server ran under, with %s descriptors; %.1f%% against a %.1f%% band). The limit is min(65535, the hard RLIMIT_NOFILE); design 4 asks for a C past 65,535, so read the verdict against that.\n", last, verdict, lastup, limit, lastfds, lastd, lastband
    }
  }
' "$results"

# The overload policies: every round, then each design's median and spread.
# lost and shed are shares of the window's requests, beside the percentiles
# and never in them: with either above 1%, more than 1% of the requests had no
# answer the p99 counts.
if grep -Eq ' label=(fifo|lifo)' "$results"; then
  awk '
    function med(a, n,   i, j, t) {
      for (i = 2; i <= n; i++) for (j = i; j > 1 && a[j - 1] > a[j]; j--) { t = a[j]; a[j] = a[j - 1]; a[j - 1] = t }
      return n % 2 ? a[(n + 1) / 2] : (a[n / 2] + a[n / 2 + 1]) / 2
    }
    # Metric m of design k as "median (min-max)".
    function spread(k, m, f,   i, a, md) {
      for (i = 1; i <= n[k]; i++) a[i] = x[k, m, i] + 0
      md = med(a, n[k])
      return sprintf(f " (" f "-" f ")", md, a[1], a[n[k]])
    }
    {
      delete v
      for (i = 1; i <= NF; i++) { split($i, kv, "="); v[kv[1]] = kv[2] }
      if (NR == 1) {
        print "== policy, per round: newest is the takes given out newest first, of taken; lost and shed are % of the window requests"
        printf "%-8s %5s %-10s %8s %9s %9s %9s %8s %8s %9s %9s\n", "C", "round", "design", "rps", "p50 ms", "p99 ms", "p99.9 ms", "lost %", "shed %", "newest", "taken"
      }
      k = v["conns"] SUBSEP v["label"]
      if (!(k in n)) order[++nk] = k
      i = ++n[k]
      sent = v["lat_n"] + v["lat_lost"] + v["shed"]
      x[k, "rps", i] = v["rps"]; x[k, "p50", i] = v["p50_ms"]; x[k, "p99", i] = v["p99_ms"]; x[k, "p999", i] = v["p999_ms"]
      x[k, "lost", i] = sent > 0 ? v["lat_lost"] / sent * 100 : 0; x[k, "shed", i] = sent > 0 ? v["shed"] / sent * 100 : 0
      printf "%-8s %5s %-10s %8d %9s %9s %9s %8.3f %8.3f %9s %9s\n", v["conns"], v["round"], v["label"], v["rps"], v["p50_ms"], v["p99_ms"], v["p999_ms"], x[k, "lost", i], x[k, "shed", i], ("newest" in v) ? v["newest"] : "-", ("taken" in v) ? v["taken"] : "-"
    }
    END {
      print "== policy, median (min-max)"
      for (j = 1; j <= nk; j++) {
        k = order[j]; split(k, cl, SUBSEP)
        printf "%-8s %-10s rps %s; p50 %s; p99 %s; p99.9 %s; lost%% %s; shed%% %s\n", cl[1], cl[2], spread(k, "rps", "%.0f"), spread(k, "p50", "%.2f"), spread(k, "p99", "%.2f"), spread(k, "p999", "%.2f"), spread(k, "lost", "%.3f"), spread(k, "shed", "%.3f")
      }
      # Each design against fifo, round by round: which side is lower.
      for (j = 1; j <= nk; j++) {
        k = order[j]; split(k, cl, SUBSEP); f = cl[1] SUBSEP "fifo"
        if (cl[2] == "fifo" || !(f in n) || n[f] != n[k]) continue
        a = b = c = d = 0
        for (i = 1; i <= n[k]; i++) {
          a += x[k, "p50", i] + 0 < x[f, "p50", i] + 0; b += x[k, "p99", i] + 0 < x[f, "p99", i] + 0
          c += x[k, "p999", i] + 0 < x[f, "p999", i] + 0; d += x[k, "rps", i] + 0 > x[f, "rps", i] + 0
        }
        printf "%-8s %-10s against fifo, rounds of %d: p50 lower in %d, p99 in %d, p99.9 in %d, req/s higher in %d\n", cl[1], cl[2], n[k], a, b, c, d
      }
    }
  ' "$results"
fi
