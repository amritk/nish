#!/bin/bash
# dbg.sh <tree> <outdir>: one-stage debug compiler of <tree>/src
W=$1; D=$2; mkdir -p $D/build; rm -rf $D/src; cp -r $W/src $D/src
for x in std runtime scripts package.json node_modules; do [ -e $D/$x ] || ln -s $W/$x $D/$x; done
cd $D && $W/build/nish src/compile.ts --allow-panics --link build/nish --profile debug > build/log 2>&1; r=$?; grep -A4 -m3 error build/log | cut -c1-240; echo "dbg rc=$r"
