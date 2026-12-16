/* A cursor's block kept as its shape's spare and taken by the next open of
 * that shape (runtime/sqlite/nish-sqlite.c, `cursor_free` and
 * `cursor_build`), and what must hold across it.
 *
 * One unit with the adapter, as tests/runtime/sqlite-seek-test.c is, so the
 * test can see which block a handle names and what each shape entry keeps.
 * tests/run.js builds it with AddressSanitizer and UndefinedBehaviorSanitizer
 * (LeakSanitizer with them), SQLite's asserts (SQLITE_DEBUG, THREADSAFE=1, so
 * each call asserts it holds the connection's mutex) and SQLite's memory
 * counters on.
 *
 * Checked:
 * - 1,000 reads that each open a table and an index cursor, seek and read
 *   each, and close both (every other read leaves them open for `endRead`):
 *   from the second read on each open takes the block its shape's last cursor
 *   left, every handle is new, and SQLite's memory in use is the same after
 *   every read;
 * - a text key, which allocates, is released when its cursor closes, and the
 *   next cursor of the shape starts with no key;
 * - a closed or invalidated cursor's handle answers SQLITE_MISUSE after its
 *   block was taken by a new cursor, to every call;
 * - two cursors of one shape open at once, and four shapes (two tables, an
 *   ASC and a DESC index) opened and closed interleaved, each read right;
 * - a block whose shape entry was replaced while it was open is freed, never
 *   kept as the new shape's spare: a DESC index's block taken by an ASC
 *   index's open would seek with the DESC KeyInfo;
 * - a schema change (a column added, an index dropped and made again on
 *   another column by another connection) refuses the old shape with
 *   SQLITE_SCHEMA and opens the new one right;
 * - a block whose copy buffer grew past NISH_SQLITE_SPARE_KEEP frees it when
 *   it is kept;
 * - a cursor opened inside a write transaction keeps no spare;
 * - every misuse answers as before: an open outside a read, a missing name,
 *   a second close, a key on a table cursor, a seek with no key, handles 0
 *   and -1, and calls after the connection closed;
 * - closing the connection frees every spare: SQLite's memory in use is 0
 *   after it, and LeakSanitizer finds nothing.
 *
 * Exit 0 printing "ok"; any other exit names the step that failed. */
#include "nish-sqlite.c"

#include <stdio.h>
#include <string.h>

#define FAIL(n)                                       \
  do {                                                \
    fprintf(stderr, "step %d (line %d)\n", n, __LINE__); \
    return n;                                         \
  } while (0)

static int32_t db;

static int run(int32_t on, const char *s) {
  int rc = nishsqlite_exec(on, s);
  if (rc != 0) fprintf(stderr, "%s: %d %s\n", s, rc, nishsqlite_errmsg(on));
  return rc == 0;
}

/* The block handle `h` names, or NULL. */
static nishsqlite_cursor *block_of(int32_t h) {
  nishsqlite_slot *s = slot_of(&nishsqlite_cursors, h);
  return s ? s->p : NULL;
}

/* The spare the entry holding `name` and `columns` keeps; NULL for none. */
static nishsqlite_cursor *spare_of(int32_t on, const char *name, const char *columns) {
  nishsqlite_conn *c = conn_of(on);
  for (int i = 0; i < NISH_SQLITE_SHAPES; i++) {
    nishsqlite_shape *s = &c->shapes[i];
    if (s->name && strcmp(s->name, name) == 0 && strcmp(s->columns, columns) == 0) return s->spare;
  }
  return NULL;
}

