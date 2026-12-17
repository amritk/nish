/* The pages of a large SQLite page cache on 2 MiB transparent huge pages
 * (runtime/sqlite/nish-sqlite.c, "The pages of a large page cache").
 *
 * One unit with the adapter, so the test reads the slab's own state. In
 * order, each step's failure named by its exit status and a line on stderr:
 *
 *  - a database with the default cache (2,000 KiB, under 2 MiB) engages no
 *    slab: its pages are the default allocator's, as before;
 *  - one with a 64 MiB cache engages one class, of pcache1's page
 *    allocation, and the pages it reads are served from slabs: slots in
 *    use, in 2 MiB-aligned chunks, each committed whole before it is
 *    advised MADV_HUGEPAGE, so no commit finds a page missing in an advised
 *    chunk (the fault that compacts memory under THP defrag `madvise`);
 *  - every row it wrote reads back the same as through the small cache;
 *  - sqlite3_malloc of the class's size is a slot, sqlite3_msize answers its
 *    size, a realloc past it moves the bytes out of the range, and any other
 *    size is never a slot;
 *  - closing the database frees every slot, and every chunk but the class's
 *    last is given back: at most 2 MiB of the range stays resident; a
 *    second large cache makes the given-back chunks again, each committed
 *    again before it is advised again;
 *  - with -DSQLITE_THREADSAFE=2, four threads, each with its own large-cache
 *    connection, write and read at once and every slot is freed after;
 *  - in a child whose THP is off (PR_SET_THP_DISABLE) the same work runs on
 *    4 KiB pages; in a child under a 64 GiB RLIMIT_AS the range is an eighth
 *    of it, 8 GiB, not 16; and in a child whose address space cannot hold
 *    the range (a 4 GiB RLIMIT_AS, all but 256 MiB of it taken) no slab is
 *    engaged and the work runs as before. The RLIMIT_AS children are left
 *    out under ASan, whose shadow memory no such limit leaves room for;
 *  - in a child under NISH_HUGE_PAGES=eager each chunk is advised before
 *    its header's write, so where THP is on its pages are huge at once;
 *    under NISH_HUGE_PAGES=0 no slab is engaged; and where a chunk's commit
 *    is refused it is never advised. Each runs the same rows.
 *
 * Exit 0 with "slots chunks huge_kb" on stdout. */

#include <stddef.h>
static int test_madvise(void *p, size_t len, int advice);
#define NSH_MADVISE(p, len, advice) test_madvise(p, len, advice)
#include "nish-sqlite.c"

#include <pthread.h>
#include <stdio.h>
#include <sys/prctl.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <unistd.h>

#define ROWS 20000

#if defined(__SANITIZE_ADDRESS__)
#define NSH_TEST_ASAN 1
#elif defined(__has_feature)
#if __has_feature(address_sanitizer)
#define NSH_TEST_ASAN 1
#endif
#endif
#ifndef NSH_TEST_ASAN
#define NSH_TEST_ASAN 0
#endif

/* Set, MADV_POPULATE_WRITE answers ENOMEM, as when memory is short. */
static int refuse_commit;
/* The commits of a chunk already advised MADV_HUGEPAGE, whose faults are
 * the ones that compact memory under THP defrag `madvise` (SQL-8). */
static int advised_faults;
/* The commits asked for, refused or not. */
static int commits;

/* 1 when the mapping holding `p` is advised MADV_HUGEPAGE (`hg` in its
 * VmFlags), 0 when not, -1 when /proc/self/smaps has none. */
static int advised_at(const void *p) {
  FILE *f = fopen("/proc/self/smaps", "r");
  if (!f) return -1;
  char line[512];
  int in = 0, found = -1;
  while (fgets(line, sizeof line, f)) {
    unsigned long lo, hi;
    if (sscanf(line, "%lx-%lx ", &lo, &hi) == 2) {
      in = lo <= (unsigned long)(uintptr_t)p && (unsigned long)(uintptr_t)p < hi;
      continue;
    }
    if (in && strncmp(line, "VmFlags:", 8) == 0) {
      found = strstr(line, " hg") != NULL;
      break;
    }
  }
  fclose(f);
  return found;
}

