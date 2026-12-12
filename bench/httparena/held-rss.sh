#!/usr/bin/env bash
# Idle and holding RSS of the entry's 8080 process: one worker, 1,048,576
# slots, TLS off. Each argument is NAME=BINARY, a build of this entry
# (`nish --allow-panics main.ts --link BINARY --profile speed`); the sides run
# in turn, in an order rotated by one each round. Idle is VmRSS 2 s after the
# server prints `listening`; holding is VmRSS 10 s into a 14 s `wrk` run that
# holds CONNS keep-alive connections on `/baseline11?a=1&b=2`. Prints one TSV
# row a side a round. Needs `wrk` and `ulimit -n` above CONNS.
#
#   ROUNDS=5 CONNS=16000 bash bench/httparena/held-rss.sh h2c=/tmp/a none=/tmp/b
set -u
here=$(cd "$(dirname "$0")" && pwd)
data=${DATA:-$here/../../tests/link/httparena_entry/dataset.json}
rounds=${ROUNDS:-5}
conns=${CONNS:-16000}
logs=$(mktemp -d)
sides=("$@")
echo -e "round\tside\tidle_kB\tholding_kB\twrk_rps"
for ((r = 0; r < rounds; r++)); do
  for ((k = 0; k < ${#sides[@]}; k++)); do
    pair=${sides[$(((k + r) % ${#sides[@]}))]}
    name=${pair%%=*}
    bin=${pair#*=}
    log=$logs/$name.$r.log
    "$bin" 8080 -1 127.0.0.1 1048576 1 "$data" 8081 none none 8443 /tmp > "$log" 2>&1 &
    pid=$!
    for _ in $(seq 100); do grep -q '^listening' "$log" && break; sleep 0.1; done
    sleep 2
    idle=$(awk '/VmRSS/ {print $2}' "/proc/$pid/status")
    wrk -t 2 -c "$conns" -d 14s 'http://127.0.0.1:8080/baseline11?a=1&b=2' > "$logs/$name.$r.wrk" 2>&1 &
    wpid=$!
    sleep 10
    hold=$(awk '/VmRSS/ {print $2}' "/proc/$pid/status")
    wait "$wpid"
    rps=$(awk '/Requests\/sec/ {print $2}' "$logs/$name.$r.wrk")
    kill -TERM "$pid"
    wait "$pid"
    echo -e "$r\t$name\t$idle\t$hold\t$rps"
  done
done
rm -rf "$logs"
