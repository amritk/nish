/* The unions `tagged-include.h` holds. */
#define NISH_TAG(field, value) __attribute__((annotate("nish:tag(" #field ", " #value ")")))

enum part_tag { PART_INT, PART_REAL };
union part { int i NISH_TAG(kind, PART_INT); float f NISH_TAG(kind, PART_REAL); };
typedef union { long long wide NISH_TAG(kind, PART_INT); double real NISH_TAG(kind, PART_REAL); } wide_part;
