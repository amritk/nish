/* Driver for ffi_global_small_signed. Each variable has a guard byte after it
   that no Nish store may reach. The names are aliases into one struct, so
   the guards really are its neighbours. */
#include <stdint.h>

int32_t run(void);

struct Cells {
  signed char small;
  unsigned char after_small;
  short wide;
  unsigned char after_wide[2];
  _Bool muted;
  unsigned char after_muted;
};

struct Cells cells = {-5, 0xa5, -300, {0xa5, 0xa5}, 1, 0xa5};
const short floor_of = -32000;

__asm__(".globl small\n.set small, cells\n"
        ".globl wide\n.set wide, cells + 2\n"
        ".globl muted\n.set muted, cells + 6\n");

int32_t smallInC(void) {
  return cells.small;
}

int32_t wideInC(void) {
  return cells.wide;
}

int32_t mutedInC(void) {
  return cells.muted;
}

void dip(void) {
  cells.small = -7;
  cells.wide = -1000;
  cells.muted = 1;
}

int main(void) {
  const int32_t code = run();
  if (cells.after_small != 0xa5 || cells.after_wide[0] != 0xa5 || cells.after_wide[1] != 0xa5 ||
      cells.after_muted != 0xa5) {
    return 9;
  }
  return code;
}
