// The struct of ffi_c_union_escape.ts, as C lays it out.
#include <stdint.h>

struct ev {
  int type;
  union {
    struct {
      int code;
      int row;
    } key;
    int64_t t;
  } data;
};

void ev_key(struct ev *e, int code) {
  e->type = 1;
  e->data.key.code = code;
  e->data.key.row = 10;
}

int run(void);
int main(void) { return run(); }
