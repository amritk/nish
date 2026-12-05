#!/usr/bin/env bash
# The façade's ring measurement (WP71 S3; docs/BENCHMARKS.md, "io_uring under
# the http-server façade"): bench/http-server-ring/server.ts, one
# `nish/net/http-server` process serving HttpArena's latency route
# `GET /baseline11?a=1&b=2` over HTTP/1.1, with its listener opened on
# io_uring slots (`tcpListenFlags` flag 8, design ring) and on descriptors
# (flag 0, design epoll), at HttpArena's latency shape: 1,024 keep-alive
# connections at a fixed total rate. ring-copy and epoll-copy run a
# byte-identical copy of the same build the same way, and the gap between a
# design and its copy is that design's noise band (.claude/testing.md, "A
# Measured: trailer"). Every round runs every design at every rate, in an
# order rotated by one each round.
#
#   bash bench/http-server-ring/run.sh                          # 10k and 100k req/s, 5 rounds
#   bash bench/http-server-ring/run.sh --quick                  # 1 round, 4 s windows
#   bash bench/http-server-ring/run.sh --rates "10000" --rounds 3 --seconds 20
#   bash bench/http-server-ring/run.sh --designs "ring ring-copy ring-batch ring-batch-copy" --batch "32 200"
#
# ring-batch and ring-batch-copy are ring with `HttpServerLimits.minEvents`
# and `maxWaitUs` set to --batch's two figures (default "32 200"): a turn
# gathers up to that many readiness events for at most that many
# microseconds (`pollWaitBatchUs`). With --ref-compiler <nish> the same
# server.ts is also built by that compiler, from its own package (runtime/
# and std/ beside it), and designs ref and ref-batch run that build as ring
# and ring-batch do: the way to set a change's runtime against another's in
# one interleaved run. A batch design may carry its own figures as
# `ring-batch@MIN/US` (or ref-batch@, ring-batch-copy@), so one run can set
# several windows side by side; the label keeps the suffix.
#
# Every server runs with NISH_URING_STATS=1 and loadgen -s, so a ring design
# prints its io_uring_enter count at both window edges; enters_req is their
# difference over the window's answers (n/a on epoll, which has no ring).
# req_win is the window's answers over the batch windows its server opened
# in it (n/a where it opened none): how many requests one batch carried.
# sleeps_req is the servers' voluntary context switches over the window's
# answers (/proc/<pid>/status), the times a server blocked in any wait:
# io_uring_enter, poll(2) or epoll_wait. It is the one wake count that is
# the same measure on every design and runtime: the pre-change runtime
# waited out its batch slices in poll(2), which enters_req does not count.
#
#   bash bench/http-server-ring/run.sh --designs "ring ring-copy" --conns 4096 \
#     --rates 200000 --body 196608 --uring-stats       # past saturation
#
# --body N sends every request as `POST /baseline11?a=1&b=2` with N bytes of
# body (loadgen -B), which the route reads whole and answers as it answers
# the GET: an upload that takes more than one of the ring's 2 KiB receive
# buffers. With more connections than the ring has buffers (1,024 by
# default) all sending, the buffers run out, and the line counts what the
# ring did about it. --uring-stats adds to each ring design's line (every
# server already runs with NISH_URING_STATS=1 and is signalled at both edges
# of the window, by loadgen -s) nobufs_s, the -ENOBUFS completions a second
# over the window, and parked_peak, the longest its parked FIFO grew since
# the server started (docs/security/net-uring.md, NURING-61). The epoll
# designs are not signalled: SIGUSR1 would end them.
#
# The load is loadgen.c here, a copy of bench/fd-limit/loadgen.c that sends
# the route above and prints a mean (see its header). It counts a response
# by its length, which this script reads from one request before the rounds:
# the façade's head carries a Date of fixed width, so every answer to the
# route is that long. CPU per request is the server's user + system time
# over the measured window (/proc/<pid>/stat) divided by the requests
# answered in it; latency is from send to last byte, as loadgen times it.
# A run whose load starved (every connection had a request outstanding
# when the rate wanted another) offered less than its rate, and the summary
# prints the count; a starved request is not sent, so it has no latency
# sample. The server runs on --server-cpus (default 0) and the load on the
# remaining cores.
#
# HttpArena's latency-1m profile offers 1,000,000 req/s, which a 4-vCPU box
# cannot, so --rates' second figure is that profile's stand-in, not its rate.
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
compiler_path="$root/build/nish"
rounds=5
rates="10000 100000"
seconds=20
warmup=3
conns=1024
slots=2048
server_cpus=0
designs="ring ring-copy epoll epoll-copy"
batch="32 200"
ref_compiler=""
body=0
uring_stats=0
out="${TMPDIR:-/tmp}/http-server-ring"
while [ $# -gt 0 ]; do
  case "$1" in
  --quick) rounds=1 seconds=4 warmup=2 ;;
  --rounds) rounds="$2"; shift ;;
  --rates) rates="$2"; shift ;;
  --seconds) seconds="$2"; shift ;;
  --warmup) warmup="$2"; shift ;;
  --conns) conns="$2"; shift ;;
  --designs) designs="$2"; shift ;;
  --server-cpus) server_cpus="$2"; shift ;;
  --compiler) compiler_path="$2"; shift ;;
  --batch) batch="$2"; shift ;;
  --ref-compiler) ref_compiler="$2"; shift ;;
  --out) out="$2"; shift ;;
  --body) body="$2"; shift ;;
  --uring-stats) uring_stats=1 ;;
  *)
    echo "usage: run.sh [--quick] [--rounds N] [--rates \"R ...\"] [--seconds S] [--warmup S] [--conns C] [--designs \"D ...\"] [--server-cpus LIST] [--body N] [--uring-stats] [--compiler nish] [--batch \"MIN US\"] [--ref-compiler nish] [--out DIR]" >&2
    exit 2
    ;;
  esac
  shift
