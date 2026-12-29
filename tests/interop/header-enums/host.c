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
  printf("biggest %d %d\n", biggest(nish_enum_SIZE_MAX), biggest(nish_enum_SIZE_MIN));
  printf("smallest %d\n", smallest(nish_enum_size_t_Small, nish_enum_NISH_H));
  printf("moved %d %d\n", isMine(nish_enum_NISH_A_One), isShapes(nish_enum_NISH_A_2_Two));
  printf("runtime names %d\n", runtimeNames(nish_enum_nish_str, nish_enum_nish_array_Text));
  printf("keywords %d\n", keywords(nish_enum_thread_local, nish_enum_char8_t));
  printf("beside %d\n", beside(K_A, K_A, 2));
  struct nish_result_en_Color_str green = {.ok = true, .value = Color_Green};
  printf("picked %d %d\n", picked(), green.value);
  return 0;
}
