# The image template of the Nish language entry of the-benchmarker/web-frameworks:
# `bundle exec rake config` renders nish/Dockerfile into each framework's
# .Dockerfile.<engine>, so this file is copied there under that name (the
# repository's file-name lint keeps it lower-case here). It installs a released
# compiler with install.sh, fetched from the release's own tag (it checks the
# download's SHA-256 before unpacking), and LLVM 18 for the link.
FROM ubuntu:24.04 AS build

# A failed download fails the build rather than piping nothing into sh.
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ARG NISH_VERSION=0.61.0

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl clang-18 lld-18 llvm-18 \
 && rm -rf /var/lib/apt/lists/*

ENV CC=clang-18 \
    NISH_INSTALL=/opt/nish \
    PATH=/opt/nish/bin:/usr/lib/llvm-18/bin:$PATH

RUN curl -fsSL https://raw.githubusercontent.com/amritk/nish/v${NISH_VERSION}/install.sh | sh -s -- "$NISH_VERSION"

WORKDIR /usr/src/app

{{#files}}
  COPY '{{source}}' '{{target}}'
{{/files}}

# A bench program: the std server's constructors keep their limit panics, so
# the package is held to the noPanic list only.
# strict: the image has a release from install.sh and no scripts/nish-compiler.sh, so it passes the flag itself
RUN nish --allow-panics main.ts --link entry --profile speed

FROM ubuntu:24.04

RUN apt-get update \
 && apt-get install -y --no-install-recommends curl \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /opt/web

COPY --from=build /usr/src/app/entry /opt/web/entry

HEALTHCHECK CMD curl --fail http://0.0.0.0:3000 || exit 1

ENTRYPOINT {{{command}}}
