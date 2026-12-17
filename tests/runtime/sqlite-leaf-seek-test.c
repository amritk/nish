/* countRange's seek from the leaf a cursor is already on, and its walk's
 * stop on the index's last entry (runtime/sqlite/nish-sqlite.c, `leaf_seek`
 * and `count_next`), against SQL and a cold descent from the root.
 *
 * One unit with the adapter, as tests/runtime/sqlite-seek-test.c is, so the
 * test can call the leaf seek directly and compare where each BtCursor
 * stands.
 *
 * Indexes on 512-byte pages, each its own table's: `asc` (k ASC),
 * `desc` (k DESC), `wide` (k, b) whose b is 200 bytes, so every entry
 * leaves its page and the leaf seek must decline it, `one`, whose index is a
 * single leaf (the root), and `empty`. Keys run from -300 to 1,300 with 0 to 6
 * entries each, a run of 150 entries of 500 that spans leaves, INT64_MIN and
 * INT64_MAX, and in `asc` and `desc` also NULLs, a REAL and a TEXT value,
 * which only SQLite's record compare reads. Each table's depth is checked, so
 * a change of page layout cannot quietly make one shallower.
 *
 * Each count is made on three cursors: `warm`, which keeps its place from one
 * count to the next; `twin`, which makes every move `warm` makes, so it stands
 * where `warm` does, and on which `leaf_seek` is first called directly; and
 * `cold`, cleared before each count so its seek descends from the root. The
 * counts must equal SQL's `count(*) ... WHERE k = ?` key by key, `warm` and
 * `cold` must end on the same page and cell, and wherever `leaf_seek`
 * answers, the entry it lands on (stepped past when it answers res < 0) must
 * be the one `sqlite3BtreeIndexMoveto` lands on from the root.
 *
 * Targets: every key present, the gaps beside them and past both ends, in a
 * seeded order, each followed by one within 3 and a span of up to 6 keys;
 * then runs of 40 consecutive keys down and up from seeded starts, as a feed
 * page counts its posts one at a time; then counts after the cursor was moved
 * by first, last and a SEEK_GE, after a write in the same transaction saved
 * the cursor (CURSOR_REQUIRESEEK: an insert next to its entry, then a delete
 * of the run it stands in; `write_under` says how the write leaves the
 * cursors open), on a fresh cursor on no row, and on the empty index. Each
 * leaf path must be taken: on the leaf, onto the index's first entry, past
 * its last, and declined.
 *
 * Exit 0 with the count of counts compared on stdout; any other exit names
 * the step that failed. */

#include "nish-sqlite.c"

#include <stdio.h>
#include <string.h>

static int32_t db;
static char sql[1 << 12];
static uint32_t rng = 2463534242u;
static int counted;
/* How often each leaf path answered: on the leaf, onto the index's first
 * entry, past its last; and how often it declined. How often `count_back`
 * counted from where the twin stood, how often it declined before writing
 * a count, and how often after (only a corrupt page should give that). */
static int on_leaf, at_first, past_end, declined;
static int backs, back_clean, back_dirty;

static uint32_t next_rand(void) {
  rng ^= rng << 13;
  rng ^= rng >> 17;
  rng ^= rng << 5;
  return rng;
}

/* `s` run on the connection as one of the adapter's own statements, which
 * its authorizer lets pass: a write through `nishsqlite_exec` frees every
 * cursor (`nishsqlite_authorize`), so this is how a write reaches cursors
 * that stay open, and SQLite saves each one on the tree it changes
 * (CURSOR_REQUIRESEEK). */
static int write_under(const char *s) {
  nishsqlite_conn *c = conn_of(db);
  c->internal = 1;
  int rc = sqlite3_exec(c->db, s, NULL, NULL, NULL);
  c->internal = 0;
  if (rc != SQLITE_OK) fprintf(stderr, "%s: %d\n", s, rc);
  return rc == SQLITE_OK;
}

