#define FROM(m, n) __attribute__((import_module(m), import_name(n)))

typedef struct point {
  int x;
  int y;
} point;

/* A host import keeps the module and name the header gives it, whatever they spell. */
FROM("page", "log-it") int host_log(int value);
FROM("page", "sum") float host_sum(const float *xs __attribute__((annotate("nish:count(n)"))), unsigned n);
FROM("page.view", "a\"b") void host_move(const point *at);

/* The attributes may be split over two declarations. */
__attribute__((import_module("page"))) int host_twice(void);
__attribute__((import_name("twice"))) int host_twice(void);

/* One of the two names no import of the header's choice. */
__attribute__((import_module("page"))) int half_module(int value);
__attribute__((import_name("half"))) int half_name(int value);

/* No wrapper can pass a `...` on. */
FROM("page", "print") int host_print(const char *format, ...) __attribute__((format(printf, 1, 2)));

int plain(int value);