static int test_madvise(void *p, size_t len, int advice) {
  if (advice == MADV_POPULATE_WRITE) {
    commits++;
    if (refuse_commit) {
      errno = ENOMEM;
      return -1;
    }
    if (advised_at(p) == 1) advised_faults++;
  }
  return madvise(p, len, advice);
}

/* The mappings inside the slab's range advised MADV_HUGEPAGE, and in
 * `*short_` those of them not wholly resident. */
static int range_advised(int *short_) {
  FILE *f = fopen("/proc/self/smaps", "r");
  *short_ = 0;
  if (!f) return -1;
  char line[512];
  int in = 0, n = 0;
  long size = 0, rss = 0;
  while (fgets(line, sizeof line, f)) {
    unsigned long lo, hi;
    if (sscanf(line, "%lx-%lx ", &lo, &hi) == 2) {
      in = (uint8_t *)lo < nsh_hi && (uint8_t *)hi > nsh_lo;
      continue;
    }
    if (!in) continue;
    if (strncmp(line, "Size:", 5) == 0) size = strtol(line + 5, NULL, 10);
    if (strncmp(line, "Rss:", 4) == 0) rss = strtol(line + 4, NULL, 10);
    if (strncmp(line, "VmFlags:", 8) == 0 && strstr(line, " hg")) {
      n++;
      *short_ += rss < size;
    }
  }
  fclose(f);
  return n;
}

static int fail(int code, const char *what) {
  fprintf(stderr, "sqlite-huge-test: %s\n", what);
  return code;
}

/* `cache` as PRAGMA cache_size's value; writes ROWS rows, reads them back,
 * and answers their checksum, or 0 on any failure. The connection is left
 * open in `*out` when `out` is not NULL. */
static uint64_t work(const char *path, const char *cache, sqlite3 **out) {
  sqlite3 *db;
  if (sqlite3_open(path, &db) != SQLITE_OK) return 0;
  char sql[256];
  snprintf(sql, sizeof sql,
           "PRAGMA cache_size=%s; PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF;"
           "DROP TABLE IF EXISTS t; CREATE TABLE t(id INTEGER PRIMARY KEY, v TEXT);",
           cache);
  if (sqlite3_exec(db, sql, 0, 0, 0) != SQLITE_OK) return 0;
  sqlite3_stmt *ins, *sel;
  if (sqlite3_exec(db, "BEGIN", 0, 0, 0) != SQLITE_OK) return 0;
  if (sqlite3_prepare_v2(db, "INSERT INTO t(id, v) VALUES (?, ?)", -1, &ins, 0) != SQLITE_OK) return 0;
  char v[200];
  for (int i = 1; i <= ROWS; i++) {
    for (int k = 0; k < (int)sizeof v; k++) v[k] = (char)('a' + (i * 31 + k) % 26);
    sqlite3_bind_int(ins, 1, i);
    sqlite3_bind_text(ins, 2, v, (int)sizeof v, SQLITE_TRANSIENT);
    if (sqlite3_step(ins) != SQLITE_DONE) return 0;
    sqlite3_reset(ins);
  }
  sqlite3_finalize(ins);
  if (sqlite3_exec(db, "COMMIT", 0, 0, 0) != SQLITE_OK) return 0;
  if (sqlite3_prepare_v2(db, "SELECT v FROM t WHERE id = ?", -1, &sel, 0) != SQLITE_OK) return 0;
  uint64_t sum = 1;
  uint32_t x = 2463534242u;
  for (int i = 0; i < 4 * ROWS; i++) {
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    sqlite3_bind_int(sel, 1, (int)(x % ROWS) + 1);
    if (sqlite3_step(sel) != SQLITE_ROW) return 0;
    const unsigned char *t = sqlite3_column_text(sel, 0);
    for (int k = 0; k < sqlite3_column_bytes(sel, 0); k++) sum = sum * 31 + t[k];
    sqlite3_reset(sel);
  }
  sqlite3_finalize(sel);
  if (out) *out = db;
  else sqlite3_close(db);
  return sum;
}