static int run(const char *s) {
  int rc = nishsqlite_exec(db, s);
  if (rc != 0) fprintf(stderr, "%s: %d %s\n", s, rc, nishsqlite_errmsg(db));
  return rc == 0;
}

/* SQL's count of `tbl`'s rows whose k is `k`. */
static int64_t sql_count(const char *tbl, int64_t k) {
  snprintf(sql, sizeof sql, "SELECT count(*) FROM %s WHERE k = %lld", tbl, (long long)k);
  int32_t s = nishsqlite_prepare(db, sql);
  if (s <= 0 || nishsqlite_step(s) != 100) return -1;
  int64_t n = nishsqlite_column_i64(s, 0);
  return nishsqlite_finalize(s) == 0 ? n : -1;
}

/* Where each BtCursor stands: state, page and cell. */
static int same_place(BtCursor *x, BtCursor *y) {
  if (x->eState != y->eState) return 0;
  if (x->eState != CURSOR_VALID) return 1;
  return x->pPage->pgno == y->pPage->pgno && x->ix == y->ix && x->iPage == y->iPage;
}

/* `leaf_seek` on `twin` for a count from `lo`, against a cold
 * `sqlite3BtreeIndexMoveto` on `cold`: where it answers, both must reach the
 * same first entry at or past the key. 0 on a mismatch. */
static int probe_leaf(int32_t twin, int32_t cold, int64_t lo, int64_t hi) {
  nishsqlite_cursor *t = cursor_of(twin), *c = cursor_of(cold);
  int desc = (t->ki->aSortFlags[0] & KEYINFO_ORDER_DESC) != 0;
  int64_t k = desc ? hi : lo;
  int start = t->bt->eState == CURSOR_VALID;
  int last_page = start && t->bt->pPage->leaf && cursorOnLastPage(t->bt);
  sqlite3VdbeMemSetInt64(&t->key[0], k);
  sqlite3VdbeMemSetInt64(&c->key[0], k);
  UnpackedRecord *tk = seek_key(t, 1, 1), *ck = seek_key(c, 1, 1);
  int tres = 0, cres = 0, ok = 1;
  if (leaf_seek(t->bt, tk, k, desc, &tres)) {
    if (!start) return 0;
    sqlite3BtreeClearCursor(c->bt);
    int rc = sqlite3BtreeIndexMoveto(c->bt, ck, &cres);
    if (rc != SQLITE_OK) return 0;
    int trc = tres < 0 ? count_next(t->bt) : SQLITE_OK;
    int crc = cres < 0 ? sqlite3BtreeNext(c->bt, 0) : SQLITE_OK;
    if (trc != crc) ok = 0;
    if (ok && trc == SQLITE_OK) ok = same_place(t->bt, c->bt);
    if (ok && trc == SQLITE_DONE) {
      past_end++;
      ok = last_page;
    } else if (t->bt->ix == 0 && t->bt->iPage == 0 && cres > 0) {
      at_first++;
    } else {
      on_leaf++;
    }
  } else {
    declined++;
  }
  sqlite3VdbeMemSetNull(&t->key[0]);
  sqlite3VdbeMemSetNull(&c->key[0]);
  return ok;
}

/* Counts [lo, hi] on `warm` and `twin` (after probing the twin's leaf seek)
 * and on `cold` from the root: each key's count must be SQL's, and `warm` and
 * `cold` must end on the same entry. 0 on a mismatch. */
