/* Variadic functions, and what a header says of their format strings (WP99 S7). */
#include <stdarg.h>
#include <stdio.h>
#include <time.h>

#define PRINTF_LIKE(f, a) __attribute__((format(printf, f, a)))

typedef struct va_db va_db;
struct va_point { int x; int y; };

/* No attribute: the arguments are held to CVarArg alone. */
int va_plain(int count, ...);
void va_config(va_db *db, int option, ...);
int va_text(const char *kinds, ...);

/* The format string's parameter is marked. */
int va_log(int level, const char *format, ...) PRINTF_LIKE(2, 3);
int va_scan(const char *text, const char *format, ...) __attribute__((format(scanf, 2, 3)));
int va_maybe(const char *_Nullable format, ...) PRINTF_LIKE(1, 2);

/* Marked twice alike, as a redeclaration does, and twice over, which is one format too many. */
int va_again(const char *format, ...) PRINTF_LIKE(1, 2);
int va_again(const char *format, ...) PRINTF_LIKE(1, 2);
int va_both(const char *in, const char *out, ...) __attribute__((format(scanf, 1, 3))) PRINTF_LIKE(2, 3);
int va_both_free(void *p, const char *format, ...) __attribute__((format(scanf, 2, 3))) PRINTF_LIKE(2, 3);
void *va_alloc(int n);

/* clang 18 lists no format for the spelling only GCC gives, so nothing marks this one. */
int va_gnu(const char *format, ...) __attribute__((format(gnu_printf, 1, 2)));

/* The attribute comes on a redeclaration, and after another function's. */
int va_late(const char *format, ...);
int va_late(const char *format, ...) PRINTF_LIKE(1, 2);

/* The message comes before the format and has more than one line, one of them like a line of clang's dump. */
int va_old(const char *format, ...) __attribute__((deprecated("Old.\n  Removed soon.\n| Use va_log"), format(printf, 1, 2)));

/* A kind nish does not know, one with no arguments to check, and a format that is not a string. */
size_t va_date(char *out, size_t n, const char *format, const struct tm *at) __attribute__((format(strftime, 3, 0)));
int va_unchecked(const char *format, ...) PRINTF_LIKE(1, 0);
int va_bytes(char *format, ...) PRINTF_LIKE(1, 2);

/* A format kind with variable arguments nish does not check. */
int va_money(char *out, size_t n, const char *format, ...) __attribute__((format(strfmon, 3, 4)));

/* The attribute on what is no function, which clang lists as well. */
typedef int (*va_logger)(const char *format, ...) PRINTF_LIKE(1, 2);
extern int (*va_hook)(const char *format, ...) PRINTF_LIKE(1, 2);

/* C types that have the names of the global types a variadic is spelled with. */
struct CVarArg { int x; };
struct CFormat { int x; };
int va_take_arg(const struct CVarArg *arg);
int va_take_format(const struct CFormat *format);

/* A parameter that has the rest parameter's name, and reserved names. */
int va_args(int args, ...);
int va_args1(int args, int args1, ...);
int va_in(int in, ...);

/* A struct by value, in and out. */
struct va_point va_make(int count, ...);
int va_take(struct va_point p, ...);

/* A variadic the module claims a name for, before the struct of that name. */
struct va_name { int x; };
int va_name(int x, ...);

/* Not bound. */
int va_list_of(const char *format, va_list ap) PRINTF_LIKE(1, 0);
int va_callback(int (*f)(int, ...));
static inline int va_inline(int n, ...) { return n; }
int va_renamed(int n, ...) __asm__("va_other");
void va_die(int code, const char *format, ...) __attribute__((noreturn)) PRINTF_LIKE(2, 3);

/* Not bound: the checker holds a C library's variadic name to C's own shape. */
void warn(const char *message);
int error(const char *format, ...) PRINTF_LIKE(1, 2);
long syscall(long number, ...);

/* An owner or a freer that is variadic is no handle's constructor or method. */
struct va_buf { int n; };
void va_buf_free(struct va_buf *b) __attribute__((deprecated("Old.\n  Removed soon."), ownership_takes(va_buf, 1)));
struct va_buf *va_buf_new(int n) __attribute__((ownership_returns(va_buf)));
struct va_buf *va_buf_format(const char *format, ...) __attribute__((ownership_returns(va_buf))) PRINTF_LIKE(1, 2);
int va_buf_add(struct va_buf *b, const char *format, ...) PRINTF_LIKE(2, 3);
