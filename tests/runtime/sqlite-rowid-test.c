/* An index cursor's rowid, and the handle a cursor call names, against SQL
 * (runtime/sqlite/nish-sqlite.c, `unlocked_cursor_rowid` and `cursor_of`).
 *
 * One unit with the adapter, as tests/runtime/sqlite-pcache-test.c is, so the
 * test can see which handle the adapter's lookup cache holds and so knows each
 * MISUSE case below is asked while the cache names the cursor it refuses.
 *
 * Rowids: every width an integer serial type has (1, 2, 3, 4, 6 and 8 bytes),
 * at both ends of each width and one past them, their negatives, 0 and 1
 * (serial types 8 and 9). Each goes into three indexes: one whose key is NULL,
 * so its records are 3 to 11 bytes and the short ones have their rowid's bytes
 * gathered; one of 130 columns, whose record header is past 127 bytes and so
 * its length is a two-byte varint; and one whose key is 5000 bytes, so its
 * records leave their page. A walk of each index, by `next` and `rowid` and again by `nextRowid`,
 * must answer, entry by entry, the rowids SQL's `ORDER BY` over the same key
 * answers.
 *
 * Handles: a cursor call answers SQLITE_MISUSE for a cursor closed while it is
 * the cached one, after its read ends while cached, from another thread while
 * cached on this one, while it is lent (`nishsqlite_cursor_lend`, which
 * hides the tables) after being cached, for a handle with the cached
 * cursor's slot and another generation (the top one, 0x7fff, among them),
 * and for 0, negative and out-of-range handles; a cursor that takes a closed
 * one's slot is answered as itself.
 *
 * Build with -DSQLITE_THREADSAFE=2 -DNISH_THREADS=1 (tests/run.js does). Exit
 * 0 with the count of rowids compared on stdout; any other exit names the step
 * that failed. */

#include "nish-sqlite.c"

#include <pthread.h>
#include <stdio.h>
#include <string.h>

#define MISUSE (-SQLITE_MISUSE)

static const int64_t rowids[] = {
    0,
    1,
    127,
    128,
    32767,
    32768,
    8388607,
    8388608,
    2147483647,
    2147483648LL,
    140737488355327LL,
    140737488355328LL,
    9223372036854775807LL,
};
#define NROWIDS ((int)(sizeof rowids / sizeof rowids[0]))

static char sql[1 << 16];
static int compared;

/* Inserts every rowid and its negative into `table` with `values` for the
 * rest of the row, which may name the rowid as %1$lld. */
static int fill(int32_t db, const char *table, const char *values) {
  for (int i = 0; i < NROWIDS; i++) {
    for (int sign = 1; sign >= -1; sign -= 2) {
      int64_t r = rowids[i] * sign;
      if (sign < 0 && r == 0) continue;
      char row[512];
      snprintf(row, sizeof row, values, (long long)r);
      snprintf(sql, sizeof sql, "INSERT INTO %s VALUES (%lld, %s)", table, (long long)r, row);
      if (nishsqlite_exec(db, sql) != 0) return 0;
    }
  }
  /* INT64_MIN, whose negative is not an int64. */
  char row[512];
  snprintf(row, sizeof row, values, (long long)INT64_MIN);
  snprintf(sql, sizeof sql, "INSERT INTO %s VALUES (%lld, %s)", table, (long long)INT64_MIN, row);
  return nishsqlite_exec(db, sql) == 0;
}

/* Walks `index` with a cursor and `order` with a statement, side by side; each
 * entry's rowid must be the statement's, and both must end together after
 * 2 * NROWIDS entries. */
