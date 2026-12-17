/* main.ts's C side: the database, and the C twin of each Nish callback,
 * doing the same work through the same sinks (sink.c), so a Nish row less
 * its C row is the Nish entry's cost alone. */
#include <stddef.h>
#include <string.h>

typedef struct sqlite3 sqlite3;
int sqlite3_open(const char *filename, sqlite3 **db);
int sqlite3_close(sqlite3 *db);
int sqlite3_exec(sqlite3 *db, const char *sql, int (*cb)(void *, int, char **, char **), void *ctx,
                 char **errmsg);

void cb_sink_n(int n);
void cb_sink_pp(const char *a, const char *b);
void cb_sink_len(int n);

void *cb_bench_open(void) {
  sqlite3 *db = NULL;
  if (sqlite3_open(":memory:", &db) != 0) {
    sqlite3_close(db);
    return NULL;
  }
  return db;
}

int cb_bench_close(void *db) { return sqlite3_close((sqlite3 *)db); }

static int twin_scalar(void *ctx, int n, char **values, char **names) {
  (void)ctx;
  (void)values;
  (void)names;
  cb_sink_n(n);
  return 0;
}

static int twin_pair(void *ctx, int n, char **values, char **names) {
  (void)ctx;
  (void)n;
  (void)names;
  cb_sink_pp(values[0], values[1]);
  return 0;
}

static int twin_text(void *ctx, int n, char **values, char **names) {
  (void)ctx;
  (void)n;
  (void)names;
  cb_sink_len((int)strlen(values[1]));
  return 0;
}

int cb_bench_twin(void *db, const char *sql, int mode) {
  int (*cb)(void *, int, char **, char **) = mode == 0 ? twin_scalar : mode == 1 ? twin_pair : twin_text;
  return sqlite3_exec((sqlite3 *)db, sql, cb, NULL, NULL);
}
