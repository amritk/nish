#!/usr/bin/env bash
# Prepare a directory for run.mjs: HttpArena at the recorded commit, the Nish
# entry and the nish4 host file copied in, and every image built.
#
#   bench/httparena/placement/setup.sh <directory>
#
# This is the one place a small container is accommodated. It patches limits,
# image builds, where two counters are read and, on a kernel without IPv6 or
# kernel TLS, the two sides that need them. It never patches a load shape or a
# metric, and it prints the patch it applied. Rerunning it resets the checkout and builds
# only the images that are missing or whose sources changed.
set -euo pipefail

HTTPARENA_COMMIT=3433ebf3eb09a8be177a36f4fe1f0b130abbd6f9
GCANNON_COMMIT=a7ab6f907f87688652931cf04a0e2d9cf79e8a4a
SIDES=(nish rama libuvcpp genhttp-ioxide proa)

HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
ENTRY=$(dirname "$HERE")
[ $# -eq 1 ] || { echo "usage: $0 <directory>" >&2; exit 2; }
ARENA=$1

# -- The checkout --------------------------------------------------------------
# A directory that is not this script's own checkout is refused, because the
# reset below would throw its changes away.
if [ -e "$ARENA" ] && [ ! -e "$ARENA/.git/nish-placement" ] && [ -n "$(ls -A "$ARENA")" ]; then
    echo "$ARENA exists and setup.sh did not make it" >&2
    exit 2
fi
mkdir -p "$ARENA"
ARENA=$(cd "$ARENA" && pwd)
export GIT_LFS_SKIP_SMUDGE=1
if [ ! -e "$ARENA/.git/nish-placement" ]; then
    git init -q "$ARENA"
    git -C "$ARENA" remote add origin https://github.com/MDA2AV/HttpArena.git
    touch "$ARENA/.git/nish-placement"
fi
# run.mjs refuses a directory without this, so an entry copied in by a run that
# stopped before the build is never measured under the previous image.
READY=$ARENA/.git/nish-placement-ready
rm -f "$READY"
git -C "$ARENA" cat-file -e "$HTTPARENA_COMMIT^{commit}" 2>/dev/null \
    || git -C "$ARENA" fetch -q --depth 1 origin "$HTTPARENA_COMMIT"
git -C "$ARENA" checkout -q --force --detach "$HTTPARENA_COMMIT"

# Without the README, whose edits would otherwise make a new image. Afresh, so
# no file of an earlier entry stays in the build.
rm -rf "$ARENA/frameworks/nish"
mkdir -p "$ARENA/frameworks/nish"
cp "$ENTRY"/{main.ts,server.ts,db.ts,meta.json} "$ARENA/frameworks/nish/"
cp "$ENTRY/nish.dockerfile" "$ARENA/frameworks/nish/Dockerfile"
cp "$HERE/host-nish4.sh" "$ARENA/scripts/lib/hosts/nish4.sh"

# -- The patch -----------------------------------------------------------------
# httparena.patch reuses a built image, finds a hybrid host's counters, and
# takes libuvcpp's OpenSSL 3.5.0 source from crates.io, since some sandboxes
# refuse GitHub archives. The limits are this container's own, so they are
# filled in here.
git -C "$ARENA" apply "$HERE/httparena.patch"
nofile=$(ulimit -Hn)
memlock=$(ulimit -Hl)
patched=(benchmark.sh validate.sh lib/redis.sh lib/framework.sh
         lib/tools/h2load.sh lib/tools/zrk.sh lib/tools/gcannon.sh)
if [ "$memlock" != unlimited ]; then
    (cd "$ARENA/scripts" && sed -i "s/memlock=-1:-1/memlock=$((memlock * 1024)):$((memlock * 1024))/g" "${patched[@]}")
fi
if [ "$nofile" != unlimited ] && [ "$nofile" -lt 1048576 ]; then
    (cd "$ARENA/scripts" && sed -i "s/nofile=1048576:1048576/nofile=$nofile:$nofile/g" "${patched[@]}")
fi
# A kernel without IPv6 stops rama and genhttp-ioxide at start-up, since each
# opens an IPv6 socket for traffic the load generators send over IPv4. A kernel
# without the TLS module stops genhttp-ioxide too, so there it encrypts in
# OpenSSL.
replace() {
    local file=$ARENA/frameworks/$1
    grep -qF -- "$2" "$file" || { echo "$1 no longer has: $2" >&2; exit 1; }
    sed -i "s/$2/$3/g" "$file"
}
if [ ! -e /proc/net/if_inet6 ]; then
    replace rama/src/server.rs 'default_ipv6(8443)' 'default_ipv4(8443)'
    replace genhttp-ioxide/Program.cs 'HttpProtocols.Http1);' 'HttpProtocols.Http1, dualStack: false);'
    replace genhttp-ioxide/Program.cs 'HttpProtocols.Http1AndHttp2);' 'HttpProtocols.Http1AndHttp2, dualStack: false);'
    replace genhttp-ioxide/Program.cs 'HttpProtocols.All);' 'HttpProtocols.All, dualStack: false);'
fi
modprobe tls 2>/dev/null || true
if ! grep -qw tls /proc/sys/net/ipv4/tcp_available_ulp 2>/dev/null; then
    replace genhttp-ioxide/Program.cs 'TxKernelTls = kernelTls' 'TxKernelTls = false'
fi
git -C "$ARENA" --no-pager diff

# -- Images --------------------------------------------------------------------
# Built by hand, not by benchmark.sh, for the host network (the only one with a
# route out in some sandboxes) and for a pinned gcannon.
have() { docker image inspect "$1" >/dev/null 2>&1; }
# label_of <image> <label>: empty for an image that is not there
label_of() { docker image inspect -f "{{index .Config.Labels \"$2\"}}" "$1" 2>/dev/null || true; }

build_args=(--network host)
HTTPS_PROXY="${HTTPS_PROXY:-${https_proxy:-}}"

# Docker Hub limits anonymous pulls, so its official images come from Google's
# mirror and are tagged with the name the Dockerfiles ask for. Behind a proxy
# that re-signs TLS each also gets the proxy's CA and https apt sources, which
# leaves every Dockerfile as its author wrote it.
ca_dir=$(mktemp -d)
trap 'rm -rf "$ca_dir"' EXIT
if [ -n "$HTTPS_PROXY" ]; then
    build_args+=(--build-arg "HTTPS_PROXY=$HTTPS_PROXY" --build-arg "https_proxy=$HTTPS_PROXY")
    ca=${SSL_CERT_FILE:-/etc/ssl/certs/ca-certificates.crt}
    if ! cp "$ca" "$ca_dir/proxy-ca.crt"; then
        echo "HTTPS_PROXY is set and its CA bundle $ca cannot be read; set SSL_CERT_FILE" >&2
        exit 2
    fi
fi
cat > "$ca_dir/Dockerfile" <<'DOCKERFILE'
ARG BASE
FROM ${BASE}
COPY proxy-ca.crt /etc/ssl/certs/ca-certificates.crt
COPY proxy-ca.crt /usr/local/share/ca-certificates/proxy-ca.crt
ENV SSL_CERT_FILE=/usr/local/share/ca-certificates/proxy-ca.crt \
    CURL_CA_BUNDLE=/usr/local/share/ca-certificates/proxy-ca.crt \
    GIT_SSL_CAINFO=/usr/local/share/ca-certificates/proxy-ca.crt \
    CARGO_HTTP_CAINFO=/usr/local/share/ca-certificates/proxy-ca.crt
RUN find /etc/apt -name '*.list' -o -name '*.sources' | xargs -r sed -i 's|http://|https://|g'
LABEL nish.placement.base=proxy
DOCKERFILE

base_image() {
    local name=$1 from=$1
    case "$name" in */*) ;; *) from=mirror.gcr.io/library/$name ;; esac
    # postgres runs as it is: nothing is built on it.
    if [ -z "$HTTPS_PROXY" ] || [ "$name" = postgres:18 ]; then
        have "$name" || { docker pull -q "$from" && docker tag "$from" "$name"; }
        return
    fi
    [ "$(label_of "$name" nish.placement.base)" = proxy ] && return
    # Kept under a name of its own, since the build below takes over `name`.
    local plain=nish-placement-plain/$name
    if ! have "$plain"; then docker pull -q "$from"; docker tag "$from" "$plain"; fi
    docker build -q -t "$name" --build-arg "BASE=$plain" "$ca_dir"
}

dockerfiles=()
for side in "${SIDES[@]}"; do dockerfiles+=("$ARENA/frameworks/$side/Dockerfile"); done
for tool in gcannon h2load h2load-h3 wrk zrk; do dockerfiles+=("$ARENA/docker/$tool.Dockerfile"); done
mapfile -t bases < <(awk 'FNR == 1 { split("", stage) }
    toupper($1) == "FROM" { if (!($2 in stage)) print $2; if (toupper($3) == "AS") stage[$4] = 1 }' \
    "${dockerfiles[@]}" | sort -u)
for base in "${bases[@]}" postgres:18; do
    echo "base image $base"
    base_image "$base"
done

# build <tag> <context> [docker build options]
build() {
    local tag=$1 context=$2 source
    shift 2
    # The options count too: a new build argument is a new image.
    source=$({
        printf '%s\n' "$@"
        cd "$context" && find . -type f -print0 | sort -z | xargs -0 sha256sum
    } | sha256sum | cut -d' ' -f1)
    if [ "$(label_of "$tag" nish.placement.source)" = "$source" ]; then
        echo "image $tag: already built"
        return
    fi
    echo "image $tag: building"
    docker build -q "${build_args[@]}" --label "nish.placement.source=$source" -t "$tag" "$@" "$context"
}

tools=$ARENA/docker
build gcannon:latest "$tools" --build-arg "GCANNON_REF=$GCANNON_COMMIT" -f "$tools/gcannon.Dockerfile"
build h2load:1.69.0 "$tools" -f "$tools/h2load.Dockerfile"
build h2load-h3:local "$tools" -f "$tools/h2load-h3.Dockerfile"
build wrk:local "$tools" -f "$tools/wrk.Dockerfile"
build zrk:local "$tools" -f "$tools/zrk.Dockerfile"
for side in "${SIDES[@]}"; do
    build "httparena-$side" "$ARENA/frameworks/$side"
done
touch "$READY"
echo "ready: $ARENA"
