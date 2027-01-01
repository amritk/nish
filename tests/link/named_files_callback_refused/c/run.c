/* Calls the callback once, with a number no call in the program passes. */
#include <stdint.h>

void cb_run(void (*f)(int32_t)) { f(-1); }
