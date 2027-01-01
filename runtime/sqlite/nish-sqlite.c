/* The C half of `nish/sqlite` (std/sqlite.ts): the handle tables, and one
 * adapter per SQLite call that a Nish declaration cannot make by itself.
 *
 * A Nish program cannot hold an `sqlite3 *` in a value it exports, take an
 * out-pointer (`sqlite3 **`) or name `SQLITE_TRANSIENT`, so this file keeps
 * every connection and every prepared statement in a table and hands the
 * program an `int32_t` handle into it. A handle is the slot's index in the low
 * 16 bits and the slot's generation in the 15 above them, so it is never 0
 * or negative. Freeing a slot moves its generation on, and a handle whose
 * generation is not the slot's answers SQLITE_MISUSE, so a statement used
 * after `finalize`, or after its database's `close`, is refused rather than
 * reaching a freed pointer. A slot whose generation reaches 32,767, the
 * generation's width, is retired rather than restarted at 1, so no handle
 * ever names a slot twice and a stale handle can never alias a live one. A
 * table that has retired or filled all 65,535 of its slots answers
 * SQLITE_NOMEM, which takes some two billion opens or prepares.
 *
 * The tables are thread-local under --threads (`NISH_TLS`, ../nish.h). A
 * connection and its statements belong to the thread that opened them: a
 * handle passed to another thread names nothing there and answers
 * SQLITE_MISUSE. That is also why the tables need no lock. SQLite is compiled
 * SQLITE_THREADSAFE=2 under --threads (scripts/build.sh), which allows one
 * connection per thread. A thread's tables are not freed when it exits.
 *
 * Nothing here allocates except a table growing (`slot_take`), a cursor
 * opening with no spare block of its shape to take (`nishsqlite_cursor_open`,
 * one block for the cursor and its key, kept as the shape's spare at close),
 * a cursor's row buffer growing for a record that spills onto overflow pages
 * (`row_of`), the WAL write buffer a thread's first WAL frame write takes
 * (`nw_wal_write`, 124 KiB, kept for the thread's life and not freed when it
 * exits), and SQLite itself. Each adapter is a table load and the SQLite call. This file
 * includes the amalgamation, sqlite3.c, and is the one unit of
 * runtime/sqlite/ (scripts/build.sh, `sqlite_units`): the cursor adapter
 * below calls SQLite's B-tree and record functions, which are static there
 * (docs/sqlite-cursor.md). The unit is native code, so the adapters do not
 * inline into the program, but SQLite's own calls inline into them.
 *
 * Results follow SQLite: an `int32_t` result code, extended, because every
 * connection is opened with SQLITE_OPEN_EXRESCODE. Some adapters answer a
 * handle, a length or a cursor move when they succeed and the negated code when they fail.
 * Text and blobs are bound SQLITE_TRANSIENT, so SQLite copies them, because
 * the program lends its bytes for the length of one call
 * (docs/LANGUAGE.md, "Calling C"). */

#include "sqlite3.c"

/* A cursor holds its B-tree's pages by its connection's Btree. With a shared
 * cache another connection could free them under it, so the cursors refuse
 * to build without SQLITE_OMIT_SHARED_CACHE, which scripts/build.sh passes. */
#ifndef SQLITE_OMIT_SHARED_CACHE
#error "nish-sqlite.c needs SQLITE_OMIT_SHARED_CACHE"
#endif

#include <stdint.h>
#include <stdlib.h>
#include <string.h>

#include "../nish.h"

/* SQLite's page cache, pcache1, behind a wrapper that knows when a truncate
 * has nothing to drop.
 *
 * pcache1 keeps `iMaxKey`, the largest page number it has held since the
 * last truncate, so that a truncate after a commit scans only the hash
 * slots from the database's end to `iMaxKey`; when that span is as wide as
 * the hash table, it scans the whole table. When a B-tree split hands its
 * new pages page numbers out of order, `balance_nonroot` swaps two of them
 * through a free key, the lock-byte page's (262,145 at 4 KiB pages), and
 * the rekey into it raises `iMaxKey` there for good. Every commit after
 * such a split then scans every slot of the hash table, which grows with
 * the cache: an index written at random keys splits often enough that, with
 * a 64 MiB cache, that scan measured 1.5% of a write-heavy server's CPU.
 *
 * sqlite3.c is never edited and no SQLite struct is written (README.md), so
 * the fix is a page cache of SQLite's public kind: the default methods, as
 * SQLITE_CONFIG_GETPCACHE2 hands them out, behind a handle of our own that
 * keeps `bound`, a key no page of the cache is above. A truncate whose limit
 * is above `bound` has nothing to drop and is not passed on, so pcache1's
 * scan runs only when there are pages to drop: after a rollback, say.
 *
 * Pages take keys only through a fetch and a rekey, so those raise `bound`.
 * To bring it down after a split's swap, a page that takes a key above every
 * other is "parked": `below` bounds every other page's key. When the parked
 * page moves again, `bound` becomes the larger of `below` and its new key.
 * With no page parked, `below` equals `bound`. So `below` bounds every page
 * but the parked one, whose key is `bound`, and a fetch at or under `below`
 * changes neither: that one compare is all a fetch pays on the read path,
 * where every hit lands (a resident page is the parked one or at or under
 * `below`). Only a key above `below` takes the call that parks it or raises
 * `below`. The pager's reads fetch with a create flag set (getPageNormal
 * passes 3), so testing that flag instead would skip nothing.
 * Pages that leave (a discard, a shrink, a page pcache1 recycles) only make
 * `bound` and `below` looser, never wrong. SQLite calls a cache's methods one
 * at a time (each cache belongs to one pager, used under its connection's
 * mutex), so the handle needs no lock of its own. */
typedef struct nishsqlite_pcache {
  sqlite3_pcache *base; /* the default cache's own handle */
  unsigned int bound;   /* no page's key is above this */
  unsigned int parked;  /* the key of a page above every other; 0 when none */
  unsigned int below;   /* no page's key but the parked one's is above this; `bound` when none is parked */
  int bytes;            /* xCreate's page size plus its extra: what one page costs */
} nishsqlite_pcache;

static sqlite3_pcache_methods2 nishsqlite_pcache_base;

#if defined(__linux__)
static void nishsqlite_huge_want(int bytes, int pages);
#else
#define nishsqlite_huge_want(bytes, pages) ((void)(bytes), (void)(pages))
#endif

/* A page now holds `key`, which is above `below`: with no page parked that
 * is above `bound` too, so the second branch has a page parked. Kept out of
 * line, so a fetch at or under `below` runs one compare and no call. */
static __attribute__((noinline)) void nishsqlite_pcache_raise(nishsqlite_pcache *c, unsigned int key) {
  if (key > c->bound) {
    c->below = c->bound;
    c->parked = key;
    c->bound = key;
  } else if (key != c->parked) {
    c->below = key;
  }
}

static sqlite3_pcache *nishsqlite_pcache_create(int size, int extra, int purgeable) {
  nishsqlite_pcache *c = sqlite3_malloc(sizeof *c);
  if (c == NULL) return NULL;
  c->base = nishsqlite_pcache_base.xCreate(size, extra, purgeable);
  if (c->base == NULL) {
    sqlite3_free(c);
    return NULL;
  }
  c->bound = 0;
  c->parked = 0;
  c->below = 0;
  c->bytes = size + extra;
  return (sqlite3_pcache *)c;
}

static void nishsqlite_pcache_cachesize(sqlite3_pcache *p, int pages) {
  nishsqlite_huge_want(((nishsqlite_pcache *)p)->bytes, pages);
  nishsqlite_pcache_base.xCachesize(((nishsqlite_pcache *)p)->base, pages);
}

static int nishsqlite_pcache_pagecount(sqlite3_pcache *p) {
  return nishsqlite_pcache_base.xPagecount(((nishsqlite_pcache *)p)->base);
}

static sqlite3_pcache_page *nishsqlite_pcache_fetch(sqlite3_pcache *p, unsigned int key, int create) {
  nishsqlite_pcache *c = (nishsqlite_pcache *)p;
  sqlite3_pcache_page *page = nishsqlite_pcache_base.xFetch(c->base, key, create);
  if (page != NULL && key > c->below) nishsqlite_pcache_raise(c, key);
  return page;
}

static void nishsqlite_pcache_unpin(sqlite3_pcache *p, sqlite3_pcache_page *page, int discard) {
  nishsqlite_pcache_base.xUnpin(((nishsqlite_pcache *)p)->base, page, discard);
}

static void nishsqlite_pcache_rekey(sqlite3_pcache *p, sqlite3_pcache_page *page, unsigned int from,
                                    unsigned int to) {
  nishsqlite_pcache *c = (nishsqlite_pcache *)p;
  nishsqlite_pcache_base.xRekey(c->base, page, from, to);
  if (c->parked != 0 && from == c->parked) {
    /* The parked page moves: every other page is at `below` or under. */
    c->parked = 0;
    c->bound = c->below;
  }
  if (to > c->below) nishsqlite_pcache_raise(c, to);
}

static void nishsqlite_pcache_truncate(sqlite3_pcache *p, unsigned int limit) {
  nishsqlite_pcache *c = (nishsqlite_pcache *)p;
  if (limit > c->bound) return;
  nishsqlite_pcache_base.xTruncate(c->base, limit);
  c->bound = limit > 0 ? limit - 1 : 0;
  c->below = c->bound;
  c->parked = 0;
}

static void nishsqlite_pcache_destroy(sqlite3_pcache *p) {
  nishsqlite_pcache *c = (nishsqlite_pcache *)p;
  nishsqlite_pcache_base.xDestroy(c->base);
  sqlite3_free(c);
}

static void nishsqlite_pcache_shrink(sqlite3_pcache *p) {
  nishsqlite_pcache_base.xShrink(((nishsqlite_pcache *)p)->base);
}

#if defined(__linux__)
#include <sys/mman.h>
#include <sys/resource.h>

/* The pages of a large page cache on 2 MiB transparent huge pages.
 *
 * pcache1 allocates each page of a cache, its bytes and its header, with one
 * sqlite3_malloc, so a 64 MiB cache is some 15,000 allocations of 4.3 KiB
 * spread over glibc's heap at 4 KiB a page, and a B-tree descent that lands
 * on a page past the TLB's reach walks the page table. SQLite's public
 * allocator hook, SQLITE_CONFIG_MALLOC, wraps the default allocator here:
 * once a cache of at least NSH_HUGE bytes of pages is asked for
 * (`nishsqlite_huge_want`, from xCachesize), sqlite3_malloc calls of
 * exactly that cache's page allocation, pcache1's `szAlloc` (its size plus
 * extra plus its own header, PgHdr1, rounded to 8), are served from slabs:
 * 2 MiB chunks of one reserved range, aligned to 2 MiB and advised
 * MADV_HUGEPAGE, each carved into slots of that size. Every other call,
 * and every call before a large cache is asked for, is the default
 * allocator's as before, so a program with only small caches (the default
 * cache_size is 2,000 KiB, under NSH_HUGE) allocates as it did.
 *
 * Nothing of SQLite's is read or written: the page size and extra are
 * xCreate's arguments, and PgHdr1 is only measured with sizeof. A
 * pointer is a slab's when it lies in the reserved range, which is
 * reserved PROT_NONE and NORESERVE, so it commits nothing until a chunk is
 * made readable (16 GiB, or an eighth of a finite RLIMIT_AS, which counts
 * it in full), and its slots are carved from the bottom up as they are asked
 * for. A chunk whose every slot is free is given back (MADV_DONTNEED) unless
 * it is its class's last, and kept to be carved again. Where the advice
 * fails (THP `never`, PR_SET_THP_DISABLE) the slabs are the same on 4 KiB
 * pages; where the range cannot be reserved or a chunk made, the call is the
 * default allocator's.
 *
 * A chunk is made as the cache fills, which in a server is while it serves,
 * and a page fault inside a range advised MADV_HUGEPAGE compacts memory
 * synchronously under THP defrag `madvise` (Ubuntu's) or `always`, which on
 * a machine short of free memory stalls the caller for milliseconds. So
 * `nsh_ready` commits a chunk whole with MADV_POPULATE_WRITE, on whatever
 * pages the kernel has free with no compaction, before it advises it, and
 * khugepaged, the kernel's own thread, collapses it into a huge page later;
 * a chunk whose commit fails is never advised. NISH_HUGE_PAGES=eager
 * advises first and lets the header's write fault the huge page in, as
 * 0.70 did; NISH_HUGE_PAGES=0 engages no slab at all. */
#define NSH_HUGE ((size_t)2 << 20)
#define NSH_RANGE ((size_t)16 << 30)
#define NSH_CLASSES 4
/* A chunk's header, at its base; its slots follow it. */
#define NSH_HDR 64

typedef struct nsh_chunk nsh_chunk;
struct nsh_chunk {
  nsh_chunk *next, *prev; /* on its class's list of chunks with a free slot */
  void *free;             /* its freed slots, linked through their first word */
  uint32_t live, carved;  /* slots in use; slots ever carved, from the bottom */
  uint32_t cls, listed;
};
_Static_assert(sizeof(nsh_chunk) <= NSH_HDR, "a chunk's header fits before its slots");

typedef struct {
  int n;          /* the call size it serves, its slots' size */
  uint32_t nslot; /* slots a chunk holds */
  nsh_chunk *open; /* chunks with a free or uncarved slot */
  uint32_t nopen;
} nsh_class;

static sqlite3_mem_methods nsh_base;
static uint8_t *nsh_lo, *nsh_hi, *nsh_bump; /* the range, and its first chunk never made */
/* Chunks given back, to be made again first, by index in the range: kept
 * here, since a write to a chunk given back would fault its page in again. */
static uint32_t nsh_spare[NSH_RANGE / NSH_HUGE];
static uint32_t nsh_nspare;
static nsh_class nsh_cls[NSH_CLASSES];
static int nsh_ncls;
static int nsh_eager; /* NISH_HUGE_PAGES=eager, read when the first class is engaged */
#if SQLITE_THREADSAFE
static volatile int nsh_lock_word;
static void nsh_lock(void) {
  while (__atomic_test_and_set(&nsh_lock_word, __ATOMIC_ACQUIRE)) {
  }
}
static void nsh_unlock(void) { __atomic_clear(&nsh_lock_word, __ATOMIC_RELEASE); }
#else
#define nsh_lock() ((void)0)
#define nsh_unlock() ((void)0)
#endif

/* A cache of `pages` pages of `bytes` each was asked for: at NSH_HUGE or
 * more, its pages' calls go to a class of their own from now on. */
static void nishsqlite_huge_want(int bytes, int pages) {
  if (bytes <= 0 || bytes > (int)(NSH_HUGE / 4) || pages <= 0 || (size_t)bytes * (size_t)pages < NSH_HUGE) return;
  const char *mode = getenv("NISH_HUGE_PAGES");
  if (mode && strcmp(mode, "0") == 0) return;
  int n = bytes + (int)((sizeof(PgHdr1) + 7) & ~(size_t)7);
  nsh_lock();
  int have = 0;
  for (int i = 0; i < nsh_ncls; i++) have |= nsh_cls[i].n == n;
  if (!have && nsh_ncls < NSH_CLASSES) {
    if (!nsh_lo) {
      /* A finite RLIMIT_AS counts the reservation in full, NORESERVE or
       * not: under one, take at most an eighth of it. */
      size_t range = NSH_RANGE;
      struct rlimit rl;
      if (getrlimit(RLIMIT_AS, &rl) == 0 && rl.rlim_cur != RLIM_INFINITY && rl.rlim_cur / 8 < range)
        range = (size_t)(rl.rlim_cur / 8) & ~(NSH_HUGE - 1);
      uint8_t *r = mmap(NULL, range + NSH_HUGE, PROT_NONE, MAP_PRIVATE | MAP_ANONYMOUS | MAP_NORESERVE, -1, 0);
      if (r != MAP_FAILED) {
        nsh_eager = mode && strcmp(mode, "eager") == 0;
        nsh_bump = (uint8_t *)(((uintptr_t)r + NSH_HUGE - 1) & ~(uintptr_t)(NSH_HUGE - 1));
        nsh_hi = nsh_bump + range;
        /* Published last, after its end: nsh_mine, which takes no lock,
         * reads a range only once its start is set. */
        __atomic_store_n(&nsh_lo, nsh_bump, __ATOMIC_RELEASE);
      }
    }
    if (nsh_lo) {
      nsh_class *c = &nsh_cls[nsh_ncls];
      c->n = n;
      c->nslot = (uint32_t)((NSH_HUGE - NSH_HDR) / (size_t)n);
      c->open = NULL;
      c->nopen = 0;
      /* Published last: a call that reads the count sees the class whole. */
      __atomic_store_n(&nsh_ncls, nsh_ncls + 1, __ATOMIC_RELEASE);
    }
  }
  nsh_unlock();
}

static void nsh_list(nsh_class *c, nsh_chunk *k) {
  k->prev = NULL;
  k->next = c->open;
  if (c->open) c->open->prev = k;
  c->open = k;
  k->listed = 1;
  c->nopen++;
}

static void nsh_unlist(nsh_class *c, nsh_chunk *k) {
  if (k->prev) k->prev->next = k->next;
  else c->open = k->next;
  if (k->next) k->next->prev = k->prev;
  k->listed = 0;
  c->nopen--;
}

#ifndef MADV_POPULATE_WRITE
#define MADV_POPULATE_WRITE 23
#endif
/* tests/runtime/sqlite-huge-test.c stands in for madvise, to refuse a
 * commit and to see what each advice finds. */
#ifndef NSH_MADVISE
#define NSH_MADVISE(p, len, advice) madvise(p, len, advice)
#endif

/* Chunk `k`, writable and holding nothing, made ready to be written: by
 * default committed whole and only then advised, so no write to it faults
 * in an advised range; under NISH_HUGE_PAGES=eager advised, so its header's
 * write faults its huge page in. Under the lock. */
static void nsh_ready(void *k) {
  if (nsh_eager) (void)NSH_MADVISE(k, NSH_HUGE, MADV_HUGEPAGE);
  else if (NSH_MADVISE(k, NSH_HUGE, MADV_POPULATE_WRITE) == 0) (void)NSH_MADVISE(k, NSH_HUGE, MADV_HUGEPAGE);
}

/* A slot of class `i`, or NULL for the default allocator to serve. Under
 * the lock. */
static void *nsh_take(int i) {
  nsh_class *c = &nsh_cls[i];
  nsh_chunk *k = c->open;
  if (!k) {
    if (nsh_nspare > 0) {
      k = (nsh_chunk *)(void *)(nsh_lo + (size_t)nsh_spare[--nsh_nspare] * NSH_HUGE);
    } else {
      if (nsh_bump == nsh_hi) return NULL;
      if (mprotect(nsh_bump, NSH_HUGE, PROT_READ | PROT_WRITE) != 0) return NULL;
      k = (nsh_chunk *)(void *)nsh_bump;
      nsh_bump += NSH_HUGE;
    }
    nsh_ready(k);
    k->free = NULL;
    k->live = 0;
    k->carved = 0;
    k->cls = (uint32_t)i;
    nsh_list(c, k);
  }
  void *p;
  if (k->free) {
    p = k->free;
    k->free = *(void **)p;
  } else {
    p = (uint8_t *)k + NSH_HDR + (size_t)k->carved * (size_t)c->n;
    k->carved++;
  }
  k->live++;
  if (!k->free && k->carved == c->nslot) nsh_unlist(c, k);
  return p;
}

/* `p`, a slot, given back. Under the lock. */
static void nsh_give(void *p) {
  nsh_chunk *k = (nsh_chunk *)(void *)((uintptr_t)p & ~(uintptr_t)(NSH_HUGE - 1));
  nsh_class *c = &nsh_cls[k->cls];
  *(void **)p = k->free;
  k->free = p;
  k->live--;
  if (!k->listed) nsh_list(c, k);
  if (k->live == 0 && c->nopen > 1) {
    nsh_unlist(c, k);
    (void)madvise(k, NSH_HUGE, MADV_DONTNEED);
    /* Not advised while it holds nothing, so `nsh_ready` commits it again
       before it advises it. */
    if (!nsh_eager) (void)NSH_MADVISE(k, NSH_HUGE, MADV_NOHUGEPAGE);
    nsh_spare[nsh_nspare++] = (uint32_t)(((uint8_t *)k - nsh_lo) / NSH_HUGE);
  }
}

static int nsh_mine(const void *p) {
  const uint8_t *lo = __atomic_load_n(&nsh_lo, __ATOMIC_ACQUIRE);
  return lo && (const uint8_t *)p >= lo && (const uint8_t *)p < nsh_hi;
}

