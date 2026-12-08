# The Nish interop server as a quic-interop-runner server endpoint.
#
#   docker build -f tests/interop/server.dockerfile -t nish-interop .
#
# The context is the repository. The first stage builds Nish from the
# checkout: the last release (the seed, which `scripts/fetch-seed.sh` checks
# against its published SHA-256) builds the compiler in `src/` with LLVM 18,
# and that compiler builds the server, `tests/link/net_interop_server`, and
# the gRPC server, `tests/link/net_grpc_interop` (`/grpc-server`), and the
# `nish/net/http-server` façade's WebSocket echo server for Autobahn,
# `tests/link/net_http_server_ws/autobahn.ts` (`/ws-facade-server`), with this
# checkout's `std/`. The second stage is the runner's endpoint image,
# whose `setup.sh` routes through the network simulator, with the server and
# `run-endpoint.sh` added. Every base image is pinned by digest.
FROM ubuntu:24.04@sha256:534baea6a22c03a63003dbc8dbe78fe34bc0d7e595d9a9dc9834884ff530eb55 AS build
# apt has no network timeout of its own: the workflows' APT_OPTS, here as well.
ARG APT_OPTS="-o Acquire::Retries=3 -o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30"
# The image names one host per source, archive.ubuntu.com and
# security.ubuntu.com, and on 2026-11-11 (run 43058056453 on PR #1413, and
# 43049778231) neither resolved inside the build: `apt-get update` only
# warned, and `install` failed on "Unable to locate package". So both sources
# go through a mirror list, which apt works through in order: the three hosts
# .github/apt-mirror.sh gives amd64 runners, with mirrors.ocf.berkeley.edu
# and mirrors.mit.edu ahead of the security host. Their /ubuntu/ trees serve
# amd64: a probe on 2026-12-08 got 200 from both for InRelease and every
# component's amd64 Packages.xz in noble, noble-updates, noble-backports and
# noble-security. An index that could not be fetched from any of them fails
# `update` (Error-Mode=any), naming the cause. Over http://: ca-certificates
# is not installed yet, and apt checks every index against the archive's
# signature whichever way it came. The grep fails an amd64 build whose
# sources the sed no longer matches; an arm64 build (a local one on an arm64
# host) names ports.ubuntu.com, which the list does not serve, and keeps its
# own sources.
#
# APT_OPTS bounds an idle connection, not a slow one. On runs 47782466528 and
# 48004098618 mirrors.edge.kernel.org timed out, archive.ubuntu.com served
# the InRelease files, and then apt printed nothing for nine minutes, until
# the step's 10-minute limit. So each apt-get here runs under
# `timeout -k 5 60`, as .github/actions/apt-install cuts its downloads (an
# update normally takes 6 s, the download 13 s): the packages are downloaded
# first and unpacked by an install that reads no network, so no cut lands
# inside dpkg. A cut or failed update or download is tried again, three times
# in all, with the list rotated to start just past the host of apt's last
# `Get:` line, the one it was reading when it stopped (one place on if it
# printed none), so the host that stalled goes last. Retries::Delay=false, as
# there: a dead mirror costs its 30 s timeout, not apt's backoff as well.
# The worst case, every call cut, is 3 x 65 + 3 x 65 + 65 = 455 s; the rest
# of the build took 118 s of passing run 47960117174's 143 s step, so that is
# about 573 s of the step's 600, little margin. A build that no mirror serves
# still fails. Bash, for the arrays, with pipefail so `tee`
# keeps apt-get's status.
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
RUN mirrors=(http://mirrors.edge.kernel.org/ubuntu/ http://archive.ubuntu.com/ubuntu/ \
      http://mirrors.ocf.berkeley.edu/ubuntu/ http://mirrors.mit.edu/ubuntu/ http://security.ubuntu.com/ubuntu/) \
 && packages=(ca-certificates curl clang-18 lld-18 llvm-18) \
 && bounded() { timeout -k 5 60 apt-get $APT_OPTS -o Acquire::Retries::Delay=false "$@"; } \
 && write_list() { \
      for i in "${!mirrors[@]}"; do printf '%s\tpriority:%s\n' "${mirrors[i]}" "$((i + 1))"; done \
        > /etc/apt/apt-mirrors.txt; \
    } \
 && retried() { \
      for attempt in 1 2 3; do \
        write_list; \
        bounded "$@" 2>&1 | tee /tmp/apt.log && return 0; \
        last="$(grep -oE '^Get:[0-9]+ http://[^ ]+' /tmp/apt.log | tail -n 1 | cut -d ' ' -f 2)/"; \
        next=1; \
        for i in "${!mirrors[@]}"; do [ "${mirrors[i]}" != "$last" ] || next=$((i + 1)); done; \
        mirrors=("${mirrors[@]:next}" "${mirrors[@]:0:next}"); \
        rm -rf /var/lib/apt/lists/partial/* /var/cache/apt/archives/partial/*; \
        echo "apt-get attempt $attempt cut at 60 s or failed; the next starts at ${mirrors[0]}"; \
      done; \
      echo "apt-get failed three times: $*" >&2; \
      return 1; \
    } \
 && write_list \
 && sed -i -E 's#https?://(archive|security)\.ubuntu\.com/ubuntu/?#mirror+file:/etc/apt/apt-mirrors.txt#g' \
      /etc/apt/sources.list.d/ubuntu.sources \
 && { [ "$(dpkg --print-architecture)" != amd64 ] \
      || grep -q 'mirror+file:' /etc/apt/sources.list.d/ubuntu.sources; } \
 && retried -o APT::Update::Error-Mode=any update \
 && retried install -y --no-install-recommends --download-only "${packages[@]}" \
 && bounded install -y --no-install-recommends --no-download "${packages[@]}" \
 && rm -rf /var/lib/apt/lists/* /tmp/apt.log \
 && for tool in clang llc llvm-as opt ld.lld wasm-ld lld; do ln -s "/usr/bin/$tool-18" "/usr/local/bin/$tool"; done
WORKDIR /nish
COPY install.sh package.json ./
COPY scripts/ scripts/
# The seed is the newest published release, as in ci.yml, unless SEED_VERSION
# names one: release.yml's `interop` job names the release it just published.
# Not package.json's version: on the release commit, and on every push until
# release.yml has published it, that names a release with no SHA256SUMS yet.
ARG SEED_VERSION=""
RUN sh scripts/fetch-seed.sh ${SEED_VERSION}
COPY src/ src/
COPY std/ std/
COPY runtime/ runtime/
# The compiler and the server panic on purpose in places, so both builds pass
# `--allow-panics` when the compiler lists it (scripts/nish-compiler.sh): the
# seed may be a release older than the flag.
RUN . scripts/nish-compiler.sh \
 && nish_allow_panics build/seed/bin/nish \
 && build/seed/bin/nish ${allow_panics[@]+"${allow_panics[@]}"} src/compile.ts --link build/nish
COPY tests/link/ tests/link/
RUN . scripts/nish-compiler.sh \
 && nish_allow_panics build/nish \
 && build/nish ${allow_panics[@]+"${allow_panics[@]}"} tests/link/net_interop_server/main.ts -o build/interop/ --link build/interop-server \
 && build/nish ${allow_panics[@]+"${allow_panics[@]}"} tests/link/net_grpc_interop/main.ts -o build/grpc/ --link build/grpc-server \
 && build/nish ${allow_panics[@]+"${allow_panics[@]}"} tests/link/net_http_server_ws/autobahn.ts -o build/ws-facade/ --link build/ws-facade-server

FROM martenseemann/quic-network-simulator-endpoint@sha256:3b2b9e6fa317da238c8140a7b6d2bf8d4d45a8464b873eecac3ff2a32520b71a
COPY --from=build /nish/build/interop-server /interop-server
COPY --from=build /nish/build/grpc-server /grpc-server
COPY --from=build /nish/build/ws-facade-server /ws-facade-server
COPY tests/interop/run-endpoint.sh /run_endpoint.sh
RUN chmod +x /run_endpoint.sh
ENTRYPOINT ["/run_endpoint.sh"]
