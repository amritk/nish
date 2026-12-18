/* Calls the callback once, inside the registering call. */
#include <stdint.h>

void cb_call(void (*f)(int32_t)) { f(1); }