static void *nsh_malloc(int n) {
  int m = __atomic_load_n(&nsh_ncls, __ATOMIC_ACQUIRE);
  for (int i = 0; i < m; i++) {
    if (n == nsh_cls[i].n) {
      nsh_lock();
      void *p = nsh_take(i);
      nsh_unlock();
      if (p) return p;
      break;
    }
  }
  return nsh_base.xMalloc(n);
}

static void nsh_free(void *p) {
  if (!nsh_mine(p)) {
    nsh_base.xFree(p);
    return;
  }
  nsh_lock();
  nsh_give(p);
  nsh_unlock();
}

static int nsh_size(void *p) {
  if (!nsh_mine(p)) return nsh_base.xSize(p);
  nsh_chunk *k = (nsh_chunk *)(void *)((uintptr_t)p & ~(uintptr_t)(NSH_HUGE - 1));
  return nsh_cls[k->cls].n;
}

static void *nsh_realloc(void *p, int n) {
  if (!nsh_mine(p)) return nsh_base.xRealloc(p, n);
  int have = nsh_size(p);
  if (n <= have) return p;
  void *q = nsh_malloc(n);
  if (!q) return NULL;
  memcpy(q, p, (size_t)have);
  nsh_free(p);
  return q;
}

static int nsh_roundup(int n) { return nsh_base.xRoundup(n); }
static int nsh_init(void *a) { return nsh_base.xInit(a); }
static void nsh_shutdown(void *a) { nsh_base.xShutdown(a); }
#endif

/* Before main, so before any thread can start SQLite: sqlite3_config is
 * refused once SQLite is initialised and is not itself thread-safe. */
__attribute__((constructor)) static void nishsqlite_pcache_install(void) {
#if defined(__linux__)
  if (sqlite3_config(SQLITE_CONFIG_GETMALLOC, &nsh_base) == SQLITE_OK && nsh_base.xMalloc) {
    sqlite3_mem_methods m = nsh_base;
    m.xMalloc = nsh_malloc;
    m.xFree = nsh_free;
    m.xRealloc = nsh_realloc;
    m.xSize = nsh_size;
    m.xRoundup = nsh_roundup;
    m.xInit = nsh_init;
    m.xShutdown = nsh_shutdown;
    sqlite3_config(SQLITE_CONFIG_MALLOC, &m);
  }
#endif
  if (sqlite3_config(SQLITE_CONFIG_GETPCACHE2, &nishsqlite_pcache_base) != SQLITE_OK) return;
  sqlite3_pcache_methods2 methods = nishsqlite_pcache_base;
  methods.xCreate = nishsqlite_pcache_create;
  methods.xCachesize = nishsqlite_pcache_cachesize;
  methods.xPagecount = nishsqlite_pcache_pagecount;
  methods.xFetch = nishsqlite_pcache_fetch;
  methods.xUnpin = nishsqlite_pcache_unpin;
  methods.xRekey = nishsqlite_pcache_rekey;
  methods.xTruncate = nishsqlite_pcache_truncate;
  methods.xDestroy = nishsqlite_pcache_destroy;
  methods.xShrink = nishsqlite_pcache_shrink;
  sqlite3_config(SQLITE_CONFIG_PCACHE2, &methods);
}

typedef struct nishsqlite_slot {
  void *p;        /* the connection, statement or cursor; NULL while free */
  int32_t gen;    /* 1..32767, the high bits of the slot's handle */
  int32_t owner;  /* the database handle of a statement or cursor; 0 for a database */
  int32_t next;   /* the next free slot, oldest first; 0 ends the list */
  int32_t flags;  /* a statement's NISH_SQLITE_PLAIN */
} nishsqlite_slot;

typedef struct nishsqlite_table {
  nishsqlite_slot *at; /* at[0] is never used, so no handle is 0 */
  int32_t len;
  int32_t cap;
  int32_t head; /* the oldest free slot, 0 when none */
  int32_t tail;
} nishsqlite_table;

#define NISH_SQLITE_INDEX 0xffff
#define NISH_SQLITE_GEN_MAX 0x7fff

static NISH_TLS nishsqlite_table nishsqlite_dbs;
static NISH_TLS nishsqlite_table nishsqlite_stmts;
static NISH_TLS nishsqlite_table nishsqlite_cursors;

/* A shape `cursor_build` checked: what the schema check found for one `name`
 * and `columns`, under one schema cookie. It is kept only from a transaction
 * that is a read (`SQLITE_TXN_READ`), whose cookie is a committed one, and
 * answered only to an open whose read sees the same cookie: SQLite's own test
 * of whether a prepared statement still matches the schema. */
#define NISH_SQLITE_SHAPES 8
typedef struct nishsqlite_shape {
  char *name;    /* NULL for an empty entry */
  char *columns;
  u32 cookie;
  int32_t is_index, ncol, nkey, alias;
  int32_t int_first; /* an index whose first key column has INTEGER or NUMERIC affinity */
  Pgno root;
  KeyInfo *ki; /* one reference, the entry's */
  /* The block of the last cursor of this entry that closed, kept for the
   * next open of it (`cursor_free`): its B-tree cursor closed, its key
   * released, its own KeyInfo reference and its buffers kept. NULL when
   * none. */
  struct nishsqlite_cursor *spare;
  /* Moves on every time the entry is emptied or replaced, so a cursor built
   * from an earlier occupant of the entry never becomes its spare. */
  u32 gen;
} nishsqlite_shape;

/* A connection: the slot of a database handle points at one of these. The
 * authorizer (`nishsqlite_authorize`) gets it as its user data. */
typedef struct nishsqlite_conn {
  sqlite3 *db;
  int32_t self;        /* the connection's own handle */
  int32_t classifying; /* inside nishsqlite_prepare: record what is authorized */
  int32_t seen_select; /* SQLITE_SELECT was authorized while classifying */
  int32_t seen_other;  /* an action off the allowlist was authorized */
  int32_t internal;    /* the adapter's own statements are running */
  int32_t ncursors;    /* open cursors, so invalidating none costs no scan */
  int32_t shape_next;  /* the entry of `shapes` the next miss replaces */
  /* `nishsqlite_begin_read`'s and `nishsqlite_end_read`'s statements,
   * prepared on first use and reset after each run. */
  sqlite3_stmt *begin_st, *schema_st, *commit_st;
  nishsqlite_shape shapes[NISH_SQLITE_SHAPES];
} nishsqlite_conn;

/* A statement that authorized SQLITE_SELECT and nothing off the allowlist: one
 * that may step while the connection's cursors stay open. */
#define NISH_SQLITE_PLAIN 1

/* The thread's lent record (`nishsqlite_cursor_lend`): the header of the one
 * view a `withRecord` call reads, and the table lengths the lend hid. A SQL
 * function's call (`function_call`) hides the tables the same way. While
 * `nishsqlite_lending` is set the thread's three tables read as empty, so
 * every handle lookup answers NULL and every call that names a handle answers
 * SQLITE_MISUSE, with no check on any call's path (the lend clears the
 * cursor lookup's cached pair, which would answer past them); `nishsqlite_open`
 * checks the flag, the one entry point that names no handle. */
static NISH_TLS nish_array nishsqlite_window;
static NISH_TLS int32_t nishsqlite_lending;
static NISH_TLS int32_t nishsqlite_lend_rc;
static NISH_TLS int32_t nishsqlite_hidden[3];
static NISH_TLS sqlite3_mutex *nishsqlite_lend_mx;

/* What the last failed `nishsqlite_open` said, kept because the connection it
 * came from is closed before the open answers. */
static NISH_TLS char nishsqlite_open_message[256];

static inline nishsqlite_slot *slot_of(nishsqlite_table *t, int32_t h) {
  int32_t i = h & NISH_SQLITE_INDEX;
  if (h <= 0 || i >= t->len) return NULL;
  nishsqlite_slot *s = &t->at[i];
  if (s->p == NULL || s->gen != (h >> 16)) return NULL;
  return s;
}

static inline nishsqlite_conn *conn_of(int32_t h) {
  nishsqlite_slot *s = slot_of(&nishsqlite_dbs, h);
  return s ? (nishsqlite_conn *)s->p : NULL;
}

static inline sqlite3 *db_of(int32_t h) {
  nishsqlite_conn *c = conn_of(h);
  return c ? c->db : NULL;
}

static inline sqlite3_stmt *stmt_of(int32_t h) {
  nishsqlite_slot *s = slot_of(&nishsqlite_stmts, h);
  return s ? (sqlite3_stmt *)s->p : NULL;
}

/* A slot for `p`, and its handle; 0 when the table is full or cannot grow. */
static int32_t slot_take(nishsqlite_table *t, void *p, int32_t owner) {
  int32_t i = t->head;
  if (i != 0) {
    t->head = t->at[i].next;
    if (t->head == 0) t->tail = 0;
  } else {
    if (t->len == 0) t->len = 1;
    if (t->len > NISH_SQLITE_INDEX) return 0;
    if (t->len >= t->cap) {
      int32_t cap = t->cap ? t->cap * 2 : 16;
      nishsqlite_slot *at = realloc(t->at, (size_t)cap * sizeof *at);
      if (at == NULL) return 0;
      memset(at + t->cap, 0, (size_t)(cap - t->cap) * sizeof *at); /* at[0] stays empty */
      t->at = at;
      t->cap = cap;
    }
    i = t->len++;
    t->at[i].gen = 1;
  }
  t->at[i].p = p;
  t->at[i].owner = owner;
  t->at[i].next = 0;
  t->at[i].flags = 0;
  return (t->at[i].gen << 16) | i;
}

/* Frees the slot `h` names and moves its generation on, so `h` names nothing.
 * A slot at the last generation is retired: it stays empty and off the free
 * list, so its handles are never handed out again. */
static void slot_give(nishsqlite_table *t, int32_t h) {
  int32_t i = h & NISH_SQLITE_INDEX;
  nishsqlite_slot *s = &t->at[i];
  s->p = NULL;
  s->next = 0;
  if (s->gen == NISH_SQLITE_GEN_MAX) return;
  s->gen++;
  if (t->tail != 0) t->at[t->tail].next = i;
  else t->head = i;
  t->tail = i;
}

/* ---- Connections -------------------------------------------------------- */

static void cursors_invalidate(nishsqlite_conn *c);

/* The connection's rollback hook. SQLite calls it at the end of every
 * rollback of the connection's transaction, the ones it makes on its own
 * among them: a statement that fails with SQLITE_NOMEM, SQLITE_IOERR or
 * SQLITE_FULL rolls the whole transaction back, a plain SELECT included. Every
 * other way a read can end (`nishsqlite_exec`, a statement that is not plain
 * stepping, `nishsqlite_end_read`, `nishsqlite_close`) invalidates the cursors
 * before it runs, so a cursor call checks nothing but its handle. */
static void nishsqlite_rolled_back(void *user) { cursors_invalidate(user); }

static void shape_empty(nishsqlite_shape *s);

/* Empties the connection's checked shapes and frees their spare cursor
 * blocks. Before the close: a KeyInfo is freed through its connection. */
static void shapes_clear(nishsqlite_conn *c) {
  sqlite3_mutex *mx = sqlite3_db_mutex(c->db);
  sqlite3_mutex_enter(mx); /* a KeyInfo is freed through its db */
  for (int32_t i = 0; i < NISH_SQLITE_SHAPES; i++) shape_empty(&c->shapes[i]);
  c->shape_next = 0;
  sqlite3_mutex_leave(mx);
}

/* The connection's authorizer, which the adapter owns: `nish/sqlite` exposes
 * none. It never refuses anything; it only watches. While `nishsqlite_prepare`
 * classifies a statement it records whether the statement authorized
 * SQLITE_SELECT and whether it authorized anything off the allowlist. Outside
 * that, and outside the adapter's own statements, an action off the allowlist
 * is a statement about to run that the classification did not see (one
 * `sqlite3_exec` prepares, a re-prepare inside `sqlite3_step`, the statement a
 * pragma table-valued function prepares), so the connection's cursors are
 * invalidated on the spot (docs/sqlite-cursor.md). */
static int nishsqlite_authorize(void *user, int action, const char *a, const char *b,
                                const char *db_name, const char *trigger) {
  (void)a, (void)b, (void)db_name, (void)trigger;
  nishsqlite_conn *c = user;
  int listed = action == SQLITE_SELECT || action == SQLITE_READ || action == SQLITE_FUNCTION ||
               action == SQLITE_RECURSIVE;
  if (c->internal) return SQLITE_OK;
  if (c->classifying) {
    if (action == SQLITE_SELECT) c->seen_select = 1;
    if (!listed) c->seen_other = 1;
  } else if (!listed) {
    cursors_invalidate(c);
  }
  return SQLITE_OK;
}

#define NISH_SQLITE_OPEN_FLAGS                                                 \
  (SQLITE_OPEN_READONLY | SQLITE_OPEN_READWRITE | SQLITE_OPEN_CREATE |         \
   SQLITE_OPEN_URI | SQLITE_OPEN_MEMORY | SQLITE_OPEN_NOFOLLOW)

/* The VFSes `nishsqlite_open` takes by name: those SQLite's os_unix.c
 * registers on every Unix build. Darwin's locking-style ones, `memdb` and any
 * VFS a program registers itself are not on it. A Windows build has only
 * os_win.c's VFS, so there `unix` names SQLite's default and the other three
 * are SQLITE_MISUSE (docs/security/sqlite.md, SQL-W1). */
#if defined(_WIN32)
static const char *const nishsqlite_vfs_names[] = {"unix"};
#define NISH_SQLITE_VFS_TAKES "openDatabase on Windows takes unix (SQLite's default VFS) only, not %.64s"
#else
static const char *const nishsqlite_vfs_names[] = {"unix", "unix-excl", "unix-dotfile", "unix-none"};
#define NISH_SQLITE_VFS_TAKES "openDatabase takes unix, unix-excl, unix-dotfile or unix-none, not %.64s"
#endif

/* A handle, or the negated extended code with its message kept for
 * `nishsqlite_open_errmsg`. The flags are SQLite's, less those this build
 * has no use for, and must hold READONLY, READWRITE or READWRITE|CREATE:
 * anything else is SQLITE_MISUSE, where SQLite leaves it undefined. `vfs` is
 * NULL or "" for SQLite's default VFS (`nish-wal` over it on Linux), or one of `nishsqlite_vfs_names`; any
 * other name is SQLITE_MISUSE before SQLite looks it up, so the option never
 * reaches a VFS that is not SQLite's. A `vfs=` in a URI path still wins over
 * it, as SQLite has it. */
#if defined(__linux__)
/* Transparent WAL-write coalescing VFS wrapping SQLite's stock "unix" VFS:
 * overrides pMethods in place on opened WAL/DB files (preserving unixFile*
 * and exact iVersion). Sequential 24-byte WAL frame header + 4 KiB page writes
 * are coalesced into a per-thread 124 KiB buffer (within unixWrite's 0x1FFFF
 * ceiling) and flushed before xShmBarrier, xShmLock unlock, xSync, xRead,
 * xTruncate, xFileSize, or xClose, and after a commit frame's page
 * (`nw_commit`), so durability and visibility match "unix". */
#define NISH_WALBUF_CAP 126976
static sqlite3_vfs *nw_base_vfs = NULL;
static sqlite3_vfs nw_vfs;
static int nw_vfs_ready = 0;

static const sqlite3_io_methods *nw_wal_base_m = NULL;
static sqlite3_io_methods nw_wal_m;
static const sqlite3_io_methods *nw_db_base_m = NULL;
static sqlite3_io_methods nw_db_m;

static NISH_TLS sqlite3_file *nw_wal_cur = NULL;
static NISH_TLS uint8_t *nw_buf = NULL;
static NISH_TLS sqlite3_int64 nw_off = 0;
static NISH_TLS int nw_len = 0;
static NISH_TLS int nw_err = SQLITE_OK;
/* Set by a commit frame's 24-byte header (a non-zero nTruncate at bytes 4..7):
 * the write that follows it, the frame's page, is flushed before xWrite
 * returns. Under SQLITE_DEFAULT_WAL_SYNCHRONOUS=1 a commit does not xSync the
 * WAL, and the next flush would be xShmBarrier's, inside walIndexWriteHdr,
 * which cannot fail the commit: a write error there would publish mxFrame
 * over frames the file does not hold. Flushed here, the error fails
 * walWriteOneFrame and the commit, as it does on "unix". */
static NISH_TLS int nw_commit = 0;

static int nw_flush(void) {
  if (nw_len <= 0 || !nw_wal_cur || !nw_wal_base_m) {
    nw_len = 0;
    int e = nw_err;
    nw_err = SQLITE_OK;
    return e;
  }
  int rc = nw_wal_base_m->xWrite(nw_wal_cur, nw_buf, nw_len, nw_off);
  nw_len = 0;
  if (rc == SQLITE_OK && nw_err != SQLITE_OK) rc = nw_err;
  nw_err = SQLITE_OK;
  return rc;
}

static int nw_wal_write(sqlite3_file *f, const void *zBuf, int iAmt, sqlite3_int64 iOfst) {
  if (nw_err != SQLITE_OK) {
    int e = nw_err;
    nw_err = SQLITE_OK;
    nw_len = 0;
    return e;
  }
  const uint8_t *hdr = zBuf;
  int commit = nw_commit;
  nw_commit = iAmt == 24 && (hdr[4] | hdr[5] | hdr[6] | hdr[7]) != 0;
  if (!nw_buf) {
    nw_buf = malloc(NISH_WALBUF_CAP);
    if (!nw_buf) return nw_wal_base_m->xWrite(f, zBuf, iAmt, iOfst);
  }
  if (f == nw_wal_cur && nw_len > 0 && iOfst == nw_off + nw_len && nw_len + iAmt <= NISH_WALBUF_CAP) {
    memcpy(nw_buf + nw_len, zBuf, (size_t)iAmt);
    nw_len += iAmt;
    return commit ? nw_flush() : SQLITE_OK;
  }
  int rc = nw_flush();
  if (rc != SQLITE_OK) return rc;
  if (iAmt <= NISH_WALBUF_CAP) {
    nw_wal_cur = f;
    memcpy(nw_buf, zBuf, (size_t)iAmt);
    nw_off = iOfst;
    nw_len = iAmt;
    return commit ? nw_flush() : SQLITE_OK;
  }
  return nw_wal_base_m->xWrite(f, zBuf, iAmt, iOfst);
}

static int nw_wal_read(sqlite3_file *f, void *zBuf, int iAmt, sqlite3_int64 iOfst) {
  if (f == nw_wal_cur && nw_len > 0) {
    int rc = nw_flush();
    if (rc != SQLITE_OK) return rc;
  }
  return nw_wal_base_m->xRead(f, zBuf, iAmt, iOfst);
}

static int nw_wal_sync(sqlite3_file *f, int flags) {
  if (f == nw_wal_cur && (nw_len > 0 || nw_err != SQLITE_OK)) {
    int rc = nw_flush();
    if (rc != SQLITE_OK) return rc;
  }
  return nw_wal_base_m->xSync(f, flags);
}

static int nw_wal_truncate(sqlite3_file *f, sqlite3_int64 sz) {
  if (f == nw_wal_cur && (nw_len > 0 || nw_err != SQLITE_OK)) {
    int rc = nw_flush();
    if (rc != SQLITE_OK) return rc;
  }
  return nw_wal_base_m->xTruncate(f, sz);
}

static int nw_wal_filesize(sqlite3_file *f, sqlite3_int64 *pSz) {
  if (f == nw_wal_cur && (nw_len > 0 || nw_err != SQLITE_OK)) {
    int rc = nw_flush();
    if (rc != SQLITE_OK) return rc;
  }
  return nw_wal_base_m->xFileSize(f, pSz);
}

static int nw_wal_close(sqlite3_file *f) {
  int rc = SQLITE_OK;
  if (f == nw_wal_cur) {
    rc = nw_flush();
    nw_wal_cur = NULL;
  }
  int rc2 = nw_wal_base_m->xClose(f);
  return rc != SQLITE_OK ? rc : rc2;
}

static void nw_db_shm_barrier(sqlite3_file *f) {
  int rc = nw_flush();
  if (rc != SQLITE_OK && nw_err == SQLITE_OK) nw_err = rc;
  nw_db_base_m->xShmBarrier(f);
}

static int nw_db_shm_lock(sqlite3_file *f, int offset, int n, int flags) {
  if ((flags & SQLITE_SHM_UNLOCK) != 0) {
    int rc = nw_flush();
    if (rc != SQLITE_OK && nw_err == SQLITE_OK) nw_err = rc;
  }
  return nw_db_base_m->xShmLock(f, offset, n, flags);
}

