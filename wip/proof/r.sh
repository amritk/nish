#!/bin/bash
# usage: C="wtb44 dbg3d" bash r.sh files ; prints per compiler, per number mode
S=/tmp/scratch; cd scratch/pf
for p in "$@"; do n=$(basename $p .ts); for m in ${M:-i32 f64}; do l="$n $m"; for c in ${C:-wtb44 dbg3d}; do d=o/$c/$m; mkdir -p $d
if timeout 100 scratch/$c/build/nish $p --allow-panics --number-mode $m --link $d/$n -o $d/ >$d/$n.log 2>&1 </dev/null; then timeout 60 ./$d/$n >$d/$n.txt 2>&1 </dev/null; l="$l | rc$? $(tr '\n' ' ' <$d/$n.txt|cut -c1-40)"
T=; case $n in *thr*) T=--threads;; esac
timeout 200 node scratch/wt3/tests/differential/asan.js $p --compiler scratch/$c/build/nish $T >$d/$n.asan 2>&1 </dev/null; a=$(grep -o 'clean\|heap-use[a-z-]*\|heap-[a-z-]*\|[Ss]kip[a-z]*' $d/$n.asan | head -1); l="$l asan:${a:-?}"; else l="$l | REF $(grep -m1 'error' $d/$n.log|sed 's/^[^ ]* //'|cut -c1-150)"; fi; done; echo "$l"; done; done
