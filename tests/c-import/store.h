#include <stdint.h>
#define COUNT(n) __attribute__((annotate("nish:count(" #n ")")))

/** One open store. */
struct store;

/** Opens the store at a path. */
struct store *store_open(const char *path)
    __attribute__((ownership_returns(store)));
void store_close(struct store *s) __attribute__((ownership_takes(store, 1)));
int store_put(struct store *s, const uint8_t *from COUNT(from_len), uint32_t from_len);

static inline int store_put_byte(struct store *s, uint8_t b) {
  return store_put(s, &b, 1);
}
#define store_flush(s) store_put((s), 0, 0)
