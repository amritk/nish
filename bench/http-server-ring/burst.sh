#!/usr/bin/env bash
# The connection-burst measurement beside run.sh's steady one: what the same
# server pays per event while connections arrive fast, against what it pays
# once they are up. bench/http-server-ring/server.ts serves the same route
# as run.sh's; loadgen -k opens --conns keep-alive connections at a fixed
# --cps connects a second, each sending one request the moment it is up and
# then idling, as a client of a ramp does, and once every connection has
# answered it offers --rate requests a second over them for the steady
# window. Every round runs every design, in an order rotated by one each
# round:
#
#   ring-wide  the listener on io_uring slots with NET_LISTEN_RING_WIDE
#              (`tcpListenFlags` flags 8 | 16), up to 65,536 slots a ring
#   ring       NET_LISTEN_RING alone, a narrow ring
#   epoll      flag 0: the descriptor fallback
#
#   bash bench/http-server-ring/burst.sh                     # 50,000 at 5,000/s, 3 rounds
#   bash bench/http-server-ring/burst.sh --conns 200000 --cps 20000 --rounds 1 --designs ring-wide
#   bash bench/http-server-ring/burst.sh --nofile 2000 --designs ring-wide   # several rings
#
# A ring holds up to RLIMIT_NOFILE slots (the fixed-file table's cap), and
# at most 65,536 wide or 16,384 narrow; a set opens another ring when the one
# taking connections is full, so --conns above that, or a --nofile below it,
# runs the set on several rings. epoll holds a descriptor a connection, so
# above the descriptor limit it cannot hold them all: the accept queue
# overflows and the burst no longer runs at --cps. Compare it at --conns
# under the limit.
#
# Per design, the summary gives the medians over rounds of the burst's and
# the steady window's server CPU per event (an accepted connection's first
# answer in the burst, an answer in the steady window), split into user and
# system time (/proc/<pid>/stat, so tick-grained: read the copy-free band
# from the spread over rounds), minor faults per event, and the accept
# queue's deepest and mean length, overflows and the burst's latency from
# connect() to first answer. With perf on the PATH (or PERF naming one),
# each window also runs `perf stat` on the server, its counters switched on
# and off at the window's edges, and the summary adds its task-clock per
# event, io_uring_enter calls, io_uring completions and accept SQEs
# submitted per event, and context switches per event; on
# epoll the io_uring counts are 0. gen_lag_ms is how far loadgen fell behind
# its connect schedule: a burst whose generator lagged was paced by the
# generator, not the server, and its rate is not --cps.
#
# The server runs on --server-cpus (default 0) and the load on the other
# cores. On loopback the server's half of each handshake (SYN, the final
# ACK, the child socket) runs in softirq on the CPU that sent the packet,
# the client's, so the server's CPU here holds less of it than a server
# with remote clients pays, where it all lands on the CPUs taking the NIC's
# interrupts: cpu_softirq_us in loadgen's lines is the server CPU's share.
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
compiler_path="$root/build/nish"
rounds=3
conns=50000
cps=5000
rate=5000
seconds=10
designs="ring-wide ring epoll"
server_cpus=0
nofile=""
out="${TMPDIR:-/tmp}/http-server-ring-burst"
while [ $# -gt 0 ]; do
  case "$1" in
  --rounds) rounds="$2"; shift ;;
  --conns) conns="$2"; shift ;;
  --cps) cps="$2"; shift ;;
  --rate) rate="$2"; shift ;;
  --seconds) seconds="$2"; shift ;;
  --designs) designs="$2"; shift ;;
  --server-cpus) server_cpus="$2"; shift ;;
  --nofile) nofile="$2"; shift ;;
  --compiler) compiler_path="$2"; shift ;;
  --out) out="$2"; shift ;;
  *)
    echo "usage: burst.sh [--rounds N] [--conns C] [--cps N] [--rate R] [--seconds S] [--designs \"D ...\"] [--server-cpus LIST] [--nofile N] [--compiler nish] [--out DIR]" >&2
    exit 2
    ;;
  esac
  shift
done
slots=$((conns + 1024))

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
# The server CPU loadgen reads busy and softirq time for: the first listed,
# and none for an unpinned server, whose CPU is not known.
cpu_arg=()
if [ -n "$server_cpus" ]; then cpu_arg=(-C "$(echo "$server_cpus" | sed 's/[,-].*//')"); fi
perf_bin="${PERF:-$(command -v perf || true)}"
# A distribution's perf wrapper with no build for the running kernel only
# warns: count without it.
if [ -n "$perf_bin" ] && ! "$perf_bin" --version >/dev/null 2>&1; then perf_bin=""; fi

mkdir -p "$out"
gcc -O2 -Wall -Wextra -o "$out/loadgen" "$root/bench/http-server-ring/loadgen.c"
# A bench program builds the way the suite builds its cases
# (`scripts/nish-compiler.sh` -> `nish_allow_panics`).
. "$root/scripts/nish-compiler.sh"
nish_compiler "$compiler_path"
nish_allow_panics "${compiler[@]}"
# shellcheck disable=SC2154 # nish_allow_panics sets allow_panics
if ! "${compiler[@]}" ${allow_panics[@]+"${allow_panics[@]}"} "$root/bench/http-server-ring/server.ts" --link "$out/server" >"$out/build.log" 2>&1; then
  cat "$out/build.log" >&2
  exit 1
fi

port=$((20000 + RANDOM % 20000))
pid=""
cleanup() { if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; fi; }
trap cleanup EXIT

