/* How many pages a cursor's reads ask SQLite's pager for, counted with
 * sqlite3_db_status's CACHE_HIT and CACHE_MISS: every sqlite3PagerGet is one
 * or the other. One unit with the adapter, as the adapter is one unit with the
 * amalgamation, so the test reads the connection behind its handle. The
 * database is :memory:, so the counts are those of the page cache path: a file
 * database read through mmap fetches its pages above page 1 with
 * getPageMMap, which bumps neither count.
 *
 * - nishsqlite_begin_read asks for one page: page 1, which taking the read
 *   lock reads. A read of the schema table through a cursor asked for it a
 *   second time.
 * - nishsqlite_cursor_seek_rowid to the row before the cursor's, within a
 *   leaf, asks for none: it steps back. A descent from the root asked for one
 *   page per level below it.
 * - Where the row before is not the one sought (a gap, or the table's first
 *   row) the seek still answers as a full one does, and a walk down every
 *   rowid with a gap in it finds each row that is there.
 * - The worst case at a leaf's edge: a gap just before the first row of a
 *   leaf. The step back moves onto the leaf before and misses; the cursor then
 *   stands on the row before the one sought, so SQLite's own seek steps
 *   forward onto the first leaf again before it descends. The seek asks for
 *   exactly two pages more than a descent alone.
 *
 * Exits 12 to 15 pin answers, not fetches: the first row and rowid 0 answer
 * as a full seek does. Exit 0 with "levels" on stdout, the depth the walk
 * proved it saved, above one or the test proved nothing; any other exit names
 * the step that failed. */

#include "nish-sqlite.c"

#include <stdio.h>

#define ROWS 20000
#define GAP 15000 /* deleted, so the walk down meets a gap */

/* The first row of a leaf whose parent holds a leaf before it, so a step back
 * from it moves onto a sibling: found from the cursor's page stack, which the
 * test reads and never writes. 0 when none is found. */
static int64_t leaf_edge(int32_t db) {
  int64_t edge = 0;
  if (nishsqlite_begin_read(db) != 0) return 0;
  int32_t c = nishsqlite_cursor_open(db, "t", "a,b");
  for (int64_t r = ROWS - 100; c > 0 && edge == 0 && r > GAP + 100; r--) {
    BtCursor *bt = cursor_of(c)->bt;
    if (nishsqlite_cursor_seek_rowid(c, r) == 1 && bt->ix == 0 && bt->iPage > 0 && bt->aiIdx[bt->iPage - 1] > 0) edge = r;
  }
  if (c <= 0 || nishsqlite_cursor_close(c) != 0) edge = 0;
  return nishsqlite_end_read(db) == 0 ? edge : 0;
}

static int64_t fetches(int32_t h) {
  int hit = 0, miss = 0, high = 0;
  sqlite3 *db = conn_of(h)->db;
  if (sqlite3_db_status(db, SQLITE_DBSTATUS_CACHE_HIT, &hit, &high, 0) != SQLITE_OK) return -1;
  if (sqlite3_db_status(db, SQLITE_DBSTATUS_CACHE_MISS, &miss, &high, 0) != SQLITE_OK) return -1;
  return (int64_t)hit + miss;
}

int main(void) {
  int32_t db = nishsqlite_open(":memory:", 6, 0);
  if (db <= 0) return 2;
  if (nishsqlite_exec(db, "CREATE TABLE t (a INTEGER, b TEXT);"
      " WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 20000)"
      " INSERT INTO t SELECT x, printf('%0100d', x) FROM c;"
      " DELETE FROM t WHERE rowid = 15000") != 0) return 3;
  /* A second gap, the row just before a leaf's first: one row fewer in the
   * leaf before leaves the tree's shape as it was, which exit 18 checks. */
  int64_t edge = leaf_edge(db);
  char del[64];
  snprintf(del, sizeof del, "DELETE FROM t WHERE rowid = %lld", (long long)(edge - 1));
  if (edge == 0 || nishsqlite_exec(db, del) != 0) return 3;

  int64_t before = fetches(db);
  if (nishsqlite_begin_read(db) != 0) return 4;
  if (fetches(db) - before != 1) return 5;

  int32_t c = nishsqlite_cursor_open(db, "t", "a,b");
  if (c <= 0) return 6;

  /* A seek from nowhere descends from the root: its fetches are the levels. */
  before = fetches(db);
  if (nishsqlite_cursor_seek_rowid(c, ROWS) != 1) return 7;
  int64_t levels = fetches(db) - before;
  if (levels < 2) return 8;

  /* Down every rowid: each is found but the gap, and its row is its own. A
   * step within a leaf asks for nothing, so the whole walk asks for far fewer
   * pages than one descent per row, and most steps ask for none. */
  int64_t walk = 0, free = 0;
  for (int64_t r = ROWS - 1; r >= 1; r--) {
    before = fetches(db);
    int32_t at = nishsqlite_cursor_seek_rowid(c, r);
    int64_t cost = fetches(db) - before;
    walk += cost;
    free += cost == 0;
    if (at != (r != GAP && r != edge - 1)) return 9;
    if (at == 1 && (nishsqlite_cursor_rowid(c) != r || nishsqlite_cursor_column_i64(c, 0) != r)) return 10;
  }
  if (free * 2 < ROWS || walk * 4 > (int64_t)(ROWS - 1) * (levels - 1)) return 11;

  /* The row before the first is none: the cursor seeks rowid 0, finds no row,
   * and a seek after it still lands. */
  if (nishsqlite_cursor_seek_rowid(c, 1) != 1) return 12;
  if (nishsqlite_cursor_seek_rowid(c, 0) != 0) return 13;
  if (nishsqlite_cursor_seek_rowid(c, 2) != 1 || nishsqlite_cursor_rowid(c) != 2) return 14;
  if (nishsqlite_cursor_seek_rowid(c, 1) != 1 || nishsqlite_cursor_rowid(c) != 1) return 15;

  /* From the leaf's first row to the gap before it: the step back moves onto
   * the leaf before and misses, SQLite's seek steps forward onto the first
   * leaf again, then descends from the root the cursor holds. That is two
   * pages more than the descent alone, measured from the same row to a row in
   * another leaf. */
  BtCursor *bt = cursor_of(c)->bt;
  if (nishsqlite_cursor_seek_rowid(c, edge) != 1 || bt->ix != 0 || bt->iPage == 0 || bt->aiIdx[bt->iPage - 1] == 0) return 18;
  before = fetches(db);
  if (nishsqlite_cursor_seek_rowid(c, edge - 1) != 0) return 19;
  int64_t worst = fetches(db) - before;
  if (nishsqlite_cursor_seek_rowid(c, edge) != 1) return 19;
  before = fetches(db);
  if (nishsqlite_cursor_seek_rowid(c, ROWS / 4) != 1) return 19;
  int64_t descent = fetches(db) - before;
  if (descent != levels - 1 || worst != descent + 2) return 20;

  if (nishsqlite_cursor_close(c) != 0 || nishsqlite_end_read(db) != 0) return 16;
  if (nishsqlite_close(db) != 0) return 17;
  printf("%lld\n", (long long)levels);
  return 0;
}