static int walk(int32_t db, const char *index, const char *cols, const char *order) {
  int32_t c = nishsqlite_cursor_open(db, index, cols);
  int32_t s = nishsqlite_prepare(db, order);
  if (c <= 0 || s <= 0) return 0;
  int n = 0, r = nishsqlite_cursor_first(c);
  for (; r == 1; r = nishsqlite_cursor_next(c), n++) {
    if (nishsqlite_step(s) != 100) return 0;
    if (nishsqlite_cursor_rowid(c) != nishsqlite_column_i64(s, 0)) return 0;
    /* Twice, so the second read is the one on the cached handle. */
    if (nishsqlite_cursor_rowid(c) != nishsqlite_column_i64(s, 0)) return 0;
    compared++;
  }
  if (r != 0 || nishsqlite_step(s) != 101 || n != 2 * NROWIDS) return 0;
  if (nishsqlite_finalize(s) != 0) return 0;
  /* Again with nextRowid's step-and-read, whose read is the same one; a
   * rowid of INT64_MIN is a row only when the step's status says so. */
  s = nishsqlite_prepare(db, order);
  if (s <= 0 || nishsqlite_cursor_first(c) != 1 || nishsqlite_step(s) != 100) return 0;
  if (nishsqlite_cursor_rowid(c) != nishsqlite_column_i64(s, 0)) return 0;
  compared++;
  for (n = 1;; n++) {
    int64_t id = nishsqlite_cursor_next_rowid(c);
    if (id == INT64_MIN && nishsqlite_cursor_step_status(c) != SQLITE_ROW) break;
    if (nishsqlite_step(s) != 100 || id != nishsqlite_column_i64(s, 0)) return 0;
    compared++;
  }
  if (nishsqlite_cursor_step_status(c) != SQLITE_DONE || nishsqlite_step(s) != 101 || n != 2 * NROWIDS)
    return 0;
  return nishsqlite_finalize(s) == 0 && nishsqlite_cursor_close(c) == 0;
}

static void *other_thread(void *h) {
  int32_t c = *(int32_t *)h;
  *(int32_t *)h = nishsqlite_cursor_next(c) == MISUSE && nishsqlite_cursor_rowid(c) == 0 &&
                          nishsqlite_cursor_close(c) == SQLITE_MISUSE
                      ? 0
                      : 1;
  return 0;
}

/* Sets byte `at` of the one place `pat` (n bytes) occurs in the file at
 * `path` to `to`; 0 when it occurs other than once. */
static int patch(const char *path, const unsigned char *pat, size_t n, size_t at, unsigned char to) {
  static unsigned char file[1 << 16];
  FILE *f = fopen(path, "rb");
  if (f == NULL) return 0;
  size_t len = fread(file, 1, sizeof file, f);
  fclose(f);
  long found = -1;
  for (size_t i = 0; i + n <= len; i++) {
    if (memcmp(file + i, pat, n) != 0) continue;
    if (found >= 0) return 0;
    found = (long)i;
  }
  if (found < 0 || (f = fopen(path, "r+b")) == NULL) return 0;
  int ok = fseek(f, found + (long)at, SEEK_SET) == 0 && fputc(to, f) == to;
  return fclose(f) == 0 && ok;
}

/* Corrupt index records, one byte of each changed in the file, read with
 * `rowid` and `nextRowid`. The in-place read must turn each down, and the
 * header walk behind it answers 0, as it does for any record it cannot read;
 * each is one a bound of the in-place read alone turns down, so it answers a
 * byte of the record without that bound. 0 when one answers otherwise. */
