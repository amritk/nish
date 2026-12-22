#!/usr/bin/env bash
# Counts the deadlocks Postgres reports (SQLSTATE 40P01) while both database
# entries answer TFB's /updates?queries=20 at 256 connections: the explicit
# entry (db-main.ts) and its async twin (async-db-main.ts).
#
#   bash bench/techempower/lock-stress.sh                the recorded run: 60 s an entry
#   bash bench/techempower/lock-stress.sh --duration 10
#   bash bench/techempower/lock-stress.sh --only async-db   or --only db-entry
#
# It starts its own Postgres on the settings run.sh uses, plus `%e` in
# `log_line_prefix`, so a log line carries its SQLSTATE, and `log_lock_waits`.
# `deadlock_timeout` keeps its default, one second. Before an entry runs, two
# psql sessions lock two rows in opposite orders: a count that does not see
# that deadlock would read 0 whatever the entries do, so the script stops.
#
# Each entry runs one worker a CPU, and at most 16, whose 64 connections fit
# Postgres's `max_connections`. With one worker, db-main.ts opens a second
# Postgres connection only past 1024 statements in flight, so 256 clients reach
# one connection, whose transactions run in turn and cannot deadlock.
#
# An entry's line gives its 2xx answers, its other answers, wrk's socket errors,
# the 40P01 count of the server's log, the count of the entry's own counters
# (`-` for db-entry, which keeps none), the lock waits the log holds, which are
# those of a second or more, and the Postgres connections it opened.
#
# Exits 1 when a count is above 0, when an entry answered no 2xx or anything
# else, had a socket error, opened fewer than two connections, lost a worker's
# counters or did not exit 0 once told to stop, or when a build, a server or
# the check of the count failed, and 2 on a bad argument.
#
# Needs two CPUs, wrk, Postgres's server binaries (PG_BIN, else the newest under
# /usr/lib/postgresql) and psql.
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
cd "$root"

duration=60
only=""
while [ $# -gt 0 ]; do
  case $1 in
    --duration)
      case ${2:-} in '' | *[!0-9]* | 0) echo "lock-stress.sh: --duration takes a positive whole number, not '${2:-}'" >&2; exit 2 ;; esac
      duration=$2
      shift
      ;;
    --only)
      case ${2:-} in db-entry | async-db) ;; *) echo "lock-stress.sh: --only takes db-entry or async-db, not '${2:-}'" >&2; exit 2 ;; esac
      only=$2
      shift
      ;;
    -h | --help) awk 'NR > 1 && /^#/ { sub(/^# ?/, ""); print; next } NR > 1 { exit }' "$0"; exit 0 ;;
    *) echo "lock-stress.sh: unknown argument $1" >&2; exit 2 ;;
  esac
  shift
done

pgBin=${PG_BIN:-$(find /usr/lib/postgresql -maxdepth 2 -name bin -type d 2>/dev/null | sort -V | tail -n 1)}
[ -x "$pgBin/initdb" ] || { echo "lock-stress.sh: no Postgres server binaries: set PG_BIN" >&2; exit 1; }
for tool in wrk psql; do
  command -v "$tool" >/dev/null || { echo "lock-stress.sh: $tool is not installed" >&2; exit 1; }
done
ulimit -n "$(ulimit -Hn)" 2>/dev/null || true

# Nothing is pinned, unlike run.sh: on one CPU Postgres's backends take turns,
# and two of them rarely hold row locks at once.
cpus=$(nproc)
workers=$((cpus > 16 ? 16 : cpus))
[ "$cpus" -ge 2 ] || { echo "lock-stress.sh: one CPU gives one worker, which cannot deadlock with itself" >&2; exit 1; }