/* Slots in use across the made chunks, and the chunks holding any. */
static uint32_t live_slots(uint32_t *chunks) {
  uint32_t n = 0, k = 0;
  for (uint8_t *c = nsh_lo; c && c < nsh_bump; c += NSH_HUGE) {
    nsh_chunk *h = (nsh_chunk *)(void *)c;
    n += h->live;
    k += h->live > 0;
  }
  if (chunks) *chunks = k;
  return n;
}

/* The kB of `field` (Rss, AnonHugePages) summed over the mappings of
 * /proc/self/smaps inside the slab's range. */
static long range_kb(const char *field) {
  FILE *f = fopen("/proc/self/smaps", "r");
  if (!f) return -1;
  char line[512];
  long kb = 0;
  int in = 0;
  size_t flen = strlen(field);
  while (fgets(line, sizeof line, f)) {
    unsigned long lo, hi;
    if (sscanf(line, "%lx-%lx ", &lo, &hi) == 2) {
      in = (uint8_t *)lo < nsh_hi && (uint8_t *)hi > nsh_lo;
      continue;
    }
    if (in && strncmp(line, field, flen) == 0 && line[flen] == ':') kb += strtol(line + flen + 1, NULL, 10);
  }
  fclose(f);
  return kb;
}

/* Whether an advised range may get huge pages: not when sysfs says `never`
 * or this process turned THP off without excepting advised ranges. */
static int thp_on(void) {
  int off = prctl(PR_GET_THP_DISABLE, 0, 0, 0, 0);
  if (off > 0 && !(off & 2)) return 0;
  FILE *f = fopen("/sys/kernel/mm/transparent_hugepage/enabled", "r");
  if (!f) return 0;
  char b[128] = {0};
  size_t n = fread(b, 1, sizeof b - 1, f);
  fclose(f);
  return n > 0 && !strstr(b, "[never]");
}

#if SQLITE_THREADSAFE
static const char *thread_dir;
static void *thread_work(void *arg) {
  char path[512];
  snprintf(path, sizeof path, "%s.t%d", thread_dir, (int)(intptr_t)arg);
  return (void *)(uintptr_t)(work(path, "-65536", NULL) != 0);
}
#endif

