/* WP99 S8: C variables whose name, attribute or pointee decides the binding. */
typedef struct cell cell;
struct hid;
struct out;
struct pair { int left; long double right; };

/* Refused by name, so neither pointee becomes a class. */
extern struct hid *delete;
extern struct out *OutI64;

/* The struct's only use has its name, so the variable takes it, as a CPtr. */
struct own;
extern struct own *own;

/* A macro over a thread-local accessor in every libc. */
extern int errno;

/* Data the C library defines: bound, unlike `puts`. */
extern char **environ;
extern struct _IO_FILE *stderr;

/* A pointer to a pointer keeps the class a `CPtr`. */
extern cell *one_cell;
extern cell **cells;

/* A pointer to a type that is not bound. */
extern struct pair *pairs;
extern __int128 *widest;

int target = 1;
extern int aliased __attribute__((alias("target")));
