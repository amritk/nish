#!/bin/bash
# cloud-init user data for the DigitalOcean run (cloud.mjs droplet fills in
# BUNDLE_URL and ARGS): installs the latest Node 22, fetches the bundle from
# the deployed Worker's static assets, runs cli.mjs, and serves out/ on port
# 8080 so cloud.mjs can read status.txt, log.txt and result.json. cloud.mjs
# destroys the droplet when it has the result or gives up.
set -u
BUNDLE_URL="@BUNDLE_URL@"
ARGS="@ARGS@"
mkdir -p /root/jv/out && cd /root/jv
(cd out && nohup python3 -m http.server 8080 >/dev/null 2>&1 &)
say() { echo "$*" > out/status.txt; }
say installing
lscpu > out/lscpu.txt 2>&1
tarball=$(curl -fsSL https://nodejs.org/dist/latest-v22.x/ | grep -o 'node-v22[^"]*-linux-x64.tar.xz' | head -1)
curl -fsSL "https://nodejs.org/dist/latest-v22.x/$tarball" | tar -xJ -C /opt || { say "failed: node"; exit 1; }
NODE=$(ls -d /opt/node-v22*/bin)/node
for f in cli.mjs harness.mjs orders.mjs strict.wasm coerce.wasm side-0.mjs side-1.mjs side-2.mjs side-3.mjs side-4.mjs side-5.mjs; do
  curl -fsSL "$BUNDLE_URL/$f" -o "$f" || { say "failed: fetch $f"; exit 1; }
done
say running
if $NODE cli.mjs $ARGS --json out/result.json > out/log.txt 2>&1; then say done; else say "failed: cli exit $?"; fi
