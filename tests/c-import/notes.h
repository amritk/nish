/* The `nish:` annotations on a function and its parameters, each beside the
 * same shape without one. BAD picks a declaration the importer refuses. */
#include <stddef.h>
#include <stdint.h>
#define NOTE(text) __attribute__((annotate(text)))

/* `nish:string`: the result ends in a NUL. */
char *title_copy(int id) NOTE("nish:string");
char *title_raw(int id);
const char *title_const(int id) NOTE("nish:string");
const char *title_plain(int id);

/* `nish:string(n)`: bytes passed with their length, which no NUL has to end. */
int say(const char *text NOTE("nish:string(len)"), size_t len);
int say_plain(const char *text, size_t len);

/* `nish:size(n)` and `nish:count(n)`: n bytes, or n elements. */
int put_bytes(const void *data NOTE("nish:size(len)"), size_t len);
int put_bytes_nonnull(NOTE("nish:size(len)") const void *_Nonnull data, size_t len);
int put_plain(const void *data, size_t len);
int put_floats(const float *xs NOTE("nish:count(n)"), uint32_t n);
int put_floats_plain(const float *xs, uint32_t n);
int take_bytes(void *into NOTE("nish:size(got)"), size_t *got);

/* `nish:out`: one element written. */
int next_int(int *value NOTE("nish:out"));
int next_int_plain(int *value);
int next_ptr(void **value NOTE("nish:out"));

/* A later declaration may say it, or say it again. */
int put_late(const void *data, size_t len);
int put_late(const void *data NOTE("nish:size(len)"), size_t len);
int put_twice(const void *data NOTE("nish:size(len)"), size_t len);
int put_twice(const void *data NOTE("nish:size(len)"), size_t len);

/* Another tool's annotation is none of ours. */
int other_tool(const void *data NOTE("lint:size(len)"), size_t len) NOTE("lint:string");

#ifndef BAD
#elif BAD == 1
int bad(const void *data NOTE("nish:count"), size_t len);
#elif BAD == 2
int bad(const void *data NOTE("nish:size(length)"), size_t len);
#elif BAD == 3
int bad(const uint32_t *data NOTE("nish:size(len)"), size_t len);
#elif BAD == 4
int bad(NOTE("nish:size(len)") const void *_Nullable data, size_t len);
#elif BAD == 5
int bad(const void *data NOTE("nish:size(len)"), int len);
#elif BAD == 6
int bad(const void *data NOTE("nish:size(len)"), unsigned char *len NOTE("nish:size(n)"), size_t n);
#elif BAD == 7
int bad(const void *data NOTE("nish:size(a)") NOTE("nish:size(b)"), size_t a, size_t b);
#elif BAD == 8
int bad(const int *value NOTE("nish:out"));
#elif BAD == 9
int *bad(void) NOTE("nish:string");
#elif BAD == 10
int bad(const void *text NOTE("nish:string(len)"), size_t len);
#elif BAD == 11
char *bad(void) NOTE("nish:string") __attribute__((ownership_returns(text)));
void bad_free(char *text) __attribute__((ownership_takes(text, 1)));
#elif BAD == 12
int bad(int (*f)(void *ctx), void *ctx) NOTE("nish:keeps(ctx)");
#elif BAD == 13
int bad(const void *data NOTE("nish:size(64)"));
#elif BAD == 14
int bad(void *data NOTE("nish:size(*len)"), size_t *len);
#elif BAD == 15
int bad(const void *data, size_t len) NOTE("nish:size(len)");
#elif BAD == 16
struct bad {
  char *text NOTE("nish:string");
};
#elif BAD == 17
char *bad(size_t len) NOTE("nish:string(len)");
#elif BAD == 18
int bad(const char *text NOTE("nish:string"));
#elif BAD == 19
extern int bad NOTE("nish:count(n)");
#elif BAD == 20
/* A macro after `_Nonnull` hides it from clang's type. */
int bad(const void *_Nonnull data NOTE("nish:size(len)"), size_t len);
#elif BAD == 21
int bad(_Bool *out NOTE("nish:out"));
#endif