static int count_all(const char *tbl, int32_t warm, int32_t twin, int32_t cold, int64_t lo, int64_t hi) {
  /* `count_back` on the twin first, from where it stands, which is where
   * `warm` stands: where it answers, its counts must be the count's. */
  int64_t back[64] = {0};
  int32_t back_total = -1;
  if ((uint64_t)hi - (uint64_t)lo < 64) {
    nishsqlite_cursor *t = cursor_of(twin);
    int desc = (t->ki->aSortFlags[0] & KEYINFO_ORDER_DESC) != 0;
    int32_t got = 0;
    int r = count_back(t->bt, lo, hi, desc, back, &got);
    if (r > 0) {
      back_total = got;
      backs++;
    } else if (r == 0) {
      back_clean++;
    } else {
      back_dirty++;
    }
  }
  if (!probe_leaf(twin, cold, lo, hi)) {
    fprintf(stderr, "%s: leaf seek for [%lld, %lld]\n", tbl, (long long)lo, (long long)hi);
    return 0;
  }
  sqlite3BtreeClearCursor(cursor_of(cold)->bt);
  int32_t a = nishsqlite_cursor_count_range(warm, lo, hi, 64);
  int32_t b = nishsqlite_cursor_count_range(cold, lo, hi, 64);
  int32_t t = nishsqlite_cursor_count_range(twin, lo, hi, 64);
  if (a < 0 || a != b || a != t) {
    fprintf(stderr, "%s: count [%lld, %lld]: %d, cold %d, twin %d\n", tbl, (long long)lo, (long long)hi, a, b, t);
    return 0;
  }
  int64_t total = 0;
  for (int64_t k = lo;; k++) {
    int64_t n = nishsqlite_cursor_count_at(warm, (uint64_t)(k - lo));
    if (n != sql_count(tbl, k) || n != nishsqlite_cursor_count_at(cold, (uint64_t)(k - lo)) ||
        (back_total >= 0 && n != back[(uint64_t)k - (uint64_t)lo])) {
      fprintf(stderr, "%s: key %lld counts %lld, SQL %lld\n", tbl, (long long)k, (long long)n,
              (long long)sql_count(tbl, k));
      return 0;
    }
    total += n;
    if (k == hi) break;
  }
  if ((back_total >= 0 && back_total != a) || total != a || !same_place(cursor_of(warm)->bt, cursor_of(cold)->bt) ||
      !same_place(cursor_of(warm)->bt, cursor_of(twin)->bt)) {
    fprintf(stderr, "%s: [%lld, %lld] ends elsewhere\n", tbl, (long long)lo, (long long)hi);
    return 0;
  }
  counted++;
  return 1;
}

/* A span from `lo` of `w` more keys, kept inside the i64 range. */
static int count_span(const char *tbl, int32_t warm, int32_t twin, int32_t cold, int64_t lo, int w) {
  int64_t hi = lo <= INT64_MAX - w ? lo + w : INT64_MAX;
  return count_all(tbl, warm, twin, cold, lo, hi);
}

static int64_t keys[4096];
static int nkeys;

static void key(int64_t k) {
  if (nkeys < (int)(sizeof keys / sizeof keys[0])) keys[nkeys++] = k;
}

/* Fills `tbl` (made by the caller, with an index on k first): the keys below
 * and, unless `plain`, a NULL, a REAL and a TEXT value. Each b is `blen`
 * bytes. */
static int fill(const char *tbl, int blen, int plain) {
  for (int64_t k = -300; k <= 1300; k++) {
    int dups = k == 500 ? 150 : (int)((k * 7 + 3) % 7 + 7) % 7;
    for (int d = 0; d < dups; d++) {
      snprintf(sql, sizeof sql, "INSERT INTO %s (k, b) VALUES (%lld, zeroblob(%d))", tbl, (long long)k, blen);
      if (!run(sql)) return 0;
    }
  }
  snprintf(sql, sizeof sql,
           "INSERT INTO %s (k, b) VALUES (-9223372036854775807 - 1, zeroblob(%d)), (9223372036854775807, zeroblob(%d))",
           tbl, blen, blen);
  if (!run(sql)) return 0;
  if (plain) return 1;
  snprintf(sql, sizeof sql, "INSERT INTO %s (k, b) VALUES (NULL, x''), (2.5, x''), ('abc', x''), (NULL, x'')", tbl);
  return run(sql);
}

/* The depth of index `ix`'s tree, read by walking a cursor to its last entry. */
static int depth(int32_t cur) {
  int r = nishsqlite_cursor_last(cur);
  return r == 1 ? cursor_of(cur)->bt->iPage + 1 : r == 0 ? 0 : -1;
}

