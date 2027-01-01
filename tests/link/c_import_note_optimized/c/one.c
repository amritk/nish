#include "one.h"
#ifndef __OPTIMIZE__
int one_sum(const void *data, size_t len) { return data != 0 && len != 0; }
#endif
int one(void) { return 1; }
