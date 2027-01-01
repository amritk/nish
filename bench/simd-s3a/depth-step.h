/* WP38 S3a: the state machine the C vector forms of depth walk a block's
   structural bytes through, shared by depth-vector.c and depth-blocks.h. An
   escape is held as the position it consumes, so a `\` at the end of one
   block still escapes the first byte of the next. */
#define MAX_DEPTH 64

typedef struct {
  int32_t tokens;
  int32_t depth;
  int in;
  size_t escAt;
} State;

/* One structural byte at p; nonzero means the depth left its range. */
static inline int step(State *s, uint8_t c, size_t p) {
  if (s->in) {
    if (p == s->escAt) return 0;
    if (c == '\\') {
      s->escAt = p + 1;
    } else if (c == '"') {
      s->in = 0;
      s->tokens++;
    }
  } else if (c == '"') {
    s->in = 1;
  } else if (c == '{' || c == '[') {
    if (++s->depth > MAX_DEPTH) return 1;
    s->tokens++;
  } else if (c == '}' || c == ']') {
    if (--s->depth < 0) return 1;
    s->tokens++;
  }
  return 0;
}