static int nw_db_sync(sqlite3_file *f, int flags) {
  int rc = nw_flush();
  if (rc != SQLITE_OK) return rc;
  return nw_db_base_m->xSync(f, flags);
}

static int nw_db_close(sqlite3_file *f) {
  int rc = nw_flush();
  int rc2 = nw_db_base_m->xClose(f);
  return rc != SQLITE_OK ? rc : rc2;
}

static int nw_xOpen(sqlite3_vfs *pVfs, sqlite3_filename zName, sqlite3_file *pFile, int flags, int *pOutFlags) {
  (void)pVfs;
  int rc = nw_base_vfs->xOpen(nw_base_vfs, zName, pFile, flags, pOutFlags);
  if (rc != SQLITE_OK || !pFile->pMethods) return rc;
  if ((flags & SQLITE_OPEN_WAL) != 0) {
    sqlite3_mutex *mx = sqlite3_mutex_alloc(SQLITE_MUTEX_STATIC_VFS1);
    sqlite3_mutex_enter(mx);
    if (!nw_wal_base_m) {
      nw_wal_base_m = pFile->pMethods;
      nw_wal_m = *nw_wal_base_m;
      nw_wal_m.xWrite = nw_wal_write;
      nw_wal_m.xRead = nw_wal_read;
      nw_wal_m.xSync = nw_wal_sync;
      nw_wal_m.xTruncate = nw_wal_truncate;
      nw_wal_m.xFileSize = nw_wal_filesize;
      nw_wal_m.xClose = nw_wal_close;
    }
    sqlite3_mutex_leave(mx);
    if (pFile->pMethods == nw_wal_base_m) pFile->pMethods = &nw_wal_m;
  } else if ((flags & SQLITE_OPEN_MAIN_DB) != 0 && pFile->pMethods->iVersion >= 2 && pFile->pMethods->xShmBarrier) {
    sqlite3_mutex *mx = sqlite3_mutex_alloc(SQLITE_MUTEX_STATIC_VFS1);
    sqlite3_mutex_enter(mx);
    if (!nw_db_base_m) {
      nw_db_base_m = pFile->pMethods;
      nw_db_m = *nw_db_base_m;
      nw_db_m.xShmBarrier = nw_db_shm_barrier;
      nw_db_m.xShmLock = nw_db_shm_lock;
      nw_db_m.xSync = nw_db_sync;
      nw_db_m.xClose = nw_db_close;
    }
    sqlite3_mutex_leave(mx);
    if (pFile->pMethods == nw_db_base_m) pFile->pMethods = &nw_db_m;
  }
  return SQLITE_OK;
}

static const char *nish_wal_vfs_ensure(void) {
  sqlite3_mutex *mx = sqlite3_mutex_alloc(SQLITE_MUTEX_STATIC_VFS1);
  sqlite3_mutex_enter(mx);
  if (!nw_vfs_ready) {
    nw_base_vfs = sqlite3_vfs_find("unix");
    if (nw_base_vfs) {
      nw_vfs = *nw_base_vfs;
      nw_vfs.pNext = NULL;
      nw_vfs.zName = "nish-wal";
      nw_vfs.xOpen = nw_xOpen;
      if (sqlite3_vfs_register(&nw_vfs, 0) == SQLITE_OK) nw_vfs_ready = 1;
    }
  }
  int ready = nw_vfs_ready;
  sqlite3_mutex_leave(mx);
  return ready ? "nish-wal" : NULL;
}
#endif

int32_t nishsqlite_open(const char *path, int32_t flags, const char *vfs) {
  int32_t mode = flags & 7;
  if (nishsqlite_lending || (flags & ~NISH_SQLITE_OPEN_FLAGS) != 0 || (mode != 1 && mode != 2 && mode != 6)) {
    strcpy(nishsqlite_open_message, sqlite3_errstr(SQLITE_MISUSE));
    return -SQLITE_MISUSE;
  }
  if (vfs != NULL && vfs[0] == 0) vfs = NULL;
  if (vfs != NULL) {
    size_t i = 0, n = sizeof nishsqlite_vfs_names / sizeof nishsqlite_vfs_names[0];
    while (i < n && strcmp(vfs, nishsqlite_vfs_names[i]) != 0) i++;
    if (i == n) {
      sqlite3_snprintf(sizeof nishsqlite_open_message, nishsqlite_open_message, NISH_SQLITE_VFS_TAKES, vfs);
      return -SQLITE_MISUSE;
    }
  }
  sqlite3 *db = NULL;
#if defined(__linux__)
  const char *use_vfs = vfs ? vfs : nish_wal_vfs_ensure();
#elif defined(_WIN32)
  const char *use_vfs = NULL;
#else
  const char *use_vfs = vfs;
#endif
  int rc = sqlite3_open_v2(path, &db, flags | SQLITE_OPEN_EXRESCODE, use_vfs);
  if (rc == SQLITE_OK) {
    nishsqlite_conn *c = calloc(1, sizeof *c);
    int32_t h = c ? slot_take(&nishsqlite_dbs, c, 0) : 0;
    if (h != 0) {
      c->db = db;
      c->self = h;
      sqlite3_set_authorizer(db, nishsqlite_authorize, c);
      sqlite3_rollback_hook(db, nishsqlite_rolled_back, c);
      return h;
    }
    free(c);
    rc = SQLITE_NOMEM;
  }
  const char *message = db && rc != SQLITE_NOMEM ? sqlite3_errmsg(db) : sqlite3_errstr(rc);
  strncpy(nishsqlite_open_message, message, sizeof nishsqlite_open_message - 1);
  sqlite3_close_v2(db);
  return -rc;
}

/* The message of the last `nishsqlite_open` that failed on this thread. */
const char *nishsqlite_open_errmsg(void) { return nishsqlite_open_message; }

/* Closes every cursor of the connection, then finalizes every statement of
 * it, frees their handles, then closes it. close_v2 rather than close, so a
 * connection something else still holds (none can, today) is closed when that
 * ends instead of staying open. The handle is freed only once the close
 * succeeds, so a close that fails leaves the connection usable and its message
 * readable. */
int32_t nishsqlite_close(int32_t h) {
  nishsqlite_conn *c = conn_of(h);
  if (c == NULL) return SQLITE_MISUSE;
  sqlite3 *db = c->db;
  cursors_invalidate(c);
  shapes_clear(c);
  sqlite3_finalize(c->begin_st);
  sqlite3_finalize(c->schema_st);
  sqlite3_finalize(c->commit_st);
  nishsqlite_table *t = &nishsqlite_stmts;
  for (int32_t i = 1; i < t->len; i++) {
    if (t->at[i].p != NULL && t->at[i].owner == h) {
      sqlite3_finalize((sqlite3_stmt *)t->at[i].p);
      slot_give(t, (t->at[i].gen << 16) | i);
    }
  }
  int rc = sqlite3_close_v2(db);
  if (rc == SQLITE_OK) {
    slot_give(&nishsqlite_dbs, h);
    free(c);
  }
  return rc;
}

/* Invalidates the connection's cursors first: exec answers no rows, so a plain
 * read through it has no use, and it runs `BEGIN`, `COMMIT` and `ROLLBACK`. */
int32_t nishsqlite_exec(int32_t h, const char *sql) {
  nishsqlite_conn *c = conn_of(h);
  if (c == NULL) return SQLITE_MISUSE;
  cursors_invalidate(c);
  return sqlite3_exec(c->db, sql, NULL, NULL, NULL);
}

/* The connection's message for its last failure, or SQLITE_MISUSE's own for
 * a handle that names no connection. */
const char *nishsqlite_errmsg(int32_t h) {
  sqlite3 *db = db_of(h);
  return db ? sqlite3_errmsg(db) : sqlite3_errstr(SQLITE_MISUSE);
}

int64_t nishsqlite_last_insert_rowid(int32_t h) {
  sqlite3 *db = db_of(h);
  return db ? sqlite3_last_insert_rowid(db) : 0;
}

int64_t nishsqlite_changes(int32_t h) {
  sqlite3 *db = db_of(h);
  return db ? sqlite3_changes64(db) : 0;
}

/* ---- Statements --------------------------------------------------------- */

/* A statement handle for the first statement of `sql`, or the negated code.
 * Text with no statement in it, only space or comments, is SQLITE_MISUSE:
 * SQLite answers OK and no statement, which leaves nothing to hand back. The
 * authorizer classifies the statement while it is prepared: it is plain when
 * it authorized SQLITE_SELECT and nothing off the allowlist. */
int32_t nishsqlite_prepare(int32_t h, const char *sql) {
  nishsqlite_conn *c = conn_of(h);
  if (c == NULL) return -SQLITE_MISUSE;
  sqlite3_stmt *st = NULL;
  c->classifying = 1;
  c->seen_select = 0;
  c->seen_other = 0;
  int rc = sqlite3_prepare_v3(c->db, sql, -1, SQLITE_PREPARE_PERSISTENT, &st, NULL);
  c->classifying = 0;
  if (rc != SQLITE_OK) return -rc;
  if (st == NULL) return -SQLITE_MISUSE;
  int32_t s = slot_take(&nishsqlite_stmts, st, h);
  if (s != 0) {
    if (c->seen_select && !c->seen_other) nishsqlite_stmts.at[s & NISH_SQLITE_INDEX].flags = NISH_SQLITE_PLAIN;
    return s;
  }
  sqlite3_finalize(st);
  return -SQLITE_NOMEM;
}

/* The message of the statement's connection, as `nishsqlite_errmsg`. */
const char *nishsqlite_stmt_errmsg(int32_t h) {
  sqlite3_stmt *st = stmt_of(h);
  return st ? sqlite3_errmsg(sqlite3_db_handle(st)) : sqlite3_errstr(SQLITE_MISUSE);
}

int32_t nishsqlite_finalize(int32_t h) {
  sqlite3_stmt *st = stmt_of(h);
  if (st == NULL) return SQLITE_MISUSE;
  sqlite3_finalize(st);
  slot_give(&nishsqlite_stmts, h);
  return SQLITE_OK;
}

/* Invalidates the connection's cursors before a statement that is not plain
 * steps. */
int32_t nishsqlite_step(int32_t h) {
  nishsqlite_slot *s = slot_of(&nishsqlite_stmts, h);
  if (s == NULL) return SQLITE_MISUSE;
  if (!(s->flags & NISH_SQLITE_PLAIN)) {
    nishsqlite_conn *c = conn_of(s->owner);
    if (c->ncursors != 0) cursors_invalidate(c);
  }
  return sqlite3_step((sqlite3_stmt *)s->p);
}

/* SQLite's reset answers the last step's failure again; the program has seen
 * that from `step`, so this answers only whether the handle is good. */
int32_t nishsqlite_reset(int32_t h) {
  sqlite3_stmt *st = stmt_of(h);
  if (st == NULL) return SQLITE_MISUSE;
  sqlite3_reset(st);
  return SQLITE_OK;
}

int32_t nishsqlite_clear_bindings(int32_t h) {
  sqlite3_stmt *st = stmt_of(h);
  return st ? sqlite3_clear_bindings(st) : SQLITE_MISUSE;
}

int32_t nishsqlite_bind_i64(int32_t h, int32_t i, int64_t v) {
  sqlite3_stmt *st = stmt_of(h);
  return st ? sqlite3_bind_int64(st, i, v) : SQLITE_MISUSE;
}

int32_t nishsqlite_bind_f64(int32_t h, int32_t i, double v) {
  sqlite3_stmt *st = stmt_of(h);
  return st ? sqlite3_bind_double(st, i, v) : SQLITE_MISUSE;
}

int32_t nishsqlite_bind_null(int32_t h, int32_t i) {
  sqlite3_stmt *st = stmt_of(h);
  return st ? sqlite3_bind_null(st, i) : SQLITE_MISUSE;
}

int32_t nishsqlite_bind_text(int32_t h, int32_t i, const char *text) {
  sqlite3_stmt *st = stmt_of(h);
  return st ? sqlite3_bind_text(st, i, text, -1, SQLITE_TRANSIENT) : SQLITE_MISUSE;
}

/* Binds `buf[off, off + len)`, `n` the buffer's length: as text when `blob` is
 * 0, as a blob otherwise. A window outside the buffer is SQLITE_MISUSE. A
 * window of no bytes binds the empty value, never NULL, which is what SQLite
 * would bind for the pointer of an empty array. */
int32_t nishsqlite_bind_bytes(int32_t h, int32_t i, const uint8_t *buf, uint64_t n, int32_t off,
                               int32_t len, int32_t blob) {
  sqlite3_stmt *st = stmt_of(h);
  if (st == NULL || off < 0 || len < 0 || (uint64_t)off + (uint64_t)len > n) return SQLITE_MISUSE;
  const void *p = len == 0 ? (const void *)"" : (const void *)(buf + off);
  return blob ? sqlite3_bind_blob(st, i, p, len, SQLITE_TRANSIENT)
              : sqlite3_bind_text(st, i, (const char *)p, len, SQLITE_TRANSIENT);
}

/* ---- Columns ------------------------------------------------------------ */

/* These answer what SQLite does for a column that is not there, 0 and
 * SQLITE_NULL, for a handle that names no statement too: a read cannot fail,
 * and the step before it already answered whether the statement is good. A
 * column that is not there, or any column when no row is current (before the
 * first step, or after the last), is answered here, before SQLite, which would
 * otherwise record SQLITE_RANGE as the connection's last error. */

/* The statement `h` names, when its current row has a column `c`; NULL
 * otherwise. sqlite3_data_count is 0 when no row is current. */
static inline sqlite3_stmt *column_of(int32_t h, int32_t c) {
  sqlite3_stmt *st = stmt_of(h);
  return st && c >= 0 && c < sqlite3_data_count(st) ? st : NULL;
}

int32_t nishsqlite_column_count(int32_t h) {
  sqlite3_stmt *st = stmt_of(h);
  return st ? sqlite3_column_count(st) : 0;
}

int32_t nishsqlite_column_type(int32_t h, int32_t c) {
  sqlite3_stmt *st = column_of(h, c);
  return st ? sqlite3_column_type(st, c) : SQLITE_NULL;
}

/* `nishsqlite_column_i64` and `nishsqlite_column_into` read the current
 * row's column `c` as SQLite holds it, the way sqlite3_column_* reads it
 * (columnMem, `pResultRow[c]`) but with no lock taken and nothing written. A
 * connection and its statements belong to one thread (the tables above), so
 * no other thread can step the statement while it is read. Only a read that
 * needs SQLite to convert the value goes on to sqlite3_column_*, which also
 * answers the conversion's failure. */

int64_t nishsqlite_column_i64(int32_t h, int32_t c) {
  sqlite3_stmt *st = column_of(h, c);
  /* sqlite3_column_int64's own conversion, which allocates nothing (an
   * integer is parsed from the bytes in place), so its malloc-failure
   * follow-up has nothing to report. */
  return st ? sqlite3VdbeIntValue(&((Vdbe *)st)->pResultRow[c]) : 0;
}

double nishsqlite_column_f64(int32_t h, int32_t c) {
  sqlite3_stmt *st = column_of(h, c);
  return st ? sqlite3_column_double(st, c) : 0.0;
}

/* The column's length in bytes as `nishsqlite_column_into` would copy it:
 * a blob's bytes, or anything else as text. */
int32_t nishsqlite_column_bytes(int32_t h, int32_t c) {
  sqlite3_stmt *st = column_of(h, c);
  if (st == NULL) return 0;
  if (sqlite3_column_type(st, c) != SQLITE_BLOB) sqlite3_column_text(st, c);
  return sqlite3_column_bytes(st, c);
}

/* The column as text, for a `string` result; NULL for SQL NULL. */
const char *nishsqlite_column_text(int32_t h, int32_t c) {
  sqlite3_stmt *st = column_of(h, c);
  return st ? (const char *)sqlite3_column_text(st, c) : NULL;
}

/* Copies column `c`, a blob's bytes or anything else as text, into `buf` at
 * `at`, `n` the buffer's length, and answers the column's length. It copies
 * only when all of it fits, so a length past `n - at` says how much room the
 * read needs and nothing was written. SQLITE_MISUSE for a bad handle or an
 * `at` outside `0..n`, SQLITE_RANGE for a column that is not there, and
 * SQLITE_NOMEM when SQLite cannot convert a value to text, all negated. Only
 * a NULL or a blob has no pointer and is still read: an empty blob has none.
 * A column of the statement read when no row is current answers 0 and writes
 * nothing, as a NULL does, without asking SQLite. */
int32_t nishsqlite_column_into(int32_t h, int32_t c, uint8_t *buf, uint64_t n, int32_t at) {
  sqlite3_stmt *st = stmt_of(h);
  if (st == NULL || at < 0 || (uint64_t)at > n) return -SQLITE_MISUSE;
  /* sqlite3_column_count's and sqlite3_data_count's answers, read as they
   * read them: a column outside the statement's is RANGE, and with no row
   * current any other column answers 0. */
  Vdbe *v = (Vdbe *)st;
  if (c < 0 || c >= v->nResColumn) return -SQLITE_RANGE;
  if (v->pResultRow == NULL) return 0;
  /* A value SQLite already holds as UTF-8 text and nothing else is copied
   * from where it lies, as sqlite3_column_text would answer it but with no
   * lock, no terminator added and no second and third call for its type and
   * length (a string's `z` points at its `n` bytes:
   * sqlite3VdbeCheckMemInvariants). Every other value, a NULL included, takes
   * SQLite's calls. */
  Mem *m = &v->pResultRow[c];
  int kind = m->flags & (MEM_Null | MEM_Str | MEM_Int | MEM_Real | MEM_Blob | MEM_IntReal);
  const void *p = m->z;
  int32_t len = m->n;
  if (kind != MEM_Str || m->enc != SQLITE_UTF8) {
    int type = sqlite3_column_type(st, c);
    p = type == SQLITE_BLOB ? sqlite3_column_blob(st, c) : (const void *)sqlite3_column_text(st, c);
    if (p == NULL && type != SQLITE_NULL && type != SQLITE_BLOB) return -SQLITE_NOMEM;
    len = sqlite3_column_bytes(st, c);
  }
  if (p != NULL && (uint64_t)len <= n - (uint64_t)at) memcpy(buf + at, p, (size_t)len);
  return len;
}

/* ---- Cursors ------------------------------------------------------------ */

/* A cursor reads one table or index of `main` through SQLite's own B-tree
 * cursor (`sqlite3BtreeCursor`) and record decoder (`sqlite3VdbeRecordUnpack`),
 * inside a read transaction `nishsqlite_begin_read` opened. Nothing here reads
 * the file format or writes a field of SQLite's structures that its functions
 * do not take: the cursor, the KeyInfo, the decoded row and the seek key are
 * all made by SQLite's functions. The fields set by hand are the ones of the
 * UnpackedRecord a seek passes in, which is how SQLite's own VDBE builds one,
 * and a KeyInfo's `aSortFlags` entry for a DESC key column, which is how
 * SQLite's own `sqlite3KeyInfoOfIndex` fills it (docs/sqlite-cursor.md, "What
 * the adapter calls").
 *
 * A cursor belongs to its connection (the slot's owner) and lives until the
 * program closes it, `nishsqlite_end_read`, or anything that could change what
 * it reads: a statement that is not plain stepping, `nishsqlite_exec`, the
 * authorizer seeing an action off its allowlist, or SQLite rolling the
 * transaction back on its own (`nishsqlite_rolled_back`). Invalidating frees
 * the cursor and its slot, so its handle answers SQLITE_MISUSE from then on.
 * The moves and reads allocate nothing once the first row has been read: the
 * decoded row and the copy buffer are the cursor's and are reused. */

#define NISH_SQLITE_SEEK_GE 1
#define NISH_SQLITE_SEEK_GT 2
#define NISH_SQLITE_SEEK_LE 3
#define NISH_SQLITE_SEEK_LT 4

/* Bytes past a copied record that are kept zeroed: on a corrupt record the
 * decoder can read a varint and an 8-byte value past its end. 18 is the
 * padding `sqlite3BtreeIndexMoveto` gives the copy it decodes (`nOverrun`). */
#define NISH_SQLITE_SLACK 18

