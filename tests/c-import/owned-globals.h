/* WP99 S9 with S2 and S8: the narrow integers in a handle class and in the
   wrappers, and C variables of a type that has a handle class. */
#include <stdlib.h>

struct meter { short level; };
struct meter *meter_new(signed char low) __attribute__((ownership_returns(meter)));
void meter_free(struct meter *m) __attribute__((ownership_takes(meter, 1)));

/* Methods of each narrow type, one with `_Bool` and one with plain `char`. */
short meter_add(struct meter *m, signed char by, short more);
signed char meter_low(const struct meter *m);
_Bool meter_above(const struct meter *m, short than, _Bool or_equal);
char meter_letter(const struct meter *m, char base);
int meter_read(const struct meter *m, short *level __attribute__((annotate("nish:out"))));
static inline short meter_twice(const struct meter *m) { return (short)(m->level * 2); }
#define METER_SET(m, n) ((m)->level = (n))

/* Wrappers of no handle. */
static inline signed char narrow(short x) { return (signed char)x; }
static inline _Bool is_odd(signed char x) { return x & 1; }
static inline char next_letter(char c) { return (char)(c + 1); }
#define HALF(x) ((x) / 2)
#define NOT(b) (!(b))

/* A variable of a type with a handle class is a pointer nothing frees, and no
   function the module exports takes it. One that is the struct is not bound. */
extern struct meter *meter_default;
extern struct meter *_Nonnull const meter_fixed;
extern struct meter meter_zero;

/* Named like the handle class, which keeps the name. */
extern int meter;
/* Named like a wrapper, which takes another name. */
extern short narrow_inline;
extern signed char HALF_macro;
/* Named like the builtin a method calls, which the module renames. */
extern short misuse;

/* Marked as taking a handle's struct under another resource's name: a macro
   that names either would free the object a second time. */
void meter_scrap(struct meter *m) __attribute__((ownership_takes(scrap, 1)));
void meter_keep(struct meter *m) __attribute__((ownership_holds(kept, 1)));
#define METER_SCRAP(m) meter_scrap(m)
#define METER_KEEP(m) meter_keep(m)
