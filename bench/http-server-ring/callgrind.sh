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
#
# It prints the whole process's figure, then each function defined in
# runtime/runtime-net.c or runtime/runtime-uring.c with its self cost (its own
# instructions and what was inlined into it, not its callees'), and their sum:
# the "runtime" line, the figure the plan halves. The server is linked with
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
out="${TMPDIR:-/tmp}/http-server-ring-callgrind"
while [ $# -gt 0 ]; do
  case "$1" in
  --compiler) compiler_path="$2"; shift ;;
  --conns) conns="$2"; shift ;;
  --n1) n1="$2"; shift ;;
  --n2) n2="$2"; shift ;;
  --out) out="$2"; shift ;;
  *)
    echo "usage: callgrind.sh [--compiler nish] [--conns C] [--n1 N] [--n2 N] [--out DIR]" >&2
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
"${compiler[@]}" ${allow_panics[@]+"${allow_panics[@]}"} -g "$root/bench/http-server-ring/server.ts" --link "$out/server" >/dev/null 2>&1

port=$((20000 + RANDOM % 20000))
pid=""
cleanup() { if [ -n "$pid" ]; then kill "$pid" 2>/dev/null || true; fi; }
trap cleanup EXIT

# Starts the server on a fresh port, under callgrind when $1 names an output.
start() {
  port=$((port + 1))
  if [ -n "$1" ]; then
    valgrind --tool=callgrind --callgrind-out-file="$1" "$out/server" "$port" $((conns + 1024)) 1 >"$out/server.log" 2>&1 &
  else
    "$out/server" "$port" $((conns + 1024)) 1 >"$out/server.log" 2>&1 &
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

# One answer, for its length; its body must be the sum, 3.
start ""
exec 3<>"/dev/tcp/127.0.0.1/$port"
printf 'GET /baseline11?a=1&b=2 HTTP/1.1\r\nHost: 127.0.0.1:8080\r\n\r\n' >&3
timeout 1 cat <&3 >"$out/response" || true
exec 3>&-
stop
bytes=$(wc -c <"$out/response")
if [ "$(tail -c 5 "$out/response" | od -An -c | tr -d ' ')" != '\r\n\r\n3' ]; then
  echo "callgrind.sh: the route did not answer 3:" >&2
  cat -A "$out/response" >&2
  exit 1
fi

for n in "$n1" "$n2"; do
  start "$out/cg.$n"
  "$out/reqs" "$port" "$conns" "$n" "$bytes"
  stop
  callgrind_annotate --inclusive=no --threshold=100 "$out/cg.$n" >"$out/annotate.$n"
done

node - "$out/annotate.$n1" "$out/annotate.$n2" "$n1" "$n2" "$conns" <<'EOF'
const fs = require("fs")
const [a1, a2, n1, n2, conns] = process.argv.slice(2)
// callgrind_annotate's rows: `<Ir> (<pct>)  <file>:<function> [<object>]`,
// and a `PROGRAM TOTALS` row.
const read = (path) => {
  const text = fs.readFileSync(path, "utf8")
  const total = Number(/^([\d,]+) \(100\.0%\)\s+PROGRAM TOTALS/m.exec(text)[1].replace(/,/g, ""))
  const fns = new Map()
  for (const m of text.matchAll(/^\s*([\d,]+) \([\s\d.]+%\)\s+(\S+):(\S+)/gm)) {
    const file = m[2]
    if (!/runtime-(net|uring)\.c$/.test(file)) continue
    const key = `${file.replace(/.*\//, "")}:${m[3]}`
    fns.set(key, (fns.get(key) ?? 0) + Number(m[1].replace(/,/g, "")))
  }
  return { total, fns }
}
const lo = read(a1), hi = read(a2)
const per = (a, b) => (b - a) / (Number(n2) - Number(n1))
console.log(`# N1 ${n1}, N2 ${n2}, ${conns} connections; instructions per request`)
console.log(`process ${per(lo.total, hi.total).toFixed(1)}`)
const names = [...new Set([...lo.fns.keys(), ...hi.fns.keys()])]
const rows = names.map((k) => [k, per(lo.fns.get(k) ?? 0, hi.fns.get(k) ?? 0)]).sort((x, y) => y[1] - x[1])
let sum = 0
for (const [k, v] of rows) {
  sum += v
  if (Math.abs(v) >= 0.5) console.log(`  ${k} ${v.toFixed(1)}`)
}
console.log(`runtime ${sum.toFixed(1)}`)
EOF
