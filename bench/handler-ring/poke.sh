#!/usr/bin/env bash
# The BENCH_URING_STATS=1 half of bench/handler-ring/run.sh, in two steps.
#
#   poke.sh signal <server-pid> <conns> <warmup> <seconds> <err> <segs> <smaps-prefix> <mark-file>
#
# runs beside loadgen. loadgen opens its window `warmup` seconds after its
# last connection is up, so this waits until /proc/net/sockstat counts
# 2 x conns TCP sockets in use (both ends of every connection, on loopback),
# then sleeps warmup + a quarter of the window, stamps ta (`segs --now`,
# CLOCK_MONOTONIC: loadgen's clock), sends SIGUSR1 to every server process
# with a handler for it, sleeps a quarter, counts the first signal's
# `uring-stats signal` lines in <err> (the mark), copies each process's
# /proc/PID/smaps to <smaps-prefix>.<pid>.smaps, stamps tb and signals
# again. It writes `<mark> <ta> <tb>` to <mark-file>, or nothing if the
# connections never came up within 600 s.
#
#   poke.sh sends <mark-file> <err> <line>
#
# runs after loadgen and prints sends.awk's answer for loadgen's <line>:
# sends_rsp and where the two signals fell in the window. sends.awk prints
# n/a for a signal outside it, so the wait above is what puts them in, and
# the n/a is what shows it failed.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)

case "$1" in
signal)
  server=$2 conns=$3 warmup=$4 seconds=$5 err=$6 segs=$7 smaps=$8 markf=$9
  rm -f "$markf"
  ask() {
    for p in $(pgrep -P "$server") "$server"; do
      mask=$(awk '/^SigCgt:/ { print $2 }' "/proc/$p/status" 2>/dev/null || true)
      # SIGUSR1 is signal 10, bit 9 of the mask.
      if [ -n "$mask" ] && (((16#$mask >> 9) & 1)); then kill -USR1 "$p"; fi
    done
  }
  need=$((2 * conns))
  until [ "$(awk '$1 == "TCP:" { print $3 }' /proc/net/sockstat)" -ge "$need" ]; do
    if [ "$SECONDS" -ge 600 ]; then exit 0; fi
    sleep 0.05
  done
  quarter=$(awk -v d="$seconds" 'BEGIN { print d / 4 }')
  sleep "$(awk -v w="$warmup" -v q="$quarter" 'BEGIN { print w + q }')"
  ta=$("$segs" --now)
  ask
  sleep "$quarter"
  # The first signal's lines, all printed by now: sends.awk's mark.
  mark=$(grep -c '^uring-stats signal ' "$err" || true)
  for p in $(pgrep -P "$server") "$server"; do
    cp "/proc/$p/smaps" "$smaps.$p.smaps" 2>/dev/null || true
  done
  tb=$("$segs" --now)
  ask
  echo "$mark $ta $tb" >"$markf"
  ;;
sends)
  markf=$2 err=$3 line=$4
  mark=0 ta=0 tb=0
  if [ -s "$markf" ]; then read -r mark ta tb <"$markf"; fi
  awk -v mark="$mark" -v ta="$ta" -v tb="$tb" -v line="$line" -f "$here/sends.awk" "$err"
  ;;
*)
  echo "usage: poke.sh signal ... | poke.sh sends ..." >&2
  exit 2
  ;;
esac
