/* Opens and closes an in-memory database for db.ts: `sqlite3_open` hands its
 * handle back through a `sqlite3 **`, which a `declare function` cannot take. */
#include <stddef.h>

typedef struct sqlite3 sqlite3;
int sqlite3_open(const char *filename, sqlite3 **db);
int sqlite3_close(sqlite3 *db);

void *cb_sqlite_open(void) {
  sqlite3 *db = NULL;
  if (sqlite3_open(":memory:", &db) != 0) {
    sqlite3_close(db);
    return NULL;
  }
  return db;
}

int cb_sqlite_close(void *db) { return sqlite3_close((sqlite3 *)db); }
