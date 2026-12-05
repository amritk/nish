/*
 * nishgfx_adapter_name's bounds, which tests/gfx/checks/harness.js reads one
 * line a rule and docs/security/gfx.md cites: a name cut to cap - 1 bytes
 * and a NUL, nothing written past cap, and -1 with out untouched for a null
 * adapter, a null out and a cap of 0. Exit status: 0 run; 77 no adapter.
 */
#include "nish-gfx.h"

#include <stdio.h>
#include <string.h>

int main(void) {
  NishGfxInstance *inst = nishgfx_instance_create();
  if (inst == NULL) {
    printf("no instance\n");
    return 1;
  }
  NishGfxAdapter *adapter = nishgfx_adapter_request(inst, NULL, 0);
  if (adapter == NULL) {
    printf("no adapter\n");
    nishgfx_instance_release(inst);
    return 77;
  }

  char whole[256];
  int32_t n = nishgfx_adapter_name(adapter, whole, sizeof whole);
  printf("whole %s\n", n > 0 && (size_t)n == strlen(whole) ? "ok" : "bad");

  /* Four bytes held, guarded by four more set to 0x5a: three of the name
     and a NUL land, and the guard is left as it was. */
  char cut[8];
  memset(cut, 0x5a, sizeof cut);
  int32_t c = nishgfx_adapter_name(adapter, cut, 4);
  int prefix = c == 3 && cut[3] == '\0' && memcmp(cut, whole, 3) == 0;
  int guard = cut[4] == 0x5a && cut[5] == 0x5a && cut[6] == 0x5a && cut[7] == 0x5a;
  printf("cut %d prefix %d guard %d\n", c, prefix, guard);

  char one[2];
  memset(one, 0x5a, sizeof one);
  int32_t o = nishgfx_adapter_name(adapter, one, 1);
  printf("cap 1 %d nul %d guard %d\n", o, one[0] == '\0', one[1] == 0x5a);

  char untouched[4];
  memset(untouched, 0x5a, sizeof untouched);
  int32_t z = nishgfx_adapter_name(adapter, untouched, 0);
  int32_t na = nishgfx_adapter_name(NULL, untouched, sizeof untouched);
  int32_t nu = nishgfx_adapter_name(adapter, NULL, 4);
  printf("refused cap0 %d adapter %d out %d untouched %d\n", z, na, nu, untouched[0] == 0x5a);

  nishgfx_adapter_release(adapter);
  nishgfx_instance_release(inst);
  return 0;
}
