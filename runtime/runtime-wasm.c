/* Nish runtime for the freestanding wasm profile (WP8): the arena and the
 * array cold paths, without libc. Link it next to the module when a function
 * takes or returns an array:
 *   scripts/build.sh x.ll runtime/runtime-wasm.c -o x.wasm --profile wasm
 *
 * Linear memory past `__heap_base` (the linker's end-of-data symbol) is one
 * arena chunk that grows with `memory.grow`; there is no chunk list because
 * wasm memory never shrinks. Field widths follow the IR contract
 * (`%struct.nish_arena = type { i8*, i64, i64, i8* }`), not size_t: wasm32
 * pointers are 4 bytes, and the inlined fast path in every compiled function
 * bumps the 64-bit `off` field directly. Panics are `unreachable` (a JS
 * RuntimeError); there is no stderr to write a message to, so under
 * wasm-host the page is told first (NISH_DIE). Strings are
 * runtime-text.c's, which build.sh links beside this file when the IR builds
 * one; I/O needs a WASI runtime and is not provided. */
#include <stddef.h>
#include <stdint.h>

/* Clang knows the `__builtin_wasm_memory_*` builtins on wasm32 and skips
   these declarations; a reader that does not (CodeQL's C extractor) gets
   their signatures rather than an implicit `int` declaration. */
#ifndef __has_builtin
#define __has_builtin(x) 0
#endif
#if !__has_builtin(__builtin_wasm_memory_size)
uintptr_t __builtin_wasm_memory_size(int);
uintptr_t __builtin_wasm_memory_grow(int, uintptr_t);
#endif

/* ---- compiler-rt's `__multi3`, the low 128 bits of a 128-bit product.
 * LLVM calls it on wasm32 for an overflow-checked i64 multiply
 * (`llvm.smul.with.overflow.i64`), an i128 multiply, and a high product of
 * four 32x32 ones it folds back into one, and the wasm links carry no
 * compiler-rt. scripts/build.sh compiles this alone, with
 * NISH_WASM_MULTI3_ONLY, and links it as an archive member is linked: only
 * into a module that calls it, so the rest of the file is left out of that
 * build and this out of every other. The low 64 bits of `a * b` and their
 * carry come from four 32x32->64 products, as runtime-text.c's
 * `nish_umul128` builds them; the cross terms `al * bh + ah * bl` reach only
 * the high word, mod 2^64. No i128 multiply is written here: it would call
 * this function. tests/run.js's `wasm-multi3` checks the products. */
#ifdef NISH_WASM_MULTI3_ONLY
__int128 __multi3(__int128 a, __int128 b) {
  uint64_t al = (uint64_t)a, ah = (uint64_t)((unsigned __int128)a >> 64);
  uint64_t bl = (uint64_t)b, bh = (uint64_t)((unsigned __int128)b >> 64);
  uint64_t a0 = (uint32_t)al, a1 = al >> 32, b0 = (uint32_t)bl, b1 = bl >> 32;
  uint64_t p00 = a0 * b0, p01 = a0 * b1, p10 = a1 * b0, p11 = a1 * b1;
  uint64_t mid = (p00 >> 32) + (uint32_t)p01 + (uint32_t)p10;
  uint64_t lo = (mid << 32) | (uint32_t)p00;
  uint64_t hi = p11 + (p01 >> 32) + (p10 >> 32) + (mid >> 32) + al * bh + ah * bl;
  return (__int128)(((unsigned __int128)hi << 64) | lo);
}
#else

/* Thread-local storage for the arena (WP20 T0), mirroring runtime.c and
 * nish.h so the three definitions of this macro cannot drift. Built with
 * `--threads` alone (no NISH_WASM_THREADS) the module still has one thread:
 * `_Thread_local` in a non-shared memory is one ordinary block of linear
 * memory, so `nish --threads` targeting wasm links rather than failing over a
 * storage class that means nothing there. scripts/build.sh's wasm-host arm
 * adds NISH_WASM_THREADS under `--threads` (WP89 §21): shared memory, the
 * atomics feature, and workers the page spawns, each with its own block. */
#ifdef NISH_THREADS
#define NISH_TLS _Thread_local
#else
#define NISH_TLS
#endif

struct nish_arena { char *buf; uint64_t off; uint64_t cap; void *chunks; };
NISH_TLS struct nish_arena nish_arena;

#if defined(NISH_WASM_MEMORIES) && NISH_WASM_MEMORIES == 2
/* The arena's highest top since the module started (finding 2 of S2's
   review): a release moves the top down and leaves the released bytes as
   they were, so the page's copies (`nish_page_span`) start above this, not
   above the current top. Every runtime site that lowers `off` does so through
   NISH_ARENA_LOWER, which keeps the peak first and drops each lend record
   (below) that names a block above the new top (finding A of S2's second
   review); the compiler's loop-pass rewind calls nish_arena_release under
   this flag rather than storing `off` itself (src/codegen/emit.ts `releasePass`). */
static uint64_t nish_arena_peak;
#define NISH_ARENA_KEEP_PEAK() (nish_arena_peak = nish_arena.off > nish_arena_peak ? nish_arena.off : nish_arena_peak)
/* One function, not a macro: each lowering site calls it (WP59 S3's size budget). */
static void nish_arena_lower(uint64_t to);
__attribute__((noreturn)) static void nish_refuse(void);
#define NISH_ARENA_LOWER(to) nish_arena_lower(to)
#else
#define NISH_ARENA_LOWER(to) (nish_arena.off = (to))
#endif

_Static_assert(sizeof(struct nish_arena) == 32, "arena layout is ABI: runtime.ts, nish.h");
_Static_assert(offsetof(struct nish_arena, off) == 8, "the inlined allocator bumps field 1");
_Static_assert(offsetof(struct nish_arena, cap) == 16, "the inlined allocator reads field 2");
_Static_assert(offsetof(struct nish_arena, chunks) == 24, "arena layout is ABI");

/* WP50 stage 3: a module for a page (`scripts/build.sh --profile wasm-host`,
 * which compiles this file with -DNISH_WASM_HOST) reports each panic to the
 * page before it traps, through the import `nish.panic`. `kind` is one of the
 * NISH_PANIC_* below; `site` numbers the call in `<out>.sites.json`, or is -1
 * for a panic the compiler did not tag (one this runtime raises itself);
 * `msg`/`len` are a message's bytes in linear memory (kind panic only) and
 * `a`, `b` its numbers: an index and a length, a slice's start and end (its
 * length in `len`), an arithmetic operator, an exit code. The page's loader
 * formats the message, marks the module dead and throws, so the import does
 * not return; the trap after it is for a page that returns anyway. Without
 * NISH_WASM_HOST (`--profile wasm`) each panic is the bare trap it was. */
#define NISH_PANIC_MESSAGE 0
#define NISH_PANIC_INDEX 1
#define NISH_PANIC_SLICE 2
#define NISH_PANIC_ARITH 3
#define NISH_PANIC_MEMORY 4
#define NISH_PANIC_EXIT 5
#ifdef NISH_WASM_HOST
__attribute__((import_module("nish"), import_name("panic"))) void nish_host_panic(
    int32_t kind, int32_t site, const void *msg, uint32_t len, double a, double b);
#if defined(NISH_WASM_MEMORIES) && NISH_WASM_MEMORIES == 2
/* With two memories the page reads `memory`, memory 1, so a message's bytes
   are copied into memory 1 first (WP59 §5.4, `nish_die_page` below). */
__attribute__((noreturn)) void nish_die_page(int32_t kind, int32_t site, const void *msg, uint32_t len, double a, double b);
#define NISH_DIE(kind, site, msg, len, a, b) nish_die_page((kind), (site), (msg), (len), (a), (b))
#else
#define NISH_DIE(kind, site, msg, len, a, b)              \
  do {                                                    \
    nish_host_panic((kind), (site), (msg), (len), (a), (b)); \
    __builtin_trap();                                     \
  } while (0)
#endif
#else
#define NISH_DIE(kind, site, msg, len, a, b) __builtin_trap()
#endif

extern unsigned char __heap_base;
#define NISH_PAGE ((uint64_t)65536)

/* ---- Wasm threads (WP89 §21): `scripts/build.sh --profile wasm-host
 * --threads` compiles this file with -DNISH_WASM_THREADS, -matomics and a
 * shared, imported memory, and the page loader (runtime/page-gfx.mjs, nish/page/gfx)
 * runs one instance of the module on each Web Worker of its pool. Every
 * instance shares the one linear memory, so this half replaces the single
 * arena chunk above with runtime.c's chunk list, each chunk from a locked
 * size-class allocator (`nish_wasm_malloc`), and a panic on a worker is
 * recorded for the main thread to raise: a worker's page has no sites table
 * and no card to show it on. Without the define nothing here is compiled and
 * the single-threaded module is byte for byte what it was. */
#ifdef NISH_WASM_THREADS
#ifndef NISH_WASM_HOST
#error "wasm threads need the wasm-host profile: a worker's panic is raised through nish.panic"
#endif
/* Set by `nish_worker_run` (runtime-parallel.c) on a worker of the pool. */
_Thread_local int32_t nish_wasm_worker;
/* The first worker panic: 0 none, 1 being written, 2 recorded, 3 a bare trap
   (`nish_worker_failed`). The main thread's join reads it and raises the
   panic with `nish_wasm_replay`. The message stays readable: a worker's
   arena is never reset after a trap. */
int32_t nish_wasm_failed;
static struct {
  int32_t kind, site;
  const void *msg;
  uint32_t len;
  double a, b;
} nish_wasm_failure;

_Noreturn void nish_wasm_die(int32_t kind, int32_t site, const void *msg, uint32_t len, double a, double b) {
  if (nish_wasm_worker) {
    int32_t none = 0;
    if (__atomic_compare_exchange_n(&nish_wasm_failed, &none, 1, 0, __ATOMIC_ACQUIRE, __ATOMIC_RELAXED)) {
      nish_wasm_failure.kind = kind;
      nish_wasm_failure.site = site;
      nish_wasm_failure.msg = msg;
      nish_wasm_failure.len = len;
      nish_wasm_failure.a = a;
      nish_wasm_failure.b = b;
      __atomic_store_n(&nish_wasm_failed, 2, __ATOMIC_RELEASE);
    }
    __builtin_trap();
  }
  nish_host_panic(kind, site, msg, len, a, b);
  __builtin_trap();
}
#undef NISH_DIE
#define NISH_DIE(kind, site, msg, len, a, b) nish_wasm_die((kind), (site), (msg), (len), (a), (b))