typedef struct nishsqlite_cursor {
  nishsqlite_conn *conn;
  sqlite3_mutex *mutex; /* the connection's `db->mutex`, held around every call */
  Btree *btree;        /* `main`'s (`main_btree`) */
  BtCursor *bt;        /* in the same block, after this struct */
  KeyInfo *ki;         /* the record's fields, for the decoder and a seek */
  const u8 *rec;       /* the current row's record, on its page or in `buf` */
  u32 *ftype;          /* its fields' serial types, read from its header on the first read */
  u32 *foff;           /* and where each field's bytes start in `rec` */
  Mem *key;            /* the seek key's `nkeyfields` values, in the block */
  UnpackedRecord seek; /* the key a seek or count hands SQLite: `key`, under `ki` */
  int32_t nkeyparts;   /* how many of them are set */
  int32_t nkeyfields;  /* an index's key columns; a table's columns */
  u8 *buf;             /* a record that is not all on its page, copied */
  u32 cap;
  int64_t *counts;     /* the last `count_range`'s answer, per key */
  uint64_t ncounts;    /* how many of them it answered */
  uint64_t counts_cap;
  int32_t ncol;      /* columns the program reads: a table's, or an index's key and rowid */
  int32_t alias;     /* a table's INTEGER PRIMARY KEY column, -1 when none */
  int32_t is_index;
  int32_t int_first; /* an index whose first key column stores integers as integers */
  int32_t has_row;   /* the last move answered a row */
  int32_t unpacked;  /* `row` holds the current row */
  int32_t nfields;   /* the fields the current row's record holds */
  int32_t step_rc;   /* the last `step_rowid`'s status, for `step_status` */
  int32_t shape;     /* the entry of the connection's `shapes` it was built from, -1 for none */
  u32 shape_gen;     /* that entry's `gen` when it was */
} nishsqlite_cursor;

/* The most bytes of copy buffer, and of count buffer, a spare block keeps: a
 * larger one, grown for one long record or one wide count, is freed when the
 * block is kept, so 8 spares hold at most 1 MiB of buffers between them. */
#define NISH_SQLITE_SPARE_KEEP 65536

/* Frees a cursor block whose B-tree cursor is closed and whose key holds no
 * memory: its KeyInfo reference, its buffers and the block. */
static void cursor_block_free(nishsqlite_cursor *cur) {
  sqlite3KeyInfoUnref(cur->ki);
  sqlite3_free(cur->buf);
  sqlite3_free(cur->counts);
  sqlite3_free(cur);
}

/* Closes a cursor. Its block becomes its shape entry's spare when the entry
 * still holds the shape it was built from (`gen`) and has none, so the next
 * open of that shape takes it, with its KeyInfo reference and buffers, in
 * place of an allocation; otherwise it is freed. An index cursor's key
 * values are released either way, and set NULL, so a spare holds no key
 * memory; a table cursor's are never set (`key_next`). The cursor's handle
 * is the caller's to give back: a spare is named by no handle, and its next
 * open takes a new one. */
static void cursor_free(nishsqlite_cursor *cur) {
  sqlite3BtreeCloseCursor(cur->bt);
  for (int32_t i = 0; cur->is_index && i < cur->nkeyfields; i++) {
    Mem *m = &cur->key[i];
    if (VdbeMemDynamic(m) || m->szMalloc) sqlite3VdbeMemRelease(m);
    m->flags = MEM_Null;
  }
  nishsqlite_shape *s = cur->shape >= 0 ? &cur->conn->shapes[cur->shape] : NULL;
  if (s == NULL || s->gen != cur->shape_gen || s->spare != NULL) {
    cursor_block_free(cur);
    return;
  }
  if (cur->cap > NISH_SQLITE_SPARE_KEEP) {
    sqlite3_free(cur->buf);
    cur->buf = NULL;
    cur->cap = 0;
  }
  if (cur->counts_cap > NISH_SQLITE_SPARE_KEEP / sizeof(int64_t)) {
    sqlite3_free(cur->counts);
    cur->counts = NULL;
    cur->counts_cap = 0;
  }
  s->spare = cur;
}

/* Empties a shape entry: its strings, its KeyInfo reference and its spare
 * block, and moves its `gen` on so no cursor of the old shape is kept as the
 * next one's spare. The caller holds the connection's mutex. */
static void shape_empty(nishsqlite_shape *s) {
  sqlite3_free(s->name);
  sqlite3_free(s->columns);
  sqlite3KeyInfoUnref(s->ki);
  if (s->spare) cursor_block_free(s->spare);
  u32 gen = s->gen + 1;
  memset(s, 0, sizeof *s);
  s->gen = gen;
}

/* The handle `cursor_of` last found and its cursor, so a run of calls on one
 * cursor makes one compare and one load before its work. A handle's
 * generation is never reused (`slot_give`), so the pair stays true until its
 * slot is given back, and every place that gives a cursor slot back clears
 * it first (`cursor_forget`), as does a lend, which hides the slots and
 * whose give-back puts the lent cursor's pair back. It
 * holds only the adapter's own handle and object, never a row or a
 * position: a read's end frees its cursors and so clears it. It is the
 * thread's own, like the tables, so a handle from another thread still
 * names nothing here. While it holds no cursor the
 * handle is 0, which no live cursor has and whose cursor is NULL, so the
 * compare alone refuses 0. A miss sets it only to a handle its slot check
 * finds live (`cursor_slot`): a handle that names nothing leaves it as it
 * was. */
static NISH_TLS int32_t nishsqlite_last_h;
static NISH_TLS nishsqlite_cursor *nishsqlite_last_cur;

static inline void cursor_forget(void) {
  nishsqlite_last_h = 0;
  nishsqlite_last_cur = NULL;
}

static void cursors_invalidate(nishsqlite_conn *c) {
  if (c->ncursors == 0) return;
  cursor_forget();
  sqlite3_mutex *mx = sqlite3_db_mutex(c->db);
  sqlite3_mutex_enter(mx);
  nishsqlite_table *t = &nishsqlite_cursors;
  for (int32_t i = 1; i < t->len; i++) {
    nishsqlite_slot *s = &t->at[i];
    if (s->p == NULL || s->owner != c->self) continue;
    cursor_free(s->p);
    slot_give(t, (s->gen << 16) | i);
  }
  c->ncursors = 0;
  sqlite3_mutex_leave(mx);
}

/* The cursor `h` names, or NULL, by its slot, for a handle that missed the
 * cached pair: a live one becomes the pair. A cursor whose read has ended, by
 * whatever route, is already gone from its slot, because every route
 * invalidates the connection's cursors as it ends the read
 * (`nishsqlite_rolled_back`), so a live slot is a cursor inside its read.
 * It is `slot_of`'s check without its `h <= 0` test, which the generation
 * compare makes: a negative handle's `h >> 16` is negative and no slot's
 * generation is, and handle 0 indexes slot 0, never handed out, whose
 * generation is 0 and whose object is NULL. Inline in every entry, it makes
 * the miss about 18 instructions with no call, where an outlined miss
 * called a refresh and then ran the entry again. */
static inline __attribute__((always_inline)) nishsqlite_cursor *cursor_slot(int32_t h) {
  int32_t i = h & NISH_SQLITE_INDEX;
  if (i >= nishsqlite_cursors.len) return NULL;
  nishsqlite_slot *s = &nishsqlite_cursors.at[i];
  nishsqlite_cursor *p = s->p;
  if (s->gen != (h >> 16) || p == NULL) return NULL;
  nishsqlite_last_h = h;
  nishsqlite_last_cur = p;
  return p;
}

/* The cursor `h` names, or NULL: the one check a cursor call makes. The
 * handle used last is answered from the cache; any other goes through its
 * slot (`cursor_slot`). */
static inline nishsqlite_cursor *cursor_of(int32_t h) {
  if (__builtin_expect(h == nishsqlite_last_h, 1)) return nishsqlite_last_cur;
  return cursor_slot(h);
}

/* Runs the adapter's own SQL, which the authorizer lets through unwatched. */
static int internal_exec(nishsqlite_conn *c, const char *sql) {
  c->internal = 1;
  int rc = sqlite3_exec(c->db, sql, NULL, NULL, NULL);
  c->internal = 0;
  return rc;
}

static int internal_prepare(nishsqlite_conn *c, const char *sql, const char *arg, sqlite3_stmt **st) {
  c->internal = 1;
  int rc = sqlite3_prepare_v2(c->db, sql, -1, st, NULL);
  if (rc == SQLITE_OK && arg) rc = sqlite3_bind_text(*st, 1, arg, -1, SQLITE_TRANSIENT);
  c->internal = 0;
  return rc;
}

static int internal_step(nishsqlite_conn *c, sqlite3_stmt *st) {
  c->internal = 1;
  int rc = sqlite3_step(st);
  c->internal = 0;
  return rc;
}

/* Runs `sql` to its end as the adapter's own SQL, through the statement kept
 * in `*st`: prepared the first time, reset after each run so it holds no
 * lock. A schema change re-prepares it inside `sqlite3_step`, under the same
 * `internal` flag. */
static int internal_run(nishsqlite_conn *c, sqlite3_stmt **st, const char *sql) {
  c->internal = 1;
  int rc = *st ? SQLITE_OK : sqlite3_prepare_v3(c->db, sql, -1, SQLITE_PREPARE_PERSISTENT, st, NULL);
  if (rc == SQLITE_OK) {
    rc = sqlite3_step(*st);
    while (rc == SQLITE_ROW) rc = sqlite3_step(*st);
    rc = rc == SQLITE_DONE ? SQLITE_OK : rc;
    sqlite3_reset(*st);
  }
  c->internal = 0;
  return rc;
}

/* `main`'s B-tree. `main` is always the connection's database 0, whatever
 * SQLITE_DBCONFIG_MAINDBNAME calls it, which is where `sqlite3_txn_state`'s
 * and `sqlite3DbNameToBtree`'s name lookups end for "main"; this reads it
 * with no lookup. */
static inline Btree *main_btree(sqlite3 *db) { return db->aDb[0].pBt; }

/* Whether `main` is in a read transaction. The caller holds the connection's
 * mutex, as `sqlite3_txn_state` would take it. */
static int main_in_read(sqlite3 *db) {
  return !sqlite3_get_autocommit(db) && sqlite3BtreeTxnState(main_btree(db)) >= SQLITE_TXN_READ;
}

/* Opens a read transaction on `main`: BEGIN, then `PRAGMA main.schema_version`,
 * which is what takes the read lock (BEGIN alone defers it). The pragma reads
 * the cookie from page 1, which taking the lock has already fetched; a SELECT
 * on the schema table would open a cursor and fetch page 1 a second time. A
 * stale schema needs no check here: `cursor_build` keys its shape cache on the
 * cookie under this transaction and rereads the schema on a change. The transaction
 * is the snapshot every cursor of the connection reads until
 * `nishsqlite_end_read`. A transaction already open is SQLITE_MISUSE. */
int32_t nishsqlite_begin_read(int32_t h) {
  nishsqlite_conn *c = conn_of(h);
  if (c == NULL || !sqlite3_get_autocommit(c->db)) return SQLITE_MISUSE;
  cursors_invalidate(c);
  int rc = internal_run(c, &c->begin_st, "BEGIN");
  if (rc != SQLITE_OK) return rc;
  rc = internal_run(c, &c->schema_st, "PRAGMA main.schema_version");
  sqlite3_mutex *mx = sqlite3_db_mutex(c->db);
  sqlite3_mutex_enter(mx);
  if (rc == SQLITE_OK && !main_in_read(c->db)) rc = SQLITE_ERROR;
  sqlite3_mutex_leave(mx);
  if (rc != SQLITE_OK && !sqlite3_get_autocommit(c->db)) internal_exec(c, "ROLLBACK");
  return rc;
}

/* Closes the connection's cursors and commits the transaction. Outside one it
 * is SQLITE_MISUSE. */
int32_t nishsqlite_end_read(int32_t h) {
  nishsqlite_conn *c = conn_of(h);
  if (c == NULL || sqlite3_get_autocommit(c->db)) return SQLITE_MISUSE;
  cursors_invalidate(c);
  return internal_run(c, &c->commit_st, "COMMIT");
}

/* Appends `name` to the expected column list, after a comma unless first.
 * The list joins names unescaped, so a name it could not spell apart is
 * SQLITE_SCHEMA: one holding a comma, or ending in " DESC" (which reads as a
 * descending key column). */
static int columns_add(sqlite3_str *want, const char *name, int first) {
  if (name == NULL) return SQLITE_SCHEMA;
  size_t len = 0;
  for (; name[len] != 0; len++)
    if (name[len] == ',') return SQLITE_SCHEMA;
  if (len >= 5 && strcmp(name + len - 5, " DESC") == 0) return SQLITE_SCHEMA;
  if (!first) sqlite3_str_appendchar(want, 1, ',');
  sqlite3_str_appendall(want, name);
  return SQLITE_OK;
}

/* Reads what `cursor_open` checks of a table: its columns as the list the
 * program must name, the INTEGER PRIMARY KEY column, and the column count.
 * SQLITE_SCHEMA for a table this adapter cannot read: a hidden or generated
 * column, or a column name the list cannot spell (`columns_add`). */
static int table_shape(nishsqlite_conn *c, const char *table, sqlite3_str *want, int32_t *ncol,
                       int32_t *alias) {
  sqlite3_stmt *st = NULL;
  int rc = internal_prepare(c, "SELECT name, hidden, pk FROM pragma_table_xinfo(?1, 'main')", table, &st);
  int32_t n = 0, npk = 0, pk = -1;
  while (rc == SQLITE_OK && (rc = internal_step(c, st)) == SQLITE_ROW) {
    if (sqlite3_column_int(st, 1) != 0) rc = SQLITE_SCHEMA;
    else {
      if (sqlite3_column_int(st, 2) != 0) npk++, pk = n;
      rc = columns_add(want, (const char *)sqlite3_column_text(st, 0), n == 0);
      n++;
    }
  }
  sqlite3_finalize(st);
  if (rc != SQLITE_DONE) return rc == SQLITE_OK ? SQLITE_SCHEMA : rc;
  if (n == 0) return SQLITE_SCHEMA;
  /* One primary-key column is a rowid alias unless the table made an index
   * for it, which only a primary key that is not INTEGER PRIMARY KEY does. */
  int32_t has_pk_index = 0;
  rc = internal_prepare(c, "SELECT 1 FROM pragma_index_list(?1, 'main') WHERE origin = 'pk'", table, &st);
  if (rc == SQLITE_OK) {
    rc = internal_step(c, st);
    has_pk_index = rc == SQLITE_ROW;
    rc = rc == SQLITE_ROW || rc == SQLITE_DONE ? SQLITE_OK : rc;
  }
  sqlite3_finalize(st);
  if (rc != SQLITE_OK) return rc;
  *ncol = n;
  *alias = npk == 1 && !has_pk_index ? pk : -1;
  return SQLITE_OK;
}

/* Reads what `cursor_open` checks of an index: its key columns, each with
 * " DESC" when descending, then "rowid", and the key's width. SQLITE_SCHEMA
 * for an index this adapter cannot read: one on an expression, with a
 * collation that is not BINARY, on a column name the list cannot spell, or
 * whose record is not the key and a rowid. */
static int index_shape(nishsqlite_conn *c, const char *index, sqlite3_str *want, int32_t *nkey,
                       KeyInfo *ki) {
  sqlite3_stmt *st = NULL;
  int rc = internal_prepare(c, "SELECT cid, name, desc, coll, key FROM pragma_index_xinfo(?1, 'main')",
                            index, &st);
  int32_t n = 0, naux = 0;
  while (rc == SQLITE_OK && (rc = internal_step(c, st)) == SQLITE_ROW) {
    rc = SQLITE_OK;
    int cid = sqlite3_column_int(st, 0);
    const char *name = (const char *)sqlite3_column_text(st, 1);
    if (sqlite3_column_int(st, 4) != 0) {
      const char *coll = (const char *)sqlite3_column_text(st, 3);
      if (naux != 0 || cid < 0 || name == NULL || coll == NULL || strcmp(coll, "BINARY") != 0) {
        rc = SQLITE_SCHEMA;
        break;
      }
      if (ki) {
        if (n >= ki->nKeyField) {
          rc = SQLITE_SCHEMA;
          break;
        }
        if (sqlite3_column_int(st, 2) != 0) ki->aSortFlags[n] = KEYINFO_ORDER_DESC;
      }
      if ((rc = columns_add(want, name, n == 0)) != SQLITE_OK) break;
      if (sqlite3_column_int(st, 2) != 0) sqlite3_str_appendall(want, " DESC");
      n++;
    } else if (cid != -1 || naux++ != 0) {
      rc = SQLITE_SCHEMA;
      break;
    }
  }
  sqlite3_finalize(st);
  if (rc != SQLITE_DONE) return rc == SQLITE_OK || rc == SQLITE_ROW ? SQLITE_SCHEMA : rc;
  if (n == 0 || naux != 1) return SQLITE_SCHEMA;
  (void)columns_add(want, "rowid", 0);
  *nkey = n;
  return SQLITE_OK;
}

/* Looks `name` up in main's schema: whether it is a table or an index, its
 * root page, and the table it belongs to (written to `table`, which the
 * caller frees with sqlite3_free). Anything but an ordinary table of rowids
 * or an index of one is SQLITE_SCHEMA. */
static int object_of(nishsqlite_conn *c, const char *name, int32_t *is_index, Pgno *root, char **table) {
  sqlite3_stmt *st = NULL;
  int rc = internal_prepare(c, "SELECT type, rootpage, tbl_name FROM main.sqlite_schema WHERE name = ?1",
                            name, &st);
  if (rc == SQLITE_OK) {
    rc = internal_step(c, st);
    if (rc == SQLITE_ROW) {
      const char *type = (const char *)sqlite3_column_text(st, 0);
      sqlite3_int64 page = sqlite3_column_int64(st, 1);
      const char *tbl = (const char *)sqlite3_column_text(st, 2);
      int idx = type && strcmp(type, "index") == 0;
      if ((idx || (type && strcmp(type, "table") == 0)) && page > 0 && page <= 0xffffffffLL && tbl) {
        *is_index = idx;
        *root = (Pgno)page;
        *table = sqlite3_mprintf("%s", tbl);
        rc = *table ? SQLITE_OK : SQLITE_NOMEM;
      } else {
        rc = SQLITE_SCHEMA;
      }
    } else if (rc == SQLITE_DONE) {
      rc = SQLITE_SCHEMA;
    }
  }
  sqlite3_finalize(st);
  if (rc != SQLITE_OK) return rc;
  /* A WITHOUT ROWID table, a virtual table or a view is not a table of rowids;
   * `wr` is 1 for WITHOUT ROWID. */
  rc = internal_prepare(c, "SELECT type, wr FROM pragma_table_list WHERE schema = 'main' AND name = ?1", *table, &st);
  if (rc == SQLITE_OK) {
    rc = internal_step(c, st);
    if (rc == SQLITE_ROW) {
      const char *type = (const char *)sqlite3_column_text(st, 0);
      rc = type && strcmp(type, "table") == 0 && sqlite3_column_int(st, 1) == 0 ? SQLITE_OK : SQLITE_SCHEMA;
    } else if (rc == SQLITE_DONE) {
      rc = SQLITE_SCHEMA;
    }
  }
  sqlite3_finalize(st);
  if (rc != SQLITE_OK) {
    sqlite3_free(*table);
    *table = NULL;
  }
  return rc;
}

/* The encoding of `main` is UTF-8: the cursor's reads answer the stored bytes
 * as they are, so text in any other encoding is refused at open. It reads the
 * file's own text-encoding header (1 UTF-8, 2 and 3 UTF-16, 0 for a file with
 * nothing written yet) rather than `PRAGMA main.encoding`, which
 * SQLITE_OMIT_UTF16 compiles out and whose ENC(db) that build pins to UTF-8
 * whatever the file holds. The caller holds a transaction on `main`. */
static int main_is_utf8(nishsqlite_conn *c) {
  u32 enc = 0;
  sqlite3BtreeGetMeta(main_btree(c->db), BTREE_TEXT_ENCODING, &enc);
  enc &= 3;
  return enc == 0 || enc == SQLITE_UTF8 ? SQLITE_OK : SQLITE_SCHEMA;
}

/* Builds a cursor on `name`, a table or index of `main`, once its columns are
 * the ones `columns` names, in order, joined by ",": a table's columns, or an
 * index's key columns (each followed by " DESC" when descending) and then
 * "rowid". Answers its handle, or SQLITE_MISUSE outside a read transaction,
 * SQLITE_SCHEMA when the object is not there, is not one a cursor reads, or
 * has other columns, and SQLITE_NOMEM, all negated. */
