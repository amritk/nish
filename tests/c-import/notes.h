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
const char *_Nonnull title_sure(int id) NOTE("nish:string");
const char *_Nonnull title_sure_plain(int id);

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
int next_ptr_plain(void **value);
struct node;
int next_node(struct node **value NOTE("nish:out"));
int next_node_plain(struct node **value);
int next_float(float *value NOTE("nish:out"));
int next_float_plain(float *value);
int next_byte(unsigned char *value NOTE("nish:out"));
int next_byte_plain(unsigned char *value);
/* As a parameter, an array is a pointer to its first element. */
int next_pair(int fds[2]);
int next_size(size_t *value NOTE("nish:out"));
int next_size_plain(size_t *_Nullable value);

/* A later declaration may say it, or say it again. */
int put_late(const void *data, size_t len);
int put_late(const void *data NOTE("nish:size(len)"), size_t len);
int put_twice(const void *data NOTE("nish:size(len)"), size_t len);
int put_twice(const void *data NOTE("nish:size(len)"), size_t len);

/* An annotation counts by the names of the declaration it stands in. */
int put_swapped(const void *data, size_t a, size_t b);
int put_swapped(const void *data NOTE("nish:size(a)"), size_t b, size_t a);
int put_renamed(const void *data NOTE("nish:size(a)"), size_t a, size_t b);
int put_renamed(const void *data, size_t b, size_t a);
int put_unnamed(const void *, size_t);
int put_unnamed(const void *data NOTE("nish:size(len)"), size_t len);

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
#elif BAD == 22
int bad(const void *data, size_t len);
int bad(const void *bytes NOTE("nish:size(len)"), size_t count);
#elif BAD == 23
/* No declaration names the parameter, and the module's name for it is not the header's. */
int bad(const void *data NOTE("nish:size(arg1)"), size_t);
#elif BAD == 24
int bad(const void *data NOTE("nish:size(a)"), size_t a, size_t b);
int bad(const void *data NOTE("nish:size(a)"), size_t b, size_t a);
#elif BAD == 25
void *bad_make(void) __attribute__((ownership_returns(blob)));
void bad(void *data NOTE("nish:size(len)"), size_t len) __attribute__((ownership_takes(blob, 1)));
#endif