/* The worker's script calls this when `nish_worker_run` threw with nothing
   recorded: a trap no NISH_DIE raised (a stack overflow, `unreachable`). */
void nish_worker_failed(void) {
  int32_t none = 0;
  __atomic_compare_exchange_n(&nish_wasm_failed, &none, 3, 0, __ATOMIC_RELEASE, __ATOMIC_RELAXED);
}

/* On the main thread, once a join saw `nish_wasm_failed` set. */
_Noreturn void nish_wasm_replay(void) {
  int32_t state;
  while ((state = __atomic_load_n(&nish_wasm_failed, __ATOMIC_ACQUIRE)) == 1) {
  }
  if (state == 2)
    nish_host_panic(nish_wasm_failure.kind, nish_wasm_failure.site, nish_wasm_failure.msg, nish_wasm_failure.len,
                    nish_wasm_failure.a, nish_wasm_failure.b);
  __builtin_trap();
}

_Noreturn void nish_wasm_oom(void) { nish_wasm_die(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0); }

/* A spinlock: every critical section it guards is a few loads and stores. */
void nish_wasm_lock(int32_t *word) {
  while (__atomic_exchange_n(word, 1, __ATOMIC_ACQUIRE)) {
    while (__atomic_load_n(word, __ATOMIC_RELAXED)) {
    }
  }
}
void nish_wasm_unlock(int32_t *word) { __atomic_store_n(word, 0, __ATOMIC_RELEASE); }

/* ---- The heap: every block has a 16-byte header holding its size, so a
 * payload is 16-aligned and `free` needs no size. Up to 256 bytes a size is
 * a multiple of 16 (classes 0-15); up to 4 KiB, four sizes between each
 * power of two (16-31); past that a multiple of 4 KiB on one list matched
 * exactly, which an arena's 64 KiB chunks reuse. Freed blocks go on their
 * class's list; nothing is given back, as wasm memory cannot shrink. */
#define NISH_HEAP_HEADER 16u
#define NISH_HEAP_LARGE 32u
static int32_t nish_heap_lock;
static uintptr_t nish_heap_top, nish_heap_end;
static void *nish_heap_free[NISH_HEAP_LARGE + 1];

static uint32_t nish_heap_class(uint32_t total, uint32_t *size) {
  if (total <= 256) {
    *size = (total + 15) & ~15u;
    return *size / 16 - 1;
  }
  if (total <= 4096) {
    uint32_t e = 31 - (uint32_t)__builtin_clz(total - 1);
    uint32_t q = 1u << (e - 2);
    uint32_t j = (total - (1u << e) + q - 1) / q;
    *size = (1u << e) + j * q;
    return 16 + (e - 8) * 4 + (j - 1);
  }
  *size = (total + 4095) & ~4095u;
  return NISH_HEAP_LARGE;
}

void *nish_wasm_malloc(uint64_t n) {
  if (n > 0x7fff0000u) return 0;
  uint32_t size;
  uint32_t cls = nish_heap_class((uint32_t)n + NISH_HEAP_HEADER, &size);
  char *block = 0;
  nish_wasm_lock(&nish_heap_lock);
  void **link = &nish_heap_free[cls];
  if (cls == NISH_HEAP_LARGE)
    while (*link && *(uint32_t *)*link != size) link = (void **)((char *)*link + 8);
  if (*link) {
    block = (char *)*link;
    *link = *(void **)(block + 8);
  } else {
    if (!nish_heap_top) {
      nish_heap_top = ((uintptr_t)&__heap_base + 15) & ~(uintptr_t)15;
      nish_heap_end = (uintptr_t)__builtin_wasm_memory_size(0) * NISH_PAGE;
    }
    if (size > nish_heap_end - nish_heap_top) {
      uint64_t want = (uint64_t)nish_heap_top + size - nish_heap_end;
      uintptr_t pages = (uintptr_t)((want + NISH_PAGE - 1) / NISH_PAGE);
      uintptr_t old;
      if (nish_heap_end + (uint64_t)pages * NISH_PAGE > (uintptr_t)-1 ||
          (old = __builtin_wasm_memory_grow(0, pages)) == (uintptr_t)-1) {
        nish_wasm_unlock(&nish_heap_lock);
        return 0;
      }
      /* The heap is memory's only grower under threads (roots are refused
         with them): a grow from anywhere else breaks that, and traps rather
         than hand out pages twice. */
      if (old * NISH_PAGE != nish_heap_end) {
        nish_wasm_unlock(&nish_heap_lock);
        __builtin_trap();
      }
      nish_heap_end += pages * (uintptr_t)NISH_PAGE;
    }
    block = (char *)nish_heap_top;
    nish_heap_top += size;
    *(uint32_t *)block = size;
  }
  nish_wasm_unlock(&nish_heap_lock);
  return block + NISH_HEAP_HEADER;
}

void nish_wasm_free(void *p) {
  if (!p) return;
  char *block = (char *)p - NISH_HEAP_HEADER;
  uint32_t size;
  uint32_t cls = nish_heap_class(*(uint32_t *)block, &size);
  nish_wasm_lock(&nish_heap_lock);
  *(void **)(block + 8) = nish_heap_free[cls];
  nish_heap_free[cls] = block;
  nish_wasm_unlock(&nish_heap_lock);
}

void *nish_wasm_calloc(uint64_t count, uint64_t each) {
  if (each && count > (uint64_t)-1 / each) return 0;
  void *p = nish_wasm_malloc(count * each);
  if (p) __builtin_memset(p, 0, (uintptr_t)(count * each));
  return p;
}

/* A worker's stack and TLS block, which its script asks for before it runs:
   16-aligned, or 0 when memory is spent. */
void *nish_thread_block(uint32_t bytes) { return nish_wasm_malloc(bytes); }
#endif

#ifdef NISH_WASM_THREADS
/* ---- The arena, one per thread: runtime.c's chunk list, each chunk from
 * the heap above, so a worker's arena is freed and reset as natively and
 * runtime-cross.c finds the same `{ next, cap }` header before every chunk.
 * Nothing here carves (runtime-region.c is not linked), but bit 0 of `cap` is
 * honoured as runtime.c does, so the walks match it line for line. */
typedef struct nish_chunk { struct nish_chunk *next; uint64_t cap; } nish_chunk;
_Static_assert(sizeof(nish_chunk) == 16, "runtime-cross.c's nish_xchunk: { next, cap }, the bytes after it");
#define NISH_CHUNK_CARVED 1
#define NISH_CHUNK_CAP(c) ((c)->cap & ~(uint64_t)NISH_CHUNK_CARVED)
#define NISH_REUSE_CAP(cap) ((cap) > 65536 ? (cap) - 8 : (cap))

void *nish_arena_grow(uint64_t size) {
  uint64_t cap = size > 65536 ? size : 65536;
  if (cap > (uint64_t)-1 - sizeof(nish_chunk)) nish_wasm_oom();
  nish_chunk *c = (nish_chunk *)nish_wasm_malloc(sizeof *c + cap);
  if (!c) nish_wasm_oom();
  c->next = (nish_chunk *)nish_arena.chunks;
  c->cap = cap;
  nish_arena = (struct nish_arena){(char *)(c + 1), size, cap, c};
  return nish_arena.buf;
}

void *nish_alloc_struct(uint64_t size) {
  if (size > (uint64_t)-8) nish_wasm_oom();
  size = (size + 7) & ~(uint64_t)7;
  if (nish_arena.buf && size <= nish_arena.cap - nish_arena.off) {
    void *p = nish_arena.buf + nish_arena.off;
    nish_arena.off += size;
    return p;
  }
  return nish_arena_grow(size);
}

static void nish_free_until(nish_chunk *c, const nish_chunk *end) {
  while (c != end) {
    nish_chunk *n = c->next;
    if (!(c->cap & NISH_CHUNK_CARVED)) nish_wasm_free(c);
    c = n;
  }
}

void nish_reset_arena(void) {
  nish_chunk *keep = (nish_chunk *)nish_arena.chunks;
  if (!keep) return;
  if (keep->cap & NISH_CHUNK_CARVED) {
    do keep = keep->next; while (keep->cap & NISH_CHUNK_CARVED);
  }
  nish_free_until(keep->next, 0);
  keep->next = 0;
  nish_arena = (struct nish_arena){(char *)(keep + 1), 0, NISH_REUSE_CAP(keep->cap), keep};
}

void nish_free_arena(void) {
  nish_free_until((nish_chunk *)nish_arena.chunks, 0);
  nish_arena = (struct nish_arena){0, 0, 0, 0};
}

uint64_t nish_arena_used(void) { return nish_arena.off; }
uint64_t nish_arena_mark(void) { return nish_arena.buf ? (uint64_t)(uintptr_t)(nish_arena.buf + nish_arena.off) : 0; }

void nish_arena_release(uint64_t mark) {
  nish_chunk *c = (nish_chunk *)nish_arena.chunks;
  if (!mark) {
    nish_reset_arena();
    return;
  }
  for (; c; c = c->next) {
    uintptr_t base = (uintptr_t)(c + 1);
    if (mark >= base && mark <= base + NISH_CHUNK_CAP(c)) break;
  }
  if (!c) return;
  nish_free_until((nish_chunk *)nish_arena.chunks, c);
  uint64_t off = mark - (uintptr_t)(c + 1), cap = NISH_CHUNK_CAP(c);
  nish_arena = (struct nish_arena){(char *)(c + 1), off, off ? cap : NISH_REUSE_CAP(cap), c};
}