nish=${NISH:-build/nish}
[ -x "$nish" ] || npm run build
. "$root/scripts/nish-compiler.sh"
nish_allow_panics "$nish"
mkdir -p build/tfb
build() {
  "$nish" ${allow_panics[@]+"${allow_panics[@]}"} "bench/techempower/$1" --link "build/tfb/$2" --profile speed >"build/tfb/$2.compile.log" 2>&1 || {
    cat "build/tfb/$2.compile.log" >&2
    return 1
  }
}
sources=()
[ "$only" = async-db ] || sources+=("db-main.ts db-entry")
[ "$only" = db-entry ] || sources+=("async-db-main.ts async-db")
# Side by side: neither build is timed.
builds=()
for pair in "${sources[@]}"; do
  build "${pair% *}" "${pair#* }" &
  builds+=($!)
done
# Both are waited for, so a failed one leaves no compiler running.
built=0
for job in "${builds[@]}"; do wait "$job" || built=1; done
[ "$built" -eq 0 ] || exit 1

# A directory and a port of its own, so run.sh's cluster is never touched.
pgDir=$root/build/tfb/lock-pg
pgPort=15433
pgLog=$pgDir/log
pgAs=()
[ "$(id -u)" = 0 ] && pgAs=(runuser -u postgres --)
entryLog=build/tfb/lock-server.log
pid=""

# Stops the entry; false when it did not exit 0.
stop() {
  local status=0
  [ -n "$pid" ] || return 0
  kill -TERM "$pid" 2>/dev/null || true
  for signal in INT KILL; do
    for _ in $(seq 20); do
      kill -0 "$pid" 2>/dev/null || break 2
      sleep 0.1
    done
    kill -"$signal" "$pid" 2>/dev/null || true
  done
  wait "$pid" 2>/dev/null || status=$?
  pid=""
  return "$status"
}
pgStop() {
  [ ! -f "$pgDir/data/postmaster.pid" ] ||
    ${pgAs[@]+"${pgAs[@]}"} "$pgBin/pg_ctl" -D "$pgDir/data" -m immediate stop >/dev/null 2>&1 || true
}
trap 'stop || true; pgStop' EXIT

sql() { PGCONNECT_TIMEOUT=5 psql -h "$pgDir" -p "$pgPort" -U postgres -d "$1" -X -q -At -v ON_ERROR_STOP=1; }
# How many of the server log's lines from line $1 on match $2.
logged() { tail -n "+$1" "$pgLog" | grep -c -e "$2" || true; }
nextLine() { echo $(($(wc -l <"$pgLog") + 1)); }

pgStop
rm -rf "$pgDir"
mkdir -p "$pgDir"
[ "$(id -u)" != 0 ] || chown postgres: "$pgDir"
${pgAs[@]+"${pgAs[@]}"} "$pgBin/initdb" -D "$pgDir/data" -U postgres --auth=trust -E UTF8 --no-locale >/dev/null
printf 'local all postgres trust\nhost all all 127.0.0.1/32 scram-sha-256\n' >"$pgDir/data/pg_hba.conf"
${pgAs[@]+"${pgAs[@]}"} "$pgBin/pg_ctl" -D "$pgDir/data" -l "$pgLog" -w \
  -o "-c listen_addresses=127.0.0.1 -c port=$pgPort -c unix_socket_directories=$pgDir -c fsync=off -c max_connections=100 -c log_lock_waits=on -c log_connections=on -c log_line_prefix=%e:" \
  start >/dev/null
sql postgres <<'SQL'
create role nish_tfb login password 'nish-tfb';
create database nish_tfb owner nish_tfb;
SQL
sql nish_tfb <<'SQL'
create table world (id integer primary key, randomnumber integer not null default 0);
insert into world select g, floor(random() * 10000 + 1)::integer from generate_series(1, 10000) g;
create table fortune (id integer primary key, message varchar(2048) not null);
insert into fortune select g, 'message ' || g from generate_series(1, 12) g;
alter table world owner to nish_tfb;
alter table fortune owner to nish_tfb;
SQL

