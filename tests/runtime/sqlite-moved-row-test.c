/* What a cursor answers for its row once a write has moved it
 * (runtime/sqlite/nish-sqlite.c), and the end of `text` that
 * `nishsqlite_cursor_read_row` copies up to.
 *
 * One unit with the adapter, as tests/runtime/sqlite-leaf-seek-test.c is: a
 * write through `nishsqlite_exec` frees every cursor, so the only way to a
 * cursor that is still open on a moved row is a write its authorizer lets
 * pass, `write_under`.
 *
 * `t` has an INTEGER PRIMARY KEY, a TEXT and an INTEGER column. On the row as
 * read, the key is SQLITE_MISMATCH to column_into (no number is converted to
 * text). Once a row that nothing has read yet has moved, the key and every
 * other column are SQLITE_ABORT to column_into, column_type and read_row, the
 * record is SQLITE_ABORT to record and lend, and the rowid is 0.
 *
 * read_row writes no byte of `text` past `ntext` when the bytes do not fit,
 * for the column that overflows it and for the one after, whose offset is
 * already past it.
 *
 * Exit 0 with "ok" on stdout; any other exit names the step that failed. */

#include "nish-sqlite.c"

#include <stdio.h>
#include <string.h>

static int32_t db;

/* `s` run as one of the adapter's own statements, so the cursors stay open
 * and SQLite saves each one on the tree it changes. */
static int write_under(const char *s) {
  nishsqlite_conn *c = conn_of(db);
  c->internal = 1;
  int rc = sqlite3_exec(c->db, s, NULL, NULL, NULL);
  c->internal = 0;
  if (rc != SQLITE_OK) fprintf(stderr, "%s: %d\n", s, rc);
  return rc == SQLITE_OK;
}

/* read_row of columns `a` and `b`, told that `text` holds `ntext` bytes: two
 * indices of 2 bytes, then two slots of 9. */
static uint8_t io[2 * 11];
static uint8_t text[8];

static int32_t row(int32_t cur, int a, int b, uint64_t ntext) {
  memset(io, 0, sizeof io);
  io[0] = (uint8_t)a;
  io[2] = (uint8_t)b;
  memset(text, 0xee, sizeof text);
  return nishsqlite_cursor_read_row(cur, io, sizeof io, text, ntext);
}

int main(int argc, char **argv) {
  if (argc < 2) return 2;
  remove(argv[1]);
  db = nishsqlite_open(argv[1], 6, 0);
  if (db <= 0) return 3;
  if (nishsqlite_exec(db, "CREATE TABLE t (id INTEGER PRIMARY KEY, s TEXT, n INTEGER);"
                          " INSERT INTO t VALUES (1, 'abc', -5), (2, 'de', 6)") != 0)
    return 4;
  if (nishsqlite_begin_read(db) != 0) return 5;
  int32_t cur = nishsqlite_cursor_open(db, "t", "id,s,n");
  if (cur <= 0 || nishsqlite_cursor_first(cur) != 1) return 6;

  /* The row as read. */
  if (nishsqlite_cursor_column_into(cur, 0, text, sizeof text, 0) != -SQLITE_MISMATCH) return 7;
  if (row(cur, 0, 1, sizeof text) != 3) return 8;
  static const uint8_t want[18] = {SQLITE_INTEGER, 1, 0, 0, 0, 0, 0, 0, 0, SQLITE_TEXT, 3};
  if (memcmp(io + 4, want, sizeof want) != 0 || memcmp(text, "abc\xee", 4) != 0) return 9;

  /* Bytes that do not fit: the text twice, in 2 bytes and in 4. */
  if (row(cur, 1, 1, 2) != 6) return 10;
  if (memcmp(text, "\xee\xee\xee\xee\xee\xee\xee\xee", 8) != 0) return 11;
  if (row(cur, 1, 1, 4) != 6) return 12;
  if (memcmp(text, "abc\xee\xee\xee\xee\xee", 8) != 0) return 13;

  /* The next row, moved by a write before anything reads it. */
  if (nishsqlite_cursor_next(cur) != 1) return 14;
  if (!write_under("INSERT INTO t VALUES (3, 'f', 7)")) return 15;
  if (nishsqlite_cursor_column_into(cur, 0, text, sizeof text, 0) != -SQLITE_ABORT) return 16;
  if (nishsqlite_cursor_column_into(cur, 1, text, sizeof text, 0) != -SQLITE_ABORT) return 17;
  if (nishsqlite_cursor_column_type(cur, 0) != -SQLITE_ABORT) return 18;
  if (nishsqlite_cursor_column_type(cur, 1) != -SQLITE_ABORT) return 19;
  if (row(cur, 0, 0, sizeof text) != -SQLITE_ABORT || row(cur, 1, 1, sizeof text) != -SQLITE_ABORT) return 20;
  if (nishsqlite_cursor_record(cur, text, sizeof text) != -SQLITE_ABORT) return 21;
  if (nishsqlite_cursor_rowid(cur) != 0) return 22;

  if (nishsqlite_cursor_lend(cur) != NULL || nishsqlite_lend_code() != SQLITE_ABORT) return 23;

  nishsqlite_close(db);
  puts("ok");
  return 0;
}