/* runtime.c's keep, which moves `p` down onto the mark; see there. */
void *nish_arena_keep(uint64_t mark, void *p) {
  uintptr_t base = (uintptr_t)nish_arena.buf, q = (uintptr_t)p, top = base + (uintptr_t)nish_arena.off;
  if (q < base || q >= top || mark == q) return p;
  uintptr_t size = top - q;
  nish_chunk *pc = (nish_chunk *)nish_arena.chunks, *c = pc;
  for (; c; c = c->next) {
    uintptr_t cb = (uintptr_t)(c + 1);
    if (mark >= cb && mark <= cb + NISH_CHUNK_CAP(c)) break;
  }
  if (!c || (c == pc && mark > q)) return p;
  if (mark + size <= (uintptr_t)(c + 1) + NISH_CHUNK_CAP(c)) {
    __builtin_memmove((void *)(uintptr_t)mark, p, size);
    nish_free_until(pc, c);
    nish_arena = (struct nish_arena){(char *)(c + 1), mark + size - (uintptr_t)(c + 1), NISH_CHUNK_CAP(c), c};
    return (void *)(uintptr_t)mark;
  }
  if (pc->cap & NISH_CHUNK_CARVED) return p;
  nish_free_until(pc->next, c);
  pc->next = c;
  return p;
}
#else
/* Slow path of the inlined allocator (`size` is already 8-byte rounded).
 *
 * `need` has to fit the 32-bit address space, and is checked before anything
 * is grown (docs/security/runtime.md, RT-7). Without that, an `off + size` that
 * wrapped 2^64 looked small and moved the offset backwards, and a page count
 * past 2^32 truncated to the `uintptr_t` `memory.grow` takes: a request of
 * 2^48 bytes grew nothing, claimed 2^48 bytes of capacity, and the next block
 * landed at `buf + off` reduced mod 2^32, on top of live data. */
/* No compact-class range here (`NISH_ARENA_RANGE`, runtime.c): a wasm
   module's memory is one 32-bit space already, so this allocator and its
   bump are unchanged and build.sh never passes the define to this file. */
void *nish_arena_grow(uint64_t size) {
  if (!nish_arena.buf) {
    uintptr_t base = ((uintptr_t)&__heap_base + 7) & ~(uintptr_t)7;
    nish_arena.buf = (char *)base;
    nish_arena.cap = (uint64_t)__builtin_wasm_memory_size(0) * NISH_PAGE - base;
  }
  uint64_t need = nish_arena.off + size;
  /* Under wasm-host both are "out of memory": the address space, or a
     `--memory` the module was built with, is spent. */
  if (need < size || need > (uintptr_t)-1 - (uintptr_t)nish_arena.buf) NISH_DIE(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0);
  if (need > nish_arena.cap) {
    uint64_t pages = (need - nish_arena.cap + NISH_PAGE - 1) / NISH_PAGE;
    if (__builtin_wasm_memory_grow(0, (uintptr_t)pages) == (uintptr_t)-1) NISH_DIE(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0);
    nish_arena.cap += pages * NISH_PAGE;
  }
  void *p = nish_arena.buf + nish_arena.off;
  nish_arena.off = need;
  return p;
}

/* `size <= cap - off` rather than `off + size <= cap`, which a size near 2^64
   wraps into a yes; a size that rounding wraps to 0 is trapped the same way. */
void *nish_alloc_struct(uint64_t size) {
  if (size > (uint64_t)-8) NISH_DIE(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0);
  size = (size + 7) & ~(uint64_t)7;
  if (nish_arena.buf && size <= nish_arena.cap - nish_arena.off) {
    void *p = nish_arena.buf + nish_arena.off;
    nish_arena.off += size;
    return p;
  }
  return nish_arena_grow(size);
}

/* A module with root storage defines both itself (src/features/module-storage/root.ts), emptying
   every root first through nish_runtime_root_reset; scripts/build.sh compiles
   it with NISH_WASM_ROOTS, which leaves these two out and takes the root keep
   below in. The wasm profile exports every function, so the root keep is
   compiled into no other module. */
#ifndef NISH_WASM_ROOTS
void nish_reset_arena(void) {
  NISH_ARENA_LOWER(0);
}
void nish_free_arena(void) { /* memory cannot be returned */
  NISH_ARENA_LOWER(0);
}
#endif
uint64_t nish_arena_used(void) { return nish_arena.off; }
uint64_t nish_arena_mark(void) { return nish_arena.buf ? (uint64_t)(uintptr_t)(nish_arena.buf + nish_arena.off) : 0; }
/* A mark's offset in the arena. Under NISH_WASM_MEMORIES=2 the page hands
   marks back (the loader's release and root keep), so a mark that is not an
   address in [buf, buf + off] is refused rather than lowering or raising the
   top to it (finding B of S2's second review). */
static uint64_t nish_mark_at(uint64_t mark) {
  if (!mark) return 0;
#if defined(NISH_WASM_MEMORIES) && NISH_WASM_MEMORIES == 2
  /* A mark below the buffer wraps past any offset, and with no buffer the
     offset is 0, so the one compare refuses both. */
  if (mark - (uintptr_t)nish_arena.buf > nish_arena.off) nish_refuse();
#endif
  return mark - (uintptr_t)nish_arena.buf;
}
void nish_arena_release(uint64_t mark) { NISH_ARENA_LOWER(nish_mark_at(mark)); }
/* The call-site reclaim's keep (wp6-memory.md §2a). The native runtime moves
   `p` down onto the mark; here it always refuses, the answer runtime.c gives
   whenever it is uncertain: `p` stays where it is and nothing is released, so
   it reads and writes no memory and only reclaims less. String code reached
   from wasm (nish/term) calls it; without it the link fails. */
void *nish_arena_keep(uint64_t mark, void *p) { (void)mark; return p; }
#endif /* NISH_WASM_THREADS */

/* ---- Arrays: %struct.nish_array = type { i64, i64, i8* } */
typedef struct nish_array { uint64_t len; uint64_t cap; char *data; } nish_array;

/* The length limit runtime.c's `nish_array_grow` and `nish_alloc_array` keep:
   2^31 - 1 elements, so an i32-mode `length` is never negative. Past it the
   wasm runtime traps, as it does for every other failure. */
#define NISH_ARRAY_MAX 2147483647u

nish_array *nish_alloc_array(uint64_t elem_size, uint64_t len) {
  /* With `len` in range, `len * elem_size` cannot wrap for any element
     smaller than 8 GiB, and a product past 4 GiB traps in the grow. */
  if (len > NISH_ARRAY_MAX) NISH_DIE(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0);
  nish_array *a = (nish_array *)nish_alloc_struct(sizeof *a);
  a->len = a->cap = len;
  a->data = (char *)nish_alloc_struct(len * elem_size);
  return a;
}

void nish_array_grow(nish_array *a, uint64_t elem_size) {
  uint64_t cap = a->cap ? a->cap * 2 : 4;
  if (cap > NISH_ARRAY_MAX) {
    if (a->len >= NISH_ARRAY_MAX) NISH_DIE(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0);
    cap = NISH_ARRAY_MAX;
  }
  char *data = (char *)nish_alloc_struct(cap * elem_size);
  if (a->len) __builtin_memcpy(data, a->data, (uintptr_t)(a->len * elem_size)); /* memory.copy (-mbulk-memory) */
  a->data = data;
  a->cap = cap;
}

#ifdef NISH_WASM_ROOTS
/* ---- Root storage (docs/wp55-persistent-root.md §4): keep what the roots
 * reach between export calls, release the rest.
 *
 * The loader of a program with root storage calls `nish_root_keep(mark)`
 * (written by the compiler, src/features/module-storage/root.ts) where it would release the
 * call's arena, and that calls `nish_runtime_root_keep` with every root table.
 * The **kept region** is [floor, off): `floor` is the lowest mark a keep has
 * seen, and nothing below it ever moves. While the region is at most
 * `2 * live + 64 KiB` nothing is released. Past that, the graph is traced
 * from the root slots, the blocks it reaches inside the region are slid down
 * to `floor` in address order, every pointer to them is rewritten, and `off`
 * is set past the last; `live` is what was kept. Everything the trace needs
 * is scratch above `off`, which the next allocation reuses.
 *
 * A pointer outside the region (a string constant, memory below `floor`) is
 * followed, so what it reaches is traced too, but it is never moved. The
 * blocks are the compiler's: a string is `8 + len + 1` bytes, an object
 * `sizeof` its struct, an array a 24-byte header and `cap` slots of data,
 * each rounded to 8 as every allocation is. Overlapping and adjacent blocks
 * merge into one extent, so a block reached twice, or through a pointer into
 * its middle, moves once and keeps its shape. Each extent moves down by a
 * multiple of 8, so nothing loses its alignment.
 *
 * The page can write every byte the trace reads (docs/security/wasm-host.md,
 * WH-10), so the trace believes no pointer and no length it did not check.
 * An object, an array's header and its data lie in the arena below `off`;
 * a string lies there or in the static data, where the compiler puts its
 * constants. An array's `len` is at most its `cap`, and `cap` slots fit
 * before `off`; a string's bytes fit before the end of its area. Anything
 * else panics (NISH_DIE, kind panic, so the page hears why) before the trace
 * reads it, and nothing has moved: the rewrites come after the trace. The
 * scratch lies above `off`, so no pointer the trace follows can reach it. */
#define NISH_TRACE_STRUCT 0
#define NISH_TRACE_STRING 1
#define NISH_TRACE_ARRAY 2
#define NISH_TRACE_UNION 3

/* `%nish.trace = type { i32, i32, i32, i32*, i8** }` (src/features/module-storage/root.ts). */
typedef struct nish_trace {
  int32_t kind;
  int32_t size;
  int32_t count;
  const int32_t *at;
  const struct nish_trace *const *to;
} nish_trace;

/* `%nish.root = type { i8*, i32, i8* }`: `count` slots, each `desc` or null. */
typedef struct nish_root {
  char **slots;
  int32_t count;
  const nish_trace *desc;
} nish_root;

/* The two layouts above are what src/features/module-storage/root.ts writes as wasm32 IR: three
 * `i32`s and two 4-byte pointers, and a pointer, an `i32` and a pointer. A
 * target with another pointer size would read every descriptor at the wrong
 * offsets, so the build refuses it here rather than tracing garbage. */
