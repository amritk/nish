# shellcheck shell=bash disable=SC2034,SC2154
# HttpArena host profile for the placement runs: every profile the Nish entry
# lists, on a container with 4 CPUs. setup.sh copies it to HttpArena's
# scripts/lib/hosts/nish4.sh, and HOST_PROFILE=nish4 selects it.
#
# It follows HttpArena's own lite.sh, which lists 12 of the 21: no CPU pinning,
# so the server and the load generator share every core, and one connection
# count a profile. HttpArena's own profiles pin the server to 0-31,64-95, or to
# 0-15,64-79 for async-db. The numbers compare the sides on one machine and are
# not the leaderboard's. Every value here is the same for every side.
#
# The comment beside a setting gives HttpArena's own value, and `report.mjs
# --check` fails on a setting without one. README.md lists them all under "What
# the host file scales".

# -- Load generators ----------------------------------------------------------
_NISH4_CORES=$(nproc 2>/dev/null || echo 4)
_NISH4_THREADS=$((_NISH4_CORES / 2 > 0 ? _NISH4_CORES / 2 : 1))

LOADGEN_DOCKER=true                                    # false
GCANNON_CPUS="0-$((_NISH4_CORES - 1))"                 # 32-63,96-127
export GCANNON_CPUS
THREADS=$_NISH4_THREADS                                # 64
ASYNC_THREADS=$_NISH4_THREADS                          # 64
H2THREADS=$_NISH4_THREADS                              # 64
H3THREADS=$_NISH4_THREADS                              # 64

# HttpArena also splits its cores three ways for async-db: the generator gets
# 32 threads on 16-31,80-95, Postgres 32-63,96-127 and the server the rest.
# benchmark.sh applies that split only on a host that has those CPUs, so here
# async-db runs with THREADS above and all three share every core.

# -- The run ------------------------------------------------------------------
# run.mjs takes one measurement a call, so the repeats fall in separate rounds
# with the other sides between them. HttpArena's cool-downs are for a 64-core
# host under full load; run.mjs also waits for closed sockets to drain.
RUNS=1                                                 # 3
COOLDOWN_TEST=5                                        # 30
COOLDOWN_RUN=5                                         # 15
# HttpArena's tuning (its scripts/lib/system.sh) sets the CPU governor, the
# socket, TIME_WAIT and UDP buffer limits, the local port range, the reserved
# ports and a loopback MTU of 1500, restarts Docker and drops the page cache.
# For connections-1m it also raises the descriptor, memory map and conntrack
# limits. Those belong to the whole host, so they stay as the host has them.
SKIP_TUNE=true                                         # unset

# -- Profiles -----------------------------------------------------------------
# "pipeline|requests per connection|server CPUs|connections|endpoint". The
# comment on each gives HttpArena's own connection counts.
PROFILES[baseline]="1|0||512|"                         # 4096
PROFILES[limited-conn]="1|10||512|"                    # 4096
PROFILES[json-comp]="1|0||512|json-compressed"         # 4096, 16384
PROFILES[json-tls]="1|0||512|json-tls"                 # 4096
PROFILES[async-db]="1|0||512|async-db"                 # 1024
PROFILES[baseline-h2]="1|0||256|h2"                    # 256, 1024
PROFILES[static-h2]="1|0||256|static-h2"               # 256, 1024
PROFILES[baseline-h2c]="1|0||256|h2c"                  # 256, 1024, 4096
PROFILES[json-h2c]="1|0||256|json-h2c"                 # 1024, 4096
PROFILES[baseline-h3]="1|0||64|h3"                     # 64
PROFILES[static-h3]="1|0||64|static-h3"                # 64
PROFILES[unary-grpc]="1|0||256|grpc"                   # 256, 1024
PROFILES[unary-grpc-tls]="1|0||256|grpc-tls"           # 256, 1024
PROFILES[echo-ws]="1|0||512|ws-echo"                   # 512, 4096, 16384
PROFILES[echo-ws-pipeline]="16|0||512|ws-echo"         # 512, 4096, 16384
PROFILES[echo-ws-limited]="1|10||512|ws-echo"          # 512, 4096

# /delay/10 holds every request for 10 ms, so the count caps the rate at 100
# requests a second per connection. 4096 leaves that cap at 409,600, above what
# 4 CPUs serve, and is under the 20,000 descriptors a process may open here.
PROFILES[async]="1|0||4096|async"                      # 32000

# The three paced profiles offer a rate the slowest side still carries, since a
# side that misses its rate is scored on the miss and on nothing else. Their
# connections are fewer for the same reason: requests that fall due while the
# connections open are lost, and on 4 CPUs opening 512 took over 2% of a run.
PROFILES[latency-1m]="1|0||128|latency-1m"             # 1024
PROFILES[latency-10k]="1|0||128|latency-10k"           # 1024
PROFILES[8gbit]="1|0||32|8gbit"                        # 512
ZRK_RATE_LATENCY_1M=40000                              # 1000000
ZRK_RATE_LATENCY_10K=10000                             # 10000
ZRK_RATE_8GBIT=5000                                    # 50000

# The server and the client each hold one descriptor a connection, and a
# process here may open 20,000. The step is a quarter of the ceiling where
# HttpArena's is a tenth, which keeps the ramp to five steps, and the rate
# keeps HttpArena's one request every 4 seconds on each connection.
PROFILES[connections-1m]="1|0||16000|connections-1m"   # 1000000
CONN_RAMP_STEP=4000                                    # 100000
GCANNON_RATE_CONNECTIONS_1M=4000                       # 250000
CONN1M_NOFILE=$(ulimit -Hn)                            # 2097152
if [ "$CONN1M_NOFILE" = unlimited ]; then
    CONN1M_NOFILE=2097152
fi
CONN1M_MEM_LIMIT=8g                                    # 96g

# HttpArena's order, less the profiles the entry does not list. async and
# connections-1m stay last, because the sockets they close linger for a minute.
PROFILE_ORDER=(
    baseline limited-conn json-comp json-tls 8gbit async-db
    baseline-h2 static-h2 baseline-h2c json-h2c baseline-h3 static-h3
    unary-grpc unary-grpc-tls
    echo-ws echo-ws-pipeline echo-ws-limited
    latency-1m latency-10k
    async connections-1m
)