/* Every call on `h` answers SQLITE_MISUSE (0 from the reads that answer a value). */
static int all_misuse(int32_t h) {
  uint8_t buf[8];
  return nishsqlite_cursor_first(h) == -SQLITE_MISUSE && nishsqlite_cursor_next(h) == -SQLITE_MISUSE &&
         nishsqlite_cursor_seek_rowid(h, 1) == -SQLITE_MISUSE && nishsqlite_cursor_rowid(h) == 0 &&
         nishsqlite_cursor_column_i64(h, 0) == 0 && nishsqlite_key_reset(h) == SQLITE_MISUSE &&
         nishsqlite_key_i64(h, 1) == SQLITE_MISUSE && nishsqlite_cursor_seek(h, 1) == -SQLITE_MISUSE &&
         nishsqlite_cursor_column_into(h, 0, buf, sizeof buf, 0) == -SQLITE_MISUSE &&
         nishsqlite_cursor_close(h) == SQLITE_MISUSE;
}

/* The rowid an index cursor's SEEK_GE on the integer `k` lands on; -1 when none. */
static int64_t seek_int(int32_t h, int64_t k) {
  if (nishsqlite_key_reset(h) != 0 || nishsqlite_key_i64(h, k) != 0) return -2;
  return nishsqlite_cursor_seek(h, 1) == 1 ? nishsqlite_cursor_rowid(h) : -1;
}

/* Rows a = 1..400 of t: b is 'k' then a zero-padded to 40 digits, c = 1000 - a. */
static int64_t c_of(int64_t a) { return 1000 - a; }

