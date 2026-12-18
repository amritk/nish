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
# the server started (docs/security/net-uring.md, NURING-61), pool_new_win,
# the 8 KiB send records the window allocated (the stats line's pool_new at
# its two edges; NURING-41, NURING-70), and by_submit, by_wait, by_taskrun,
# by_overflow and by_wake, the enters the window made for each cause (the
# summary prints each per request, and pool_new per 1,000 answers). The epoll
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
#
# The per-request cost, each part on its own (the uring-net-cost plan,
# #3189):
#
#   bash bench/http-server-ring/run.sh --conns 10000 --rates 20000 \
#     --designs "ring ring-copy ref" --ref-compiler /base/build/nish --cpu x86-64-v3
#
# user_us_med and sys_us_med split srv_us_med into the server's user and
# system time (/proc/<pid>/stat utime and stime, tick-grained), each over the
# window's answers. enters_req is the io_uring_enter count from the
# runtime's own counter, so a timed window carries no tracer. --cpu LEVEL
# builds every server, the reference's too, for that x86-64 level
# (`nish --cpu`). With --ref-compiler, design ref is the before and ring the
# after of one interleaved run: the `ring vs ref` line sets them side by side.
#
# Before the rounds, every design answers one pipelined identity script (a
# GET, a POST with a body past one receive buffer, a 404 and a GET with
# `Connection: close`), and the run fails unless each design's bytes match
# the reference's (ref when it runs, else the first design) with the Date
# header's value blanked: a cost change that changes an answer is not a
# cost change.
#
# --perf samples each ring design's timed window with `perf record` on the
# server (loadgen's LOADGEN_PERF, switched on and off at the window's
# edges): user-space cycles (one sample every PERF_CYC_PERIOD), instructions
# (every PERF_INST_PERIOD) and cache misses (every PERF_MISS_PERIOD), and
# builds every server with -g, which keeps the symbols and changes no
# instruction. Each over the window's answers: cyc_req, inst_req and
# miss_req are the whole process's, and ring_cyc_req, ring_inst_req and
# ring_miss_req those of the ring layer, the samples whose function is one
# of runtime-net.c's or runtime-uring.c's on the ring path (RING_SYMS: the
# readiness loop, the reap and dispatch inlined into it, and the slot reads
# and writes; libc's memcpy is not among them). The summary gives each
# one's median (lowest to highest), its band and ring vs ref. The ring
# layer's figures are the ones a per-completion cut moves: the whole
# process's also count the program, and its spin between requests.
# --wide opens every ring design's listener with NET_LISTEN_RING_WIDE
# (65,536 slots a ring rather than 16,384), as a server of 100,000 or more
# connections does:
#
#   bash bench/http-server-ring/run.sh --conns 100000 --rates 30000 --wide --perf \
#     --designs "ring ring-copy ref" --ref-compiler /base/build/nish --cpu x86-64-v3 --no-syscalls
#
# --perf also samples dTLB-load-misses (every PERF_TLB_PERIOD): tlb_req for
# the whole process and ring_tlb_req for the ring layer, each over the
# window's answers, the loads that missed the first-level data TLB.
#
# Every window also reads the server's /proc/<pid>/smaps_rollup as it ends:
# rss_kb, its resident memory, and thp_kb, the part of it on transparent
# huge pages (AnonHugePages). --thp MODE runs every server as a machine whose
# /sys/kernel/mm/transparent_hugepage/enabled says MODE does (thp.c here:
# PR_SET_THP_DISABLE, the server process's own setting, nothing
# system-wide): `madvise`, as Ubuntu 24.04 ships, gives huge pages only to
# ranges advised MADV_HUGEPAGE (Linux 6.18 or later); `never` gives none.
# Without it the server runs in this machine's own mode, which a desktop
# set to `always` makes huge-page backed wherever a 2 MiB range fits:
#
#   bash bench/http-server-ring/run.sh --conns 250000 --rates 30000 --wide --perf --thp madvise \
#     --designs "ring ring-copy ref" --ref-compiler /base/build/nish --cpu x86-64-v3 --no-syscalls
#
# ring-eager and ring-off are ring run with NISH_HUGE_PAGES=eager and
# NISH_HUGE_PAGES=0 (runtime-uring.c, `nish_huge_alloc`): every large table
# advised first and committed after, and none on huge pages, as before 0.70.
# Each window also reads the server's /proc/<pid>/smaps as it ends:
# hg_mib, the mappings advised MADV_HUGEPAGE, and hg_cold_mib, the part of
# them not resident, where a fault compacts memory for a huge page under
# THP defrag `madvise`.
#
# After the rounds, unless --no-syscalls, each ring design serves one more
# window under `strace -f`, never timed, and the syscalls table counts every
# system call the server made between loadgen's two SIGUSR1 marks, per
# answer: syscalls_req for all of them, uring_req for io_uring_enter alone,
# enters_req the counter over the same window (uring_req matching it is the
# check that the counter counts every enter), and the six most frequent
# calls. strace slows the server, so a traced window batches less and its
# figures are its own, not the timed rows'. Epoll designs get n/a there: the
# window's edges are SIGUSR1, which ends an epoll server.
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
cpu=""
syscalls=1
body=0
uring_stats=0
perf=0
wide=0
thp=""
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
  --cpu) cpu="$2"; shift ;;
  --no-syscalls) syscalls=0 ;;
  --out) out="$2"; shift ;;
  --body) body="$2"; shift ;;
  --uring-stats) uring_stats=1 ;;
  --perf) perf=1 ;;
  --wide) wide=1 ;;
  --thp) thp="$2"; shift ;;
  *)
    echo "usage: run.sh [--quick] [--rounds N] [--rates \"R ...\"] [--seconds S] [--warmup S] [--conns C] [--designs \"D ...\"] [--server-cpus LIST] [--body N] [--uring-stats] [--perf] [--wide] [--thp never|madvise|system] [--no-syscalls] [--cpu LEVEL] [--compiler nish] [--batch \"MIN US\"] [--ref-compiler nish] [--out DIR]" >&2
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