_Static_assert(sizeof(void *) == 4, "root descriptors are emitted for wasm32's 4-byte pointers");
_Static_assert(sizeof(nish_trace) == 20, "%nish.trace layout is ABI: src/features/module-storage/root.ts");
_Static_assert(sizeof(nish_root) == 12, "%nish.root layout is ABI: src/features/module-storage/root.ts");

static const nish_root *const *nish_roots;
static int32_t nish_root_count;
static uint64_t nish_root_floor = (uint64_t)-1;
static uint64_t nish_root_live;

static void nish_roots_clear(void) {
  for (int32_t r = 0; r < nish_root_count; r++) {
    const nish_root *root = nish_roots[r];
    for (int32_t i = 0; i < root->count; i++) root->slots[i] = 0;
  }
  nish_root_floor = (uint64_t)-1;
  nish_root_live = 0;
}

/* Scratch: a bump allocator from the old `off` up, growing memory but never
   `off`, so the call's own blocks below it are untouched. */
static uintptr_t nish_scratch_top;

static void *nish_scratch(uint64_t size) {
  size = (size + 7) & ~(uint64_t)7;
  uint64_t at = nish_scratch_top - (uintptr_t)nish_arena.buf;
  uint64_t need = at + size;
  if (need < size || need > (uintptr_t)-1 - (uintptr_t)nish_arena.buf) NISH_DIE(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0);
  if (need > nish_arena.cap) {
    uint64_t pages = (need - nish_arena.cap + NISH_PAGE - 1) / NISH_PAGE;
    if (__builtin_wasm_memory_grow(0, (uintptr_t)pages) == (uintptr_t)-1) NISH_DIE(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0);
    nish_arena.cap += pages * NISH_PAGE;
  }
  void *p = (void *)nish_scratch_top;
  nish_scratch_top += (uintptr_t)size;
  return p;
}

/* Chunks of scratch the trace is done with: the copy a vector or the seen set
   grew out of, and, once the trace ends, the work list and the seen set. A
   request takes the smallest chunk it fits and leaves the rest of it free;
   only what none fits bumps `nish_scratch_top`. Without this the old copies
   alone added the live slot and block lists over again. */
#define NISH_SCRATCH_FREE 64
static struct { uintptr_t at; uint64_t size; } nish_scratch_free[NISH_SCRATCH_FREE];
static uint32_t nish_scratch_nfree;

static void nish_scratch_give(void *p, uint64_t size) {
  size &= ~(uint64_t)7;
  if (!p || !size || nish_scratch_nfree == NISH_SCRATCH_FREE) return;
  nish_scratch_free[nish_scratch_nfree].at = (uintptr_t)p;
  nish_scratch_free[nish_scratch_nfree].size = size;
  nish_scratch_nfree++;
}

static void *nish_scratch_take(uint64_t size) {
  size = (size + 7) & ~(uint64_t)7;
  uint32_t best = NISH_SCRATCH_FREE;
  for (uint32_t i = 0; i < nish_scratch_nfree; i++)
    if (nish_scratch_free[i].size >= size && (best == NISH_SCRATCH_FREE || nish_scratch_free[i].size < nish_scratch_free[best].size))
      best = i;
  if (best == NISH_SCRATCH_FREE) return nish_scratch(size);
  void *p = (void *)nish_scratch_free[best].at;
  nish_scratch_free[best].at += (uintptr_t)size;
  nish_scratch_free[best].size -= size;
  if (!nish_scratch_free[best].size) nish_scratch_free[best] = nish_scratch_free[--nish_scratch_nfree];
  return p;
}

/* A growable vector of 32-bit words in scratch; a grown vector gives its old
   copy back to the free chunks. */
typedef struct { uint32_t *at; uint32_t len; uint32_t cap; } nish_words;

static void nish_words_push(nish_words *v, uint32_t a, uint32_t b) {
  if (v->len + 2 > v->cap) {
    uint32_t cap = v->cap ? v->cap * 2 : 256;
    uint32_t *at = (uint32_t *)nish_scratch_take((uint64_t)cap * 4);
    if (v->len) __builtin_memcpy(at, v->at, (uintptr_t)v->len * 4);
    nish_scratch_give(v->at, (uint64_t)v->cap * 4);
    v->at = at;
    v->cap = cap;
  }
  v->at[v->len] = a;
  v->at[v->len + 1] = b;
  v->len += 2;
}

/* The trace's state: the region, what it reached and what is left to visit. */
static struct {
  uintptr_t lo, hi;
  nish_words blocks;  /* start, end: a block in the region */
  nish_words slots;   /* address, 0: a slot holding a pointer into the region */
  nish_words work;    /* object, descriptor: left to visit */
  uint32_t *seen;     /* open addressing on (object, descriptor) pairs */
  uint32_t seen_cap, seen_len;
} nish_tr;

static uint32_t nish_seen_hash(uint32_t p, uint32_t d) {
  uint32_t h = (p ^ (d * 0x9e3779b1u)) * 0x85ebca6bu;
  return h ^ (h >> 15);
}

/* Whether (p, d) was new, adding it; the set doubles at half full. */
static int nish_seen_add(uint32_t p, uint32_t d) {
  if (nish_tr.seen_len * 2 >= nish_tr.seen_cap) {
    uint32_t *old = nish_tr.seen;
    uint32_t old_cap = nish_tr.seen_cap;
    nish_tr.seen_cap = old_cap ? old_cap * 2 : 1024;
    nish_tr.seen = (uint32_t *)nish_scratch_take((uint64_t)nish_tr.seen_cap * 8);
    __builtin_memset(nish_tr.seen, 0, (uintptr_t)nish_tr.seen_cap * 8);
    nish_tr.seen_len = 0;
    for (uint32_t i = 0; i < old_cap; i++)
      if (old[2 * i]) nish_seen_add(old[2 * i], old[2 * i + 1]);
    nish_scratch_give(old, (uint64_t)old_cap * 8);
  }
  uint32_t mask = nish_tr.seen_cap - 1;
  for (uint32_t i = nish_seen_hash(p, d) & mask;; i = (i + 1) & mask) {
    if (!nish_tr.seen[2 * i]) {
      nish_tr.seen[2 * i] = p;
      nish_tr.seen[2 * i + 1] = d;
      nish_tr.seen_len++;
      return 1;
    }
    if (nish_tr.seen[2 * i] == p && nish_tr.seen[2 * i + 1] == d) return 0;
  }
}

static int nish_in_region(uintptr_t p) { return p >= nish_tr.lo && p < nish_tr.hi; }

/* The static data wasm-ld lays out: string constants live here. */
extern unsigned char __global_base;
extern unsigned char __data_end;

#define NISH_FORGED_POINTER "root storage: a pointer in the kept graph names memory outside the arena"
#define NISH_FORGED_LENGTH "root storage: a length in the kept graph runs past its block"
#define NISH_FORGED(msg) NISH_DIE(NISH_PANIC_MESSAGE, -1, (msg), (uint32_t)(sizeof(msg) - 1), 0, 0)

/* The end of the area `p` may lie in and `size` bytes from it fit before:
   the arena [buf, off), or for a string the static data too; 0 for neither.
   The checks subtract, so no forged size wraps a sum. */
static uintptr_t nish_area_end(uintptr_t p, uint64_t size, int string) {
  uintptr_t end = 0;
  if (p >= (uintptr_t)nish_arena.buf && p <= nish_tr.hi) end = nish_tr.hi;
  else if (string && p >= (uintptr_t)&__global_base && p <= (uintptr_t)&__data_end) end = (uintptr_t)&__data_end;
  return end && size <= (uint64_t)(end - p) ? end : 0;
}

static void nish_block(uintptr_t p, uint64_t size) {
  if (!size || !nish_in_region(p)) return;
  uint64_t end = (uint64_t)p + ((size + 7) & ~(uint64_t)7);
  if (end > nish_tr.hi) end = nish_tr.hi; /* a block is never past `off` */
  nish_words_push(&nish_tr.blocks, (uint32_t)p, (uint32_t)end);
}

/* The pointer slot `s`, which holds an object of descriptor `d` or null. */
static void nish_slot(char **s, const nish_trace *d) {
  uintptr_t p = (uintptr_t)*s;
  if (!p) return;
  /* The fixed part of the block: a string's length word, an array's header,
     a union's tag (its arm is checked once the tag is read). */
  uint64_t head = d->kind == NISH_TRACE_STRING ? 8 : d->kind == NISH_TRACE_ARRAY ? sizeof(nish_array)
                : d->kind == NISH_TRACE_UNION ? 4 : (uint64_t)d->size;
  if (!nish_area_end(p, head, d->kind == NISH_TRACE_STRING)) NISH_FORGED(NISH_FORGED_POINTER);
  if (nish_in_region(p)) nish_words_push(&nish_tr.slots, (uint32_t)(uintptr_t)s, 0);
  if (nish_seen_add((uint32_t)p, (uint32_t)(uintptr_t)d)) nish_words_push(&nish_tr.work, (uint32_t)p, (uint32_t)(uintptr_t)d);
}

static void nish_fields(char *p, const nish_trace *d) {
  for (int32_t i = 0; i < d->count; i++) nish_slot((char **)(p + d->at[i]), d->to[i]);
}