int main(int argc, char **argv) {
  if (argc < 2) return 2;
  char wal[4096];
  remove(argv[1]);
  snprintf(wal, sizeof wal, "%s-wal", argv[1]);
  remove(wal);
  db = nishsqlite_open(argv[1], 6, 0);
  int32_t other = nishsqlite_open(argv[1], 6, 0);
  if (db <= 0 || other <= 0) FAIL(3);
  if (!run(db, "PRAGMA journal_mode=WAL; CREATE TABLE t (a INTEGER PRIMARY KEY, b TEXT, c INTEGER);"
               " CREATE INDEX tb ON t (b); CREATE INDEX tc_desc ON t (c DESC); CREATE INDEX tc_asc ON t (c);"
               " CREATE TABLE u (x INTEGER, y BLOB);"
               " WITH RECURSIVE n(a) AS (SELECT 1 UNION ALL SELECT a + 1 FROM n WHERE a < 400)"
               " INSERT INTO t SELECT a, printf('k%040d', a), 1000 - a FROM n;"
               " INSERT INTO u VALUES (1, x'01'), (2, zeroblob(100000)), (3, x'03');"
               " CREATE TABLE f1 (v); CREATE TABLE f2 (v); CREATE TABLE f3 (v); CREATE TABLE f4 (v);"
               " CREATE TABLE f5 (v); CREATE TABLE f6 (v); CREATE TABLE f7 (v);"))
    FAIL(4);

  /* Misuse before any read. */
  if (nishsqlite_cursor_open(db, "t", "a,b,c") != -SQLITE_MISUSE) FAIL(5);
  if (!all_misuse(0) || !all_misuse(-1)) FAIL(6);

  /* 1,000 reads, each a table and an index cursor. */
  int32_t seen[2000];
  int nseen = 0;
  nishsqlite_cursor *tblock = NULL, *iblock = NULL;
  sqlite3_int64 used = -1;
  char key[64];
  for (int i = 0; i < 1000; i++) {
    int64_t a = 1 + i % 400;
    if (nishsqlite_begin_read(db) != 0) FAIL(10);
    int32_t ht = nishsqlite_cursor_open(db, "t", "a,b,c");
    int32_t hi = nishsqlite_cursor_open(db, "tb", "b,rowid");
    if (ht <= 0 || hi <= 0) FAIL(11);
    if (i > 0 && (block_of(ht) != tblock || block_of(hi) != iblock)) FAIL(12);
    tblock = block_of(ht);
    iblock = block_of(hi);
    for (int k = 0; k < nseen; k++)
      if (seen[k] == ht || seen[k] == hi) FAIL(13);
    seen[nseen++] = ht;
    seen[nseen++] = hi;
    if (nishsqlite_cursor_seek_rowid(ht, a) != 1 || nishsqlite_cursor_column_i64(ht, 2) != c_of(a)) FAIL(14);
    snprintf(key, sizeof key, "k%040lld", (long long)a);
    if (nishsqlite_key_reset(hi) != 0 || nishsqlite_key_text(hi, key) != 0 || nishsqlite_cursor_seek(hi, 1) != 1 ||
        nishsqlite_cursor_rowid(hi) != a)
      FAIL(15);
    if (i % 2 == 0 && (nishsqlite_cursor_close(hi) != 0 || nishsqlite_cursor_close(ht) != 0)) FAIL(16);
    if (nishsqlite_end_read(db) != 0) FAIL(17);
    if (!all_misuse(ht) || !all_misuse(hi)) FAIL(18);
    if (spare_of(db, "t", "a,b,c") != tblock || spare_of(db, "tb", "b,rowid") != iblock) FAIL(19);
    /* By read 400 every row and index entry has been read once, so every
     * page is in the cache. */
    if (i == 400) used = sqlite3_memory_used();
    if (i > 400 && sqlite3_memory_used() != used) FAIL(20);
  }

  /* A new cursor on a taken block: the old handle still names nothing. */
  if (nishsqlite_begin_read(db) != 0) FAIL(30);
  int32_t old = seen[nseen - 2];
  int32_t now = nishsqlite_cursor_open(db, "t", "a,b,c");
  if (now <= 0 || now == old || block_of(now) != tblock || !all_misuse(old)) FAIL(31);
  /* The new cursor works, and is the cached pair: its first call hits. */
  if (nishsqlite_last_h != now || nishsqlite_cursor_seek_rowid(now, 7) != 1 || nishsqlite_cursor_rowid(now) != 7)
    FAIL(32);
  /* A second cursor of the shape while the first is open gets a block of
   * its own; at their closes the first is kept, the second freed. */
  int32_t two = nishsqlite_cursor_open(db, "t", "a,b,c");
  if (two <= 0 || block_of(two) == tblock || nishsqlite_cursor_seek_rowid(two, 9) != 1 ||
      nishsqlite_cursor_column_i64(two, 2) != c_of(9) || nishsqlite_cursor_column_i64(now, 2) != c_of(7))
    FAIL(33);
  if (nishsqlite_cursor_close(now) != 0 || nishsqlite_cursor_close(two) != 0) FAIL(34);
  if (spare_of(db, "t", "a,b,c") != tblock || sqlite3_memory_used() != used) FAIL(35);

  /* An index cursor's key: a text key allocates and is released at close;
   * the next cursor of the shape has no key, so a seek is SQLITE_MISUSE. */
  int32_t ix = nishsqlite_cursor_open(db, "tb", "b,rowid");
  char longkey[3000]; /* past a lookaside slot, so it comes from the heap */
  memset(longkey, 'k', sizeof longkey - 1);
  longkey[sizeof longkey - 1] = 0;
  if (ix <= 0 || nishsqlite_key_text(ix, longkey) != 0 || sqlite3_memory_used() <= used) FAIL(36);
  if (nishsqlite_cursor_close(ix) != 0 || sqlite3_memory_used() != used) FAIL(37);
  ix = nishsqlite_cursor_open(db, "tb", "b,rowid");
  if (ix <= 0 || block_of(ix) != iblock || nishsqlite_cursor_seek(ix, 1) != -SQLITE_MISUSE) FAIL(38);
  if (nishsqlite_key_i64(ix, 5) != 0 || nishsqlite_key_i64(ix, 5) != SQLITE_RANGE) FAIL(39);

  /* Misuse on a live connection: a missing name, a second close, a key on a
   * table cursor. */
  if (nishsqlite_cursor_open(db, "nope", "a") != -SQLITE_SCHEMA) FAIL(40);
  if (nishsqlite_cursor_open(db, "t", "a,b") != -SQLITE_SCHEMA) FAIL(41);
  int32_t tc = nishsqlite_cursor_open(db, "t", "a,b,c");
  if (tc <= 0 || nishsqlite_key_i64(tc, 1) != SQLITE_MISUSE || nishsqlite_key_reset(tc) != SQLITE_MISUSE) FAIL(42);
  if (nishsqlite_cursor_close(tc) != 0 || nishsqlite_cursor_close(tc) != SQLITE_MISUSE) FAIL(43);
  if (nishsqlite_cursor_close(ix) != 0 || nishsqlite_end_read(db) != 0) FAIL(44);

  /* Four shapes interleaved, opened and closed in shifting orders. */
  for (int i = 0; i < 60; i++) {
    if (nishsqlite_begin_read(db) != 0) FAIL(50);
    int32_t h[4];
    const char *names[4] = {"t", "tc_desc", "u", "tc_asc"};
    const char *cols[4] = {"a,b,c", "c DESC,rowid", "x,y", "c,rowid"};
    for (int k = 0; k < 4; k++) {
      int j = (k + i) % 4;
      h[j] = nishsqlite_cursor_open(db, names[j], cols[j]);
      if (h[j] <= 0) FAIL(51);
    }
    int64_t a = 1 + (i * 37) % 400;
    if (nishsqlite_cursor_seek_rowid(h[0], a) != 1 || nishsqlite_cursor_column_i64(h[0], 2) != c_of(a)) FAIL(52);
    if (seek_int(h[1], c_of(a)) != a || seek_int(h[3], c_of(a)) != a) FAIL(53);
    if (nishsqlite_cursor_seek_rowid(h[2], 1 + i % 3) != 1 || nishsqlite_cursor_column_i64(h[2], 0) != 1 + i % 3)
      FAIL(54);
    for (int k = 0; k < 4; k++) {
      int j = (3 * k + i) % 4;
      if ((i + k) % 3 != 0 && nishsqlite_cursor_close(h[j]) != 0) FAIL(55);
    }
    if (nishsqlite_end_read(db) != 0) FAIL(56);
  }

  /* A copy buffer past NISH_SQLITE_SPARE_KEEP is freed when the block is
   * kept: u's row 2 is 100,000 bytes on overflow pages. */
  if (nishsqlite_begin_read(db) != 0) FAIL(60);
  sqlite3_int64 before = sqlite3_memory_used();
  int32_t hu = nishsqlite_cursor_open(db, "u", "x,y");
  uint8_t one[4];
  if (hu <= 0 || nishsqlite_cursor_seek_rowid(hu, 2) != 1 || nishsqlite_cursor_column_into(hu, 1, one, 4, 0) != 100000)
    FAIL(61);
  if (block_of(hu)->cap <= NISH_SQLITE_SPARE_KEEP) FAIL(62);
  if (nishsqlite_cursor_close(hu) != 0 || spare_of(db, "u", "x,y") == NULL || spare_of(db, "u", "x,y")->buf != NULL ||
      sqlite3_memory_used() > before)
    FAIL(63);
  if (nishsqlite_end_read(db) != 0) FAIL(64);

  /* A shape entry replaced while its cursor is open: the cursor's block is
   * freed at its close, not kept as the new occupant's spare. On a new
   * connection the entries fill from 0: tc_desc takes entry 0, the seven
   * tables f1..f7 entries 1 to 7, and tc_asc replaces entry 0. */
  int32_t fresh = nishsqlite_open(argv[1], 6, 0);
  if (fresh <= 0 || nishsqlite_begin_read(fresh) != 0) FAIL(70);
  int32_t desc = nishsqlite_cursor_open(fresh, "tc_desc", "c DESC,rowid");
  if (desc <= 0 || conn_of(fresh)->shapes[0].name == NULL || strcmp(conn_of(fresh)->shapes[0].name, "tc_desc") != 0)
    FAIL(71);
  const char *fills[7] = {"f1", "f2", "f3", "f4", "f5", "f6", "f7"};
  for (int k = 0; k < 7; k++) {
    int32_t f = nishsqlite_cursor_open(fresh, fills[k], "v");
    if (f <= 0 || nishsqlite_cursor_close(f) != 0) FAIL(72);
  }
  /* tc_asc stays open while tc_desc closes, so the entry has no spare then:
   * only the entry's `gen` keeps tc_desc's block out of it. */
  int32_t asc = nishsqlite_cursor_open(fresh, "tc_asc", "c,rowid");
  if (asc <= 0 || strcmp(conn_of(fresh)->shapes[0].name, "tc_asc") != 0) FAIL(73);
  nishsqlite_cursor *descblock = block_of(desc), *ascblock = block_of(asc);
  if (nishsqlite_cursor_close(desc) != 0 || conn_of(fresh)->shapes[0].spare != NULL) FAIL(74);
  if (nishsqlite_cursor_close(asc) != 0 || conn_of(fresh)->shapes[0].spare != ascblock) FAIL(75);
  asc = nishsqlite_cursor_open(fresh, "tc_asc", "c,rowid");
  if (asc <= 0 || block_of(asc) == descblock) FAIL(78);
  for (int64_t a = 1; a <= 400; a += 13)
    if (seek_int(asc, c_of(a)) != a) FAIL(76);
  if (nishsqlite_end_read(fresh) != 0 || nishsqlite_close(fresh) != 0) FAIL(77);

  /* A schema change. A column added in place: the old list is refused, the
   * new one opens and reads it. Then another connection drops tb and makes it
   * again on c: "b,rowid" is refused, "c,rowid" seeks by c. */
  if (!run(db, "ALTER TABLE t ADD COLUMN d INTEGER DEFAULT 5; UPDATE t SET d = a * 2 WHERE a = 3")) FAIL(80);
  if (nishsqlite_begin_read(db) != 0) FAIL(81);
  if (nishsqlite_cursor_open(db, "t", "a,b,c") != -SQLITE_SCHEMA) FAIL(82);
  int32_t td = nishsqlite_cursor_open(db, "t", "a,b,c,d");
  if (td <= 0 || nishsqlite_cursor_seek_rowid(td, 3) != 1 || nishsqlite_cursor_column_i64(td, 3) != 6) FAIL(83);
  if (nishsqlite_cursor_close(td) != 0 || nishsqlite_end_read(db) != 0) FAIL(84);
  if (!run(other, "DROP INDEX tb; CREATE INDEX tb ON t (c)")) FAIL(85);
  if (nishsqlite_begin_read(db) != 0) FAIL(86);
  if (nishsqlite_cursor_open(db, "tb", "b,rowid") != -SQLITE_SCHEMA) FAIL(87);
  int32_t tbc = nishsqlite_cursor_open(db, "tb", "c,rowid");
  if (tbc <= 0 || seek_int(tbc, c_of(150)) != 150) FAIL(88);
  if (nishsqlite_end_read(db) != 0) FAIL(89);

  /* A cursor opened in a write transaction keeps no spare: its shape is not
   * kept either. */
  if (!run(db, "BEGIN IMMEDIATE")) FAIL(90);
  sqlite3_int64 w0 = sqlite3_memory_used();
  int32_t hw = nishsqlite_cursor_open(db, "f1", "v");
  if (hw <= 0 || nishsqlite_cursor_close(hw) != 0 || sqlite3_memory_used() != w0) FAIL(91);
  if (!run(db, "COMMIT")) FAIL(92);

  /* Closing the connections frees every spare and every kept shape, with a
   * cursor left open on one of them. */
  if (nishsqlite_begin_read(db) != 0) FAIL(93);
  int32_t left = nishsqlite_cursor_open(db, "t", "a,b,c,d");
  if (left <= 0) FAIL(94);
  if (nishsqlite_close(db) != 0 || nishsqlite_close(other) != 0) FAIL(95);
  if (!all_misuse(left) || !all_misuse(tbc)) FAIL(96);
  if (nishsqlite_cursor_open(db, "t", "a,b,c,d") != -SQLITE_MISUSE) FAIL(97);
  if (sqlite3_memory_used() != 0) {
    fprintf(stderr, "memory in use after close: %lld\n", (long long)sqlite3_memory_used());
    FAIL(98);
  }
  printf("ok\n");
  return 0;
}
