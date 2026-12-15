/*
** A commit of 50 single-row inserts in WAL mode with synchronous=NORMAL,
** the write shape of one request on the HTTP+SQLite server.
**
** The file includes sqlite3.c, so one source builds every variant
** run.mjs asks for: `-I runtime/sqlite` reaches the vendored upstream,
** `-I build/bench/sqlite-wal/proto` a scratch copy with the prototype
** checksum spliced in, and `-I build/bench/sqlite-wal/count` with
** -DWAL_COUNT a scratch copy that counts checkpoint work.
**
**   commit time  <dir> <commits>  ns for <commits> commits, after a warm-up
**   commit wal   <dir> <commits>  FNV-1a of the -wal and db files before close
**   commit count <dir> <commits>  per-commit checkpoint, walIteratorInit,
**                                 walMergesort and walMerge counts (WAL_COUNT)
**
** The PRNG is seeded before the open, so the WAL salts, and with them every
** frame checksum, are the same in every build: `wal` output is comparable.
*/
#include "sqlite3.c"

#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>

#define ROWS_PER_COMMIT 50
#define WARM_COMMITS 200

static void die(sqlite3 *db, const char *what) {
  fprintf(stderr, "%s: %s\n", what, db ? sqlite3_errmsg(db) : "error");
  exit(1);
}

static void exec(sqlite3 *db, const char *sql) {
  if (sqlite3_exec(db, sql, 0, 0, 0) != SQLITE_OK) die(db, sql);
}

static sqlite3 *openFresh(const char *dir, char *path, size_t n) {
  sqlite3 *db = 0;
  snprintf(path, n, "%s/commit.db", dir);
  char side[4200];
  unlink(path);
  snprintf(side, sizeof side, "%s-wal", path);
  unlink(side);
  snprintf(side, sizeof side, "%s-shm", path);
  unlink(side);
  sqlite3_test_control(SQLITE_TESTCTRL_PRNG_SEED, 0x5eed, (sqlite3 *)0);
  if (sqlite3_open(path, &db) != SQLITE_OK) die(db, "open");
  exec(db, "PRAGMA journal_mode=WAL");
  exec(db, "PRAGMA synchronous=NORMAL");
  exec(db, "CREATE TABLE t(id INTEGER PRIMARY KEY, n INTEGER, s TEXT)");
  return db;
}

/* One commit: BEGIN, 50 single-row inserts, COMMIT. Row contents follow a
** fixed sequence so every build writes the same pages. */
static void commitOnce(sqlite3 *db, sqlite3_stmt *ins, sqlite3_stmt *begin,
                       sqlite3_stmt *end, unsigned *seq) {
  char s[64];
  if (sqlite3_step(begin) != SQLITE_DONE) die(db, "BEGIN");
  sqlite3_reset(begin);
  for (int i = 0; i < ROWS_PER_COMMIT; i++) {
    unsigned v = *seq = *seq * 1103515245u + 12345u;
    int len = snprintf(s, sizeof s, "row-%u-%08x-payload", v >> 8, v);
    sqlite3_bind_int64(ins, 1, (sqlite3_int64)(v & 0xffffff));
    sqlite3_bind_text(ins, 2, s, len, SQLITE_STATIC);
    if (sqlite3_step(ins) != SQLITE_DONE) die(db, "INSERT");
    sqlite3_reset(ins);
  }
  if (sqlite3_step(end) != SQLITE_DONE) die(db, "COMMIT");
  sqlite3_reset(end);
}

static void prepare(sqlite3 *db, sqlite3_stmt **ins, sqlite3_stmt **begin,
                    sqlite3_stmt **end) {
  if (sqlite3_prepare_v2(db, "INSERT INTO t(n, s) VALUES(?1, ?2)", -1, ins, 0)
          != SQLITE_OK
      || sqlite3_prepare_v2(db, "BEGIN", -1, begin, 0) != SQLITE_OK
      || sqlite3_prepare_v2(db, "COMMIT", -1, end, 0) != SQLITE_OK)
    die(db, "prepare");
}