static int32_t cursor_build(nishsqlite_conn *c, const char *name, const char *columns) {
  sqlite3 *db = c->db;
  int32_t is_index = 0, ncol = 0, alias = -1, nkey = 0, int_first = 0;
  Pgno root = 0;
  char *table = NULL;
  KeyInfo *ki = NULL;
  nishsqlite_cursor *cur = NULL;
  int32_t shape = -1;
  Btree *mbt = main_btree(db);
  /* A read transaction's cookie, and a shape checked under it. */
  u32 cookie = 0;
  int cacheable = sqlite3BtreeTxnState(mbt) == SQLITE_TXN_READ;
  if (cacheable) sqlite3BtreeGetMeta(mbt, BTREE_SCHEMA_VERSION, &cookie);
  for (int32_t i = 0; cacheable && i < NISH_SQLITE_SHAPES; i++) {
    nishsqlite_shape *s = &c->shapes[i];
    /* The first bytes before the calls: most entries differ there. */
    if (s->name && s->cookie == cookie && s->name[0] == name[0] && s->columns[0] == columns[0] &&
        strcmp(s->name, name) == 0 && strcmp(s->columns, columns) == 0) {
      is_index = s->is_index;
      ncol = s->ncol;
      nkey = s->nkey;
      alias = s->alias;
      int_first = s->int_first;
      root = s->root;
      shape = i;
      /* A spare block has this entry's KeyInfo and its own reference. */
      cur = s->spare;
      s->spare = NULL;
      ki = cur ? cur->ki : sqlite3KeyInfoRef(s->ki);
      goto build;
    }
  }
  int rc = main_is_utf8(c);
  if (rc == SQLITE_OK) rc = object_of(c, name, &is_index, &root, &table);
  sqlite3_str *want = sqlite3_str_new(db);
  if (rc == SQLITE_OK && !is_index) {
    rc = table_shape(c, table, want, &ncol, &alias);
    if (rc == SQLITE_OK && (ki = sqlite3KeyInfoAlloc(db, ncol, 0)) == NULL) rc = SQLITE_NOMEM;
  } else if (rc == SQLITE_OK) {
    /* The width first, so the KeyInfo can be made to it; then again into it. */
    rc = index_shape(c, name, want, &nkey, NULL);
    if (rc == SQLITE_OK) {
      sqlite3_str_reset(want);
      ki = sqlite3KeyInfoAlloc(db, nkey, 1);
      rc = ki ? index_shape(c, name, want, &nkey, ki) : SQLITE_NOMEM;
      ncol = nkey + 1;
    }
    /* A first key column with INTEGER or NUMERIC affinity holds an integer
     * value as an integer, so `count_range`'s integer compare agrees with SQL's
     * `col = k`; TEXT affinity would compare k as text. */
    Index *ix = rc == SQLITE_OK ? sqlite3FindIndex(db, name, "main") : NULL;
    if (ix) {
      char aff = sqlite3TableColumnAffinity(ix->pTable, ix->aiColumn[0]);
      int_first = aff == SQLITE_AFF_INTEGER || aff == SQLITE_AFF_NUMERIC;
    }
  }
  sqlite3_free(table);
  if (rc == SQLITE_OK && sqlite3_str_errcode(want) != SQLITE_OK) rc = SQLITE_NOMEM;
  if (rc == SQLITE_OK && strcmp(sqlite3_str_value(want) ? sqlite3_str_value(want) : "", columns) != 0)
    rc = SQLITE_SCHEMA;
  sqlite3_free(sqlite3_str_finish(want));
  if (rc == SQLITE_OK && !main_in_read(db)) rc = SQLITE_MISUSE;
  if (rc != SQLITE_OK) {
    sqlite3KeyInfoUnref(ki);
    return -rc;
  }
  if (cacheable) {
    nishsqlite_shape *s = &c->shapes[c->shape_next];
    char *n = sqlite3_mprintf("%s", name), *cols = sqlite3_mprintf("%s", columns);
    if (n && cols) {
      shape_empty(s);
      *s = (nishsqlite_shape){n, cols, cookie, is_index, ncol, nkey, alias, int_first, root, sqlite3KeyInfoRef(ki), NULL, s->gen};
      shape = c->shape_next;
      c->shape_next = (c->shape_next + 1) % NISH_SQLITE_SHAPES;
    } else {
      sqlite3_free(n);
      sqlite3_free(cols);
    }
  }

build:;
  int32_t nkeyfields = is_index ? nkey : ncol;
  size_t head = ROUND8(sizeof(nishsqlite_cursor));
  size_t btsz = ROUND8((size_t)sqlite3BtreeCursorSize());
  size_t keysz = ROUND8((size_t)nkeyfields * sizeof(Mem));
  /* Room for a record's fields: the key's, and an index entry's rowid after them. */
  size_t fieldsz = (size_t)(nkeyfields + 1) * sizeof(u32);
  /* A spare block keeps its buffers; everything else in its head is set
   * below as in a new block, and its key's values are NULL already. */
  u8 *buf = cur ? cur->buf : NULL;
  u32 cap = cur ? cur->cap : 0;
  int64_t *counts = cur ? cur->counts : NULL;
  uint64_t counts_cap = cur ? cur->counts_cap : 0;
  if (cur == NULL) {
    cur = sqlite3_malloc64(head + btsz + keysz + 2 * fieldsz);
    if (cur == NULL) {
      sqlite3KeyInfoUnref(ki);
      return -SQLITE_NOMEM;
    }
    Mem *key = (Mem *)((u8 *)cur + head + btsz);
    for (int32_t i = 0; i < nkeyfields; i++) sqlite3VdbeMemInit(&key[i], db, MEM_Null);
  }
  memset(cur, 0, head);
  cur->conn = c;
  cur->mutex = sqlite3_db_mutex(db);
  cur->btree = mbt;
  cur->bt = (BtCursor *)((u8 *)cur + head);
  sqlite3BtreeCursorZero(cur->bt);
  cur->ki = ki;
  cur->key = (Mem *)((u8 *)cur + head + btsz);
  cur->ftype = (u32 *)((u8 *)cur + head + btsz + keysz);
  cur->foff = cur->ftype + nkeyfields + 1;
  cur->nkeyfields = nkeyfields;
  cur->buf = buf;
  cur->cap = cap;
  cur->counts = counts;
  cur->counts_cap = counts_cap;
  cur->shape = shape;
  cur->shape_gen = shape >= 0 ? c->shapes[shape].gen : 0;
  cur->ncol = ncol;
  cur->alias = alias;
  cur->is_index = is_index;
  cur->int_first = int_first;
  cur->seek.pKeyInfo = ki;
  cur->seek.aMem = cur->key;
  rc = sqlite3BtreeCursor(cur->btree, root, 0, is_index ? ki : NULL, cur->bt);
  int32_t hc = rc == SQLITE_OK ? slot_take(&nishsqlite_cursors, cur, c->self) : 0;
  if (hc == 0) {
    cursor_free(cur);
    return -(rc == SQLITE_OK ? SQLITE_NOMEM : rc);
  }
  c->ncursors++;
  return hc;
}

/* A cursor that opens becomes `cursor_of`'s cached pair: the program's next
 * call is most often on the cursor it just opened. */
static int32_t unlocked_cursor_open(int32_t h, const char *name, const char *columns) {
  nishsqlite_conn *c = conn_of(h);
  if (c == NULL || !main_in_read(c->db)) return -SQLITE_MISUSE;
  int32_t hc = cursor_build(c, name, columns);
  if (hc > 0) {
    nishsqlite_last_h = hc;
    nishsqlite_last_cur = nishsqlite_cursors.at[hc & NISH_SQLITE_INDEX].p;
  }
  return hc;
}

static int32_t unlocked_cursor_close(nishsqlite_cursor *cur, int32_t h) {
  if (cur == NULL) return SQLITE_MISUSE;
  cur->conn->ncursors--;
  cursor_forget();
  cursor_free(cur);
  slot_give(&nishsqlite_cursors, h);
  return SQLITE_OK;
}

/* ---- Moves -------------------------------------------------------------- */

/* A move answers 1 when the cursor is on a row, 0 when there is none, and the
 * negated code when SQLite fails (a corrupt page, an I/O error). */
static int32_t moved(nishsqlite_cursor *cur, int rc, int row) {
  cur->unpacked = 0;
  cur->has_row = rc == SQLITE_OK && row;
  return rc == SQLITE_OK ? cur->has_row : -rc;
}

static int32_t unlocked_cursor_first(nishsqlite_cursor *cur) {
  if (cur == NULL) return -SQLITE_MISUSE;
  int empty = 1;
  int rc = sqlite3BtreeFirst(cur->bt, &empty);
  return moved(cur, rc, !empty);
}

static int32_t unlocked_cursor_last(nishsqlite_cursor *cur) {
  if (cur == NULL) return -SQLITE_MISUSE;
  int empty = 1;
  int rc = sqlite3BtreeLast(cur->bt, &empty);
  return moved(cur, rc, !empty);
}

/* SQLITE_DONE from a step is the end of the table, not a failure. */
static int32_t stepped(nishsqlite_cursor *cur, int rc) {
  return rc == SQLITE_DONE ? moved(cur, SQLITE_OK, 0) : moved(cur, rc, 1);
}

/* Next and previous need a row to move from: with none they are
 * SQLITE_MISUSE, so a loop cannot run past its end and restart. */
static int32_t unlocked_cursor_next(nishsqlite_cursor *cur) {
  if (cur == NULL || !cur->has_row) return -SQLITE_MISUSE;
  return stepped(cur, sqlite3BtreeNext(cur->bt, 0));
}

static int32_t unlocked_cursor_previous(nishsqlite_cursor *cur) {
  if (cur == NULL || !cur->has_row) return -SQLITE_MISUSE;
  return stepped(cur, sqlite3BtreePrevious(cur->bt, 0));
}

/* The full seek, apart: its `res` has its address taken, which would give
 * every caller a stack canary and a frame, the cached-key answer included. */
static __attribute__((noinline)) int32_t seek_rowid_descend(nishsqlite_cursor *cur, int64_t rowid) {
  int res = -1;
  int rc = sqlite3BtreeTableMoveto(cur->bt, rowid, 0, &res);
  return moved(cur, rc, res == 0);
}

/* The step back, apart too: its two calls keep the cursor and the rowid in
 * callee-saved registers, which the cached-key answer has no need to save. */
static __attribute__((noinline)) int32_t seek_rowid_back(nishsqlite_cursor *cur, int64_t rowid) {
  int rc = sqlite3BtreePrevious(cur->bt, 0);
  if (rc == SQLITE_OK && sqlite3BtreeIntegerKey(cur->bt) == rowid) return moved(cur, rc, 1);
  return seek_rowid_descend(cur, rowid);
}

/* Moves a table cursor to the row `rowid`: 1 when it is there, 0 when not.
 * An index cursor is SQLITE_MISUSE.
 *
 * SQLite's own seek steps forward when the target is the next rowid, and
 * answers at once when it is the current one; anything else descends from the
 * root, one page fetch per level below it. A walk down the rowids (newest
 * first) seeks the row before each time, so here that case steps back within
 * the leaf instead, and falls back to the full seek whenever the step does not
 * land on `rowid` (a gap, the first row, or an error, which the seek then
 * answers). At a gap whose next row begins a leaf, that costs two pages more
 * than a plain descent: the step fetches the leaf before, and SQLite's seek
 * steps forward from it again (docs/sqlite-cursor.md, "What a read fetches").
 * It reads the cursor's state and key; it assigns no SQLite field, and moves
 * the cursor only through SQLite's own functions, as `next` does. A search of
 * the cursor's own leaf first, as `countRange` makes, was measured twice and
 * not kept: it slowed far seeks (docs/sqlite-cursor.md, "What a seek costs,
 * and what was tried"). */
static int32_t unlocked_cursor_seek_rowid(nishsqlite_cursor *cur, int64_t rowid) {
  if (cur == NULL || cur->is_index) return -SQLITE_MISUSE;
  BtCursor *bt = cur->bt;
  if (bt->eState == CURSOR_VALID && (bt->curFlags & BTCF_ValidNKey) != 0) {
    /* The row's key less the target, in one subtraction: 0 on the row
     * (SQLite's seek answers this first, from the same fields; here it costs
     * no call), 1 on the row after it, anything else a seek that misses both
     * for the cost of one compare. At rowid INT64_MAX a key of INT64_MIN
     * also differs by 1, and the step back's key check turns it down. */
    uint64_t d = (uint64_t)bt->info.nKey - (uint64_t)rowid;
    if (d == 0) return moved(cur, SQLITE_OK, 1);
    if (d == 1) return seek_rowid_back(cur, rowid);
  }
  return seek_rowid_descend(cur, rowid);
}

/* ---- Seek keys ---------------------------------------------------------- */

/* `cur` when it is an index cursor with room for one more key part, or NULL
 * with `*rc` saying why. The caller sets `cur->key[cur->nkeyparts]` and counts
 * it only when the set succeeds, so a failed part leaves the key as it was. */
static nishsqlite_cursor *key_next(nishsqlite_cursor *cur, int32_t *rc) {
  *rc = cur == NULL || !cur->is_index ? SQLITE_MISUSE : SQLITE_RANGE;
  if (cur == NULL || !cur->is_index || cur->nkeyparts >= cur->nkeyfields) return NULL;
  *rc = SQLITE_OK;
  return cur;
}

static int32_t unlocked_key_reset(nishsqlite_cursor *cur) {
  if (cur == NULL || !cur->is_index) return SQLITE_MISUSE;
  for (int32_t i = 0; i < cur->nkeyparts; i++) sqlite3VdbeMemSetNull(&cur->key[i]);
  cur->nkeyparts = 0;
  return SQLITE_OK;
}

static int32_t unlocked_key_i64(nishsqlite_cursor *cur, int64_t v) {
  int32_t rc;
  cur = key_next(cur, &rc);
  if (cur) sqlite3VdbeMemSetInt64(&cur->key[cur->nkeyparts++], v);
  return rc;
}

/* Text values are copied into the key (SQLITE_TRANSIENT), as a bind is. */
static int32_t unlocked_key_text(nishsqlite_cursor *cur, const char *text) {
  int32_t rc;
  cur = key_next(cur, &rc);
  if (cur) rc = sqlite3VdbeMemSetStr(&cur->key[cur->nkeyparts], text, -1, SQLITE_UTF8, SQLITE_TRANSIENT);
  if (cur && rc == SQLITE_OK) cur->nkeyparts++;
  return rc;
}

/* `buf[off, off + len)` as text, `n` the buffer's length; a window outside
 * the buffer is SQLITE_MISUSE, as `nishsqlite_bind_bytes` answers. */
static int32_t unlocked_key_bytes(nishsqlite_cursor *cur, const uint8_t *buf, uint64_t n, int32_t off, int32_t len) {
  if (off < 0 || len < 0 || (uint64_t)off + (uint64_t)len > n) return SQLITE_MISUSE;
  int32_t rc;
  cur = key_next(cur, &rc);
  const char *p = len == 0 ? "" : (const char *)(buf + off);
  if (cur) rc = sqlite3VdbeMemSetStr(&cur->key[cur->nkeyparts], p, len, SQLITE_UTF8, SQLITE_TRANSIENT);
  if (cur && rc == SQLITE_OK) cur->nkeyparts++;
  return rc;
}

/* The kept key, made at open, readied for a compare of its first `nfield`
 * values: an integer seek sets its Mems in place and builds no record. */
static UnpackedRecord *seek_key(nishsqlite_cursor *cur, int32_t nfield, int default_rc) {
  UnpackedRecord *k = &cur->seek;
  k->nField = (u16)nfield;
  k->default_rc = (i8)default_rc;
  k->errCode = 0;
  k->eqSeen = 0;
  return k;
}

/* Moves an index cursor to the first entry at or past the key (`op` GE or
 * GT), or the last at or before it (LE or LT), comparing only the key's
 * values, so a key shorter than the index is a prefix. This is the VDBE's
 * OP_SeekGE/GT/LE/LT: the record's default answer for an equal prefix decides
 * which side of the equal run the B-tree lands on, and one step corrects it. */
static int32_t unlocked_cursor_seek(nishsqlite_cursor *cur, int32_t op) {
  if (cur == NULL || !cur->is_index || cur->nkeyparts < 1 || op < NISH_SQLITE_SEEK_GE ||
      op > NISH_SQLITE_SEEK_LT)
    return -SQLITE_MISUSE;
  int res = 0;
  int rc = sqlite3BtreeIndexMoveto(cur->bt, seek_key(cur, cur->nkeyparts, op == NISH_SQLITE_SEEK_GT || op == NISH_SQLITE_SEEK_LE ? -1 : 1), &res);
  if (rc != SQLITE_OK) return moved(cur, rc, 0);
  if (op == NISH_SQLITE_SEEK_GE || op == NISH_SQLITE_SEEK_GT) {
    if (res < 0 || (res == 0 && op == NISH_SQLITE_SEEK_GT)) return stepped(cur, sqlite3BtreeNext(cur->bt, 0));
    return moved(cur, SQLITE_OK, 1);
  }
  if (res > 0 || (res == 0 && op == NISH_SQLITE_SEEK_LT)) return stepped(cur, sqlite3BtreePrevious(cur->bt, 0));
  return moved(cur, SQLITE_OK, !sqlite3BtreeEof(cur->bt));
}

/* `preserve_most` where the target has it: x86-64 and AArch64 do; wasm32
 * ignores it, so there the slow paths save registers as any call does. */
#if defined(__clang__) && (defined(__x86_64__) || defined(__aarch64__))
#define NISH_PRESERVE_MOST __attribute__((preserve_most))
#else
#define NISH_PRESERVE_MOST
#endif

/* The current cell parsed, as sqlite3BtreeIntegerKey and
 * sqlite3BtreePayloadSize parse it first, with the test that it is parsed
 * already made here: their `getCellInfo` is kept apart (SQLITE_NOINLINE), so
 * calling it to find the cell parsed would give a read of a row read before a
 * call and the frame that call needs. */
static __attribute__((noinline, cold)) NISH_PRESERVE_MOST void parse_cell(BtCursor *bt) { getCellInfo(bt); }
static inline void parsed_cell(BtCursor *bt) {
  if (bt->info.nSize == 0) parse_cell(bt);
}

/* ---- Cursor columns ----------------------------------------------------- */

/* The current entry's record: where it lies when it is all on its page,
 * else copied whole into the cursor's buffer with zeroed slack past it.
 * SQLITE_CORRUPT for a record longer than SQLite allows. */
static int record_of(nishsqlite_cursor *cur, u32 *sz, const void **p) {
  *sz = sqlite3BtreePayloadSize(cur->bt);
  if (*sz > SQLITE_MAX_LENGTH) return SQLITE_CORRUPT;
  u32 amt = 0;
  *p = sqlite3BtreePayloadFetch(cur->bt, &amt);
  if (amt >= *sz) return SQLITE_OK;
  if (cur->cap < *sz + NISH_SQLITE_SLACK) {
    u64 cap = (u64)cur->cap * 2;
    if (cap < (u64)*sz + NISH_SQLITE_SLACK) cap = (u64)*sz + NISH_SQLITE_SLACK;
    u8 *buf = sqlite3_realloc64(cur->buf, cap);
    if (buf == NULL) return SQLITE_NOMEM;
    cur->buf = buf;
    cur->cap = (u32)cap;
  }
  int rc = sqlite3BtreePayload(cur->bt, 0, *sz, cur->buf);
  if (rc != SQLITE_OK) return rc;
  memset(cur->buf + *sz, 0, NISH_SQLITE_SLACK);
  *p = cur->buf;
  return SQLITE_OK;
}

/* The current row's record header read into `ftype` and `foff`, once per
 * row: each field's serial type and where its bytes start. The walk is
 * `sqlite3VdbeRecordUnpack`'s, bound for bound, so it finds the fields that
 * function would and no others, and like it a record whose last field runs
 * past its end reads that field as NULL. What it skips is building a Mem
 * per field: a column is decoded from its serial type when it is read
 * (`field_value`). SQLITE_MISUSE with no row, SQLITE_CORRUPT for a record
 * longer than SQLite allows. */
static int row_of(nishsqlite_cursor *cur) {
  if (!cur->has_row) return SQLITE_MISUSE;
  if (cur->unpacked) return SQLITE_OK;
  if (sqlite3BtreeCursorHasMoved(cur->bt)) return SQLITE_ABORT;
  u32 sz = 0;
  const void *p = NULL;
  int rc = record_of(cur, &sz, &p);
  if (rc != SQLITE_OK) return rc;
  cur->nfields = 0;
  cur->rec = p;
  if (sz > 0) {
    const u8 *a = p;
    u32 hdr, idx, d, u = 0, nfield = (u32)cur->nkeyfields + 1;
    idx = getVarint32(a, hdr);
    d = hdr;
    while (idx < hdr && d <= sz) {
      u32 t;
      idx += getVarint32(&a[idx], t);
      cur->ftype[u] = t;
      cur->foff[u] = d;
      d += sqlite3VdbeSerialTypeLen(t);
      if (++u >= nfield) break;
    }
    if (d > sz && u) cur->ftype[u - 1] = 0;
    cur->nfields = (int32_t)u;
  }
  cur->unpacked = 1;
  return SQLITE_OK;
}

