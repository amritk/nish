/* A library's header as its author ships it: no annotation. */
#pragma once
#include <stddef.h>
void *tally_alloc(size_t size);
void tally_free(void *memory);
unsigned tally_sum(const void *data, size_t len);
