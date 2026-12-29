// The structs of ffi_c_union.ts, as C lays them out.
#include <stdint.h>

struct ev {
  int type;
  union {
    struct {
      int code;
      void *at;
    } key;
    double d;
    int64_t t;
  } data;
  int after;
};

void ev_fill(struct ev *e, int which) {
  e->type = which;
  e->after = 77;
  if (which == 3) {
    e->data.key.code = 33;
    e->data.key.at = e;
  }
  if (which == -2) e->data.d = 2.5;
  if (which == 700) e->data.t = 9;
}

int ev_sum(struct ev *e) {
  if (e->type == 3) return e->data.key.code + (e->data.key.at == 0);
  if (e->type == -2) return (int)(e->data.d * 10);
  return -1;
}

struct __attribute__((packed)) late {
  uint8_t lead;
  union {
    uint16_t a;
    float b;
  } body;
  uint8_t kind;
};

void late_fill(struct late *l, int which) {
  l->lead = 5;
  l->kind = (uint8_t)which;
  if (which == 1) l->body.a = 1234;
  if (which == 200) l->body.b = 0.5f;
}

int late_sum(struct late *l) { return l->kind == 1 ? l->body.a : -1; }

int run(void);
int main(void) { return run(); }
