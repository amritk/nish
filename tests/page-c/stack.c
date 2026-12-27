/* The stack a page with C has: 1 MiB, and the lowest thing in memory. */
#include <stdint.h>

#define MIB (1u << 20)

int stack_check(void) {
    /* A stack above the data ends higher than this. */
    volatile unsigned char most[MIB - (64u << 10)];
    if ((uintptr_t)most + sizeof most > MIB) return __LINE__;
    /* A smaller stack below the data has no memory here, and traps. */
    most[0] = 7;
    return most[0] == 7 ? 0 : __LINE__;
}
