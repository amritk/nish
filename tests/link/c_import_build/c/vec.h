/* WP99 S12: the header the build reads for `c:vec`. */
#pragma once
#include "vec/more.h"
#define VEC_MAX 7
#ifndef VEC_WIDE
#error "nish.cImports must define VEC_WIDE"
#endif
/* The header and the C file c-import writes for it are compiled with the entry's
 * `std`; c/vec.c is the package's own and is not. */
#if !defined VEC_SOURCE && __STDC_VERSION__ != 201112L
#error "the entry's std must reach every compile of its header"
#endif
int vec_sum(int a, int b);
int vec_total(int a, int b, int c);
static inline int vec_twice(int a) { return 2 * a; }