/* Field `n` of the current row's record, which `row_of` has read: its type
 * as `sqlite3_value_type` answers it, with `*v` as `column_value` describes.
 * Integers, NULL and text or blob bytes are read in place, as
 * `sqlite3VdbeSerialGet` reads them; anything else (a REAL, or a text or
 * blob read as an integer) goes through `sqlite3VdbeSerialGet` and SQLite's
 * own conversion, so every answer is the one a Mem would give. */
/* The integer of serial type `t` at `b`: 1 to 6 big-endian and signed, 8
 * and 9 the constants 0 and 1, as `sqlite3VdbeSerialGet` reads them. Any
 * other type is 0; the callers check the type first. */
static int64_t serial_int(u32 t, const u8 *b) {
  switch (t) {
    case 1: return ONE_BYTE_INT(b);
    case 2: return TWO_BYTE_INT(b);
    case 3: return THREE_BYTE_INT(b);
    case 4: return FOUR_BYTE_INT(b);
    case 5: return SIX_BYTE_INT(b);
    case 6: return (int64_t)sqlite3Get8byte(b);
    case 9: return 1;
    default: return 0;
  }
}

/* A REAL, or a text or blob read as an integer: a field `field_value`
 * converts through a Mem, apart from it, as the Mem's address is taken and
 * would give every column read a stack canary and a frame. */
typedef struct {
  int64_t v;
  int32_t type;
} nishsqlite_mem_value;
static __attribute__((noinline)) nishsqlite_mem_value field_value_mem(nishsqlite_cursor *cur, u32 t, const u8 *b) {
  Mem m;
  memset(&m, 0, sizeof m);
  m.enc = cur->ki->enc;
  m.db = cur->ki->db;
  sqlite3VdbeSerialGet(b, t, &m);
  nishsqlite_mem_value r = {sqlite3_value_int64((sqlite3_value *)&m), sqlite3_value_type((sqlite3_value *)&m)};
  return r;
}

static inline int32_t field_value(nishsqlite_cursor *cur, int32_t n, uint64_t *v, int bytes, uint8_t *buf, uint64_t room) {
  u32 t = cur->ftype[n];
  const u8 *b = cur->rec + cur->foff[n];
  if (t >= 12 && bytes) {
    *v = (t - 12) / 2;
    if (*v > 0 && *v <= room) memcpy(buf, b, (size_t)*v);
    return (t & 1) ? SQLITE_TEXT : SQLITE_BLOB;
  }
  if (t == 0 || t == 10 || t == 11) {
    *v = 0;
    return SQLITE_NULL;
  }
  if (t <= 9 && t != 7) {
    *v = (uint64_t)serial_int(t, b);
    return SQLITE_INTEGER;
  }
  nishsqlite_mem_value m = field_value_mem(cur, t, b);
  *v = (uint64_t)m.v;
  return m.type;
}

/* Whether column `n` of the current row can be read from its record: 0
 * with `*rc` set when it cannot. The INTEGER PRIMARY KEY column is the row's
 * key, not a field of its record, so it answers 0 with `*alias` set. A row
 * whose record holds fewer fields than `n` (one written before ALTER TABLE
 * added the column) is SQLITE_SCHEMA. */
static int column_field(nishsqlite_cursor *cur, int32_t n, int *alias, int *rc) {
  *alias = 0;
  if (cur == NULL || !cur->has_row) {
    *rc = SQLITE_MISUSE;
    return 0;
  }
  if (n < 0 || n >= cur->ncol) {
    *rc = SQLITE_RANGE;
    return 0;
  }
  if (n == cur->alias) {
    *alias = 1;
    *rc = SQLITE_OK;
    return 0;
  }
  *rc = row_of(cur);
  if (*rc != SQLITE_OK) return 0;
  if (n >= cur->nfields) {
    *rc = SQLITE_SCHEMA;
    return 0;
  }
  return 1;
}

/* Column `n`'s type, SQLITE_INTEGER to SQLITE_NULL, or the negated code, with
 * `*v` its 8 bytes: with `bytes` set, a TEXT or BLOB column's length, else
 * the integer `sqlite3_column_int64` would convert the column to, the
 * INTEGER PRIMARY KEY column's being the row's key. With `bytes` set, a TEXT
 * or BLOB column's bytes are copied to `buf` when all of them fit in its
 * `room`. The type is the stored value's: a REAL column holding a whole
 * number stores it as an integer, and answers SQLITE_INTEGER, where a query
 * would convert it. */
static inline __attribute__((always_inline)) int32_t column_value(nishsqlite_cursor *cur, int32_t n, uint64_t *v, int bytes, uint8_t *buf, uint64_t room) {
  int alias, rc;
  int ok = column_field(cur, n, &alias, &rc);
  if (alias) {
    if (sqlite3BtreeCursorHasMoved(cur->bt)) return -SQLITE_ABORT;
    parsed_cell(cur->bt);
    *v = (uint64_t)cur->bt->info.nKey; /* sqlite3BtreeIntegerKey */
    return SQLITE_INTEGER;
  }
  if (!ok) return -rc;
  return field_value(cur, n, v, bytes, buf, room);
}

static inline __attribute__((always_inline)) int32_t unlocked_cursor_column_type(nishsqlite_cursor *cur, int32_t n) {
  uint64_t v;
  return column_value(cur, n, &v, 1, NULL, 0);
}

/* The column as an integer, converted as `sqlite3_column_int64` converts; 0
 * when it cannot be read. */
static inline int64_t unlocked_cursor_column_i64(nishsqlite_cursor *cur, int32_t n) {
  uint64_t v;
  return column_value(cur, n, &v, 0, NULL, 0) < 0 ? 0 : (int64_t)v;
}

/* Copies a TEXT or BLOB column's bytes into `buf` at `at`, `n` the buffer's
 * length, and answers their length; as `nishsqlite_column_into`, it copies
 * only when all of them fit. NULL answers 0. An INTEGER or FLOAT column is
 * SQLITE_MISMATCH, the INTEGER PRIMARY KEY column among them unless the row
 * has moved, which is SQLITE_ABORT as columnType answers: the cursor answers
 * stored bytes and converts no number to text. Codes are negated. */
static inline __attribute__((always_inline)) int32_t unlocked_cursor_column_into(nishsqlite_cursor *cur, int32_t c, uint8_t *buf, uint64_t n, int32_t at) {
  if (at < 0 || (uint64_t)at > n) return -SQLITE_MISUSE;
  uint64_t len;
  int32_t type = column_value(cur, c, &len, 1, buf + at, n - (uint64_t)at);
  if (type < 0) return type;
  if (type == SQLITE_NULL) return 0;
  if (type != SQLITE_TEXT && type != SQLITE_BLOB) return -SQLITE_MISMATCH;
  return (int32_t)len;
}

/* An index entry's rowid read the long way: a record with a longer header,
 * a rowid of serial type 8 or 9, or one that leaves its page, from
 * `record_of`'s copy, and an unpacked row or a record that cannot be read so
 * from its fields. Apart from the in-place read below because `record_of`
 * and `field_value` take their out-parameters' addresses, which would give
 * every rowid read a stack canary and a frame. */
static __attribute__((noinline)) int64_t index_rowid_walk(nishsqlite_cursor *cur) {
  if (!cur->unpacked) {
    u32 sz = 0;
    const void *p = NULL;
    if (record_of(cur, &sz, &p) != SQLITE_OK) return 0;
    const u8 *a = p;
    u32 hdr = 0;
    if (sz >= 3) getVarint32NR(a, hdr);
    if (hdr >= 3 && hdr <= sz) {
      u32 t = a[hdr - 1];
      if (t >= 1 && t <= 9 && t != 7 && sz >= hdr + sqlite3SmallTypeSizes[t])
        return serial_int(t, a + sz - sqlite3SmallTypeSizes[t]);
    }
  }
  if (row_of(cur) != SQLITE_OK || cur->nfields < cur->ncol) return 0;
  uint64_t v;
  return field_value(cur, cur->ncol - 1, &v, 0, NULL, 0) < 0 ? 0 : (int64_t)v;
}

/* The current row's rowid: a table row's key, or an index entry's last
 * field. 0 when there is no row or it cannot be read. */
static int64_t unlocked_cursor_rowid(nishsqlite_cursor *cur) {
  if (cur == NULL || !cur->has_row) return 0;
  if (!cur->is_index) {
    if (sqlite3BtreeCursorHasMoved(cur->bt)) return 0;
    parsed_cell(cur->bt);
    return cur->bt->info.nKey; /* sqlite3BtreeIntegerKey */
  }
  /* An index entry's rowid is its record's last field, so it is read off
   * the record's end, as `sqlite3VdbeIdxRowid` reads it, without walking
   * the header: the header's last byte is the rowid's serial type, an
   * integer's being one byte. Any other record takes `index_rowid_walk`. */
  if (!cur->unpacked) {
    if (sqlite3BtreeCursorHasMoved(cur->bt)) return 0;
    /* The common record first, read in place: all on its page, a one-byte
     * header, and a rowid of serial type 1 to 6, which is the last
     * `sqlite3SmallTypeSizes[t]` bytes, big-endian and signed. Eight bytes
     * ending at the record's end are inside it when it is that long, so one
     * load, a byte swap and a shift read it; a shorter record has its bytes
     * gathered. Types 8 and 9, a longer header and a record that leaves its
     * page take the read below. */
    parsed_cell(cur->bt);
    u32 sz = cur->bt->info.nPayload, amt = 0; /* sqlite3BtreePayloadSize */
    const u8 *a = sqlite3BtreePayloadFetch(cur->bt, &amt);
    if (amt >= sz && sz >= 3 && a[0] < 0x80 && a[0] >= 3 && a[0] <= sz) {
      u32 t = a[a[0] - 1];
      if (t - 1 < 6 && sz >= a[0] + sqlite3SmallTypeSizes[t]) {
        u32 shift = 64 - 8 * (u32)sqlite3SmallTypeSizes[t];
        uint64_t v = 0;
        if (sz >= 8) {
          memcpy(&v, a + sz - 8, 8);
          v = __builtin_bswap64(v); /* the runtime is little-endian (readRow, below) */
        } else {
          for (u32 i = sz - sqlite3SmallTypeSizes[t]; i < sz; i++) v = v << 8 | a[i];
        }
        return (int64_t)(v << shift) >> shift;
      }
    }
  }
  return index_rowid_walk(cur);
}

/* nextRowid and previousRowid: the step `next` or `previous` makes, then on
 * a row the rowid `unlocked_cursor_rowid` reads, in one call. A rowid is any
 * i64, so the answer cannot also carry the status: INT64_MIN answers every
 * step that lands on no row, and `step_status` then tells the end
 * (SQLITE_DONE), a failure (its code) and a row whose rowid is INT64_MIN
 * (SQLITE_ROW) apart. The status lives in the cursor and is read in the
 * same call pair, so it goes with the cursor when it closes or its read
 * ends. */
static __attribute__((noinline)) int64_t stepped_index_rowid(nishsqlite_cursor *cur) {
  return unlocked_cursor_rowid(cur);
}

/* Inlined into both entry points, so a table step reaches its key with no
 * call of its own: the index read, which needs a frame, is a call. */
static inline __attribute__((always_inline)) int64_t step_rowid(nishsqlite_cursor *cur, int32_t r) {
  if (cur == NULL) return INT64_MIN;
  cur->step_rc = r == 1 ? SQLITE_ROW : r == 0 ? SQLITE_DONE : -r;
  if (r != 1) return INT64_MIN;
  /* A table row's key, as `unlocked_cursor_rowid` reads it less its moved
   * check: a step that answered a row left the cursor valid on it. */
  if (!cur->is_index) return sqlite3BtreeIntegerKey(cur->bt);
  return stepped_index_rowid(cur);
}

static int32_t unlocked_step_status(nishsqlite_cursor *cur) {
  return cur == NULL ? SQLITE_MISUSE : cur->step_rc;
}

/* ---- Range counts ------------------------------------------------------- */

/* How an entry whose first field is `v` sorts against key `k`, as SQLite's
 * record compare answers for a one-field key: its sign, reversed under DESC. */
static int int_order(int64_t v, int64_t k, int desc) {
  int c = (v > k) - (v < k);
  return desc ? -c : c;
}

/* An index entry's first field as an integer, read in place: 1 with `*v`
 * set when the record's header-length varint is one byte and the field's
 * serial type is an integer one (1 to 6, 8 or 9) whose bytes are all in the
 * record, read as SQLite's record compare reads it; 0 for any other record,
 * which `count_range` hands to that compare instead. `base` is the start of
 * the memory the record lies in (its page, or the cursor's copy): a field of
 * type 1 to 6 that ends at least 8 bytes past it is read with one 8-byte
 * load of the bytes ending where the field ends, byte swapped and shifted
 * down with its sign, as `cell_order` reads it; any other by `serial_int`. */
static inline int first_int(const u8 *p, u32 sz, const u8 *base, int64_t *v) {
  u32 hdr = p[0];
  if (hdr - 2 >= 0x7e || hdr >= sz) return 0; /* a header of 2 to 127 bytes, inside the record */
  u32 t = p[1];
  if (t - 1 < 6) {
    u32 w = sqlite3SmallTypeSizes[t];
    if (w > sz - hdr) return 0;
    if (p + hdr + w >= base + 8) {
      uint64_t u;
      memcpy(&u, p + hdr + w - 8, 8);
      u32 shift = 64 - 8 * w;
      *v = (int64_t)(__builtin_bswap64(u) << shift) >> shift;
    } else {
      *v = serial_int(t, p + hdr);
    }
    return 1;
  }
  if (t != 8 && t != 9) return 0;
  *v = t - 8; /* the constants 0 and 1, no bytes */
  return 1;
}

/* Cell `i` of index page `pg`'s record when it is all on the page: its
 * length in `*n`, or NULL when its payload-size varint is longer than two
 * bytes, the payload is longer than the page holds locally (an overflow
 * record), it is empty, or it runs past the page's end on a corrupt page:
 * the reads and bounds SQLite's `indexCellCompare` makes. The page holds no
 * overflow cells, which only a write in progress leaves. */
static inline const u8 *cell_local(MemPage *pg, int i, u32 *n) {
  const u8 *c = findCellPastPtr(pg, i);
  u32 m = c[0];
  if (m <= pg->max1bytePayload) {
    c += 1;
  } else if (!(c[1] & 0x80) && (m = ((m & 0x7f) << 7) + c[1]) <= pg->maxLocal) {
    c += 2;
  } else {
    return NULL;
  }
  if (m == 0 || c + m > pg->aDataEnd) return NULL;
  *n = m;
  return c;
}

/* Whether index cell `i` of `pg` sorts before (-1) or after (1) a count's
 * seek key, whose one value `k` is an integer and whose `default_rc` is 1, so
 * an entry whose first field equals `k` sorts after the key and none sorts
 * equal; `desc` when the index's first column is DESC. An integer first
 * field of serial type 1 to 6 is read in place: the eight bytes that end
 * where the field ends, byte swapped and shifted down with its sign, as
 * `unlocked_cursor_rowid` reads a rowid; they start at most 7 bytes before
 * the record, inside the page. Any other entry goes to SQLite's record
 * compare, as the walk's do. 0 when `cell_local` finds no record all on the
 * page, or the compare failed, where `indexCellCompare` answers "unknown";
 * the caller then seeks from the root. A speed build inlines it into each of
 * `leaf_seek`'s compares; a size build keeps one copy. */
#ifndef __OPTIMIZE_SIZE__
__attribute__((always_inline))
#endif
static inline int cell_order(MemPage *pg, int i, UnpackedRecord *key, int64_t k, int desc) {
  u32 n = 0;
  const u8 *c = cell_local(pg, i, &n);
  if (c == NULL) return 0;
  u32 hdr = c[0], t = c[1];
  if (hdr >= 2 && hdr < 0x80 && t - 1 < 6) {
    u32 w = sqlite3SmallTypeSizes[t];
    if (hdr + w <= n && c + hdr + w >= pg->aData + 8) {
      uint64_t u;
      memcpy(&u, c + hdr + w - 8, 8);
      u32 shift = 64 - 8 * w;
      int64_t v = (int64_t)(__builtin_bswap64(u) << shift) >> shift;
      return (desc ? v > k : v < k) ? -1 : 1;
    }
  }
  int r = sqlite3VdbeRecordCompare((int)n, c, key);
  if (key->errCode) return 0;
  return r < 0 ? -1 : 1;
}

/* Puts index cursor `bt` on cell `i` of the page it is on, as
 * `sqlite3BtreeIndexMoveto` leaves a cursor it has placed. */
static void leaf_place(BtCursor *bt, int i) {
  bt->ix = (u16)i;
  bt->info.nSize = 0;
  bt->curFlags &= ~(BTCF_ValidNKey | BTCF_ValidOvfl | BTCF_AtLast);
}

/* A count's seek made from where the cursor already is. When `bt` is on a
 * leaf and the first entry that sorts after `key` (see `cell_order`) is on
 * that leaf, or is past the index's end, this puts the cursor there with
 * `*res` as `sqlite3BtreeIndexMoveto` answers it and returns 1, having read
 * only cells of that leaf, which the cursor already holds. Otherwise it
 * returns 0 with the cursor where it was, and the caller seeks from the
 * root: then it has cost two compares.
 *
 * It relies on the order of an index B-tree: a leaf's cells are a run of
 * consecutive entries, so when one of its cells sorts before the key and a
 * later one after it, the first entry after the key lies between them, on
 * the leaf. `CURSOR_VALID` means the pages it holds are current: a write
 * through the adapter frees the connection's cursors (`nishsqlite_authorize`),
 * as do a rollback and the read's end, SQLite saves every cursor on a tree
 * any other write changes (CURSOR_REQUIRESEEK), and another connection's
 * writes are not seen inside this read.
 * It reads `BtCursor` and `MemPage` fields of SQLite 3.54.1 (`eState`,
 * `pPage`, `ix`, `iPage`, `apPage`, `aiIdx`, `info`, `curFlags`; `leaf`,
 * `intKey`, `isInit`, `nCell`, `aCellIdx`, `aData`, `aDataEnd`, `maxLocal`,
 * `max1bytePayload`), the ones SQLite's own last-page check in
 * `sqlite3BtreeIndexMoveto` reads. */