done
if [ "$slots" -lt "$conns" ]; then slots=$((conns + 1024)); fi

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
gcc -O2 -Wall -Wextra -o "$out/loadgen" "$root/bench/http-server-ring/loadgen.c"
# A bench program builds the way the suite builds its cases
# (`scripts/nish-compiler.sh` -> `nish_allow_panics`).
. "$root/scripts/nish-compiler.sh"
nish_compiler "$compiler_path"
nish_allow_panics "${compiler[@]}"
# shellcheck disable=SC2154 # nish_allow_panics sets allow_panics
"${compiler[@]}" ${allow_panics[@]+"${allow_panics[@]}"} "$root/bench/http-server-ring/server.ts" --link "$out/server" >/dev/null
cp "$out/server" "$out/server-copy"
cmp "$out/server" "$out/server-copy"
if [ -n "$ref_compiler" ]; then
  nish_compiler "$ref_compiler"
  nish_allow_panics "${compiler[@]}"
  "${compiler[@]}" ${allow_panics[@]+"${allow_panics[@]}"} "$root/bench/http-server-ring/server.ts" --link "$out/server-ref" >/dev/null
fi
read -r -a batch_args <<<"$batch"
if [ "${#batch_args[@]}" -ne 2 ]; then
  echo "run.sh: --batch takes two figures, minEvents and maxWaitUs: $batch" >&2
  exit 2
fi

# Each run listens on a port of its own: a listener the last run closed may
# still hold its port in TIME_WAIT.
port=$((20000 + RANDOM % 20000))
pid=""
cleanup() { if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; fi; }
trap cleanup EXIT

