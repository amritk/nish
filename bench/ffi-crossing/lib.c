// The C library bench/ffi-crossing/run.mjs calls from Nish and from C. One
// function per shape a `declare function` takes; run.mjs compiles this file
// on its own, at -O2 with no LTO, into an object both programs link, so
// neither caller can inline a call or see what it does: each call is a real
// call through the C ABI, on both sides.
#include <stddef.h>
#include <stdint.h>

/** An `i32` argument and result. */
int32_t ffi_i32(int32_t x) { return x + 1; }

/** An `f64` argument and result. */
double ffi_f64(double x) { return x + 1.0; }

/** A `u8` argument and result: the narrow shape, `zeroext` in the IR. */
uint8_t ffi_u8(uint8_t x) { return (uint8_t)(x + 1); }

static int32_t cell = 7;

/** The pointer the `CPtr` shape passes back to `ffi_ptr`. */
void *ffi_ptr_new(void) { return &cell; }

/** A `CPtr` argument and result. */
void *ffi_ptr(void *p) { return p; }

struct handle {
  int32_t value;
};
static struct handle the_handle = {3};

/** An opaque handle (`declare class H {}`) as `H | null`. */
struct handle *ffi_handle_open(void) { return &the_handle; }

/** An opaque handle's argument. */
int32_t ffi_handle_use(struct handle *h) { return h->value; }

/** A `string` argument: C reads its first byte. */
int32_t ffi_str(const char *s) { return (unsigned char)s[0]; }

static const char name[] = "a sixteen b name";

/** A `string` result: 16 bytes C keeps. */
const char *ffi_name(void) { return name; }

/** A `string | null` result, which is never `NULL` here. */
const char *ffi_name_or_null(void) { return name; }

/** A buffer pair, `(readonly u8[], u64)`: C reads the last byte. */
int32_t ffi_buf(const uint8_t *b, uint64_t n) { return n == 0 ? 0 : b[n - 1]; }
