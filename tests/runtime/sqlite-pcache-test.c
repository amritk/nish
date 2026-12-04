/* The page cache nish-sqlite.c installs passes a truncate on only when there
 * are pages to drop, and its bound on the cache's keys comes back down to the
 * database's end after B-tree splits (runtime/sqlite/nish-sqlite.c, "SQLite's
 * page cache, pcache1, behind a wrapper").
 *
 * One unit with the adapter, as the adapter is one unit with the amalgamation,
 * so the test reads the adapter's own handle and slips a recording layer
 * between the adapter and the default cache. The layer keeps which page holds
 * each key, learned only through the default cache's public methods. The test
 * writes keys in random order to an index, so splits hand out page numbers out
 * of order and swap them through the lock-byte page's key, and every tenth
 * transaction grows the database and rolls back, so truncates with pages to
 * drop happen too. After every truncate no key at or above its limit may be
 * left (a skipped truncate that should have dropped a page fails here); a
 * commit's truncate, which has nothing to drop, must not reach pcache1 (there
 * it would scan the whole table after a split); and after every transaction
 * the adapter's bound must cover every key and may not pass the database's
 * last page. After every fetch and rekey the key the page took must be at or
 * under `below` unless it is the parked page's, and with none parked `below`
 * must equal `bound`: a fetch takes the adapter's call only above `below`, so
 * a raise of `below` it skipped would fail here ("raised" counts the fetches
 * that land between `below` and `bound`, beside the parked page). Exit 0 with
 * "parks skipped dropped raised" on stdout, each above zero or the test proved
 * nothing; any other exit names the step that failed. */

#include "nish-sqlite.c"

#include <stdio.h>

#define KEYS (1u << 19) /* above the lock-byte page's key at 4 KiB pages */

typedef struct recorded {
  sqlite3_pcache *base;
  sqlite3_pcache_page *at[KEYS]; /* the page holding each key, NULL for none */
  int count;
} recorded;

static sqlite3_pcache_methods2 below; /* the default cache's methods */
static recorded *caches[8];
static nishsqlite_pcache *handles[8]; /* the adapter's handles, as SQLite sees them */
static sqlite3_pcache_methods2 adapter;
static int parks, skipped, dropped, raised, failed;
static int committing; /* inside a COMMIT, whose truncate never has pages to drop */

static void fail(int step) {
  if (!failed) failed = step;
}

static recorded *find(sqlite3_pcache *base) {
  for (int i = 0; i < 8; i++) {
    if (caches[i] != NULL && caches[i]->base == base) return caches[i];
  }
  fail(20);
  return NULL;
}

static void hold(recorded *r, unsigned int key, sqlite3_pcache_page *page) {
  if (r == NULL) return;
  if (key >= KEYS) {
    fail(21);
    return;
  }
  if (r->at[key] == NULL && page != NULL) r->count++;
  if (r->at[key] != NULL && page == NULL) r->count--;
  r->at[key] = page;
}

static unsigned int highest(recorded *r) {
  for (unsigned int key = KEYS - 1; key > 0; key--) {
    if (r->at[key] != NULL) return key;
  }
  return 0;
}

/* The recording layer, under the adapter. */
static sqlite3_pcache *rec_create(int size, int extra, int purgeable) {
  sqlite3_pcache *base = below.xCreate(size, extra, purgeable);
  if (base == NULL) return NULL;
  for (int i = 0; i < 8; i++) {
    if (caches[i] == NULL) {
      caches[i] = calloc(1, sizeof(recorded));
      if (caches[i] != NULL) caches[i]->base = base;
      return base;
    }
  }
  fail(22);
  return base;
}

static sqlite3_pcache_page *rec_fetch(sqlite3_pcache *p, unsigned int key, int create) {
  sqlite3_pcache_page *page = below.xFetch(p, key, create);
  if (page != NULL) {
    recorded *r = find(p);
    hold(r, key, page);
    /* A page pcache1 recycled from another key left that key. */
    if (r != NULL && r->count != below.xPagecount(p)) {
      for (unsigned int k = 1; k < KEYS; k++) {
        if (k != key && r->at[k] == page) hold(r, k, NULL);
      }
    }
  }
  return page;
}

