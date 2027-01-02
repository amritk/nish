/* Owned results: the header's ownership attributes make a handle class. */
#include <stddef.h>
#include <stdint.h>
#define COUNT(n) __attribute__((annotate("nish:count(" #n ")")))
#define OWNED(t) __attribute__((ownership_returns(t)))
#define TAKES(t, n) __attribute__((ownership_takes(t, n)))
#define NOTE(text) __attribute__((annotate(text)))
#define HOLDS(t, n) __attribute__((ownership_holds(t, n)))

/** One open file. */
struct file;
/** Opens the file at a path. */
struct file *file_open(const char *path, int flags) OWNED(file);
/** Closes it. */
void file_close(struct file *f) TAKES(file, 1);
/** Reads up to a buffer's length of bytes. */
int file_read(struct file *f, uint8_t *into COUNT(into_len), size_t into_len);
int file_write(struct file *f, const uint8_t *from COUNT(from_len), uint32_t from_len);
void file_label(struct file *f, const char *_Nullable label);
int file_tag(int kind, struct file *f, const char *tag);
int file_copy(struct file *to, struct file *from);
const char *file_error(const struct file *f) NOTE("nish:string");
/* Unannotated, so a `CPtr`, which no method can give back. */
const char *file_plain_error(const struct file *f);
/* A parameter named like the function, and like the method's own local. */
int file_p(struct file *f, int file_p, int p);
/* Lent back, not owned: still a pointer. */
struct file *file_current(void);
/* Reached through a pointer to a pointer: an out class, not a handle. */
int file_try(struct file **out NOTE("nish:out"));

/* Never null, and complete, so its class name was the struct's own. The free
   returns a value, which the dispose drops. */
typedef struct { int width; int height; } image;
image *image_new(int width, int height, const char *title) OWNED(image) __attribute__((returns_nonnull));
int image_free(image *i) TAKES(image, 1);
int image_width(const image *i);
void image_draw(image *i, struct file *to);

/* A union, freed through a `void *` that frees a `node` too. */
union cell { int i; double d; };
union cell *cell_new(void) OWNED(pool);
struct node;
struct node *node_new(void) OWNED(pool);
void pool_free(void *p) TAKES(pool, 1);
int node_depth(struct node *n);

/* No struct to name a class for: a comment says who frees it. */
void *raw_alloc(size_t n) OWNED(raw);
void raw_free(void *p) TAKES(raw, 1);
void raw_drop(void *p) TAKES(raw, 1);
char *text_dup(const char *s) OWNED(text);

/* What a handle class cannot be made of, each with its reason. */
struct lost;
struct lost *lost_new(void) OWNED(lost);
struct pair;
struct pair *pair_new(void) OWNED(pair);
void pair_free(struct pair *p) TAKES(pair, 1);
void pair_free_now(struct pair *p) TAKES(pair, 1);
struct arg;
struct arg *arg_new(void *seed) OWNED(arg);
void arg_free(struct arg *a) TAKES(arg, 1);
struct opt;
struct opt *opt_new(const char *_Nullable name) OWNED(opt);
void opt_free(struct opt *o) TAKES(opt, 1);
/* A free with a second parameter frees nothing a dispose can. */
struct two;
struct two *two_new(void) OWNED(two);
void two_free(struct two *t, int how) TAKES(two, 1);
/* Its name is a function's, or a Nish word. */
struct taken;
struct taken *taken_new(void) OWNED(taken);
void taken_free(struct taken *t) TAKES(taken, 1);
int taken(void);
struct string;
struct string *string_new(void) OWNED(string);
void string_free(struct string *s) TAKES(string, 1);
struct string *string_other(void);

/* A second maker, and methods a handle cannot have. */
struct file *file_open_fd(int fd) OWNED(file);
void file_adopt(struct file *f, struct file *child) TAKES(file, 2);
void file_keep(struct file *f, struct file *child) HOLDS(file, 2);
int ptr(struct file *f);
int opened(struct file *f);
void file_move(struct file *to, const uint8_t *a COUNT(n), const uint8_t *b COUNT(n), uint32_t n);
void file_small(struct file *f, const uint8_t *a COUNT(n), uint8_t n);
void file_user(struct file *f, void *user);
void *file_data(struct file *f);
int file_two(struct file *f, const char *_Nullable a, const char *_Nullable b);
int file_stat(struct file *f, int *size NOTE("nish:out"));

/* A second opener of a type, and one whose own ownership type has its own closer. */
struct file *file_dup(int fd) OWNED(file);
void file_finish(struct file *f) TAKES(pipe, 1);
struct file *file_pipe(int fd) OWNED(pipe);
/* A handle over a handle could outlive it. */
struct view;
struct view *view_new(struct file *f) OWNED(view);
void view_free(struct view *v) TAKES(view, 1);

/* What could free a pointer behind the class that owns it: a replacement for the
   old one is not a free, and a `void *` marked with the class's resource is not bound. */
struct tree;
struct tree *tree_grow(struct tree *old) OWNED(tree) TAKES(tree, 1);
struct tree *tree_new(void) OWNED(tree);
void tree_free(struct tree *t) TAKES(tree, 1);
void file_drop(void *p, int how) TAKES(file, 1);
void file_stash(void *p) HOLDS(file, 1);
void *file_raw(void) OWNED(file);
int file_forget(int fd);
/* Freed by a function no class keeps, beside one that a class does. */
struct leaf;
void leaf_free(struct leaf *l) TAKES(pool, 1);
void *pool_raw(void) OWNED(pool);

/* Marked on a second declaration, as a header around another library's does. */
struct late;
struct late *late_new(void);
void late_free(struct late *l);
struct late *late_new(void) OWNED(late);
void late_free(struct late *l) TAKES(late, 1);
