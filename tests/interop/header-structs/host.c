/* WP99 S15: reads and writes lib.ts's C structs through the header's own definitions. */
#include "lib.h"
#include <stdio.h>

/* No export of lib.ts reaches its `Hidden`, so the header leaves the name free. */
struct Hidden { double mine; };

int main(void) {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);
  struct Point *p = point(21);
  printf("point %d %lld\n", p->x, (long long)p->y);
  struct Point mine = {5, 6};
  printf("x %d %d\n", xOr(&mine, 1), xOr(NULL, 1));
  printf("checked %d %d\n", checked(8)->value->x, checked(-1)->ok);
  struct Box box;
  Box_constructor(&box, p);
  printf("box %d %d\n", box.at->x, (int)box.extra->wide);
  int moved = Box_move(&box, &mine);
  printf("moved %d %d\n", moved, p->x);
  printf("held %d\n", hold()->held->x);
  struct Packet *packet = makePacket(200, 0.5);
  printf("packet %d %d %.1f %d %d %d\n", packet->tag, packet->inner.a, packet->inner.b, packet->bytes[3],
         packet->int_, packet->next == NULL);
  packet->bytes[3] = 1;
  printf("sum %.1f\n", packetSum(packet));
  printf("relay %.1f\n", relay(1.5));
  struct Hidden unrelated = {1.5};
  printf("hidden %d %.1f\n", hidden(), unrelated.mine);
  struct nish_struct_SIZE_MAX moved_names = {.NULL_ = 1, .SIZE_MAX_ = 2, .type_ = 0};
  struct info kept_name = {.size_t = 4};
  printf("included %d\n", (int)included(&moved_names, &kept_name));
  struct Twins pairs = {.NULL__ = 1, .NULL_ = 2, .int__ = 3, .int_ = 4};
  printf("twins %d\n", twins(&pairs));
  printf("dial %d\n", dial(Hidden_On));
  return 0;
}