static int counts(const char *tbl, const char *ix, const char *cols, int levels) {
  int32_t warm = nishsqlite_cursor_open(db, ix, cols);
  int32_t twin = nishsqlite_cursor_open(db, ix, cols);
  int32_t cold = nishsqlite_cursor_open(db, ix, cols);
  if (warm <= 0 || twin <= 0 || cold <= 0) {
    fprintf(stderr, "%s: cursors %d %d %d\n", ix, warm, twin, cold);
    return 0;
  }
  if (depth(cold) != levels) {
    fprintf(stderr, "%s is %d levels deep, not %d\n", ix, depth(cold), levels);
    return 0;
  }
  /* A fresh cursor is on no row: the first count descends. */
  if (!count_all(tbl, warm, twin, cold, 7, 9)) return 0;
  nkeys = 0;
  snprintf(sql, sizeof sql, "SELECT DISTINCT k FROM %s WHERE typeof(k) = 'integer' ORDER BY k", tbl);
  int32_t s = nishsqlite_prepare(db, sql);
  if (s <= 0) return 0;
  while (nishsqlite_step(s) == 100) {
    int64_t k = nishsqlite_column_i64(s, 0);
    key(k);
    if (k > INT64_MIN) key(k - 1);
    if (k < INT64_MAX) key(k + 1);
  }
  if (nishsqlite_finalize(s) != 0) return 0;
  for (int i = nkeys - 1; i > 0; i--) {
    int j = (int)(next_rand() % (uint32_t)(i + 1));
    int64_t t = keys[i];
    keys[i] = keys[j];
    keys[j] = t;
  }
  for (int i = 0; i < nkeys; i++) {
    int64_t k = keys[i];
    if (!count_span(tbl, warm, twin, cold, k, 0)) return 0;
    int64_t d = (int64_t)(next_rand() % 7) - 3;
    int64_t near = (d < 0 && k < INT64_MIN - d) || (d > 0 && k > INT64_MAX - d) ? k : k + d;
    if (!count_span(tbl, warm, twin, cold, near, 0)) return 0;
    if (!count_span(tbl, warm, twin, cold, near, (int)(next_rand() % 6))) return 0;
  }
  /* Runs of consecutive keys, down and up. */
  for (int r = 0; r < 12; r++) {
    int64_t start = (int64_t)(next_rand() % 1700) - 350;
    for (int j = 0; j < 40; j++)
      if (!count_span(tbl, warm, twin, cold, r & 1 ? start + j : start - j, 0)) return 0;
  }
  /* After other moves: first, last, a SEEK_GE. */
  if (nishsqlite_cursor_first(warm) < 0 || nishsqlite_cursor_first(twin) < 0) return 0;
  if (!count_span(tbl, warm, twin, cold, -250, 2)) return 0;
  if (nishsqlite_cursor_last(warm) < 0 || nishsqlite_cursor_last(twin) < 0) return 0;
  if (!count_span(tbl, warm, twin, cold, 1290, 4)) return 0;
  if (nishsqlite_key_reset(warm) || nishsqlite_key_i64(warm, 300) || nishsqlite_cursor_seek(warm, 1) < 0) return 0;
  if (nishsqlite_key_reset(twin) || nishsqlite_key_i64(twin, 300) || nishsqlite_cursor_seek(twin, 1) < 0) return 0;
  if (!count_span(tbl, warm, twin, cold, 301, 1)) return 0;
  /* A write saves the cursors on the index: the next count reseeks. */
  if (!count_span(tbl, warm, twin, cold, 600, 0)) return 0;
  snprintf(sql, sizeof sql, "INSERT INTO %s (k, b) VALUES (600, x''), (601, x''), (599, x'')", tbl);
  int was = cursor_of(warm)->bt->eState;
  if (!write_under(sql)) return 0;
  if (was == CURSOR_VALID ? cursor_of(warm)->bt->eState != CURSOR_REQUIRESEEK : levels > 0) {
    fprintf(stderr, "%s: the insert left the cursor in state %d\n", ix, cursor_of(warm)->bt->eState);
    return 0;
  }
  if (!count_span(tbl, warm, twin, cold, 600, 0) || !count_span(tbl, warm, twin, cold, 598, 3)) return 0;
  if (!count_span(tbl, warm, twin, cold, 500, 0)) return 0;
  snprintf(sql, sizeof sql, "DELETE FROM %s WHERE k BETWEEN 495 AND 505 OR k = 600", tbl);
  if (!write_under(sql)) return 0;
  if (cursor_of(warm)->bt->eState != CURSOR_REQUIRESEEK) {
    fprintf(stderr, "%s: the delete left the cursor in state %d\n", ix, cursor_of(warm)->bt->eState);
    return 0;
  }
  if (!count_span(tbl, warm, twin, cold, 500, 0) || !count_span(tbl, warm, twin, cold, 490, 20)) return 0;
  return nishsqlite_cursor_close(warm) == 0 && nishsqlite_cursor_close(twin) == 0 &&
         nishsqlite_cursor_close(cold) == 0;
}

