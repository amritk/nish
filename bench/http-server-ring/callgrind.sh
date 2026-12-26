#!/usr/bin/env bash
# The ring runtime's user-space instructions per request (the ring
# decode-fastpath plan, #2638): bench/http-server-ring/server.ts on an
# io_uring listener (design ring), run under `valgrind --tool=callgrind`,
# answers N1 and then, in a second run, N2 keep-alive requests of
# `GET /baseline11?a=1&b=2` from reqs.c over C connections. Per request is
# `(Ir at N2 - Ir at N1) / (N2 - N1)` (bench/README.md's callgrind method):
# start-up, the connections' accepts and the shutdown cancel out, and what is
# left is what one request retires.
#
#   bash bench/http-server-ring/callgrind.sh                       # build/nish, C 64, N1 2000, N2 22000
#   bash bench/http-server-ring/callgrind.sh --compiler /base/build/nish --conns 64 --n1 2000 --n2 22000
#   bash bench/http-server-ring/callgrind.sh --conns 10000 --n1 20000 --n2 60000 --cpu x86-64-v3
#
# --cpu LEVEL builds the server for that x86-64 level (`nish --cpu`), as
# run.sh --cpu does, so a ranking matches the build run.sh timed.
#
# --resp-body N pads each answer's body to N bytes with leading '0' digits
# (server.ts's <bodyBytes>), so the per-request cost includes sending a larger
# response; left out, the body is the sum's one digit.
#
# --shuffle has reqs.c send and read each round's connections in a new random
# order (the same orders at N1 and N2), so the server reaches its connections'
# state out of slot order; left out, every round goes in connect order, which
# walks the ring's slots in order twice a round. A cache layout can rank
# differently between the two (docs/BENCHMARKS.md, "One record a ring slot").
#
# It prints six lines, each per request:
#   process   every instruction the server retires;
#   runtime   the self cost (its own instructions and what was inlined into
#             it, not its callees') of every function defined in
#             runtime/runtime-net.c or runtime/runtime-uring.c, each listed;
#   runtime+  that, plus the inclusive cost of every call those functions make
#             to code outside the two files (libc's malloc, free and syscall
#             stub), each callee listed: the figure the plan halves.
#   malloc+free  the inclusive cost of every call to malloc, free, calloc,
#             realloc, posix_memalign or aligned_alloc from anywhere in the
#             process (the compiled program included), each listed: part of
#             "process", and of "runtime+" where the runtime is the caller.
#   memcpy    the self cost of glibc's memcpy, memmove and mempcpy and the
#             variants their ifuncs pick (`__memmove_avx_unaligned_erms`),
#             from anywhere in the process, each listed: the copies a receive
#             below NR_VIEW_MIN makes, among others. A copy the compiler
#             inlined as moves is in its caller, not here;
#   top       the --top (default 15) functions of the whole process by self
#             cost, each as `file:function Ir`, where file is the one that
#             defines the function and the cost counts what was inlined into
#             it: the user-space ranking a cost plan works down.
# and then the simulated cache misses, each per request:
#   process-miss  the whole process's D1 read and write misses and LL read
#             and write misses (callgrind's D1mr, D1mw, DLmr and DLmw), as
#             `D1r x D1w x LLr x LLw x`; instruction fetches are left out;
#   runtime-miss  the same four, for the self cost of the functions the
#             `runtime` line lists (callees' misses not counted);
#   top-miss  the --top functions of the whole process by self LL misses
#             (DLmr + DLmw), each as `file:function LL x (LLr x LLw x)`.
# The first line names the D1 and LL caches callgrind modelled. --LL and --D1
# take valgrind's `size,assoc,line_size` (bytes) and size the modelled cache,
# --LL 1048576,16,64 for a 1 MiB, 16-way last level; left out, valgrind
# models the host's. Callgrind models no hardware prefetcher, so a miss here
# is a line the model did not hold, which a CPU's prefetcher may have fetched
# early: a count, not a stall measured on a CPU.
# Callgrind runs with --cache-sim=yes --branch-sim=yes, and each line also
# gives callgrind's cycle estimate, Ir + 10 x (L1 misses + mispredicted
# branches) + 100 x LL misses: a model of a cache and a predictor, not a
# measured cycle count. The server is linked with
# -g, which adds DWARF and keeps the symbols and changes no instruction, so
# callgrind can name each function's file. A link reads `runtime/` from the
# root the compiler's own path implies, so a base side is a compiler copied
# into a checkout of the base (bench/README.md, "Ring runtime instructions per
# request").
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
compiler_path="$root/build/nish"
conns=64
n1=2000
n2=22000
cpu=""
top=15
resp_body=""
shuffle=""
ll=""
d1=""
out="${TMPDIR:-/tmp}/http-server-ring-callgrind"
while [ $# -gt 0 ]; do
  case "$1" in
  --compiler) compiler_path="$2"; shift ;;
  --conns) conns="$2"; shift ;;
  --n1) n1="$2"; shift ;;
  --n2) n2="$2"; shift ;;
  --out) out="$2"; shift ;;
  --cpu) cpu="$2"; shift ;;
  --top) top="$2"; shift ;;
  --resp-body) resp_body="$2"; shift ;;
  --shuffle) shuffle="shuffle" ;;
  --LL) ll="$2"; shift ;;
  --D1) d1="$2"; shift ;;
  *)
    echo "usage: callgrind.sh [--compiler nish] [--conns C] [--n1 N] [--n2 N] [--cpu LEVEL] [--top N] [--resp-body N] [--shuffle] [--LL size,assoc,line] [--D1 size,assoc,line] [--out DIR]" >&2
    exit 2
    ;;
  esac
  shift
