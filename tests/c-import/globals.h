/* WP99 S8: C variables, and each reason one is not bound. */
#include <errno.h>
#include <stdint.h>
#include <unistd.h>

typedef struct cell cell;
typedef struct { int32_t x; double y; } point;
typedef int32_t row[4];
typedef int32_t (*handler)(int32_t);
typedef const int32_t fixed;
typedef volatile int32_t flag;
typedef int32_t wide_int __attribute__((aligned(16)));
union either { int32_t i; float f; };

/** How many times the library was opened. */
extern int32_t opened;
extern const int32_t limit;
extern fixed also_limit;
extern double ratio;
extern _Bool ready;
extern uint8_t level;

/* A pointer is a CPtr, a `char *` too; only its own `const` makes it one. */
extern const char *version;
extern char *const banner;
extern int32_t *_Nonnull cursor;
extern int32_t **grid;
extern cell *first_cell;
extern cell *_Nonnull const root_cell;
extern handler on_event;
extern int32_t (*const fixed_handler)(int32_t);
extern int32_t *(*const *handlers)(int32_t);
extern const volatile int32_t *port;

/* A struct's name is its address, so it is never a `let`. */
extern point origin;

/* Declared twice, one variable, with the doc of the first that has one. */
extern int32_t twice;
/** Defined here. */
int32_t twice = 3;

/* Not bound, with the reason. */
static int32_t hidden = 1;
extern _Thread_local int32_t per_thread;
extern int32_t renamed __asm__("real_renamed");
extern int32_t over_aligned __attribute__((aligned(16)));
extern int32_t maybe __attribute__((weak));
extern int32_t imported_weakly __attribute__((weak_import));
extern volatile int32_t signalled;

/* A struct with a `volatile` field, its own or of a struct inside it. */
typedef struct { int32_t kind; volatile int32_t ticks; } timer;
typedef struct { int32_t id; timer inner; } holder;
extern timer uptime;
extern holder held_timer;

/* The same field as an array, whose element or whole type a typedef names. */
typedef volatile int32_t reg;
typedef const reg ro_reg;
typedef reg reg_pair[2];
typedef struct { reg regs[2]; } bank;
typedef struct { ro_reg regs[2]; } ro_bank;
typedef struct { const reg regs[2]; } const_bank;
typedef struct { reg_pair regs; } paired_bank;
typedef struct { bank inner; } board;
extern bank bank0;
extern ro_bank bank1;
extern const_bank bank2;
extern paired_bank bank3;
extern board board0;

/* Bound: no element is `volatile`, and a typedef may name its own tag. */
typedef int32_t sample;
typedef struct samples { sample all[2]; reg *at; } samples;
typedef struct { samples inner; } sheet;
extern samples readings;
extern sheet sheet0;

extern flag also_signalled;
extern int32_t *volatile moving;
extern row table;
extern int32_t open_table[];
extern int32_t (*callbacks[3])(int32_t);
extern union either choice;
extern wide_int widened;
extern __int128 wide;
extern int32_t nish_counter;
extern int32_t puts;
extern int32_t main;
extern int32_t cafécount;