static void nish_visit(char *p, const nish_trace *d) {
  switch (d->kind) {
  case NISH_TRACE_STRING: {
    uint64_t len;
    __builtin_memcpy(&len, p, 8);
    uintptr_t end = nish_area_end((uintptr_t)p, 0, 1);
    if (len > (uint64_t)(end - (uintptr_t)p) - 8) NISH_FORGED(NISH_FORGED_LENGTH);
    nish_block((uintptr_t)p, 8 + len + 1);
    break;
  }
  case NISH_TRACE_STRUCT:
    nish_block((uintptr_t)p, (uint64_t)d->size);
    nish_fields(p, d);
    break;
  case NISH_TRACE_UNION: {
    int32_t tag;
    __builtin_memcpy(&tag, p, 4);
    for (int32_t i = 0; i < d->count; i++) {
      if (d->at[i] == tag) {
        if (!nish_area_end((uintptr_t)p, (uint64_t)d->to[i]->size, 0)) NISH_FORGED(NISH_FORGED_LENGTH);
        nish_block((uintptr_t)p, (uint64_t)d->to[i]->size);
        nish_fields(p, d->to[i]);
        break;
      }
    }
    break;
  }
  case NISH_TRACE_ARRAY: {
    nish_array *a = (nish_array *)p;
    nish_block((uintptr_t)p, sizeof *a);
    /* `len <= cap` and `cap * size <= off - data`, by division, so a forged
       `cap` cannot wrap the product and a forged `len` walks no slot the
       data does not hold. */
    if (a->len > a->cap) NISH_FORGED(NISH_FORGED_LENGTH);
    if (!a->data) {
      if (a->cap) NISH_FORGED(NISH_FORGED_POINTER);
      break;
    }
    if (!nish_area_end((uintptr_t)a->data, 0, 0)) NISH_FORGED(NISH_FORGED_POINTER);
    if (d->size > 0 && a->cap > (uint64_t)(nish_tr.hi - (uintptr_t)a->data) / (uint64_t)d->size) NISH_FORGED(NISH_FORGED_LENGTH);
    if (nish_in_region((uintptr_t)a->data)) nish_words_push(&nish_tr.slots, (uint32_t)(uintptr_t)&a->data, 0);
    nish_block((uintptr_t)a->data, a->cap * (uint64_t)d->size);
    if (d->count == 1) {
      for (uint64_t i = 0; i < a->len; i++) nish_slot((char **)(a->data + i * (uint64_t)d->size), d->to[0]);
    } else if (d->count == 2) {
      for (uint64_t i = 0; i < a->len; i++) nish_fields(a->data + i * (uint64_t)d->size, d->to[0]);
    }
    break;
  }
  }
}

/* Heapsort of `n` pairs by their first word: no recursion, no scratch. */
static void nish_sift(uint32_t *v, uint32_t at, uint32_t n) {
  for (;;) {
    uint32_t big = at, l = 2 * at + 1, r = l + 1;
    if (l < n && v[2 * l] > v[2 * big]) big = l;
    if (r < n && v[2 * r] > v[2 * big]) big = r;
    if (big == at) return;
    uint32_t a = v[2 * at], b = v[2 * at + 1];
    v[2 * at] = v[2 * big];
    v[2 * at + 1] = v[2 * big + 1];
    v[2 * big] = a;
    v[2 * big + 1] = b;
    at = big;
  }
}

static void nish_sort_pairs(uint32_t *v, uint32_t n) {
  for (uint32_t i = n / 2; i-- > 0;) nish_sift(v, i, n);
  while (n > 1) {
    n--;
    uint32_t a = v[0], b = v[1];
    v[0] = v[2 * n];
    v[1] = v[2 * n + 1];
    v[2 * n] = a;
    v[2 * n + 1] = b;
    nish_sift(v, 0, n);
  }
}

/* Where the region address `p` lands: inside an extent, at its new place;
   in a gap, at the end of the extent before it, which is where the gap's
   bytes went (a pointer past a block's end, as an empty array's data can be). */
static uint32_t nish_moved(const uint32_t *ext, uint32_t n, uint32_t p) {
  uint32_t lo = 0, hi = n; /* the first extent starting after p */
  while (lo < hi) {
    uint32_t mid = (lo + hi) / 2;
    if (ext[3 * mid] <= p) lo = mid + 1;
    else hi = mid;
  }
  if (lo == 0) return (uint32_t)nish_tr.lo;
  const uint32_t *e = ext + 3 * (lo - 1);
  return p < e[1] ? e[2] + (p - e[0]) : e[2] + (e[1] - e[0]);
}

static void nish_root_compact(void) {
  nish_tr.lo = (uintptr_t)nish_arena.buf + (uintptr_t)nish_root_floor;
  nish_tr.hi = (uintptr_t)nish_arena.buf + (uintptr_t)nish_arena.off;
  nish_scratch_top = (nish_tr.hi + 7) & ~(uintptr_t)7;
  nish_tr.blocks.len = nish_tr.blocks.cap = 0;
  nish_tr.slots.len = nish_tr.slots.cap = 0;
  nish_tr.work.len = nish_tr.work.cap = 0;
  nish_tr.seen = 0;
  nish_tr.seen_cap = nish_tr.seen_len = 0;
  nish_scratch_nfree = 0;
  for (int32_t r = 0; r < nish_root_count; r++) {
    const nish_root *root = nish_roots[r];
    for (int32_t i = 0; i < root->count; i++) nish_slot(&root->slots[i], root->desc);
  }
  while (nish_tr.work.len) {
    nish_tr.work.len -= 2;
    nish_visit((char *)(uintptr_t)nish_tr.work.at[nish_tr.work.len],
               (const nish_trace *)(uintptr_t)nish_tr.work.at[nish_tr.work.len + 1]);
  }
  /* Blocks into extents (start, end, new start). An extent takes three words
     where a block took two, so the extents go in a chunk of their own, which
     may be the work list or the seen set the trace no longer needs. */
  uint32_t nb = nish_tr.blocks.len / 2;
  nish_sort_pairs(nish_tr.blocks.at, nb);
  nish_scratch_give(nish_tr.work.at, (uint64_t)nish_tr.work.cap * 4);
  nish_scratch_give(nish_tr.seen, (uint64_t)nish_tr.seen_cap * 8);
  uint32_t *ext = (uint32_t *)nish_scratch_take((uint64_t)nb * 12 + 12);
  uint32_t ne = 0, to = (uint32_t)nish_tr.lo;
  for (uint32_t i = 0; i < nb; i++) {
    uint32_t start = nish_tr.blocks.at[2 * i], end = nish_tr.blocks.at[2 * i + 1];
    if (ne && start <= ext[3 * (ne - 1) + 1]) {
      uint32_t *e = ext + 3 * (ne - 1);
      if (end > e[1]) {
        to += end - e[1];
        e[1] = end;
      }
      continue;
    }
    ext[3 * ne] = start;
    ext[3 * ne + 1] = end;
    ext[3 * ne + 2] = to;
    to += end - start;
    ne++;
  }
  /* Every slot once: rewriting one twice would move its pointer twice. */
  uint32_t ns = nish_tr.slots.len / 2;
  nish_sort_pairs(nish_tr.slots.at, ns);
  for (uint32_t i = 0; i < ns; i++) {
    uint32_t s = nish_tr.slots.at[2 * i];
    if (i && s == nish_tr.slots.at[2 * (i - 1)]) continue;
    char **slot = (char **)(uintptr_t)s;
    *slot = (char *)(uintptr_t)nish_moved(ext, ne, (uint32_t)(uintptr_t)*slot);
  }
  /* Down, in address order: each extent's new place is at or below its old
     one and above every earlier extent's, so a forward move is safe. */
  for (uint32_t i = 0; i < ne; i++) {
    uint32_t *e = ext + 3 * i;
    if (e[2] != e[0]) __builtin_memmove((char *)(uintptr_t)e[2], (char *)(uintptr_t)e[0], (uintptr_t)(e[1] - e[0]));
  }
  nish_root_live = (uint64_t)(to - (uint32_t)nish_tr.lo);
  NISH_ARENA_LOWER((uint64_t)((uintptr_t)to - (uintptr_t)nish_arena.buf));
}

/* Root storage's nish_reset_arena and nish_free_arena (WP55 §4.2): a root
   left pointing at a released block would be traced into whatever lands
   there, so every root is emptied before the arena. */
void nish_runtime_root_reset(const nish_root *const *roots, int32_t count) {
  nish_roots = roots;
  nish_root_count = count;
  nish_roots_clear();
  NISH_ARENA_LOWER(0);
}

/* After an export call that began at `mark`: keep what `roots` reach. */
void nish_runtime_root_keep(uint64_t mark, const nish_root *const *roots, int32_t count) {
  nish_roots = roots;
  nish_root_count = count;
  if (!nish_arena.buf) return;
  uint64_t at = nish_mark_at(mark);
  if (at < nish_root_floor) nish_root_floor = at;
  if (nish_arena.off - nish_root_floor <= 2 * nish_root_live + NISH_PAGE) return;
  nish_root_compact();
}
#endif /* NISH_WASM_ROOTS */

/* ---- Panics: `unreachable`, which the host sees as a RuntimeError; under
 * wasm-host the page hears of each first (NISH_DIE above). */
#ifdef NISH_WASM_HOST
/* The `_at` forms take the site number build.sh rewrote a tagged call to. */
void nish_panic_index_at(int32_t site, uint64_t idx, uint64_t len) {
  NISH_DIE(NISH_PANIC_INDEX, site, 0, 0, (double)idx, (double)len);
}
void nish_panic_slice_at(int32_t site, int64_t s, int64_t e, int64_t len) {
  NISH_DIE(NISH_PANIC_SLICE, site, 0, (uint32_t)len, (double)s, (double)e);
}
void nish_panic_overflow_at(int32_t site, uint32_t op) { NISH_DIE(NISH_PANIC_ARITH, site, 0, 0, (double)op, 0); }
void nish_panic_div_at(int32_t site, _Bool by_zero) { nish_panic_overflow_at(site, 4 + by_zero); }
/* A string is `{ i64 len, bytes[len] }` (runtime.c's nish_str). */
void nish_panic_at(int32_t site, const void *s) {
  const uint64_t *len = (const uint64_t *)s;
  NISH_DIE(NISH_PANIC_MESSAGE, site, (const char *)s + 8, (uint32_t)*len, 0, 0);
}
void nish_panic_index(uint64_t idx, uint64_t len) { nish_panic_index_at(-1, idx, len); }
void nish_panic_slice(int64_t s, int64_t e, int64_t len) { nish_panic_slice_at(-1, s, e, len); }
void nish_panic_div(_Bool by_zero) { nish_panic_div_at(-1, by_zero); }
void nish_panic_overflow(uint32_t op) { nish_panic_overflow_at(-1, op); }
void nish_exit(int32_t code) { NISH_DIE(NISH_PANIC_EXIT, -1, 0, 0, (double)code, 0); }
void nish_panic(const void *s) { nish_panic_at(-1, s); }
/* `expect`'s chain (WP67 S4; runtime.c's nish_panic_chain renders the same
 * lines). The page's import throws on its first call, so the pieces cannot go
 * one by one: they are gathered into a static buffer, cut at its size, and
 * sent as one message, with no heap. Pointers are 4 bytes here, so a link's
 * words are read as `void *`s, as natively. */