static int forged_records(const char *base) {
  char path[4096];
  snprintf(path, sizeof path, "%s-forged", base);
  remove(path);
  int32_t db = nishsqlite_open(path, 6, 0);
  if (db <= 0) return 0;
  /* Each record is [payload size] [header length, key type, rowid type]
   * [key] [rowid], a NULL key having no bytes; 105's is left as it is. */
  if (nishsqlite_exec(db, "CREATE TABLE f (r INTEGER PRIMARY KEY, a); CREATE INDEX fa ON f (a);"
                          " INSERT INTO f VALUES (100, NULL), (101, NULL), (102, 5), (103, 'abcde'),"
                          " (104, NULL), (105, NULL)") != 0 ||
      nishsqlite_close(db) != 0)
    return 0;
  /* A header length of 0, 1 and 2, under the 3 a key and a rowid take
   * (`a[0] >= 3`): without that bound, 0 takes the payload size before the
   * record (4) for the rowid's type, 1 the header length byte (1) and 2 the
   * key's type (1). */
  static const unsigned char h0[] = {4, 3, 0, 1, 100}, h1[] = {4, 3, 0, 1, 101}, h2[] = {5, 3, 1, 1, 5, 102};
  /* A rowid type whose width the record does not hold
   * (`sz >= a[0] + sqlite3SmallTypeSizes[t]`): 6, eight bytes, in a 9-byte
   * record, read by the 8-byte load, and 4 in a 4-byte record, gathered. */
  static const unsigned char w8[] = {9, 3, 0x17, 1, 'a', 'b', 'c', 'd', 'e', 103}, w4[] = {4, 3, 0, 1, 104};
  if (!patch(path, h0, sizeof h0, 1, 0) || !patch(path, h1, sizeof h1, 1, 1) ||
      !patch(path, h2, sizeof h2, 1, 2) || !patch(path, w8, sizeof w8, 3, 6) ||
      !patch(path, w4, sizeof w4, 3, 4))
    return 0;
  /* The index's order: NULL keys by rowid, then 5, then 'abcde'. */
  static const int64_t want[] = {0, 0, 0, 105, 0, 0};
  db = nishsqlite_open(path, 6, 0);
  if (db <= 0 || nishsqlite_begin_read(db) != 0) return 0;
  int32_t c = nishsqlite_cursor_open(db, "fa", "a,rowid");
  if (c <= 0) return 0;
  int n = 0, r = nishsqlite_cursor_first(c);
  for (; r == 1 && n < 6; r = nishsqlite_cursor_next(c), n++)
    if (nishsqlite_cursor_rowid(c) != want[n]) return 0;
  if (r != 0 || n != 6 || nishsqlite_cursor_first(c) != 1 || nishsqlite_cursor_rowid(c) != want[0]) return 0;
  for (n = 1; n < 6; n++)
    if (nishsqlite_cursor_next_rowid(c) != want[n] || nishsqlite_cursor_step_status(c) != SQLITE_ROW) return 0;
  return nishsqlite_cursor_close(c) == 0 && nishsqlite_end_read(db) == 0 && nishsqlite_close(db) == 0 &&
         remove(path) == 0;
}

/* A cursor on t's NULL-key index, on its first entry, and the cache holding it. */
static int32_t opened(int32_t db) {
  int32_t c = nishsqlite_cursor_open(db, "tn", "a,rowid");
  if (c <= 0 || nishsqlite_cursor_first(c) != 1 || nishsqlite_last_h != c) return 0;
  return c;
}

