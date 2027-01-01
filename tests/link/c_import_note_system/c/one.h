/* This makes libgen.h promise a result that is never null, which the C library does not. */
#define dirname(path) dirname(path) __attribute__((returns_nonnull))
#include <libgen.h>
int one(void);