perf_bin=""
PERF_CYC_PERIOD=100000
PERF_INST_PERIOD=200000
PERF_MISS_PERIOD=1000
PERF_TLB_PERIOD=1000
# The ring layer's functions (--perf), by name: runtime-net.c's ring path
# and every function of runtime-uring.c that LTO leaves out of line.
RING_SYMS='^(nr_[a-z_0-9]+|ur_[a-z_0-9]+|nish_uring_[a-z_0-9]+|nish_net_(read|write)|nish_poll_wait[a-z_0-9]*)$'
if [ "$perf" = 1 ]; then
  perf_bin="$(command -v perf || true)"
  if [ -z "$perf_bin" ]; then
    echo "run.sh: --perf needs perf on the PATH" >&2
    exit 2
  fi
fi
if [ "$syscalls" = 1 ] && ! command -v strace >/dev/null; then
  echo "run.sh: the syscall count needs strace; install it or pass --no-syscalls" >&2
  exit 2
fi
mkdir -p "$out"
gcc -O2 -Wall -Wextra -o "$out/loadgen" "$root/bench/http-server-ring/loadgen.c"
thp_run=()
case "$thp" in
"") ;;
never | madvise | system)
  gcc -O2 -Wall -Wextra -o "$out/thp" "$root/bench/http-server-ring/thp.c"
  thp_run=("$out/thp" "$thp")
  # A kernel before 6.18 refuses madvise's flag: fail here, not per window.
  "${thp_run[@]}" true
  ;;
*)
  echo "run.sh: --thp takes never, madvise or system: $thp" >&2
  exit 2
  ;;
