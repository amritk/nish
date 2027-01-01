/* Static functions clang refuses to compile once something calls them: the
 * error is in the header's own body, on no line of a wrapper. */
static inline int first(int x) { return x + 1; }
static inline unsigned crc(unsigned x) { return __builtin_ia32_crc32si(x, x); }
static inline int second(int x) { return x + 2; }
static inline int third(int x) { return x + 3; }
static inline unsigned crc_byte(unsigned x) { return __builtin_ia32_crc32qi(x, 1); }
/* Left out: no override gives it a signature. */
#define CRC(x) crc(x)
