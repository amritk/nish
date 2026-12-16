/* A table cursor's `seekRowid` against a cold descent from the root
 * (runtime/sqlite/nish-sqlite.c, `unlocked_cursor_seek_rowid`).
 *
 * One unit with the adapter, as tests/runtime/sqlite-rowid-test.c is, so the
 * test can reach each cursor's BtCursor and compare where it stands.
 *
 * Tables, on 512-byte pages so a few thousand rows make three levels: one of a
 * single leaf; one of two levels with gaps between its rowids, rows deleted
 * from it, and records that leave their page; one of three levels with gaps
 * and deleted rows. The first and last hold INT64_MIN and INT64_MAX as rowids;
 * the second does not, so a target below its first row and above its last is
 * a rowid. Each table's depth is checked, so a change of page layout cannot
 * quietly make one shallower.
 *
 * Targets: every rowid present, every gap next to one (rowid - 1 and + 1 where
 * no row is), below the first and above the last, in a seeded random order,
 * each also followed by a seek near it (within 4 rowids either side), so
 * seeks land both on the leaf the cursor is on and on others.
 *
 * Each seek is made on one long-lived cursor and on a reference cursor that is
 * cleared first, so its sqlite3BtreeTableMoveto descends from the root. The
 * two must answer alike, stand on the same page and cell with the same cached
 * key, and give the same rowid and record bytes; then one of next, previous,
 * nextRowid and previousRowid, picked at random, is made on both, and must
 * answer alike with the same rowid, step status and record after it.
 *
 * Then, on rows spread over each table, a seek to the row the cursor just
 * left by a bare step, and to the row of a cursor SQLite has cleared: each
 * holds the old row's key, which the seek must not take for the row it is on.
 *
 * Exit 0 with the count of seeks compared on stdout; any other exit names the
 * step that failed. */

#include "nish-sqlite.c"

#include <stdio.h>
#include <string.h>

#define MISUSE (-SQLITE_MISUSE)

static char sql[1 << 12];
static int64_t present[8192];
static int npresent;
static int64_t targets[32768];
static int ntargets;
static int compared;
static uint32_t rng = 2463534242u;

static uint32_t next_rand(void) {
  rng ^= rng << 13;
  rng ^= rng >> 17;
  rng ^= rng << 5;
  return rng;
}

static int insert(int32_t db, const char *table, int64_t r, int len) {
  snprintf(sql, sizeof sql, "INSERT INTO %s VALUES (%lld, printf('%%0%dd', %lld))", table, (long long)r, len,
           (long long)r);
  return nishsqlite_exec(db, sql) == 0;
}

static int is_present(int64_t r) {
  for (int i = 0; i < npresent; i++)
    if (present[i] == r) return 1;
  return 0;
}

/* Reads `table`'s rowids, in order, into `present`. */
static int read_present(int32_t db, const char *table) {
  snprintf(sql, sizeof sql, "SELECT rowid FROM %s ORDER BY rowid", table);
  int32_t s = nishsqlite_prepare(db, sql);
  if (s <= 0) return 0;
  npresent = 0;
  int rc;
  while ((rc = nishsqlite_step(s)) == 100) {
    if (npresent == (int)(sizeof present / sizeof present[0])) return 0;
    present[npresent++] = nishsqlite_column_i64(s, 0);
  }
  return rc == 101 && nishsqlite_finalize(s) == 0 && npresent > 0;
}

static void target(int64_t r) {
  if (ntargets < (int)(sizeof targets / sizeof targets[0])) targets[ntargets++] = r;
}

/* Every rowid present, the gaps beside each, and past both ends, shuffled. */
static void make_targets(void) {
  ntargets = 0;
  for (int i = 0; i < npresent; i++) {
    int64_t r = present[i];
    target(r);
    if (r > INT64_MIN && !is_present(r - 1)) target(r - 1);
    if (r < INT64_MAX && !is_present(r + 1)) target(r + 1);
  }
  if (present[0] > INT64_MIN) target(present[0] - 1);
  if (present[npresent - 1] < INT64_MAX) target(present[npresent - 1] + 1);
  target(INT64_MIN);
  target(INT64_MAX);
  target(0);
  for (int i = ntargets - 1; i > 0; i--) {
    int j = (int)(next_rand() % (uint32_t)(i + 1));
    int64_t t = targets[i];
    targets[i] = targets[j];
    targets[j] = t;
  }
}

static uint8_t rec_a[4096], rec_b[4096];

/* Both cursors answered `ra` and `rb` from the same move: they must agree, and
 * on a row agree on its rowid and record. */
