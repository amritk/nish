/*
 * A tagged union that an included header defines, in a struct of this one:
 * clang is asked for the union's layout too, though the union gets no class.
 */
#include "tagged-parts/unions.h"

struct include_holder { int kind; union part data; };
int include_holder_use(struct include_holder s);
struct include_wide { int kind; wide_part data; int after; };
int include_wide_use(struct include_wide *s);
/* Off its place in a packed struct, which the class does not say. */
struct __attribute__((packed)) include_off { int kind; wide_part data; };
int include_off_use(struct include_off s);
