struct stat { long st_size; };
int stat(const char *path, struct stat *buf);
typedef struct { int a; } pair;
struct pair { int b; };
struct string { int len; };
struct Array { int n; };
struct kw { int this; int prototype; int type; int delete; };
int eval(int x);
int new(int x);
int OutI64(void);
enum nz { null, undefined, ok_value };
int width(void);
#define width 3
#define OutI32 1
#define let 2
#define ok_value 9
#define FINE 4

/* A reserved parameter name renamed with `_` stays distinct from one already named so. */
int two_in(int in, int in_);
int two_in_rev(int in_, int in);

/* Names Nish refuses as a field, and types every module has already. */
struct evals { int eval; int fine; };
struct global_fields { int globalThis; };
struct argument_fields { int arguments; };
int FailureCode(void);
enum { FailureField = 5 };
#define PublicFailure 6
#define Error 7

/* The words of a class, and the names a layout is said with. */
struct words { int implements; int fine; };
int Reflect(void);
struct CPacked { int a; };
struct CAligned { int a; };
struct CSized { int a; };
struct CAt { int a; };
struct CBits { int a; };

/* A function nish has no name for is not bound, and neither is a struct only it takes. */
struct only_reserved { int a; };
int globalThis(struct only_reserved *);
/* A nameless member of a struct whose own name nish cannot say. */
struct nommé { struct { int a; } b; };
/* A struct only functions without a declaration name is no handle. */
struct reserved_handle;
int arguments(struct reserved_handle *);