static void rec_unpin(sqlite3_pcache *p, sqlite3_pcache_page *page, int discard) {
  if (discard) {
    recorded *r = find(p);
    for (unsigned int k = 1; r != NULL && k < KEYS; k++) {
      if (r->at[k] == page) hold(r, k, NULL);
    }
  }
  below.xUnpin(p, page, discard);
}

static void rec_rekey(sqlite3_pcache *p, sqlite3_pcache_page *page, unsigned int from, unsigned int to) {
  below.xRekey(p, page, from, to);
  recorded *r = find(p);
  hold(r, from, NULL);
  hold(r, to, page);
}

static void rec_truncate(sqlite3_pcache *p, unsigned int limit) {
  recorded *r = find(p);
  int before = r != NULL ? r->count : 0;
  below.xTruncate(p, limit);
  for (unsigned int key = limit; r != NULL && key < KEYS; key++) hold(r, key, NULL);
  if (r != NULL && r->count < before) dropped++;
}

static void rec_shrink(sqlite3_pcache *p) {
  (void)p;
  fail(24); /* would drop pages this layer can't see */
}

static void rec_destroy(sqlite3_pcache *p) {
  for (int i = 0; i < 8; i++) {
    if (caches[i] != NULL && caches[i]->base == p) {
      free(caches[i]);
      caches[i] = NULL;
    }
  }
  below.xDestroy(p);
}

/* Over the adapter: count parks and skips, and check every truncate. */
static sqlite3_pcache *over_create(int size, int extra, int purgeable) {
  sqlite3_pcache *p = adapter.xCreate(size, extra, purgeable);
  for (int i = 0; p != NULL && i < 8; i++) {
    if (handles[i] == NULL) {
      handles[i] = (nishsqlite_pcache *)p;
      return p;
    }
  }
  if (p != NULL) fail(22);
  return p;
}

/* The page now at `key` is the parked one or at or under `below`, and with
 * none parked `below` is `bound`. */
static void took(nishsqlite_pcache *c, unsigned int key) {
  if (key > c->bound) fail(26);
  if (key != c->parked && key > c->below) fail(27);
  if (c->parked == 0 && c->below != c->bound) fail(28);
}

static sqlite3_pcache_page *over_fetch(sqlite3_pcache *p, unsigned int key, int create) {
  nishsqlite_pcache *c = (nishsqlite_pcache *)p;
  if (c->parked != 0 && key != c->parked && key > c->below && key <= c->bound) raised++;
  sqlite3_pcache_page *page = adapter.xFetch(p, key, create);
  if (page != NULL) took(c, key);
  return page;
}

static void over_rekey(sqlite3_pcache *p, sqlite3_pcache_page *page, unsigned int from, unsigned int to) {
  if (to > ((nishsqlite_pcache *)p)->bound) parks++;
  adapter.xRekey(p, page, from, to);
  took((nishsqlite_pcache *)p, to);
}

static void over_truncate(sqlite3_pcache *p, unsigned int limit) {
  nishsqlite_pcache *c = (nishsqlite_pcache *)p;
  recorded *r = find(c->base);
  if (limit > c->bound) {
    skipped++;
  } else if (committing && r != NULL && highest(r) < limit) {
    fail(25); /* passed on to pcache1, which may scan its whole table, for nothing */
  }
  adapter.xTruncate(p, limit);
  if (r != NULL && highest(r) >= limit) fail(23);
  if (c->parked == 0 && c->below != c->bound) fail(28);
}

static void over_destroy(sqlite3_pcache *p) {
  for (int i = 0; i < 8; i++) {
    if (handles[i] == (nishsqlite_pcache *)p) handles[i] = NULL;
  }
  adapter.xDestroy(p);
}

static long long one(sqlite3 *db, const char *sql) {
  sqlite3_stmt *st = NULL;
  long long n = -1;
  if (sqlite3_prepare_v2(db, sql, -1, &st, NULL) == SQLITE_OK && sqlite3_step(st) == SQLITE_ROW) {
    n = sqlite3_column_int64(st, 0);
  }
  sqlite3_finalize(st);
  return n;
}