#define NISH_CHAIN_LIMIT 64
#ifdef NISH_WASM_THREADS
/* Per thread: a worker's message is read by the main thread after it traps. */
static _Thread_local char nish_chain_buf[4096];
static _Thread_local uint32_t nish_chain_len;
#else
static char nish_chain_buf[4096];
static uint32_t nish_chain_len;
#endif
static void nish_chain_put(const char *p, uint64_t n) {
  for (uint64_t i = 0; i < n && nish_chain_len < sizeof nish_chain_buf; i++) {
    nish_chain_buf[nish_chain_len++] = p[i];
  }
}
static void nish_chain_escaped(const void *s) {
  static const char hex[] = "0123456789abcdef";
  uint64_t len = *(const uint64_t *)s;
  const unsigned char *data = (const unsigned char *)s + 8;
  for (uint64_t i = 0; i < len; i++) {
    unsigned char c = data[i];
    if (c >= 32 && c != 127) {
      nish_chain_put((const char *)&data[i], 1);
      continue;
    }
    char esc[4] = {'\\', 'x', hex[c >> 4], hex[c & 15]};
    nish_chain_put(esc, 4);
  }
}
void nish_panic_chain_at(int32_t site, const void *msg, const void *text, const void *head,
                         const void *failure_tag) {
  nish_chain_len = 0;
  nish_chain_put((const char *)msg + 8, *(const uint64_t *)msg);
  if (text) {
    nish_chain_put(": ", 2);
    nish_chain_escaped(text);
  }
  const void *seen[NISH_CHAIN_LIMIT];
  int32_t count = 0;
  for (const void *const *link = (const void *const *)head; link;
       link = (const void *const *)link[2]) {
    _Bool visited = 0;
    for (int32_t i = 0; i < count; i++) visited |= seen[i] == link;
    if (visited || count >= NISH_CHAIN_LIMIT) {
      nish_chain_put("\n(cause chain truncated)", 24);
      break;
    }
    seen[count] = link;
    if (count++ == 0) nish_chain_put(": ", 2);
    else nish_chain_put("\ncaused by: ", 12);
    if (link[0] == failure_tag) {
      nish_chain_escaped(link[3]);
      nish_chain_put(": ", 2);
      nish_chain_escaped(link[1]);
      nish_chain_put(" (", 2);
      nish_chain_escaped(link[5]);
      nish_chain_put(")", 1);
    } else {
      nish_chain_escaped(link[0]);
      nish_chain_put(": ", 2);
      nish_chain_escaped(link[1]);
    }
  }
  NISH_DIE(NISH_PANIC_MESSAGE, site, nish_chain_buf, nish_chain_len, 0, 0);
}
void nish_panic_chain(const void *msg, const void *text, const void *head, const void *failure_tag) {
  nish_panic_chain_at(-1, msg, text, head, failure_tag);
}
#else
void nish_panic_index(uint64_t idx, uint64_t len) { (void)idx; (void)len; __builtin_trap(); }
void nish_panic_slice(int64_t s, int64_t e, int64_t len) { (void)s; (void)e; (void)len; __builtin_trap(); }
void nish_panic_div(_Bool by_zero) { (void)by_zero; __builtin_trap(); }
void nish_panic_overflow(uint32_t op) { (void)op; __builtin_trap(); }
void nish_exit(int32_t code) { (void)code; __builtin_trap(); }
/* A panic's message (`panic`, `expect`, a failed range entry) has no stderr to
 * go to here, so `nish_panic` is the trap. An exported function with a ranged
 * parameter checks it on entry (WP31 §9), so this is what lets such a module
 * link; the loader throws a RangeError before the call reaches it. */
void nish_panic(const void *s) { (void)s; __builtin_trap(); }
void nish_panic_chain(const void *msg, const void *text, const void *head, const void *failure_tag) {
  (void)msg; (void)text; (void)head; (void)failure_tag;
  __builtin_trap();
}
#endif
#if defined(NISH_WASM_MEMORIES) && NISH_WASM_MEMORIES == 2
/* ---- The page's memory (WP59 S1, docs/wp59-wasm-arena-memory.md §3): with
 * NISH_WASM_MEMORIES=2, scripts/build.sh appends memory 1 after the link
 * (runtime/wasm-memories.mjs) and exports it as `memory`; memory 0, the
 * program's own, is exported no more. LLVM 18 loads and stores memory 0
 * only, so these are the only code that touches memory 1: a copy each way,
 * a fill and a grow, written as the instructions themselves (§12.1). An
 * address in memory 1 is a `uint32_t`, never a pointer, so no C code can
 * dereference it as one of memory 0. Out of range, each traps as
 * `memory.copy` does: nothing writes short. Built with `-mmultimemory`. */

/* The runtime's own copies: unchecked, for addresses it has checked or
   chosen itself. */
static void nish_mem_in(void *dst, uint32_t src, uint32_t n) {
  __asm__ volatile("local.get %0\n\tlocal.get %1\n\tlocal.get %2\n\tmemory.copy 0, 1" ::"r"(dst), "r"(src), "r"(n) : "memory");
}
static void nish_mem_out(uint32_t dst, const void *src, uint32_t n) {
  __asm__ volatile("local.get %0\n\tlocal.get %1\n\tlocal.get %2\n\tmemory.copy 1, 0" ::"r"(dst), "r"(src), "r"(n) : "memory");
}
static uint64_t nish_page_bytes(void) { return (uint64_t)__builtin_wasm_memory_size(1) * NISH_PAGE; }

/* The memory-0 range the page's own copies may name (S1's open WH-12): above
   everything the program holds or has held, from the arena's highest top
   (`nish_arena_peak`, or the heap's base before the arena starts) to memory
   0's end. Static data, the stack, module storage, every live arena block and
   every released one lie below it, so the page cannot read or write the
   program's memory, past or present, through these two. Past it, they trap. */
static void nish_page_span(const void *p, uint32_t n) {
  NISH_ARENA_KEEP_PEAK();
  uintptr_t lo = nish_arena.buf ? (uintptr_t)nish_arena.buf + (uintptr_t)nish_arena_peak
                                : (((uintptr_t)&__heap_base + 7) & ~(uintptr_t)7);
  uint64_t at = (uint64_t)(uintptr_t)p;
  if (at < lo || at + n > (uint64_t)__builtin_wasm_memory_size(0) * NISH_PAGE) __builtin_trap();
}
/** Copies `n` bytes from `src` in memory 1 to `dst` in memory 0's free space above the arena. */
void nish_page_copy_in(void *dst, uint32_t src, uint32_t n) {
  nish_page_span(dst, n);
  nish_mem_in(dst, src, n);
}
/** Copies `n` bytes from `src` in memory 0's free space above the arena to `dst` in memory 1. */
void nish_page_copy_out(uint32_t dst, const void *src, uint32_t n) {
  nish_page_span(src, n);
  nish_mem_out(dst, src, n);
}
/** Sets `n` bytes of memory 1 from `dst` to `byte`. */
void nish_page_fill(uint32_t dst, uint32_t byte, uint32_t n) {
  __asm__ volatile("local.get %0\n\tlocal.get %1\n\tlocal.get %2\n\tmemory.fill 1" ::"r"(dst), "r"(byte), "r"(n) : "memory");
}
/** Grows memory 1 by `pages`: its old size in pages, or -1 past its maximum. */
int32_t nish_page_grow(uint32_t pages) { return (int32_t)__builtin_wasm_memory_grow(1, pages); }
/** Memory 0's size in bytes, which the page can no longer read off `memory.buffer`. */
uint64_t nish_memory_bytes(void) { return (uint64_t)__builtin_wasm_memory_size(0) * 65536; }

/* ---- The exchange area (WP59 S2, docs/wp59-wasm-arena-memory.md §5): every
 * value that crosses between the page and the program is copied through
 * memory 1. Memory 1 holds, from 0, the storage mirror (each exported
 * `<name>.data` at its memory-0 offset), then the exchange area from
 * `__data_end` rounded to 8, a bump that grows memory 1 when it is full, and
 * its top 4 KiB, kept for a panic's text. An export's blocks are released by
 * the loader (`nish_exchange_reset`) when the call ends; a host import's by
 * `nish_import_end` when the import returns. */
extern unsigned char __data_end;
#define NISH_PANIC_RESERVE 4096u
static uint32_t nish_x_off; /* the next free byte of memory 1; 0 before the first block */
static uint32_t nish_x_high; /* the most bytes the area has held at once */
static uint32_t nish_x_base(void) { return ((uint32_t)(uintptr_t)&__data_end + 7) & ~7u; }

/* What the program has lent the page to copy out (finding 1 of S2's review):
   the value the export returning now hands back (`nish_lend_result`, which
   the compiler calls before an exported string or typed-array `ret`), and
   each array argument `nish_alloc_array_from` made for the call, which the
   loader copies back. `nish_string_out` and `nish_export_out` copy out these
   and nothing else, each once, so a page that names any other address of
   memory 0 is refused before a byte is read. */
#define NISH_LENT_ARGS 64u
/* The result's record first, then the arguments', so one loop drops them. */
static const void *nish_lends[1 + NISH_LENT_ARGS];
#define nish_lent_result nish_lends[0]
#define nish_lent_arg (nish_lends + 1)
static uint64_t nish_lent_elem;
static uint64_t nish_lent_arg_elem[NISH_LENT_ARGS];
static uint32_t nish_lent_args;
/* Lowers the arena's top to offset `to`, keeping the peak first, and drops
   each lend record naming a block at or above it: once the top is lowered
   there, the block may be reused, and a record left naming it would let the
   page copy out whatever is written there next. */