static int leaf_seek(BtCursor *bt, UnpackedRecord *key, int64_t k, int desc, int *res) {
  if (bt->eState != CURSOR_VALID) return 0;
  MemPage *pg = bt->pPage;
  int last = pg->nCell - 1;
  if (!pg->leaf || pg->intKey || !pg->isInit || bt->ix > last) return 0;
  /* Cell lo sorts before the key and cell hi after it, -1 and last + 1
   * standing for the entries either side of the leaf. The cursor's cell
   * gives the direction, and the leaf's far end whether the answer is on
   * the leaf; a binary search between the two then finds it. */
  int lo = bt->ix, hi = last + 1;
  int c = cell_order(pg, lo, key, k, desc);
  if (c == 0) return 0;
  if (c > 0) {
    hi = lo;
    lo = -1;
    if (hi > 0) {
      if ((c = cell_order(pg, 0, key, k, desc)) == 0) return 0;
      if (c < 0) {
        lo = 0;
      } else {
        hi = 0;
      }
    }
    /* Every cell sorts after the key: the index's first entry, or not on
     * this leaf. */
    if (lo < 0 && bt->iPage > 0) return 0;
  } else if (lo < last) {
    if ((c = cell_order(pg, last, key, k, desc)) == 0) return 0;
    if (c > 0) {
      hi = last;
    } else {
      lo = last;
    }
  }
  if (hi > last) {
    /* Every cell sorts before the key: past the index's end, or not on this
     * leaf. */
    if (!cursorOnLastPage(bt)) return 0;
    leaf_place(bt, last);
    *res = -1;
    return 1;
  }
  while (hi - lo > 1) {
    int mid = lo + ((hi - lo) >> 1);
    if ((c = cell_order(pg, mid, key, k, desc)) == 0) return 0;
    if (c < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  leaf_place(bt, hi);
  *res = 1;
  return 1;
}

/* sqlite3BtreeNext for the count's walk, except on the index's last entry,
 * where it answers SQLITE_DONE and leaves the cursor on that entry: a step
 * past it leaves the cursor on no page, and the next count's seek with
 * nothing to start from. A step within a leaf is made here, as
 * `sqlite3BtreeNext` makes it (SQLite 3.54.1: the cell index, the cached
 * cell's size and the two flags it clears), and costs no call. */
static inline int count_next(BtCursor *bt) {
  MemPage *pg = bt->pPage;
  if (bt->eState == CURSOR_VALID && pg->leaf) {
    if (bt->ix + 1 < pg->nCell) {
      bt->ix++;
      bt->info.nSize = 0;
      bt->curFlags &= ~(BTCF_ValidNKey | BTCF_ValidOvfl);
      return SQLITE_OK;
    }
    if (cursorOnLastPage(bt)) return SQLITE_DONE;
  }
  return sqlite3BtreeNext(bt, 0);
}

/* The count's per-cell read and loops: inlined into each loop and each
 * order in a speed build, where that is the loops' cost; one copy each in a
 * size build, which `RUNTIME_SQLITE_TEXT_BUDGET` measures. */
#ifndef __OPTIMIZE_SIZE__
#define COUNT_INLINE __attribute__((always_inline))
#else
#define COUNT_INLINE __attribute__((noinline))
#endif

/* The fields of an index leaf that the count's loops read each cell by,
 * loaded once a leaf. Read through the `MemPage` instead, each would be
 * loaded again for every cell: the loops store into the counts, an
 * `int64_t` array the compiler cannot tell apart from the page's own
 * fields. */
typedef struct {
  const u8 *data;  /* aData: the page, which an in-place load may not start before */
  const u8 *cells; /* aDataOfst: where a cell's offset counts from */
  const u8 *end;   /* aDataEnd */
  const u8 *idx;   /* aCellIdx */
  u32 mask;        /* maskPage */
  u32 max_local;   /* maxLocal */
  u32 max1;        /* max1bytePayload */
} leaf_view;

static inline void leaf_view_of(leaf_view *lv, const MemPage *pg) {
  lv->data = pg->aData;
  lv->cells = pg->aDataOfst;
  lv->end = pg->aDataEnd;
  lv->idx = pg->aCellIdx;
  lv->mask = pg->maskPage;
  lv->max_local = pg->maxLocal;
  lv->max1 = pg->max1bytePayload;
}

/* Cell `i`'s first field as an integer, read in place: 1 with `*v` set for
 * the cells `cell_local` and `first_int` read together (a record all on the
 * page whose first field is an integer of serial type 1 to 6, 8 or 9), with
 * the same reads and bounds; 0 for any other cell, which the caller hands to
 * the general read. A field of type 1 to 6 is read with one 8-byte load
 * ending where it ends; where that load would start before the page, which
 * only a corrupt page's cell offset gives, the cell is declined instead of
 * read by `serial_int`. The cell's offset is read as one 2-byte load, byte
 * swapped, where SQLite's `get2byteAligned` reads two bytes under clang. */
static inline COUNT_INLINE int leaf_int(const leaf_view *lv, int i, int64_t *v) {
  u16 o;
  memcpy(&o, lv->idx + 2 * i, 2);
  const u8 *c = lv->cells + (lv->mask & __builtin_bswap16(o));
  u32 m = c[0];
  if (m <= lv->max1) {
    c += 1;
  } else if (!(c[1] & 0x80) && (m = ((m & 0x7f) << 7) + c[1]) <= lv->max_local) {
    c += 2;
  } else {
    return 0;
  }
  if (m == 0 || c + m > lv->end) return 0;
  u32 hdr = c[0], t = c[1];
  if (hdr - 2 >= 0x7e) return 0; /* a header of 2 to 127 bytes */
  if (t - 1 < 6) {
    u32 w = sqlite3SmallTypeSizes[t];
    const u8 *q = c + hdr + w; /* where the field ends */
    if (hdr + w > m || q < lv->data + 8) return 0;
    uint64_t u;
    memcpy(&u, q - 8, 8);
    u32 shift = 64 - 8 * w;
    *v = (int64_t)(__builtin_bswap64(u) << shift) >> shift;
    return 1;
  }
  if ((t != 8 && t != 9) || hdr >= m) return 0;
  *v = t - 8; /* the constants 0 and 1, no bytes */
  return 1;
}

/* The forward walk over one leaf's cells from `*ip`, for `count_range`: each
 * cell read by `leaf_int`, an entry past hi (below lo under DESC) ending the
 * count (2), one before the k the walk is on (`*atp`) not counted, any other
 * counted at its value, with k moved on to it, as the record compare answers
 * for it. A cell `leaf_int` declines stops the walk on it (1), as does a
 * leaf with fewer than its cells' worth of room left below INT32_MAX
 * entries, so that the general read, which checks each, counts there; the
 * leaf's last cell read stops it with 0. `*ip`, `*atp` and `*totalp` are
 * written back once. `desc` is a constant at each call, so each order gets a
 * loop of its own with no test of it per cell. */
static inline COUNT_INLINE int leaf_count(const leaf_view *lv, int *ip, int last, int64_t lo, int64_t hi,
                                                            uint64_t *atp, int64_t *out, int32_t *totalp, const int desc) {
  int i = *ip, stop = 0;
  uint64_t at = *atp;
  int32_t total = *totalp;
  if (INT32_MAX - total <= last - i) return 1;
  for (;;) {
    int64_t v = 0;
    if (!leaf_int(lv, i, &v)) {
      stop = 1;
      break;
    }
    if (desc ? v < lo : v > hi) {
      stop = 2;
      break;
    }
    if (desc ? v <= lo + (int64_t)at : v >= lo + (int64_t)at) {
      at = (uint64_t)v - (uint64_t)lo;
      out[at]++;
      total++;
    }
    if (i == last) break;
    i++;
  }
  *ip = i;
  *atp = at;
  *totalp = total;
  return stop;
}

/* Entries past the span a backward count steps over: a cursor further past
 * it leaves the count to the seek, whose binary search of the leaf costs
 * about as much as this many steps. */
#define COUNT_BACK_SKIP 8

/* The walk back over one leaf, for `count_back`: from cell `i` down, each
 * cell read by `leaf_int`, an entry past the span (above hi, below lo under
 * DESC) stepped over, one in it counted at its value, and one before it
 * (below lo, above hi under DESC) or the leaf's start ending the walk.
 * Answers the entries counted, with `*past` set to the lowest cell stepped
 * over (-1 when none was), or -1 when a cell `leaf_int` declines, or an
 * entry past the span comes after one in it or after COUNT_BACK_SKIP others,
 * which an index's order gives only on a corrupt page. `desc` is a constant
 * at each call, as in `leaf_count`. */
static inline COUNT_INLINE int32_t leaf_count_back(const leaf_view *lv, int i, int64_t lo, int64_t hi, int64_t *out,
                                                                     int *past, const int desc) {
  int32_t total = 0;
  int skipped = 0;
  *past = -1;
  for (; i >= 0; i--) {
    int64_t v = 0;
    if (!leaf_int(lv, i, &v)) return -1;
    if (desc ? v > hi : v < lo) break;
    if (desc ? v < lo : v > hi) {
      if (total > 0 || ++skipped > COUNT_BACK_SKIP) return -1;
      *past = i;
      continue;
    }
    out[(uint64_t)v - (uint64_t)lo]++;
    total++;
  }
  return total;
}

/* The count made backward from where the cursor stands, with no seek: 1 with
 * the counts in `out` and `*totalp` set, 0 (counts untouched) or -1 (counts
 * written) when it declines, and the caller counts from a seek. It is taken
 * when the cursor is `CURSOR_VALID` on an index leaf whose entry is past the
 * span in index order, or is the index's last entry (the last cell of the
 * last leaf, `cursorOnLastPage`), where a forward count's walk leaves it;
 * when the leaf's first entry is before the span, or the leaf is the root,
 * which holds the whole index; and when the entry COUNT_BACK_SKIP cells back
 * from the cursor's is not past the span. Index entries are ordered across
 * leaves, so then every entry in the span is on that leaf, between its
 * first entry and the cursor's, and the walk back steps over at most
 * COUNT_BACK_SKIP entries before it. A count of the same span again, or of
 * one just before it, as a feed page's newest-first posts give, is then a
 * walk of the span's own entries and the few after it; any other count
 * declines after reading at most three cells, untouched.
 *
 * The cursor ends where a forward count's walk would leave it: on the first
 * entry past the span when the walk stepped over one, else where it was (the
 * index's last entry). It holds the leaf's pages current for the same
 * reasons `leaf_seek` gives, and reads and sets the same fields of SQLite's
 * `BtCursor` and `MemPage`. */
static int count_back(BtCursor *bt, int64_t lo, int64_t hi, int desc, int64_t *out, int32_t *totalp) {
  if (bt->eState != CURSOR_VALID) return 0;
  MemPage *pg = bt->pPage;
  int last = pg->nCell - 1, ix = bt->ix;
  if (!pg->leaf || pg->intKey || !pg->isInit || ix > last) return 0;
  leaf_view lv;
  leaf_view_of(&lv, pg);
  int64_t v = 0;
  if (!leaf_int(&lv, ix, &v)) return 0;
  /* In or before the span, a cursor anywhere but on the index's last entry
   * may have entries of the span after it. */
  if (!(desc ? v < lo : v > hi) && (ix != last || !cursorOnLastPage(bt))) return 0;
  /* Off the root, the span must start on this leaf. */
  if (bt->iPage > 0 && (!leaf_int(&lv, 0, &v) || !(desc ? v > hi : v < lo))) return 0;
  /* And the cursor must be at most COUNT_BACK_SKIP entries past it. */
  if (ix >= COUNT_BACK_SKIP && (!leaf_int(&lv, ix - COUNT_BACK_SKIP, &v) || (desc ? v < lo : v > hi))) return 0;
  int past = -1;
  int32_t total = desc ? leaf_count_back(&lv, ix, lo, hi, out, &past, 1) : leaf_count_back(&lv, ix, lo, hi, out, &past, 0);
  if (total < 0) return -1;
  if (past >= 0 && past != ix) leaf_place(bt, past);
  *totalp = total;
  return 1;
}

/* Counts an index's entries whose first key column is k, for each k in
 * [lo, hi], into the cursor's `counts[k - lo]` (read back with
 * `count_at`): with no seek, back from where the cursor stands, when that
 * is just past the span on a leaf that holds all of it (`count_back`); else
 * in one seek and one forward walk. Each entry's record is read where it
 * lies on its leaf (`leaf_int`, or `cell_local` and `first_int`), its first
 * field read in place as an integer and placed in the span by its value, or,
 * for any other record, compared with k by SQLite's record compare; no
 * record is unpacked. It uses the kept key's first value, so it leaves no seek key
 * set, and leaves the cursor on no row: `next`, `previous` and every read
 * answer SQLITE_MISUSE after it. Its B-tree cursor stays on the entry the
 * walk stopped at, the first past the span or the index's last
 * (`count_next`), so the next count can start from that leaf (`count_back`,
 * `leaf_seek`), and on the last leaf so can SQLite's own seek. `n` is the
 * caller's room, which bounds the buffer: it grows to the largest span asked
 * and is kept. It answers the entries counted, or negated: SQLITE_MISUSE
 * for a table cursor, SQLITE_MISMATCH for an index whose first key column
 * does not store integers as integers, SQLITE_RANGE for lo > hi or a span
 * longer than `n`, SQLITE_NOMEM, SQLITE_TOOBIG past INT32_MAX entries, and
 * SQLite's code when a page cannot be read. */
static int32_t unlocked_cursor_count_range(nishsqlite_cursor *cur, int64_t lo, int64_t hi, uint64_t n) {
  if (cur == NULL || !cur->is_index) return -SQLITE_MISUSE;
  if (!cur->int_first) return -SQLITE_MISMATCH;
  if (lo > hi || (uint64_t)hi - (uint64_t)lo >= n) return -SQLITE_RANGE;
  uint64_t span = (uint64_t)hi - (uint64_t)lo + 1;
  cur->ncounts = 0;
  if (span > cur->counts_cap) {
    int64_t *counts = sqlite3_realloc64(cur->counts, span * sizeof *counts);
    if (counts == NULL) return -SQLITE_NOMEM;
    cur->counts = counts;
    cur->counts_cap = span;
  }
  int64_t *out = cur->counts;
  memset(out, 0, (size_t)span * sizeof *out);
  (void)unlocked_key_reset(cur);
  /* In index order: lo up to hi, or hi down to lo under DESC. */
  int desc = (cur->ki->aSortFlags[0] & KEYINFO_ORDER_DESC) != 0;
  int32_t total = 0;
  int back = count_back(cur->bt, lo, hi, desc, out, &total);
  if (back > 0) {
    moved(cur, SQLITE_OK, 0);
    cur->ncounts = span;
    return total;
  }
  if (back < 0) memset(out, 0, (size_t)span * sizeof *out);
  uint64_t at = desc ? span - 1 : 0; /* k - lo for the k the walk is on */
  Mem *k = &cur->key[0];
  sqlite3VdbeMemSetInt64(k, desc ? hi : lo);
  UnpackedRecord *key = seek_key(cur, 1, 1);
  int res = 0;
  int rc = SQLITE_OK;
  if (!leaf_seek(cur->bt, key, k->u.i, desc, &res)) rc = sqlite3BtreeIndexMoveto(cur->bt, key, &res);
  if (rc == SQLITE_OK && res < 0) rc = count_next(cur->bt);
  key->default_rc = 0;
  /* A compare `leaf_seek` made may have failed and left the seek to SQLite;
   * the walk's own in-place reads set no error, so it is read here once. */
  if (rc == SQLITE_OK && key->errCode) rc = key->errCode;
  BtCursor *bt = cur->bt;
  while (rc == SQLITE_OK) {
    MemPage *pg = bt->pPage;
    if (bt->eState == CURSOR_VALID && pg->leaf && bt->ix < pg->nCell) {
      /* The leaf's entries from the cursor's on, by `leaf_count`, which
       * keeps its cell index to itself: the step within the leaf is
       * `count_next`'s, written back to the cursor once, below. An entry it
       * cannot read in place, or the last room below INT32_MAX entries,
       * stops it on that entry for the general read below. */
      leaf_view lv;
      leaf_view_of(&lv, pg);
      int i = bt->ix, last = pg->nCell - 1;
      int stop = desc ? leaf_count(&lv, &i, last, lo, hi, &at, out, &total, 1)
                      : leaf_count(&lv, &i, last, lo, hi, &at, out, &total, 0);
      if (i != bt->ix) {
        bt->ix = (u16)i;
        bt->info.nSize = 0;
        bt->curFlags &= ~(BTCF_ValidNKey | BTCF_ValidOvfl);
      }
      if (stop == 2) goto done;
      if (stop == 0) {
        rc = count_next(bt);
        continue;
      }
    }
    /* Any other entry: its record through `record_of`, compared with k by
     * SQLite's record compare. */
    u32 sz = 0;
    const void *p = NULL;
    if ((rc = record_of(cur, &sz, &p)) != SQLITE_OK) break;
    /* row_of reads an empty record as zero fields, but a compare reads the
     * record's header size from its first byte, which an empty one does not
     * have; and an index entry always holds at least its rowid. */
    if (sz == 0) {
      rc = SQLITE_CORRUPT;
      break;
    }
    /* k's Mem, which the loop above leaves behind, is set to the k the walk
     * is on before the compare reads it. */
    sqlite3VdbeMemSetInt64(k, (int64_t)((uint64_t)lo + at));
    int64_t v = 0;
    int fast = first_int(p, sz, p, &v);
    int c = fast ? int_order(v, k->u.i, desc) : sqlite3VdbeRecordCompare((int)sz, p, key);
    if (key->errCode) {
      rc = key->errCode;
      break;
    }
    /* The entry sorts after k: move k on in index order until it does not. */
    while (c > 0) {
      if (desc ? at == 0 : at == span - 1) goto done;
      at = desc ? at - 1 : at + 1;
      sqlite3VdbeMemSetInt64(k, (int64_t)((uint64_t)lo + at));
      c = fast ? int_order(v, k->u.i, desc) : sqlite3VdbeRecordCompare((int)sz, p, key);
    }
    if (c == 0) {
      if (total == INT32_MAX) {
        rc = SQLITE_TOOBIG;
        break;
      }
      out[at]++;
      total++;
    }
    rc = count_next(bt);
  }
done:
  sqlite3VdbeMemSetNull(k);
  moved(cur, SQLITE_OK, 0);
  if (rc != SQLITE_OK && rc != SQLITE_DONE) return -rc;
  cur->ncounts = span;
  return total;
}

/* The last successful count's entry `i`: -1 past its span, and for every
 * `i` after a count that failed past its refusals. */
static int64_t unlocked_cursor_count_at(nishsqlite_cursor *cur, uint64_t i) {
  return cur != NULL && i < cur->ncounts ? cur->counts[i] : -1;
}

/* The last successful count's entries, all of them in one call: the first
 * `n` (at most its span) copied into `out`, each as an int32_t, which holds
 * it, since a count answers at most INT32_MAX entries in all. Answers the
 * span, which may be more than `n`, so the caller grows `out` and asks
 * again; 0 after a count that failed past its refusals, -1 for a closed
 * cursor. */
static int64_t unlocked_cursor_counts_into(nishsqlite_cursor *cur, int32_t *out, uint64_t n) {
  if (cur == NULL) return -1;
  uint64_t m = cur->ncounts < n ? cur->ncounts : n;
  for (uint64_t i = 0; i < m; i++) out[i] = (int32_t)cur->counts[i];
  return (int64_t)cur->ncounts;
}

/* ---- Locking ------------------------------------------------------------ */

/* Every cursor entry point holds its connection's `db->mutex` around the
 * work, as SQLite's own API functions do: the internal functions the cursors
 * call (the allocator, the decoder, the B-tree) expect it held. The mutex is
 * recursive, and NULL (a no-op) when the build or the open asks for none. A
 * cursor entry point looks its handle up once (`cursor_of`, or the compare a
 * `NISH_SQLITE_CURSOR_ENTRY` makes, with its miss), outside the mutex: the
 * tables are the thread's own, and the lookup reads nothing of SQLite's. The
 * work then gets the cursor, NULL for a handle that names none, which every
 * one of them answers as SQLITE_MISUSE. */
static sqlite3_mutex *conn_mutex(int32_t h) {
  nishsqlite_conn *c = conn_of(h);
  return c ? sqlite3_db_mutex(c->db) : NULL;
}

#define NISH_SQLITE_LOCKED(type, mutex, call) \
  sqlite3_mutex *mx_ = (mutex);               \
  sqlite3_mutex_enter(mx_);                   \
  type r_ = (call);                           \
  sqlite3_mutex_leave(mx_);                   \
  return r_

/* A cursor entry `name`, which runs `call` on the cursor `h` names (`cur`)
 * under its mutex. The handle used last is answered with one compare and
 * one load; any other takes the slot check inline (`cursor_slot`). Neither
 * makes a call, so an entry whose work is a leaf compare builds no frame. */
#define NISH_SQLITE_CURSOR_ENTRY(type, name, params, args, call)          \
  type name params {                                                      \
    nishsqlite_cursor *cur = cursor_of(h);                                \
    NISH_SQLITE_LOCKED(type, cur ? cur->mutex : NULL, call);              \
  }

int32_t nishsqlite_cursor_open(int32_t h, const char *name, const char *columns) {
  NISH_SQLITE_LOCKED(int32_t, conn_mutex(h), unlocked_cursor_open(h, name, columns));
}

/* The close looks its handle up as `cursor_of` does, not through the entry
 * macro: a close forgets the cached pair, so the next close is a miss, and
 * the miss's refresh and second run of the entry cost more than the lookup
 * (bench/sqlite open-close, 628 instructions an open and close with the
 * lookup, 670 with the macro). */
int32_t nishsqlite_cursor_close(int32_t h) {
  nishsqlite_cursor *cur = cursor_of(h);
  NISH_SQLITE_LOCKED(int32_t, cur ? cur->mutex : NULL, unlocked_cursor_close(cur, h));
}

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_first, (int32_t h), (h),
                         unlocked_cursor_first(cur))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_last, (int32_t h), (h),
                         unlocked_cursor_last(cur))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_next, (int32_t h), (h),
                         unlocked_cursor_next(cur))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_previous, (int32_t h), (h),
                         unlocked_cursor_previous(cur))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_seek_rowid, (int32_t h, int64_t rowid), (h, rowid),
                         unlocked_cursor_seek_rowid(cur, rowid))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_key_reset, (int32_t h), (h),
                         unlocked_key_reset(cur))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_key_i64, (int32_t h, int64_t v), (h, v),
                         unlocked_key_i64(cur, v))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_key_text, (int32_t h, const char *text), (h, text),
                         unlocked_key_text(cur, text))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_key_bytes, (int32_t h, const uint8_t *buf, uint64_t n, int32_t off, int32_t len), (h, buf, n, off, len),
                         unlocked_key_bytes(cur, buf, n, off, len))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_count_range, (int32_t h, int64_t lo, int64_t hi, uint64_t n), (h, lo, hi, n),
                         unlocked_cursor_count_range(cur, lo, hi, n))