static int same_row(int32_t a, int32_t b, int32_t ra, int32_t rb) {
  if (ra != rb) return 0;
  if (ra != 1) return nishsqlite_cursor_rowid(a) == 0 && nishsqlite_cursor_rowid(b) == 0;
  if (nishsqlite_cursor_rowid(a) != nishsqlite_cursor_rowid(b)) return 0;
  int32_t na = nishsqlite_cursor_record(a, rec_a, sizeof rec_a);
  int32_t nb = nishsqlite_cursor_record(b, rec_b, sizeof rec_b);
  return na > 0 && na == nb && na <= (int32_t)sizeof rec_a && memcmp(rec_a, rec_b, (size_t)na) == 0;
}

/* Where each BtCursor stands: state, page, cell and the cached key. */
static int same_place(BtCursor *x, BtCursor *y) {
  if (x->eState != y->eState) return 0;
  if (x->eState != CURSOR_VALID) return 1;
  if (x->pPage->pgno != y->pPage->pgno || x->ix != y->ix || x->iPage != y->iPage) return 0;
  int kx = (x->curFlags & BTCF_ValidNKey) != 0, ky = (y->curFlags & BTCF_ValidNKey) != 0;
  return kx == ky && (!kx || x->info.nKey == y->info.nKey);
}

/* The reference: a cold descent from the root, then the adapter's own
 * bookkeeping for the move. */
static int32_t cold_seek(int32_t h, int64_t rowid) {
  nishsqlite_cursor *cur = cursor_of(h);
  if (cur == NULL) return MISUSE;
  sqlite3BtreeClearCursor(cur->bt);
  int res = -1;
  int rc = sqlite3BtreeTableMoveto(cur->bt, rowid, 0, &res);
  return moved(cur, rc, res == 0);
}

/* One of next, previous, nextRowid and previousRowid on both. */
static int follow(int32_t a, int32_t b) {
  switch (next_rand() % 4) {
  case 0:
    return same_row(a, b, nishsqlite_cursor_next(a), nishsqlite_cursor_next(b));
  case 1:
    return same_row(a, b, nishsqlite_cursor_previous(a), nishsqlite_cursor_previous(b));
  case 2: {
    int64_t x = nishsqlite_cursor_next_rowid(a), y = nishsqlite_cursor_next_rowid(b);
    int32_t sx = nishsqlite_cursor_step_status(a), sy = nishsqlite_cursor_step_status(b);
    return x == y && sx == sy && same_row(a, b, sx == SQLITE_ROW, sy == SQLITE_ROW);
  }
  default: {
    int64_t x = nishsqlite_cursor_previous_rowid(a), y = nishsqlite_cursor_previous_rowid(b);
    int32_t sx = nishsqlite_cursor_step_status(a), sy = nishsqlite_cursor_step_status(b);
    return x == y && sx == sy && same_row(a, b, sx == SQLITE_ROW, sy == SQLITE_ROW);
  }
  }
}

/* The seek to `t` on both, compared, with no move after it. */
static int seek_same(int32_t a, int32_t b, int64_t t) {
  int32_t ra = nishsqlite_cursor_seek_rowid(a, t);
  int32_t rb = cold_seek(b, t);
  if (ra < 0 || !same_place(cursor_of(a)->bt, cursor_of(b)->bt) || !same_row(a, b, ra, rb)) {
    fprintf(stderr, "seek %lld: %d against %d\n", (long long)t, ra, rb);
    return 0;
  }
  compared++;
  return 1;
}

static int seek_both(int32_t a, int32_t b, int64_t t) {
  if (!seek_same(a, b, t)) return 0;
  if (!follow(a, b)) {
    fprintf(stderr, "the move after seek %lld\n", (long long)t);
    return 0;
  }
  return 1;
}

/* `seekRowid` answers a seek to the row the cursor is on from the cursor's
 * cached key, so that key must be one SQLite still vouches for. Two places
 * where the BtCursor keeps a key that is not its row's: a step made with no
 * read leaves the last row's key behind, the cell no longer parsed
 * (`BTCF_ValidNKey` clear); and a cleared cursor keeps both the key and the
 * flag, with `eState` no longer `CURSOR_VALID`. A seek to the old key from
 * either must move as a cold one does. */
