/* Names a handle class and its module cannot use as the header spells them. */
#define OWNED(t) __attribute__((ownership_returns(t)))
#define TAKES(t, n) __attribute__((ownership_takes(t, n)))

struct box;
struct box *box_new(void) OWNED(box);
/* The free is named like the local of a method. */
void p(struct box *b) TAKES(box, 1);
/* A method reads the pointer and then a string that may be null. */
int box_name(struct box *b, const char *_Nullable name);
int constructor(struct box *b);
/* The module needs `misuse` from `nish:panic` under another name. */
int misuse(void);

/* A struct without a name of its own, and two that would share one. */
typedef struct { int x; } *nameless;
nameless nameless_new(void) OWNED(nameless);
void nameless_free(nameless n) TAKES(nameless, 1);
struct twin;
typedef struct other twin;
struct twin *twin_new(void) OWNED(twin);
void twin_free(struct twin *t) TAKES(twin, 1);
twin *other_new(void) OWNED(other);
void other_free(twin *t) TAKES(other, 1);

/* A struct that shares its name with the typedef of an anonymous one, declared
   only and complete; and one whose name is not ASCII. */
typedef struct { int x; } solo;
solo *solo_first(void);
struct solo;
struct solo *solo_new(void) OWNED(solo);
void solo_free(struct solo *s) TAKES(solo, 1);
typedef struct { int x; } both;
both *both_first(void);
struct both { int y; };
struct both *both_new(void) OWNED(both);
void both_free(struct both *b) TAKES(both, 1);
struct café;
struct café *cafe_new(void) OWNED(cafe);
void cafe_free(struct café *c) TAKES(cafe, 1);

/* A static free of a pointer no struct names: the comment gives its wrapper. */
void *blob_new(void) OWNED(blob);
static inline void blob_free(void *b) TAKES(blob, 1);
static inline void blob_free(void *b) { (void)b; }

/* A wrapper's first name can be a typedef's, a variable's or a macro's. */
typedef int one_inline;
extern int two_inline;
#define three_inline 3
static inline int one(int x) { return x; }
static inline int two(int x) { return x; }
static inline int three(int x) { return x; }

/* So can an enum constant's or a struct's, for a function and for a macro. */
enum { four_inline = 1, FIVE_macro = 2 };
struct SIX_macro { int x; };
static inline int four(int x) { return x; }
#define FIVE(x) ((x) + 1)
#define SIX(x) ((x) + 2)

/* A macro whose text names the function that frees a box is not bound. */
#define box_destroy(b) p(b)

/* A mark on a typedef or a variable is about no function the module binds. */
typedef struct box *(*box_maker)(void) OWNED(box);
extern void (*box_ender)(struct box *b) TAKES(box, 1);
struct box *box_copy(struct box *b, box_maker with) OWNED(box);

/* An owned pointer names the wrapper of the inline function that frees it. */
void *raw_new(void) OWNED(raw);
static inline void TAKES(raw, 1) raw_free(void *r) { (void)r; }

/* A free that takes a string cannot take the `CPtr`; one that takes an `int *` can. */
char *text_new(void) OWNED(text);
void text_free(const char *t) TAKES(text, 1);
int *count_new(void) OWNED(count);
void count_free(int *c) TAKES(count, 1);
