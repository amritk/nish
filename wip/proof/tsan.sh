#!/bin/bash
# tsan.sh BASE NEW FILE... : each thread program under ThreadSanitizer, in i32 and f64, three runs each.
# The runtime is built with -DNISH_ASAN too, so every arena block is a malloc of its own and a release frees it:
# TSan then reports a read of released bytes as a race with the free. With CONTROL=1
# (i_loop_thr.ts only) each pass releases what it read right after the spawn: every run must then report races.
set -u; B=$1; N=$2; shift 2; O=${OUT:-build/proof-tsan}; mkdir -p "$O/rt"; U=""
for u in "" -text -os -parallel -cross -host -net -uring -simd -aes -sha256 -chacha20 -checksum -term -bytes -sandbox -shm -region -async; do
  o="$O/rt/runtime$u.o"; U="$U $o"; [ -f "$o" ] || clang -c -g -O1 -fsanitize=thread -DNISH_ASAN -DNISH_THREADS=1 -ftls-model=initial-exec -pthread "runtime/runtime$u.c" -o "$o" || exit 1
done
# TSan has no poisoning: the three ASan hooks runtime.c calls are empty here.
echo '#include <stddef.h>
void __asan_poison_memory_region(void const volatile *p, size_t n) { (void)p; (void)n; }
void __asan_unpoison_memory_region(void const volatile *p, size_t n) { (void)p; (void)n; }
const char *__asan_locate_address(void *a, char *n, size_t z, void **r, size_t *s) { (void)a; (void)n; (void)z; (void)r; (void)s; return ""; }' >"$O/rt/stub.c"
clang -c "$O/rt/stub.c" -o "$O/rt/stub.o" || exit 1; U="$U $O/rt/stub.o"
one() { f=$1; c=$2; m=$3; n=$(basename "$f" .ts); nish=$([ "$c" = base ] && echo "$B" || echo "$N"); d="$O/$c/$m/$n"; rm -rf "$d"; mkdir -p "$d/ll"
  NISH_ASAN=1 "$nish" "$f" -o "$d/ll/" --threads --number-mode "$m" --allow-panics 2>"$d/err" || { echo "$n $c $m: refused: $(head -1 "$d/err")"; return; }
  OUTD="$d" node --input-type=module -e '
import fs from "node:fs"; import { instrument } from "'"$PWD"'/tests/differential/asan.js";
const d = process.env.OUTD + "/ll/"; for (const f of fs.readdirSync(d)) { if (f.endsWith(".ll")) { const r = instrument(fs.readFileSync(d + f, "utf8")); if (r === null) process.exit(1);
  let t = r; if (process.env.CONTROL && /@nish_read_file\(i8\* %p, i8\*\* %read.out\)/.test(t)) { t = t.replace(/^(define [^\n]*@step\([\s\S]*?\n)(  %\d+ = call i32 @nish_read_file)([\s\S]*?)(\n  call void @nish\.ThreadScope\.spawn[^\n]*)/m, "$1  %ctl = call i64 @nish_arena_mark()\n$2$3$4\n  call void @nish_arena_release(i64 %ctl)"); if (t === r) process.exit(1); }
  fs.writeFileSync(d + f, t.replace("sanitize_address", "sanitize_thread")); } }' || { echo "$n $c $m: instrument failed"; return; }
  clang -g -O1 -fsanitize=thread -Wno-override-module "$d"/ll/*.ll $U -lm -pthread -o "$d/exe" 2>"$d/link" || { echo "$n $c $m: link failed"; return; }
  v=""; for k in 1 2 3; do setarch -R "$d/exe" >"$d/out$k" 2>"$d/san$k"; r=$?; v="$v rc=$r races=$(grep -c 'WARNING: ThreadSanitizer' "$d/san$k")"; done; echo "$n $c $m:$v [$(tr '\n' ' ' <"$d/out1" | cut -c1-40)]"; }
for f in "$@"; do for m in i32 f64; do for c in base new; do one "$f" $c $m; done; done; done