static void nish_arena_lower(uint64_t to) {
  NISH_ARENA_KEEP_PEAK();
  const char *top = nish_arena.buf + to;
  for (uint32_t i = 0; i <= nish_lent_args; i++)
    if ((const char *)nish_lends[i] >= top) nish_lends[i] = 0;
  nish_arena.off = to;
}
/** A block of `bytes` in the exchange area: its memory-1 address, 8-aligned. */
uint32_t nish_exchange(uint64_t bytes) {
  static const char full[] = "exchange area full";
  (void)full;
  uint32_t base = nish_x_base();
  uint32_t at = nish_x_off < base ? base : nish_x_off;
  /* In 32 bits: `at` is 8-aligned and at most 4 GiB less the reserve, so
     `room` cannot wrap, and a block that fits leaves the panic text's 4 KiB
     (`top`) below 4 GiB. */
  uint32_t room = 0xffffffffu - NISH_PANIC_RESERVE - 7 - at;
  uint32_t need = at + (((uint32_t)bytes + 7) & ~7u);
  uint64_t top = (uint64_t)need + NISH_PANIC_RESERVE;
  uint64_t have = nish_page_bytes();
  if (bytes > room ||
      (top > have && __builtin_wasm_memory_grow(1, (uintptr_t)((top - have + NISH_PAGE - 1) / NISH_PAGE)) == (uintptr_t)-1))
    NISH_DIE(NISH_PANIC_MESSAGE, -1, full, sizeof full - 1, 0, 0);
  nish_x_off = need;
  if (nish_x_off - base > nish_x_high) nish_x_high = nish_x_off - base;
  return at;
}
static void nish_mirror(_Bool out);
#ifdef NISH_WASM_HULLS
static void nish_hulls_empty(void);
#endif
/** Ends an export call's crossing: copies the program's storage out to the
    page's mirror of it, empties the hulls, then releases every exchange block. */
void nish_exchange_reset(void) {
  nish_mirror(1);
#ifdef NISH_WASM_HULLS
  nish_hulls_empty();
#endif
  nish_x_off = nish_x_base();
  nish_lent_result = 0;
  nish_lent_args = 0;
}
/** The most bytes the exchange area has held at once since the module started. */
uint32_t nish_exchange_high(void) { return nish_x_high; }

/** Names the string (`elem` 0) or typed array the export returning now hands the page. */
void nish_lend_result(const void *p, uint64_t elem) {
  nish_lent_result = p;
  nish_lent_elem = elem;
}
__attribute__((noreturn)) static void nish_refuse(void) {
  static const char forged[] = "not lent to the page";
  (void)forged;
  NISH_DIE(NISH_PANIC_MESSAGE, -1, forged, sizeof forged - 1, 0, 0);
}

/** A fresh arena array of `n` elements of `elem` bytes, copied from the exchange block at `at`. */
nish_array *nish_alloc_array_from(uint32_t at, uint64_t elem, uint64_t n) {
  uint32_t base = nish_x_base();
  /* A division, not `n * elem`, which a length near 2^61 wraps into a fit. */
  if (elem == 0 || elem > 16 || at < base || at > nish_x_off || n > (nish_x_off - at) / elem) nish_refuse();
  if (nish_lent_args == NISH_LENT_ARGS) nish_refuse();
  nish_array *a = nish_alloc_array(elem, n);
  nish_mem_in(a->data, at, (uint32_t)(n * elem));
  nish_lent_arg[nish_lent_args] = a;
  nish_lent_arg_elem[nish_lent_args++] = elem;
  return a;
}
/** A fresh arena string of the `n` bytes at `at`, the exchange block the page
    encoded a string argument into. The block is given back here, so a call's
    string arguments share one block's room rather than each keeping three
    bytes for every UTF-16 unit. */
unsigned char *nish_string_from(uint32_t at, uint32_t n) {
  if (at < nish_x_base() || at > nish_x_off || n > nish_x_off - at) nish_refuse();
  if (n > NISH_ARRAY_MAX) NISH_DIE(NISH_PANIC_MEMORY, -1, 0, 0, 0, 0); /* a string's cap, runtime-text.c's */
  unsigned char *s = (unsigned char *)nish_alloc_struct(8 + (uint64_t)n + 1);
  *(uint64_t *)s = n;
  nish_mem_in(s + 8, at, n);
  s[8 + n] = 0;
  nish_x_off = at & ~7u;
  return s;
}
/* Copies `n` bytes at `p` out behind their count: [u64 len][bytes], one block. */
static uint32_t nish_counted_out(const void *p, uint64_t len, uint64_t n) {
  uint32_t at = nish_exchange(8 + n);
  nish_mem_out(at, &len, 8);
  nish_mem_out(at + 8, p, (uint32_t)n);
  return at;
}
/** An array's length and elements copied to the exchange area, `[u64 len][elements]`. */
uint32_t nish_export_out(const nish_array *a, uint64_t elem) {
  if (a && a == nish_lent_result && elem == nish_lent_elem) {
    nish_lent_result = 0;
    return nish_counted_out(a->data, a->len, a->len * elem);
  }
  for (uint32_t i = 0; i < nish_lent_args; i++)
    if (a && a == nish_lent_arg[i] && elem == nish_lent_arg_elem[i]) {
      nish_lent_arg[i] = 0;
      return nish_counted_out(a->data, a->len, a->len * elem);
    }
  nish_refuse();
}
/** A string's `[u64 len][bytes]` copied to the exchange area. */
uint32_t nish_string_out(const unsigned char *s) {
  if (!s || s != nish_lent_result || nish_lent_elem != 0) nish_refuse();
  nish_lent_result = 0;
  uint64_t n = *(const uint64_t *)s;
  return nish_counted_out(s + 8, n, n);
}

/* ---- A `Result<string, E>` an export answers. It is held by pointer, and on
 * wasm32 is `{ ok at 0, value at 4, error at 8 }`, at most 16 bytes. The arm
 * that is not live is never written, so it holds whatever the arena held
 * before: only the live arm may reach the page. It is copied here as the
 * export returns, so `nish_arms_out` reads nothing of memory 0 the page names,
 * and a stale answer cannot show a block reused since. */
static struct { uint32_t ok, value; uint64_t error; } nish_arms;
static const unsigned char *nish_arms_of;
/** Keeps the live arm of the `Result` at `r`, and lends the string or array it holds.
    `shape` is the error's: 0 for a string, an array's element size, or 256 + a scalar's width. */
void nish_lend_arms(const unsigned char *r, uint32_t shape) {
  const void *held = 0;
  nish_arms_of = r;
  nish_arms.ok = r[0];
  nish_arms.value = 0;
  nish_arms.error = 0;
  nish_lent_elem = 0;
  if (r[0]) {
    held = *(const void *const *)(r + 4);
    nish_arms.value = (uint32_t)(uintptr_t)held;
  } else if (shape < 256) {
    held = *(const void *const *)(r + 8);
    nish_arms.error = (uint32_t)(uintptr_t)held;
    nish_lent_elem = shape;
  } else {
    for (uint32_t i = shape - 256; i-- > 0;) nish_arms.error = nish_arms.error << 8 | r[8 + i];
  }
  nish_lent_result = held;
}
/** The returned `Result`'s live arm copied to the exchange area, laid out as the `Result` is, once. */
uint32_t nish_arms_out(const unsigned char *r) {
  if (!r || r != nish_arms_of) nish_refuse();
  nish_arms_of = 0;
  uint32_t at = nish_exchange(sizeof nish_arms);
  nish_mem_out(at, &nish_arms, sizeof nish_arms);
  return at;
}

/* ---- The storage mirror (§3, S2): exported storage lives in memory 0, and a
 * copy at the same offset in memory 1 is what the page reads and writes. The
 * copy is synced at the edges of a call: in when an export starts and after
 * each host import returns, out when an export ends or traps and before each
 * host import runs. scripts/build.sh writes the table, one row per exported
 * `<name>.data`, from the program's IR.
 *
 * Four of the arrays std/gfx records a pass in have a hull (§4.1):
 * `[hull[0], hull[1])`, the bytes of the array that this call has brought into
 * memory 0. Only those are synced, so a call pays nothing for one that no
 * function it runs names. The program brings bytes in with `nish_touch` before
 * it uses them (src/features/module-storage/mirror.ts); the end of the call
 * empties the hull. A row with no hull is copied whole, and scripts/build.sh defines
 * NISH_WASM_HULLS only for a program that has one, so any other page carries
 * none of this code. */
struct nish_mirror_region {
  unsigned char *at;
  uint32_t bytes;
#ifdef NISH_WASM_HULLS
  uint32_t *hull;
#endif
};
extern const struct nish_mirror_region nish_mirror_regions[];
extern const uint32_t nish_mirror_count;
/* Both directions in one loop: in for `nish_mirror_in`, out for
   `nish_exchange_reset` and a host import's start. */
static void nish_mirror(_Bool out) {
  for (uint32_t i = 0; i < nish_mirror_count; i++) {
    unsigned char *at = nish_mirror_regions[i].at;
    uint32_t n = nish_mirror_regions[i].bytes;
#ifdef NISH_WASM_HULLS
    const uint32_t *hull = nish_mirror_regions[i].hull;
    if (hull) {
      at += hull[0];
      n = hull[1] - hull[0];
    }
#endif
    if (out)
      nish_mem_out((uint32_t)(uintptr_t)at, at, n);
    else
      nish_mem_in(at, (uint32_t)(uintptr_t)at, n);
  }
}
/** Copies the page's storage writes into the program's storage. The
    bracket's `nish_exchange_reset` empties the hulls, so in a bracketed call
    only a host import's end brings one in. A raw export called again with no
    reset between keeps its hulls, and brings them in here. */
void nish_mirror_in(void) { nish_mirror(0); }
#ifdef NISH_WASM_HULLS
static void nish_hulls_empty(void) {
  for (uint32_t i = 0; i < nish_mirror_count; i++) {
    uint32_t *hull = nish_mirror_regions[i].hull;
    if (hull) hull[0] = hull[1] = 0;
  }
}
/** Widens the hull of the storage at `at` to cover `[lo, hi)`, a range of it
    with `lo < hi`, copying in only the bytes the hull did not hold: those it
    held may be newer here than on the page. The new edges are rounded outward to
    4 KiB, so a walk copies once a step. They stay inside the storage because its
    size is a whole number of 4 KiB (`isHulled`, mirror.ts): what a hull covers
    is copied out to the page, which must never read a neighbour. */