NISH_SQLITE_CURSOR_ENTRY(int64_t, nishsqlite_cursor_count_at, (int32_t h, uint64_t i), (h, i),
                         unlocked_cursor_count_at(cur, i))
NISH_SQLITE_CURSOR_ENTRY(int64_t, nishsqlite_cursor_counts_into, (int32_t h, int32_t *out, uint64_t n), (h, out, n),
                         unlocked_cursor_counts_into(cur, out, n))
NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_seek, (int32_t h, int32_t op), (h, op),
                         unlocked_cursor_seek(cur, op))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_column_type, (int32_t h, int32_t n), (h, n),
                         unlocked_cursor_column_type(cur, n))

NISH_SQLITE_CURSOR_ENTRY(int64_t, nishsqlite_cursor_column_i64, (int32_t h, int32_t n), (h, n),
                         unlocked_cursor_column_i64(cur, n))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_column_into, (int32_t h, int32_t c, uint8_t *buf, uint64_t n, int32_t at), (h, c, buf, n, at),
                         unlocked_cursor_column_into(cur, c, buf, n, at))

/* `rowid` keeps its read inline in a speed build, as it was before
 * `step_rowid` became the read's second caller and clang outlined it: the
 * extra call measured about 2% on the bench's feed-cursor-walk. A size
 * build (wasm32, -Oz) keeps the one copy. The statement attribute needs
 * clang 18; an older clang, or one without C's `[[...]]`, builds the call. */
#if defined(__clang__) && __clang_major__ >= 18 && !defined(__OPTIMIZE_SIZE__)
#define NISH_INLINE_CALL [[clang::always_inline]]
#else
#define NISH_INLINE_CALL
#endif

/* As a NISH_SQLITE_CURSOR_ENTRY, spelled out for the statement attribute. */
int64_t nishsqlite_cursor_rowid(int32_t h) {
  nishsqlite_cursor *cur = cursor_of(h);
  sqlite3_mutex *mx = cur ? cur->mutex : NULL;
  sqlite3_mutex_enter(mx);
  int64_t r;
  NISH_INLINE_CALL r = unlocked_cursor_rowid(cur);
  sqlite3_mutex_leave(mx);
  return r;
}

NISH_SQLITE_CURSOR_ENTRY(int64_t, nishsqlite_cursor_next_rowid, (int32_t h), (h),
                         step_rowid(cur, unlocked_cursor_next(cur)))

NISH_SQLITE_CURSOR_ENTRY(int64_t, nishsqlite_cursor_previous_rowid, (int32_t h), (h),
                         step_rowid(cur, unlocked_cursor_previous(cur)))

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_step_status, (int32_t h), (h),
                         unlocked_step_status(cur))

/* readRow: reads a list of columns of the current row in one call. `io` holds
 * `n / 11` columns: first their indices, a little-endian u16 each, which it
 * leaves as they are, then a slot of 9 bytes per column, in order: the type
 * unlocked_cursor_column_type answers, then 8 bytes, a TEXT or BLOB
 * column's length, or the value unlocked_cursor_column_i64 answers for the
 * rest. No TEXT or BLOB is converted to a number. Each column's Mem is
 * found once, under the one lock the caller holds. The bytes of TEXT and
 * BLOB columns go to `text` in column order while they fit. Answers the
 * length they need, SQLITE_TOOBIG past INT32_MAX, or the code column_type
 * refuses the first bad column with, MISUSE with no row even for an empty
 * list; after a refusal, or a length over `ntext`, the caller reads nothing
 * from `io` or `text`. The slots are stored in the machine's order, which
 * is little-endian on every target the runtime builds for. Codes are
 * negated. */
#if defined(__BYTE_ORDER__) && __BYTE_ORDER__ != __ORDER_LITTLE_ENDIAN__
#error "readRow's slots are little-endian"
#endif
/* `column_value` for each listed column, with the checks it repeats per
 * column made once a row: the cursor's row, and its record's header, which
 * is read only when a listed column is a field of the record. Each column
 * answers what `column_value` would, in the same order, so the first refusal
 * is the one a column-by-column read would meet. */
static int32_t unlocked_cursor_read_row(nishsqlite_cursor *cur, uint8_t *io, uint64_t n, uint8_t *text, uint64_t ntext) {
  if (cur == NULL || !cur->has_row) return -SQLITE_MISUSE;
  uint64_t ncols = n / 11, need = 0;
  uint8_t *out = io + 2 * ncols;
  int read = 0;
  for (uint64_t k = 0; k < ncols; k++, out += 9) {
    int32_t c = io[2 * k] | (io[2 * k + 1] << 8);
    uint64_t v;
    int32_t type;
    if (c >= cur->ncol) return -SQLITE_RANGE;
    if (c == cur->alias) {
      if (sqlite3BtreeCursorHasMoved(cur->bt)) return -SQLITE_ABORT;
      v = (uint64_t)sqlite3BtreeIntegerKey(cur->bt);
      type = SQLITE_INTEGER;
    } else {
      if (!read) {
        int rc = row_of(cur);
        if (rc != SQLITE_OK) return -rc;
        read = 1;
      }
      if (c >= cur->nfields) return -SQLITE_SCHEMA;
      /* `need` can pass `ntext`: copy to the end of `text` at most. */
      uint64_t at = need < ntext ? need : ntext;
      type = field_value(cur, c, &v, 1, text + at, ntext - at);
      if (type == SQLITE_TEXT || type == SQLITE_BLOB) need += v;
    }
    out[0] = (uint8_t)type;
    memcpy(out + 1, &v, 8);
  }
  return need > INT32_MAX ? -SQLITE_TOOBIG : (int32_t)need;
}

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_read_row, (int32_t h, uint8_t *io, uint64_t n, uint8_t *text, uint64_t ntext), (h, io, n, text, ntext),
                         unlocked_cursor_read_row(cur, io, n, text, ntext))

/* Copies the current row's record, SQLite's record format whole (its header
 * of varints, then its fields' bytes), into `buf`, `n` its length, and
 * answers the record's length. A record longer than `n` copies nothing and
 * answers its length all the same, so the caller grows `buf` and asks again.
 * An index entry's record ends with its rowid; a table row's holds no
 * INTEGER PRIMARY KEY, which is the row's key (`rowid`). SQLITE_MISUSE with
 * no row, SQLITE_ABORT when the row has moved, SQLITE_CORRUPT for a record
 * longer than SQLite allows, negated. */
static int32_t unlocked_cursor_record(nishsqlite_cursor *cur, uint8_t *buf, uint64_t n) {
  if (cur == NULL || !cur->has_row) return -SQLITE_MISUSE;
  if (sqlite3BtreeCursorHasMoved(cur->bt)) return -SQLITE_ABORT;
  parsed_cell(cur->bt);
  u32 sz = cur->bt->info.nPayload; /* sqlite3BtreePayloadSize */
  if (sz > SQLITE_MAX_LENGTH) return -SQLITE_CORRUPT;
  if (sz > n) return (int32_t)sz;
  u32 amt = 0;
  const void *p = sqlite3BtreePayloadFetch(cur->bt, &amt);
  if (amt >= sz) {
    if (sz > 0) memcpy(buf, p, sz);
    return (int32_t)sz;
  }
  int rc = sqlite3BtreePayload(cur->bt, 0, sz, buf);
  return rc == SQLITE_OK ? (int32_t)sz : -rc;
}

NISH_SQLITE_CURSOR_ENTRY(int32_t, nishsqlite_cursor_record, (int32_t h, uint8_t *buf, uint64_t n), (h, buf, n),
                         unlocked_cursor_record(cur, buf, n))

/* withRecord: lends the current row's record in place, SQLite's record format
 * whole as `nishsqlite_cursor_record` copies it, as the thread's one window
 * (`nishsqlite_window`): the bytes on the cursor's page, or the cursor's own
 * copy (`record_of`) for a record that is not all on its page. The lend holds
 * the connection's mutex and hides the thread's handle tables until
 * `nishsqlite_cursor_give_back`, so nothing on the thread can move the
 * cursor, end its read or free its page while the window points into it:
 * every call that names a handle answers SQLITE_MISUSE, a second lend
 * among them. NULL on a refusal, its code for `nishsqlite_lend_code`:
 * SQLITE_MISUSE with no row, for a closed cursor or inside a lend,
 * SQLITE_ABORT when the row has moved, SQLITE_CORRUPT for a record longer
 * than SQLite allows, or what reading an overflow record answered. */
static int unlocked_cursor_lend(nishsqlite_cursor *cur) {
  if (cur == NULL || !cur->has_row) return SQLITE_MISUSE;
  if (sqlite3BtreeCursorHasMoved(cur->bt)) return SQLITE_ABORT;
  u32 sz = 0;
  const void *p = NULL;
  int rc = record_of(cur, &sz, &p);
  if (rc != SQLITE_OK) return rc;
  nishsqlite_window.len = sz;
  nishsqlite_window.cap = sz;
  nishsqlite_window.data = (char *)p;
  return SQLITE_OK;
}

/* The cursor lookup's cached pair, which `tables_show` puts back, so the
 * walk's next call on it hits the pair as it did before. */
static NISH_TLS int32_t nishsqlite_lent_h;
static NISH_TLS nishsqlite_cursor *nishsqlite_lent_cur;

/* Hides the thread's three tables until `tables_show`, so every handle names
 * nothing. The cached pair would still answer its cursor, so it is cleared
 * and kept for `tables_show`: while the tables are empty no lookup fills it
 * again, and no call gives its slot back. */
static void tables_hide(void) {
  nishsqlite_lending = 1;
  nishsqlite_hidden[0] = nishsqlite_dbs.len;
  nishsqlite_hidden[1] = nishsqlite_stmts.len;
  nishsqlite_hidden[2] = nishsqlite_cursors.len;
  nishsqlite_dbs.len = nishsqlite_stmts.len = nishsqlite_cursors.len = 0;
  nishsqlite_lent_h = nishsqlite_last_h;
  nishsqlite_lent_cur = nishsqlite_last_cur;
  cursor_forget();
}

static void tables_show(void) {
  nishsqlite_dbs.len = nishsqlite_hidden[0];
  nishsqlite_stmts.len = nishsqlite_hidden[1];
  nishsqlite_cursors.len = nishsqlite_hidden[2];
  nishsqlite_lending = 0;
  nishsqlite_last_h = nishsqlite_lent_h;
  nishsqlite_last_cur = nishsqlite_lent_cur;
}

nish_array *nishsqlite_cursor_lend(int32_t h) {
  nishsqlite_cursor *cur = cursor_of(h);
  sqlite3_mutex *mx = cur ? cur->mutex : NULL;
  sqlite3_mutex_enter(mx);
  int rc = unlocked_cursor_lend(cur);
  if (rc != SQLITE_OK) {
    sqlite3_mutex_leave(mx);
    nishsqlite_lend_rc = rc;
    return NULL;
  }
  nishsqlite_lend_mx = mx;
  tables_hide();
  return &nishsqlite_window;
}

/* The code the thread's last refused lend answered. */
int32_t nishsqlite_lend_code(void) { return nishsqlite_lend_rc; }

/* Ends the lend: empties the window, so a view the program kept reads as
 * empty, shows the tables again and leaves the mutex. SQLITE_MISUSE for a
 * window that is not the thread's lent one. */
int32_t nishsqlite_cursor_give_back(nish_array *window) {
  if (!nishsqlite_lending || window != &nishsqlite_window) return SQLITE_MISUSE;
  nishsqlite_window.len = 0;
  nishsqlite_window.cap = 0;
  nishsqlite_window.data = NULL;
  tables_show();
  sqlite3_mutex_leave(nishsqlite_lend_mx);
  return SQLITE_OK;
}

/* ---- SQL functions ------------------------------------------------------ */

/* A SQL function written in the program. SQLite is given `function_call`
 * below and the program's number for the function, never a function of the
 * program: `nishsqlite_step_with` lends the program's dispatcher for one step,
 * and with none lent a call is an error of the statement.
 *
 * While the dispatcher runs the thread's handle tables are hidden, as inside a
 * record's lend, so a step, a prepare or a close on any connection of the
 * thread answers SQLITE_MISUSE and SQLite is not entered again beneath its own
 * call. The dispatcher reaches the call's arguments and result by the call's
 * number, which names it only while it runs. */

typedef void (*nishsqlite_dispatcher)(int32_t call);

static NISH_TLS nishsqlite_dispatcher nishsqlite_dispatch;
static NISH_TLS sqlite3_context *nishsqlite_call_ctx; /* NULL when no call runs */
static NISH_TLS sqlite3_value **nishsqlite_call_argv;
static NISH_TLS int32_t nishsqlite_call_argc;
static NISH_TLS uint32_t nishsqlite_call_seq;

static void function_call(sqlite3_context *ctx, int argc, sqlite3_value **argv) {
  if (nishsqlite_dispatch == NULL) {
    sqlite3_result_error(ctx, "a statement that calls a function of the program needs stepWith", -1);
    return;
  }
  tables_hide();
  nishsqlite_call_ctx = ctx;
  nishsqlite_call_argc = argc;
  nishsqlite_call_argv = argv;
  nishsqlite_dispatch((int32_t)++nishsqlite_call_seq);
  nishsqlite_call_ctx = NULL;
  tables_show();
}

/* Registers `name` with `nargs` arguments, or any number for -1, as the
 * program's function `id`. SQLITE_DIRECTONLY always: a view, a trigger, a CHECK
 * or an index in a file the program did not write cannot call it.
 *
 * SQLite applies that to a CHECK, a generated column and an index only while it
 * parses the schema, and a later registration does not make it parse again. So
 * the parsed schemas are dropped here, and the next statement refuses one that
 * names the function. A statement that is running points into them: it makes
 * the registration SQLITE_BUSY. One that is prepared does too, so it is compiled
 * again when it is next stepped. A schema change the open transaction may yet
 * roll back stays noted, or its rollback would keep the schema read since. */
int32_t nishsqlite_create_function(int32_t h, int32_t id, const char *name, int32_t nargs,
                                   int32_t deterministic) {
  sqlite3 *db = db_of(h);
  if (db == NULL) return SQLITE_MISUSE;
  int flags = SQLITE_UTF8 | SQLITE_DIRECTONLY | (deterministic ? SQLITE_DETERMINISTIC : 0);
  sqlite3_mutex_enter(db->mutex);
  int rc;
  if (db->nVdbeActive > 0) {
    rc = SQLITE_BUSY;
    sqlite3ErrorWithMsg(db, rc, "unable to register a function due to active statements");
  } else {
    rc = sqlite3_create_function_v2(db, name, nargs, flags, (void *)(intptr_t)id, function_call, NULL,
                                    NULL, NULL);
    if (rc == SQLITE_OK) {
      u32 changed = db->mDbFlags & DBFLAG_SchemaChange;
      sqlite3ExpirePreparedStatements(db, 0);
      sqlite3ResetAllSchemasOfConnection(db);
      db->mDbFlags |= changed;
    }
  }
  sqlite3_mutex_leave(db->mutex);
  return rc;
}

/* `nishsqlite_step`, with `dispatch` lent to the functions the step calls. A
 * dispatcher that calls this again is refused by the hidden tables, and the
 * outer step's dispatcher is put back. */
int32_t nishsqlite_step_with(int32_t h, nishsqlite_dispatcher dispatch) {
  nishsqlite_dispatcher outer = nishsqlite_dispatch;
  nishsqlite_dispatch = dispatch;
  int32_t rc = nishsqlite_step(h);
  nishsqlite_dispatch = outer;
  return rc;
}

/* The running call, when `call` is its number; NULL otherwise. */
static inline sqlite3_context *call_of(int32_t call) {
  return (uint32_t)call == nishsqlite_call_seq ? nishsqlite_call_ctx : NULL;
}

/* Argument `i` of the running call; NULL for one that is not there. */
static sqlite3_value *arg_of(int32_t call, int32_t i) {
  return call_of(call) && i >= 0 && i < nishsqlite_call_argc ? nishsqlite_call_argv[i] : NULL;
}

/* These answer 0, SQLITE_NULL and NULL where there is no value, as the
 * column readers do. */
int32_t nishsqlite_call_function(int32_t call) {
  sqlite3_context *ctx = call_of(call);
  return ctx ? (int32_t)(intptr_t)sqlite3_user_data(ctx) : 0;
}

int32_t nishsqlite_arg_count(int32_t call) { return call_of(call) ? nishsqlite_call_argc : 0; }

int32_t nishsqlite_arg_type(int32_t call, int32_t i) {
  sqlite3_value *v = arg_of(call, i);
  return v ? sqlite3_value_type(v) : SQLITE_NULL;
}

int64_t nishsqlite_arg_i64(int32_t call, int32_t i) {
  sqlite3_value *v = arg_of(call, i);
  return v ? sqlite3_value_int64(v) : 0;
}

double nishsqlite_arg_f64(int32_t call, int32_t i) {
  sqlite3_value *v = arg_of(call, i);
  return v ? sqlite3_value_double(v) : 0.0;
}

const char *nishsqlite_arg_text(int32_t call, int32_t i) {
  sqlite3_value *v = arg_of(call, i);
  return v ? (const char *)sqlite3_value_text(v) : NULL;
}

/* Copies argument `i` into `buf` at `at` and answers its length, with
 * `nishsqlite_column_into`'s rules and refusals. */
int32_t nishsqlite_arg_into(int32_t call, int32_t i, uint8_t *buf, uint64_t n, int32_t at) {
  if (call_of(call) == NULL || at < 0 || (uint64_t)at > n) return -SQLITE_MISUSE;
  sqlite3_value *v = arg_of(call, i);
  if (v == NULL) return -SQLITE_RANGE;
  int type = sqlite3_value_type(v);
  const void *p = type == SQLITE_BLOB ? sqlite3_value_blob(v) : (const void *)sqlite3_value_text(v);
  if (p == NULL && type != SQLITE_NULL && type != SQLITE_BLOB) return -SQLITE_NOMEM;
  int32_t len = sqlite3_value_bytes(v);
  if (p != NULL && (uint64_t)len <= n - (uint64_t)at) memcpy(buf + at, p, (size_t)len);
  return len;
}

/* The call whose result may be set: `call` running, with no error set yet.
 * SQLite reads an error's text from the result, so a value set after one would
 * replace the message. A setter answers nothing, since one that fails has
 * failed the statement. */
static sqlite3_context *result_of(int32_t call) {
  sqlite3_context *ctx = call_of(call);
  return ctx && ctx->isError == 0 ? ctx : NULL;
}

void nishsqlite_result_i64(int32_t call, int64_t v) {
  sqlite3_context *ctx = result_of(call);
  if (ctx) sqlite3_result_int64(ctx, v);
}

void nishsqlite_result_f64(int32_t call, double v) {
  sqlite3_context *ctx = result_of(call);
  if (ctx) sqlite3_result_double(ctx, v);
}

void nishsqlite_result_null(int32_t call) {
  sqlite3_context *ctx = result_of(call);
  if (ctx) sqlite3_result_null(ctx);
}

void nishsqlite_result_text(int32_t call, const char *text) {
  sqlite3_context *ctx = result_of(call);
  if (ctx) sqlite3_result_text(ctx, text, -1, SQLITE_TRANSIENT);
}

/* Fails the statement with SQLITE_MISUSE, for a result the caller refused. */
void nishsqlite_result_misuse(int32_t call) {
  sqlite3_context *ctx = result_of(call);
  if (ctx) sqlite3_result_error_code(ctx, SQLITE_MISUSE);
}

/* `buf[off, off + len)` as text, or as a blob, with `nishsqlite_bind_bytes`'s
 * window; one outside the buffer is `nishsqlite_result_misuse`. */
void nishsqlite_result_bytes(int32_t call, const uint8_t *buf, uint64_t n, int32_t off, int32_t len,
                             int32_t blob) {
  if (off < 0 || len < 0 || (uint64_t)off + (uint64_t)len > n) {
    nishsqlite_result_misuse(call);
    return;
  }
  sqlite3_context *ctx = result_of(call);
  if (ctx == NULL) return;
  const void *p = len == 0 ? (const void *)"" : (const void *)(buf + off);
  if (blob) {
    sqlite3_result_blob(ctx, p, len, SQLITE_TRANSIENT);
  } else {
    sqlite3_result_text(ctx, (const char *)p, len, SQLITE_TRANSIENT);
  }
}

/* Fails the statement with `message` (SQLITE_ERROR). */
void nishsqlite_result_error(int32_t call, const char *message) {
  sqlite3_context *ctx = result_of(call);
  if (ctx) sqlite3_result_error(ctx, message, -1);
}
