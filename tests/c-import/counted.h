/* Named buffer pairs: an annotation names each buffer's count. */
#include <stddef.h>
#include <stdint.h>
#define SIZE(n) __attribute__((annotate("nish:size(" #n ")")))
int put_u32(const void *data SIZE(len), uint32_t len);
int put_u16(uint16_t len, const void *data SIZE(len));
int put_u8(const char *data SIZE(n), uint8_t n);
int get_into(void *into SIZE(got), uint32_t *got);
int get_uchar(void *into SIZE(got), unsigned char *got);
int two_bufs(const void *a SIZE(n), const void *b SIZE(n), size_t n);
int positional(const void *data SIZE(len), size_t len);