int main(int argc, char **argv) {
  if (argc < 2) return 2;
  remove(argv[1]);
  db = nishsqlite_open(argv[1], 6, 0);
  if (db <= 0) return 3;
  if (!run("PRAGMA page_size = 512") ||
      !run("CREATE TABLE asc_t (k INTEGER, b BLOB); CREATE INDEX asc_ix ON asc_t (k)") ||
      !run("CREATE TABLE desc_t (k INTEGER, b BLOB); CREATE INDEX desc_ix ON desc_t (k DESC)") ||
      !run("CREATE TABLE wide_t (k INTEGER, b BLOB); CREATE INDEX wide_ix ON wide_t (k, b)") ||
      !run("CREATE TABLE one_t (k INTEGER, b BLOB); CREATE INDEX one_ix ON one_t (k)") ||
      !run("CREATE TABLE empty_t (k INTEGER, b BLOB); CREATE INDEX empty_ix ON empty_t (k)"))
    return 4;
  if (!run("BEGIN") || !fill("asc_t", 0, 0) || !fill("desc_t", 0, 0) || !fill("wide_t", 200, 1)) return 5;
  if (!run("INSERT INTO wide_t (k, b) VALUES ('abc', zeroblob(300)), (2.5, zeroblob(300)), (NULL, zeroblob(300))"))
    return 6;
  if (!run("INSERT INTO one_t (k, b) VALUES (1, x''), (3, x''), (3, x''), (5, x''), (8, x'')")) return 6;
  if (!run("COMMIT")) return 8;

  if (nishsqlite_begin_read(db) != 0) return 9;
  if (!counts("asc_t", "asc_ix", "k,rowid", 3)) return 10;
  if (!counts("desc_t", "desc_ix", "k DESC,rowid", 3)) return 11;
  if (!counts("wide_t", "wide_ix", "k,b,rowid", 4)) return 12;
  if (!counts("one_t", "one_ix", "k,rowid", 1)) return 13;
  if (!counts("empty_t", "empty_ix", "k,rowid", 0)) return 14;
  if (nishsqlite_end_read(db) != 0 || nishsqlite_close(db) != 0) return 16;
  /* Every leaf path was taken, and the leaf seeks declined some seeks. */
  if (on_leaf < 1000 || at_first < 1 || past_end < 1 || declined < 100) {
    fprintf(stderr, "paths: on the leaf %d, first %d, past the end %d, declined %d\n", on_leaf, at_first, past_end,
            declined);
    return 17;
  }
  /* And `count_back` counted, and declined. */
  if (backs < 1000 || back_clean < 100) {
    fprintf(stderr, "count_back: counted %d, declined %d clean and %d after counting\n", backs, back_clean, back_dirty);
    return 18;
  }
  printf("%d\n", counted);
  return 0;
}