# Starts design $1's server on a fresh port; sets pid, port and ring.
start() {
  local arg
  case "$1" in
  ring-wide) arg=2 ring=1 ;;
  ring) arg=1 ring=1 ;;
  epoll) arg=0 ring=0 ;;
  *) echo "burst.sh: unknown design $1" >&2; exit 2 ;;
  esac
  port=$((port + 1))
  (
    if [ -n "$nofile" ]; then ulimit -n "$nofile"; fi
    exec ${srv_pin[@]+"${srv_pin[@]}"} "$out/server" "$port" "$slots" "$arg"
  ) >"$out/server.log" 2>&1 &
  pid=$!
  for _ in $(seq 100); do
    if grep -q '^listening' "$out/server.log"; then break; fi
    sleep 0.05
  done
  if ! grep -q "^listening $port rings $ring\$" "$out/server.log"; then
    echo "burst.sh: $1 did not start as asked: $(cat "$out/server.log")" >&2
    exit 1
  fi
}
stop() {
  kill "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
  pid=""
}

# One answer to the route, for its length, as run.sh reads it.
start epoll
exec 3<>"/dev/tcp/127.0.0.1/$port"
printf 'GET /baseline11?a=1&b=2 HTTP/1.1\r\nHost: 127.0.0.1:8080\r\n\r\n' >&3
timeout 1 cat <&3 >"$out/response" || true
exec 3>&-
stop
bytes=$(wc -c <"$out/response")
if ! head -1 "$out/response" | grep -q '^HTTP/1.1 200'; then
  echo "burst.sh: the route did not answer 200:" >&2
  cat -A "$out/response" >&2
  exit 1
fi
echo "# $conns connections at $cps/s, then $rate req/s for ${seconds} s; response $bytes bytes; server on CPUs ${server_cpus:-any}${nofile:+, RLIMIT_NOFILE $nofile}; perf ${perf_bin:-none}"

results="$out/results.txt"
: >"$results"
read -r -a order <<<"$designs"
for round in $(seq "$rounds"); do
  for design in "${order[@]}"; do
    start "$design"
    rm -f "$out/perf.burst" "$out/perf.steady"
    LOADGEN_PERF="$perf_bin" LOADGEN_PERF_OUT="$out/perf" ${load_pin[@]+"${load_pin[@]}"} "$out/loadgen" \
      -c "$conns" -k "$cps" -r "$rate" -p "$port" -w 1 -d "$seconds" -n "$pid" ${cpu_arg[@]+"${cpu_arg[@]}"} -b "$bytes" \
      -l "$design" >"$out/loadgen.out"
    stop
    # perf's counts for a window, as key=value: the event's name, its count.
    perf_kv() {
      if [ -s "$1" ]; then
        awk -F, '$1 ~ /^[0-9.]+$/ { n = $3; sub(/.*:/, "", n); printf " perf_%s=%s", n, $1 }' "$1"
      fi
    }
    echo "round=$round $(grep 'phase=burst' "$out/loadgen.out")$(perf_kv "$out/perf.burst")" | tee -a "$results"
    echo "round=$round phase=steady $(grep -v 'phase=burst' "$out/loadgen.out" | head -1)$(perf_kv "$out/perf.steady")" | tee -a "$results"
  done
  order=("${order[@]:1}" "${order[0]}")
done

# The summary: per design and phase, medians over rounds. An event is an
# accepted connection's first answer in the burst and an answer in the
# steady window; perf's task-clock is in milliseconds.
node - "$results" <<'EOF'
const fs = require("fs")
const rows = fs.readFileSync(process.argv[2], "utf8").trim().split("\n").map((l) =>
  Object.fromEntries(l.split(" ").filter((kv) => kv.includes("=")).map((kv) => kv.split("="))))
const median = (xs) => {
  const s = xs.filter(Number.isFinite).sort((a, b) => a - b), m = s.length >> 1
  if (s.length === 0) return NaN
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const f = (v, d) => (Number.isFinite(v) ? v.toFixed(d) : "n/a")
console.log("\ndesign     phase   runs  srv_us  user_us  sys_us  tc_us  enters  cqes  accept_sqes  cs     minflt  q_max  overflows  p50_ms  p99_ms  gen_lag_ms")
const by = {}
for (const r of rows) (by[`${r.label} ${r.phase}`] ??= []).push(r)
for (const [k, rs] of Object.entries(by)) {
  const [label, phase] = k.split(" ")
  const ev = (r) => Number(r.answered)
  const m = (key) => median(rs.map((r) => Number(r[key])))
  const per = (key, scale = 1) => median(rs.map((r) => (Number(r[key]) * scale) / ev(r)))
  const minflt = phase === "burst" ? m("minflt_conn") : m("minflt_req")
  console.log(
    `${label.padEnd(10)} ${phase.padEnd(7)} ${String(rs.length).padStart(4)}  ${f(m("srv_us"), 2).padStart(6)}  ${f(m("srv_user_us"), 2).padStart(7)}  ${f(m("srv_sys_us"), 2).padStart(6)}` +
      `  ${f(per("perf_task-clock", 1000), 2).padStart(5)}  ${f(per("perf_sys_enter_io_uring_enter"), 3).padStart(6)}  ${f(per("perf_io_uring_complete"), 2).padStart(4)}` +
      `  ${f(per("perf_io_uring_submit_req"), 3).padStart(11)}  ${f(per("perf_context-switches"), 3).padStart(5)}  ${f(minflt, 3).padStart(6)}` +
      `  ${phase === "burst" ? f(m("q_max"), 0).padStart(5) : "    -"}  ${phase === "burst" ? f(m("overflows"), 0).padStart(9) : "        -"}` +
      `  ${f(m("p50_ms"), 3).padStart(6)}  ${f(m("p99_ms"), 3).padStart(6)}  ${phase === "burst" ? f(m("gen_lag_ms"), 1).padStart(10) : "         -"}`,
  )
}
EOF