int main(int argc, char **argv) {
  if (argc != 2) return fail(2, "usage: sqlite-huge-test <db path>");
  const char *path = argv[1];

  /* A child under a 64 GiB address-space limit: the range is an eighth of
   * it, and the work runs on slabs. Not under ASan, whose shadow memory no
   * such limit leaves room for. */
  pid_t kid = NSH_TEST_ASAN ? -2 : fork();
  if (kid == 0) {
    struct rlimit rl = {(rlim_t)64 << 30, (rlim_t)64 << 30};
    if (setrlimit(RLIMIT_AS, &rl) != 0) _exit(10);
    char p2[512];
    snprintf(p2, sizeof p2, "%s.cap", path);
    sqlite3 *db = NULL;
    if (work(p2, "-65536", &db) == 0) _exit(11);
    if (nsh_ncls != 1 || nsh_lo == NULL || live_slots(NULL) == 0) _exit(12);
    if ((size_t)(nsh_hi - nsh_lo) != (size_t)8 << 30) _exit(13);
    sqlite3_close(db);
    _exit(0);
  }
  int st = 0;
  if (kid != -2 && (kid < 0 || waitpid(kid, &st, 0) != kid || !WIFEXITED(st) || WEXITSTATUS(st) != 0)) {
    fprintf(stderr, "sqlite-huge-test: the 64 GiB RLIMIT_AS child exited %d\n", WIFEXITED(st) ? WEXITSTATUS(st) : -1);
    return fail(3, "under a 64 GiB address-space limit, the range was not an eighth of it on slabs");
  }

  /* A child whose address space cannot hold the range: a 4 GiB limit, whose
   * eighth is 512 MiB, with all but 256 MiB of it taken first. No slab,
   * same rows. */
  kid = NSH_TEST_ASAN ? -2 : fork();
  if (kid == 0) {
    struct rlimit rl = {(rlim_t)4 << 30, (rlim_t)4 << 30};
    if (setrlimit(RLIMIT_AS, &rl) != 0) _exit(10);
    enum { PIECE = 64 << 20 };
    void *taken[64];
    int ntaken = 0;
    while (ntaken < 64) {
      void *m = mmap(NULL, PIECE, PROT_NONE, MAP_PRIVATE | MAP_ANONYMOUS | MAP_NORESERVE, -1, 0);
      if (m == MAP_FAILED) break;
      taken[ntaken++] = m;
    }
    if (ntaken < 8 || ntaken == 64) _exit(14);
    for (int i = 0; i < 4; i++) munmap(taken[--ntaken], PIECE);
    char p2[512];
    snprintf(p2, sizeof p2, "%s.as", path);
    if (work(p2, "-65536", NULL) == 0) _exit(11);
    _exit(nsh_ncls == 0 && nsh_lo == NULL ? 0 : 12);
  }
  if (kid != -2 && (kid < 0 || waitpid(kid, &st, 0) != kid || !WIFEXITED(st) || WEXITSTATUS(st) != 0)) {
    fprintf(stderr, "sqlite-huge-test: the 4 GiB RLIMIT_AS child exited %d\n", WIFEXITED(st) ? WEXITSTATUS(st) : -1);
    return fail(3, "with the range out of reach, the work did not run on the default allocator");
  }

  /* A child whose THP is off: the slabs on 4 KiB pages, the same rows. */
  kid = fork();
  if (kid == 0) {
    if (prctl(PR_SET_THP_DISABLE, 1, 0, 0, 0) != 0) _exit(0);
    char p2[512];
    snprintf(p2, sizeof p2, "%s.off", path);
    sqlite3 *db = NULL;
    if (work(p2, "-65536", &db) == 0) _exit(21);
    if (nsh_ncls != 1 || live_slots(NULL) == 0) _exit(22);
    if (range_kb("AnonHugePages") != 0) _exit(23);
    sqlite3_close(db);
    _exit(0);
  }
  if (kid < 0 || waitpid(kid, &st, 0) != kid || !WIFEXITED(st) || WEXITSTATUS(st) != 0) {
    fprintf(stderr, "sqlite-huge-test: the THP-off child exited %d\n", WIFEXITED(st) ? WEXITSTATUS(st) : -1);
    return fail(4, "with THP off, the work did not run on 4 KiB slabs");
  }

  /* NISH_HUGE_PAGES=eager: each chunk advised, so its header's write faults
   * its huge page in at once where THP is on. */
  kid = fork();
  if (kid == 0) {
    setenv("NISH_HUGE_PAGES", "eager", 1);
    char p2[512];
    snprintf(p2, sizeof p2, "%s.eager", path);
    sqlite3 *db = NULL;
    if (work(p2, "-65536", &db) == 0) _exit(31);
    int unfilled = 0;
    if (nsh_ncls != 1 || live_slots(NULL) == 0 || commits != 0 || range_advised(&unfilled) < 1) _exit(32);
    if (thp_on() && range_kb("AnonHugePages") < 2048) _exit(33);
    sqlite3_close(db);
    _exit(0);
  }
  if (kid < 0 || waitpid(kid, &st, 0) != kid || !WIFEXITED(st) || WEXITSTATUS(st) != 0) {
    fprintf(stderr, "sqlite-huge-test: the NISH_HUGE_PAGES=eager child exited %d\n", WIFEXITED(st) ? WEXITSTATUS(st) : -1);
    return fail(4, "with NISH_HUGE_PAGES=eager, the slabs were not on huge pages where THP is on");
  }

  /* NISH_HUGE_PAGES=0: no slab, the same rows; and a chunk whose commit is
   * refused is never advised, the same rows. */
  for (int mode = 0; mode < 2; mode++) {
    kid = fork();
    if (kid == 0) {
      if (mode == 0) setenv("NISH_HUGE_PAGES", "0", 1);
      refuse_commit = mode == 1;
      char p2[512];
      snprintf(p2, sizeof p2, "%s.m%d", path, mode);
      sqlite3 *db = NULL;
      if (work(p2, "-65536", &db) == 0) _exit(41);
      int unfilled = 0;
      if (mode == 0 && (nsh_ncls != 0 || nsh_lo != NULL)) _exit(42);
      if (mode == 1 && (nsh_ncls != 1 || live_slots(NULL) == 0 || range_advised(&unfilled) != 0)) _exit(43);
      sqlite3_close(db);
      _exit(0);
    }
    if (kid < 0 || waitpid(kid, &st, 0) != kid || !WIFEXITED(st) || WEXITSTATUS(st) != 0) {
      fprintf(stderr, "sqlite-huge-test: the %s child exited %d\n", mode == 0 ? "NISH_HUGE_PAGES=0" : "refused-commit",
              WIFEXITED(st) ? WEXITSTATUS(st) : -1);
      return fail(4, mode == 0 ? "with NISH_HUGE_PAGES=0, a slab was engaged" : "a chunk whose commit was refused was advised");
    }
  }

  /* The default cache engages nothing. */
  uint64_t small = work(path, "-2000", NULL);
  if (small == 0) return fail(5, "the default-cache work failed");
  if (nsh_ncls != 0 || nsh_lo != NULL) return fail(6, "a default cache engaged a slab");

  /* A 64 MiB cache: one class, its pages in slots. */
  sqlite3 *db = NULL;
  uint64_t big = work(path, "-65536", &db);
  if (big == 0) return fail(7, "the large-cache work failed");
  if (big != small) return fail(8, "the large-cache rows read back differently");
  if (nsh_ncls != 1) return fail(9, "a 64 MiB cache did not engage one class");
  if (((uintptr_t)nsh_lo & (NSH_HUGE - 1)) != 0) return fail(10, "the range is not 2 MiB-aligned");
  uint32_t chunks = 0;
  uint32_t slots = live_slots(&chunks);
  if (slots < 900) return fail(11, "the large cache's pages are not in slots");
  long huge = range_kb("AnonHugePages");
  /* Every chunk committed whole before it was advised: no page of an
   * advised chunk is left to fault in while the cache fills. */
  int unfilled = 0;
  if (range_advised(&unfilled) < 1 || unfilled != 0 || advised_faults != 0)
    return fail(12, "a chunk was advised before it was committed whole");

  /* The allocator's own answers. */
  int n = nsh_cls[0].n;
  void *p = sqlite3_malloc(n);
  if (!nsh_mine(p) || sqlite3_msize(p) != (sqlite3_uint64)n) return fail(13, "a call of the class's size was not a slot of that size");
  memset(p, 0x5a, (size_t)n);
  void *q = sqlite3_realloc(p, 2 * n);
  if (!q || nsh_mine(q) || ((unsigned char *)q)[n - 1] != 0x5a) return fail(14, "a realloc past a slot did not move its bytes out");
  sqlite3_free(q);
  void *r = sqlite3_malloc(n + 8);
  if (!r || nsh_mine(r)) return fail(15, "a call of another size was a slot");
  sqlite3_free(r);

  /* Closed: every slot freed, every chunk but one given back. */
  sqlite3_close(db);
  if (live_slots(NULL) != 0) return fail(16, "a closed cache left slots in use");
  if (range_kb("Rss") > 2048) return fail(17, "a closed cache left more than one chunk resident");

  /* Opened again: the chunks given back are made again, and each is
   * committed again before it is advised again. */
  if (work(path, "-65536", NULL) != small) return fail(21, "the second large-cache work read back differently");
  if (advised_faults != 0) return fail(22, "a chunk given back was faulted in again while advised");

#if SQLITE_THREADSAFE
  thread_dir = path;
  pthread_t t[4];
  for (int i = 0; i < 4; i++)
    if (pthread_create(&t[i], NULL, thread_work, (void *)(intptr_t)i) != 0) return fail(18, "pthread_create");
  for (int i = 0; i < 4; i++) {
    void *ok = NULL;
    pthread_join(t[i], &ok);
    if (!ok) return fail(19, "a thread's large-cache work failed");
  }
  if (live_slots(NULL) != 0) return fail(20, "four threads' closed caches left slots in use");
#endif
  printf("%u %u %ld\n", slots, chunks, huge);
  return 0;
}