done
if [ "$n2" -le "$n1" ]; then
  echo "callgrind.sh: --n2 must be more than --n1" >&2
  exit 2
fi

mkdir -p "$out"
gcc -O2 -Wall -Wextra -o "$out/reqs" "$root/bench/http-server-ring/reqs.c"
. "$root/scripts/nish-compiler.sh"
nish_compiler "$compiler_path"
nish_allow_panics "${compiler[@]}"
# shellcheck disable=SC2154 # nish_allow_panics sets allow_panics
"${compiler[@]}" ${allow_panics[@]+"${allow_panics[@]}"} ${cpu:+--cpu "$cpu"} -g "$root/bench/http-server-ring/server.ts" --link "$out/server" >/dev/null 2>&1

# Below Linux's default ephemeral range (32768-60999), where the load
# generator's own connections can already hold the port (listen -98).
port=$((20000 + RANDOM % 12000))
pid=""
cleanup() { if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; fi; }
trap cleanup EXIT

# Starts the server on a fresh port, under callgrind when $1 names an output.
start() {
  port=$((port + 1))
  if [ -n "$1" ]; then
    valgrind --tool=callgrind --cache-sim=yes --branch-sim=yes ${ll:+--LL="$ll"} ${d1:+--D1="$d1"} --callgrind-out-file="$1" "$out/server" "$port" $((conns + 1024)) 1 ${resp_body:+1 0 "$resp_body"} >"$out/server.log" 2>&1 &
  else
    "$out/server" "$port" $((conns + 1024)) 1 ${resp_body:+1 0 "$resp_body"} >"$out/server.log" 2>&1 &
  fi
  pid=$!
  for _ in $(seq 600); do
    if grep -q '^listening' "$out/server.log"; then break; fi
    sleep 0.1
  done
  if ! grep -q "^listening $port rings 1\$" "$out/server.log"; then
    echo "callgrind.sh: the server did not start on rings: $(cat "$out/server.log")" >&2
    exit 1
  fi
}
stop() {
  kill "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
  pid=""
}

# One answer, for its length; its body must be the sum, 3, padded to
# --resp-body bytes when that is given.
start ""
exec 3<>"/dev/tcp/127.0.0.1/$port"
printf 'GET /baseline11?a=1&b=2 HTTP/1.1\r\nHost: 127.0.0.1:8080\r\n\r\n' >&3
timeout 1 cat <&3 >"$out/response" || true
exec 3>&-
stop
bytes=$(wc -c <"$out/response")
if [ -n "$resp_body" ]; then
  want="$(printf '%*s3' $((resp_body - 1)) '' | tr ' ' 0)"
  if [ "$(tail -c "$resp_body" "$out/response")" != "$want" ] || [ "$(tail -c $((resp_body + 4)) "$out/response" | head -c 4 | od -An -c | tr -d ' ')" != '\r\n\r\n' ]; then
    echo "callgrind.sh: the route did not answer 3 padded to $resp_body bytes" >&2
    exit 1
  fi
