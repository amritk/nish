#define TAG(value) __attribute__((annotate("nish:tag(kind, " #value ")")))
enum one_kind { ONE_NUMBER, ONE_TEXT };
struct one_event {
  enum one_kind kind;
  union {
    int number TAG(ONE_NUMBER);
    const char *text TAG(ONE_TEXT);
  } as;
};
/* No source of the package defines one_next, so nothing says that it sets the kind. */
int one_next(struct one_event *event);
int one(void);