int main(int argc, char **argv) {
  if (argc < 2) return 2;
  remove(argv[1]);
  int32_t db = nishsqlite_open(argv[1], 6, 0);
  if (db <= 0) return 3;

  /* The three indexes. */
  char *p = sql;
  p += sprintf(p, "CREATE TABLE w (r INTEGER PRIMARY KEY");
  for (int i = 0; i < 130; i++) p += sprintf(p, ", c%d INTEGER", i);
  p += sprintf(p, "); CREATE INDEX wi ON w (");
  for (int i = 0; i < 130; i++) p += sprintf(p, "%sc%d", i ? ", " : "", i);
  sprintf(p, ")");
  if (nishsqlite_exec(db, sql) != 0) return 4;
  if (nishsqlite_exec(db, "CREATE TABLE t (r INTEGER PRIMARY KEY, a INTEGER); CREATE INDEX tn ON t (a);"
                          " CREATE TABLE o (r INTEGER PRIMARY KEY, b TEXT); CREATE INDEX ob ON o (b)") != 0)
    return 5;
  if (!fill(db, "t", "NULL")) return 6;
  if (!fill(db, "o", "printf('%%05000d', %1$lld)")) return 7;
  char wide[1024], *q = wide;
  /* 2 to 4, serial type 1 each, so a header length misread as its first
   * byte (0x81) lands on a type the in-place read takes, and answers a byte
   * of the key. */
  for (int i = 0; i < 130; i++) q += sprintf(q, "%s%d", i ? ", " : "", i % 3 + 2);
  if (!fill(db, "w", wide)) return 8;

  if (nishsqlite_begin_read(db) != 0) return 9;
  if (!walk(db, "tn", "a,rowid", "SELECT rowid FROM t ORDER BY a, rowid")) return 10;
  if (!walk(db, "ob", "b,rowid", "SELECT rowid FROM o ORDER BY b, rowid")) return 11;
  p = sql;
  for (int i = 0; i < 130; i++) p += sprintf(p, "%sc%d", i ? "," : "", i);
  sprintf(p, ",rowid");
  char order[2048];
  q = order + sprintf(order, "SELECT rowid FROM w ORDER BY ");
  for (int i = 0; i < 130; i++) q += sprintf(q, "c%d, ", i);
  sprintf(q, "rowid");
  if (!walk(db, "wi", sql, order)) return 12;

  /* Closed while cached. */
  int32_t c = opened(db);
  if (c == 0 || nishsqlite_cursor_close(c) != 0) return 13;
  if (nishsqlite_cursor_next(c) != MISUSE || nishsqlite_cursor_rowid(c) != 0 ||
      nishsqlite_cursor_close(c) != SQLITE_MISUSE)
    return 14;
  /* The next cursor takes a slot of its own; the closed handle still names
   * nothing, and the new one is answered as itself. */
  int32_t d = opened(db);
  if (d == 0 || d == c || nishsqlite_cursor_next(c) != MISUSE || nishsqlite_cursor_next(d) != 1) return 15;

  /* The cached cursor's slot with another generation, either side, and
   * handles that name no slot: none is answered, and none displaces it. */
  int32_t forged[] = {d + (1 << 16),
                      d - (1 << 16),
                      d & NISH_SQLITE_INDEX,
                      0,
                      -1,
                      -d,
                      INT32_MIN,
                      (d & ~NISH_SQLITE_INDEX) | NISH_SQLITE_INDEX,
                      (0x7fff << 16) | (d & NISH_SQLITE_INDEX)};
  for (int i = 0; i < (int)(sizeof forged / sizeof forged[0]); i++) {
    if (nishsqlite_last_h != d) return 16;
    if (nishsqlite_cursor_next(forged[i]) != MISUSE || nishsqlite_cursor_rowid(forged[i]) != 0 ||
        nishsqlite_cursor_close(forged[i]) != SQLITE_MISUSE)
      return 17;
  }
  if (nishsqlite_cursor_next(d) != 1) return 18;

  /* From another thread while cached here. */
  int32_t handed = d;
  pthread_t t;
  if (nishsqlite_last_h != d) return 19;
  if (pthread_create(&t, 0, other_thread, &handed) != 0 || pthread_join(t, 0) != 0 || handed != 0) return 20;
  if (nishsqlite_cursor_next(d) != 1) return 21;

  /* Lent while cached: inside the lend (withRecord's callback) the tables
   * are hidden, and the cached pair must not answer past them. */
  if (nishsqlite_last_h != d) return 25;
  nish_array *lent = nishsqlite_cursor_lend(d);
  if (lent == 0) return 25;
  if (nishsqlite_cursor_next(d) != MISUSE || nishsqlite_cursor_rowid(d) != 0 ||
      nishsqlite_cursor_close(d) != SQLITE_MISUSE)
    return 26;
  if (nishsqlite_cursor_give_back(lent) != 0 || nishsqlite_cursor_next(d) != 1) return 27;

  /* The read ends while cached. */
  if (nishsqlite_last_h != d || nishsqlite_end_read(db) != 0) return 22;
  if (nishsqlite_cursor_next(d) != MISUSE || nishsqlite_cursor_rowid(d) != 0 ||
      nishsqlite_cursor_close(d) != SQLITE_MISUSE)
    return 23;

  if (nishsqlite_close(db) != 0) return 24;
  if (!forged_records(argv[1])) return 28;
  printf("%d\n", compared);
  return 0;
}