elif [ "$(tail -c 5 "$out/response" | od -An -c | tr -d ' ')" != '\r\n\r\n3' ]; then
  echo "callgrind.sh: the route did not answer 3:" >&2
  cat -A "$out/response" >&2
  exit 1
fi

for n in "$n1" "$n2"; do
  start "$out/cg.$n"
  "$out/reqs" "$port" "$conns" "$n" "$bytes" ${shuffle:+"$shuffle"}
  stop
done

node - "$out/cg.$n1" "$out/cg.$n2" "$n1" "$n2" "$conns" "$top" "${shuffle:-in order}" <<'EOF'
const fs = require("fs")
const [f1, f2, n1, n2, conns, top, order] = process.argv.slice(2)
const RUNTIME = /runtime-(net|uring)\.c$/
const ALLOC = /^(malloc|free|calloc|realloc|posix_memalign|aligned_alloc)$/
const COPY = /^(__)?(mem(cpy|move)|mempcpy)/
// Reads a callgrind output file (callgrind's format: name compression
// `(id) name`, relative positions, and a call's inclusive cost on the line
// after its `calls=`). Answers the totals, each runtime function's self cost,
// and the inclusive cost of each call from a runtime function to code outside
// the two files, by callee, and every function's self cost keyed by the file
// that defines it, each as a vector of the file's events.
const read = (path) => {
  const names = new Map()
  const name = (kind, v) => {
    const m = /^\((\d+)\)(?: (.*))?$/.exec(v)
    if (!m) return v
    const key = `${kind}${m[1]}`
    if (m[2] !== undefined) names.set(key, m[2])
    return names.get(key)
  }
  let events = []
  const caches = []
  let total = null
  let fl = ""
  let file = ""
  let fn = ""
  let cfile = null
  let cfn = ""
  let cob = null
  let inCall = false
  const self = new Map()
  const out = new Map()
  const defined = new Set()
  const objs = new Map()
  const alloc = new Map()
  const copy = new Map()
  const every = new Map()
  const add = (map, key, v, ob) => {
    if (ob) objs.set(key, ob.replace(/.*\//, ""))
    const a = map.get(key) ?? new Array(events.length).fill(0)
    for (let i = 0; i < v.length; i++) a[i] += v[i]
    map.set(key, a)
  }
  for (const line of fs.readFileSync(path, "utf8").split("\n")) {
    if (/^[0-9+*-]/.test(line)) {
      const v = line.trim().split(/\s+/).slice(1).map(Number)
      if (inCall) {
        inCall = false
        if (RUNTIME.test(file) && !(cfile && RUNTIME.test(cfile))) add(out, cfn, v, cob)
        if (ALLOC.test(cfn) && !ALLOC.test(fn)) add(alloc, cfn, v)
        cfile = null
        cob = null
      } else {
        if (RUNTIME.test(file)) add(self, `${file.replace(/.*\//, "")}:${fn}`, v)
        add(every, `${fl.replace(/.*\//, "")}:${fn}`, v)
        if (COPY.test(fn)) add(copy, fn, v)
      }
      continue
    }
    const eq = line.indexOf("=")
    const colon = line.indexOf(":")
    if (eq > 0 && (colon < 0 || eq < colon)) {
      const k = line.slice(0, eq)
      const v = line.slice(eq + 1)
      if (k === "fl") fl = file = name("fl", v)
      else if (k === "fi" || k === "fe") file = name("fl", v)
      else if (k === "fn") {
        fn = name("fn", v)
        file = fl
        if (RUNTIME.test(fl)) defined.add(fn)
      } else if (k === "cfi" || k === "cfl") cfile = name("fl", v)
      else if (k === "cfn") cfn = name("fn", v)
      else if (k === "cob") cob = name("ob", v)
      else if (k === "ob") name("ob", v)
      else if (k === "calls") inCall = true
      continue
    }
    if (/^desc: (D1|LL) cache:/.test(line)) caches.push(line.slice(6).replace(/\s+/g, " "))
    else if (line.startsWith("events:")) events = line.slice(7).trim().split(/\s+/)
    else if (line.startsWith("summary:") || line.startsWith("totals:")) total = line.split(":")[1].trim().split(/\s+/).map(Number)
  }
  // A call whose callee callgrind gives no file for is to the runtime when the
  // runtime defines or inlines a function of that name.
  for (const k of self.keys()) defined.add(k.slice(k.indexOf(":") + 1))
  for (const k of [...out.keys()]) if (defined.has(k)) out.delete(k)
  for (const [k, ob] of objs) if (out.has(k)) out.set(`${k} [${ob}]`, out.get(k)), out.delete(k)
  return { events, caches, total, self, out, alloc, copy, every }
}
const lo = read(f1)
const hi = read(f2)
const ev = hi.events
const at = (v, e) => (ev.includes(e) ? (v[ev.indexOf(e)] ?? 0) : 0)
const cycles = (v) =>
  at(v, "Ir") +
  10 * (at(v, "I1mr") + at(v, "D1mr") + at(v, "D1mw") + at(v, "Bcm") + at(v, "Bim")) +
  100 * (at(v, "ILmr") + at(v, "DLmr") + at(v, "DLmw"))
const zero = ev.map(() => 0)
const per = (a, b) => (b - a) / (Number(n2) - Number(n1))
const diff = (a, b) => b.map((x, i) => per(a?.[i] ?? 0, x))
const sum = (vs) => vs.reduce((s, v) => s.map((x, i) => x + v[i]), zero)
const rows = (l, h) =>
  [...new Set([...l.keys(), ...h.keys()])].map((k) => [k, diff(l.get(k), h.get(k) ?? zero)]).sort((x, y) => y[1][0] - x[1][0])
const show = (label, v) => console.log(`${label} ${at(v, "Ir").toFixed(1)} cycles~ ${cycles(v).toFixed(1)}`)
console.log(`# N1 ${n1}, N2 ${n2}, ${conns} connections, ${order === "shuffle" ? "shuffled" : "in order"}; per request: Ir, then callgrind's cycle estimate; ${hi.caches.join("; ")}`)
show("process", diff(lo.total, hi.total))
const self = rows(lo.self, hi.self)
for (const [k, v] of self) if (Math.abs(v[0]) >= 0.5) console.log(`  ${k} ${v[0].toFixed(1)}`)
const rt = sum(self.map((r) => r[1]))
show("runtime", rt)
const calls = rows(lo.out, hi.out)
for (const [k, v] of calls) if (Math.abs(v[0]) >= 0.5) console.log(`  + ${k} ${v[0].toFixed(1)}`)
show("runtime+", sum([rt, ...calls.map((r) => r[1])]))
const allocs = rows(lo.alloc, hi.alloc)
for (const [k, v] of allocs) console.log(`  ${k} ${v[0].toFixed(1)}`)
show("malloc+free", sum(allocs.map((r) => r[1])))
const copies = rows(lo.copy, hi.copy)
for (const [k, v] of copies) console.log(`  ${k} ${v[0].toFixed(1)}`)
show("memcpy", sum(copies.map((r) => r[1])))
console.log(`top ${top}`)
const every = rows(lo.every, hi.every)
for (const [k, v] of every.slice(0, Number(top))) console.log(`  ${k} ${v[0].toFixed(1)}`)
const misses = (label, v) =>
  console.log(`${label} D1r ${at(v, "D1mr").toFixed(2)} D1w ${at(v, "D1mw").toFixed(2)} LLr ${at(v, "DLmr").toFixed(2)} LLw ${at(v, "DLmw").toFixed(2)}`)
misses("process-miss", diff(lo.total, hi.total))
misses("runtime-miss", rt)
const ll = (v) => at(v, "DLmr") + at(v, "DLmw")
console.log(`top-miss ${top}`)
for (const [k, v] of [...every].sort((x, y) => ll(y[1]) - ll(x[1])).slice(0, Number(top)))
  console.log(`  ${k} LL ${ll(v).toFixed(2)} (LLr ${at(v, "DLmr").toFixed(2)} LLw ${at(v, "DLmw").toFixed(2)})`)
EOF
