/* The small signed integers and plain char (WP99 S2). tests/run.js also
   imports this for aarch64 Linux, where plain char is unsigned; <stdint.h>
   needs that target's C library, so its two names are spelled here. */
#include <stdbool.h>

typedef signed char int8_t;
typedef short int16_t;

struct sample { signed char small; short wide; char letter; short pair[2]; char name[4]; };
enum gauge { GAUGE_LOW = -1, GAUGE_HIGH };

signed char chars_schar(signed char c);
short chars_short(short s);
int8_t chars_int8(int8_t c);
int16_t chars_int16(int16_t s);
char chars_plain(char c);
bool chars_not(bool b);
int chars_sum(const struct sample *s);
void chars_store(signed char *_Nullable a, short *b __attribute__((annotate("nish:out"))), char *c);
int chars_flags(bool *flags);
