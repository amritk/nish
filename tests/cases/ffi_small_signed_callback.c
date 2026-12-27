/* Driver for ffi_small_signed_callback: C calls each function it is handed
 * with negative values and reads the answer as an int. */
#include <stdint.h>

int32_t run(void);

int32_t sb_bytes(int8_t (*f)(int8_t)) { return f(-128) + f(-3); }

int32_t sb_shorts(int16_t (*f)(int16_t, int8_t)) { return f(-32000, -128); }

int main(void) { return run(); }
