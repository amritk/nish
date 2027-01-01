#include <stddef.h>
#include <stdint.h>
#define SIZE(n) __attribute__((annotate("nish:size(" #n ")")))
#define OWNED(t) __attribute__((ownership_returns(t)))
#define TAKES(t, n) __attribute__((ownership_takes(t, n)))
typedef struct db db;
int db_open(const char *path, db **out __attribute__((annotate("nish:out"))));
void db_close(db *d);
char *db_error(db *d) OWNED(db_text);
void db_free_error(char *message) TAKES(db_text, 1);
char *db_path(db *d) __attribute__((returns_nonnull)) OWNED(db_text);
const char *_Nonnull db_name(db *d) __attribute__((annotate("nish:string")));
int64_t db_write(db *d, const void *data SIZE(len), size_t len);
int64_t db_read(db *d, void *into SIZE(cap), size_t cap);
int db_rename(db *d, const char *_Nullable name);
uint8_t db_flags(db *d, uint16_t mask, unsigned long long seed, float scale);
signed char db_tiny(short s);
int internal_helper(int x);
