/* Unions whose header says which value of a tag means each member (WP99 S6). */
#define NISH_TAG(field, value) __attribute__((annotate("nish:tag(" #field ", " #value ")")))

enum tagged_kind {
  TAGGED_KEY = 3,
  TAGGED_NEG = -2,
  TAGGED_TXT = 700,
  TAGGED_PTR = 8,
  TAGGED_BUF = 9,
  TAGGED_KEY_AGAIN = 10,
  TAGGED_SELF = 11
};

struct tagged_key { int code; unsigned char at; };

/** The tag stands before the union, and `key` has two values. */
struct tagged_event {
  enum tagged_kind type;
  union {
    struct tagged_key key NISH_TAG(type, TAGGED_KEY) NISH_TAG(type, TAGGED_KEY_AGAIN);
    double neg NISH_TAG(type, TAGGED_NEG);
    long long txt NISH_TAG(type, TAGGED_TXT);
    /* An interface holds no pointer and no array, so a class of one field does. */
    const char *name NISH_TAG(type, TAGGED_PTR);
    char buf[24] NISH_TAG(type, TAGGED_BUF);
    /* Nothing says when it is there. */
    float unmarked;
  } data;
  int after;
};

/** The tag of a C11 anonymous union, after it, with a member of the name the module would make up. */
struct tagged_anonymous {
  union {
    int whole NISH_TAG(kind, TAGGED_KEY);
    float real NISH_TAG(kind, TAGGED_TXT);
    int kind_too NISH_TAG(kind, TAGGED_SELF);
  };
  int by_kind;
  short kind;
};

/** A union with a name is a class of its own too, for where it stands alone. */
union tagged_named {
  int i NISH_TAG(which, TAGGED_KEY);
  double d NISH_TAG(which, TAGGED_BUF);
};
struct tagged_holds_named { unsigned char which; union tagged_named u; };

/* A value the tag cannot hold leaves its member out. */
struct tagged_narrow {
  signed char type;
  union {
    int a NISH_TAG(type, TAGGED_KEY);
    int b NISH_TAG(type, TAGGED_PTR);
    int c NISH_TAG(type, TAGGED_TXT);
  } data;
};

/* No class holds these unions, and each struct goes without. */
struct tagged_bit_tag {
  int kind : 8;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
struct tagged_no_tag {
  int kind;
  union { int a NISH_TAG(type, TAGGED_KEY); int b NISH_TAG(type, TAGGED_PTR); } data;
};
struct tagged_wide_tag {
  long long kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } data;
};
struct tagged_one {
  int kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); long double b NISH_TAG(kind, TAGGED_PTR); } data;
};
struct tagged_inside {
  int kind;
  union { union tagged_named u; int other; } data;
};
/* The second union would lose its tag to the first. */
struct tagged_two {
  int kind;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } one;
  union { int a NISH_TAG(kind, TAGGED_KEY); int b NISH_TAG(kind, TAGGED_PTR); } two;
};

/* The names the module makes up give way to the header's. */
struct tagged_clash_TAGGED_KEY { int x; };
struct tagged_clash_data_tag { int x; };
struct tagged_clash {
  int type;
  union { int type_ NISH_TAG(type, TAGGED_KEY); const char *value NISH_TAG(type, TAGGED_PTR); } data;
};

struct tagged_event tagged_give(void);
int tagged_take(struct tagged_holds_named v);
int tagged_use(struct tagged_event *e, struct tagged_anonymous *a, struct tagged_holds_named *n, struct tagged_narrow *w,
               struct tagged_bit_tag *b, struct tagged_no_tag *t, struct tagged_wide_tag *l, struct tagged_one *o,
               struct tagged_inside *i, struct tagged_two *d, struct tagged_clash *c,
               struct tagged_clash_TAGGED_KEY *ck, struct tagged_clash_data_tag *ct);

/* What tagged.refusals.json defines, each an annotation the import stops at. */
#ifdef BAD_NOTE
#if BAD_NOTE == 1
#define BAD_TEXT "nish:owns"
#elif BAD_NOTE == 2
#define BAD_TEXT "nish:tag(kind)"
#elif BAD_NOTE == 3
#define BAD_TEXT "nish:tag(kind, 3)"
#elif BAD_NOTE == 4
#define BAD_TEXT "nish:tag(kind, TAGGED_NONE)"
#elif BAD_NOTE == 5
#define BAD_TEXT "nish:tag(kind, TAGGED_TOO_WIDE)"
#elif BAD_NOTE == 6
#define BAD_TEXT "nish:tag(other, TAGGED_TXT)"
#elif BAD_NOTE == 7
#define BAD_TEXT "nish:tag(kind, TAGGED_KEY)"
#endif
enum tagged_wide_kind { TAGGED_TOO_WIDE = 3000000000u };
struct tagged_bad {
  int kind;
  int other;
  union { int a __attribute__((annotate(BAD_TEXT))); int b NISH_TAG(kind, TAGGED_KEY); } data;
};
#endif
#ifdef BAD_FIELD
struct tagged_bad { int kind; int a NISH_TAG(kind, TAGGED_KEY); };
#endif
#ifdef BAD_FUNCTION
void tagged_bad(void) NISH_TAG(kind, TAGGED_KEY);
#endif
