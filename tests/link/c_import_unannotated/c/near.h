/* This package's own C, so its header may say how `near_sum` uses memory. */
#pragma once
#include <stddef.h>
unsigned near_sum(const unsigned char *data __attribute__((annotate("nish:count(len)"))), size_t len);
