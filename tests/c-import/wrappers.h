/* Functions without a symbol: c-import writes a companion C file with one real
 * function for each static function here and each macro the overrides type. */
#include <stdlib.h>

struct pool {
  int used;
};

static struct pool *pool_new(int used) __attribute__((ownership_returns(pool)));
static struct pool *pool_new(int used) {
  struct pool *p = malloc(sizeof *p);
  if (p != NULL) {
    p->used = used;
  }
  return p;
}
static inline void pool_free(struct pool *p) __attribute__((ownership_takes(pool, 1)));
static inline void pool_free(struct pool *p) { free(p); }

/* A method of the handle, as the macro is. */
static inline int pool_used(const struct pool *p) { return p->used; }
#define POOL_TAKE(p, n) ((p)->used += (n))
#define POOL_RESET(p) ((void)((p)->used = 0))
/* Reads a variable of the header, which no parameter of a wrapper may hide. */
extern int arg0;
#define ADD_ARG0(n) (arg0 + (n))
/* Named as a function of the C library, whose symbol the wrapper leaves alone. */
#define puts(n) ((n) + 1)
/* An attribute under a name of the header's own. */
#define NEVER_NULL __attribute__((returns_nonnull))
#define NOT_NULL __attribute__((nonnull))
#define NN _Nonnull
typedef struct pool *_Nonnull pool_ref;
/* Left out: no override gives it a signature. */
#define POOL_PEEK(p) ((p)->used)
/* Left out too. A signature may not turn one pointer into another. */
#define POOL_SELF(p) (p)

/* The companion defines WRAP_SCALE as this import does. */
static inline int scaled(int x) { return x * WRAP_SCALE; }

/* The wrapper's first name is taken, by a function and then by a macro. */
static inline int twice(int x) { return x + x; }
int twice_inline(int x);
#define twice_inline_ 1

/* The call must reach the function, not the macro that stands in front of it. */
static inline int shadowed(int x) { return x + 1; }
#define shadowed(x) (-1)

static inline __attribute__((annotate("nish:string"))) const char *label(void) { return "pool"; }
static inline _Bool both(_Bool a, _Bool b) { return a && b; }

/* Left out, each for its own reason. */
static int promised(int x);
inline int no_symbol(int x) { return x; }
static inline int call(int (*f)(int), int x) { return f(x); }
struct café;
static inline int spelled(struct café *c) { return c != NULL; }
static inline int many(int n, ...) { return n; }
static inline void stop(void) __attribute__((noreturn));
static inline void stop(void) { abort(); }
static inline int gone(int x) __attribute__((unavailable("removed")));
static inline int gone(int x) { return x; }
static inline int gone_too(int x) __attribute__((unavailable("removed")));
static inline int gone_too(int x) { return x; }
/* Only code generation refuses to inline this into a plain function. */
static inline __attribute__((always_inline, target("avx512f"))) int wide(int x) { return x; }