static int stale_keys(int32_t a, int32_t b) {
  BtCursor *bt = cursor_of(a)->bt;
  for (int i = 0; i + 1 < npresent; i += 1 + npresent / 64) {
    int64_t r = present[i];
    if (!seek_same(a, b, r)) return 0;
    if (nishsqlite_cursor_next(a) != 1 || (bt->curFlags & BTCF_ValidNKey) != 0) {
      fprintf(stderr, "the step after %lld: no row, or its key already read\n", (long long)r);
      return 0;
    }
    if (!seek_same(a, b, r)) return 0;
    sqlite3BtreeClearCursor(bt);
    if ((bt->curFlags & BTCF_ValidNKey) == 0) {
      fprintf(stderr, "the clear after %lld dropped the key's flag\n", (long long)r);
      return 0;
    }
    if (!seek_same(a, b, r)) return 0;
  }
  return 1;
}

/* Every target on `table`, which must be `levels` deep. */
static int seeks(int32_t db, const char *table, int levels) {
  if (!read_present(db, table)) {
    fprintf(stderr, "%s: its rowids\n", table);
    return 0;
  }
  make_targets();
  int32_t a = nishsqlite_cursor_open(db, table, "r,a");
  int32_t b = nishsqlite_cursor_open(db, table, "r,a");
  if (a <= 0 || b <= 0) {
    fprintf(stderr, "%s: cursors %d %d\n", table, a, b);
    return 0;
  }
  int deepest = 0;
  for (int i = 0; i < ntargets; i++) {
    if (!seek_both(a, b, targets[i])) return 0;
    if (cursor_of(b)->bt->eState == CURSOR_VALID && cursor_of(b)->bt->iPage > deepest)
      deepest = cursor_of(b)->bt->iPage;
    /* A seek near the last, as often on the same leaf. */
    int64_t near = targets[i];
    int64_t d = (int64_t)(next_rand() % 9) - 4;
    if ((d < 0 && near >= INT64_MIN - d) || (d > 0 && near <= INT64_MAX - d)) near += d;
    if (!seek_both(a, b, near)) return 0;
  }
  if (!stale_keys(a, b)) return 0;
  if (deepest + 1 != levels) {
    fprintf(stderr, "%s is %d levels deep, not %d\n", table, deepest + 1, levels);
    return 0;
  }
  return nishsqlite_cursor_close(a) == 0 && nishsqlite_cursor_close(b) == 0;
}

int main(int argc, char **argv) {
  if (argc < 2) return 2;
  remove(argv[1]);
  int32_t db = nishsqlite_open(argv[1], 6, 0);
  if (db <= 0) return 3;
  if (nishsqlite_exec(db, "PRAGMA page_size = 512; CREATE TABLE one (r INTEGER PRIMARY KEY, a TEXT);"
                          " CREATE TABLE two (r INTEGER PRIMARY KEY, a TEXT);"
                          " CREATE TABLE three (r INTEGER PRIMARY KEY, a TEXT)") != 0)
    return 4;
  if (nishsqlite_exec(db, "BEGIN") != 0) return 5;
  /* One leaf: both ends of int64 and a few between. */
  static const int64_t ones[] = {INT64_MIN, -5, 3, 4, 9, INT64_MAX};
  for (int i = 0; i < 6; i++)
    if (!insert(db, "one", ones[i], 4)) return 6;
  /* Two levels: every third rowid from -300, some records past 512 bytes,
   * then every eleventh row deleted. */
  for (int64_t r = -300; r < 300; r += 3)
    if (!insert(db, "two", r, r % 37 == 0 ? 900 : 8 + (int)(r & 15))) return 7;
  if (nishsqlite_exec(db, "DELETE FROM two WHERE r % 11 = 0") != 0) return 8;
  /* Three levels: every other rowid from 1, ends of int64, every seventh
   * deleted, and one run deleted whole so a leaf's neighbours meet. */
  for (int64_t r = 1; r < 8000; r += 2)
    if (!insert(db, "three", r, 12)) return 9;
  if (!insert(db, "three", INT64_MIN, 12) || !insert(db, "three", INT64_MAX, 12)) return 10;
  if (nishsqlite_exec(db, "DELETE FROM three WHERE r % 7 = 0 OR r BETWEEN 3001 AND 3401") != 0) return 11;
  if (nishsqlite_exec(db, "COMMIT") != 0) return 12;

  if (nishsqlite_begin_read(db) != 0) return 13;
  if (!seeks(db, "one", 1)) return 14;
  if (!seeks(db, "two", 2)) return 15;
  if (!seeks(db, "three", 3)) return 16;
  if (nishsqlite_end_read(db) != 0 || nishsqlite_close(db) != 0) return 17;
  printf("%d\n", compared);
  return 0;
}
