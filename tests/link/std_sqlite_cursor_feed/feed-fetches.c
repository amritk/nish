/* How many pages a cursor's reads ask SQLite's pager for, counted with
 * sqlite3_db_status's CACHE_HIT and CACHE_MISS: every sqlite3PagerGet is one
 * or the other. One unit with the adapter, as the adapter is one unit with the
 * amalgamation, so the test reads the connection behind its handle.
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
 *
 * Exit 0 with "levels" on stdout, the depth the walk proved it saved, above
 * one or the test proved nothing; any other exit names the step that
 * failed. */

#include "nish-sqlite.c"

#include <stdio.h>

#define ROWS 20000
#define GAP 15000 /* deleted, so the walk down meets a gap */

static int64_t fetches(int32_t h) {
  int hit = 0, miss = 0, high = 0;
  sqlite3 *db = conn_of(h)->db;
  if (sqlite3_db_status(db, SQLITE_DBSTATUS_CACHE_HIT, &hit, &high, 0) != SQLITE_OK) return -1;
  if (sqlite3_db_status(db, SQLITE_DBSTATUS_CACHE_MISS, &miss, &high, 0) != SQLITE_OK) return -1;
  return (int64_t)hit + miss;
}

int main(void) {
  int32_t db = nishsqlite_open(":memory:", 6);
  if (db <= 0) return 2;
  if (nishsqlite_exec(db, "CREATE TABLE t (a INTEGER, b TEXT);"
      " WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 20000)"
      " INSERT INTO t SELECT x, printf('%0100d', x) FROM c;"
      " DELETE FROM t WHERE rowid = 15000") != 0) return 3;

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
    if (at != (r != GAP)) return 9;
    if (at == 1 && (nishsqlite_cursor_rowid(c) != r || nishsqlite_cursor_column_i64(c, 0) != r)) return 10;
  }
  if (free * 2 < ROWS || walk * 4 > (int64_t)(ROWS - 1) * (levels - 1)) return 11;

  /* The row before the first is none: the cursor seeks rowid 0, finds no row,
   * and a seek after it still lands. */
  if (nishsqlite_cursor_seek_rowid(c, 1) != 1) return 12;
  if (nishsqlite_cursor_seek_rowid(c, 0) != 0) return 13;
  if (nishsqlite_cursor_seek_rowid(c, 2) != 1 || nishsqlite_cursor_rowid(c) != 2) return 14;
  if (nishsqlite_cursor_seek_rowid(c, 1) != 1 || nishsqlite_cursor_rowid(c) != 1) return 15;

  if (nishsqlite_cursor_close(c) != 0 || nishsqlite_end_read(db) != 0) return 16;
  if (nishsqlite_close(db) != 0) return 17;
  printf("%lld\n", (long long)levels);
  return 0;
}
