#!/bin/bash
# interop.yml's `grpc` job: calls the Nish gRPC server (`/grpc-server serve`,
# `tests/link/net_grpc_interop`) with grpcurl, unary and one streaming method
# of each kind, then two short ghz runs, over its TLS listener and over its h2c
# one, and fails on any answer it does not expect. ghz is a stability check,
# not a benchmark: no throughput is printed.
#
#   tests/interop/grpc/check.sh GRPCURL GHZ TLS_PORT H2C_PORT
#
# The server signs with the test leaf, which no root trusts: grpcurl's
# `-insecure` and ghz's `--skipTLS` skip verification, and `-plaintext` and
# `--insecure` are h2c. The server offers no reflection, so both read
# `benchmark.proto` beside this script.
set -u

if [ $# -ne 4 ]; then
  echo "usage: $0 GRPCURL GHZ TLS_PORT H2C_PORT" >&2
  exit 2
fi
grpcurl=$1
ghz=$2
tls_port=$3
h2c_port=$4
protos=$(dirname "$0")
service=benchmark.BenchmarkService
# The server's deadline cap (CAP_MS in serve.ts) is 1 s; Slow asks for 10.
slow_max_s=10
slow_within_ms=5000
ghz_calls=2000

failed=0
pass() { echo "PASS  $1"; }
fail() {
  echo "FAIL  $1"
  failed=$((failed + 1))
}

# call LISTENER_FLAG PORT METHOD JSON [grpcurl flags...]: sets out, err, code, ms.
call() {
  local flag=$1 port=$2 method=$3 data=$4
  shift 4
  local start
  start=$(date +%s%N)
  out=$("$grpcurl" -import-path "$protos" -proto benchmark.proto "$flag" "$@" \
    -d "$data" "127.0.0.1:$port" "$service/$method" 2> "$errfile")
  code=$?
  ms=$((($(date +%s%N) - start) / 1000000))
  err=$(cat "$errfile")
}

# expect_sum NAME A B SUM: GetSum answers SumReply { result: SUM } and exits 0.
expect_sum() {
  local name=$1 a=$2 b=$3 sum=$4
  call "$flag" "$port" GetSum "{\"a\":$a,\"b\":$b}"
  local got
  got=$(printf '%s' "$out" | jq -c '.result // 0' 2> /dev/null)
  if [ "$code" -eq 0 ] && [ "$got" = "$sum" ]; then
    pass "$name: GetSum $a + $b = $sum"
  else
    fail "$name: GetSum $a + $b: exit $code, result '$got', stderr: $err"
  fi
}

# expect_status NAME METHOD EXIT CODE MESSAGE [grpcurl flags...]: grpcurl
# exits 64 + the status and prints its code and message.
expect_status() {
  local name=$1 method=$2 exit_code=$3 status=$4 message=$5
  shift 5
  call "$flag" "$port" "$method" '{}' "$@"
  local want
  want=$(printf 'ERROR:\n  Code: %s\n  Message: %s' "$status" "$message")
  if [ "$code" -eq "$exit_code" ] && [ "$err" = "$want" ]; then
    pass "$name: $method: $status, message '$message'"
  else
    fail "$name: $method: want exit $exit_code, $status '$message'; got exit $code, stderr: $err"
  fi
}

# expect_results NAME METHOD JSON WANT SHOWN: METHOD, sent the messages JSON
# holds, exits 0 and answers exactly the results WANT (space-separated, in
# order); SHOWN describes the call in the PASS line. proto3 JSON leaves a 0
# result out, so a missing one reads as 0.
expect_results() {
  local name=$1 method=$2 data=$3 want=$4 shown=$5
  call "$flag" "$port" "$method" "$data"
  local got
  got=$(printf '%s' "$out" | jq -c '.result // 0' 2> /dev/null | paste -sd ' ' -)
  if [ "$code" -eq 0 ] && [ "$got" = "$want" ]; then
    pass "$name: $method $shown"
  else
    fail "$name: $method $shown: exit $code, results '$got', stderr: $err"
  fi
}

# expect_ghz NAME METHOD JSON CONCURRENCY CALLS STATUS SHOWN: ghz makes CALLS
# calls of METHOD, CONCURRENCY at a time on one connection, and every one
# answers STATUS.
expect_ghz() {
  local name=$1 method=$2 data=$3 concurrency=$4 calls=$5 status=$6 shown=$7
  "$ghz" "$ghz_flag" --import-paths "$protos" --proto benchmark.proto \
    --call "$service/$method" -d "$data" -c "$concurrency" -n "$calls" \
    -O json "127.0.0.1:$port" > "$report" 2> "$errfile"
  local ghz_code=$? ok
  ok=$(jq -c --arg s "$status" '[.count, (.statusCodeDistribution | keys), .statusCodeDistribution[$s]]' "$report" 2> /dev/null)
  if [ "$ghz_code" -eq 0 ] && [ "$ok" = "[$calls,[\"$status\"],$calls]" ]; then
    pass "$name: ghz: $calls $method calls, $concurrency at a time, $shown"
  else
    fail "$name: ghz: $method: exit $ghz_code, [count, statuses, $status] $ok; errors: $(jq -c '.errorDistribution' "$report" 2> /dev/null) $(cat "$errfile")"
  fi
}

# expect_reply_first NAME: Echo answers each message while the client's half
# of the stream is still open. grpcurl reads `-d @` from a pipe this script
# holds open and sends each message as it reads it; the script writes one
# message, waits for its reply, and only then writes the next, closing the
# pipe (grpcurl's END_STREAM) after the last reply has come back. A server
# that answered only at the client's END_STREAM fails the first wait, and one
# that held any later reply until then fails that reply's wait (and, past
# the server's 1 s deadline cap, the call ends without it).
expect_reply_first() {
  local name=$1 dir pid seen code_bidi i n
  local sends=('{"a":1,"b":2}' '{"a":5,"b":6}' '{"a":-4,"b":1}')
  local want=(3 3,11 3,11,-3)
  dir=$(mktemp -d)
  mkfifo "$dir/in"
  "$grpcurl" -import-path "$protos" -proto benchmark.proto "$flag" -max-time 10 \
    -d @ "127.0.0.1:$port" "$service/Echo" < "$dir/in" > "$dir/out" 2> "$errfile" &
  pid=$!
  exec 3> "$dir/in"
  seen=""
  n=0
  for i in "${!sends[@]}"; do
    printf '%s\n' "${sends[$i]}" >&3
    # Up to 3 s for this message's reply, read only once jq parses it whole.
    for _ in $(seq 1 30); do
      seen=$(jq -s -c '[.[].result]' "$dir/out" 2> /dev/null)
      [ "$seen" = "[${want[$i]}]" ] && break
      sleep 0.1
    done
    [ "$seen" = "[${want[$i]}]" ] || break
    n=$((n + 1))
  done
  exec 3>&-
  wait "$pid"
  code_bidi=$?
  local all
  all=$(jq -s -c '[.[].result]' "$dir/out" 2> /dev/null)
  rm -rf "$dir"
  if [ "$n" -eq "${#sends[@]}" ] && [ "$code_bidi" -eq 0 ] && [ "$all" = "[3,11,-3]" ]; then
    pass "$name: Echo (bidirectional): each reply, 3 then 11 then -3, before the next message and before the client's stream ends"
  else
    fail "$name: Echo (bidirectional): $n of ${#sends[@]} replies came before the next write (last read $seen), after the end $all, exit $code_bidi, stderr: $(cat "$errfile")"
  fi
}

errfile=$(mktemp)
report=$(mktemp)
trap 'rm -f "$errfile" "$report"' EXIT

for listener in "TLS -insecure --skipTLS $tls_port" "h2c -plaintext --insecure $h2c_port"; do
  read -r name flag ghz_flag port <<< "$listener"
  expect_sum "$name" 2 3 5
  expect_sum "$name" -5 3 -2
  expect_status "$name" Denied 71 PermissionDenied "no 100% é"
  expect_status "$name" Missing 69 NotFound ""
  # grpcurl calls with a 10 s deadline (-max-time 10); the server holds the
  # call and answers DEADLINE_EXCEEDED with no message once its capped
  # deadline has passed.
  # grpc-go's own timeout would say "context deadline exceeded", and come
  # only after 10 s.
  expect_status "$name" Slow 68 DeadlineExceeded "" -max-time "$slow_max_s"
  if [ "$ms" -lt "$slow_within_ms" ]; then
    pass "$name: Slow: answered by the server's deadline, under $slow_within_ms ms"
  else
    fail "$name: Slow: took $ms ms; the server's cap is 1000"
  fi

  # One streaming method of each kind. grpcurl sends every message -d holds,
  # then ends its stream.
  expect_results "$name" SumAll '{"a":1,"b":2} {"a":3,"b":4} {"a":-5}' 5 \
    "(client streaming): three requests, one reply, their sum 5"
  expect_results "$name" Count '{"count":3,"start":7}' "7 8 9" \
    "(server streaming): three replies, 7 8 9, in order"
  # 200 replies of 4096 bytes each: about 820 KB, more than one HTTP/2
  # window, so the server's sends wait on grpc-go's WINDOW_UPDATEs.
  expect_results "$name" Count '{"count":200,"pad":4096}' "$(seq -s ' ' 0 199)" \
    "(server streaming): 200 replies of 4 KiB padding, 0 to 199, in order"
  expect_results "$name" Echo '{"a":1,"b":2} {"a":5,"b":6}' "3 11" \
    "(bidirectional): each request's sum back, 3 then 11"
  expect_reply_first "$name"

  expect_ghz "$name" GetSum '{"a":2,"b":3}' 10 "$ghz_calls" OK "every one OK"
  # Trailers-Only answers, one at a time on ghz's one connection: more
  # calls than the connection's 100 stream slots, so a slot an answer kept
  # would turn the 101st into Unavailable (REFUSED_STREAM).
  expect_ghz "$name" Missing '{}' 1 300 NotFound "every one NotFound, none refused"
done

echo "grpc interop: $failed failed"
[ "$failed" -eq 0 ]