esac
# A bench program builds the way the suite builds its cases
# (`scripts/nish-compiler.sh` -> `nish_allow_panics`).
. "$root/scripts/nish-compiler.sh"
# --cpu reaches every build, the reference's too, so a before/after sets
# two runtimes at the same CPU level.
# Builds server.ts with compiler $1 into $2.
build() {
  nish_compiler "$1"
  nish_allow_panics "${compiler[@]}"
  # shellcheck disable=SC2154 # nish_allow_panics sets allow_panics
  local g=()
  if [ "$perf" = 1 ]; then g=(-g); fi
  "${compiler[@]}" ${allow_panics[@]+"${allow_panics[@]}"} ${cpu:+--cpu "$cpu"} ${g[@]+"${g[@]}"} "$root/bench/http-server-ring/server.ts" --link "$2" >/dev/null
}
build "$compiler_path" "$out/server"
cp "$out/server" "$out/server-copy"
cmp "$out/server" "$out/server-copy"
if [ -n "$ref_compiler" ]; then build "$ref_compiler" "$out/server-ref"; fi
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
  local bin="$out/server" extra=() these=("${batch_args[@]}") base="$1" hp=()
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
  ring-eager) ring=1 hp=(NISH_HUGE_PAGES=eager) ;;
  ring-off) ring=1 hp=(NISH_HUGE_PAGES=0) ;;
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
  # The server's third argument: 2 is a ring listener with
  # NET_LISTEN_RING_WIDE, which still reports `rings 1`.
  local mode="$ring"
  if [ "$ring" = 1 ] && [ "$wide" = 1 ]; then mode=2; fi
  NISH_URING_STATS=1 ${srv_pin[@]+"${srv_pin[@]}"} ${thp_run[@]+"${thp_run[@]}"} env ${hp[@]+"${hp[@]}"} "$bin" "$port" "$slots" "$mode" ${extra[@]+"${extra[@]}"} >"$out/server.log" 2>&1 &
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
# The two `uring-stats` lines loadgen -U asked for, as nobufs_s,
# parked_peak and pool_new_win, and the two `uring-enters` lines as the window's enters by
# cause (by_submit, by_wait, by_taskrun, by_overflow, by_wake); n/a where the
# server printed fewer or lacks the field.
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
    // The enters by cause over the window, from the uring-enters line printed
    // beside each uring-stats one.
    const en = require("fs").readFileSync(process.argv[1], "utf8").split("\n").filter((l) => l.startsWith("uring-enters signal"))
    const [c, d] = [kv(en[0]), kv(en[1])]
    const by = ["submit", "wait", "taskrun", "overflow", "wake"].map((k) => `by_${k}=${c[k] !== undefined && d[k] !== undefined ? d[k] - c[k] : "n/a"}`)
    // The send records the window allocated (pool_new is a running count).
    const pn = a.pool_new !== undefined && b.pool_new !== undefined ? b.pool_new - a.pool_new : "n/a"
    process.stdout.write(`nobufs_s=${nb} parked_peak=${b.parked_peak ?? "n/a"} pool_new_win=${pn} ${by.join(" ")}`)
  ' "$out/server.log" "$seconds"
}

