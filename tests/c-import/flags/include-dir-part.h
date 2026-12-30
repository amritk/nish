#ifndef INCLUDE_DIR_PART_H
#define INCLUDE_DIR_PART_H
#define PART_LIMIT 40
typedef unsigned int part_size;
int part_not_bound(void);
#endif

/* A tagged union the including header holds and does not define. */
enum part_kind { PART_ONE = 1, PART_TWO = 2 };
union part_tagged {
  int a __attribute__((annotate("nish:tag(kind, PART_ONE)")));
  int b __attribute__((annotate("nish:tag(kind, PART_TWO)")));
};