void nish_touch(uint32_t *hull, unsigned char *at, uint32_t lo, uint32_t hi) {
  uint32_t was_lo = hull[0], was_hi = hull[1];
  if (was_lo == was_hi) was_lo = was_hi = lo;
  if (lo > was_lo) lo = was_lo;
  if (hi < was_hi) hi = was_hi;
  lo &= ~4095u;
  hi = (hi + 4095) & ~4095u;
  hull[0] = lo;
  hull[1] = hi;
  nish_mem_in(at + lo, (uint32_t)(uintptr_t)(at + lo), was_lo - lo);
  nish_mem_in(at + was_hi, (uint32_t)(uintptr_t)(at + was_hi), hi - was_hi);
}
#endif

/* ---- A host import's crossing (§5.3, §5.5): the compiler wraps each host
 * import, and the linker sends every call through the wrapper
 * (`-Wl,--wrap`). The wrapper marks the exchange area, syncs the mirror out,
 * copies each string argument, lends each window, calls the import, then
 * syncs the mirror in, copies the windows back and releases its blocks. A
 * window over exported storage is lent as is: the mirror holds its bytes. Any
 * other is copied into a block; windows over one array share one block that
 * covers them all, so a write through one is seen through the other. */
#define NISH_CROSS_WINDOWS 16
/* `block` is the window's own address in memory 1; a group's first window
   also holds the union's span in `lo`, `hi` and its base in `span`. */
static struct { uintptr_t lo, hi; uint32_t block, span; int32_t group; } nish_lent[NISH_CROSS_WINDOWS];
static uint32_t nish_lent_count;

/** Starts a host import's crossing: the exchange mark `nish_import_end` restores. */
uint32_t nish_import_begin(void) {
  uint32_t base = nish_x_base();
  if (nish_x_off < base) nish_x_off = base;
  nish_lent_count = 0;
  nish_mirror(1);
  return nish_x_off;
}
/** A string argument's `n` bytes at `p`, copied into the exchange area. */
uint32_t nish_import_text(const void *p, uint32_t n) {
  uint32_t at = nish_exchange(n);
  nish_mem_out(at, p, n);
  return at;
}
/** Records window `[at, at + n)` of `elem`-byte elements over `data`, which the call already bounded. */
void nish_import_lend(const unsigned char *data, uint32_t at, uint32_t n, uint32_t elem) {
  static const char many[] = "a host import lends more than 16 windows";
  (void)many;
  if (nish_lent_count == NISH_CROSS_WINDOWS) NISH_DIE(NISH_PANIC_MESSAGE, -1, many, sizeof many - 1, 0, 0);
  uintptr_t lo = (uintptr_t)data + (uintptr_t)at * elem;
  nish_lent[nish_lent_count].lo = lo;
  nish_lent[nish_lent_count].hi = lo + (uintptr_t)n * elem;
  nish_lent[nish_lent_count].group = -1;
  nish_lent_count++;
}
static int nish_mirrored(uintptr_t lo, uintptr_t hi) {
  for (uint32_t i = 0; i < nish_mirror_count; i++) {
    uintptr_t at = (uintptr_t)nish_mirror_regions[i].at;
    if (lo >= at && hi <= at + nish_mirror_regions[i].bytes) return 1;
  }
  return 0;
}
/** Places every recorded window: storage as is, the rest in exchange blocks. */
void nish_import_place(void) {
  for (uint32_t i = 0; i < nish_lent_count; i++) {
    if (nish_lent[i].group >= 0) continue;
    if (nish_mirrored(nish_lent[i].lo, nish_lent[i].hi)) {
      nish_lent[i].block = (uint32_t)nish_lent[i].lo;
      continue;
    }
    /* Grow window i's span over every later window it overlaps, until none is
       left to join: the union of a chain of overlapping windows. */
    uintptr_t lo = nish_lent[i].lo, hi = nish_lent[i].hi;
    nish_lent[i].group = (int32_t)i;
    for (int grew = 1; grew;) {
      grew = 0;
      for (uint32_t j = i + 1; j < nish_lent_count; j++) {
        if (nish_lent[j].group >= 0 || nish_lent[j].lo > hi || nish_lent[j].hi < lo) continue;
        if (nish_mirrored(nish_lent[j].lo, nish_lent[j].hi)) continue;
        nish_lent[j].group = (int32_t)i;
        if (nish_lent[j].lo < lo) lo = nish_lent[j].lo;
        if (nish_lent[j].hi > hi) hi = nish_lent[j].hi;
        grew = 1;
      }
    }
    uint32_t block = nish_exchange(hi - lo);
    nish_mem_out(block, (const void *)lo, (uint32_t)(hi - lo));
    for (uint32_t j = i; j < nish_lent_count; j++)
      if (nish_lent[j].group == (int32_t)i) nish_lent[j].block = block + (uint32_t)(nish_lent[j].lo - lo);
    nish_lent[i].lo = lo; /* the group's span, which nish_import_end copies back */
    nish_lent[i].hi = hi;
    nish_lent[i].span = block;
  }
}
/** Window `k`'s memory-1 address: the element at its `at`. */
uint32_t nish_import_block(uint32_t k) { return k < nish_lent_count ? nish_lent[k].block : 0; }
/** Ends a host import's crossing: the mirror in, each lent block back, the blocks released. */
void nish_import_end(uint32_t mark) {
  nish_mirror_in();
  for (uint32_t i = 0; i < nish_lent_count; i++)
    if (nish_lent[i].group == (int32_t)i)
      nish_mem_in((void *)nish_lent[i].lo, nish_lent[i].span, (uint32_t)(nish_lent[i].hi - nish_lent[i].lo));
  nish_lent_count = 0;
  nish_x_off = mark;
}

#ifdef NISH_WASM_HOST
/* A panic's text, cut to the reserve at a character boundary and copied to
   memory 1's top 4 KiB, where no exchange block reaches (§5.4). */
void nish_die_page(int32_t kind, int32_t site, const void *msg, uint32_t len, double a, double b) {
  uint32_t at = 0;
  if (len > 0) {
    const unsigned char *s = (const unsigned char *)msg;
    if (len > NISH_PANIC_RESERVE) {
      len = NISH_PANIC_RESERVE;
      while (len > 0 && (s[len] & 0xc0) == 0x80) len--;
    }
    at = (uint32_t)(nish_page_bytes() - NISH_PANIC_RESERVE);
    nish_mem_out(at, s, len);
  }
  nish_host_panic(kind, site, (const void *)(uintptr_t)at, len, a, b);
  __builtin_trap();
}
#endif
#endif
/* ---- Streaming reads (WP44 §9 Q7): the checker refuses `fileOpen`,
 * `fileReadAt`, `fileSize` and `fileClose` on a freestanding wasm32 target
 * (NL2718), but `--profile wasm` links IR compiled for the host, which no
 * check sees. There is no file system to read, so each answers -38 (`ENOSYS`)
 * and the link never fails on their names. The path is `const void *`, as
 * `nish_panic`'s string is: this file has no `nish_str`, and the ABI is the
 * same pointer. tests/run.js's wasm profile section links all four. */
int32_t nish_file_open(const void *path) { (void)path; return -38; }
int32_t nish_file_read_at(int32_t fd, nish_array *buf, int64_t off, int64_t len, int64_t pos) {
  (void)fd; (void)buf; (void)off; (void)len; (void)pos;
  return -38;
}
int64_t nish_file_size(int32_t fd) { (void)fd; return -38; }
int32_t nish_file_close(int32_t fd) { (void)fd; return -38; }

/* Output has nowhere to go either. */
void nish_write(const void *s, int32_t fd, _Bool newline) { (void)s; (void)fd; (void)newline; }

/* ---- What runtime.c and runtime-os.c answer with libc or the OS, given
 * here without either (#3178). Each builtin is capability-free, so the
 * compiler takes it on wasm32, and before these the link then failed on the
 * name. `secureZero` keeps runtime.c's volatile loop, which no optimizer drops;
 * `process.platform` and `process.arch` are "unknown", as docs/LANGUAGE.md
 * gives them on a target with no triple. scripts/build.sh adds this file for
 * IR that calls any of them, with NISH_WASM_LIBC, so `--profile wasm`, which
 * exports what it defines, adds them to no other module; tests/run.js's
 * `wasm-parse-number` links all four. */
#ifdef NISH_WASM_LIBC
void nish_print(const void *s) { nish_write(s, 1, 1); }
__attribute__((noinline)) void nish_wipe(nish_array *bytes) {
  volatile char *p = bytes->data;
  for (uint64_t i = 0; i < bytes->len; i++) p[i] = 0;
}
static const struct { uint64_t len; char data[8]; } nish_unknown_text = {7, "unknown"};
const void *nish_platform(void) { return &nish_unknown_text; }
const void *nish_arch(void) { return &nish_unknown_text; }
#endif

/* ---- Rounding (#943): IR compiled for the host calls these and registers a
 * constructor that passes `nish_round_init` libm's three routines
 * (runtime-simd.c has the native ones). On wasm32 each is the one
 * instruction, f64.floor, f64.ceil or f64.trunc, and there is no CPU to ask.
 * The link is freestanding, so the libm names the constructor takes are
 * defined here too, as the same instructions. */
void nish_round_init(double (*floor_fn)(double), double (*ceil_fn)(double), double (*trunc_fn)(double)) {
  (void)floor_fn;
  (void)ceil_fn;
  (void)trunc_fn;
}
double nish_floor(double x) { return __builtin_floor(x); }
double nish_ceil(double x) { return __builtin_ceil(x); }
double nish_trunc(double x) { return __builtin_trunc(x); }
double floor(double x) { return __builtin_floor(x); }
double ceil(double x) { return __builtin_ceil(x); }
double trunc(double x) { return __builtin_trunc(x); }
#endif /* NISH_WASM_MULTI3_ONLY */