/* Every live handle's bound against its recorded keys and the main
 * database's last page, and the recorded keys against the default cache's
 * own page count. */
static int check(sqlite3 *db) {
  unsigned int last = (unsigned int)one(db, "PRAGMA page_count");
  for (int i = 0; i < 8; i++) {
    nishsqlite_pcache *c = handles[i];
    if (c == NULL) continue;
    recorded *r = find(c->base);
    if (r == NULL) return 15;
    if (r->count != below.xPagecount(c->base)) return 16;
    if (c->bound < highest(r)) return 17;
    if (c->bound > last) {
      fprintf(stderr, "bound %u past the last page %u\n", c->bound, last);
      return 10;
    }
  }
  return 0;
}

int main(int argc, char **argv) {
  if (argc != 2) return 2;
  /* Before SQLite starts, as the adapter's own install is. */
  if (sqlite3_config(SQLITE_CONFIG_GETPCACHE2, &adapter) != SQLITE_OK || adapter.xRekey != nishsqlite_pcache_rekey) {
    return 13;
  }
  below = nishsqlite_pcache_base;
  nishsqlite_pcache_base.xCreate = rec_create;
  nishsqlite_pcache_base.xFetch = rec_fetch;
  nishsqlite_pcache_base.xUnpin = rec_unpin;
  nishsqlite_pcache_base.xRekey = rec_rekey;
  nishsqlite_pcache_base.xTruncate = rec_truncate;
  nishsqlite_pcache_base.xShrink = rec_shrink;
  nishsqlite_pcache_base.xDestroy = rec_destroy;
  static sqlite3_pcache_methods2 over;
  over = adapter;
  over.xCreate = over_create;
  over.xFetch = over_fetch;
  over.xRekey = over_rekey;
  over.xTruncate = over_truncate;
  over.xDestroy = over_destroy;
  if (sqlite3_config(SQLITE_CONFIG_PCACHE2, &over) != SQLITE_OK) return 14;
  sqlite3 *db = NULL;
  if (sqlite3_open(argv[1], &db) != SQLITE_OK) return 3;
  if (sqlite3_exec(db,
                   "PRAGMA journal_mode=WAL; PRAGMA cache_size=-65536;"
                   "CREATE TABLE t(k BLOB); CREATE INDEX t_k ON t(k);",
                   NULL, NULL, NULL) != SQLITE_OK) {
    return 4;
  }
  sqlite3_stmt *ins = NULL;
  if (sqlite3_prepare_v2(db, "INSERT INTO t(k) VALUES (randomblob(48))", -1, &ins, NULL) != SQLITE_OK) return 5;
  long long kept = 0;
  for (int txn = 0; txn < 400; txn++) {
    int undo = txn % 10 == 9;
    int n = undo ? 2000 : 50;
    if (sqlite3_exec(db, "BEGIN", NULL, NULL, NULL) != SQLITE_OK) return 6;
    for (int row = 0; row < n; row++) {
      if (sqlite3_step(ins) != SQLITE_DONE || sqlite3_reset(ins) != SQLITE_OK) return 7;
    }
    committing = !undo;
    if (sqlite3_exec(db, undo ? "ROLLBACK" : "COMMIT", NULL, NULL, NULL) != SQLITE_OK) return 9;
    committing = 0;
    if (!undo) kept += n;
    int bad = failed ? failed : check(db);
    if (bad) {
      fprintf(stderr, "transaction %d: step %d\n", txn, bad);
      return bad;
    }
    if (one(db, "SELECT count(*) FROM t") != kept) return 18;
  }
  sqlite3_finalize(ins);
  sqlite3_stmt *st = NULL;
  if (sqlite3_prepare_v2(db, "PRAGMA integrity_check", -1, &st, NULL) != SQLITE_OK || sqlite3_step(st) != SQLITE_ROW ||
      strcmp((const char *)sqlite3_column_text(st, 0), "ok") != 0) {
    return 19;
  }
  sqlite3_finalize(st);
  if (sqlite3_close(db) != SQLITE_OK) return 11;
  printf("%d %d %d %d\n", parks, skipped, dropped, raised);
  return parks > 0 && skipped > 0 && dropped > 0 && raised > 0 ? 0 : 12;
}
