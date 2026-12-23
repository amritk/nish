/* `allow` picks the one of two functions that frees a handle, and says nothing of a macro. */
#define OWNED(t) __attribute__((ownership_returns(t)))
#define TAKES(t, n) __attribute__((ownership_takes(t, n)))

struct pair;
struct pair *pair_new(void) OWNED(pair) __attribute__((returns_nonnull));
void pair_free(struct pair *p) TAKES(pair, 1);
void pair_free_now(struct pair *p) TAKES(pair, 1);
/* Neither null nor checked, so the module imports no `misuse`. */
int pair_sum(struct pair *p);
#define PAIR_WIDTH(n) ((n) * 2)
/* Frees a pair too, or keeps one, where the class calls another function. */
void pair_keep(struct pair *p, int how) __attribute__((ownership_holds(pair, 1)));
#define PAIR_KILL(p) pair_free_now(p)
#define PAIR_KEEP(p) pair_keep((p), 0)
