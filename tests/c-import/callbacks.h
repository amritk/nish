// WP99 S25: a parameter that is a pointer to a function of scalars and
// pointers is bound as the lent callback type; every other shape is listed.
#include <stddef.h>

typedef struct cb_db cb_db;
typedef struct { int a; } cb_point;
typedef union { int a; float b; } cb_either;
typedef int (*cb_compare)(const void *a, const void *b);
typedef int cb_fn(int);

// qsort's shape, sqlite3_exec's, and the functions of bench/c-callback.
void cb_qsort(void *base, size_t count, size_t size, cb_compare compare);
int cb_exec(cb_db *db, const char *sql, int (*callback)(void *, int, char **, char **), void *ctx, char **errmsg);
void cb_sink_n(int n);
void cb_sink_pp(const char *a, const char *b);
void cb_sink_len(int n);
void *cb_bench_open(void);
int cb_bench_close(void *db);

// Only `_Nullable` lets a call pass null.
int cb_maybe(int (*_Nullable f)(void *ctx, int n), void *_Nullable ctx);
int cb_maybe_typedef(cb_compare _Nullable compare);
int cb_never(int (*_Nonnull f)(void *ctx, int n), void *_Nullable ctx);
int cb_unmarked(int (*f)(void *ctx, int n));
int cb_overridden(int (*f)(void *ctx, int n)); // `nullable` in callbacks.overrides.json

// The ways C spells one: a function type is adjusted to a pointer to it.
int cb_function(cb_fn f);
int cb_pointer(cb_fn *f);
int cb_const(int (*const f)(int));
void cb_void(void (*f)(void));
void cb_scalars(void (*f)(double, float, signed char, unsigned char, short, unsigned, long, unsigned long, _Bool));
void cb_pointers(void (*f)(const char *, int *, char **, cb_db *, cb_point *));
int cb_array(int (*f)(int x[4], int n));

// Not bound, each with its reason.
int cb_struct(int (*f)(cb_point));
int cb_union(int (*f)(cb_either));
int cb_returns_struct(cb_point (*f)(int));
int cb_variadic(int (*f)(int, ...));
int cb_unprototyped(int (*f)());
int cb_returns_pointer(void *(*f)(int));
int cb_takes_callback(int (*f)(int (*g)(int)));
int cb_takes_typedef(int (*f)(cb_fn *g));
int cb_takes_two(int (*f)(int n, int (*g)(int, int)));
int cb_returns_callback(int (*(*f)(int))(int));
int cb_out(int (**f)(int));
int cb_long_double(void (*f)(long double));
int cb_long_doubles(void (*f)(long double *));
int (*cb_result(int n))(int);
