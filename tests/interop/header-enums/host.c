/* WP99 S15: calls every export of lib.ts with the enums its header declares. */
#include "lib.h"
#include <stdio.h>

/* lib.ts's `Hidden` crosses no export, so the header leaves its names free. */
enum Hidden { Hidden_Inside = 5 };

int main(void) {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);
  printf("sides %d %d %d\n", sides(Kind_Circle), sides(Kind_Square), sides(Kind_Below));
  printf("flip %d\n", flip(Kind_Circle));
  struct Shape *shape = makeShape(Kind_Below, 9);
  printf("shape %d %d %d\n", shape->kind, shape->role, shape->size);
  Kind kinds[] = {Kind_Square, Kind_Circle, Kind_Square};
  nish_array view = {3, 3, (char *)kinds};
  printf("squares %d\n", countSquares(&view));
  printf("parsed %d, refused %d\n", parseKind(4).as.value, parseKind(1).as.error);
  printf("same %d %d\n", same(value__only, value__only), same(value__only, 0));
  printf("only %d\n", onlySquare(Kind_Square));
  printf("large %d %d\n", isLargeSize(nish_enum_Kind_2_Small), isLargeSize(nish_enum_Kind_2_Large));
  printf("lowest %d\n", Kind_Lowest == INT32_MIN);
  printf("hidden %d\n", hiddenCode() + 0 * Hidden_Inside);
  return 0;
}
