# The HttpArena image of the Nish entry. HttpArena builds
# frameworks/nish/Dockerfile, so this file is copied there under that name (the
# repository's file-name lint keeps it lower-case here). HttpArena runs its CMD
# with no arguments under --network host, with the dataset mounted at
# /data/dataset.json, the static files at /data/static (served at /static/*),
# Postgres named by DATABASE_URL and, for a TLS profile, the certificate and key
# at /certs. It installs a released compiler with
# install.sh, which checks the download's SHA-256 before unpacking it, and LLVM
# 18 for the link. install.sh is fetched from the release's own tag, not from
# `main`.
FROM ubuntu:24.04

# A failed download fails the build rather than piping nothing into sh.
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ARG NISH_VERSION=0.54.0

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl clang-18 lld-18 llvm-18 \
 && rm -rf /var/lib/apt/lists/*

ENV CC=clang-18 \
    NISH_INSTALL=/opt/nish \
    PATH=/opt/nish/bin:/usr/lib/llvm-18/bin:$PATH

RUN curl -fsSL https://raw.githubusercontent.com/amritk/nish/v${NISH_VERSION}/install.sh | sh -s -- "$NISH_VERSION"

WORKDIR /nish
COPY main.ts server.ts db.ts ./
# A bench program, built as bench/techempower/run.sh builds one: the std
# server's constructors keep their limit panics, so the package is held to the
# noPanic list only.
# strict: the image has a release from install.sh and no scripts/nish-compiler.sh, so it passes the flag itself
RUN nish --allow-panics main.ts --link entry --profile speed

EXPOSE 8080 8081 8082 8443 8443/udp

# Two entries, because one server holds one h2c carrier and HttpArena wants
# h2c on two ports: gRPC by prior knowledge on 8080 beside HTTP/1.1, the h2c
# profiles on 8082. The first serves HTTP/1.1 and h2c by its preface on 8080
# (no h2c port, -1), every interface, HTTP/1.1 slots sized for
# connections-1m's million (slots 0), one worker a core, the mounted dataset,
# HTTP/1.1 over TLS on 8081, and HTTP/2 over TLS and HTTP/3 on 8443, with the
# pair HttpArena mounts at /certs. That mount is there only for a TLS profile;
# without it the entry serves no TLS and no HTTP/3. The second serves h2c
# alone on 8082 (no HTTP/1.1 port, -1) and no TLS (no certificate at "none").
# bash waits for either and stops both when one ends, exiting with its
# status, or when the container is stopped, exiting 0.
CMD ["bash", "-c", "trap 'kill $(jobs -p) 2>/dev/null; wait; exit 0' TERM INT; ./entry 8080 -1 0.0.0.0 0 0 /data/dataset.json 8081 /certs/server.crt /certs/server.key 8443 & ./entry -1 8082 0.0.0.0 0 0 /data/dataset.json 8081 none none 8443 & wait -n; status=$?; kill $(jobs -p) 2>/dev/null; wait; exit $status"]