# Starts design $1's server on a fresh port; sets pid, port and ring.
start() {
  local bin="$out/server" extra=() these=("${batch_args[@]}") base="$1"
  ring=0 # global: the rounds read it
  case "$1" in
  *@*/*)
    base="${1%@*}"
    local spec="${1#*@}"
    these=("${spec%/*}" "${spec#*/}")
    ;;
  esac
  case "$base" in
  ring) ring=1 ;;
  ring-copy) bin="$out/server-copy" ring=1 ;;
  ring-batch) ring=1 extra=("${these[@]}") ;;
  ring-batch-copy) bin="$out/server-copy" ring=1 extra=("${these[@]}") ;;
  ref) bin="$out/server-ref" ring=1 ;;
  ref-batch) bin="$out/server-ref" ring=1 extra=("${these[@]}") ;;
  epoll) ;;
  epoll-copy) bin="$out/server-copy" ;;
  *) echo "run.sh: unknown design $1" >&2; exit 2 ;;
  esac
  if [ ! -x "$bin" ]; then
    echo "run.sh: design $1 needs --ref-compiler" >&2
    exit 2
  fi
  port=$((port + 1))
  NISH_URING_STATS=1 ${srv_pin[@]+"${srv_pin[@]}"} "$bin" "$port" "$slots" "$ring" ${extra[@]+"${extra[@]}"} >"$out/server.log" 2>&1 &
  pid=$!
  for _ in $(seq 100); do
    if grep -q '^listening' "$out/server.log"; then break; fi
    sleep 0.05
  done
  if ! grep -q "^listening $port rings $ring\$" "$out/server.log"; then
    echo "run.sh: $1 did not start as asked: $(cat "$out/server.log")" >&2
    exit 1
  fi
}
stop() {
  kill "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
  pid=""
}
# The two `uring-stats` lines loadgen -U asked for, as nobufs_s and
# parked_peak; n/a where the server printed fewer or lacks the field.
uring_fields() {
  for _ in $(seq 40); do
    if [ "$(grep -c '^uring-stats signal' "$out/server.log")" -ge 2 ]; then break; fi
    sleep 0.05
  done
  node -e '
    const lines = require("fs").readFileSync(process.argv[1], "utf8").split("\n").filter((l) => l.startsWith("uring-stats signal"))
    const kv = (l) => Object.fromEntries((l ?? "").split(" ").filter((t) => t.includes("=")).map((t) => t.split("=")))
    const [a, b] = [kv(lines[0]), kv(lines[1])]
    const nb = a.nobufs !== undefined && b.nobufs !== undefined ? ((b.nobufs - a.nobufs) / Number(process.argv[2])).toFixed(0) : "n/a"
    process.stdout.write(`nobufs_s=${nb} parked_peak=${b.parked_peak ?? "n/a"}`)
  ' "$out/server.log" "$seconds"
}

# One answer to the route, for its length; its body must be the sum, 3.
start epoll
exec 3<>"/dev/tcp/127.0.0.1/$port"
printf 'GET /baseline11?a=1&b=2 HTTP/1.1\r\nHost: 127.0.0.1:8080\r\n\r\n' >&3
timeout 1 cat <&3 >"$out/response" || true
exec 3>&-
stop
bytes=$(wc -c <"$out/response")
if ! head -1 "$out/response" | grep -q '^HTTP/1.1 200' || [ "$(tail -c 5 "$out/response" | od -An -c | tr -d ' ')" != '\r\n\r\n3' ]; then
  echo "run.sh: the route did not answer 200 with 3:" >&2
  cat -A "$out/response" >&2
  exit 1
fi
echo "# response: $bytes bytes; $conns connections; request body $body bytes; rates $rates; ${seconds} s windows after ${warmup} s; server on CPUs ${server_cpus:-any}"

results="$out/results.txt"
: >"$results"
read -r -a order <<<"$designs"
for round in $(seq "$rounds"); do
  for rate in $rates; do
    for design in "${order[@]}"; do
      start "$design"
      # Only a ring server installs the SIGUSR1 handler that prints its
      # counters; the signal's default action would end an epoll one.
      stats=()
      if [ "$ring" = 1 ]; then stats=(-s); fi
      line=$(${load_pin[@]+"${load_pin[@]}"} "$out/loadgen" -c "$conns" -r "$rate" -p "$port" -w "$warmup" -d "$seconds" -n "$pid" -b "$bytes" -B "$body" -l "$design" ${stats[@]+"${stats[@]}"})
      if [ "$uring_stats" = 1 ] && [ "$ring" = 1 ]; then line="$line $(uring_fields)"; fi
      stop
      # The ring counters loadgen asked for at the window's two edges.
      enters=$({ grep '^uring-stats signal' "$out/server.log" || true; } | sed -n 's/.* enters=\([0-9]*\).*/\1/p' | tail -2 | tr '\n' ' ')
      windows=$({ grep '^uring-stats signal' "$out/server.log" || true; } | sed -n 's/.* windows=\([0-9]*\).*/\1/p' | tail -2 | tr '\n' ' ')
      e0="" e1="" w0="" w1=""
      read -r e0 e1 <<<"$enters" || true
      read -r w0 w1 <<<"$windows" || true
      echo "round=$round rate=$rate $line enters=$(if [ -n "${e1:-}" ]; then echo $((e1 - e0)); else echo n/a; fi) windows=$(if [ -n "${w1:-}" ]; then echo $((w1 - w0)); else echo n/a; fi)" | tee -a "$results"
    done
  done
  # Rotate the order by one for the next round.
  order=("${order[@]:1}" "${order[0]}")
