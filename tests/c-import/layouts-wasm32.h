/* The layouts whose size a four-byte pointer changes (WP99 S6). */
#define NISH_TAG(field, value) __attribute__((annotate("nish:tag(" #field ", " #value ")")))

struct bits { void *at; unsigned a : 3; unsigned b : 20; void *after; };
struct nested { union { int i; double d; } u; const char *name; };
struct __attribute__((packed)) packed { char c; void *p; };
enum kind { KIND_NAME = 1, KIND_COUNT = 2 };
struct event {
  enum kind kind;
  union { const char *name NISH_TAG(kind, KIND_NAME); long long count NISH_TAG(kind, KIND_COUNT); } data;
};
int use(struct bits *, struct nested *, struct packed *, struct event *);