# The check of the count: rows 1 and 2, locked in opposite orders. One of the
# two sessions fails, so neither's status is read.
crossed() {
  sql nish_tfb >/dev/null 2>&1 <<SQL || true
set statement_timeout = '10s';
begin;
update world set randomnumber = randomnumber where id = $1;
select pg_sleep(0.5);
update world set randomnumber = randomnumber where id = $2;
commit;
SQL
}
from=$(nextLine)
crossed 1 2 &
other=$!
crossed 2 1
wait "$other"
provoked=$(logged "$from" '^40P01:ERROR:')
if [ "$provoked" -ne 1 ]; then
  echo "lock-stress.sh: the log shows $provoked deadlocks for the one provoked, so its count proves nothing" >&2
  exit 1
fi

# Runs entry $1 on HTTP port $2, and prints its line; false on any of the
# header's causes that are the entry's.
stress() {
  local name=$1 port=$2 from out total bad ok lost lines counted="-" stopped=0 inLog waits conns
  from=$(nextLine)
  : >"$entryLog"
  "build/tfb/$name" "$pgPort" nish_tfb nish-tfb nish_tfb "$port" 127.0.0.1 127.0.0.1 "$workers" 4 >>"$entryLog" 2>&1 &
  pid=$!
  for _ in $(seq 300); do
    if grep -q listening "$entryLog" || ! kill -0 "$pid" 2>/dev/null; then break; fi
    sleep 0.1
  done
  if ! grep -q listening "$entryLog"; then
    echo "lock-stress.sh: $name never said it was listening" >&2
    cat "$entryLog" >&2
    stop || true
    return 1
  fi
  out=$(timeout $((duration + 30)) wrk -t "$workers" -c 256 -d "${duration}s" --timeout 8 \
    "http://127.0.0.1:$port/updates?queries=20" 2>&1) || { echo "$out" >&2; stop || true; return 1; }
  stop || stopped=$?
  total=$(awk '/requests in/ { print $1 }' <<<"$out")
  bad=$(awk '/Non-2xx/ { print $NF }' <<<"$out")
  # `Socket errors: connect 0, read 3, write 0, timeout 1`, printed only when one is not 0.
  lost=$(awk '/Socket errors/ { print $4 + $6 + $8 + $10 }' <<<"$out")
  ok=$((${total:-0} - ${bad:-0}))
  inLog=$(logged "$from" '^40P01:ERROR:')
  waits=$(logged "$from" 'still waiting for')
  conns=$(logged "$from" 'connection authorized: user=nish_tfb')
  if [ "$name" = async-db ]; then
    # One line a worker: a worker that died without its line would hide its count.
    lines=$(grep -c '^async-db-503 .*sql_40P01=' "$entryLog" || true)
    [ "$lines" -eq "$workers" ] || { echo "lock-stress.sh: $lines of $name's $workers workers printed a sql_40P01 counter" >&2; return 1; }
    counted=$(awk '/^async-db-503 / { for (i = 2; i <= NF; i++) if ($i ~ /^sql_40P01=/) { sub(/.*=/, "", $i); sum += $i } } END { print sum + 0 }' "$entryLog")
  fi
  echo "$name: 2xx=$ok non2xx=${bad:-0} socket_errors=${lost:-0} log_40P01=$inLog entry_40P01=$counted lock_waits=$waits connections=$conns"
  [ "$stopped" -eq 0 ] || { echo "lock-stress.sh: $name exited $stopped, not 0" >&2; return 1; }
  [ "$ok" -gt 0 ] && [ "${bad:-0}" -eq 0 ] && [ "${lost:-0}" -eq 0 ] && [ "$conns" -ge 2 ] && [ "$inLog" -eq 0 ] &&
    { [ "$counted" = - ] || [ "$counted" -eq 0 ]; }
}

echo "/updates?queries=20, 256 connections, $duration s an entry, $workers workers; Postgres $("$pgBin/postgres" --version | awk '{ print $3 }')"
failed=0
port=18090
for pair in "${sources[@]}"; do
  stress "${pair#* }" "$port" || failed=1
  port=$((port + 1))
done
exit "$failed"
