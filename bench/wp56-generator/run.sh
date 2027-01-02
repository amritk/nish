#!/usr/bin/env bash
# WP56's gate bench (docs/wp56-flat-memory-generators.md, section 8): the peak
# RSS and wall time of a file generator, by how many files it writes.
#
#   npm run build && bash bench/wp56-generator/run.sh [--rounds N]
#   bash bench/wp56-generator/run.sh --no-index   # the same, with no index file
#   CPU=2 bash bench/wp56-generator/run.sh     # pin to another CPU
#   NISH=<compiler> bash bench/wp56-generator/run.sh
#
# Every run reads one spec, 25 MB with 8,000 schemas, and builds the whole
# model, then writes the first N schemas: one file each, plus an index. So N = 0
# is the same run with generation skipped, and a row's RSS less that row's is
# what generation added, with the spec and the model equal in both. A spec per
# size would move the model along with the file count, which is the thing held
# still here. The `single` rows put about 10 MB of schemas in one file.
#
# Every generator also runs as a byte-identical copy, which is the noise band.
# A round runs every side once at every size, and each round starts from the
# next side. Generators are checked to write identical files, in each mode they
# share, before the table.
#
# `--no-index` measures what the index costs. It edits the source, because a flag
# read at run time would leave the index in the program, and the compiler decides
# what a loop pass may give back from the program. `no_index` holds the edits; the
# edited programs are built from build/bench/wp56-generator/src.
#
# A new generator is one file here and its name in `generators` (and in
# `singles`, if it has the mode). The samples stay in
# build/bench/wp56-generator/samples.tsv. Linux only: `taskset`, bench/rss.c.
set -euo pipefail

root=$(cd "$(dirname "$0")/../.." && pwd)
here="$root/bench/wp56-generator"
out="$root/build/bench/wp56-generator"
generators=(naive today builder flush)
singles=(today builder flush)
sizes=(0 1000 2000 4000 8000)
# The count whose one file is the nearest to 10,000,000 bytes.
single_count=3951
# What `--no-index` deletes from each generator, as a sed script, and how many
# lines that has to be.
declare -A no_index=(
  [naive]='/^  if (job.schemas.length > 0) {$/,/^  }$/d; /\bindex\b/d'
  [today]='/^ *emitIndex(job)$/d'
  [builder]='/^ *emitIndex(job)$/d'
  [flush]='/^ *emitIndex(job)\.expect(/d'
)
declare -A no_index_lines=([naive]=5 [today]=1 [builder]=1 [flush]=1)
rounds=5
index=1
cpu="${CPU:-1}"

usage() {
  echo "usage: bash bench/wp56-generator/run.sh [--rounds N] [--no-index]" >&2
  exit 2
}
while [ $# -gt 0 ]; do
  case "$1" in
    --rounds)
      [[ "${2:-}" =~ ^[1-9][0-9]*$ ]] || usage
      rounds=$2
      shift 2
      ;;
    --no-index)
      index=0
      shift
      ;;
    *) usage ;;
  esac
done

. "$root/scripts/nish-compiler.sh"
nish_compiler "${NISH:-$root/build/nish}"
nish_allow_panics "${compiler[@]}"

mkdir -p "$out"
clang -O2 "$root/bench/rss.c" -o "$out/rss"
node "$here/make-spec.mjs" "$out/spec.json"
source_dir=$here
if [ "$index" = 0 ]; then
  source_dir="$out/src"
  rm -rf "$source_dir"
  mkdir "$source_dir"
  cp "$here/model.ts" "$source_dir/"
  edited=()
  for name in "${generators[@]}"; do
    edit=${no_index[$name]:?has no --no-index edit for $name}
    sed "$edit" "$here/$name.ts" > "$source_dir/$name-no-index.ts"
    deleted=$(($(wc -l < "$here/$name.ts") - $(wc -l < "$source_dir/$name-no-index.ts")))
    [ "$deleted" = "${no_index_lines[$name]}" ] \
      || { echo "--no-index deleted $deleted lines of $name.ts, not ${no_index_lines[$name]}" >&2; exit 1; }
    edited+=("$name-no-index")
  done
  generators=("${edited[@]}")
  # The one file has no index to leave out.
  singles=()
fi
sides=()
for name in "${generators[@]}"; do
  "${compiler[@]}" ${allow_panics[@]+"${allow_panics[@]}"} "$source_dir/$name.ts" --link "$out/$name" \
    > "$out/$name.log" 2>&1 || { cat "$out/$name.log" >&2; exit 1; }
  cp "$out/$name" "$out/$name-copy"
  sides+=("$name" "$name-copy")
done

single_sides=()
for name in "${singles[@]}"; do
  single_sides+=("$name" "$name-copy")
done

# Generators $3.. must write what the first of them does, at $1 schemas, with
# the mode argument $2 when it is not empty. The runs that follow all start with
# a warm page cache because of these.
check_same() {
  local count=$1 mode=$2 reference=$3 name
  shift 2
  for name in "$@"; do
    rm -rf "$out/files-$name"
    mkdir "$out/files-$name"
    "$out/$name" "$out/spec.json" "$out/files-$name" "$count" ${mode:+"$mode"} > /dev/null
    [ "$name" = "$reference" ] || diff -r "$out/files-$reference" "$out/files-$name" > /dev/null \
      || { echo "$name does not write what $reference does at $count schemas${mode:+, $mode}" >&2; exit 1; }
  done
}
check_same "${sizes[-1]}" "" "${generators[@]}"
[ ${#singles[@]} = 0 ] || check_same "$single_count" single "${singles[@]}"

# One run of side $1 at $2 schemas, into an empty directory: a line of samples.
sample() {
  local side=$1 count=$2 mode=${3:-files} start end rss bytes
  rm -rf "$out/files"
  mkdir "$out/files"
  start=$EPOCHREALTIME
  rss=$(taskset -c "$cpu" "$out/rss" "$out/$side" "$out/spec.json" "$out/files" "$count" ${3:+"$3"})
  end=$EPOCHREALTIME
  bytes=$(find "$out/files" -type f -printf '%s\n' | awk '{ sum += $1 } END { print sum + 0 }')
  printf '%s\t%s\t%s\t%s\t%s\t%s\n' "$mode" "$count" "$side" "$rss" "$bytes" \
    "$((${end/./} - ${start/./}))" >> "$out/samples.tsv"
}

printf 'mode\tcount\tside\trss_kb\tbytes\twall_us\n' > "$out/samples.tsv"
for ((round = 0; round < rounds; round++)); do
  for count in "${sizes[@]}"; do
    for ((i = 0; i < ${#sides[@]}; i++)); do
      sample "${sides[(i + round) % ${#sides[@]}]}" "$count"
    done
  done
  for ((i = 0; i < ${#single_sides[@]}; i++)); do
    sample "${single_sides[(i + round) % ${#single_sides[@]}]}" "$single_count" single
  done
done
rm -rf "$out/files" "$out"/files-*

echo
echo "$rounds rounds, CPU $cpu of $(sed -n 's/^model name[^:]*: //p' /proc/cpuinfo | head -1)"
echo
node "$here/summary.mjs" "$out/samples.tsv"