done

# The summary: per rate and design, the median over rounds of CPU per request,
# p99 and mean, the largest max seen, and starved and lost summed; then each
# design against its copy (the band) and ring against epoll.
node - "$results" <<'EOF'
const fs = require("fs")
const rows = fs.readFileSync(process.argv[2], "utf8").trim().split("\n").map((l) =>
  Object.fromEntries(l.split(" ").map((kv) => kv.split("="))))
// A field loadgen printed as n/a is NaN here, and is left out of the median.
const median = (xs) => {
  const s = xs.filter(Number.isFinite).sort((a, b) => a - b), m = s.length >> 1
  if (s.length === 0) return NaN
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const rates = [...new Set(rows.map((r) => r.rate))]
for (const rate of rates) {
  const by = {}
  for (const r of rows.filter((r) => r.rate === rate)) (by[r.label] ??= []).push(r)
  console.log(`\nrate ${rate} req/s`)
  console.log("design               runs  rps_med   srv_us_med  enters_req  sleeps_req  req_win  p50_ms_med  p99_ms_med  mean_ms_med  max_ms_max  starved  lost  closed  nobufs_s_med")
  const med = {}
  for (const [d, rs] of Object.entries(by)) {
    const m = (k) => median(rs.map((r) => Number(r[k])))
    const er = median(rs.map((r) => Number(r.enters) / Number(r.answered)))
    med[d] = { srv: m("srv_us"), p99: m("p99_ms"), mean: m("mean_ms") }
    const sum = (k) => rs.reduce((a, r) => a + Number(r[k]), 0)
    const mx = Math.max(...rs.map((r) => Number(r.max_ms)))
    const ers = Number.isFinite(er) ? er.toFixed(3) : "n/a"
    const rw = median(rs.map((r) => Number(r.answered) / Number(r.windows)))
    const rws = Number.isFinite(rw) ? rw.toFixed(1) : "n/a"
    console.log(`${d.padEnd(20)} ${String(rs.length).padStart(4)}  ${m("rps").toFixed(0).padStart(7)}  ${med[d].srv.toFixed(2).padStart(10)}  ${ers.padStart(10)}  ${m("sleeps_req").toFixed(3).padStart(10)}  ${rws.padStart(7)}  ${m("p50_ms").toFixed(3).padStart(10)}  ${med[d].p99.toFixed(3).padStart(10)}  ${med[d].mean.toFixed(3).padStart(11)}  ${mx.toFixed(3).padStart(10)}  ${String(sum("starved")).padStart(7)}  ${String(sum("lat_lost")).padStart(4)}  ${String(sum("closed")).padStart(6)}${rs.some((r) => r.nobufs_s !== undefined) ? "  " + m("nobufs_s").toFixed(0).padStart(12) : ""}`)
  }
  const pct = (a, b) => `${(((a - b) / b) * 100).toFixed(1)}%`
  for (const [d, c] of [["ring", "ring-copy"], ["ring-batch", "ring-batch-copy"], ["epoll", "epoll-copy"]]) {
    if (med[d] && med[c]) console.log(`band ${d} vs ${c}: srv_us ${pct(med[c].srv, med[d].srv)}, p99 ${pct(med[c].p99, med[d].p99)}, mean ${pct(med[c].mean, med[d].mean)}`)
  }
  // A suffixed batch design is set against ring and against the reference
  // runtime at the same window.
  const pairs = [["ring", "epoll"], ["ring-batch", "ring"], ["ref-batch", "ref"], ["ring-batch", "ref-batch"]]
  for (const d of Object.keys(med).filter((d) => d.startsWith("ring-batch@")))
    pairs.push([d, "ring"], [d, d.replace("ring-batch@", "ref-batch@")])
  for (const [a, b] of pairs) {
    if (med[a] && med[b]) console.log(`${a} vs ${b}: srv_us ${pct(med[a].srv, med[b].srv)}, p99 ${pct(med[a].p99, med[b].p99)}, mean ${pct(med[a].mean, med[b].mean)}`)
  }
}
EOF