# The perf samples of the window loadgen line $1 measured, from its
# `perf record` file, each over the window's answers: cyc_req, inst_req and
# miss_req for the whole process, ring_cyc_req, ring_inst_req and
# ring_miss_req for RING_SYMS' functions; n/a for an event with no samples,
# and all six n/a for a window perf did not record (loadgen says so).
perf_fields() {
  if [ ! -s "$out/perf.steady" ]; then
    echo "cyc_req=n/a inst_req=n/a miss_req=n/a tlb_req=n/a ring_cyc_req=n/a ring_inst_req=n/a ring_miss_req=n/a ring_tlb_req=n/a"
    return 0
  fi
  { "$perf_bin" report -i "$out/perf.steady" --stdio -n --sort sym --percent-limit 0 2>/dev/null |
    node -e '
      const [line, cycP, instP, missP, tlbP, re] = process.argv.slice(1)
      const kv = Object.fromEntries(line.split(" ").map((t) => t.split("=")))
      const answered = Number(kv.answered)
      const ring = new RegExp(re)
      const tot = {}, sub = {}
      let ev = ""
      for (const l of require("fs").readFileSync(0, "utf8").split("\n")) {
        const h = /^# Samples: .* of event .(cycles|instructions|cache-misses|dTLB-load-misses)\//.exec(l)
        if (h) { ev = h[1]; tot[ev] = 0; sub[ev] = 0; continue }
        const m = /^\s+[0-9.]+%\s+([0-9]+)\s+\[[.k]\]\s+(\S+)/.exec(l)
        if (!m || !ev) continue
        tot[ev] += Number(m[1])
        if (ring.test(m[2])) sub[ev] += Number(m[1])
      }
      const period = { cycles: Number(cycP), instructions: Number(instP), "cache-misses": Number(missP), "dTLB-load-misses": Number(tlbP) }
      // A dTLB figure is a few a request, so it keeps two decimals.
      const per = (t, e) => (t[e] !== undefined && answered > 0 ? ((t[e] * period[e]) / answered).toFixed(e === "dTLB-load-misses" ? 2 : 1) : "n/a")
      process.stdout.write(`cyc_req=${per(tot, "cycles")} inst_req=${per(tot, "instructions")} miss_req=${per(tot, "cache-misses")} tlb_req=${per(tot, "dTLB-load-misses")} ` +
        `ring_cyc_req=${per(sub, "cycles")} ring_inst_req=${per(sub, "instructions")} ring_miss_req=${per(sub, "cache-misses")} ring_tlb_req=${per(sub, "dTLB-load-misses")}`)
    ' "$1" "$PERF_CYC_PERIOD" "$PERF_INST_PERIOD" "$PERF_MISS_PERIOD" "$PERF_TLB_PERIOD" "$RING_SYMS"; } || true
}

# The server's resident memory as the window ends, and the part of it on
# transparent huge pages, in KiB: rss_kb and thp_kb, n/a where the server
# has gone.
mem_fields() {
  local f="/proc/$pid/smaps_rollup" rss thp_kb
  rss=$(sed -n 's/^Rss:[[:space:]]*\([0-9]*\) kB/\1/p' "$f" 2>/dev/null || true)
  thp_kb=$(sed -n 's/^AnonHugePages:[[:space:]]*\([0-9]*\) kB/\1/p' "$f" 2>/dev/null || true)
  # hg_kb and hg_cold_kb: the mappings advised MADV_HUGEPAGE (VmFlags hg), and
  # the part of them not yet resident; n/a where the server has gone (gawk runs
  # END on a file it cannot open, so END prints only after a line was read).
  local hg hg_kb=n/a hg_cold_kb=n/a
  hg=$(awk '/^[0-9a-f]+-[0-9a-f]+ /{if (adv) {s+=size; c+=size-rss}; adv=0; next} /^Size:/{size=$2} /^Rss:/{rss=$2} /^VmFlags:/{adv=/ hg/} END{if (!NR) exit; if (adv) {s+=size; c+=size-rss}; printf "%d %d", s, c}' "/proc/$pid/smaps" 2>/dev/null || true)
  if [ -n "$hg" ]; then hg_kb=${hg% *} hg_cold_kb=${hg#* }; fi
  echo "rss_kb=${rss:-n/a} thp_kb=${thp_kb:-n/a} hg_kb=$hg_kb hg_cold_kb=$hg_cold_kb"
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
echo "# response: $bytes bytes; $conns connections; request body $body bytes; rates $rates; ${seconds} s windows after ${warmup} s; server on CPUs ${server_cpus:-any}; cpu ${cpu:-baseline}"

# Byte identity: one keep-alive connection sends a fixed script, pipelined
# in one write (the route's GET, a POST whose body spans several 2 KiB
# receive buffers, an unknown path's 404, and a GET that asks to close), and
# each design's answers, with the Date header's value blanked, must equal
# the reference's byte for byte: ref when --designs runs it, else the first
# design. A cut that changes what a design sends fails the run here, before
# any timing.
ident_body=$((body > 5000 ? body : 5000))
{
  printf 'GET /baseline11?a=1&b=2 HTTP/1.1\r\nHost: 127.0.0.1:8080\r\n\r\n'
  printf 'POST /baseline11?a=3&b=4 HTTP/1.1\r\nHost: 127.0.0.1:8080\r\nContent-Length: %d\r\n\r\n' "$ident_body"
  head -c "$ident_body" /dev/zero | tr '\0' 0
  printf 'GET /missing HTTP/1.1\r\nHost: 127.0.0.1:8080\r\n\r\n'
  printf 'GET /baseline11?a=5&b=6 HTTP/1.1\r\nHost: 127.0.0.1:8080\r\nConnection: close\r\n\r\n'
} >"$out/ident.req"
read -r -a order <<<"$designs"
ident_ref="${order[0]}"
if [[ " $designs " == *" ref "* ]]; then ident_ref=ref; fi
for design in "${order[@]}"; do
  start "$design"
  exec 3<>"/dev/tcp/127.0.0.1/$port"
  cat "$out/ident.req" >&3
  timeout 5 cat <&3 | sed 's/^Date: [^\r]*/Date: -/' >"$out/ident.$design" || true
  exec 3>&-
  stop
  if [ "$(grep -o 'HTTP/1.1 [0-9][0-9][0-9] ' "$out/ident.$design" | wc -l)" -ne 4 ]; then
    echo "run.sh: $design did not answer the identity script's 4 requests:" >&2
    cat -A "$out/ident.$design" >&2
    exit 1
  fi
done
for design in "${order[@]}"; do
  if ! cmp -s "$out/ident.$ident_ref" "$out/ident.$design"; then
    echo "run.sh: $design's answers differ from $ident_ref's (Date blanked):" >&2
    diff <(cat -A "$out/ident.$ident_ref") <(cat -A "$out/ident.$design") >&2 || true
    exit 1
  fi
done
echo "# identical: ${order[*]} answer the identity script ($(wc -c <"$out/ident.$ident_ref") bytes) as $ident_ref does"

results="$out/results.txt"
: >"$results"
for round in $(seq "$rounds"); do
  for rate in $rates; do
    for design in "${order[@]}"; do
      start "$design"
      # Only a ring server installs the SIGUSR1 handler that prints its
      # counters; the signal's default action would end an epoll one.
      stats=()
      if [ "$ring" = 1 ]; then stats=(-s); fi
      penv=()
      if [ "$perf" = 1 ]; then
        rm -f "$out/perf.steady"
        penv=(env LOADGEN_PERF="$perf_bin" LOADGEN_PERF_OUT="$out/perf" LOADGEN_PERF_RECORD=1
          LOADGEN_PERF_EVENTS="cycles/period=$PERF_CYC_PERIOD/u,instructions/period=$PERF_INST_PERIOD/u,cache-misses/period=$PERF_MISS_PERIOD/u,dTLB-load-misses/period=$PERF_TLB_PERIOD/u")
      fi
      line=$(${penv[@]+"${penv[@]}"} ${load_pin[@]+"${load_pin[@]}"} "$out/loadgen" -c "$conns" -r "$rate" -p "$port" -w "$warmup" -d "$seconds" -n "$pid" -b "$bytes" -B "$body" -l "$design" ${stats[@]+"${stats[@]}"})
      if [ "$uring_stats" = 1 ] && [ "$ring" = 1 ]; then line="$line $(uring_fields)"; fi
      line="$line $(mem_fields)"
      if [ "$perf" = 1 ]; then
        line="$line $(perf_fields "$line")"
        # Kept for `perf report` by function: perf.<design>.<round>.data.
        if [ -f "$out/perf.steady" ]; then mv "$out/perf.steady" "$out/perf.$design.$round.data"; fi
      fi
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

# The syscall count: after the timed rounds, one more window per design and
# rate with the server under `strace -f`, never inside a timed round (strace
# stops the server at every syscall). loadgen -s signals the server at the
# window's two edges, strace logs both signals, and every syscall line
# between them counts: syscalls_req is their number over the window's
# answers, uring_req the io_uring_enter lines among them, and enters_req the
# runtime's own enters counter over the same window, which uring_req
# cross-checks. A design that is not on a ring is not signalled (SIGUSR1
# would end it), so it has no window edges and prints n/a.
counts="$out/syscalls.txt"
: >"$counts"
if [ "$syscalls" = 1 ]; then
  for rate in $rates; do
    for design in "${order[@]}"; do
      start "$design"
      if [ "$ring" != 1 ]; then
        stop
        echo "label=$design rate=$rate syscalls_req=n/a" | tee -a "$counts"
        continue
      fi
      strace -f -qq -o "$out/strace.log" -p "$pid" &
      spid=$!
      for _ in $(seq 100); do
        if [ "$(sed -n 's/^TracerPid:[[:space:]]*//p' "/proc/$pid/status")" != 0 ]; then break; fi
        sleep 0.05
      done
      line=$(${load_pin[@]+"${load_pin[@]}"} "$out/loadgen" -c "$conns" -r "$rate" -p "$port" -w "$warmup" -d "$seconds" -n "$pid" -b "$bytes" -B "$body" -l "$design" -s)
      stop
      wait "$spid" 2>/dev/null || true
      enters=$({ grep '^uring-stats signal' "$out/server.log" || true; } | sed -n 's/.* enters=\([0-9]*\).*/\1/p' | tail -2 | tr '\n' ' ')
      node -e '
        const [log, line, enters] = process.argv.slice(1)
        const kv = Object.fromEntries(line.split(" ").map((t) => t.split("=")))
        const answered = Number(kv.answered)
        // A line is `<pid> name(args) = ret`, or the two halves of a call
        // another thread interrupted: `name(args <unfinished ...>` counts
        // and `<... name resumed>` does not.
        const by = new Map()
        let edges = 0
        for (const l of require("fs").readFileSync(log, "utf8").split(/\n/)) {
          const body = l.replace(/^\d+\s+/, "")
          if (body.startsWith("--- SIGUSR1")) { edges++; continue }
          if (edges !== 1 || body.startsWith("<...") || body.startsWith("+++") || body.startsWith("---")) continue
          const m = /^([a-z0-9_]+)\(/.exec(body)
          if (m) by.set(m[1], (by.get(m[1]) ?? 0) + 1)
        }
        const [e0, e1] = enters.trim().split(" ").map(Number)
        const per = (n) => (n / answered).toFixed(3)
        const all = [...by.values()].reduce((a, b) => a + b, 0)
        const top = [...by].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k}:${per(n)}`).join(",")
        const ok = edges >= 2 && answered > 0
        process.stdout.write(`label=${kv.label} rate=${process.argv[4]} answered=${kv.answered} syscalls_req=${ok ? per(all) : "n/a"} uring_req=${ok ? per(by.get("io_uring_enter") ?? 0) : "n/a"} enters_req=${ok && Number.isFinite(e1) ? per(e1 - e0) : "n/a"} by=${ok ? top : "n/a"}\n`)
      ' "$out/strace.log" "$line" "$enters" "$rate" | tee -a "$counts"
    done
  done
fi

# The summary: per rate and design, the median over rounds of CPU per request,
# p99 and mean, the largest max seen, and starved and lost summed; then each
# design against its copy (the band) and ring against epoll.
node - "$results" "$counts" <<'EOF'
const fs = require("fs")
const parse = (path) => fs.readFileSync(path, "utf8").trim().split("\n").filter(Boolean).map((l) =>
  Object.fromEntries(l.split(" ").map((kv) => kv.split("="))))
const rows = parse(process.argv[2])
const counted = parse(process.argv[3])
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
  console.log("design               runs  rps_med   srv_us_med  user_us_med  sys_us_med  enters_req  sleeps_req  req_win  p50_ms_med  p99_ms_med  mean_ms_med  max_ms_max  starved  lost  closed  nobufs_s_med")
  const med = {}
  for (const [d, rs] of Object.entries(by)) {
    const m = (k) => median(rs.map((r) => Number(r[k])))
    const er = median(rs.map((r) => Number(r.enters) / Number(r.answered)))
    med[d] = { srv: m("srv_us"), user: m("srv_user_us"), sys: m("srv_sys_us"), p99: m("p99_ms"), mean: m("mean_ms"), inst: m("inst_req"), cyc: m("cyc_req"), miss: m("miss_req"), rcyc: m("ring_cyc_req"), rinst: m("ring_inst_req"), rmiss: m("ring_miss_req"), tlb: m("tlb_req"), rtlb: m("ring_tlb_req") }
    const sum = (k) => rs.reduce((a, r) => a + Number(r[k]), 0)
    const mx = Math.max(...rs.map((r) => Number(r.max_ms)))
    const ers = Number.isFinite(er) ? er.toFixed(3) : "n/a"
    const rw = median(rs.map((r) => Number(r.answered) / Number(r.windows)))
    const rws = Number.isFinite(rw) ? rw.toFixed(1) : "n/a"
    console.log(`${d.padEnd(20)} ${String(rs.length).padStart(4)}  ${m("rps").toFixed(0).padStart(7)}  ${med[d].srv.toFixed(2).padStart(10)}  ${med[d].user.toFixed(2).padStart(11)}  ${med[d].sys.toFixed(2).padStart(10)}  ${ers.padStart(10)}  ${m("sleeps_req").toFixed(3).padStart(10)}  ${rws.padStart(7)}  ${m("p50_ms").toFixed(3).padStart(10)}  ${med[d].p99.toFixed(3).padStart(10)}  ${med[d].mean.toFixed(3).padStart(11)}  ${mx.toFixed(3).padStart(10)}  ${String(sum("starved")).padStart(7)}  ${String(sum("lat_lost")).padStart(4)}  ${String(sum("closed")).padStart(6)}${rs.some((r) => r.nobufs_s !== undefined) ? "  " + m("nobufs_s").toFixed(0).padStart(12) : ""}`)
  }
  // With --uring-stats, each design's enters per request by cause.
  for (const [d, rs] of Object.entries(by)) {
    if (!rs.some((r) => r.by_submit !== undefined)) continue
    const per = (k) => median(rs.map((r) => Number(r[k]) / Number(r.answered)))
    console.log(`enters_by ${d}: ${["submit", "wait", "taskrun", "overflow", "wake"].map((k) => `${k} ${per("by_" + k).toFixed(4)}`).join(", ")} per request`)
  }
  // With --uring-stats, the send records each design's window allocated:
  // the median over rounds (lowest to highest), and per 1,000 answers.
  for (const [d, rs] of Object.entries(by)) {
    const xs = rs.map((r) => Number(r.pool_new_win)).filter(Number.isFinite)
    if (xs.length === 0) continue
    const k = median(rs.map((r) => (Number(r.pool_new_win) * 1000) / Number(r.answered)).filter(Number.isFinite))
    console.log(`pool_new ${d}: ${median(xs)} (${Math.min(...xs)}..${Math.max(...xs)}) in the window, ${k.toFixed(3)} per 1,000 answers`)
  }
  // The spread over rounds of each design's user and sys µs per request,
  // lowest to highest: what one round can move by on its own.
  for (const [d, rs] of Object.entries(by)) {
    const span = (k) => {
      const xs = rs.map((r) => Number(r[k])).filter(Number.isFinite)
      return `${Math.min(...xs).toFixed(2)}..${Math.max(...xs).toFixed(2)}`
    }
    if (rs.length > 1) console.log(`spread ${d}: srv_us ${span("srv_us")}, user_us ${span("srv_user_us")}, sys_us ${span("srv_sys_us")}`)
  }
  // With --perf, each design's user-space counters a request: the median
  // over rounds (lowest to highest).
  for (const [d, rs] of Object.entries(by)) {
    if (!rs.some((r) => r.inst_req !== undefined)) continue
    const one = (k) => {
      const xs = rs.map((r) => Number(r[k])).filter(Number.isFinite)
      if (xs.length === 0) return "n/a"
      const d = k.endsWith("tlb_req") ? 2 : 1
      return `${median(xs).toFixed(d)} (${Math.min(...xs).toFixed(d)}..${Math.max(...xs).toFixed(d)})`
    }
    console.log(`perf ${d}: cyc_req ${one("cyc_req")}, inst_req ${one("inst_req")}, miss_req ${one("miss_req")}, tlb_req ${one("tlb_req")}`)
    console.log(`perf ${d} ring layer: ring_cyc_req ${one("ring_cyc_req")}, ring_inst_req ${one("ring_inst_req")}, ring_miss_req ${one("ring_miss_req")}, ring_tlb_req ${one("ring_tlb_req")}`)
  }
  // Each design's memory as its windows ended, in MiB: the median over
  // rounds (lowest to highest).
  for (const [d, rs] of Object.entries(by)) {
    const mib = (k) => {
      const xs = rs.map((r) => Number(r[k]) / 1024).filter(Number.isFinite)
      if (xs.length === 0) return "n/a"
      return `${median(xs).toFixed(1)} (${Math.min(...xs).toFixed(1)}..${Math.max(...xs).toFixed(1)})`
    }
    console.log(`mem ${d}: rss_mib ${mib("rss_kb")}, thp_mib ${mib("thp_kb")}, hg_mib ${mib("hg_kb")}, hg_cold_mib ${mib("hg_cold_kb")}`)
  }
  const pct = (a, b) => `${(((a - b) / b) * 100).toFixed(1)}%`
  const cmp = (a, b) =>
    `srv_us ${pct(a.srv, b.srv)}, user_us ${pct(a.user, b.user)}, sys_us ${pct(a.sys, b.sys)}, p99 ${pct(a.p99, b.p99)}, mean ${pct(a.mean, b.mean)}` +
    (Number.isFinite(a.inst) && Number.isFinite(b.inst) ? `, cyc_req ${pct(a.cyc, b.cyc)}, inst_req ${pct(a.inst, b.inst)}, miss_req ${pct(a.miss, b.miss)}, ring_cyc_req ${pct(a.rcyc, b.rcyc)}, ring_inst_req ${pct(a.rinst, b.rinst)}, ring_miss_req ${pct(a.rmiss, b.rmiss)}, tlb_req ${pct(a.tlb, b.tlb)}, ring_tlb_req ${pct(a.rtlb, b.rtlb)}` : "")
  for (const [d, c] of [["ring", "ring-copy"], ["ring-batch", "ring-batch-copy"], ["epoll", "epoll-copy"]]) {
    if (med[d] && med[c]) console.log(`band ${d} vs ${c}: ${cmp(med[c], med[d])}`)
  }
  // A suffixed batch design is set against ring and against the reference
  // runtime at the same window.
  const pairs = [["ring", "epoll"], ["ring", "ref"], ["ring-eager", "ref"], ["ring-off", "ref"], ["ring", "ring-off"], ["ring-batch", "ring"], ["ref-batch", "ref"], ["ring-batch", "ref-batch"]]
  for (const d of Object.keys(med).filter((d) => d.startsWith("ring-batch@")))
    pairs.push([d, "ring"], [d, d.replace("ring-batch@", "ref-batch@")])
  for (const [a, b] of pairs) {
    if (med[a] && med[b]) console.log(`${a} vs ${b}: ${cmp(med[a], med[b])}`)
  }
  const these = counted.filter((r) => r.rate === rate)
  if (these.length > 0) {
    console.log("syscalls (one window under strace -f after the rounds, not timed)")
    console.log("design               syscalls_req  uring_req  enters_req  by")
    for (const r of these)
      console.log(`${r.label.padEnd(20)} ${String(r.syscalls_req).padStart(12)}  ${String(r.uring_req ?? "n/a").padStart(9)}  ${String(r.enters_req ?? "n/a").padStart(10)}  ${r.by ?? "n/a"}`)
  }
}
EOF