static unsigned long long fnvFile(const char *path, long long *size) {
  unsigned long long h = 0xcbf29ce484222325ull;
  unsigned char buf[65536];
  int fd = open(path, O_RDONLY);
  *size = 0;
  if (fd < 0) return 0;
  ssize_t got;
  while ((got = read(fd, buf, sizeof buf)) > 0) {
    for (ssize_t i = 0; i < got; i++) h = (h ^ buf[i]) * 0x100000001b3ull;
    *size += got;
  }
  close(fd);
  return h;
}

static double nowNs(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return (double)t.tv_sec * 1e9 + (double)t.tv_nsec;
}

int main(int argc, char **argv) {
  if (argc != 4) {
    fprintf(stderr, "usage: commit time|wal|count <dir> <commits>\n");
    return 2;
  }
  const char *mode = argv[1];
  long commits = atol(argv[3]);
  char path[4096];
  sqlite3_stmt *ins, *begin, *end;
  unsigned seq = 1;
  sqlite3 *db = openFresh(argv[2], path, sizeof path);
  prepare(db, &ins, &begin, &end);

  if (strcmp(mode, "time") == 0) {
    for (int i = 0; i < WARM_COMMITS; i++) commitOnce(db, ins, begin, end, &seq);
    double t0 = nowNs();
    for (long i = 0; i < commits; i++) commitOnce(db, ins, begin, end, &seq);
    printf("ns %.0f\n", nowNs() - t0);
  } else if (strcmp(mode, "wal") == 0) {
    for (long i = 0; i < commits; i++) commitOnce(db, ins, begin, end, &seq);
    char side[4200];
    long long size;
    snprintf(side, sizeof side, "%s-wal", path);
    unsigned long long h = fnvFile(side, &size);
    printf("wal %016llx %lld\n", h, size);
    h = fnvFile(path, &size);
    printf("db %016llx %lld\n", h, size);
#ifdef WAL_COUNT
  } else if (strcmp(mode, "count") == 0) {
    /* Per-commit deltas of the counters the scratch copy adds. */
    struct WalCount prev = walCount, max = {0};
    long withCkpt = 0, mergeNoCkpt = 0;
    for (long i = 0; i < commits; i++) {
      commitOnce(db, ins, begin, end, &seq);
      struct WalCount d = {
          walCount.frames - prev.frames,
          walCount.checkpoints - prev.checkpoints,
          walCount.iteratorInits - prev.iteratorInits,
          walCount.mergesorts - prev.mergesorts,
          walCount.mergesortElems - prev.mergesortElems,
          walCount.merges - prev.merges,
          walCount.mergeElems - prev.mergeElems,
      };
      if (d.checkpoints) withCkpt++;
      else if (d.merges || d.mergesorts || d.iteratorInits) mergeNoCkpt++;
      if (d.frames > max.frames) max.frames = d.frames;
      if (d.merges > max.merges) max.merges = d.merges;
      if (d.mergeElems > max.mergeElems) max.mergeElems = d.mergeElems;
      prev = walCount;
    }
    printf("commits %ld\n", commits);
    printf("frames %llu max-per-commit %llu\n", walCount.frames, max.frames);
    printf("checkpoints %llu commits-with-checkpoint %ld\n",
           walCount.checkpoints, withCkpt);
    printf("walIteratorInit %llu\n", walCount.iteratorInits);
    printf("walMergesort %llu elements %llu\n", walCount.mergesorts,
           walCount.mergesortElems);
    printf("walMerge %llu elements %llu max-per-commit %llu "
           "max-elements-per-commit %llu\n",
           walCount.merges, walCount.mergeElems, max.merges, max.mergeElems);
    printf("sort-work-without-checkpoint %ld\n", mergeNoCkpt);
#endif
  } else {
    fprintf(stderr, "commit: unknown mode %s\n", mode);
    return 2;
  }
  sqlite3_finalize(ins);
  sqlite3_finalize(begin);
  sqlite3_finalize(end);
  sqlite3_close(db);
  return 0;
}
