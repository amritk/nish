#!/usr/bin/env bash
# Line by line, the ring runtime's instructions per request: runs
# `callgrind_annotate --auto=yes` on the two outputs callgrind.sh leaves in its
# --out directory (cg.N1 and cg.N2) and prints, for each line of
# runtime/runtime-uring.c and runtime/runtime-net.c, `(Ir at N2 - Ir at N1) /
# (N2 - N1)` beside its source: what one request retires on that line, inlined
# copies included (an inlined line counts where it is written, not where it
# was inlined). Line 0 is callgrind's "unidentified lines": instructions the
# compiler gave no line. Lines under --min (default 0.3) are left out.
#
#   bash bench/http-server-ring/callgrind.sh --out /tmp/cg
#   bash bench/http-server-ring/annotate.sh --out /tmp/cg [--n1 2000 --n2 22000] [--min 0.3]
#
# Run it from the checkout whose runtime/ the outputs were built from:
# callgrind_annotate reads the source lines from there.
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
out="${TMPDIR:-/tmp}/http-server-ring-callgrind"
n1=2000
n2=22000
min=0.3
while [ $# -gt 0 ]; do
  case "$1" in
  --out) out="$2"; shift ;;
  --n1) n1="$2"; shift ;;
  --n2) n2="$2"; shift ;;
  --min) min="$2"; shift ;;
  *)
    echo "usage: annotate.sh [--out DIR] [--n1 N] [--n2 N] [--min IR]" >&2
    exit 2
    ;;
  esac
  shift
done
for f in "$out/cg.$n1" "$out/cg.$n2"; do
  if [ ! -f "$f" ]; then
    echo "annotate.sh: no $f (run callgrind.sh --out $out --n1 $n1 --n2 $n2 first)" >&2
    exit 2
  fi
done

cd "$root"
# --context=0 prints each counted line under its own `-- line N` header, so a
# count is keyed by the header's file and line.
annotate() {
  callgrind_annotate --auto=yes --show=Ir --threshold=100 --context=0 "$1" 2>/dev/null |
    awk '
      /^-- Auto-annotated source: / { file = $4; next }
      /^-- line [0-9]+ / { line = $3; next }
      /^$/ { line = ""; next }
      file !~ /runtime-(uring|net)\.c$/ { next }
      /<counts for unidentified lines/ { n = $1; gsub(",", "", n); print file ":0\t" n; next }
      line != "" && /^ *[0-9,]+ \(/ { n = $1; gsub(",", "", n); print file ":" line "\t" n; line = "" }'
}
annotate "$out/cg.$n1" >"$out/annotate.$n1"
annotate "$out/cg.$n2" >"$out/annotate.$n2"
awk -F '\t' -v d=$((n2 - n1)) -v min="$min" '
  FNR == NR { a[$1] = $2; next }
  {
    v = ($2 - a[$1]) / d
    if (v >= min || v <= -min) {
      split($1, p, ":")
      if (!(p[1] in src)) { i = 0; while ((getline s < p[1]) > 0) src[p[1], ++i] = s; src[p[1]] = 1 }
      text = p[2] == 0 ? "(no line: spills, moves and prologues the compiler gave no line)" : src[p[1], p[2]]
      printf "%-24s %7.2f  %s\n", $1, v, text
    }
  }' "$out/annotate.$n1" "$out/annotate.$n2" | sort -t: -k1,1 -k2,2n
